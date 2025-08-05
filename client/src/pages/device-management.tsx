import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  Tablet, Tv, Smartphone, Monitor, Settings, Trash2, Plus
} from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface DeviceManagementProps {
  onNotification: (title: string, message: string) => void;
}

export default function DeviceManagement({ onNotification }: DeviceManagementProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [newDevice, setNewDevice] = useState({
    deviceId: "",
    type: "tablet",
    location: ""
  });

  // Fetch devices
  const { data: devices = [], isLoading } = useQuery({
    queryKey: ['/api/devices'],
    queryFn: () => api.getDevices(),
    refetchInterval: 60000, // Refresh every minute
  });

  // Create device mutation
  const createDeviceMutation = useMutation({
    mutationFn: (device: any) => api.createDevice(device),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/devices'] });
      setNewDevice({ deviceId: "", type: "tablet", location: "" });
      onNotification("Device Registered", "New device successfully registered");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to register device",
        variant: "destructive",
      });
    },
  });

  // Update device status mutation
  const updateDeviceStatusMutation = useMutation({
    mutationFn: ({ id, status }: any) => api.updateDeviceStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/devices'] });
      onNotification("Device Updated", "Device status updated successfully");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update device status",
        variant: "destructive",
      });
    },
  });

  // Delete device mutation
  const deleteDeviceMutation = useMutation({
    mutationFn: (id: string) => api.deleteDevice(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/devices'] });
      onNotification("Device Removed", "Device successfully removed");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove device",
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'online':
        return <Badge className="bg-green-100 text-green-800">Online</Badge>;
      case 'offline':
        return <Badge className="bg-red-100 text-red-800">Offline</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">{status}</Badge>;
    }
  };

  const handleRegisterDevice = () => {
    if (!newDevice.deviceId || !newDevice.location) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    createDeviceMutation.mutate({
      ...newDevice,
      status: "online"
    });
  };

  const generateDeviceId = () => {
    const prefix = newDevice.type.toUpperCase().substring(0, 3);
    const timestamp = Date.now().toString().slice(-6);
    const generated = `${prefix}-${newDevice.location.replace(/\s+/g, '').toUpperCase()}-${timestamp}`;
    setNewDevice({ ...newDevice, deviceId: generated });
  };

  const formatLastSeen = (lastSeen: string) => {
    const date = new Date(lastSeen);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)} hours ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-md">
        <CardContent className="p-6">
          <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--hotel-charcoal)' }}>
            Device Management
          </h2>
          
          {/* Device Registration */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--hotel-charcoal)' }}>
              Register New Device
            </h3>
            <div className="grid md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Device Type
                </label>
                <Select
                  value={newDevice.type}
                  onValueChange={(value) => setNewDevice({ ...newDevice, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tablet">Tablet (In-Room)</SelectItem>
                    <SelectItem value="tv">TV (Hospitality)</SelectItem>
                    <SelectItem value="kiosk">Kiosk (Lobby)</SelectItem>
                    <SelectItem value="mobile">Mobile App</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location
                </label>
                <Input
                  type="text"
                  placeholder="Room 301"
                  value={newDevice.location}
                  onChange={(e) => setNewDevice({ ...newDevice, location: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Device ID
                </label>
                <div className="flex space-x-2">
                  <Input
                    type="text"
                    placeholder="TAB-301-001"
                    value={newDevice.deviceId}
                    onChange={(e) => setNewDevice({ ...newDevice, deviceId: e.target.value })}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={generateDeviceId}
                    disabled={!newDevice.location}
                  >
                    Generate
                  </Button>
                </div>
              </div>
              <div className="flex items-end">
                <Button
                  className="w-full bg-hotel-blue hover:bg-blue-700 text-white"
                  onClick={handleRegisterDevice}
                  disabled={createDeviceMutation.isPending}
                >
                  {createDeviceMutation.isPending ? "Registering..." : "Register Device"}
                </Button>
              </div>
            </div>
          </div>

          {/* Device List */}
          <div>
            <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--hotel-charcoal)' }}>
              Registered Devices
            </h3>
            {isLoading ? (
              <p className="text-center py-4">Loading devices...</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 rounded-lg">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                        Device ID
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                        Type
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                        Location
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                        Status
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                        Last Seen
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {devices.length > 0 ? (
                      devices.map((device: any) => (
                        <tr key={device.id}>
                          <td className="px-4 py-3 text-sm">{device.deviceId}</td>
                          <td className="px-4 py-3 text-sm">
                            <span className="flex items-center">
                              {getDeviceIcon(device.type)}
                              <span className="ml-2 capitalize">{device.type}</span>
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm">{device.location}</td>
                          <td className="px-4 py-3 text-sm">
                            {getStatusBadge(device.status)}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {formatLastSeen(device.lastSeen)}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <div className="flex space-x-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-hotel-blue hover:text-blue-700"
                                onClick={() => {
                                  // In real app, open device configuration modal
                                  onNotification("Device Config", "Device configuration opened");
                                }}
                              >
                                <Settings size={16} />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-500 hover:text-red-700"
                                onClick={() => deleteDeviceMutation.mutate(device.id)}
                              >
                                <Trash2 size={16} />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                          No devices registered yet. Register your first device above.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
