import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  CheckSquare, Bell, Tv, Tablet, Smartphone, Monitor,
  Settings, Trash2, Star, Clock
} from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface StaffDashboardProps {
  onNotification: (title: string, message: string) => void;
}

export default function StaffDashboard({ onNotification }: StaffDashboardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [notificationMessage, setNotificationMessage] = useState("");
  const [notificationAudience, setNotificationAudience] = useState("all_guests");

  // Mock staff data
  const currentStaff = {
    name: "Marcus Chen",
    role: "Manager"
  };

  // Fetch service requests
  const { data: serviceRequests = [] } = useQuery({
    queryKey: ['/api/service-requests'],
    queryFn: () => api.getServiceRequests(),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch devices
  const { data: devices = [] } = useQuery({
    queryKey: ['/api/devices'],
    queryFn: () => api.getDevices(),
    refetchInterval: 60000, // Refresh every minute
  });

  // Fetch surveys  
  const { data: surveys = [] } = useQuery({
    queryKey: ['/api/surveys'],
    queryFn: () => api.getSurveys(),
    refetchInterval: 300000, // Refresh every 5 minutes
  });

  // Update service request mutation
  const updateServiceRequestMutation = useMutation({
    mutationFn: ({ id, status, assignedTo }: any) => 
      api.updateServiceRequestStatus(id, status, assignedTo),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/service-requests'] });
      onNotification("Request Updated", "Service request status updated successfully");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update service request",
        variant: "destructive",
      });
    },
  });

  // Create notification mutation
  const createNotificationMutation = useMutation({
    mutationFn: (notification: any) => api.createNotification(notification),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications'] });
      setNotificationMessage("");
      onNotification("Notification Sent", "Push notification sent to selected devices");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send notification",
        variant: "destructive",
      });
    },
  });

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'tablet': return <Tablet className="text-hotel-blue" />;
      case 'tv': return <Tv className="hotel-gold" />;
      case 'mobile': return <Smartphone className="hotel-green" />;
      case 'kiosk': return <Monitor className="text-purple-600" />;
      default: return <Monitor />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-100 text-green-800';
      case 'offline': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const handleAssignRequest = (requestId: string) => {
    updateServiceRequestMutation.mutate({
      id: requestId,
      status: 'assigned',
      assignedTo: 'staff-1' // Mock staff ID
    });
  };

  const handleCompleteRequest = (requestId: string) => {
    updateServiceRequestMutation.mutate({
      id: requestId,
      status: 'completed'
    });
  };

  const handleSendNotification = () => {
    if (!notificationMessage.trim()) {
      toast({
        title: "Error",
        description: "Please enter a notification message",
        variant: "destructive",
      });
      return;
    }

    createNotificationMutation.mutate({
      title: "Hotel Notification",
      message: notificationMessage,
      targetAudience: notificationAudience,
      sentBy: "staff-1" // Mock staff ID
    });
  };

  // Calculate stats
  const stats = {
    activeDevices: devices.filter(d => d.status === 'online').length,
    occupiedRooms: 89, // Mock data
    pendingRequests: serviceRequests.filter(r => r.status === 'pending').length,
    checkouts: 24 // Mock data
  };

  // Get recent surveys
  const recentSurveys = surveys.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Dashboard Header */}
      <Card className="shadow-md">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold" style={{ color: 'var(--hotel-charcoal)' }}>
              Staff Dashboard
            </h2>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                Staff: <span className="font-medium">{currentStaff.name}</span>
              </span>
              <Badge className="bg-hotel-green text-white">
                {currentStaff.role}
              </Badge>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-blue-800">Active Devices</h3>
              <p className="text-2xl font-bold text-blue-900">{stats.activeDevices}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-green-800">Occupied Rooms</h3>
              <p className="text-2xl font-bold text-green-900">{stats.occupiedRooms}</p>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-yellow-800">Pending Requests</h3>
              <p className="text-2xl font-bold text-yellow-900">{stats.pendingRequests}</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-purple-800">Check-outs Today</h3>
              <p className="text-2xl font-bold text-purple-900">{stats.checkouts}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Active Service Requests */}
      <Card className="shadow-md">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center" style={{ color: 'var(--hotel-charcoal)' }}>
            <CheckSquare className="mr-2" style={{ color: 'var(--hotel-blue)' }} />
            Active Service Requests
          </h3>
          <div className="space-y-3">
            {serviceRequests.length > 0 ? (
              serviceRequests.slice(0, 5).map((request: any) => (
                <div key={request.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className={`w-3 h-3 rounded-full ${getPriorityColor(request.priority)}`}></div>
                    <div>
                      <h4 className="font-medium" style={{ color: 'var(--hotel-charcoal)' }}>
                        {request.type.charAt(0).toUpperCase() + request.type.slice(1)} Request
                      </h4>
                      <p className="text-sm text-gray-600">
                        {request.description} • <Clock className="inline w-3 h-3" /> {
                          new Date(request.createdAt).toLocaleTimeString()
                        }
                      </p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    {request.status === 'pending' && (
                      <>
                        <Button
                          size="sm"
                          className="bg-hotel-green hover:bg-green-600 text-white"
                          onClick={() => handleAssignRequest(request.id)}
                        >
                          Assign
                        </Button>
                        <Button
                          size="sm"
                          className="bg-hotel-blue hover:bg-blue-700 text-white"
                          onClick={() => handleCompleteRequest(request.id)}
                        >
                          Complete
                        </Button>
                      </>
                    )}
                    {request.status === 'assigned' && (
                      <Button
                        size="sm"
                        className="bg-hotel-blue hover:bg-blue-700 text-white"
                        onClick={() => handleCompleteRequest(request.id)}
                      >
                        Complete
                      </Button>
                    )}
                    {request.status === 'completed' && (
                      <Badge className="bg-green-100 text-green-800">Completed</Badge>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No active service requests</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Device Management Summary & Push Notifications */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="shadow-md">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center" style={{ color: 'var(--hotel-charcoal)' }}>
              <Tv className="mr-2" style={{ color: 'var(--hotel-blue)' }} />
              Device Status
            </h3>
            <div className="space-y-3">
              {[
                { type: 'tablet', label: 'In-Room Tablets', count: devices.filter(d => d.type === 'tablet').length },
                { type: 'tv', label: 'Hospitality TVs', count: devices.filter(d => d.type === 'tv').length },
                { type: 'mobile', label: 'Mobile Apps', count: devices.filter(d => d.type === 'mobile').length },
                { type: 'kiosk', label: 'Kiosk Stations', count: devices.filter(d => d.type === 'kiosk').length }
              ].map((deviceType) => (
                <div key={deviceType.type} className="flex justify-between items-center">
                  <span className="text-gray-600">{deviceType.label}</span>
                  <span className="font-medium">
                    {deviceType.count} devices
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Push Notifications */}
        <Card className="shadow-md">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center" style={{ color: 'var(--hotel-charcoal)' }}>
              <Bell className="mr-2" style={{ color: 'var(--hotel-gold)' }} />
              Send Notifications
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Target Audience
                </label>
                <Select value={notificationAudience} onValueChange={setNotificationAudience}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all_guests">All Guests</SelectItem>
                    <SelectItem value="specific_room">Specific Room</SelectItem>
                    <SelectItem value="checkin_today">Check-in Today</SelectItem>
                    <SelectItem value="vip_guests">VIP Guests</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Message
                </label>
                <Textarea
                  rows={3}
                  placeholder="Enter notification message..."
                  value={notificationMessage}
                  onChange={(e) => setNotificationMessage(e.target.value)}
                />
              </div>
              <Button
                className="w-full bg-hotel-gold hover:bg-yellow-600 text-white"
                onClick={handleSendNotification}
                disabled={createNotificationMutation.isPending}
              >
                {createNotificationMutation.isPending ? "Sending..." : "Send Notification"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Guest Feedback */}
      <Card className="shadow-md">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center" style={{ color: 'var(--hotel-charcoal)' }}>
            <Star className="mr-2" style={{ color: 'var(--hotel-green)' }} />
            Recent Guest Feedback
          </h3>
          <div className="grid md:grid-cols-3 gap-4">
            {recentSurveys.length > 0 ? (
              recentSurveys.map((survey: any) => (
                <div key={survey.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Guest Survey</span>
                    <div className="flex text-yellow-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={16}
                          className={i < survey.rating ? "fill-current" : ""}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">
                    {survey.feedback || "No additional feedback provided"}
                  </p>
                  <p className="text-xs text-gray-500 mt-2">
                    {new Date(survey.createdAt).toLocaleString()}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-gray-500 col-span-3 text-center py-4">
                No recent feedback available
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
