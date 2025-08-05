package com.hotel.kiosk

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Context
import android.content.Intent
import android.content.pm.ActivityInfo
import android.os.Bundle
import android.view.View
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.*

class MainActivity : AppCompatActivity() {
    
    private lateinit var webView: WebView
    private val apiEndpoint = "https://your-hotel-server.com" // Configure your hotel server URL
    
    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        // Set fullscreen and landscape orientation for tablets
        requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE
        window.setFlags(
            WindowManager.LayoutParams.FLAG_FULLSCREEN,
            WindowManager.LayoutParams.FLAG_FULLSCREEN
        )
        
        // Hide system UI for kiosk mode
        window.decorView.systemUiVisibility = (
            View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            or View.SYSTEM_UI_FLAG_FULLSCREEN
            or View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
        )
        
        setupWebView()
        loadKioskInterface()
    }
    
    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebView() {
        webView = WebView(this)
        setContentView(webView)
        
        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = false
            allowContentAccess = false
            allowFileAccessFromFileURLs = false
            allowUniversalAccessFromFileURLs = false
            setGeolocationEnabled(false)
        }
        
        // Add JavaScript interface for native functionality
        webView.addJavascriptInterface(KioskInterface(this), "Android")
        
        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView?, url: String?): Boolean {
                // Prevent navigation away from kiosk app
                return url?.startsWith(apiEndpoint) != true
            }
        }
    }
    
    private fun loadKioskInterface() {
        val htmlContent = """
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Hotel Kiosk</title>
            <style>
                * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                    -webkit-touch-callout: none;
                    -webkit-user-select: none;
                    -khtml-user-select: none;
                    -moz-user-select: none;
                    -ms-user-select: none;
                    user-select: none;
                }
                
                body {
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    min-height: 100vh;
                    color: #333;
                    overflow: hidden;
                }
                
                .container {
                    padding: 20px;
                    height: 100vh;
                    display: flex;
                    flex-direction: column;
                }
                
                .header {
                    background: rgba(255, 255, 255, 0.95);
                    backdrop-filter: blur(10px);
                    border-radius: 20px;
                    padding: 30px;
                    margin-bottom: 20px;
                    text-align: center;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
                }
                
                .hotel-logo {
                    font-size: 3rem;
                    font-weight: bold;
                    color: #667eea;
                    margin-bottom: 10px;
                }
                
                .hotel-subtitle {
                    font-size: 1.5rem;
                    color: #666;
                    margin-bottom: 20px;
                }
                
                .time-weather {
                    display: flex;
                    justify-content: center;
                    gap: 60px;
                    font-size: 1.3rem;
                    color: #555;
                }
                
                .main-content {
                    flex: 1;
                    display: grid;
                    grid-template-columns: 2fr 1fr;
                    gap: 30px;
                }
                
                .card {
                    background: rgba(255, 255, 255, 0.95);
                    backdrop-filter: blur(10px);
                    border-radius: 20px;
                    padding: 30px;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
                }
                
                .card-title {
                    font-size: 1.8rem;
                    font-weight: bold;
                    margin-bottom: 25px;
                    color: #333;
                }
                
                .action-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 25px;
                    margin-bottom: 30px;
                }
                
                .action-btn {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border: none;
                    border-radius: 20px;
                    padding: 50px 30px;
                    font-size: 1.3rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 20px;
                    min-height: 180px;
                    justify-content: center;
                }
                
                .action-btn:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 15px 35px rgba(0, 0, 0, 0.2);
                }
                
                .action-btn:active {
                    transform: translateY(-2px);
                }
                
                .action-icon {
                    font-size: 3.5rem;
                }
                
                .rating-container {
                    margin-top: 30px;
                }
                
                .rating-buttons {
                    display: flex;
                    justify-content: center;
                    gap: 20px;
                    margin-top: 20px;
                }
                
                .rating-btn {
                    background: #f8f9fa;
                    border: 4px solid #e9ecef;
                    border-radius: 50%;
                    width: 100px;
                    height: 100px;
                    font-size: 2.5rem;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                
                .rating-btn:hover {
                    transform: scale(1.1);
                    border-color: #ffc107;
                    background: #fff3cd;
                }
                
                .events-list {
                    list-style: none;
                }
                
                .event-item {
                    background: #f8f9fa;
                    border-radius: 15px;
                    padding: 20px;
                    margin-bottom: 20px;
                    border-left: 6px solid #667eea;
                }
                
                .event-title {
                    font-weight: 600;
                    font-size: 1.1rem;
                    margin-bottom: 8px;
                }
                
                .event-details {
                    font-size: 1rem;
                    color: #666;
                }
                
                .amenities-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 20px;
                    margin-top: 25px;
                }
                
                .amenity-item {
                    background: #f8f9fa;
                    border-radius: 15px;
                    padding: 25px;
                    text-align: center;
                    transition: all 0.3s ease;
                }
                
                .amenity-item:hover {
                    background: #e9ecef;
                    transform: translateY(-3px);
                }
                
                .amenity-icon {
                    font-size: 2.5rem;
                    margin-bottom: 15px;
                    color: #667eea;
                }
                
                .amenity-title {
                    font-weight: 600;
                    font-size: 1.1rem;
                    margin-bottom: 5px;
                }
                
                .amenity-hours {
                    font-size: 0.9rem;
                    color: #666;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <!-- Header -->
                <div class="header">
                    <div class="hotel-logo">🏨 Grand Hotel</div>
                    <div class="hotel-subtitle">Your Digital Concierge</div>
                    <div class="time-weather">
                        <div>🕐 <span id="current-time">Loading...</span></div>
                        <div>🌤️ <span id="weather-info">Loading...</span></div>
                    </div>
                </div>

                <!-- Main Content -->
                <div class="main-content">
                    <!-- Left Panel - Main Actions -->
                    <div class="card">
                        <div class="card-title">How can we help you today?</div>
                        <div class="action-grid">
                            <button class="action-btn" onclick="requestService()">
                                <div class="action-icon">🛎️</div>
                                <div>Request Service</div>
                            </button>
                            <button class="action-btn" onclick="orderRoomService()">
                                <div class="action-icon">🍽️</div>
                                <div>Order Room Service</div>
                            </button>
                            <button class="action-btn" onclick="callFrontDesk()">
                                <div class="action-icon">📞</div>
                                <div>Call Front Desk</div>
                            </button>
                            <button class="action-btn" onclick="showHotelInfo()">
                                <div class="action-icon">ℹ️</div>
                                <div>Hotel Information</div>
                            </button>
                        </div>
                        
                        <!-- Rating Section -->
                        <div class="rating-container">
                            <div class="card-title">Rate Your Experience</div>
                            <div style="font-size: 1.1rem; margin-bottom: 10px;">Your feedback helps us serve you better</div>
                            <div class="rating-buttons">
                                <button class="rating-btn" onclick="submitRating(1)">😞</button>
                                <button class="rating-btn" onclick="submitRating(2)">😐</button>
                                <button class="rating-btn" onclick="submitRating(3)">🙂</button>
                                <button class="rating-btn" onclick="submitRating(4)">😊</button>
                                <button class="rating-btn" onclick="submitRating(5)">🤩</button>
                            </div>
                        </div>
                    </div>

                    <!-- Right Panel - Info -->
                    <div>
                        <!-- Today's Events -->
                        <div class="card" style="margin-bottom: 25px;">
                            <div class="card-title">📅 Today's Events</div>
                            <ul class="events-list" id="events-list">
                                <li class="event-item">
                                    <div class="event-title">Art Gallery Opening</div>
                                    <div class="event-details">📍 Main Lobby • 🕐 6:00 PM</div>
                                </li>
                                <li class="event-item">
                                    <div class="event-title">Live Jazz Music</div>
                                    <div class="event-details">📍 Rooftop Bar • 🕐 8:00 PM</div>
                                </li>
                            </ul>
                        </div>

                        <!-- Hotel Amenities -->
                        <div class="card">
                            <div class="card-title">🏨 Hotel Amenities</div>
                            <div class="amenities-grid">
                                <div class="amenity-item">
                                    <div class="amenity-icon">🏊</div>
                                    <div class="amenity-title">Pool & Spa</div>
                                    <div class="amenity-hours">6 AM - 11 PM</div>
                                </div>
                                <div class="amenity-item">
                                    <div class="amenity-icon">💪</div>
                                    <div class="amenity-title">Fitness Center</div>
                                    <div class="amenity-hours">24/7 Access</div>
                                </div>
                                <div class="amenity-item">
                                    <div class="amenity-icon">🍷</div>
                                    <div class="amenity-title">Fine Dining</div>
                                    <div class="amenity-hours">5 PM - 11 PM</div>
                                </div>
                                <div class="amenity-item">
                                    <div class="amenity-icon">🚗</div>
                                    <div class="amenity-title">Valet Parking</div>
                                    <div class="amenity-hours">24/7 Available</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <script>
                // Update time every minute
                function updateTime() {
                    const now = new Date();
                    const timeString = now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
                    document.getElementById('current-time').textContent = timeString;
                }
                
                // Load weather via Android interface
                function loadWeather() {
                    if (typeof Android !== 'undefined') {
                        Android.loadWeather();
                    } else {
                        document.getElementById('weather-info').textContent = '72°F, Partly Cloudy';
                    }
                }
                
                // Service request
                function requestService() {
                    if (typeof Android !== 'undefined') {
                        Android.requestService();
                    } else {
                        alert('Service request feature will be available when deployed to device.');
                    }
                }
                
                // Room service order
                function orderRoomService() {
                    if (typeof Android !== 'undefined') {
                        Android.orderRoomService();
                    } else {
                        alert('Room service feature will be available when deployed to device.');
                    }
                }
                
                // Call front desk
                function callFrontDesk() {
                    if (typeof Android !== 'undefined') {
                        Android.callFrontDesk();
                    } else {
                        alert('Connecting to Front Desk...\\n\\nFor immediate assistance, please dial 0 from your room phone.');
                    }
                }
                
                // Show hotel info
                function showHotelInfo() {
                    alert('🏨 Grand Hotel Information\\n\\n📞 Front Desk: Dial 0\\n🚨 Emergency: Dial 911\\n📶 WiFi: GrandHotel_Guest\\n🔑 Password: Welcome2024\\n\\n🏊 Pool & Spa: 6 AM - 11 PM\\n💪 Fitness: 24/7\\n🍷 Restaurant: 5 PM - 11 PM\\n🚗 Valet: 24/7');
                }
                
                // Submit rating
                function submitRating(rating) {
                    if (typeof Android !== 'undefined') {
                        Android.submitRating(rating);
                    } else {
                        alert('Thank you for your ' + rating + '-star feedback!');
                    }
                }
                
                // Initialize
                updateTime();
                setInterval(updateTime, 60000);
                loadWeather();
                
                // Prevent context menu and text selection
                document.addEventListener('contextmenu', e => e.preventDefault());
                document.addEventListener('selectstart', e => e.preventDefault());
            </script>
        </body>
        </html>
        """.trimIndent()
        
        webView.loadDataWithBaseURL(null, htmlContent, "text/html", "UTF-8", null)
    }
    
    // Disable back button to prevent leaving kiosk mode
    override fun onBackPressed() {
        // Do nothing - prevent exiting kiosk mode
    }
    
    // Re-enter fullscreen when system UI reappears
    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) {
            window.decorView.systemUiVisibility = (
                View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                or View.SYSTEM_UI_FLAG_FULLSCREEN
                or View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            )
        }
    }
    
    // JavaScript interface for native functionality
    inner class KioskInterface(private val context: Context) {
        
        @JavascriptInterface
        fun loadWeather() {
            // Implement weather loading from your hotel API
            runOnUiThread {
                webView.evaluateJavascript(
                    "document.getElementById('weather-info').textContent = '72°F, Partly Cloudy';",
                    null
                )
            }
        }
        
        @JavascriptInterface
        fun requestService() {
            // Show native service request dialog
            runOnUiThread {
                // Implement native service request UI
                Toast.makeText(context, "Service request submitted!", Toast.LENGTH_SHORT).show()
            }
        }
        
        @JavascriptInterface
        fun orderRoomService() {
            // Show native room service dialog
            runOnUiThread {
                // Implement native room service UI
                Toast.makeText(context, "Room service order placed!", Toast.LENGTH_SHORT).show()
            }
        }
        
        @JavascriptInterface
        fun callFrontDesk() {
            // Initiate call to front desk
            runOnUiThread {
                Toast.makeText(context, "Connecting to Front Desk...", Toast.LENGTH_SHORT).show()
                // Implement actual call functionality
            }
        }
        
        @JavascriptInterface
        fun submitRating(rating: Int) {
            // Submit rating to hotel system
            runOnUiThread {
                Toast.makeText(context, "Thank you for your $rating-star feedback!", Toast.LENGTH_SHORT).show()
                // Implement rating submission to API
            }
        }
    }
}