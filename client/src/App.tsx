import { useState } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NavigationHeader from "@/components/navigation-header";
import NotificationToast from "@/components/notification-toast";
import GuestPortal from "@/pages/guest-portal";
import StaffDashboard from "@/pages/staff-dashboard";
import DeviceManagement from "@/pages/device-management";
import { KioskInterface } from "@/pages/kiosk-interface";
import GuestWebApp from "@/pages/guest-web-app";
import PMSIntegration from "@/pages/pms-integration";
import NotFound from "@/pages/not-found";

function Router() {
  const [currentView, setCurrentView] = useState('guest');
  const [notification, setNotification] = useState<{ title: string; message: string } | null>(null);

  const handleViewChange = (view: string) => {
    setCurrentView(view);
  };

  const handleNotification = (title: string, message: string) => {
    setNotification({ title, message });
  };

  const handleCloseNotification = () => {
    setNotification(null);
  };

  return (
    <div className="min-h-screen bg-hotel-light">
      <NavigationHeader currentView={currentView} onViewChange={handleViewChange} />
      
      <main className="max-w-7xl mx-auto px-4 py-6">
        {currentView === 'guest' && (
          <GuestPortal onNotification={handleNotification} />
        )}
        {currentView === 'staff' && (
          <StaffDashboard onNotification={handleNotification} />
        )}
        {currentView === 'device' && (
          <DeviceManagement onNotification={handleNotification} />
        )}
        {currentView === 'kiosk' && (
          <KioskInterface />
        )}
        {currentView === 'guest-web' && (
          <GuestWebApp />
        )}
        {currentView === 'pms' && (
          <PMSIntegration />
        )}
      </main>

      <NotificationToast 
        notification={notification} 
        onClose={handleCloseNotification} 
      />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Switch>
          <Route path="/" component={Router} />
          <Route component={NotFound} />
        </Switch>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
