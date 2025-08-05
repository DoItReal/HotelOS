import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Hotel, Bell, Sun } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

interface NavigationHeaderProps {
  currentView: string;
  onViewChange: (view: string) => void;
}

export default function NavigationHeader({ currentView, onViewChange }: NavigationHeaderProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  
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
    refetchInterval: 300000, // Refresh every 5 minutes
  });

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  return (
    <nav className="bg-white shadow-lg border-b-2" style={{ borderBottomColor: 'var(--hotel-blue)' }}>
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <Hotel className="text-2xl" style={{ color: 'var(--hotel-blue)' }} />
            <h1 className="text-xl font-bold" style={{ color: 'var(--hotel-charcoal)' }}>
              HotelTech
            </h1>
            <div className="hidden md:flex space-x-1">
              <Button
                variant={currentView === 'guest' ? 'default' : 'ghost'}
                onClick={() => onViewChange('guest')}
                className={currentView === 'guest' ? 'bg-hotel-blue text-white' : 'hotel-charcoal hover:bg-gray-100'}
              >
                Guest Portal
              </Button>
              <Button
                variant={currentView === 'guest-web' ? 'default' : 'ghost'}
                onClick={() => onViewChange('guest-web')}
                className={currentView === 'guest-web' ? 'bg-hotel-blue text-white' : 'hotel-charcoal hover:bg-gray-100'}
              >
                Guest Web App
              </Button>
              <Button
                variant={currentView === 'staff' ? 'default' : 'ghost'}
                onClick={() => onViewChange('staff')}
                className={currentView === 'staff' ? 'bg-hotel-blue text-white' : 'hotel-charcoal hover:bg-gray-100'}
              >
                Staff Dashboard
              </Button>
              <Button
                variant={currentView === 'device' ? 'default' : 'ghost'}
                onClick={() => onViewChange('device')}
                className={currentView === 'device' ? 'bg-hotel-blue text-white' : 'hotel-charcoal hover:bg-gray-100'}
              >
                Device Management
              </Button>
              <Button
                variant={currentView === 'kiosk' ? 'default' : 'ghost'}
                onClick={() => onViewChange('kiosk')}
                className={currentView === 'kiosk' ? 'bg-hotel-blue text-white' : 'hotel-charcoal hover:bg-gray-100'}
              >
                Kiosk Interface
              </Button>
              <Button
                variant={currentView === 'pms' ? 'default' : 'ghost'}
                onClick={() => onViewChange('pms')}
                className={currentView === 'pms' ? 'bg-hotel-blue text-white' : 'hotel-charcoal hover:bg-gray-100'}
              >
                PMS Integration
              </Button>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">
              {formatTime(currentTime)}
            </span>
            <div className="flex items-center space-x-2">
              <Sun className="hotel-gold" />
              <span className="text-sm">
                {weather?.temp ? `${weather.temp}°F` : '—'}
              </span>
            </div>
            <button className="relative">
              <Bell className="text-gray-600" />
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                3
              </span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
