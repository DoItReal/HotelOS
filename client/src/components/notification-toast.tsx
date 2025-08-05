import { useState, useEffect } from "react";
import { Info, X } from "lucide-react";
import { Card } from "@/components/ui/card";

interface NotificationToastProps {
  notification: {
    title: string;
    message: string;
  } | null;
  onClose: () => void;
}

export default function NotificationToast({ notification, onClose }: NotificationToastProps) {
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [notification, onClose]);

  if (!notification) return null;

  return (
    <Card className="fixed top-4 right-4 border-l-4 rounded-lg shadow-lg p-4 max-w-sm z-50 bg-white"
          style={{ borderLeftColor: 'var(--hotel-blue)' }}>
      <div className="flex items-start">
        <Info className="mt-1 mr-3" style={{ color: 'var(--hotel-blue)' }} />
        <div className="flex-1">
          <h4 className="font-medium" style={{ color: 'var(--hotel-charcoal)' }}>
            {notification.title}
          </h4>
          <p className="text-sm text-gray-600 mt-1">
            {notification.message}
          </p>
        </div>
        <button 
          className="ml-4 text-gray-400 hover:text-gray-600"
          onClick={onClose}
        >
          <X size={16} />
        </button>
      </div>
    </Card>
  );
}
