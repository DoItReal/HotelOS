# Hotel Management System

## Overview

This is a comprehensive hotel management system built with React, Express, and PostgreSQL. The application provides multiple interfaces for different user types: guest portal, staff dashboard, device management, and a dedicated kiosk interface for tablets/TVs. It features real-time service requests, weather integration, event management, surveys, notifications, and room service ordering capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript and Vite for fast development and building
- **UI Library**: Shadcn/ui components built on Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with custom hotel-themed color palette and responsive design
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

### Backend Architecture
- **Runtime**: Node.js with Express.js web framework
- **Language**: TypeScript with ES modules for modern JavaScript features
- **Database ORM**: Drizzle ORM for type-safe database operations
- **API Design**: RESTful API with JSON responses and proper HTTP status codes
- **Session Management**: Express sessions with PostgreSQL store for persistent user sessions
- **Error Handling**: Centralized error handling middleware for consistent error responses

### Database Schema
The system uses PostgreSQL with the following main entities:
- **Users**: Authentication and role management (guest, staff, manager)
- **Guests**: Hotel guest information with room assignments and check-in/out dates
- **Devices**: IoT device management for tablets, TVs, and kiosks throughout the hotel
- **Service Requests**: Ticketing system for housekeeping, maintenance, and concierge services
- **Surveys**: Guest feedback collection with ratings and comments
- **Notifications**: System-wide messaging for staff and guest communication
- **Room Service Orders**: Food and beverage ordering with item tracking and delivery status

### Application Interfaces
- **Guest Portal**: Full-featured web interface for hotel guests with weather, events, and services
- **Staff Dashboard**: Administrative interface for managing service requests, devices, and guest communications
- **Device Management**: System for registering and monitoring IoT devices throughout the hotel
- **Kiosk Interface**: Simplified, touch-friendly interface integrated into the main application
- **Standalone Kiosk App**: Independent HTML/CSS/JS application specifically designed for deployment to tablet and TV devices in hotel rooms and common areas

### Authentication & Authorization
- **Role-based Access Control**: Three user roles (guest, staff, manager) with different permissions
- **Session-based Authentication**: Secure session management with PostgreSQL session store
- **Password Security**: Hashed passwords with proper security practices

### Real-time Features
- **Auto-refresh**: Periodic data fetching for service requests (30s), devices (60s), and weather (5min)
- **Live Status Updates**: Real-time status tracking for service requests and device connectivity
- **Notification System**: Instant notifications for service updates and system events

## External Dependencies

### Third-party Services
- **OpenWeather API**: Real-time weather data integration for guest information displays
- **Local Events API**: External events data integration (currently mocked, ready for real API)

### Database
- **Neon Database**: Serverless PostgreSQL database with connection pooling
- **Database Migrations**: Drizzle Kit for schema migrations and database management

### Development Tools
- **Replit Integration**: Development environment optimization with error overlays and debugging tools
- **Build System**: Vite for frontend bundling, esbuild for backend compilation
- **Type Safety**: Full TypeScript coverage across frontend, backend, and shared schemas

### Kiosk App Architecture
- **Standalone Deployment**: Self-contained HTML file with embedded CSS and JavaScript
- **Touch-Optimized Design**: Large buttons, simplified navigation, and mobile-first responsive design
- **Offline Capability**: Works without internet connection after initial load
- **API Integration**: Connects to main hotel system APIs for real-time data and service requests
- **Security Features**: Prevents right-click, text selection, and external navigation for kiosk environments

### UI Framework
- **Radix UI**: Headless UI components for accessibility and customization
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Lucide Icons**: Consistent icon library throughout the application

### Deployment Architecture
- **Static Assets**: Frontend built to static files served by Express
- **API Routes**: Backend API endpoints served from same Express instance
- **Environment Configuration**: Environment-based configuration for database and API keys
- **Session Storage**: PostgreSQL-backed session storage for scalability