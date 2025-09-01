import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { getAuth, signOut } from 'firebase/auth';
import { ref as dbRef, get } from 'firebase/database';
import { db } from './firebaseConfig';

const Profile = ({ navigation }) => {
  const auth = getAuth();
  const user = auth.currentUser;

  const [points, setPoints] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchPoints = async () => {
      try {
        const userRef = dbRef(db, `users/${user.uid}`);
        const snapshot = await get(userRef);

        if (snapshot.exists()) {
          const userData = snapshot.val();
          setPoints(userData.points || 0);
        }
      } catch (error) {
        console.error('Error fetching points:', error);
        Alert.alert('Error', 'Failed to fetch reward points.');
      } finally {
        setLoading(false);
      }
    };

    fetchPoints();
  }, [user]);

  const handleLogout = () => {
    signOut(auth)
      .then(() => navigation.replace('Login'))
      .catch((error) => {
        console.error('Logout Error:', error);
        Alert.alert('Logout Failed', 'Something went wrong while logging out.');
      });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>👤 Profile</Text>
      {user && <Text style={styles.info}>📧 {user.email}</Text>}
      {loading ? (
        <ActivityIndicator size="large" color="#28a745" />
      ) : (
        <Text style={styles.info}>🎁 Reward Points: {points}</Text>
      )}

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>🚪 Logout</Text>
      </TouchableOpacity>
    </View>
  );
};

export default Profile;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fefefe',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  info: {
    fontSize: 18,
    marginVertical: 8,
    color: '#333',
  },
  logoutButton: {
    marginTop: 30,
    backgroundColor: '#dc3545',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
  },
  logoutText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
