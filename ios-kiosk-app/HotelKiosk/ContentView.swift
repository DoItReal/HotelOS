import SwiftUI
import WebKit

struct ContentView: View {
    @StateObject private var kioskManager = KioskManager()
    
    var body: some View {
        ZStack {
            // Gradient background
            LinearGradient(
                gradient: Gradient(colors: [Color(red: 0.4, green: 0.49, blue: 0.92), Color(red: 0.46, green: 0.29, blue: 0.64)]),
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
            .ignoresSafeArea()
            
            VStack(spacing: 0) {
                // Header
                HeaderView(kioskManager: kioskManager)
                
                // Main Content
                HStack(spacing: 20) {
                    // Left Panel - Actions
                    ActionPanelView(kioskManager: kioskManager)
                    
                    // Right Panel - Info
                    InfoPanelView()
                }
                .padding(.horizontal, 20)
                .padding(.bottom, 20)
            }
        }
        .onAppear {
            setupKioskMode()
            kioskManager.loadData()
        }
        .preferredColorScheme(.light)
    }
    
    private func setupKioskMode() {
        // Hide status bar and navigation
        UIApplication.shared.isIdleTimerDisabled = true
        
        // Configure for guided access mode
        if let windowScene = UIApplication.shared.connectedScenes.first as? UIWindowScene {
            windowScene.windows.first?.overrideUserInterfaceStyle = .light
        }
    }
}

struct HeaderView: View {
    @ObservedObject var kioskManager: KioskManager
    
    var body: some View {
        VStack {
            HStack {
                VStack(alignment: .leading) {
                    Text("🏨 Grand Hotel")
                        .font(.system(size: 36, weight: .bold))
                        .foregroundColor(Color(red: 0.4, green: 0.49, blue: 0.92))
                    
                    Text("Your Digital Concierge")
                        .font(.system(size: 18))
                        .foregroundColor(.gray)
                }
                
                Spacer()
                
                HStack(spacing: 40) {
                    HStack {
                        Image(systemName: "clock")
                        Text(kioskManager.currentTime)
                            .font(.system(size: 16, weight: .medium))
                    }
                    
                    HStack {
                        Image(systemName: "cloud.sun")
                        Text(kioskManager.weatherInfo)
                            .font(.system(size: 16, weight: .medium))
                    }
                }
                .foregroundColor(.gray)
            }
            .padding(30)
        }
        .background(Color.white.opacity(0.95))
        .clipShape(RoundedRectangle(cornerRadius: 20))
        .shadow(color: .black.opacity(0.1), radius: 10, x: 0, y: 5)
        .padding(.horizontal, 20)
        .padding(.top, 20)
        .padding(.bottom, 20)
    }
}

struct ActionPanelView: View {
    @ObservedObject var kioskManager: KioskManager
    @State private var showingServiceRequest = false
    @State private var showingRoomService = false
    
    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            // Main Actions
            VStack(alignment: .leading, spacing: 20) {
                Text("How can we help you today?")
                    .font(.system(size: 20, weight: .bold))
                    .foregroundColor(.black)
                
                LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 20), count: 2), spacing: 20) {
                    ActionButton(
                        icon: "bell.fill",
                        title: "Request Service",
                        action: { showingServiceRequest = true }
                    )
                    
                    ActionButton(
                        icon: "fork.knife",
                        title: "Order Room Service",
                        action: { showingRoomService = true }
                    )
                    
                    ActionButton(
                        icon: "phone.fill",
                        title: "Call Front Desk",
                        action: { kioskManager.callFrontDesk() }
                    )
                    
                    ActionButton(
                        icon: "info.circle.fill",
                        title: "Hotel Information",
                        action: { kioskManager.showHotelInfo() }
                    )
                }
            }
            .padding(30)
            
            Divider()
            
            // Rating Section
            VStack(alignment: .leading, spacing: 20) {
                Text("Rate Your Experience")
                    .font(.system(size: 20, weight: .bold))
                    .foregroundColor(.black)
                
                Text("Your feedback helps us serve you better")
                    .font(.system(size: 14))
                    .foregroundColor(.gray)
                
                HStack(spacing: 15) {
                    ForEach(1...5, id: \.self) { rating in
                        RatingButton(rating: rating) {
                            kioskManager.submitRating(rating)
                        }
                    }
                }
                .frame(maxWidth: .infinity, alignment: .center)
            }
            .padding(30)
        }
        .background(Color.white.opacity(0.95))
        .clipShape(RoundedRectangle(cornerRadius: 20))
        .shadow(color: .black.opacity(0.1), radius: 10, x: 0, y: 5)
        .sheet(isPresented: $showingServiceRequest) {
            ServiceRequestView(kioskManager: kioskManager)
        }
        .sheet(isPresented: $showingRoomService) {
            RoomServiceView(kioskManager: kioskManager)
        }
    }
}

