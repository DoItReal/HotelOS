import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  LogOut, Utensils, Fan, Bell, Waves, Dumbbell, Car, Wine,
  Smile, Meh, Frown, Sun, Calendar
} from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface GuestPortalProps {
  onNotification: (title: string, message: string) => void;
}

export default function GuestPortal({ onNotification }: GuestPortalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Mock current guest data - in real app, get from authentication
  const currentGuest = {
    id: "guest-1",
    name: "Sarah Johnson", 
    roomNumber: "4A2",
    checkoutDate: "March 15, 2024"
  };

  // Fetch weather data
  const { data: weather } = useQuery({
    queryKey: ['/api/weather'],
    queryFn: () => api.getWeather(),
    refetchInterval: 300000,
  });

  // Fetch events data  
  const { data: events } = useQuery({
    queryKey: ['/api/events'],
    queryFn: () => api.getEvents(),
    refetchInterval: 3600000, // Refresh every hour
  });

  // Service request mutation
  const createServiceRequestMutation = useMutation({
    mutationFn: (request: any) => api.createServiceRequest(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/service-requests'] });
      onNotification("Service Request", "Your request has been submitted successfully");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit service request",
        variant: "destructive",
      });
    },
  });

  // Survey mutation
  const createSurveyMutation = useMutation({
    mutationFn: (survey: any) => api.createSurvey(survey),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/surveys'] });
      onNotification("Feedback Received", "Thank you for your feedback!");
    },
    onError: () => {
      toast({
        title: "Error", 
        description: "Failed to submit feedback",
        variant: "destructive",
      });
    },
  });

  // Room service order mutation
  const createRoomServiceOrderMutation = useMutation({
    mutationFn: (order: any) => api.createRoomServiceOrder(order),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/room-service-orders'] });
      onNotification("Order Placed", "Your room service order has been placed");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to place room service order", 
        variant: "destructive",
      });
    },
  });

  const handleServiceRequest = (type: string, description: string) => {
    createServiceRequestMutation.mutate({
      guestId: currentGuest.id,
      type,
      description,
      priority: "medium"
    });
  };

  const handleFeedback = (rating: number, feedback?: string) => {
    createSurveyMutation.mutate({
      guestId: currentGuest.id, 
      rating,
      feedback: feedback || "",
      category: "overall"
    });
  };

  const handleExpressCheckout = () => {
    onNotification("Express Checkout", "Checkout process initiated for Room 4A2");
  };

  const handleRoomService = () => {
    // Mock room service order
    const mockOrder = {
      guestId: currentGuest.id,
      items: [
        { name: "Caesar Salad", price: 1400 },
        { name: "Club Sandwich", price: 1800 }
      ],
      totalAmount: 3200,
      specialInstructions: "No onions please"
    };
    
    createRoomServiceOrderMutation.mutate(mockOrder);
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold mb-2">Welcome to Grand Plaza Hotel</h2>
            <p className="text-blue-100 text-lg">
              Room <span className="font-medium">{currentGuest.roomNumber}</span> • {currentGuest.name}
            </p>
            <p className="text-blue-200 mt-2">
              Check-out: <span className="font-medium">{currentGuest.checkoutDate}</span>
            </p>
          </div>
          <img 
            src="https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=300&h=200" 
            alt="Hotel lobby" 
            className="rounded-xl shadow-lg w-32 h-24 object-cover hidden md:block"
          />
        </div>
      </div>

      {/* Quick Services Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Button
          variant="outline"
          className="h-auto p-6 flex flex-col items-center space-y-3 bg-white shadow-md hover:shadow-lg transition-shadow"
          onClick={handleExpressCheckout}
        >
          <LogOut className="text-3xl" style={{ color: 'var(--hotel-blue)' }} />
          <span className="font-semibold" style={{ color: 'var(--hotel-charcoal)' }}>
            Express Checkout
          </span>
        </Button>
        
        <Button
          variant="outline"
          className="h-auto p-6 flex flex-col items-center space-y-3 bg-white shadow-md hover:shadow-lg transition-shadow"
          onClick={handleRoomService}
        >
          <Utensils className="text-3xl" style={{ color: 'var(--hotel-gold)' }} />
          <span className="font-semibold" style={{ color: 'var(--hotel-charcoal)' }}>
            Room Service
          </span>
        </Button>
        
        <Button
          variant="outline"
          className="h-auto p-6 flex flex-col items-center space-y-3 bg-white shadow-md hover:shadow-lg transition-shadow"
          onClick={() => handleServiceRequest("housekeeping", "General housekeeping request")}
        >
          <Fan className="text-3xl" style={{ color: 'var(--hotel-green)' }} />
          <span className="font-semibold" style={{ color: 'var(--hotel-charcoal)' }}>
            Housekeeping
          </span>
        </Button>
        
        <Button
          variant="outline"
          className="h-auto p-6 flex flex-col items-center space-y-3 bg-white shadow-md hover:shadow-lg transition-shadow"
          onClick={() => handleServiceRequest("concierge", "Concierge assistance requested")}
        >
          <Bell className="text-3xl text-purple-600" />
          <span className="font-semibold" style={{ color: 'var(--hotel-charcoal)' }}>
            Concierge
          </span>
        </Button>
      </div>

      {/* Today's Information */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Weather Widget */}
        <Card className="shadow-md">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center" style={{ color: 'var(--hotel-charcoal)' }}>
              <Sun className="mr-2" style={{ color: 'var(--hotel-gold)' }} />
              Today's Weather
            </h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-3xl font-bold" style={{ color: 'var(--hotel-charcoal)' }}>
                  {weather?.temp ? `${weather.temp}°F` : '—'}
                </p>
                <p className="text-gray-600">
                  {weather?.condition || 'Loading...'}
                </p>
                {weather && (
                  <p className="text-sm text-gray-500">
                    High: {weather.high}°F • Low: {weather.low}°F
                  </p>
                )}
              </div>
              <Sun className="text-4xl" style={{ color: 'var(--hotel-gold)' }} />
            </div>
          </CardContent>
        </Card>

        {/* Local Events */}
        <Card className="shadow-md">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center" style={{ color: 'var(--hotel-charcoal)' }}>
              <Calendar className="mr-2" style={{ color: 'var(--hotel-blue)' }} />
              Local Events
            </h3>
            <div className="space-y-3">
              {events && events.length > 0 ? (
                events.map((event: any) => (
                  <div key={event.id} className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium" style={{ color: 'var(--hotel-charcoal)' }}>
                        {event.title}
                      </h4>
                      <p className="text-sm text-gray-600">{event.location}</p>
                    </div>
                    <span className="text-xs bg-hotel-blue text-white px-2 py-1 rounded">
                      {event.time}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-gray-500">No events scheduled for today</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Hotel Services */}
      <Card className="shadow-md">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center" style={{ color: 'var(--hotel-charcoal)' }}>
            <Waves className="mr-2" style={{ color: 'var(--hotel-green)' }} />
            Hotel Amenities
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 hover:bg-gray-50 rounded-lg cursor-pointer">
              <Waves className="text-2xl mb-2 mx-auto" style={{ color: 'var(--hotel-green)' }} />
              <p className="text-sm font-medium">Spa & Wellness</p>
              <p className="text-xs text-gray-600">Open 6 AM - 10 PM</p>
            </div>
            <div className="text-center p-4 hover:bg-gray-50 rounded-lg cursor-pointer">
              <Dumbbell className="text-2xl mb-2 mx-auto" style={{ color: 'var(--hotel-blue)' }} />
              <p className="text-sm font-medium">Fitness Center</p>
              <p className="text-xs text-gray-600">24/7 Access</p>
            </div>
            <div className="text-center p-4 hover:bg-gray-50 rounded-lg cursor-pointer">
              <Waves className="text-2xl mb-2 mx-auto text-blue-500" />
              <p className="text-sm font-medium">Pool & Jacuzzi</p>
              <p className="text-xs text-gray-600">6 AM - 11 PM</p>
            </div>
            <div className="text-center p-4 hover:bg-gray-50 rounded-lg cursor-pointer">
              <Wine className="text-2xl mb-2 mx-auto" style={{ color: 'var(--hotel-gold)' }} />
              <p className="text-sm font-medium">Fine Dining</p>
              <p className="text-xs text-gray-600">5 PM - 11 PM</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Feedback */}
      <Card className="shadow-md">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--hotel-charcoal)' }}>
            How's Your Stay?
          </h3>
          <div className="flex space-x-4 mb-4">
            <Button
              variant="outline"
              className="flex-1 py-3 px-4 border-2 border-gray-200 hover:border-green-500 hover:bg-green-50 transition-colors"
              onClick={() => handleFeedback(5)}
            >
              <div className="flex flex-col items-center">
                <Smile className="text-xl mb-1" style={{ color: 'var(--hotel-green)' }} />
                <span className="text-sm font-medium">Excellent</span>
              </div>
            </Button>
            <Button
              variant="outline"
              className="flex-1 py-3 px-4 border-2 border-gray-200 hover:border-yellow-500 hover:bg-yellow-50 transition-colors"
              onClick={() => handleFeedback(3)}
            >
              <div className="flex flex-col items-center">
                <Meh className="text-xl mb-1" style={{ color: 'var(--hotel-gold)' }} />
                <span className="text-sm font-medium">Good</span>
              </div>  
            </Button>
            <Button
              variant="outline"
              className="flex-1 py-3 px-4 border-2 border-gray-200 hover:border-red-500 hover:bg-red-50 transition-colors"
              onClick={() => handleFeedback(1)}
            >
              <div className="flex flex-col items-center">
                <Frown className="text-xl mb-1 text-red-500" />
                <span className="text-sm font-medium">Needs Work</span>
              </div>
            </Button>
          </div>
          <Button 
            className="w-full bg-hotel-blue hover:bg-blue-700 text-white"
            onClick={() => {
              // In real app, open detailed survey modal
              onNotification("Survey", "Detailed survey opened");
            }}
          >
            Leave Detailed Feedback
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
