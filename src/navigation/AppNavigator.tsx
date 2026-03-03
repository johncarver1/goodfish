import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { NavigatorScreenParams } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { WelcomeScreen } from '../screens/WelcomeScreen/WelcomeScreen';
import { LoginScreen } from '@screens/Auth/LoginScreen';
import { RegisterScreen } from '@screens/Auth/RegisterScreen';
import { LocationSelectionScreen } from '../screens/LocationSelectionScreen';
import { HomeScreen } from '../screens/HomeScreen/HomeScreen';
import { MenuScreen } from '../screens/MenuScreen/MenuScreen';
import { CheckoutScreen } from '../screens/CheckoutScreen/CheckoutScreen';
import { CartScreen } from '../screens/CartScreen/CartScreen';
import { OrderConfirmationScreen } from '../screens/OrderConfirmationScreen/OrderConfirmationScreen';
import { ProfileScreen } from '../screens/ProfileScreen/ProfileScreen';
import { InfoScreen } from '../screens/InfoScreen/InfoScreen';
import { FavoritesScreen } from '../screens/FavoritesScreen/FavoritesScreen';
import { Order } from '../types';

import { BRAND_COLOR } from '../theme/colors';
import { FONT_FAMILY } from '../theme/fonts';

// --- Home stack (Главная)
export type HomeStackParamList = {
  LocationSelection: undefined;
  Home: undefined;
  Favorites: undefined;
  Menu: { categoryId?: string };
  Cart: undefined;
  Checkout: undefined;
  OrderConfirmation: { order: Order };
};

const HomeStack = createNativeStackNavigator<HomeStackParamList>();

function HomeTabStack() {
  return (
    <HomeStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
      initialRouteName="Home"
    >
      <HomeStack.Screen name="LocationSelection" component={LocationSelectionScreen} />
      <HomeStack.Screen name="Home" component={HomeScreen} />
      <HomeStack.Screen name="Favorites" component={FavoritesScreen} />
      <HomeStack.Screen name="Menu" component={MenuScreen} />
      <HomeStack.Screen name="Cart" component={CartScreen} />
      <HomeStack.Screen name="Checkout" component={CheckoutScreen} />
      <HomeStack.Screen name="OrderConfirmation" component={OrderConfirmationScreen} />
    </HomeStack.Navigator>
  );
}

// --- Info stack (Инфо)
export type InfoStackParamList = {
  Info: undefined;
};

const InfoStack = createNativeStackNavigator<InfoStackParamList>();

function InfoTabStack() {
  return (
    <InfoStack.Navigator screenOptions={{ headerShown: false }}>
      <InfoStack.Screen name="Info" component={InfoScreen} />
    </InfoStack.Navigator>
  );
}

// --- Profile stack (Профиль)
export type ProfileStackParamList = {
  Profile: undefined;
};

const ProfileStack = createNativeStackNavigator<ProfileStackParamList>();

function ProfileTabStack() {
  return (
    <ProfileStack.Navigator screenOptions={{ headerShown: false }}>
      <ProfileStack.Screen name="Profile" component={ProfileScreen} />
    </ProfileStack.Navigator>
  );
}

// --- Main tab param list
export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  InfoTab: NavigatorScreenParams<InfoStackParamList>;
  ProfileTab: NavigatorScreenParams<ProfileStackParamList>;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = 56 + (Platform.OS === 'ios' ? 0 : 8);
  const bottomInset = Math.max(insets.bottom, 8);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: BRAND_COLOR,
        tabBarInactiveTintColor: '#9E9E9E',
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarStyle: [
          styles.tabBar,
          {
            height: tabBarHeight + bottomInset,
            paddingBottom: bottomInset,
            paddingTop: 10,
          },
        ],
        tabBarItemStyle: styles.tabBarItem,
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeTabStack}
        options={{
          title: 'Главная',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="InfoTab"
        component={InfoTabStack}
        options={{
          title: 'Инфо',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'information-circle' : 'information-circle-outline'} size={24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileTabStack}
        options={{
          title: 'Профиль',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'person' : 'person-outline'} size={24} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

// --- Root stack
export type RootStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList>;
};

const RootStack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <RootStack.Navigator
        initialRouteName="Welcome"
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#FFFFFF' },
        }}
      >
        <RootStack.Screen name="Welcome" component={WelcomeScreen} />
        <RootStack.Screen name="Login" component={LoginScreen} />
        <RootStack.Screen name="Register" component={RegisterScreen} />
        <RootStack.Screen name="MainTabs" component={MainTabs} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },
  tabBarLabel: {
    fontFamily: FONT_FAMILY,
    fontSize: 12,
  },
  tabBarItem: {
    minHeight: 48,
  },
});
