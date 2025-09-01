import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { db, auth } from './firebaseConfig';
import { ref, get, set, onValue, off } from 'firebase/database';
import { MaterialIcons } from '@expo/vector-icons';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useCart } from './CartContext'; // Add this import

export default function Menu() {
  const [menuData, setMenuData] = useState({});
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [favorites, setFavorites] = useState({});
  const [user, setUser] = useState(null);
  const navigation = useNavigation();
  
  // Get addToCart function from context
  const { addToCart } = useCart();

  useEffect(() => {
    const authUnsubscribe = auth.onAuthStateChanged((currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const favRef = ref(db, `favorites/${currentUser.uid}`);
        onValue(favRef, (snapshot) => {
          setFavorites(snapshot.val() || {});
        });
      }
    });

    loadMenu();

    return () => {
      authUnsubscribe();
      if (user) {
        const favRef = ref(db, `favorites/${user.uid}`);
        off(favRef);
      }
    };
  }, [user]);

  const loadMenu = async () => {
    try {
      const catSnap = await get(ref(db, 'categories'));
      const foodSnap = await get(ref(db, 'foods'));
      if (catSnap.exists() && foodSnap.exists()) {
        const categories = catSnap.val();
        const foods = foodSnap.val();
        const merged = {};
        Object.entries(categories).forEach(([key, value]) => {
          merged[key] = { ...value, foods: Object.values(foods[key] || {}) };
        });
        setMenuData(merged);
      }
    } catch (err) {
      console.error('Error loading menu:', err);
    }
  };

  const toggleFavorite = async (foodId) => {
    if (!user) {
      alert('Please login to save favorites');
      return;
    }

    const favRef = ref(db, `favorites/${user.uid}`);

    if (favorites[foodId]) {
      await set(ref(db, `favorites/${user.uid}/${foodId}`), null);
      const updatedFavorites = { ...favorites };
      delete updatedFavorites[foodId];
      setFavorites(updatedFavorites);
    } else {
      await set(ref(db, `favorites/${user.uid}/${foodId}`), true);
      setFavorites({ ...favorites, [foodId]: true });
    }
  };

  const handleAddToCart = (item, portionType) => {
    const price = portionType === 'Half' ? item.halfprice : item.fullprice;
    
    addToCart({
      ...item,
      quantity: 1,
      portion: portionType,
      price
    });

    Alert.alert('Added to Cart', `${item.name} (${portionType}) added to your cart.`);
  };

  const renderFood = (food, index) => (
    <View key={index} style={styles.foodItem}>
      <View style={styles.foodHeader}>
        <Text style={styles.foodTitle}>{food.name}</Text>
        <View style={styles.priceContainer}>
          <Text style={styles.halfprice}>Rs {food.halfprice}</Text>
          <Text style={styles.fullprice}>Rs {food.fullprice}</Text>
          <TouchableOpacity onPress={() => toggleFavorite(food.id)}>
            <MaterialIcons
              name={favorites[food.id] ? 'favorite' : 'favorite-border'}
              size={24}
              color="#ff4444"
            />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.desc}>{food.description || 'No description available'}</Text>

      <View style={styles.portionButtons}>
        <TouchableOpacity
          style={[styles.portionBtn, { backgroundColor: '#ffa500' }]}
          onPress={() => handleAddToCart(food, 'Half')}
        >
          <Text style={styles.portionText}>Add Half</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.portionBtn, { backgroundColor: '#28a745' }]}
          onPress={() => handleAddToCart(food, 'Full')}
        >
          <Text style={styles.portionText}>Add Full</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView>
        <View style={styles.banner}>
          <Text style={styles.bannerText}>Rs 500 OFF for orders above Rs 5000</Text>
        </View>

        <Text style={styles.brandTitle}>PACKUPETS MENU</Text>

        {Object.entries(menuData).map(([key, cat]) => (
          <View key={key} style={styles.card}>
            <TouchableOpacity
              onPress={() => setExpandedCategory(expandedCategory === key ? null : key)}
              style={styles.header}
            >
              <View style={styles.categoryHeader}>
                <Text style={styles.title}>{cat.name}</Text>
              </View>
            </TouchableOpacity>

            {expandedCategory === key && (
              <View style={styles.foodContainer}>
                {cat.foods.map(renderFood)}
              </View>
            )}
          </View>
        ))}
      </ScrollView>

      <TouchableOpacity
        onPress={() => navigation.navigate('Cart')}
        style={styles.floatingCart}
      >
        <Ionicons name="cart-outline" size={26} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  banner: {
    backgroundColor: '#FFD700',
    padding: 16,
    alignItems: 'center',
    marginBottom: 10,
  },
  bannerText: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#333',
  },
  brandTitle: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    paddingVertical: 16,
    backgroundColor: '#f8f9fa',
  },
  card: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: '#fff',
    elevation: 2,
  },
  header: {
    padding: 16,
  },
  categoryHeader: {
    borderLeftWidth: 4,
    borderLeftColor: '#28a745',
    paddingLeft: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  foodContainer: {
    paddingHorizontal: 16,
  },
  foodItem: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  foodHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  foodTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  halfprice: {
    fontSize: 14,
    fontWeight: '700',
    color: '#28a745',
  },
  fullprice: {
    fontSize: 14,
    fontWeight: '700',
    color: '#28a745',
  },
  desc: {
    fontSize: 13,
    color: '#666',
    marginBottom: 6,
  },
  portionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  portionBtn: {
    flex: 1,
    padding: 8,
    borderRadius: 6,
    marginTop: 6,
    alignItems: 'center',
  },
  portionText: {
    color: '#fff',
    fontWeight: '600',
  },
  floatingCart: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#28a745',
    padding: 16,
    borderRadius: 50,
    elevation: 5,
  },
});
