import { 
  users, guests, devices, serviceRequests, surveys, notifications, roomServiceOrders,
  type User, type InsertUser, type Guest, type InsertGuest, type Device, type InsertDevice,
  type ServiceRequest, type InsertServiceRequest, type Survey, type InsertSurvey,
  type Notification, type InsertNotification, type RoomServiceOrder, type InsertRoomServiceOrder
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Guest methods
  getGuest(id: string): Promise<Guest | undefined>;
  getGuestByUserId(userId: string): Promise<Guest | undefined>;
  getGuestByRoomNumber(roomNumber: string): Promise<Guest | undefined>;
  createGuest(guest: InsertGuest): Promise<Guest>;
  updateGuestStatus(id: string, status: string): Promise<Guest | undefined>;

  // Device methods
  getAllDevices(): Promise<Device[]>;
  getDevice(id: string): Promise<Device | undefined>;
  getDeviceByDeviceId(deviceId: string): Promise<Device | undefined>;
  createDevice(device: InsertDevice): Promise<Device>;
  updateDeviceStatus(id: string, status: string): Promise<Device | undefined>;
  deleteDevice(id: string): Promise<boolean>;

  // Service Request methods
  getAllServiceRequests(): Promise<ServiceRequest[]>;
  getServiceRequest(id: string): Promise<ServiceRequest | undefined>;
  getServiceRequestsByGuest(guestId: string): Promise<ServiceRequest[]>;
  createServiceRequest(request: InsertServiceRequest): Promise<ServiceRequest>;
  updateServiceRequestStatus(id: string, status: string, assignedTo?: string): Promise<ServiceRequest | undefined>;

  // Survey methods
  getAllSurveys(): Promise<Survey[]>;
  getSurvey(id: string): Promise<Survey | undefined>;
  getSurveysByGuest(guestId: string): Promise<Survey[]>;
  createSurvey(survey: InsertSurvey): Promise<Survey>;

  // Notification methods
  getAllNotifications(): Promise<Notification[]>;
  getNotification(id: string): Promise<Notification | undefined>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationAsSent(id: string): Promise<Notification | undefined>;

  // Room Service Order methods
  getAllRoomServiceOrders(): Promise<RoomServiceOrder[]>;
  getRoomServiceOrder(id: string): Promise<RoomServiceOrder | undefined>;
  getRoomServiceOrdersByGuest(guestId: string): Promise<RoomServiceOrder[]>;
  createRoomServiceOrder(order: InsertRoomServiceOrder): Promise<RoomServiceOrder>;
  updateRoomServiceOrderStatus(id: string, status: string): Promise<RoomServiceOrder | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Guest methods
  async getGuest(id: string): Promise<Guest | undefined> {
    const [guest] = await db.select().from(guests).where(eq(guests.id, id));
    return guest || undefined;
  }

  async getGuestByUserId(userId: string): Promise<Guest | undefined> {
    const [guest] = await db.select().from(guests).where(eq(guests.userId, userId));
    return guest || undefined;
  }

  async getGuestByRoomNumber(roomNumber: string): Promise<Guest | undefined> {
    const [guest] = await db.select().from(guests).where(eq(guests.roomNumber, roomNumber));
    return guest || undefined;
  }

  async createGuest(insertGuest: InsertGuest): Promise<Guest> {
    const [guest] = await db.insert(guests).values(insertGuest).returning();
    return guest;
  }

  async updateGuestStatus(id: string, status: string): Promise<Guest | undefined> {
    const [guest] = await db.update(guests)
      .set({ status })
      .where(eq(guests.id, id))
      .returning();
    return guest || undefined;
  }

  // Device methods
  async getAllDevices(): Promise<Device[]> {
    return await db.select().from(devices).orderBy(desc(devices.lastSeen));
  }

  async getDevice(id: string): Promise<Device | undefined> {
    const [device] = await db.select().from(devices).where(eq(devices.id, id));
    return device || undefined;
  }

  async getDeviceByDeviceId(deviceId: string): Promise<Device | undefined> {
    const [device] = await db.select().from(devices).where(eq(devices.deviceId, deviceId));
    return device || undefined;
  }

  async createDevice(insertDevice: InsertDevice): Promise<Device> {
    const [device] = await db.insert(devices).values(insertDevice).returning();
    return device;
  }

  async updateDeviceStatus(id: string, status: string): Promise<Device | undefined> {
    const [device] = await db.update(devices)
      .set({ status, lastSeen: new Date() })
      .where(eq(devices.id, id))
      .returning();
    return device || undefined;
  }

  async deleteDevice(id: string): Promise<boolean> {
    const result = await db.delete(devices).where(eq(devices.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Service Request methods
  async getAllServiceRequests(): Promise<ServiceRequest[]> {
    return await db.select().from(serviceRequests).orderBy(desc(serviceRequests.createdAt));
  }

  async getServiceRequest(id: string): Promise<ServiceRequest | undefined> {
    const [request] = await db.select().from(serviceRequests).where(eq(serviceRequests.id, id));
    return request || undefined;
  }

  async getServiceRequestsByGuest(guestId: string): Promise<ServiceRequest[]> {
    return await db.select().from(serviceRequests)
      .where(eq(serviceRequests.guestId, guestId))
      .orderBy(desc(serviceRequests.createdAt));
  }

  async createServiceRequest(insertRequest: InsertServiceRequest): Promise<ServiceRequest> {
    const [request] = await db.insert(serviceRequests).values(insertRequest).returning();
    return request;
  }

  async updateServiceRequestStatus(id: string, status: string, assignedTo?: string): Promise<ServiceRequest | undefined> {
    const updateData: any = { status };
    if (assignedTo) updateData.assignedTo = assignedTo;
    if (status === 'completed') updateData.completedAt = new Date();

    const [request] = await db.update(serviceRequests)
      .set(updateData)
      .where(eq(serviceRequests.id, id))
      .returning();
    return request || undefined;
  }

  // Survey methods
  async getAllSurveys(): Promise<Survey[]> {
    return await db.select().from(surveys).orderBy(desc(surveys.createdAt));
  }

  async getSurvey(id: string): Promise<Survey | undefined> {
    const [survey] = await db.select().from(surveys).where(eq(surveys.id, id));
    return survey || undefined;
  }

  async getSurveysByGuest(guestId: string): Promise<Survey[]> {
    return await db.select().from(surveys)
      .where(eq(surveys.guestId, guestId))
      .orderBy(desc(surveys.createdAt));
  }

  async createSurvey(insertSurvey: InsertSurvey): Promise<Survey> {
    const [survey] = await db.insert(surveys).values(insertSurvey).returning();
    return survey;
  }

  // Notification methods
  async getAllNotifications(): Promise<Notification[]> {
    return await db.select().from(notifications).orderBy(desc(notifications.createdAt));
  }

  async getNotification(id: string): Promise<Notification | undefined> {
    const [notification] = await db.select().from(notifications).where(eq(notifications.id, id));
    return notification || undefined;
  }

  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const [notification] = await db.insert(notifications).values(insertNotification).returning();
    return notification;
  }

  async markNotificationAsSent(id: string): Promise<Notification | undefined> {
    const [notification] = await db.update(notifications)
      .set({ sent: true })
      .where(eq(notifications.id, id))
      .returning();
    return notification || undefined;
  }

  // Room Service Order methods
  async getAllRoomServiceOrders(): Promise<RoomServiceOrder[]> {
    return await db.select().from(roomServiceOrders).orderBy(desc(roomServiceOrders.createdAt));
  }

  async getRoomServiceOrder(id: string): Promise<RoomServiceOrder | undefined> {
    const [order] = await db.select().from(roomServiceOrders).where(eq(roomServiceOrders.id, id));
    return order || undefined;
  }

  async getRoomServiceOrdersByGuest(guestId: string): Promise<RoomServiceOrder[]> {
    return await db.select().from(roomServiceOrders)
      .where(eq(roomServiceOrders.guestId, guestId))
      .orderBy(desc(roomServiceOrders.createdAt));
  }

  async createRoomServiceOrder(insertOrder: InsertRoomServiceOrder): Promise<RoomServiceOrder> {
    const [order] = await db.insert(roomServiceOrders).values(insertOrder).returning();
    return order;
  }

  async updateRoomServiceOrderStatus(id: string, status: string): Promise<RoomServiceOrder | undefined> {
    const updateData: any = { status };
    if (status === 'delivered') updateData.deliveredAt = new Date();

    const [order] = await db.update(roomServiceOrders)
      .set(updateData)
      .where(eq(roomServiceOrders.id, id))
      .returning();
    return order || undefined;
  }
}

export const storage = new DatabaseStorage();
