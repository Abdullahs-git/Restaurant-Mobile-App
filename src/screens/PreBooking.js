import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Linking,
  Platform,
  Modal,
} from 'react-native';
import { db, auth } from './firebaseConfig';
import { ref as dbRef, push, set, get } from 'firebase/database';
import { Calendar } from 'react-native-calendars';
import { Picker } from '@react-native-picker/picker';

export default function PreBooking() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [guests, setGuests] = useState('');
  const [specialRequest, setSpecialRequest] = useState('');
  const [bookedTimes, setBookedTimes] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    const fetchBookedTimes = async () => {
      try {
        const snapshot = await get(dbRef(db, 'reservations'));
        if (snapshot.exists()) {
          const data = snapshot.val();
          const times = Object.values(data).map((r) => ({
            date: r.reservation_date,
            time: r.reservation_time,
          }));
          setBookedTimes(times);
        }
      } catch (err) {
        console.error('Error fetching reservations:', err);
      }
    };

    fetchBookedTimes();
  }, []);

  const handleReservation = async () => {
    if (!name || !phone || !selectedDate || !selectedTime || !guests) {
      Alert.alert('Missing Info', 'Please fill in all required fields.');
      return;
    }

    const isAlreadyBooked = bookedTimes.some(
      (b) => b.date === selectedDate && b.time === selectedTime
    );

    if (isAlreadyBooked) {
      Alert.alert('Unavailable Time', 'This time slot is already booked.');
      return;
    }

    try {
      const user = auth.currentUser;
      if (!user) {
        Alert.alert('Error', 'User not logged in.');
        return;
      }

      const newRef = push(dbRef(db, 'reservations'));
      await set(newRef, {
        customer_name: name,
        phone_number: phone,
        reservation_date: selectedDate,
        reservation_time: selectedTime,
        guests_count: guests,
        special_request: specialRequest || '',
        user_id: user.uid,
        timestamp: Date.now(),
      });

      // WhatsApp message
      const whatsappNumber = '+923121659848';
      const message = `🍽️ *New Reservation* 🍽️

👤 Name: ${name}
📞 Phone: ${phone}
📅 Date: ${selectedDate}
⏰ Time: ${selectedTime}
👥 Guests: ${guests}
📝 Special Request: ${specialRequest || 'None'}
🔐 UID: ${user.uid}`;

      const url = `https://wa.me/${whatsappNumber.replace(
        '+',
        ''
      )}?text=${encodeURIComponent(message)}`;

      const supported = await Linking.canOpenURL(url);
      if (supported) {
        Linking.openURL(url);
      } else {
        Alert.alert('Error', 'WhatsApp not available');
      }

      setModalVisible(true);

      // Optional auto-dismiss modal
      // setTimeout(() => setModalVisible(false), 3000);

      // Clear fields
      setName('');
      setPhone('');
      setSelectedDate('');
      setSelectedTime('');
      setGuests('');
      setSpecialRequest('');
    } catch (err) {
      console.error('Reservation Error:', err);
      Alert.alert('Error', err.message);
    }
  };

  const generateTimeSlots = () => {
    const slots = [];
    for (let h = 18; h <= 25; h++) {
      for (let m of ['00', '30']) {
        const hour = h > 24 ? h - 24 : h;
        const timeStr = `${hour < 10 ? '0' + hour : hour}:${m}`;
        slots.push(timeStr);
      }
    }
    return slots;
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>🍽️ Table Reservation</Text>
      <Text style={styles.subheading}>Book your dining experience with us</Text>

      <Text style={styles.label}>Full Name</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your name"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Phone Number</Text>
      <TextInput
        style={styles.input}
        placeholder="03XX-XXXXXXX"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />

      <Text style={styles.label}>Select Date</Text>
      <Calendar
        minDate={today}
        onDayPress={(day) => {
          if (day.dateString >= today) setSelectedDate(day.dateString);
          else Alert.alert('Invalid Date', 'Choose today or future date.');
        }}
        markedDates={{
          [selectedDate]: {
            selected: true,
            selectedColor: '#6a1b9a',
            selectedTextColor: '#fff',
          },
        }}
        theme={{ todayTextColor: '#6a1b9a', arrowColor: '#6a1b9a' }}
      />

      <Text style={styles.label}>Select Time</Text>
      <View style={styles.pickerWrapper}>
        <Picker
          selectedValue={selectedTime}
          onValueChange={setSelectedTime}
          style={Platform.OS === 'android' ? {} : { height: 180 }}
        >
          <Picker.Item label="-- Select Time --" value="" />
          {generateTimeSlots().map((time) => (
            <Picker.Item key={time} label={time} value={time} />
          ))}
        </Picker>
      </View>

      <Text style={styles.label}>Guests</Text>
      <TextInput
        style={styles.input}
        placeholder="Number of guests"
        value={guests}
        onChangeText={setGuests}
        keyboardType="numeric"
      />

      <Text style={styles.label}>Special Requests</Text>
      <TextInput
        style={[styles.input, { height: 80 }]}
        placeholder="Any preferences?"
        value={specialRequest}
        onChangeText={setSpecialRequest}
        multiline
      />

      <TouchableOpacity style={styles.reserveBtn} onPress={handleReservation}>
        <Text style={styles.reserveText}>Confirm Reservation</Text>
      </TouchableOpacity>

      {/* Success Modal */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>✅ Reservation Confirmed!</Text>
            <Text style={styles.modalMsg}>
              Your table has been successfully booked. Thank you!
            </Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={{ color: '#fff', fontWeight: 'bold' }}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  heading: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#6a1b9a',
    textAlign: 'center',
    marginBottom: 4,
  },
  subheading: {
    textAlign: 'center',
    fontSize: 14,
    color: '#555',
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#fdfdfd',
    padding: 12,
    fontSize: 15,
    marginBottom: 10,
  },
  label: {
    fontWeight: '600',
    fontSize: 16,
    marginTop: 15,
    marginBottom: 5,
    color: '#333',
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    marginBottom: 10,
    overflow: 'hidden',
  },
  reserveBtn: {
    backgroundColor: '#6a1b9a',
    padding: 16,
    borderRadius: 10,
    marginTop: 20,
    alignItems: 'center',
    shadowColor: '#000',
    elevation: 4,
  },
  reserveText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 25,
    width: '80%',
    alignItems: 'center',
    elevation: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6a1b9a',
    marginBottom: 10,
  },
  modalMsg: {
    fontSize: 15,
    textAlign: 'center',
    color: '#555',
    marginBottom: 20,
  },
  closeButton: {
    backgroundColor: '#6a1b9a',
    paddingHorizontal: 30,
    paddingVertical: 10,
    borderRadius: 8,
  },
});
