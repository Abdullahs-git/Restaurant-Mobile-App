import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, ScrollView, ImageBackground } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const services = [
  { id: '1', title: 'Menu', icon: 'menu', screen: 'Menu' },
  { id: '2', title: 'Cart', icon: 'cart', screen: 'Cart' },
  { id: '3', title: 'Order History', icon: 'history', screen: 'OrderHistory' }, 
  { id: '4', title: 'SuggestionBox', icon: 'email', screen: 'SuggestionBox' },
];

const popularItems = [
  { id: '1', title: 'Chicken Biryani', icon: 'rice', screen: 'Menu' },
  { id: '2', title: 'Bar B Q', icon: 'grill', screen: 'Menu' },
  { id: '3', title: 'Tandoori Boti', icon: 'food-drumstick', screen: 'Menu' },
  { id: '4', title: 'Butter Chicken', icon: 'bowl-mix', screen: 'Menu' },
];

const Home = ({ navigation }) => {
  const [search, setSearch] = useState('');

  const renderServiceItem = ({ item }) => (
    <TouchableOpacity style={styles.card} onPress={() => navigation.navigate(item.screen)}>
      <MaterialCommunityIcons name={item.icon} size={30} color="#FFA500" />
      <Text style={styles.serviceText}>{item.title}</Text>
    </TouchableOpacity>
  );

  const renderPopularItem = ({ item }) => (
    <TouchableOpacity style={styles.popularCard} onPress={() => navigation.navigate(item.screen)}>
      <MaterialCommunityIcons name={item.icon} size={30} color="#FF4500" />
      <Text style={styles.popularText}>{item.title}</Text>
    </TouchableOpacity>
  );

  return (
    <ImageBackground 
      source={{ uri: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTeqEs0wZyq1CIFprSBDSIeRB2EdztMx7IocQ&s' }} 
      style={styles.backgroundImage}>
      <ScrollView style={styles.container}>
        <View style={styles.navbar}>
          <View style={styles.navbarTextContainer}>
            <Text style={styles.navbarTitle}>Welcome to Shahzad Tikka Shop!</Text>
            <Text style={styles.navbarSubtitle}>Enjoy authentic Pakistani cuisine</Text>
          </View>
          <TextInput
            style={styles.navbarSearch}
            placeholder="Search..."
            value={search}
            onChangeText={setSearch}
          />
        </View>
        <View style={styles.content}>
          <Text style={styles.mainText}>Explore Our Services Now!</Text>
        </View>
        <Text style={styles.sectionTitle}>Services</Text>
        <FlatList
          data={services.filter(service => service.title.toLowerCase().includes(search.toLowerCase()))}
          renderItem={renderServiceItem}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.grid}
          scrollEnabled={false}
        />
        <Text style={styles.sectionTitle}>Popular Items</Text>
        <View style={styles.popularItemsContainer}>
          <FlatList
            data={popularItems}
            renderItem={renderPopularItem}
            keyExtractor={(item) => item.id}
            horizontal
            contentContainerStyle={styles.popularGrid}
            showsHorizontalScrollIndicator={true}
          />
        </View>
      </ScrollView> 
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    resizeMode: 'cover',
  },
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  navbar: {
    backgroundColor: '#FFA500',
    paddingVertical: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 5,
  },
  navbarTextContainer: {
    alignItems: 'center',
    flex: 1,
  },
  navbarTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#000',
  },
  navbarSubtitle: {
    fontSize: 14,
    color: '#000',
  },
  navbarSearch: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 8,
    fontSize: 16,
    width: 100,
    elevation: 2,
  },
  content: {
    alignItems: 'center',
    marginTop: 20,
  },
  mainText: {
    fontSize: 18,
    color: 'white',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginLeft: 15,
    marginTop: 20,
    textAlign: 'center',
  },
  grid: {
    padding: 10,
  },
  card: {
    flex: 1,
    margin: 5,
    backgroundColor: '#FFF',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    elevation: 3,
    width: 120,
  },
  serviceText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'black',
    textAlign: 'center',
    marginTop: 5,
  },
  popularItemsContainer: {
    alignItems: 'center',
  },
  popularGrid: {
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  popularCard: {
    backgroundColor: '#FFF',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 6,
    elevation: 3,
    width: 80,
  },
  popularText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'black',
    textAlign: 'center',
    marginTop: 4,
  },
});

export default Home; 