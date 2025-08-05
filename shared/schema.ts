import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("guest"), // guest, staff, manager
  createdAt: timestamp("created_at").defaultNow(),
});

export const guests = pgTable("guests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  name: text("name").notNull(),
  roomNumber: text("room_number").notNull(),
  checkInDate: timestamp("check_in_date").notNull(),
  checkOutDate: timestamp("check_out_date").notNull(),
  status: text("status").notNull().default("checked_in"), // checked_in, checked_out
  // PMS Integration fields
  pmsGuestId: text("pms_guest_id"),
  reservationNumber: text("reservation_number"),
  email: text("email"),
  phone: text("phone"),
  loyaltyTier: text("loyalty_tier"), // bronze, silver, gold, platinum
  preferences: text("preferences"), // JSON string for guest preferences
});

export const devices = pgTable("devices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  deviceId: text("device_id").notNull().unique(),
  type: text("type").notNull(), // tablet, tv, mobile, kiosk
  location: text("location").notNull(),
  status: text("status").notNull().default("online"), // online, offline
  lastSeen: timestamp("last_seen").defaultNow(),
  config: jsonb("config"),
});

export const serviceRequests = pgTable("service_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  guestId: varchar("guest_id").references(() => guests.id),
  type: text("type").notNull(), // housekeeping, maintenance, concierge, room_service
  description: text("description").notNull(),
  priority: text("priority").notNull().default("medium"), // low, medium, high, urgent
  status: text("status").notNull().default("pending"), // pending, assigned, completed, cancelled
  assignedTo: varchar("assigned_to").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const surveys = pgTable("surveys", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  guestId: varchar("guest_id").references(() => guests.id),
  rating: integer("rating").notNull(), // 1-5
  feedback: text("feedback"),
  category: text("category"), // overall, cleanliness, service, amenities
  createdAt: timestamp("created_at").defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  message: text("message").notNull(),
  targetAudience: text("target_audience").notNull(), // all_guests, specific_room, checkin_today, vip_guests
  targetValue: text("target_value"), // room number, guest ID, etc.
  sentBy: varchar("sent_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  sent: boolean("sent").default(false),
});

export const roomServiceOrders = pgTable("room_service_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  guestId: varchar("guest_id").references(() => guests.id),
  items: jsonb("items").notNull(),
  totalAmount: integer("total_amount").notNull(), // in cents
  status: text("status").notNull().default("pending"), // pending, preparing, delivered, cancelled
  specialInstructions: text("special_instructions"),
  createdAt: timestamp("created_at").defaultNow(),
  deliveredAt: timestamp("delivered_at"),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  assignedRequests: many(serviceRequests),
  sentNotifications: many(notifications),
}));

export const guestsRelations = relations(guests, ({ one, many }) => ({
  user: one(users, { fields: [guests.userId], references: [users.id] }),
  serviceRequests: many(serviceRequests),
  surveys: many(surveys),
  roomServiceOrders: many(roomServiceOrders),
}));

export const serviceRequestsRelations = relations(serviceRequests, ({ one }) => ({
  guest: one(guests, { fields: [serviceRequests.guestId], references: [guests.id] }),
  assignedUser: one(users, { fields: [serviceRequests.assignedTo], references: [users.id] }),
}));

export const surveysRelations = relations(surveys, ({ one }) => ({
  guest: one(guests, { fields: [surveys.guestId], references: [guests.id] }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  sender: one(users, { fields: [notifications.sentBy], references: [users.id] }),
}));

export const roomServiceOrdersRelations = relations(roomServiceOrders, ({ one }) => ({
  guest: one(guests, { fields: [roomServiceOrders.guestId], references: [guests.id] }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertGuestSchema = createInsertSchema(guests).omit({ id: true });
export const insertDeviceSchema = createInsertSchema(devices).omit({ id: true, lastSeen: true });
export const insertServiceRequestSchema = createInsertSchema(serviceRequests).omit({ 
  id: true, 
  createdAt: true, 
  completedAt: true 
});
export const insertSurveySchema = createInsertSchema(surveys).omit({ id: true, createdAt: true });
export const insertNotificationSchema = createInsertSchema(notifications).omit({ 
  id: true, 
  createdAt: true, 
  sent: true 
});
export const insertRoomServiceOrderSchema = createInsertSchema(roomServiceOrders).omit({ 
  id: true, 
  createdAt: true, 
  deliveredAt: true 
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Guest = typeof guests.$inferSelect;
export type InsertGuest = z.infer<typeof insertGuestSchema>;
export type Device = typeof devices.$inferSelect; 
export type InsertDevice = z.infer<typeof insertDeviceSchema>;
export type ServiceRequest = typeof serviceRequests.$inferSelect;
export type InsertServiceRequest = z.infer<typeof insertServiceRequestSchema>;
export type Survey = typeof surveys.$inferSelect;
export type InsertSurvey = z.infer<typeof insertSurveySchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type RoomServiceOrder = typeof roomServiceOrders.$inferSelect;
export type InsertRoomServiceOrder = z.infer<typeof insertRoomServiceOrderSchema>;
