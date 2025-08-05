import { db } from './db';
import { guests, users } from '@shared/schema';
import { eq } from 'drizzle-orm';

export interface PMSGuest {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  roomNumber: string;
  checkInDate: string;
  checkOutDate: string;
  reservationNumber: string;
  guestType: 'individual' | 'group' | 'corporate';
  loyaltyTier?: 'bronze' | 'silver' | 'gold' | 'platinum';
  preferences?: {
    roomType?: string;
    floorPreference?: string;
    amenities?: string[];
    dietary?: string[];
  };
  billingInfo?: {
    companyName?: string;
    address?: string;
    paymentMethod?: string;
  };
}

export interface PMSReservation {
  id: string;
  guestId: string;
  roomNumber: string;
  roomType: string;
  checkInDate: string;
  checkOutDate: string;
  status: 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled' | 'no_show';
  totalAmount: number;
  currency: string;
  specialRequests?: string[];
  rateCode?: string;
  packageCode?: string;
}

export interface PMSRoom {
  number: string;
  type: string;
  status: 'occupied' | 'vacant_clean' | 'vacant_dirty' | 'out_of_order' | 'maintenance';
  guestId?: string;
  checkInDate?: string;
  checkOutDate?: string;
  houseKeepingStatus: 'clean' | 'dirty' | 'inspected' | 'maintenance';
  lastCleaned?: string;
  maintenanceNotes?: string[];
}

export interface PMSCharge {
  id: string;
  guestId: string;
  roomNumber: string;
  amount: number;
  currency: string;
  description: string;
  category: 'room' | 'food_beverage' | 'spa' | 'phone' | 'minibar' | 'laundry' | 'other';
  timestamp: string;
  isPosted: boolean;
}

// PMS Integration Service
export class PMSIntegrationService {
  private apiBaseUrl: string;
  private apiKey: string;
  private hotelCode: string;

  constructor() {
    this.apiBaseUrl = process.env.PMS_API_URL || 'https://pms-api.hotel.com';
    this.apiKey = process.env.PMS_API_KEY || '';
    this.hotelCode = process.env.PMS_HOTEL_CODE || 'GRAND001';
  }

