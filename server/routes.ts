import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertGuestSchema, insertDeviceSchema, insertServiceRequestSchema, 
  insertSurveySchema, insertNotificationSchema, insertRoomServiceOrderSchema 
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Initialize mock data for development
  await initializeMockData();
  
  async function initializeMockData() {
    try {
      // Create sample users if none exist
      const existingUsers = await storage.getUserByUsername("sarah.guest");
      if (!existingUsers) {
        // Create sample guest user
        const guestUser = await storage.createUser({
          username: "sarah.guest",
          password: "password123",
          role: "guest"
        });
        
        // Create guest profile
        const guest = await storage.createGuest({
          userId: guestUser.id,
          name: "Sarah Johnson",
          roomNumber: "4A2",
          checkInDate: new Date("2024-03-10"),
          checkOutDate: new Date("2024-03-15"),
          status: "checked_in"
        });
        
        // Create staff user
        const staffUser = await storage.createUser({
          username: "marcus.staff",
          password: "password123", 
          role: "staff"
        });
        
        // Create sample devices
        await storage.createDevice({
          deviceId: "TAB-4A2-001",
          type: "tablet",
          location: "Room 4A2",
          status: "online"
        });
        
        await storage.createDevice({
          deviceId: "TV-4A2-001", 
          type: "tv",
          location: "Room 4A2",
          status: "online"
        });
        
        await storage.createDevice({
          deviceId: "KIOSK-LOBBY-001",
          type: "kiosk",
          location: "Main Lobby",
          status: "online"
        });
        
        // Create sample service requests
        await storage.createServiceRequest({
          guestId: guest.id,
          type: "housekeeping",
          description: "Fresh towels needed",
          priority: "medium"
        });
        
        await storage.createServiceRequest({
          guestId: guest.id,
          type: "room_service",
          description: "Dinner order for two",
          priority: "high"
        });
        
        // Create sample survey
        await storage.createSurvey({
          guestId: guest.id,
          rating: 5,
          feedback: "Excellent service and beautiful room!",
          category: "overall"
        });
        
        console.log("✓ Mock data initialized successfully");
      }
    } catch (error) {
      console.error("Failed to initialize mock data:", error);
    }
  }
  
  // Weather API integration (mock data for development)
  app.get("/api/weather", async (req, res) => {
    try {
      const apiKey = process.env.OPENWEATHER_API_KEY || process.env.WEATHER_API_KEY;
      
      if (!apiKey) {
        // Return mock weather data for development
        const mockWeatherData = {
          temp: 72,
          condition: "partly cloudy",
          high: 78,
          low: 65,
          icon: "02d"
        };
        return res.json(mockWeatherData);
      }
      
      // Default to NYC coordinates if not provided
      const lat = req.query.lat || "40.7128";
      const lon = req.query.lon || "-74.0060";
      
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=imperial`
      );
      
      if (!response.ok) {
        throw new Error(`Weather API error: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      res.json({
        temp: Math.round(data.main.temp),
        condition: data.weather[0].description,
        high: Math.round(data.main.temp_max),
        low: Math.round(data.main.temp_min),
        icon: data.weather[0].icon
      });
    } catch (error) {
      console.error("Weather API error:", error);
      res.status(500).json({ message: "Failed to fetch weather data" });
    }
  });

  // Local events (mock data for now - would integrate with real events API)
  app.get("/api/events", async (req, res) => {
    try {
      // Mock events data - in real implementation, integrate with local events API
      const events = [
        {
          id: "1",
          title: "Art Gallery Opening",
          location: "Downtown Cultural Center",
          time: "6:00 PM",
          date: new Date().toISOString().split('T')[0]
        },
        {
          id: "2", 
          title: "Jazz Night",
          location: "Blue Note Lounge",
          time: "8:00 PM",
          date: new Date().toISOString().split('T')[0]
        }
      ];
      
      res.json(events);
    } catch (error) {
      console.error("Events API error:", error);
      res.status(500).json({ message: "Failed to fetch events data" });
    }
  });

  // Guest routes
  app.get("/api/guests/:id", async (req, res) => {
    try {
      const guest = await storage.getGuest(req.params.id);
      if (!guest) {
        return res.status(404).json({ message: "Guest not found" });
      }
      res.json(guest);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch guest" });
    }
  });

  app.get("/api/guests/by-room/:roomNumber", async (req, res) => {
    try {
      const guest = await storage.getGuestByRoomNumber(req.params.roomNumber);
      if (!guest) {
        return res.status(404).json({ message: "Guest not found" });
      }
      res.json(guest);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch guest" });
    }
  });

  app.post("/api/guests", async (req, res) => {
    try {
      const validatedData = insertGuestSchema.parse(req.body);
      const guest = await storage.createGuest(validatedData);
      res.status(201).json(guest);
    } catch (error) {
      res.status(400).json({ message: "Invalid guest data" });
    }
  });

  app.patch("/api/guests/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      const guest = await storage.updateGuestStatus(req.params.id, status);
      if (!guest) {
        return res.status(404).json({ message: "Guest not found" });
      }
      res.json(guest);
    } catch (error) {
      res.status(500).json({ message: "Failed to update guest status" });
    }
  });

  // Device routes
  app.get("/api/devices", async (req, res) => {
    try {
      const devices = await storage.getAllDevices();
      res.json(devices);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch devices" });
    }
  });

  app.post("/api/devices", async (req, res) => {
    try {
      const validatedData = insertDeviceSchema.parse(req.body);
      const device = await storage.createDevice(validatedData);
      res.status(201).json(device);
    } catch (error) {
      res.status(400).json({ message: "Invalid device data" });
    }
  });

  app.patch("/api/devices/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      const device = await storage.updateDeviceStatus(req.params.id, status);
      if (!device) {
        return res.status(404).json({ message: "Device not found" });
      }
      res.json(device);
    } catch (error) {
      res.status(500).json({ message: "Failed to update device status" });
    }
  });

  app.delete("/api/devices/:id", async (req, res) => {
    try {
      const success = await storage.deleteDevice(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Device not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete device" });
    }
  });

  // Service Request routes
  app.get("/api/service-requests", async (req, res) => {
    try {
      const requests = await storage.getAllServiceRequests();
      res.json(requests);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch service requests" });
    }
  });

  app.get("/api/service-requests/guest/:guestId", async (req, res) => {
    try {
      const requests = await storage.getServiceRequestsByGuest(req.params.guestId);
      res.json(requests);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch service requests" });
    }
  });

  app.post("/api/service-requests", async (req, res) => {
    try {
      const validatedData = insertServiceRequestSchema.parse(req.body);
      const request = await storage.createServiceRequest(validatedData);
      res.status(201).json(request);
    } catch (error) {
      res.status(400).json({ message: "Invalid service request data" });
    }
  });

  app.patch("/api/service-requests/:id/status", async (req, res) => {
    try {
      const { status, assignedTo } = req.body;
      const request = await storage.updateServiceRequestStatus(req.params.id, status, assignedTo);
      if (!request) {
        return res.status(404).json({ message: "Service request not found" });
      }
      res.json(request);
    } catch (error) {
      res.status(500).json({ message: "Failed to update service request" });
    }
  });

  // Survey routes
  app.get("/api/surveys", async (req, res) => {
    try {
      const surveys = await storage.getAllSurveys();
      res.json(surveys);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch surveys" });
    }
  });

  app.post("/api/surveys", async (req, res) => {
    try {
      const validatedData = insertSurveySchema.parse(req.body);
      const survey = await storage.createSurvey(validatedData);
      res.status(201).json(survey);
    } catch (error) {
      res.status(400).json({ message: "Invalid survey data" });
    }
  });

  // Notification routes
  app.get("/api/notifications", async (req, res) => {
    try {
      const notifications = await storage.getAllNotifications();
      res.json(notifications);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.post("/api/notifications", async (req, res) => {
    try {
      const validatedData = insertNotificationSchema.parse(req.body);
      const notification = await storage.createNotification(validatedData);
      res.status(201).json(notification);
    } catch (error) {
      res.status(400).json({ message: "Invalid notification data" });
    }
  });

  app.patch("/api/notifications/:id/sent", async (req, res) => {
    try {
      const notification = await storage.markNotificationAsSent(req.params.id);
      if (!notification) {
        return res.status(404).json({ message: "Notification not found" });
      }
      res.json(notification);
    } catch (error) {
      res.status(500).json({ message: "Failed to mark notification as sent" });
    }
  });

  // Room Service Order routes
  app.get("/api/room-service-orders", async (req, res) => {
    try {
      const orders = await storage.getAllRoomServiceOrders();
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch room service orders" });
    }
  });

  app.get("/api/room-service-orders/guest/:guestId", async (req, res) => {
    try {
      const orders = await storage.getRoomServiceOrdersByGuest(req.params.guestId);
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch room service orders" });
    }
  });

  app.post("/api/room-service-orders", async (req, res) => {
    try {
      const validatedData = insertRoomServiceOrderSchema.parse(req.body);
      const order = await storage.createRoomServiceOrder(validatedData);
      res.status(201).json(order);
    } catch (error) {
      res.status(400).json({ message: "Invalid room service order data" });
    }
  });

  app.patch("/api/room-service-orders/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      const order = await storage.updateRoomServiceOrderStatus(req.params.id, status);
      if (!order) {
        return res.status(404).json({ message: "Room service order not found" });
      }
      res.json(order);
    } catch (error) {
      res.status(500).json({ message: "Failed to update room service order" });
    }
  });

  // Serve standalone kiosk app
  app.use('/kiosk-app', express.static('kiosk-app'));

  const httpServer = createServer(app);
  return httpServer;
}