struct ActionButton: View {
    let icon: String
    let title: String
    let action: () -> Void
    
    var body: some View {
        Button(action: action) {
            VStack(spacing: 15) {
                Image(systemName: icon)
                    .font(.system(size: 40))
                    .foregroundColor(.white)
                
                Text(title)
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundColor(.white)
                    .multilineTextAlignment(.center)
            }
            .frame(minHeight: 140)
            .frame(maxWidth: .infinity)
            .padding(20)
            .background(
                LinearGradient(
                    gradient: Gradient(colors: [Color(red: 0.4, green: 0.49, blue: 0.92), Color(red: 0.46, green: 0.29, blue: 0.64)]),
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                )
            )
            .clipShape(RoundedRectangle(cornerRadius: 15))
            .shadow(color: .black.opacity(0.2), radius: 5, x: 0, y: 3)
        }
        .scaleEffect(1.0)
        .animation(.easeInOut(duration: 0.1), value: 1.0)
    }
}

struct RatingButton: View {
    let rating: Int
    let action: () -> Void
    
    private var emoji: String {
        switch rating {
        case 1: return "😞"
        case 2: return "😐"
        case 3: return "🙂"
        case 4: return "😊"
        case 5: return "🤩"
        default: return "🙂"
        }
    }
    
    var body: some View {
        Button(action: action) {
            Text(emoji)
                .font(.system(size: 32))
                .frame(width: 60, height: 60)
                .background(Color.gray.opacity(0.1))
                .clipShape(Circle())
                .overlay(
                    Circle()
                        .stroke(Color.gray.opacity(0.3), lineWidth: 2)
                )
        }
        .scaleEffect(1.0)
        .animation(.easeInOut(duration: 0.1), value: 1.0)
    }
}

struct InfoPanelView: View {
    var body: some View {
        VStack(spacing: 20) {
            // Events
            VStack(alignment: .leading, spacing: 15) {
                Text("📅 Today's Events")
                    .font(.system(size: 18, weight: .bold))
                    .foregroundColor(.black)
                
                VStack(spacing: 12) {
                    EventItem(title: "Art Gallery Opening", location: "Main Lobby", time: "6:00 PM")
                    EventItem(title: "Live Jazz Music", location: "Rooftop Bar", time: "8:00 PM")
                }
            }
            .padding(25)
            .background(Color.white.opacity(0.95))
            .clipShape(RoundedRectangle(cornerRadius: 20))
            .shadow(color: .black.opacity(0.1), radius: 10, x: 0, y: 5)
            
            // Amenities
            VStack(alignment: .leading, spacing: 15) {
                Text("🏨 Hotel Amenities")
                    .font(.system(size: 18, weight: .bold))
                    .foregroundColor(.black)
                
                LazyVGrid(columns: Array(repeating: GridItem(.flexible()), count: 2), spacing: 12) {
                    AmenityItem(icon: "🏊", title: "Pool & Spa", hours: "6 AM - 11 PM")
                    AmenityItem(icon: "💪", title: "Fitness Center", hours: "24/7 Access")
                    AmenityItem(icon: "🍷", title: "Fine Dining", hours: "5 PM - 11 PM")
                    AmenityItem(icon: "🚗", title: "Valet Parking", hours: "24/7 Available")
                }
            }
            .padding(25)
            .background(Color.white.opacity(0.95))
            .clipShape(RoundedRectangle(cornerRadius: 20))
            .shadow(color: .black.opacity(0.1), radius: 10, x: 0, y: 5)
        }
    }
}

