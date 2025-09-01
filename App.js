import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createStackNavigator } from '@react-navigation/stack';

import Login from './src/screens/Login';
import Register from './src/screens/Register';
import ForgetPassword from './src/screens/ForgetPassword';
import Home from './src/screens/Home';
import Menu from './src/screens/Menu';
import Cart from './src/screens/Cart';
import SuggestionBox from './src/screens/SuggestionBox';
import FavoritesScreen from './src/screens/FavoritesScreen';
import OrderHistory from './src/screens/OrderHistory';
import Profile from './src/screens/Profile';
import PreBooking from './src/screens/PreBooking';
import { CartProvider } from './src/screens/CartContext'; 

const Stack = createStackNavigator();
const Drawer = createDrawerNavigator();

function DrawerScreens() {
  return (
    <Drawer.Navigator initialRouteName="Home">
      <Drawer.Screen name="Profile" component={Profile} />
      <Drawer.Screen name="Home" component={Home} />
      <Drawer.Screen name="Menu" component={Menu} />
      <Drawer.Screen name="Cart" component={Cart} />
      <Drawer.Screen name="Favorites" component={FavoritesScreen} />
      <Drawer.Screen name="OrderHistory" component={OrderHistory} />
      <Drawer.Screen name="SuggestionBox" component={SuggestionBox} />
      <Drawer.Screen name="PreBooking" component={PreBooking} />
    </Drawer.Navigator>
  );
}

export default function App() {
  return (
    // Wrap entire app with CartProvider
    <CartProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="Register" component={Register} />
          <Stack.Screen name="ForgetPassword" component={ForgetPassword} />
          <Stack.Screen name="Main" component={DrawerScreens} />
          
        </Stack.Navigator>
      </NavigationContainer>
    </CartProvider>
  );
}