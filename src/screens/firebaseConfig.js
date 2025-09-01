// Import Firebase modules
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { getDatabase, ref, push, set, get, query, orderByChild, equalTo, update, remove } from 'firebase/database';

// Your web app's Firebase configuration
const firebaseConfig = {
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
const auth = getAuth(app); // For authentication
const db = getDatabase(app); // For Realtime Database

// Export Firebase instances and functions for use in other files
export {
  auth,
  db,
  ref, // Reference to a database location
  push, // Push data to a list
  set, // Write or replace data at a reference
  get, // Read data once
  query, // Create a query
  orderByChild, // Order data by a child key
  equalTo, // Filter data by value
  update, // Update specific fields
  remove, // Remove data
  createUserWithEmailAndPassword, // Create a new user with email and password
  signInWithEmailAndPassword, // Sign in an existing user with email and password
};