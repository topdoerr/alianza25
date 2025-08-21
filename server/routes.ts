import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, isAlianzaTeam } from "./replitAuth";
import Stripe from "stripe";
if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
import { insertTicketSchema, insertDonationSchema, insertEventSettingsSchema, checkoutFormSchema, insertBidSchema } from "@shared/schema";
import { z } from "zod";
import { randomUUID } from "crypto";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  
  // Get all tickets
  app.get("/api/tickets", async (req, res) => {
    try {
      const tickets = await storage.getTickets();
      res.json(tickets);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tickets" });
    }
  });

  // Stripe payment intent creation for all transaction types
  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      const { amount, type = 'ticket', description = 'Payment', items = [] } = req.body;
      
      if (!amount || amount <= 0) {
        return res.status(400).json({ message: "Invalid amount" });
      }

      // Create payment intent with Stripe
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: "usd",
        metadata: {
          type,
          description,
          itemCount: items.length.toString()
        },
        description: `${type.charAt(0).toUpperCase() + type.slice(1)}: ${description}`
      });

      res.json({ 
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id
      });
    } catch (error: any) {
      console.error('Payment intent creation error:', error);
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  // Process completed ticket purchase after payment
  app.post("/api/tickets/purchase", async (req, res) => {
    try {
      const checkoutData = checkoutFormSchema.parse(req.body.checkoutData);
      const selectedSeats = req.body.selectedSeats as { seatId: string; price: number; seatType: string }[];
      const paymentIntentId = req.body.paymentIntentId;
      
      if (!selectedSeats || selectedSeats.length === 0) {
        return res.status(400).json({ message: "No seats selected" });
      }

      // Verify payment was successful with Stripe
      if (paymentIntentId) {
        try {
          const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
          if (paymentIntent.status !== 'succeeded') {
            return res.status(400).json({ message: "Payment not completed" });
          }
        } catch (stripeError) {
          return res.status(400).json({ message: "Invalid payment" });
        }
      }

      const orderId = `HH2024-${randomUUID().substring(0, 8).toUpperCase()}`;
      const tickets = [];

      for (const seat of selectedSeats) {
        const ticketData = {
          orderId,
          seatId: seat.seatId,
          seatType: seat.seatType,
          price: seat.price,
          customerName: `${checkoutData.firstName} ${checkoutData.lastName}`,
          customerEmail: checkoutData.email,
          customerPhone: checkoutData.phone || "",
          status: "confirmed" as const,
          checkedIn: false,
          paymentIntentId: paymentIntentId || null,
        };

        const ticket = await storage.createTicket(ticketData);
        tickets.push(ticket);
      }

      res.json({ orderId, tickets });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid form data", errors: error.errors });
      }
      console.error('Ticket purchase error:', error);
      res.status(500).json({ message: "Failed to process purchase" });
    }
  });

  // Check in attendee
  app.patch("/api/tickets/:id/checkin", async (req, res) => {
    try {
      const { id } = req.params;
      const ticket = await storage.updateTicket(id, { checkedIn: true });
      
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }

      res.json(ticket);
    } catch (error) {
      res.status(500).json({ message: "Failed to check in attendee" });
    }
  });

  // Get all donations
  app.get("/api/donations", async (req, res) => {
    try {
      const donations = await storage.getDonations();
      res.json(donations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch donations" });
    }
  });

  // Create donation (after payment)
  app.post("/api/donations", async (req, res) => {
    try {
      const donationData = insertDonationSchema.parse(req.body);
      const paymentIntentId = req.body.paymentIntentId;
      
      // Verify payment was successful with Stripe
      if (paymentIntentId) {
        try {
          const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
          if (paymentIntent.status !== 'succeeded') {
            return res.status(400).json({ message: "Payment not completed" });
          }
        } catch (stripeError) {
          return res.status(400).json({ message: "Invalid payment" });
        }
      }

      const donation = await storage.createDonation(donationData);
      res.json(donation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid donation data", errors: error.errors });
      }
      console.error('Donation creation error:', error);
      res.status(500).json({ message: "Failed to create donation" });
    }
  });

  // Get event settings
  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await storage.getEventSettings();
      res.json(settings);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  // Update event settings - protected
  app.put("/api/settings", isAlianzaTeam, async (req, res) => {
    try {
      const settingsData = insertEventSettingsSchema.parse(req.body);
      const settings = await storage.updateEventSettings(settingsData);
      res.json(settings);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid settings data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update settings" });
    }
  });

  // Protected admin routes - require Alianza team authentication
  app.get("/api/analytics/revenue", isAlianzaTeam, async (req, res) => {
    try {
      const totalRevenue = await storage.getTotalRevenue();
      res.json({ totalRevenue });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch revenue data" });
    }
  });

  app.get("/api/analytics/tickets-by-type", isAlianzaTeam, async (req, res) => {
    try {
      const ticketsByType = await storage.getTicketsSoldByType();
      res.json(ticketsByType);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch ticket data" });
    }
  });

  app.get("/api/analytics/donations-by-month", isAlianzaTeam, async (req, res) => {
    try {
      const donationsByMonth = await storage.getDonationsByMonth();
      res.json(donationsByMonth);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch donation trends" });
    }
  });

  app.get("/api/analytics/top-donors", isAlianzaTeam, async (req, res) => {
    try {
      const topDonors = await storage.getTopDonors();
      res.json(topDonors);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch top donors" });
    }
  });

  // Auction routes
  app.get("/api/auction/items", async (req, res) => {
    try {
      const items = await storage.getAuctionItems();
      res.json(items);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch auction items" });
    }
  });

  app.get("/api/auction/items/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const item = await storage.getAuctionItem(id);
      
      if (!item) {
        return res.status(404).json({ message: "Auction item not found" });
      }

      res.json(item);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch auction item" });
    }
  });

  app.post("/api/auction/items/:id/bid", async (req, res) => {
    try {
      const { id } = req.params;
      const bidData = insertBidSchema.parse({
        ...req.body,
        auctionItemId: id
      });
      
      const item = await storage.getAuctionItem(id);
      if (!item) {
        return res.status(404).json({ message: "Auction item not found" });
      }

      if (!item.isActive) {
        return res.status(400).json({ message: "Auction is no longer active" });
      }

      if (new Date() > item.endTime) {
        return res.status(400).json({ message: "Auction has ended" });
      }

      if (bidData.bidAmount <= item.currentBid) {
        return res.status(400).json({ message: "Bid must be higher than current bid" });
      }

      const bid = await storage.createBid(bidData);
      res.json(bid);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid bid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to place bid" });
    }
  });

  app.get("/api/auction/items/:id/bids", async (req, res) => {
    try {
      const { id } = req.params;
      const bids = await storage.getBids(id);
      res.json(bids);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch bids" });
    }
  });

  app.post("/api/auction/items", isAlianzaTeam, async (req, res) => {
    try {
      const itemData = {
        title: req.body.title,
        description: req.body.description,
        startingBid: req.body.startingBid,
        currentBid: req.body.startingBid,
        bidIncrement: req.body.bidIncrement,
        endTime: new Date(req.body.endTime),
        isActive: true
      };
      
      const item = await storage.createAuctionItem(itemData);
      res.json(item);
    } catch (error) {
      res.status(500).json({ message: "Failed to create auction item" });
    }
  });

  // Silent Auction routes
  app.get("/api/silent-auction/items", async (req, res) => {
    try {
      const items = await storage.getSilentAuctionItems();
      res.json(items);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch silent auction items" });
    }
  });

  app.post("/api/silent-auction/items", isAlianzaTeam, async (req, res) => {
    try {
      const itemData = {
        title: req.body.title,
        description: req.body.description,
        startingBid: req.body.startingBid,
        currentBid: req.body.startingBid,
        bidIncrement: req.body.bidIncrement || 10,
        category: req.body.category || "General",
        isActive: true
      };
      
      const item = await storage.createSilentAuctionItem(itemData);
      res.json(item);
    } catch (error) {
      res.status(500).json({ message: "Failed to create silent auction item" });
    }
  });

  app.get("/api/silent-auction/items/:id/bids", async (req, res) => {
    try {
      const { id } = req.params;
      const bids = await storage.getSilentAuctionBids(id);
      res.json(bids);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch silent auction bids" });
    }
  });

  app.post("/api/silent-auction/items/:id/bids", async (req, res) => {
    try {
      const { id } = req.params;
      const bidData = {
        silentAuctionItemId: id,
        bidderName: req.body.bidderName,
        bidderEmail: req.body.bidderEmail,
        bidderPhone: req.body.bidderPhone,
        amount: req.body.amount
      };
      
      const bid = await storage.createSilentAuctionBid(bidData);
      res.json(bid);
    } catch (error) {
      res.status(500).json({ message: "Failed to place silent auction bid" });
    }
  });

  // Auction payment completion endpoint
  app.post("/api/auction/pay-winning-bid", async (req, res) => {
    try {
      const { bidId, paymentIntentId } = req.body;
      
      if (!bidId || !paymentIntentId) {
        return res.status(400).json({ message: "Bid ID and payment intent ID required" });
      }

      // Verify payment was successful with Stripe
      try {
        const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
        if (paymentIntent.status !== 'succeeded') {
          return res.status(400).json({ message: "Payment not completed" });
        }
      } catch (stripeError) {
        return res.status(400).json({ message: "Invalid payment" });
      }

      // Update bid with payment information
      const updatedBid = await storage.updateBidPayment(bidId, paymentIntentId, 'paid');
      res.json(updatedBid);
    } catch (error) {
      console.error('Auction payment error:', error);
      res.status(500).json({ message: "Failed to process auction payment" });
    }
  });

  app.post("/api/confirm-payment", async (req, res) => {
    try {
      const { paymentIntentId, ticketData } = req.body;
      
      // Verify the payment was successful
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      
      if (paymentIntent.status === 'succeeded') {
        // Create tickets in our system
        const tickets = [];
        for (const ticket of ticketData) {
          const newTicket = await storage.createTicket({
            orderId: paymentIntentId,
            seatId: ticket.seatId,
            seatType: ticket.seatType,
            price: ticket.price,
            customerName: ticket.customerName,
            customerEmail: ticket.customerEmail,
            customerPhone: ticket.customerPhone,
            status: "confirmed",
            checkedIn: false
          });
          tickets.push(newTicket);
        }
        
        res.json({ 
          success: true, 
          tickets,
          orderId: paymentIntentId
        });
      } else {
        res.status(400).json({ 
          success: false, 
          message: "Payment not completed" 
        });
      }
    } catch (error: any) {
      console.error('Payment confirmation failed:', error);
      res.status(500).json({ 
        message: "Failed to confirm payment", 
        error: error.message 
      });
    }
  });

  // Past Participants routes
  app.get("/api/past-participants", async (req, res) => {
    try {
      const { search } = req.query;
      let participants;
      
      if (search && typeof search === 'string') {
        participants = await storage.searchPastParticipants(search);
      } else {
        participants = await storage.getPastParticipants();
      }
      
      res.json(participants);
    } catch (error) {
      console.error('Failed to fetch past participants:', error);
      res.status(500).json({ message: "Failed to fetch past participants" });
    }
  });

  // Corporate Partners routes
  app.get("/api/corporate-partners", async (req, res) => {
    try {
      const { search } = req.query;
      let partners;
      
      if (search && typeof search === 'string') {
        partners = await storage.searchCorporatePartners(search);
      } else {
        partners = await storage.getCorporatePartners();
      }
      
      res.json(partners);
    } catch (error) {
      console.error('Failed to fetch corporate partners:', error);
      res.status(500).json({ message: "Failed to fetch corporate partners" });
    }
  });

  // Voice service temporarily disabled for deployment

  const httpServer = createServer(app);
  return httpServer;
}
