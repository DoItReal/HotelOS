# Android Hotel Kiosk App

A secure, native Android application designed for hotel tablet deployments. This app provides a locked-down kiosk interface for guest services without requiring third-party browsers.

## Features

### Security & Kiosk Mode
- **Fullscreen Kiosk Mode**: Prevents users from accessing device settings or other apps
- **Device Admin Integration**: Enterprise-grade device management for hotel deployments
- **Secure WebView**: Embedded browser with restricted navigation and security controls
- **No External Dependencies**: Runs entirely offline after initial setup

### Guest Services
- **Service Requests**: Housekeeping, maintenance, concierge, and room service
- **Room Service Ordering**: Interactive menu with pricing and special instructions
- **Guest Feedback**: 5-star rating system with immediate submission
- **Hotel Information**: Amenities, WiFi credentials, and emergency contacts
- **Real-time Data**: Weather information and hotel events

### Hotel Management Integration
- **API Connectivity**: Secure communication with hotel management system
- **Real-time Updates**: Service requests and feedback sync with staff dashboard
- **Analytics**: Usage tracking and guest interaction metrics
- **Remote Configuration**: Update content and settings without app updates

## Technical Architecture

### Native Android Components
- **Kotlin**: Modern Android development with type safety
- **WebView Integration**: Hybrid approach combining native security with web flexibility
- **Retrofit**: HTTP client for API communication with hotel backend
- **Device Admin**: Administrative controls for enterprise tablet management

### Security Features
- **Network Security**: HTTPS-only communication with certificate pinning
- **Content Security**: Prevents external navigation and malicious content
- **Kiosk Lockdown**: Disables system navigation and prevents app switching
- **Offline Capability**: Core functionality works without internet connection

## Deployment Options

### Enterprise Deployment
1. **Android Enterprise (Recommended)**
   - Deploy via Google Play Console for Business
   - Centralized device management and app distribution
   - Remote configuration and monitoring

2. **Mobile Device Management (MDM)**
   - Compatible with enterprise MDM solutions
   - Remote app installation and configuration
   - Device compliance monitoring

3. **Direct Installation**
   - APK distribution for smaller deployments
   - Manual installation on each device
   - Local configuration management

### Device Configuration
- **Tablet Requirements**: Android 7.0+ (API level 24)
- **Screen Size**: Optimized for 10-13 inch tablets
- **Orientation**: Locked to landscape mode
- **Network**: WiFi connectivity required for real-time features

## Configuration

### Hotel Server Integration
Update `app/build.gradle.kts` with your hotel server details:

```kotlin
buildConfigField("String", "HOTEL_API_URL", "\"https://your-hotel-server.com\"")
buildConfigField("String", "HOTEL_API_KEY", "\"your-secure-api-key\"")
```

### Branding Customization
- **App Icon**: Replace `res/mipmap/ic_launcher.png`
- **Hotel Name**: Update strings in `res/values/strings.xml`
- **Colors**: Modify `res/values/colors.xml` for brand colors
- **Logo**: Update hotel logo in MainActivity.kt

### Device Admin Setup
1. Enable device admin permissions during first launch
2. Configure kiosk mode restrictions
3. Set up automatic app launching on device boot
4. Configure tablet sleep/wake settings

## Build Instructions

### Development Build
```bash
./gradlew assembleDebug
```

### Production Build
```bash
./gradlew assembleRelease
```

### Signing Configuration
Configure signing keys in `app/build.gradle.kts`:
```kotlin
signingConfigs {
    release {
        storeFile file("hotel-kiosk.keystore")
        storePassword "your-store-password"
        keyAlias "hotel-kiosk"
        keyPassword "your-key-password"
    }
}
```

## Testing & Validation

### Device Testing
- Test on target tablet models
- Verify kiosk mode functionality
- Test offline capability
- Validate security restrictions

### Integration Testing
- API connectivity with hotel server
- Service request submission
- Real-time data synchronization
- Error handling and recovery

## Maintenance & Updates

### App Updates
- Over-the-air updates via enterprise deployment
- Gradual rollout to minimize service disruption
- Rollback capability for critical issues

### Content Updates
- Remote configuration for hotel information
- API-driven content updates for events and amenities
- No app update required for content changes

## Support & Troubleshooting

### Common Issues
- **Network Connectivity**: Check WiFi configuration and API endpoints
- **Kiosk Mode**: Verify device admin permissions are granted
- **Performance**: Monitor memory usage on older tablet models
- **Touch Responsiveness**: Calibrate touch sensitivity for kiosk environment

### Monitoring
- **Usage Analytics**: Track guest interactions and popular features
- **Error Reporting**: Automatic crash reporting and diagnostics
- **Performance Metrics**: Monitor app performance and device health

## Security Considerations

### Data Protection
- No guest personal data stored locally
- Encrypted communication with hotel server
- Automatic session timeout and data clearing

### Physical Security
- Device mounting and cable management
- Tamper-evident hardware installation
- Physical access controls for device configuration

### Network Security
- Dedicated guest network with restricted access
- VPN connectivity for sensitive operations
- Regular security updates and patches