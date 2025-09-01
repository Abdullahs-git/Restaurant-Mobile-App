import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  TextInput, Alert, Modal, Animated, Easing
} from 'react-native';
import { ref, get, update, push, set } from 'firebase/database';
import { db, auth } from './firebaseConfig';
import { MaterialIcons } from '@expo/vector-icons';
import { useCart } from './CartContext';

export default function Cart({ navigation }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [method, setMethod] = useState('Takeaway');
  const [userPoints, setUserPoints] = useState(0);
  const [pointsToUse, setPointsToUse] = useState('0');
  const [showModal, setShowModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastOrderDetails, setLastOrderDetails] = useState({ 
    finalTotal: 0, 
    method: '',
    discountApplied: 0
  });
  const scaleAnim = useState(new Animated.Value(0))[0];
  const fadeAnim = useState(new Animated.Value(0))[0];
  const rotateAnim = useState(new Animated.Value(0))[0];

  // Get cart state from context
  const { cartItems, updateCart } = useCart();

  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  
  // Calculate discount (Rs 500 OFF for orders above Rs 5000)
  const discountApplied = total >= 5000 ? 500 : 0;
  const totalAfterDiscount = total - discountApplied;
  
  // Calculate maximum allowed points (minimum of user points and order total after discount)
  const maxPointsAllowed = Math.min(userPoints, totalAfterDiscount);
  
  // Only allow points redemption if total >= 1000
  const allowPointsRedemption = totalAfterDiscount >= 1000;
  
  // Clamp points to use between 0 and max allowed points
  const numericPointsToUse = Math.min(
    Math.max(Number(pointsToUse || 0), 0), 
    maxPointsAllowed
  );
  
  const finalTotal = totalAfterDiscount - numericPointsToUse;

  useEffect(() => {
    const fetchUserPoints = async () => {
      const user = auth.currentUser;
      if (!user) return;

      const userRef = ref(db, `users/${user.uid}`);
      const snapshot = await get(userRef);
      if (snapshot.exists()) {
        const data = snapshot.val();
        setUserPoints(data.points || 0);
      }
    };

    fetchUserPoints();
  }, [cartItems]);

  // Reset points if redemption not allowed or cart changes
  useEffect(() => {
    if (!allowPointsRedemption) {
      setPointsToUse('0');
    }
  }, [allowPointsRedemption, cartItems]);

  // Create spin animation interpolator
  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });

  const increaseQuantity = (index) => {
    const updatedItems = [...cartItems];
    updatedItems[index].quantity += 1;
    updateCart(updatedItems);
  };

  const decreaseQuantity = (index) => {
    const updatedItems = [...cartItems];
    if (updatedItems[index].quantity > 1) {
      updatedItems[index].quantity -= 1;
    } else {
      updatedItems.splice(index, 1);
    }
    updateCart(updatedItems);
  };

  const handleCheckout = async () => {
    if (!name || !phone || !address) {
      Alert.alert("Error", "Please provide name, phone number and address.");
      return;
    }

    if (cartItems.length === 0) {
      Alert.alert("Error", "Your cart is empty");
      return;
    }

    try {
      setIsProcessing(true);
      const user = auth.currentUser;
      if (!user) {
        Alert.alert("Error", "User not authenticated.");
        setIsProcessing(false);
        return;
      }

      // Save order details before clearing cart
      setLastOrderDetails({
        finalTotal,
        method,
        discountApplied
      });

      const timestamp = Date.now();
      const earnedPoints = Math.floor(finalTotal / 100);

      // Create a single order document
      const orderRef = push(ref(db, 'orders'));
      
      // Collect all items in the order
      const orderItems = cartItems.map(item => {
        const itemTotal = item.price * item.quantity;
        const proportion = itemTotal / total;
        const discountShare = Math.round(proportion * (discountApplied + numericPointsToUse));
        
        return {
          name: item.name,
          portion: item.portion,
          quantity: item.quantity,
          price: item.price,
          itemTotal,
          discountShare
        };
      });

      // Create a single order document
      await set(orderRef, {
        customer_name: name,
        phone_number: phone,
        address,
        items: orderItems,
        total,
        discountApplied,
        points_used: numericPointsToUse,
        finalTotal,
        timestamp,
        method,
        user_id: user.uid,
        earnedPoints,
        status: 'pending'
      });

      // Update user points
      const userRef = ref(db, `users/${user.uid}`);
      const snapshot = await get(userRef);
      const currentPoints = snapshot.exists() && snapshot.val().points ? snapshot.val().points : 0;
      const newPoints = currentPoints - numericPointsToUse + earnedPoints;

      await update(userRef, { points: newPoints });

      // Clear cart using context
      updateCart([]);
      setPointsToUse('0');

      // Show success modal
      setShowModal(true);
      
      // Start animations
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          friction: 6,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.loop(
          Animated.timing(rotateAnim, {
            toValue: 1,
            duration: 2000,
            easing: Easing.linear,
            useNativeDriver: true,
          })
        ).start()
      ]).start();
    } catch (err) {
      console.error('Checkout error:', err);
      Alert.alert("Error", "Failed to place order. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePointsChange = (text) => {
    // Only allow numeric input
    const cleaned = text.replace(/[^0-9]/g, '');
    
    // Convert to number and clamp between 0 and max allowed points
    const pointsValue = Math.min(
      Math.max(Number(cleaned || 0), 0), 
      maxPointsAllowed
    );
    
    setPointsToUse(pointsValue.toString());
  };

  const renderItem = ({ item, index }) => (
    <View style={styles.item}>
      <Text style={styles.itemText}>{item.name} ({item.portion})</Text>
      <View style={styles.quantityContainer}>
        <TouchableOpacity onPress={() => decreaseQuantity(index)} style={styles.qtyBtn}>
          <Text style={styles.qtyText}>-</Text>
        </TouchableOpacity>
        <Text style={styles.qtyValue}>{item.quantity}</Text>
        <TouchableOpacity onPress={() => increaseQuantity(index)} style={styles.qtyBtn}>
          <Text style={styles.qtyText}>+</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.itemText}>Rs {item.price * item.quantity}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {cartItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialIcons name="remove-shopping-cart" size={80} color="#ccc" />
          <Text style={styles.emptyText}>Your cart is empty</Text>
          <TouchableOpacity 
            style={styles.shopButton}
            onPress={() => navigation.navigate('Menu')}
          >
            <Text style={styles.shopButtonText}>Browse Menu</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <Text style={styles.heading}>Cart Items</Text>
          <FlatList
            data={cartItems}
            keyExtractor={(item, index) => item.id + index}
            renderItem={renderItem}
            ListFooterComponent={
              <>
                <Text style={styles.total}>Total: Rs {total}</Text>
                
                {/* Rs 500 OFF discount */}
                {discountApplied > 0 && (
                  <View style={styles.discountContainer}>
                    <Text style={styles.discountText}>Discount Applied:</Text>
                    <Text style={styles.discountAmount}>- Rs {discountApplied}</Text>
                  </View>
                )}
                
                <Text style={styles.totalAfterDiscount}>
                  Total After Discount: Rs {totalAfterDiscount}
                </Text>

                <Text style={styles.label}>
                  You have {userPoints} points. 
                  {allowPointsRedemption 
                    ? " Enter points to redeem:" 
                    : " Minimum ₹1000 required for points redemption"}
                </Text>
                
                {allowPointsRedemption && (
                  <TextInput
                    placeholder="Points to use"
                    style={styles.input}
                    value={pointsToUse}
                    onChangeText={handlePointsChange}
                    keyboardType="numeric"
                    editable={allowPointsRedemption}
                  />
                )}
                
                <Text style={styles.pointsNote}>
                  Maximum redeemable: {maxPointsAllowed} points
                </Text>

                <Text style={styles.finalTotal}>Final Total: Rs {finalTotal}</Text>

                <TextInput
                  placeholder="Customer Name"
                  style={styles.input}
                  value={name}
                  onChangeText={setName}
                />
                <TextInput
                  placeholder="Phone Number"
                  style={styles.input}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                />
                <TextInput
                  placeholder="Delivery Address"
                  style={styles.input}
                  value={address}
                  onChangeText={setAddress}
                  multiline
                />

                <View style={styles.methodContainer}>
                  <TouchableOpacity
                    onPress={() => setMethod('Takeaway')}
                    style={[styles.methodBtn, method === 'Takeaway' && styles.active]}
                  >
                    <Text style={[styles.methodText, method === 'Takeaway' && styles.activeText]}>Takeaway</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setMethod('Cash on Delivery')}
                    style={[styles.methodBtn, method === 'Cash on Delivery' && styles.active]}
                  >
                    <Text style={[styles.methodText, method === 'Cash on Delivery' && styles.activeText]}>Cash on Delivery</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity 
                  onPress={handleCheckout} 
                  style={styles.checkoutBtn}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <Animated.Text style={{ 
                      color: '#fff', 
                      fontWeight: '600',
                      transform: [{ rotate: spin }] 
                    }}>
                      Processing...
                    </Animated.Text>
                  ) : (
                    <Text style={{ color: '#fff', fontWeight: '600' }}>Place Order</Text>
                  )}
                </TouchableOpacity>
              </>
            }
          />
        </>
      )}

      {/* Success Modal */}
