import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { db, ref as dbRef, push, set } from './firebaseConfig'; // Firebase aliasing for safety

const SuggestionBox = ({ navigation }) => {
  const [message, setMessage] = useState('');

  const handleSend = async () => {
    if (!message.trim()) {
      Alert.alert('Error', 'Please enter a message before sending.');
      return;
    }

    try {
      const suggestionsRef = dbRef(db, 'suggestions');
      const newSuggestionRef = push(suggestionsRef);
      await set(newSuggestionRef, {
        message,
        timestamp: new Date().toISOString(),
      });

      Alert.alert('Thank You!', 'Your suggestion has been sent.');
      setMessage('');
    } catch (error) {
      console.error('Error sending suggestion:', error);
      Alert.alert('Error', 'There was an error saving your suggestion.');
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.navbar}>
        <Text style={styles.navbarTitle}>Hey, What's up?</Text>
        <Text style={styles.navbarSubtitle}>We value your feedback</Text>
      </View>

      {/* Body */}
      <View style={styles.content}>
        <Text style={styles.headerText}>We'd Love to Hear From You!</Text>
        <Text style={styles.bodyText}>
          Your suggestions and feedback are important to us. Please share your thoughts to help us improve our services.
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Type your message here..."
          value={message}
          onChangeText={setMessage}
          multiline
        />

        <TouchableOpacity style={styles.button} onPress={handleSend}>
          <Text style={styles.buttonText}>Send</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.backButton]}
          onPress={() => navigation.navigate('Home')}
        >
          <Text style={styles.buttonText}>Back to Home</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default SuggestionBox;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  navbar: {
    backgroundColor: '#FFA500',
    paddingVertical: 25,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },
  navbarTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#000',
  },
  navbarSubtitle: {
    fontSize: 16,
    color: '#000',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 25,
    paddingHorizontal: 20,
  },
  headerText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 10,
  },
  bodyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  input: {
    width: '100%',
    height: 100,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
    backgroundColor: '#FFF',
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#FFA500',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    marginBottom: 10,
  },
  backButton: {
    backgroundColor: '#FF6347',
  },
  buttonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