struct EventItem: View {
    let title: String
    let location: String
    let time: String
    
    var body: some View {
        VStack(alignment: .leading, spacing: 5) {
            Text(title)
                .font(.system(size: 14, weight: .semibold))
                .foregroundColor(.black)
            
            Text("📍 \(location) • 🕐 \(time)")
                .font(.system(size: 12))
                .foregroundColor(.gray)
        }
        .padding(15)
        .background(Color.gray.opacity(0.1))
        .clipShape(RoundedRectangle(cornerRadius: 10))
        .overlay(
            RoundedRectangle(cornerRadius: 10)
                .stroke(Color(red: 0.4, green: 0.49, blue: 0.92), lineWidth: 2)
                .padding(.leading, -2)
        )
    }
}

struct AmenityItem: View {
    let icon: String
    let title: String
    let hours: String
    
    var body: some View {
        VStack(spacing: 8) {
            Text(icon)
                .font(.system(size: 24))
            
            Text(title)
                .font(.system(size: 12, weight: .semibold))
                .foregroundColor(.black)
                .multilineTextAlignment(.center)
            
            Text(hours)
                .font(.system(size: 10))
                .foregroundColor(.gray)
                .multilineTextAlignment(.center)
        }
        .padding(15)
        .background(Color.gray.opacity(0.1))
        .clipShape(RoundedRectangle(cornerRadius: 10))
    }
}

struct ServiceRequestView: View {
    @ObservedObject var kioskManager: KioskManager
    @Environment(\.presentationMode) var presentationMode
    @State private var serviceType = "housekeeping"
    @State private var description = ""
    
    let serviceTypes = [
        ("housekeeping", "🧹 Housekeeping"),
        ("maintenance", "🔧 Maintenance"),
        ("concierge", "🎩 Concierge"),
        ("room_service", "🍽️ Room Service")
    ]
    
    var body: some View {
        NavigationView {
            VStack(spacing: 20) {
                Text("🛎️ Request Service")
                    .font(.system(size: 24, weight: .bold))
                    .padding(.top, 20)
                
                VStack(alignment: .leading, spacing: 10) {
                    Text("Service Type")
                        .font(.system(size: 16, weight: .semibold))
                    
                    Picker("Service Type", selection: $serviceType) {
                        ForEach(serviceTypes, id: \.0) { type in
                            Text(type.1).tag(type.0)
                        }
                    }
                    .pickerStyle(SegmentedPickerStyle())
                }
                
                VStack(alignment: .leading, spacing: 10) {
                    Text("Description")
                        .font(.system(size: 16, weight: .semibold))
                    
                    TextEditor(text: $description)
                        .frame(height: 120)
                        .padding(10)
                        .background(Color.gray.opacity(0.1))
                        .clipShape(RoundedRectangle(cornerRadius: 10))
                        .overlay(
                            RoundedRectangle(cornerRadius: 10)
                                .stroke(Color.gray.opacity(0.3), lineWidth: 1)
                        )
                }
                
                Spacer()
                
                HStack(spacing: 15) {
                    Button("Cancel") {
                        presentationMode.wrappedValue.dismiss()
                    }
                    .frame(maxWidth: .infinity)
                    .padding()
                    .background(Color.gray.opacity(0.2))
                    .clipShape(RoundedRectangle(cornerRadius: 10))
                    
                    Button("Submit Request") {
                        kioskManager.submitServiceRequest(type: serviceType, description: description)
                        presentationMode.wrappedValue.dismiss()
                    }
                    .frame(maxWidth: .infinity)
                    .padding()
                    .background(
                        LinearGradient(
                            gradient: Gradient(colors: [Color(red: 0.4, green: 0.49, blue: 0.92), Color(red: 0.46, green: 0.29, blue: 0.64)]),
                            startPoint: .leading,
                            endPoint: .trailing
                        )
                    )
                    .foregroundColor(.white)
                    .clipShape(RoundedRectangle(cornerRadius: 10))
                    .disabled(description.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                }
            }
            .padding(20)
            .navigationBarHidden(true)
        }
    }
}

struct RoomServiceView: View {
    @ObservedObject var kioskManager: KioskManager
    @Environment(\.presentationMode) var presentationMode
    @State private var selectedItem = "breakfast"
    @State private var instructions = ""
    