<Modal visible={showModal} transparent animationType="fade">
  <Animated.View style={[styles.modalOverlay, { opacity: fadeAnim }]}>
    <Animated.View style={[styles.modalContainer, { transform: [{ scale: scaleAnim }] }]}>
      <View style={styles.checkmarkContainer}>
        <View style={styles.circle}>
          <MaterialIcons 
            name="check" 
            size={60} 
            color="#fff" 
          />
        </View>
      </View>

      <Text style={styles.modalText}>Order Placed Successfully!</Text>
      <Text style={styles.modalSubtext}>Your order has been confirmed</Text>
      
      <View style={styles.summaryContainer}>
        <Text style={styles.summaryText}>
          Final Amount: <Text style={styles.summaryValue}>Rs {lastOrderDetails.finalTotal}</Text>
        </Text>
        <Text style={styles.summaryText}>
          Payment: <Text style={styles.summaryValue}>{lastOrderDetails.method}</Text>
        </Text>
        {lastOrderDetails.discountApplied > 0 && (
          <Text style={styles.summaryText}>
            Discount Applied: <Text style={styles.summaryValue}>Rs {lastOrderDetails.discountApplied} OFF</Text>
          </Text>
        )}
      </View>
      
      <TouchableOpacity
        style={styles.modalButton}
        onPress={() => {
          setShowModal(false);
          navigation.navigate('Home');
        }}
      >
        <Text style={styles.modalButtonText}>Continue Shopping</Text>
      </TouchableOpacity>
    </Animated.View>
  </Animated.View>
</Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 22,
    fontWeight: '600',
    color: '#888',
    marginVertical: 20,
    textAlign: 'center',
  },
  shopButton: {
    backgroundColor: '#28a745',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
    marginTop: 20,
  },
  shopButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  heading: { 
    fontSize: 24, 
    fontWeight: '700', 
    marginBottom: 20,
    color: '#333',
    textAlign: 'center',
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    elevation: 1,
  },
  itemText: { 
    fontSize: 16, 
    flex: 1,
    fontWeight: '500',
  },
  total: { 
    fontSize: 20, 
    fontWeight: 'bold', 
    marginVertical: 10,
    color: '#333',
    textAlign: 'right',
  },
  discountContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: -5,
    marginBottom: 10,
  },
  discountText: {
    fontSize: 16,
    color: '#28a745',
    marginRight: 5,
  },
  discountAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#28a745',
  },
  totalAfterDiscount: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
    textAlign: 'right',
  },
  finalTotal: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 20,
    color: '#333',
    textAlign: 'right',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 10,
  },
  input: {
    borderWidth: 1, 
    borderColor: '#ddd', 
    borderRadius: 10, 
    padding: 15, 
    marginVertical: 8,
    backgroundColor: '#fff',
    fontSize: 16,
  },
  label: { 
    fontSize: 16, 
    fontWeight: '500', 
    marginTop: 10,
    color: '#555',
  },
  pointsNote: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
    textAlign: 'right',
    fontStyle: 'italic',
  },
  methodContainer: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginVertical: 15,
  },
  methodBtn: { 
    flex: 1,
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#28a745',
    alignItems: 'center',
    marginHorizontal: 5,
  },
  active: { 
    backgroundColor: '#28a745',
  },
  methodText: { 
    color: '#28a745', 
    fontWeight: '600',
    fontSize: 16,
  },
  activeText: {
    color: '#fff',
  },
  checkoutBtn: {
    backgroundColor: '#28a745',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 10,
  },
  qtyBtn: {
    borderWidth: 1,
    borderColor: '#28a745',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    backgroundColor: '#e8f5e9',
  },
  qtyText: { 
    fontSize: 20, 
    fontWeight: '600', 
    color: '#28a745' 
  },
  qtyValue: { 
    marginHorizontal: 12, 
    fontSize: 18, 
    fontWeight: '600',
    minWidth: 25,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: '#fff',
    padding: 30,
    borderRadius: 20,
    alignItems: 'center',
    width: '100%',
    maxWidth: 400,
  },
  checkmarkContainer: {
    marginBottom: 20,
  },
  circle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#28a745',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  modalText: { 
    fontSize: 24, 
    fontWeight: '700', 
    color: '#28a745', 
    marginVertical: 15,
    textAlign: 'center',
  },
  modalSubtext: {
    fontSize: 16,
    color: '#555',
    marginBottom: 20,
    textAlign: 'center',
  },
  summaryContainer: {
    width: '100%',
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 10,
    marginVertical: 10,
  },
  summaryText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
  },
  summaryValue: {
    fontWeight: '600',
    color: '#28a745',
  },
  modalButton: { 
    backgroundColor: '#28a745', 
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 10,
    marginTop: 20,
    width: '100%',
    alignItems: 'center',
  },
  modalButtonText: { 
    color: '#fff', 
    fontWeight: '600', 
    fontSize: 18 
  },
});