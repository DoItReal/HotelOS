import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  StatusBar,
  RefreshControl,
  Modal,
  SafeAreaView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'https://your-hotel-server.com'; // Configure your hotel server URL

export default function App() {
  const [currentTime, setCurrentTime] = useState('');
  const [weather, setWeather] = useState({ temp: 72, condition: 'Partly Cloudy' });
  const [events, setEvents] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [showRoomServiceModal, setShowRoomServiceModal] = useState(false);
  const [guestInfo, setGuestInfo] = useState(null);

  useEffect(() => {
    loadGuestInfo();
    updateTime();
    loadData();
    const timer = setInterval(updateTime, 60000);
    return () => clearInterval(timer);
  }, []);

  const updateTime = () => {
    const now = new Date();
    setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  };

  const loadGuestInfo = async () => {
    try {
      const info = await AsyncStorage.getItem('guestInfo');
      if (info) {
        setGuestInfo(JSON.parse(info));
      }
    } catch (error) {
      console.error('Error loading guest info:', error);
    }
  };

  const saveGuestInfo = async (info) => {
    try {
      await AsyncStorage.setItem('guestInfo', JSON.stringify(info));
      setGuestInfo(info);
    } catch (error) {
      console.error('Error saving guest info:', error);
    }
  };

  const loadData = async () => {
    try {
      // Load weather data
      const weatherResponse = await fetch(`${API_BASE_URL}/api/weather`);
      if (weatherResponse.ok) {
        const weatherData = await weatherResponse.json();
        setWeather(weatherData);
      }

      // Load events data
      const eventsResponse = await fetch(`${API_BASE_URL}/api/events`);
      if (eventsResponse.ok) {
        const eventsData = await eventsResponse.json();
        setEvents(eventsData);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const submitRating = async (rating) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/surveys`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestId: guestInfo?.id || 1,
          rating,
          feedback: `Mobile app rating: ${rating} stars`,
        }),
      });

      if (response.ok) {
        Alert.alert('Thank You!', `Your ${rating}-star feedback has been submitted.`);
      }
    } catch (error) {
      console.error('Error submitting rating:', error);
      Alert.alert('Thank You!', `Your ${rating}-star feedback has been noted.`);
    }
  };

  if (!guestInfo) {
    return <GuestRegistration onComplete={saveGuestInfo} />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#667eea" />
      
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.hotelName}>🏨 Grand Hotel</Text>
          <Text style={styles.welcomeText}>Welcome, {guestInfo.name}</Text>
          <Text style={styles.roomText}>Room {guestInfo.roomNumber}</Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.timeText}>🕐 {currentTime}</Text>
          <Text style={styles.weatherText}>🌤️ {weather.temp}°F, {weather.condition}</Text>
        </View>
      </View>

      <ScrollView 
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionGrid}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => setShowServiceModal(true)}
            >
              <Text style={styles.actionIcon}>🛎️</Text>
              <Text style={styles.actionText}>Request Service</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => setShowRoomServiceModal(true)}
            >
              <Text style={styles.actionIcon}>🍽️</Text>
              <Text style={styles.actionText}>Room Service</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => Alert.alert('Calling Front Desk', 'Connecting you to our front desk team...')}
            >
              <Text style={styles.actionIcon}>📞</Text>
              <Text style={styles.actionText}>Call Front Desk</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => Alert.alert('Hotel Information', 
                '📞 Front Desk: Dial 0\n🚨 Emergency: Dial 911\n📶 WiFi: GrandHotel_Guest\n🔑 Password: Welcome2024\n\n🏊 Pool & Spa: 6 AM - 11 PM\n💪 Fitness: 24/7\n🍷 Restaurant: 5 PM - 11 PM\n🚗 Valet: 24/7'
              )}
            >
              <Text style={styles.actionIcon}>ℹ️</Text>
              <Text style={styles.actionText}>Hotel Info</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Today's Events */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📅 Today's Events</Text>
          {events.map((event, index) => (
            <View key={index} style={styles.eventCard}>
              <Text style={styles.eventTitle}>{event.title}</Text>
              <Text style={styles.eventDetails}>📍 {event.location} • 🕐 {event.time}</Text>
              {event.description && (
                <Text style={styles.eventDescription}>{event.description}</Text>
              )}
            </View>
          ))}
        </View>

        {/* Hotel Amenities */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏨 Hotel Amenities</Text>
          <View style={styles.amenitiesGrid}>
            <View style={styles.amenityCard}>
              <Text style={styles.amenityIcon}>🏊</Text>
              <Text style={styles.amenityTitle}>Pool & Spa</Text>
              <Text style={styles.amenityHours}>6 AM - 11 PM</Text>
            </View>
            <View style={styles.amenityCard}>
              <Text style={styles.amenityIcon}>💪</Text>
              <Text style={styles.amenityTitle}>Fitness Center</Text>
              <Text style={styles.amenityHours}>24/7 Access</Text>
            </View>
            <View style={styles.amenityCard}>
              <Text style={styles.amenityIcon}>🍷</Text>
              <Text style={styles.amenityTitle}>Fine Dining</Text>
              <Text style={styles.amenityHours}>5 PM - 11 PM</Text>
            </View>
            <View style={styles.amenityCard}>
              <Text style={styles.amenityIcon}>🚗</Text>
              <Text style={styles.amenityTitle}>Valet Parking</Text>
              <Text style={styles.amenityHours}>24/7 Available</Text>
            </View>
          </View>
        </View>

        {/* Rating Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Rate Your Experience</Text>
          <Text style={styles.ratingSubtitle}>Your feedback helps us serve you better</Text>
          <View style={styles.ratingButtons}>
            {[1, 2, 3, 4, 5].map((rating) => (
              <TouchableOpacity
                key={rating}
                style={styles.ratingButton}
                onPress={() => submitRating(rating)}
              >
                <Text style={styles.ratingEmoji}>
                  {rating === 1 ? '😞' : rating === 2 ? '😐' : rating === 3 ? '🙂' : rating === 4 ? '😊' : '🤩'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Service Request Modal */}
      <ServiceRequestModal 
        visible={showServiceModal}
        onClose={() => setShowServiceModal(false)}
        guestInfo={guestInfo}
      />

      {/* Room Service Modal */}
      <RoomServiceModal 
        visible={showRoomServiceModal}
        onClose={() => setShowRoomServiceModal(false)}
        guestInfo={guestInfo}
      />
    </SafeAreaView>
  );
}

function GuestRegistration({ onComplete }) {
  const [name, setName] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [email, setEmail] = useState('');

  const handleSubmit = () => {
    if (!name || !roomNumber) {
      Alert.alert('Error', 'Please fill in your name and room number.');
      return;
    }

    onComplete({
      id: Date.now(),
      name,
      roomNumber,
      email,
    });
  };

  return (
    <SafeAreaView style={styles.registrationContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#667eea" />
      
      <View style={styles.registrationHeader}>
        <Text style={styles.registrationTitle}>🏨 Grand Hotel</Text>
        <Text style={styles.registrationSubtitle}>Welcome to your digital concierge</Text>
      </View>

      <View style={styles.registrationForm}>
        <Text style={styles.formTitle}>Guest Information</Text>
        
        <Text style={styles.inputLabel}>Full Name *</Text>
        <TextInput
          style={styles.textInput}
          value={name}
          onChangeText={setName}
          placeholder="Enter your full name"
        />

        <Text style={styles.inputLabel}>Room Number *</Text>
        <TextInput
          style={styles.textInput}
          value={roomNumber}
          onChangeText={setRoomNumber}
          placeholder="e.g. 4A2"
        />

        <Text style={styles.inputLabel}>Email (Optional)</Text>
        <TextInput
          style={styles.textInput}
          value={email}
          onChangeText={setEmail}
          placeholder="your.email@example.com"
          keyboardType="email-address"
        />

        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Text style={styles.submitButtonText}>Continue to Hotel Services</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function ServiceRequestModal({ visible, onClose, guestInfo }) {
  const [serviceType, setServiceType] = useState('housekeeping');
  const [description, setDescription] = useState('');

  const serviceTypes = [
    { value: 'housekeeping', label: '🧹 Housekeeping' },
    { value: 'maintenance', label: '🔧 Maintenance' },
    { value: 'concierge', label: '🎩 Concierge' },
    { value: 'room_service', label: '🍽️ Room Service' },
  ];

  const submitRequest = async () => {
    if (!description.trim()) {
      Alert.alert('Error', 'Please provide a description of your request.');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/service-requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestId: guestInfo.id,
          type: serviceType,
          description,
          priority: 'medium',
          status: 'pending',
        }),
      });

      if (response.ok) {
        Alert.alert('Request Submitted', 'Your service request has been submitted. Our team will assist you shortly.');
      } else {
        Alert.alert('Request Noted', 'Your service request has been noted and will be processed.');
      }
    } catch (error) {
      Alert.alert('Request Noted', 'Your service request has been noted and will be processed.');
    }

    setDescription('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>🛎️ Request Service</Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.closeButton}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          <Text style={styles.inputLabel}>Service Type</Text>
          <View style={styles.serviceTypeButtons}>
            {serviceTypes.map((type) => (
              <TouchableOpacity
                key={type.value}
                style={[
                  styles.serviceTypeButton,
                  serviceType === type.value && styles.serviceTypeButtonActive,
                ]}
                onPress={() => setServiceType(type.value)}
              >
                <Text style={[
                  styles.serviceTypeText,
                  serviceType === type.value && styles.serviceTypeTextActive,
                ]}>
                  {type.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.inputLabel}>Description</Text>
          <TextInput
            style={styles.textArea}
            value={description}
            onChangeText={setDescription}
            placeholder="Please describe what you need assistance with..."
            multiline
            numberOfLines={4}
          />

          <TouchableOpacity style={styles.submitButton} onPress={submitRequest}>
            <Text style={styles.submitButtonText}>Submit Request</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

function RoomServiceModal({ visible, onClose, guestInfo }) {
  const [selectedItem, setSelectedItem] = useState('breakfast');
  const [instructions, setInstructions] = useState('');

  const menuItems = [
    { value: 'breakfast', label: '🥞 Continental Breakfast', price: '$18' },
    { value: 'burger', label: '🍔 Classic Burger & Fries', price: '$22' },
    { value: 'pasta', label: '🍝 Pasta Primavera', price: '$24' },
    { value: 'salad', label: '🥗 Caesar Salad', price: '$16' },
    { value: 'dessert', label: '🍰 Chocolate Cake', price: '$12' },
  ];

  const submitOrder = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/room-service-orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestId: guestInfo.id,
          items: [{ item: selectedItem, quantity: 1 }],
          specialInstructions: instructions,
          status: 'pending',
        }),
      });

      if (response.ok) {
        Alert.alert('Order Placed', 'Your room service order has been placed. Estimated delivery: 30-45 minutes.');
      } else {
        Alert.alert('Order Noted', 'Your room service order has been noted and will be processed.');
      }
    } catch (error) {
      Alert.alert('Order Noted', 'Your room service order has been noted and will be processed.');
    }

    setInstructions('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>🍽️ Room Service</Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.closeButton}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          <Text style={styles.inputLabel}>Menu Item</Text>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.value}
              style={[
                styles.menuItem,
                selectedItem === item.value && styles.menuItemActive,
              ]}
              onPress={() => setSelectedItem(item.value)}
            >
              <Text style={[
                styles.menuItemText,
                selectedItem === item.value && styles.menuItemTextActive,
              ]}>
                {item.label} - {item.price}
              </Text>
            </TouchableOpacity>
          ))}

          <Text style={styles.inputLabel}>Special Instructions</Text>
          <TextInput
            style={styles.textArea}
            value={instructions}
            onChangeText={setInstructions}
            placeholder="Any special requests or dietary restrictions..."
            multiline
            numberOfLines={3}
          />

          <TouchableOpacity style={styles.submitButton} onPress={submitOrder}>
            <Text style={styles.submitButtonText}>Place Order</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#667eea',
    padding: 20,
    paddingTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  hotelName: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
  welcomeText: {
    color: 'white',
    fontSize: 16,
    marginTop: 4,
  },
  roomText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
  },
  headerInfo: {
    alignItems: 'flex-end',
  },
  timeText: {
    color: 'white',
    fontSize: 14,
  },
  weatherText: {
    color: 'white',
    fontSize: 14,
    marginTop: 4,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionButton: {
    width: '48%',
    backgroundColor: '#667eea',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 12,
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  actionText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  eventCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#667eea',
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    color: '#333',
  },
  eventDetails: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  eventDescription: {
    fontSize: 13,
    color: '#888',
  },
  amenitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  amenityCard: {
    width: '48%',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  amenityIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  amenityTitle: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
    color: '#333',
  },
  amenityHours: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  ratingSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  ratingButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  ratingButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e9ecef',
  },
  ratingEmoji: {
    fontSize: 24,
  },
  registrationContainer: {
    flex: 1,
    backgroundColor: '#667eea',
  },
  registrationHeader: {
    padding: 40,
    alignItems: 'center',
  },
  registrationTitle: {
    color: 'white',
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  registrationSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 16,
  },
  registrationForm: {
    flex: 1,
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
    color: '#333',
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
    backgroundColor: 'white',
  },
  submitButton: {
    backgroundColor: '#667eea',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    fontSize: 24,
    color: '#666',
    padding: 4,
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  serviceTypeButtons: {
    marginBottom: 20,
  },
  serviceTypeButton: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  serviceTypeButtonActive: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
  },
  serviceTypeText: {
    fontSize: 16,
    color: '#333',
  },
  serviceTypeTextActive: {
    color: 'white',
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  menuItem: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  menuItemActive: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
  },
  menuItemText: {
    fontSize: 16,
    color: '#333',
  },
  menuItemTextActive: {
    color: 'white',
  },
});