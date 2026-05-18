import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { View, Text, StyleSheet, Platform, ActivityIndicator } from 'react-native';

// Screens
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import PropertyDetailScreen from '../screens/PropertyDetailScreen';
import ReservationScreen from '../screens/ReservationScreen';
import PaymentScreen from '../screens/PaymentScreen';
import ChatbotScreen from '../screens/ChatbotScreen';
import ProfileScreen from '../screens/ProfileScreen';
import AddPropertyScreen from '../screens/owner/AddPropertyScreen';
import OwnerDashboardScreen from '../screens/owner/OwnerDashboardScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const COLORS = {
  primary: '#4F46E5',
  primaryLight: '#EEF2FF',
  accent: '#7C3AED',
  bg: '#f1f5f9',
  card: '#ffffff',
  text: '#1e293b',
  muted: '#94a3b8',
};

const TAB_ICONS = {
  'Accueil':   { active: 'home-variant',        inactive: 'home-variant-outline' },
  'Chat IA':   { active: 'robot',               inactive: 'robot-outline' },
  'Publier':   { active: 'plus-circle',          inactive: 'plus-circle-outline' },
  'Mes Biens': { active: 'office-building',      inactive: 'office-building-outline' },
  'Profil':    { active: 'account-circle',       inactive: 'account-circle-outline' },
};

function CustomTabIcon({ routeName, focused, color }) {
  const icons = TAB_ICONS[routeName] || { active: 'circle', inactive: 'circle-outline' };
  return (
    <View style={[styles.iconWrapper, focused && styles.iconWrapperActive]}>
      <MaterialCommunityIcons
        name={focused ? icons.active : icons.inactive}
        size={26}
        color={color}
      />
    </View>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

function HomeStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.card },
        headerTintColor: COLORS.text,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="HomeMain" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="PropertyDetail" component={PropertyDetailScreen} options={{ title: 'Détail du bien' }} />
      <Stack.Screen name="Reservation" component={ReservationScreen} options={{ title: 'Réservation' }} />
      <Stack.Screen name="Payment" component={PaymentScreen} options={{ title: 'Paiement' }} />
    </Stack.Navigator>
  );
}

function MainTabs() {
  const { user } = useAuth();
  const isOwner = user?.role === 'PROPRIETAIRE';

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color }) => (
          <CustomTabIcon routeName={route.name} focused={focused} color={color} />
        ),
        tabBarLabel: ({ focused, color }) => (
          <Text style={[styles.tabLabel, { color }]}>{route.name}</Text>
        ),
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarStyle: {
          backgroundColor: COLORS.card,
          borderTopColor: 'transparent',
          borderTopWidth: 0,
          height: Platform.OS === 'ios' ? 90 : 80,
          paddingBottom: Platform.OS === 'ios' ? 20 : 10,
          paddingTop: 10,
          paddingHorizontal: 8,
          elevation: 20,
          shadowColor: '#4F46E5',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.10,
          shadowRadius: 12,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
        },
        tabBarItemStyle: {
          paddingVertical: 4,
          borderRadius: 12,
          marginHorizontal: 2,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Accueil" component={HomeStack} />
      <Tab.Screen name="Chat IA" component={ChatbotScreen} />
      {isOwner && (
        <>
          <Tab.Screen name="Publier" component={AddPropertyScreen} />
          <Tab.Screen name="Mes Biens" component={OwnerDashboardScreen} />
        </>
      )}
      <Tab.Screen name="Profil" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  iconWrapper: {
    width: 46,
    height: 34,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrapperActive: {
    backgroundColor: COLORS.primaryLight,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.3,
    marginTop: 2,
  },
});

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.bg }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? <MainTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}