    let menuItems = [
        ("breakfast", "🥞 Continental Breakfast - $18"),
        ("burger", "🍔 Classic Burger & Fries - $22"),
        ("pasta", "🍝 Pasta Primavera - $24"),
        ("salad", "🥗 Caesar Salad - $16"),
        ("dessert", "🍰 Chocolate Cake - $12")
    ]
    
    var body: some View {
        NavigationView {
            VStack(spacing: 20) {
                Text("🍽️ Room Service")
                    .font(.system(size: 24, weight: .bold))
                    .padding(.top, 20)
                
                VStack(alignment: .leading, spacing: 10) {
                    Text("Menu Item")
                        .font(.system(size: 16, weight: .semibold))
                    
                    Picker("Menu Item", selection: $selectedItem) {
                        ForEach(menuItems, id: \.0) { item in
                            Text(item.1).tag(item.0)
                        }
                    }
                    .pickerStyle(WheelPickerStyle())
                    .frame(height: 120)
                }
                
                VStack(alignment: .leading, spacing: 10) {
                    Text("Special Instructions")
                        .font(.system(size: 16, weight: .semibold))
                    
                    TextEditor(text: $instructions)
                        .frame(height: 80)
                        .padding(10)
                        .background(Color.gray.opacity(0.1))
                        .clipShape(RoundedRectangle(cornerRadius: 10))
                        .overlay(
                            RoundedRectangle(cornerRadius: 10)
                                .stroke(Color.gray.opacity(0.3), lineWidth: 1)
                        )
                }
                
                Spacer()
                
                HStack(spacing: 15) {
                    Button("Cancel") {
                        presentationMode.wrappedValue.dismiss()
                    }
                    .frame(maxWidth: .infinity)
                    .padding()
                    .background(Color.gray.opacity(0.2))
                    .clipShape(RoundedRectangle(cornerRadius: 10))
                    
                    Button("Place Order") {
                        kioskManager.submitRoomServiceOrder(item: selectedItem, instructions: instructions)
                        presentationMode.wrappedValue.dismiss()
                    }
                    .frame(maxWidth: .infinity)
                    .padding()
                    .background(
                        LinearGradient(
                            gradient: Gradient(colors: [Color(red: 0.4, green: 0.49, blue: 0.92), Color(red: 0.46, green: 0.29, blue: 0.64)]),
                            startPoint: .leading,
                            endPoint: .trailing
                        )
                    )
                    .foregroundColor(.white)
                    .clipShape(RoundedRectangle(cornerRadius: 10))
                }
            }
            .padding(20)
            .navigationBarHidden(true)
        }
    }
}

class KioskManager: ObservableObject {
    @Published var currentTime = ""
    @Published var weatherInfo = "Loading..."
    
    private let hotelAPI = HotelAPI()
    private var timer: Timer?
    
    init() {
        startTimer()
    }
    
    private func startTimer() {
        updateTime()
        timer = Timer.scheduledTimer(withTimeInterval: 60, repeats: true) { _ in
            self.updateTime()
        }
    }
    
    private func updateTime() {
        let formatter = DateFormatter()
        formatter.timeStyle = .short
        currentTime = formatter.string(from: Date())
    }
    
    func loadData() {
        loadWeather()
    }
    
    private func loadWeather() {
        hotelAPI.getWeather { [weak self] weather in
            DispatchQueue.main.async {
                self?.weatherInfo = "\(weather.temp)°F, \(weather.condition)"
            }
        }
    }
    
    func submitRating(_ rating: Int) {
        hotelAPI.submitRating(rating: rating) { success in
            DispatchQueue.main.async {
                // Show success feedback
                let alertController = UIAlertController(
                    title: "Thank You!",
                    message: "Your \(rating)-star feedback has been submitted.",
                    preferredStyle: .alert
                )
                alertController.addAction(UIAlertAction(title: "OK", style: .default))
                
                if let windowScene = UIApplication.shared.connectedScenes.first as? UIWindowScene,
                   let window = windowScene.windows.first {
                    window.rootViewController?.present(alertController, animated: true)
                }
            }
        }
    }
    
