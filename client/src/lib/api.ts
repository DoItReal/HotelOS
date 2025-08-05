import { apiRequest } from "./queryClient";
import type { Device, ServiceRequest, Survey, Notification, RoomServiceOrder } from "@shared/schema";

interface WeatherData {
  temp: number;
  condition: string;
  high: number;
  low: number;
  icon: string;
}

interface EventData {
  id: string;
  title: string;
  location: string;
  time: string;
  date: string;
}

export const api = {
  // Weather
  getWeather: async (lat?: string, lon?: string): Promise<WeatherData> => {
    const params = new URLSearchParams();
    if (lat) params.append('lat', lat);
    if (lon) params.append('lon', lon);
    const res = await apiRequest('GET', `/api/weather?${params}`);
    return res.json();
  },

  // Events
  getEvents: async (): Promise<EventData[]> => {
    const res = await apiRequest('GET', '/api/events');
    return res.json();
  },

  // Guests
  getGuest: async (id: string) => {
    const res = await apiRequest('GET', `/api/guests/${id}`);
    return res.json();
  },

  getGuestByRoom: async (roomNumber: string) => {
    const res = await apiRequest('GET', `/api/guests/by-room/${roomNumber}`);
    return res.json();
  },

  updateGuestStatus: async (id: string, status: string) => {
    const res = await apiRequest('PATCH', `/api/guests/${id}/status`, { status });
    return res.json();
  },

  // Devices
  getDevices: async (): Promise<Device[]> => {
    const res = await apiRequest('GET', '/api/devices');
    return res.json();
  },

  createDevice: async (device: any) => {
    const res = await apiRequest('POST', '/api/devices', device);
    return res.json();
  },

  updateDeviceStatus: async (id: string, status: string) => {
    const res = await apiRequest('PATCH', `/api/devices/${id}/status`, { status });
    return res.json();
  },

  deleteDevice: async (id: string) => {
    await apiRequest('DELETE', `/api/devices/${id}`);
  },

  // Service Requests
  getServiceRequests: async (): Promise<ServiceRequest[]> => {
    const res = await apiRequest('GET', '/api/service-requests');
    return res.json();
  },

  createServiceRequest: async (request: any) => {
    const res = await apiRequest('POST', '/api/service-requests', request);
    return res.json();
  },

  updateServiceRequestStatus: async (id: string, status: string, assignedTo?: string) => {
    const res = await apiRequest('PATCH', `/api/service-requests/${id}/status`, { 
      status, 
      assignedTo 
    });
    return res.json();
  },

  // Surveys
  getSurveys: async (): Promise<Survey[]> => {
    const res = await apiRequest('GET', '/api/surveys');
    return res.json();
  },

  createSurvey: async (survey: any) => {
    const res = await apiRequest('POST', '/api/surveys', survey);
    return res.json();
  },

  // Notifications
  getNotifications: async (): Promise<Notification[]> => {
    const res = await apiRequest('GET', '/api/notifications');
    return res.json();
  },

  createNotification: async (notification: any) => {
    const res = await apiRequest('POST', '/api/notifications', notification);
    return res.json();
  },

  // Room Service Orders
  getRoomServiceOrders: async (): Promise<RoomServiceOrder[]> => {
    const res = await apiRequest('GET', '/api/room-service-orders');
    return res.json();
  },

  createRoomServiceOrder: async (order: any) => {
    const res = await apiRequest('POST', '/api/room-service-orders', order);
    return res.json();
  },

  updateRoomServiceOrderStatus: async (id: string, status: string) => {
    const res = await apiRequest('PATCH', `/api/room-service-orders/${id}/status`, { status });
    return res.json();
  },
};
