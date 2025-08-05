# Hotel Kiosk App

This is a standalone kiosk application designed for hotel tablets, TVs, and lobby kiosks. It provides a touch-friendly interface for guests to access hotel services.

## Features

- **Touch-Optimized Interface**: Large buttons and intuitive navigation designed for tablet and TV screens
- **Service Requests**: Guests can request housekeeping, maintenance, concierge, and room service
- **Room Service Ordering**: Built-in menu with popular items and special instructions
- **Quick Feedback**: Simple 5-star rating system for guest satisfaction
- **Real-time Information**: Current time, weather, and hotel events
- **Hotel Amenities**: Information about pool, fitness center, dining, and parking
- **WiFi Information**: Network credentials and quick access info
- **Emergency Features**: Quick access to front desk and emergency services

## Deployment Options

### Option 1: Standalone Web App
- Host the `index.html` file on any web server
- Access via tablet browser in kiosk mode
- Works offline after initial load

### Option 2: Integration with Main Hotel System
- Place in hotel's web server alongside main application
- Connect to existing API endpoints for real data
- Synchronizes with staff dashboard for service requests

### Option 3: Tablet App Wrapper
- Wrap in Cordova/PhoneGap for native app deployment
- Install directly on Android/iOS tablets
- Can work fully offline with cached data

## Configuration

### API Endpoints
The app expects these endpoints to be available:
- `GET /api/weather` - Weather information
- `GET /api/events` - Hotel events
- `POST /api/service-requests` - Submit service requests
- `POST /api/room-service-orders` - Place room service orders
- `POST /api/surveys` - Submit guest feedback

### Customization
- Update hotel branding in the header section
- Modify amenities and services in the HTML
- Adjust colors and styling in the CSS
- Add/remove menu items for room service

## Browser Compatibility
- Chrome 70+
- Safari 12+
- Firefox 65+
- Edge 79+

## Security Features
- Prevents right-click context menu
- Disables text selection
- No external links (keeps users in kiosk)
- Secure form submissions

## Installation

1. Copy `index.html` to your web server
2. Configure API endpoints in the JavaScript section
3. Test on target tablet/TV devices
4. Set browser to kiosk mode for public deployment

## Kiosk Mode Setup

### Chrome Kiosk Mode
```bash
google-chrome --kiosk --disable-features=Translate --no-first-run --fast --fast-start --disable-default-apps --disable-session-crashed-bubble --disable-infobars "http://your-hotel-server.com/kiosk-app/"
```

### Android Tablet
- Install in Chrome browser
- Add to home screen
- Use a kiosk app like "KioWare" for locked operation

### iPad/iPhone
- Add to home screen via Safari
- Use Guided Access for kiosk mode
- Consider apps like "Kiosk Pro" for advanced features