    func submitServiceRequest(type: String, description: String) {
        hotelAPI.submitServiceRequest(type: type, description: description) { success in
            DispatchQueue.main.async {
                let alertController = UIAlertController(
                    title: "Request Submitted",
                    message: "Your service request has been submitted. Our team will assist you shortly.",
                    preferredStyle: .alert
                )
                alertController.addAction(UIAlertAction(title: "OK", style: .default))
                
                if let windowScene = UIApplication.shared.connectedScenes.first as? UIWindowScene,
                   let window = windowScene.windows.first {
                    window.rootViewController?.present(alertController, animated: true)
                }
            }
        }
    }
    
    func submitRoomServiceOrder(item: String, instructions: String) {
        hotelAPI.submitRoomServiceOrder(item: item, instructions: instructions) { success in
            DispatchQueue.main.async {
                let alertController = UIAlertController(
                    title: "Order Placed",
                    message: "Your room service order has been placed. Estimated delivery: 30-45 minutes.",
                    preferredStyle: .alert
                )
                alertController.addAction(UIAlertAction(title: "OK", style: .default))
                
                if let windowScene = UIApplication.shared.connectedScenes.first as? UIWindowScene,
                   let window = windowScene.windows.first {
                    window.rootViewController?.present(alertController, animated: true)
                }
            }
        }
    }
    
    func callFrontDesk() {
        let alertController = UIAlertController(
            title: "Connecting to Front Desk",
            message: "For immediate assistance, please dial 0 from your room phone or use the bedside assistance button.",
            preferredStyle: .alert
        )
        alertController.addAction(UIAlertAction(title: "OK", style: .default))
        
        if let windowScene = UIApplication.shared.connectedScenes.first as? UIWindowScene,
           let window = windowScene.windows.first {
            window.rootViewController?.present(alertController, animated: true)
        }
    }
    
    func showHotelInfo() {
        let message = """
        🏨 Grand Hotel Information
        
        📞 Front Desk: Dial 0
        🚨 Emergency: Dial 911
        📶 WiFi: GrandHotel_Guest
        🔑 Password: Welcome2024
        
        🏊 Pool & Spa: 6 AM - 11 PM
        💪 Fitness: 24/7
        🍷 Restaurant: 5 PM - 11 PM
        🚗 Valet: 24/7
        """
        
        let alertController = UIAlertController(
            title: "Hotel Information",
            message: message,
            preferredStyle: .alert
        )
        alertController.addAction(UIAlertAction(title: "OK", style: .default))
        
        if let windowScene = UIApplication.shared.connectedScenes.first as? UIWindowScene,
           let window = windowScene.windows.first {
            window.rootViewController?.present(alertController, animated: true)
        }
    }
    
    deinit {
        timer?.invalidate()
    }
}

struct WeatherData {
    let temp: Int
    let condition: String
}

class HotelAPI {
    private let baseURL = "https://your-hotel-server.com" // Configure your hotel server URL
    
    func getWeather(completion: @escaping (WeatherData) -> Void) {
        // Implement API call to your hotel server
        // For now, return mock data
        DispatchQueue.global().asyncAfter(deadline: .now() + 1) {
            completion(WeatherData(temp: 72, condition: "Partly Cloudy"))
        }
    }
    
    func submitRating(rating: Int, completion: @escaping (Bool) -> Void) {
        // Implement API call to submit rating
        DispatchQueue.global().asyncAfter(deadline: .now() + 0.5) {
            completion(true)
        }
    }
    
    func submitServiceRequest(type: String, description: String, completion: @escaping (Bool) -> Void) {
        // Implement API call to submit service request
        DispatchQueue.global().asyncAfter(deadline: .now() + 0.5) {
            completion(true)
        }
    }
    
    func submitRoomServiceOrder(item: String, instructions: String, completion: @escaping (Bool) -> Void) {
        // Implement API call to submit room service order
        DispatchQueue.global().asyncAfter(deadline: .now() + 0.5) {
            completion(true)
        }
    }
}

#Preview {
    ContentView()
}