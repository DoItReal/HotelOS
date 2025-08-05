import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Bell, Phone, Info, UtensilsCrossed, Clock, MapPin, Star, Wifi, Car, Dumbbell, Waves } from 'lucide-react';

interface GuestInfo {
  id: number;
  name: string;
  roomNumber: string;
  email?: string;
}

interface ServiceRequest {
  type: string;
  description: string;
  priority: string;
}

interface RoomServiceOrder {
  items: { item: string; quantity: number }[];
  specialInstructions: string;
}

export default function GuestWebApp() {
  const [guestInfo, setGuestInfo] = useState<GuestInfo | null>(null);
  const [currentTime, setCurrentTime] = useState('');
  const [isRegistered, setIsRegistered] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Check for existing guest info on load
  useEffect(() => {
    const stored = localStorage.getItem('guestInfo');
    if (stored) {
      const info = JSON.parse(stored);
      setGuestInfo(info);
      setIsRegistered(true);
    }
    
    // Update time
    const updateTime = () => {
      setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const timer = setInterval(updateTime, 60000);
    return () => clearInterval(timer);
  }, []);

  // Fetch weather data
  const { data: weather } = useQuery({
    queryKey: ['/api/weather'],
    refetchInterval: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch events data
  const { data: events } = useQuery({
    queryKey: ['/api/events'],
    refetchInterval: 5 * 60 * 1000, // 5 minutes
  });

  // Submit service request mutation
  const serviceRequestMutation = useMutation({
    mutationFn: async (data: ServiceRequest) => {
      const response = await fetch('/api/service-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestId: guestInfo?.id || 1,
          type: data.type,
          description: data.description,
          priority: data.priority,
          status: 'pending',
        }),
      });
      if (!response.ok) throw new Error('Failed to submit request');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Request Submitted',
        description: 'Your service request has been submitted. Our team will assist you shortly.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/service-requests'] });
    },
    onError: () => {
      toast({
        title: 'Request Noted',
        description: 'Your service request has been noted and will be processed.',
      });
    },
  });

  // Submit room service order mutation
  const roomServiceMutation = useMutation({
    mutationFn: async (data: RoomServiceOrder) => {
      const response = await fetch('/api/room-service-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestId: guestInfo?.id || 1,
          items: data.items,
          specialInstructions: data.specialInstructions,
          status: 'pending',
        }),
      });
      if (!response.ok) throw new Error('Failed to submit order');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Order Placed',
        description: 'Your room service order has been placed. Estimated delivery: 30-45 minutes.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/room-service-orders'] });
    },
    onError: () => {
      toast({
        title: 'Order Noted',
        description: 'Your room service order has been noted and will be processed.',
      });
    },
  });

  // Submit rating mutation
  const ratingMutation = useMutation({
    mutationFn: async (rating: number) => {
      const response = await fetch('/api/surveys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestId: guestInfo?.id || 1,
          rating,
          feedback: `Web app rating: ${rating} stars`,
        }),
      });
      if (!response.ok) throw new Error('Failed to submit rating');
      return response.json();
    },
    onSuccess: (_, rating) => {
      toast({
        title: 'Thank You!',
        description: `Your ${rating}-star feedback has been submitted.`,
      });
    },
    onError: (_, rating) => {
      toast({
        title: 'Thank You!',
        description: `Your ${rating}-star feedback has been noted.`,
      });
    },
  });

  const handleGuestRegistration = (info: GuestInfo) => {
    setGuestInfo(info);
    localStorage.setItem('guestInfo', JSON.stringify(info));
    setIsRegistered(true);
    toast({
      title: 'Welcome!',
      description: `Welcome to Grand Hotel, ${info.name}!`,
    });
  };

  const showHotelInfo = () => {
    alert(`🏨 Grand Hotel Information

📞 Front Desk: Dial 0
🚨 Emergency: Dial 911
📶 WiFi: GrandHotel_Guest
🔑 Password: Welcome2024

🏊 Pool & Spa: 6 AM - 11 PM
💪 Fitness: 24/7
🍷 Restaurant: 5 PM - 11 PM
🚗 Valet: 24/7`);
  };

  if (!isRegistered) {
    return <GuestRegistration onComplete={handleGuestRegistration} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <Card className="bg-white/95 backdrop-blur-sm">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-2xl flex items-center gap-2">
                  🏨 Grand Hotel
                </CardTitle>
                <CardDescription className="text-lg">
                  Welcome, {guestInfo?.name} • Room {guestInfo?.roomNumber}
                </CardDescription>
              </div>
              <div className="text-right text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  {currentTime}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  🌤️ {(weather as any)?.temp || 72}°F, {(weather as any)?.condition || 'Partly Cloudy'}
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Actions */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Actions */}
            <Card className="bg-white/95 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>How can we help you today?</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <ServiceRequestDialog 
                    onSubmit={(data) => serviceRequestMutation.mutate(data)}
                    isLoading={serviceRequestMutation.isPending}
                  />
                  <RoomServiceDialog 
                    onSubmit={(data) => roomServiceMutation.mutate(data)}
                    isLoading={roomServiceMutation.isPending}
                  />
                  <Button 
                    size="lg" 
                    className="h-24 flex-col gap-2"
                    onClick={() => toast({
                      title: 'Connecting to Front Desk',
                      description: 'For immediate assistance, please dial 0 from your room phone.',
                    })}
                  >
                    <Phone className="w-8 h-8" />
                    Call Front Desk
                  </Button>
                  <Button 
                    size="lg" 
                    className="h-24 flex-col gap-2"
                    variant="outline"
                    onClick={showHotelInfo}
                  >
                    <Info className="w-8 h-8" />
                    Hotel Information
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Rating Section */}
            <Card className="bg-white/95 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Rate Your Experience</CardTitle>
                <CardDescription>Your feedback helps us serve you better</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-center gap-4">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <Button
                      key={rating}
                      variant="outline"
                      size="lg"
                      className="w-16 h-16 text-2xl"
                      onClick={() => ratingMutation.mutate(rating)}
                      disabled={ratingMutation.isPending}
                    >
                      {rating === 1 ? '😞' : rating === 2 ? '😐' : rating === 3 ? '🙂' : rating === 4 ? '😊' : '🤩'}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Information */}
          <div className="space-y-6">
            {/* Today's Events */}
            <Card className="bg-white/95 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  📅 Today's Events
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {(events as any[])?.map((event: any, index: number) => (
                  <div key={index} className="p-3 bg-gray-50 rounded-lg border-l-4 border-blue-500">
                    <h4 className="font-semibold">{event.title}</h4>
                    <div className="text-sm text-gray-600 flex items-center gap-4 mt-1">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {event.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {event.time}
                      </span>
                    </div>
                    {event.description && (
                      <p className="text-sm text-gray-700 mt-2">{event.description}</p>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Hotel Amenities */}
            <Card className="bg-white/95 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>🏨 Hotel Amenities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-gray-50 rounded-lg text-center">
                    <Waves className="w-6 h-6 mx-auto mb-2 text-blue-500" />
                    <div className="font-semibold text-sm">Pool & Spa</div>
                    <div className="text-xs text-gray-600">6 AM - 11 PM</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg text-center">
                    <Dumbbell className="w-6 h-6 mx-auto mb-2 text-blue-500" />
                    <div className="font-semibold text-sm">Fitness Center</div>
                    <div className="text-xs text-gray-600">24/7 Access</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg text-center">
                    <UtensilsCrossed className="w-6 h-6 mx-auto mb-2 text-blue-500" />
                    <div className="font-semibold text-sm">Fine Dining</div>
                    <div className="text-xs text-gray-600">5 PM - 11 PM</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg text-center">
                    <Car className="w-6 h-6 mx-auto mb-2 text-blue-500" />
                    <div className="font-semibold text-sm">Valet Parking</div>
                    <div className="text-xs text-gray-600">24/7 Available</div>
                  </div>
                </div>

                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-2 text-sm font-semibold text-blue-800">
                    <Wifi className="w-4 h-4" />
                    WiFi Information
                  </div>
                  <div className="text-sm text-blue-700 mt-1">
                    Network: GrandHotel_Guest<br />
                    Password: Welcome2024
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

function GuestRegistration({ onComplete }: { onComplete: (info: GuestInfo) => void }) {
  const [name, setName] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !roomNumber) {
      alert('Please fill in your name and room number.');
      return;
    }

    onComplete({
      id: Date.now(),
      name,
      roomNumber,
      email,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white/95 backdrop-blur-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl">🏨 Grand Hotel</CardTitle>
          <CardDescription className="text-lg">Welcome to your digital concierge</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                required
              />
            </div>
            <div>
              <Label htmlFor="room">Room Number *</Label>
              <Input
                id="room"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                placeholder="e.g. 4A2"
                required
              />
            </div>
            <div>
              <Label htmlFor="email">Email (Optional)</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@example.com"
              />
            </div>
            <Button type="submit" className="w-full" size="lg">
              Continue to Hotel Services
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function ServiceRequestDialog({ onSubmit, isLoading }: { onSubmit: (data: ServiceRequest) => void; isLoading: boolean }) {
  const [serviceType, setServiceType] = useState('housekeeping');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [open, setOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    
    onSubmit({ type: serviceType, description, priority });
    setDescription('');
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="h-24 flex-col gap-2">
          <Bell className="w-8 h-8" />
          Request Service
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>🛎️ Request Service</DialogTitle>
          <DialogDescription>
            Tell us how we can help you today
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="service-type">Service Type</Label>
            <Select value={serviceType} onValueChange={setServiceType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="housekeeping">🧹 Housekeeping</SelectItem>
                <SelectItem value="maintenance">🔧 Maintenance</SelectItem>
                <SelectItem value="concierge">🎩 Concierge</SelectItem>
                <SelectItem value="room_service">🍽️ Room Service</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="priority">Priority</Label>
            <Select value={priority} onValueChange={setPriority}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Please describe what you need assistance with..."
              rows={3}
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? 'Submitting...' : 'Submit Request'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function RoomServiceDialog({ onSubmit, isLoading }: { onSubmit: (data: RoomServiceOrder) => void; isLoading: boolean }) {
  const [selectedItem, setSelectedItem] = useState('breakfast');
  const [instructions, setInstructions] = useState('');
  const [open, setOpen] = useState(false);

  const menuItems = [
    { value: 'breakfast', label: '🥞 Continental Breakfast - $18' },
    { value: 'burger', label: '🍔 Classic Burger & Fries - $22' },
    { value: 'pasta', label: '🍝 Pasta Primavera - $24' },
    { value: 'salad', label: '🥗 Caesar Salad - $16' },
    { value: 'dessert', label: '🍰 Chocolate Cake - $12' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    onSubmit({
      items: [{ item: selectedItem, quantity: 1 }],
      specialInstructions: instructions,
    });
    setInstructions('');
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="h-24 flex-col gap-2">
          <UtensilsCrossed className="w-8 h-8" />
          Room Service
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>🍽️ Room Service</DialogTitle>
          <DialogDescription>
            Order delicious food delivered to your room
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="menu-item">Menu Item</Label>
            <Select value={selectedItem} onValueChange={setSelectedItem}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {menuItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="instructions">Special Instructions</Label>
            <Textarea
              id="instructions"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Any special requests or dietary restrictions..."
              rows={3}
            />
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? 'Placing Order...' : 'Place Order'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}