  // Guest Management Integration
  async syncGuestFromPMS(reservationNumber: string): Promise<PMSGuest | null> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/api/guests/reservation/${reservationNumber}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Hotel-Code': this.hotelCode,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        console.error('PMS API Error:', response.status, response.statusText);
        return this.getMockGuestData(reservationNumber);
      }

      const pmsGuest = await response.json();
      return this.mapPMSGuest(pmsGuest);
    } catch (error) {
      console.error('PMS Integration Error:', error);
      return this.getMockGuestData(reservationNumber);
    }
  }

  async createOrUpdateGuestFromPMS(pmsGuest: PMSGuest): Promise<void> {
    try {
      // Check if user already exists
      const existingUser = await db.select()
        .from(users)
        .where(eq(users.username, pmsGuest.email || `guest_${pmsGuest.id}`))
        .limit(1);

      let userId: string;

      if (existingUser.length === 0) {
        // Create new user
        const [newUser] = await db.insert(users).values({
          username: pmsGuest.email || `guest_${pmsGuest.id}`,
          password: 'temp_password', // Will be reset on first login
          role: 'guest'
        }).returning();
        userId = newUser.id;
      } else {
        userId = existingUser[0].id;
      }

      // Check if guest profile exists
      const existingGuest = await db.select()
        .from(guests)
        .where(eq(guests.userId, userId))
        .limit(1);

      const guestData = {
        userId,
        name: `${pmsGuest.firstName} ${pmsGuest.lastName}`,
        roomNumber: pmsGuest.roomNumber,
        checkInDate: new Date(pmsGuest.checkInDate),
        checkOutDate: new Date(pmsGuest.checkOutDate),
        status: 'checked_in' as const,
        pmsGuestId: pmsGuest.id,
        reservationNumber: pmsGuest.reservationNumber,
        email: pmsGuest.email,
        phone: pmsGuest.phone,
        loyaltyTier: pmsGuest.loyaltyTier,
        preferences: pmsGuest.preferences ? JSON.stringify(pmsGuest.preferences) : null
      };

      if (existingGuest.length === 0) {
        await db.insert(guests).values(guestData);
      } else {
        await db.update(guests)
          .set(guestData)
          .where(eq(guests.userId, userId));
      }
    } catch (error) {
      console.error('Error creating/updating guest from PMS:', error);
    }
  }

  // Room Status Integration
  async syncRoomStatus(): Promise<PMSRoom[]> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/api/rooms/status`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Hotel-Code': this.hotelCode,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        return this.getMockRoomData();
      }

      const rooms = await response.json();
      return rooms.map(this.mapPMSRoom);
    } catch (error) {
      console.error('Room sync error:', error);
      return this.getMockRoomData();
    }
  }

  // Billing Integration
  async postChargeToGuest(charge: Omit<PMSCharge, 'id' | 'timestamp' | 'isPosted'>): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/api/charges`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Hotel-Code': this.hotelCode,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...charge,
          timestamp: new Date().toISOString(),
          hotelCode: this.hotelCode
        })
      });

      if (!response.ok) {
        console.error('Failed to post charge to PMS:', response.status);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Charge posting error:', error);
      return false;
    }
  }

  // Reservation Management
  async getActiveReservations(): Promise<PMSReservation[]> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/api/reservations/active`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Hotel-Code': this.hotelCode,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        return this.getMockReservationData();
      }

      const reservations = await response.json();
      return reservations.map(this.mapPMSReservation);
    } catch (error) {
      console.error('Reservations sync error:', error);
      return this.getMockReservationData();
    }
  }

  // Housekeeping Integration
  async updateRoomStatus(roomNumber: string, status: PMSRoom['status'], notes?: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/api/rooms/${roomNumber}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Hotel-Code': this.hotelCode,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status,
          notes,
          timestamp: new Date().toISOString()
        })
      });

      return response.ok;
    } catch (error) {
      console.error('Room status update error:', error);
      return false;
    }
  }

  // Mock data for development/testing
  private getMockGuestData(reservationNumber: string): PMSGuest {
    return {
      id: `pms_guest_${Date.now()}`,
      firstName: 'Sarah',
      lastName: 'Johnson',
      email: 'sarah.johnson@email.com',
      phone: '+1-555-123-4567',
      roomNumber: '4A2',
      checkInDate: new Date().toISOString(),
      checkOutDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      reservationNumber,
      guestType: 'individual',
      loyaltyTier: 'gold',
      preferences: {
        roomType: 'king',
        floorPreference: 'high',
        amenities: ['late_checkout', 'newspaper'],
        dietary: ['vegetarian']
      }
    };
  }

  private getMockRoomData(): PMSRoom[] {
    return [
      {
        number: '4A2',
        type: 'king',
        status: 'occupied',
        guestId: 'pms_guest_1',
        checkInDate: new Date().toISOString(),
        checkOutDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        houseKeepingStatus: 'clean',
        lastCleaned: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
      },
      {
        number: '3B1',
        type: 'suite',
        status: 'vacant_clean',
        houseKeepingStatus: 'inspected',
        lastCleaned: new Date().toISOString()
      },
      {
        number: '2C3',
        type: 'double',
        status: 'maintenance',
        houseKeepingStatus: 'maintenance',
        maintenanceNotes: ['AC unit repair needed', 'Bathroom faucet dripping']
      }
    ];
  }

  private getMockReservationData(): PMSReservation[] {
    return [
      {
        id: 'res_001',
        guestId: 'pms_guest_1',
        roomNumber: '4A2',
        roomType: 'king',
        checkInDate: new Date().toISOString(),
        checkOutDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'checked_in',
        totalAmount: 450.00,
        currency: 'USD',
        specialRequests: ['late checkout', 'extra pillows'],
        rateCode: 'CORP',
        packageCode: 'WEEKEND'
      }
    ];
  }

  private mapPMSGuest(pmsData: any): PMSGuest {
    return {
      id: pmsData.guestId || pmsData.id,
      firstName: pmsData.firstName || pmsData.first_name,
      lastName: pmsData.lastName || pmsData.last_name,
      email: pmsData.email,
      phone: pmsData.phone || pmsData.phoneNumber,
      roomNumber: pmsData.roomNumber || pmsData.room_number,
      checkInDate: pmsData.checkInDate || pmsData.check_in_date,
      checkOutDate: pmsData.checkOutDate || pmsData.check_out_date,
      reservationNumber: pmsData.reservationNumber || pmsData.confirmation_number,
      guestType: pmsData.guestType || 'individual',
      loyaltyTier: pmsData.loyaltyTier || pmsData.loyalty_tier,
      preferences: pmsData.preferences || pmsData.guest_preferences
    };
  }

  private mapPMSRoom(pmsData: any): PMSRoom {
    return {
      number: pmsData.roomNumber || pmsData.room_number,
      type: pmsData.roomType || pmsData.room_type,
      status: pmsData.status || pmsData.room_status,
      guestId: pmsData.guestId || pmsData.guest_id,
      checkInDate: pmsData.checkInDate || pmsData.check_in_date,
      checkOutDate: pmsData.checkOutDate || pmsData.check_out_date,
      houseKeepingStatus: pmsData.houseKeepingStatus || pmsData.housekeeping_status || 'clean',
      lastCleaned: pmsData.lastCleaned || pmsData.last_cleaned,
      maintenanceNotes: pmsData.maintenanceNotes || pmsData.maintenance_notes || []
    };
  }

  private mapPMSReservation(pmsData: any): PMSReservation {
    return {
      id: pmsData.reservationId || pmsData.id,
      guestId: pmsData.guestId || pmsData.guest_id,
      roomNumber: pmsData.roomNumber || pmsData.room_number,
      roomType: pmsData.roomType || pmsData.room_type,
      checkInDate: pmsData.checkInDate || pmsData.check_in_date,
      checkOutDate: pmsData.checkOutDate || pmsData.check_out_date,
      status: pmsData.status || pmsData.reservation_status,
      totalAmount: pmsData.totalAmount || pmsData.total_amount || 0,
      currency: pmsData.currency || 'USD',
      specialRequests: pmsData.specialRequests || pmsData.special_requests || [],
      rateCode: pmsData.rateCode || pmsData.rate_code,
      packageCode: pmsData.packageCode || pmsData.package_code
    };
  }
}

export const pmsService = new PMSIntegrationService();