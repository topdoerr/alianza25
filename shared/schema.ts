import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, decimal, serial, index, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  isAlianzaTeam: boolean("is_alianza_team").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const tickets = pgTable("tickets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: text("order_id").notNull(),
  seatId: text("seat_id").notNull(),
  seatType: text("seat_type").notNull(), // VIP, Premium, General
  price: integer("price").notNull(),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone"),
  status: text("status").notNull().default("confirmed"), // confirmed, pending, cancelled
  checkedIn: boolean("checked_in").default(false),
  paymentIntentId: text("payment_intent_id"), // Stripe payment intent ID
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const donations = pgTable("donations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  donorName: text("donor_name").notNull(),
  donorEmail: text("donor_email"),
  amount: integer("amount").notNull(),
  donorType: text("donor_type").notNull(), // individual, corporate
  isAnonymous: boolean("is_anonymous").default(false),
  paymentIntentId: text("payment_intent_id"), // Stripe payment intent ID
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const eventSettings = pgTable("event_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventName: text("event_name").notNull(),
  eventDate: text("event_date").notNull(),
  venue: text("venue").notNull(),
  maxCapacity: integer("max_capacity").notNull(),
  vipPrice: integer("vip_price").notNull(),
  premiumPrice: integer("premium_price").notNull(),
  generalPrice: integer("general_price").notNull(),
  salesActive: boolean("sales_active").default(true),
});

export const auctionItems = pgTable("auction_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  startingBid: integer("starting_bid").notNull(),
  currentBid: integer("current_bid").notNull(),
  bidIncrement: integer("bid_increment").default(25).notNull(),
  imageUrl: text("image_url"),
  isActive: boolean("is_active").default(true),
  endTime: timestamp("end_time").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const bids = pgTable("bids", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  auctionItemId: varchar("auction_item_id").references(() => auctionItems.id).notNull(),
  bidderName: text("bidder_name").notNull(),
  bidderEmail: text("bidder_email").notNull(),
  bidAmount: integer("bid_amount").notNull(),
  paymentIntentId: text("payment_intent_id"), // Stripe payment intent ID for winning bid
  paymentStatus: text("payment_status").default("pending"), // pending, paid, failed
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const pastParticipants = pgTable("past_participants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  oneCauseId: text("one_cause_id"),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  primaryPhone: text("primary_phone"),
  primaryEmail: text("primary_email"),
  totalContributions: decimal("total_contributions", { precision: 10, scale: 2 }).default('0.00'),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTicketSchema = createInsertSchema(tickets).omit({
  id: true,
  createdAt: true,
});

export const insertDonationSchema = createInsertSchema(donations).omit({
  id: true,
  createdAt: true,
});

export const insertEventSettingsSchema = createInsertSchema(eventSettings).omit({
  id: true,
});

export const insertAuctionItemSchema = createInsertSchema(auctionItems).omit({
  id: true,
  createdAt: true,
});

export const insertBidSchema = createInsertSchema(bids).omit({
  id: true,
  createdAt: true,
});

export const checkoutFormSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  cardNumber: z.string().min(1, "Card number is required"),
  expiryDate: z.string().min(1, "Expiry date is required"),
  cvv: z.string().min(1, "CVV is required"),
  streetAddress: z.string().min(1, "Street address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  zipCode: z.string().min(1, "ZIP code is required"),
});

export type User = typeof users.$inferSelect;
export type UpsertUser = typeof users.$inferInsert;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Ticket = typeof tickets.$inferSelect;
export type InsertTicket = z.infer<typeof insertTicketSchema>;
export type Donation = typeof donations.$inferSelect;
export type InsertDonation = z.infer<typeof insertDonationSchema>;
export type EventSettings = typeof eventSettings.$inferSelect;
export type InsertEventSettings = z.infer<typeof insertEventSettingsSchema>;
export type AuctionItem = typeof auctionItems.$inferSelect;
export type InsertAuctionItem = z.infer<typeof insertAuctionItemSchema>;
export type Bid = typeof bids.$inferSelect;
export type InsertBid = z.infer<typeof insertBidSchema>;
export type CheckoutForm = z.infer<typeof checkoutFormSchema>;

// Silent Auction Items
export const silentAuctionItems = pgTable("silent_auction_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  startingBid: integer("starting_bid").notNull(),
  bidIncrement: integer("bid_increment").default(10),
  currentBid: integer("current_bid").notNull(),
  imageUrl: text("image_url"),
  category: text("category").default("General"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSilentAuctionItemSchema = createInsertSchema(silentAuctionItems).omit({
  id: true,
  createdAt: true,
});

export type SilentAuctionItem = typeof silentAuctionItems.$inferSelect;
export type InsertSilentAuctionItem = z.infer<typeof insertSilentAuctionItemSchema>;

// Silent Auction Bids
export const silentAuctionBids = pgTable("silent_auction_bids", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  silentAuctionItemId: varchar("silent_auction_item_id").references(() => silentAuctionItems.id).notNull(),
  bidderName: text("bidder_name").notNull(),
  bidderEmail: text("bidder_email"),
  bidderPhone: text("bidder_phone"),
  amount: integer("amount").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSilentAuctionBidSchema = createInsertSchema(silentAuctionBids).omit({
  id: true,
  createdAt: true,
});

export type SilentAuctionBid = typeof silentAuctionBids.$inferSelect;
export type InsertSilentAuctionBid = z.infer<typeof insertSilentAuctionBidSchema>;

export const insertPastParticipantSchema = createInsertSchema(pastParticipants).omit({
  id: true,
  createdAt: true,
});

export type PastParticipant = typeof pastParticipants.$inferSelect;
export type InsertPastParticipant = z.infer<typeof insertPastParticipantSchema>;

// Corporate Partners/Sponsors table
export const corporatePartners = pgTable("corporate_partners", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyName: text("company_name").notNull(),
  companyExternalId: text("company_external_id"),
  address: text("address"),
  city: text("city"),
  state: text("state"),
  zipCode: text("zip_code"),
  contactFirstName: text("contact_first_name"),
  contactLastName: text("contact_last_name"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  totalContributions: text("total_contributions").default("0.00"),
  visibleToSupporters: boolean("visible_to_supporters").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCorporatePartnerSchema = createInsertSchema(corporatePartners).omit({
  id: true,
  createdAt: true,
});

export type CorporatePartner = typeof corporatePartners.$inferSelect;
export type InsertCorporatePartner = z.infer<typeof insertCorporatePartnerSchema>;
