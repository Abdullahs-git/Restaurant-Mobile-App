import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  ScrollView
} from 'react-native';
import {
  ref,
  get,
  set,
  onValue,
  off
} from 'firebase/database';
import { onAuthStateChanged } from 'firebase/auth';
import { db, auth } from './firebaseConfig';
import { MaterialIcons } from '@expo/vector-icons';


export default function FavoritesScreen() {
  const [favorites, setFavorites] = useState({});
  const [menuData, setMenuData] = useState({});
  const [user, setUser] = useState(null);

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

    loadMenu();

    return () => {
      authUnsubscribe();
      if (user) {
        const favRef = ref(db, `favorites/${user.uid}`);
        off(favRef);
      }
    };
  }, [user]);

  const getFavoriteItems = () => {
    const favoriteItems = [];
    Object.entries(menuData).forEach(([catKey, category]) => {
      category.foods.forEach(food => {
        if (favorites[food.id]) {
          favoriteItems.push({ ...food, category: category.name });
        }
      });
    });
    return favoriteItems;
  };

  const removeFavorite = async (foodId) => {
    if (!user) {
      alert('Please login to remove favorites');
      return;
    }

    const newFavorites = { ...favorites };
    delete newFavorites[foodId];
    setFavorites(newFavorites);

    const favRef = ref(db, `favorites/${user.uid}/${foodId}`);
    await set(favRef, null);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.headerTitle}>Favorite Items</Text>

      {getFavoriteItems().length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialIcons name="favorite-border" size={40} color="#ccc" />
          <Text style={styles.emptyText}>No favorite items yet</Text>
        </View>
      ) : (
        getFavoriteItems().map((food, index) => (
          <View key={index} style={styles.card}>
            <View style={styles.foodItem}>
              <View style={styles.foodHeader}>
                <Text style={styles.foodTitle}>{food.name}</Text>
                <Text style={styles.price}>Rs {food.fullprice?.toLocaleString() || food.price?.toLocaleString()}</Text>
              </View>
              <Text style={styles.categoryText}>{food.category}</Text>
              <Text style={styles.desc}>{food.description || 'No description available'}</Text>

              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => removeFavorite(food.id)}
              >
                <MaterialIcons name="delete" size={20} color="#ff4444" />
                <Text style={styles.deleteText}>Remove</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    padding: 16,
    color: '#333',
  },
  card: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 8,
    backgroundColor: '#fff',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    padding: 16,
  },
  foodItem: {
    paddingVertical: 8,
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
  price: {
    fontSize: 14,
    fontWeight: '700',
    color: '#28a745',
  },
  categoryText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  desc: {
    fontSize: 13,
    color: '#666',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  deleteText: {
    fontSize: 14,
    color: '#ff4444',
    marginLeft: 8,
  },
});
