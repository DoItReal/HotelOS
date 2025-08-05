import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { RefreshCw, Users, Bed, DollarSign, Activity, Check, X, AlertTriangle, Clock } from 'lucide-react';

interface PMSRoom {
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

interface PMSReservation {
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
}

interface PMSHealth {
  status: 'connected' | 'disconnected';
  timestamp: string;
  message: string;
  error?: string;
}

export default function PMSIntegration() {
  const [reservationNumber, setReservationNumber] = useState('');
  const [selectedRoom, setSelectedRoom] = useState<PMSRoom | null>(null);
  const [newRoomStatus, setNewRoomStatus] = useState('');
  const [statusNotes, setStatusNotes] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // PMS Health Check
  const { data: pmsHealth, refetch: refetchHealth } = useQuery({
    queryKey: ['/api/pms/health'],
    refetchInterval: 30000, // Check every 30 seconds
  });

  // Room Status
  const { data: rooms, isLoading: roomsLoading, refetch: refetchRooms } = useQuery({
    queryKey: ['/api/pms/rooms/status'],
    refetchInterval: 60000, // Refresh every minute
  });

  // Active Reservations
  const { data: reservations, isLoading: reservationsLoading, refetch: refetchReservations } = useQuery({
    queryKey: ['/api/pms/reservations/active'],
    refetchInterval: 60000, // Refresh every minute
  });

  // Sync Guest Mutation
  const syncGuestMutation = useMutation({
    mutationFn: async (reservationNum: string) => {
      const response = await fetch(`/api/pms/sync-guest/${reservationNum}`, {
        method: 'POST',
      });
      if (!response.ok) throw new Error('Failed to sync guest');
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: 'Guest Synced',
        description: `Successfully synced ${data.guest.firstName} ${data.guest.lastName}`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/guests'] });
      setReservationNumber('');
    },
    onError: (error) => {
      toast({
        title: 'Sync Failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Update Room Status Mutation
  const updateRoomMutation = useMutation({
    mutationFn: async ({ roomNumber, status, notes }: { roomNumber: string; status: string; notes: string }) => {
      const response = await fetch(`/api/pms/rooms/${roomNumber}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, notes }),
      });
      if (!response.ok) throw new Error('Failed to update room status');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Room Updated',
        description: 'Room status updated successfully',
      });
      setSelectedRoom(null);
      setNewRoomStatus('');
      setStatusNotes('');
      refetchRooms();
    },
    onError: (error) => {
      toast({
        title: 'Update Failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleSyncGuest = () => {
    if (!reservationNumber.trim()) {
      toast({
        title: 'Invalid Input',
        description: 'Please enter a reservation number',
        variant: 'destructive',
      });
      return;
    }
    syncGuestMutation.mutate(reservationNumber);
  };

  const handleUpdateRoom = () => {
    if (!selectedRoom || !newRoomStatus) return;
    updateRoomMutation.mutate({
      roomNumber: selectedRoom.number,
      status: newRoomStatus,
      notes: statusNotes,
    });
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'connected':
      case 'occupied':
      case 'clean':
      case 'checked_in':
        return 'default';
      case 'vacant_clean':
      case 'inspected':
      case 'confirmed':
        return 'secondary';
      case 'vacant_dirty':
      case 'dirty':
      case 'cancelled':
        return 'destructive';
      case 'maintenance':
      case 'out_of_order':
        return 'outline';
      default:
        return 'secondary';
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-hotel-charcoal">PMS Integration</h1>
          <p className="text-gray-600 mt-2">Manage integration with Property Management System</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => {
            refetchHealth();
            refetchRooms();
            refetchReservations();
          }} variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh All
          </Button>
        </div>
      </div>

      {/* PMS Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            PMS System Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Badge variant={getStatusBadgeVariant((pmsHealth as PMSHealth)?.status)}>
                {(pmsHealth as PMSHealth)?.status === 'connected' ? (
                  <>
                    <Check className="w-3 h-3 mr-1" />
                    Connected
                  </>
                ) : (
                  <>
                    <X className="w-3 h-3 mr-1" />
                    Disconnected
                  </>
                )}
              </Badge>
              <span className="text-sm text-gray-600">
                {(pmsHealth as PMSHealth)?.message}
              </span>
            </div>
            <div className="text-sm text-gray-500">
              Last checked: {new Date((pmsHealth as PMSHealth)?.timestamp || Date.now()).toLocaleTimeString()}
            </div>
          </div>
          {(pmsHealth as PMSHealth)?.error && (
            <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center gap-2 text-red-700">
                <AlertTriangle className="w-4 h-4" />
                <span className="font-medium">Connection Error</span>
              </div>
              <p className="text-red-600 text-sm mt-1">{(pmsHealth as PMSHealth).error}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Guest Sync */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Guest Synchronization
            </CardTitle>
            <CardDescription>
              Sync guest information from PMS using reservation number
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="reservation">Reservation Number</Label>
              <Input
                id="reservation"
                value={reservationNumber}
                onChange={(e) => setReservationNumber(e.target.value)}
                placeholder="Enter reservation number"
              />
            </div>
            <Button 
              onClick={handleSyncGuest}
              disabled={syncGuestMutation.isPending}
              className="w-full"
            >
              {syncGuestMutation.isPending ? 'Syncing...' : 'Sync Guest'}
            </Button>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card>
          <CardHeader>
            <CardTitle>PMS Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-hotel-blue">
                  {(rooms as PMSRoom[])?.filter(r => r.status === 'occupied').length || 0}
                </div>
                <div className="text-sm text-gray-600">Occupied Rooms</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {(rooms as PMSRoom[])?.filter(r => r.status === 'vacant_clean').length || 0}
                </div>
                <div className="text-sm text-gray-600">Ready Rooms</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">
                  {(reservations as PMSReservation[])?.filter(r => r.status === 'confirmed').length || 0}
                </div>
                <div className="text-sm text-gray-600">Arriving Today</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  {(rooms as PMSRoom[])?.filter(r => r.status === 'maintenance').length || 0}
                </div>
                <div className="text-sm text-gray-600">Maintenance</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Room Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bed className="w-5 h-5" />
            Room Status
          </CardTitle>
          <CardDescription>Real-time room status from PMS</CardDescription>
        </CardHeader>
        <CardContent>
          {roomsLoading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="w-6 h-6 animate-spin mr-2" />
              Loading room status...
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Room</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Housekeeping</TableHead>
                  <TableHead>Guest</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(rooms as PMSRoom[])?.map((room) => (
                  <TableRow key={room.number}>
                    <TableCell className="font-medium">{room.number}</TableCell>
                    <TableCell>{room.type}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(room.status)}>
                        {room.status.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(room.houseKeepingStatus)}>
                        {room.houseKeepingStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {room.guestId ? (
                        <div className="text-sm">
                          <div>Guest: {room.guestId}</div>
                          {room.checkOutDate && (
                            <div className="text-gray-500">
                              Out: {new Date(room.checkOutDate).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-400">Vacant</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              setSelectedRoom(room);
                              setNewRoomStatus(room.status);
                              setStatusNotes('');
                            }}
                          >
                            Update
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Update Room {room.number}</DialogTitle>
                            <DialogDescription>
                              Update room status in the PMS system
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <Label htmlFor="status">Room Status</Label>
                              <Select value={newRoomStatus} onValueChange={setNewRoomStatus}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="occupied">Occupied</SelectItem>
                                  <SelectItem value="vacant_clean">Vacant Clean</SelectItem>
                                  <SelectItem value="vacant_dirty">Vacant Dirty</SelectItem>
                                  <SelectItem value="maintenance">Maintenance</SelectItem>
                                  <SelectItem value="out_of_order">Out of Order</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label htmlFor="notes">Notes</Label>
                              <Textarea
                                id="notes"
                                value={statusNotes}
                                onChange={(e) => setStatusNotes(e.target.value)}
                                placeholder="Optional notes for the status change"
                                rows={3}
                              />
                            </div>
                            <Button 
                              onClick={handleUpdateRoom}
                              disabled={updateRoomMutation.isPending}
                              className="w-full"
                            >
                              {updateRoomMutation.isPending ? 'Updating...' : 'Update Room Status'}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Active Reservations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            Active Reservations
          </CardTitle>
          <CardDescription>Current and upcoming reservations from PMS</CardDescription>
        </CardHeader>
        <CardContent>
          {reservationsLoading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="w-6 h-6 animate-spin mr-2" />
              Loading reservations...
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reservation</TableHead>
                  <TableHead>Room</TableHead>
                  <TableHead>Guest</TableHead>
                  <TableHead>Dates</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(reservations as PMSReservation[])?.map((reservation) => (
                  <TableRow key={reservation.id}>
                    <TableCell className="font-medium">{reservation.id}</TableCell>
                    <TableCell>
                      <div>
                        <div>{reservation.roomNumber}</div>
                        <div className="text-sm text-gray-500">{reservation.roomType}</div>
                      </div>
                    </TableCell>
                    <TableCell>{reservation.guestId}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>In: {new Date(reservation.checkInDate).toLocaleDateString()}</div>
                        <div>Out: {new Date(reservation.checkOutDate).toLocaleDateString()}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(reservation.status)}>
                        {reservation.status.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {formatCurrency(reservation.totalAmount, reservation.currency)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}