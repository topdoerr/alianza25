import { 
  type User, 
  type UpsertUser,
  type InsertUser, 
  type Ticket, 
  type InsertTicket, 
  type Donation, 
  type InsertDonation, 
  type EventSettings, 
  type InsertEventSettings,
  type AuctionItem,
  type InsertAuctionItem,
  type Bid,
  type InsertBid,
  type SilentAuctionItem,
  type InsertSilentAuctionItem,
  type SilentAuctionBid,
  type InsertSilentAuctionBid,
  type PastParticipant,
  type InsertPastParticipant,
  type CorporatePartner,
  type InsertCorporatePartner,
  users,
  tickets,
  donations,
  eventSettings,
  auctionItems,
  bids,
  silentAuctionItems,
  silentAuctionBids,
  pastParticipants,
  corporatePartners
} from "@shared/schema";
import { db } from "./db";
import { eq, like, or } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Ticket methods
  getTickets(): Promise<Ticket[]>;
  getTicket(id: string): Promise<Ticket | undefined>;
  createTicket(ticket: InsertTicket): Promise<Ticket>;
  updateTicket(id: string, updates: Partial<Ticket>): Promise<Ticket | undefined>;
  deleteTicket(id: string): Promise<boolean>;
  getTicketsByOrderId(orderId: string): Promise<Ticket[]>;

  // Donation methods
  getDonations(): Promise<Donation[]>;
  getDonation(id: string): Promise<Donation | undefined>;
  createDonation(donation: InsertDonation): Promise<Donation>;

  // Event settings methods
  getEventSettings(): Promise<EventSettings | undefined>;
  updateEventSettings(settings: InsertEventSettings): Promise<EventSettings>;

  // Auction methods
  getAuctionItems(): Promise<AuctionItem[]>;
  getAuctionItem(id: string): Promise<AuctionItem | undefined>;
  createAuctionItem(item: InsertAuctionItem): Promise<AuctionItem>;
  updateAuctionItem(id: string, updates: Partial<AuctionItem>): Promise<AuctionItem | undefined>;
  
  // Bid methods
  getBids(auctionItemId: string): Promise<Bid[]>;
  createBid(bid: InsertBid): Promise<Bid>;
  getHighestBid(auctionItemId: string): Promise<Bid | undefined>;

  // Silent Auction methods
  getSilentAuctionItems(): Promise<SilentAuctionItem[]>;
  getSilentAuctionItem(id: string): Promise<SilentAuctionItem | undefined>;
  createSilentAuctionItem(item: InsertSilentAuctionItem): Promise<SilentAuctionItem>;
  updateSilentAuctionItem(id: string, updates: Partial<SilentAuctionItem>): Promise<SilentAuctionItem | undefined>;
  
  // Silent Auction Bid methods
  getSilentAuctionBids(silentAuctionItemId: string): Promise<SilentAuctionBid[]>;
  createSilentAuctionBid(bid: InsertSilentAuctionBid): Promise<SilentAuctionBid>;
  getHighestSilentAuctionBid(silentAuctionItemId: string): Promise<SilentAuctionBid | undefined>;

  // Past Participants methods
  getPastParticipants(): Promise<PastParticipant[]>;
  getPastParticipant(id: string): Promise<PastParticipant | undefined>;
  createPastParticipant(participant: InsertPastParticipant): Promise<PastParticipant>;
  searchPastParticipants(query: string): Promise<PastParticipant[]>;

  // Corporate Partners methods
  getCorporatePartners(): Promise<CorporatePartner[]>;
  getCorporatePartner(id: string): Promise<CorporatePartner | undefined>;
  createCorporatePartner(partner: InsertCorporatePartner): Promise<CorporatePartner>;
  searchCorporatePartners(query: string): Promise<CorporatePartner[]>;

  // Analytics methods
  getTotalRevenue(): Promise<number>;
  getTicketsSoldByType(): Promise<{ vip: number; premium: number; general: number }>;
  getDonationsByMonth(): Promise<{ month: string; amount: number }[]>;
  getTopDonors(): Promise<{ name: string; amount: number; type: string }[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations for Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, username));
    return user;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  // Ticket methods
  async getTickets(): Promise<Ticket[]> {
    return await db.select().from(tickets);
  }

  async getTicket(id: string): Promise<Ticket | undefined> {
    const [ticket] = await db.select().from(tickets).where(eq(tickets.id, id));
    return ticket;
  }

  async createTicket(ticketData: InsertTicket): Promise<Ticket> {
    const [ticket] = await db.insert(tickets).values(ticketData).returning();
    return ticket;
  }

  async updateTicket(id: string, updates: Partial<Ticket>): Promise<Ticket | undefined> {
    const [ticket] = await db.update(tickets)
      .set(updates)
      .where(eq(tickets.id, id))
      .returning();
    return ticket;
  }

  async deleteTicket(id: string): Promise<boolean> {
    const result = await db.delete(tickets).where(eq(tickets.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getTicketsByOrderId(orderId: string): Promise<Ticket[]> {
    return await db.select().from(tickets).where(eq(tickets.orderId, orderId));
  }

  // Donation methods
  async getDonations(): Promise<Donation[]> {
    return await db.select().from(donations);
  }

  async getDonation(id: string): Promise<Donation | undefined> {
    const [donation] = await db.select().from(donations).where(eq(donations.id, id));
    return donation;
  }

  async createDonation(donationData: InsertDonation): Promise<Donation> {
    const [donation] = await db.insert(donations).values(donationData).returning();
    return donation;
  }

  // Event settings methods
  async getEventSettings(): Promise<EventSettings | undefined> {
    const [settings] = await db.select().from(eventSettings).limit(1);
    return settings;
  }

  async updateEventSettings(settingsData: InsertEventSettings): Promise<EventSettings> {
    // Try to update existing settings first
    const existing = await this.getEventSettings();
    if (existing) {
      const [updated] = await db.update(eventSettings)
        .set(settingsData)
        .where(eq(eventSettings.id, existing.id))
        .returning();
      return updated;
    } else {
      // Create new settings if none exist
      const [created] = await db.insert(eventSettings).values(settingsData).returning();
      return created;
    }
  }

  // Auction methods
  async getAuctionItems(): Promise<AuctionItem[]> {
    return await db.select().from(auctionItems);
  }

  async getAuctionItem(id: string): Promise<AuctionItem | undefined> {
    const [item] = await db.select().from(auctionItems).where(eq(auctionItems.id, id));
    return item;
  }

  async createAuctionItem(itemData: InsertAuctionItem): Promise<AuctionItem> {
    const [item] = await db.insert(auctionItems).values(itemData).returning();
    return item;
  }

  async updateAuctionItem(id: string, updates: Partial<AuctionItem>): Promise<AuctionItem | undefined> {
    const [item] = await db.update(auctionItems)
      .set(updates)
      .where(eq(auctionItems.id, id))
      .returning();
    return item;
  }

  // Bid methods
  async getBids(auctionItemId: string): Promise<Bid[]> {
    return await db.select().from(bids).where(eq(bids.auctionItemId, auctionItemId));
  }

  async createBid(bidData: InsertBid): Promise<Bid> {
    const [bid] = await db.insert(bids).values(bidData).returning();
    return bid;
  }

  async getHighestBid(auctionItemId: string): Promise<Bid | undefined> {
    const bidList = await this.getBids(auctionItemId);
    return bidList.sort((a, b) => b.bidAmount - a.bidAmount)[0];
  }

  // Silent Auction methods
  async getSilentAuctionItems(): Promise<SilentAuctionItem[]> {
    return await db.select().from(silentAuctionItems);
  }

  async getSilentAuctionItem(id: string): Promise<SilentAuctionItem | undefined> {
    const [item] = await db.select().from(silentAuctionItems).where(eq(silentAuctionItems.id, id));
    return item;
  }

  async createSilentAuctionItem(itemData: InsertSilentAuctionItem): Promise<SilentAuctionItem> {
    const [item] = await db.insert(silentAuctionItems).values(itemData).returning();
    return item;
  }

  async updateSilentAuctionItem(id: string, updates: Partial<SilentAuctionItem>): Promise<SilentAuctionItem | undefined> {
    const [item] = await db.update(silentAuctionItems)
      .set(updates)
      .where(eq(silentAuctionItems.id, id))
      .returning();
    return item;
  }

  // Silent Auction Bid methods
  async getSilentAuctionBids(silentAuctionItemId: string): Promise<SilentAuctionBid[]> {
    return await db.select().from(silentAuctionBids).where(eq(silentAuctionBids.silentAuctionItemId, silentAuctionItemId));
  }

  async createSilentAuctionBid(bidData: InsertSilentAuctionBid): Promise<SilentAuctionBid> {
    const [bid] = await db.insert(silentAuctionBids).values(bidData).returning();
    return bid;
  }

  async getHighestSilentAuctionBid(silentAuctionItemId: string): Promise<SilentAuctionBid | undefined> {
    const bidList = await this.getSilentAuctionBids(silentAuctionItemId);
    return bidList.sort((a, b) => b.amount - a.amount)[0];
  }

  // Past Participants methods
  async getPastParticipants(): Promise<PastParticipant[]> {
    return await db.select().from(pastParticipants);
  }

  async getPastParticipant(id: string): Promise<PastParticipant | undefined> {
    const [participant] = await db.select().from(pastParticipants).where(eq(pastParticipants.id, id));
    return participant;
  }

  async createPastParticipant(participantData: InsertPastParticipant): Promise<PastParticipant> {
    const [participant] = await db.insert(pastParticipants).values(participantData).returning();
    return participant;
  }

  async searchPastParticipants(query: string): Promise<PastParticipant[]> {
    const searchTerm = `%${query}%`;
    return await db.select().from(pastParticipants).where(
      or(
        like(pastParticipants.firstName, searchTerm),
        like(pastParticipants.lastName, searchTerm),
        like(pastParticipants.primaryEmail, searchTerm),
        like(pastParticipants.primaryPhone, searchTerm)
      )
    );
  }

  // Corporate Partners methods
  async getCorporatePartners(): Promise<CorporatePartner[]> {
    return await db.select().from(corporatePartners);
  }

  async getCorporatePartner(id: string): Promise<CorporatePartner | undefined> {
    const [partner] = await db.select().from(corporatePartners).where(eq(corporatePartners.id, id));
    return partner;
  }

  async createCorporatePartner(partnerData: InsertCorporatePartner): Promise<CorporatePartner> {
    const [partner] = await db.insert(corporatePartners).values(partnerData).returning();
    return partner;
  }

  async searchCorporatePartners(query: string): Promise<CorporatePartner[]> {
    const searchTerm = `%${query}%`;
    return await db.select().from(corporatePartners).where(
      or(
        like(corporatePartners.companyName, searchTerm),
        like(corporatePartners.contactEmail, searchTerm),
        like(corporatePartners.contactPhone, searchTerm)
      )
    );
  }

  // Analytics methods
  async getTotalRevenue(): Promise<number> {
    const ticketRevenue = await db.select().from(tickets);
    const donationRevenue = await db.select().from(donations);
    
    const ticketTotal = ticketRevenue.reduce((sum, ticket) => sum + ticket.price, 0);
    const donationTotal = donationRevenue.reduce((sum, donation) => sum + donation.amount, 0);
    
    return ticketTotal + donationTotal;
  }

  async getTicketsSoldByType(): Promise<{ vip: number; premium: number; general: number }> {
    const allTickets = await db.select().from(tickets);
    
    return {
      vip: allTickets.filter(t => t.seatType.toLowerCase() === 'vip').length,
      premium: allTickets.filter(t => t.seatType.toLowerCase() === 'premium').length,
      general: allTickets.filter(t => t.seatType.toLowerCase() === 'general').length,
    };
  }

  async getDonationsByMonth(): Promise<{ month: string; amount: number }[]> {
    const allDonations = await db.select().from(donations);
    const monthMap = new Map<string, number>();
    
    allDonations.forEach(donation => {
      const month = donation.createdAt.toLocaleString('en-US', { month: 'short', year: 'numeric' });
      monthMap.set(month, (monthMap.get(month) || 0) + donation.amount);
    });
    
    return Array.from(monthMap.entries()).map(([month, amount]) => ({ month, amount }));
  }

  async getTopDonors(): Promise<{ name: string; amount: number; type: string }[]> {
    const allDonations = await db.select().from(donations);
    const donorMap = new Map<string, { amount: number; type: string }>();
    
    allDonations.forEach(donation => {
      const name = donation.isAnonymous ? "Anonymous Donor" : donation.donorName;
      const existing = donorMap.get(name);
      if (existing) {
        existing.amount += donation.amount;
      } else {
        donorMap.set(name, {
          amount: donation.amount,
          type: donation.donorType
        });
      }
    });
    
    return Array.from(donorMap.entries())
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 10);
  }

  // Payment tracking methods
  async updateBidPayment(bidId: string, paymentIntentId: string, paymentStatus: string): Promise<Bid> {
    const [updatedBid] = await db
      .update(bids)
      .set({ 
        paymentIntentId, 
        paymentStatus 
      })
      .where(eq(bids.id, bidId))
      .returning();
    return updatedBid;
  }
}

export const storage = new DatabaseStorage();