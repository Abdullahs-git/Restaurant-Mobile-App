# 🍴 Restaurant Mobile App

A full-featured React Native mobile app integrated with Firebase that allows users to browse menus, place orders, track order history, earn loyalty points, and receive smart food suggestions. The app ensures real-time updates, secure authentication, and a smooth user experience.

## ✨ Features

- 📋 **Dynamic Menu** – Browse updated menus with images, prices, and categories
- 🛒 **Order Management** – Place new orders, track status in real time
- 🔄 **Order History** – View all past orders for easy re-ordering
- 🤖 **Personalized Suggestions** – Get smart recommendations based on order history
- 🎁 **Loyalty & Points System** – Earn points on every order, redeem for discounts
- 🔔 **Push Notifications** – Receive order status updates and offers (via FCM)
- 🔐 **User Authentication** – Secure login/signup with Firebase Auth
- ☁️ **Firebase Backend** – Real-time Database for orders & user data

## 🚀 Setup & Installation

1. Clone the repository
   ```bash
   git clone https://github.com/Abdullahs-git/Restaurant-Mobile-App.git
   cd Restaurant-Mobile-App
   ```
2. Install dependencies
   npm install

3. Configure Firebase
   Create a Firebase project at Firebase Console
   Enable Authentication, Cloud Firestore, and Cloud Messaging
   Add your Firebase config in firebaseConfig.js

4. Run the app locally
   npx expo start
   Scan the QR code with Expo Go app (Android/iOS)

5. Enable Notifications
   Configure Firebase Cloud Messaging (FCM)
   Add push notification permissions in app.json

6. Build for Production
   npx expo build:android
   npx expo build:ios

## 📜 License

Licensed under the MIT License – free to use, modify, and distribute with attribution.
