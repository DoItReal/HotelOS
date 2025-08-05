import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { 
  Clock, Cloud, MapPin, Calendar, Star, MessageSquare, 
  Utensils, Bed, Car, Wifi, Phone, Coffee, Waves, Dumbbell, Wine,
  CheckCircle, AlertCircle, Home, Settings, HelpCircle
} from "lucide-react";

export function KioskInterface() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [activeTab, setActiveTab] = useState("welcome");
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [feedbackText, setFeedbackText] = useState("");
  const [serviceRequest, setServiceRequest] = useState({
    type: "concierge",
    description: ""
  });

  const { toast } = useToast();

  // Update time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    
    return () => clearInterval(timer);
  }, []);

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
    refetchInterval: 3600000,
  });

  // Submit feedback mutation
  const submitFeedbackMutation = useMutation({
    mutationFn: (feedback: { rating: number; feedback: string; category: string }) =>
      api.createSurvey({ guestId: 1, ...feedback }),
    onSuccess: () => {
      toast({ title: "Thank you for your feedback!" });
      setFeedbackRating(0);
      setFeedbackText("");
      setActiveTab("welcome");
    },
    onError: () => {
      toast({ title: "Failed to submit feedback", variant: "destructive" });
    }
  });

  // Submit service request mutation
  const submitServiceMutation = useMutation({
    mutationFn: (request: { guestId: number; type: string; description: string; priority: string }) =>
      api.createServiceRequest(request),
    onSuccess: () => {
      toast({ title: "Service request submitted successfully!" });
      setServiceRequest({ type: "concierge", description: "" });
      setActiveTab("welcome");
      queryClient.invalidateQueries({ queryKey: ['/api/service-requests'] });
    },
    onError: () => {
      toast({ title: "Failed to submit request", variant: "destructive" });
    }
  });

  const handleFeedback = (rating: number) => {
    setFeedbackRating(rating);
    if (rating >= 4) {
      submitFeedbackMutation.mutate({
        rating,
        feedback: rating === 5 ? "Excellent service!" : "Good service!",
        category: "overall"
      });
    } else {
      setActiveTab("feedback");
    }
  };

  const submitDetailedFeedback = () => {
    if (feedbackRating > 0) {
      submitFeedbackMutation.mutate({
        rating: feedbackRating,
        feedback: feedbackText || "No additional comments",
        category: "overall"
      });
    }
  };

  const submitServiceRequest = () => {
    if (serviceRequest.description.trim()) {
      submitServiceMutation.mutate({
        guestId: 1, // Mock guest ID
        type: serviceRequest.type,
        description: serviceRequest.description,
        priority: "medium"
      });
    }
  };

  if (activeTab === "feedback") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
        <div className="max-w-2xl mx-auto">
          <Card className="shadow-xl">
            <CardHeader className="text-center bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
              <CardTitle className="text-2xl">Tell Us More</CardTitle>
              <p className="text-blue-100">Your feedback helps us improve</p>
            </CardHeader>
            <CardContent className="p-8">
              <div className="space-y-6">
                <div className="text-center">
                  <p className="text-lg mb-4">You rated us:</p>
                  <div className="flex justify-center space-x-2 mb-6">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-8 h-8 ${
                          star <= feedbackRating 
                            ? 'text-yellow-400 fill-yellow-400' 
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">
                    How can we improve? (Optional)
                  </label>
                  <Textarea
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="Tell us what we could do better..."
                    rows={4}
                    className="w-full"
                  />
                </div>

                <div className="flex space-x-4">
                  <Button
                    onClick={() => setActiveTab("welcome")}
                    variant="outline"
                    className="flex-1"
                  >
                    Skip
                  </Button>
                  <Button
                    onClick={submitDetailedFeedback}
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                    disabled={submitFeedbackMutation.isPending}
                  >
                    Submit Feedback
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (activeTab === "services") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-800">Hotel Services</h1>
            <Button
              onClick={() => setActiveTab("welcome")}
              variant="outline"
              className="flex items-center space-x-2"
            >
              <Home className="w-4 h-4" />
              <span>Home</span>
            </Button>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Request Service */}
            <Card className="shadow-lg">
              <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-600 text-white">
                <CardTitle className="flex items-center space-x-2">
                  <MessageSquare className="w-5 h-5" />
                  <span>Request Service</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Service Type</label>
                    <select
                      value={serviceRequest.type}
                      onChange={(e) => setServiceRequest(prev => ({ ...prev, type: e.target.value }))}
                      className="w-full p-2 border rounded-md"
                    >
                      <option value="housekeeping">Housekeeping</option>
                      <option value="room_service">Room Service</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="concierge">Concierge</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Description</label>
                    <Textarea
                      value={serviceRequest.description}
                      onChange={(e) => setServiceRequest(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Please describe what you need..."
                      rows={3}
                    />
                  </div>

                  <Button
                    onClick={submitServiceRequest}
                    className="w-full bg-green-600 hover:bg-green-700"
                    disabled={!serviceRequest.description.trim() || submitServiceMutation.isPending}
                  >
                    Submit Request
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Hotel Amenities */}
            <Card className="shadow-lg">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                <CardTitle className="flex items-center space-x-2">
                  <Coffee className="w-5 h-5" />
                  <span>Hotel Amenities</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <Waves className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                    <p className="text-sm font-medium">Pool & Spa</p>
                    <p className="text-xs text-gray-600">6 AM - 11 PM</p>
                  </div>
                  
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <Dumbbell className="w-8 h-8 mx-auto mb-2 text-green-600" />
                    <p className="text-sm font-medium">Fitness Center</p>
                    <p className="text-xs text-gray-600">24/7 Access</p>
                  </div>
                  
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <Wine className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                    <p className="text-sm font-medium">Restaurant</p>
                    <p className="text-xs text-gray-600">6 AM - 11 PM</p>
                  </div>
                  
                  <div className="text-center p-3 bg-yellow-50 rounded-lg">
                    <Car className="w-8 h-8 mx-auto mb-2 text-yellow-600" />
                    <p className="text-sm font-medium">Valet Parking</p>
                    <p className="text-xs text-gray-600">24/7 Available</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Main welcome screen
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <div className="bg-white shadow-sm p-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Grand Hotel</h1>
            <p className="text-gray-600">Welcome to your digital concierge</p>
          </div>
          
          <div className="flex items-center space-x-6">
            {weather && (
              <div className="flex items-center space-x-2 text-gray-700">
                <Cloud className="w-5 h-5" />
                <span className="font-medium">{weather.temp}°F</span>
                <span className="text-sm text-gray-500">{weather.condition}</span>
              </div>
            )}
            
            <div className="flex items-center space-x-2 text-gray-700">
              <Clock className="w-5 h-5" />
              <span className="font-medium">
                {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Actions */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Actions */}
            <Card className="shadow-lg">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                <CardTitle className="text-xl">How can we help you today?</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <Button
                    onClick={() => setActiveTab("services")}
                    className="h-20 bg-green-600 hover:bg-green-700 text-white flex flex-col items-center justify-center space-y-2"
                  >
                    <Bed className="w-6 h-6" />
                    <span>Request Service</span>
                  </Button>
                  
                  <Button
                    onClick={() => setActiveTab("services")}
                    className="h-20 bg-purple-600 hover:bg-purple-700 text-white flex flex-col items-center justify-center space-y-2"
                  >
                    <Utensils className="w-6 h-6" />
                    <span>Order Room Service</span>
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="h-20 border-2 border-blue-200 hover:bg-blue-50 flex flex-col items-center justify-center space-y-2"
                  >
                    <Phone className="w-6 h-6 text-blue-600" />
                    <span>Call Front Desk</span>
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="h-20 border-2 border-blue-200 hover:bg-blue-50 flex flex-col items-center justify-center space-y-2"
                  >
                    <HelpCircle className="w-6 h-6 text-blue-600" />
                    <span>Hotel Info</span>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Quick Feedback */}
            <Card className="shadow-lg">
              <CardHeader className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white">
                <CardTitle className="text-xl">Rate Your Experience</CardTitle>
                <p className="text-yellow-100">Your feedback helps us serve you better</p>
              </CardHeader>
              <CardContent className="p-6">
                <div className="flex justify-center space-x-4">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <Button
                      key={rating}
                      onClick={() => handleFeedback(rating)}
                      variant="outline"
                      className="w-16 h-16 rounded-full border-2 border-yellow-300 hover:bg-yellow-50 flex flex-col items-center justify-center"
                      disabled={submitFeedbackMutation.isPending}
                    >
                      <Star
                        className={`w-6 h-6 ${
                          rating <= 2 ? 'text-red-500' :
                          rating <= 3 ? 'text-yellow-500' :
                          'text-green-500'
                        }`}
                      />
                      <span className="text-xs mt-1">{rating}</span>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Side Panel */}
          <div className="space-y-6">
            {/* Today's Events */}
            <Card className="shadow-lg">
              <CardHeader className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5" />
                  <span>Today's Events</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="space-y-3">
                  {events && events.length > 0 ? (
                    events.slice(0, 3).map((event) => (
                      <div key={event.id} className="border-l-4 border-indigo-400 pl-3">
                        <p className="font-medium text-sm">{event.title}</p>
                        <p className="text-xs text-gray-600 flex items-center space-x-1">
                          <MapPin className="w-3 h-3" />
                          <span>{event.location}</span>
                        </p>
                        <p className="text-xs text-gray-500">{event.time}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-sm">No events scheduled</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Info */}
            <Card className="shadow-lg">
              <CardHeader className="bg-gradient-to-r from-gray-600 to-gray-700 text-white">
                <CardTitle>Quick Info</CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="space-y-3 text-sm">
                  <div className="flex items-center space-x-2">
                    <Wifi className="w-4 h-4 text-blue-600" />
                    <div>
                      <p className="font-medium">WiFi: GrandHotel_Guest</p>
                      <p className="text-gray-600">Password: Welcome2024</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4 text-green-600" />
                    <div>
                      <p className="font-medium">Front Desk: Dial 0</p>
                      <p className="text-gray-600">24/7 Available</p>
                    </div>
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