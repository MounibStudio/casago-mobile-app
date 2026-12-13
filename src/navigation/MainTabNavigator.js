import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from '../screens/home/HomeScreen';
import SearchRouteScreen from '../screens/search/SearchRouteScreen';
import LinesStopsScreen from '../screens/lines/LinesStopsScreen';
import FavoritesScreen from '../screens/favorites/FavoritesScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import RouteDetailsScreen from '../screens/details/RouteDetailsScreen';
import { colors } from '../theme';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const STACK_SCREEN_OPTIONS = {
  headerStyle: { backgroundColor: colors.primary },
  headerTintColor: colors.surface,
  headerTitleStyle: { fontWeight: '600' },
};

const TAB_ICONS = {
  AccueilTab: ['home', 'home-outline'],
  ItineraireTab: ['navigate', 'navigate-outline'],
  LignesTab: ['bus', 'bus-outline'],
  FavorisTab: ['star', 'star-outline'],
  ProfilTab: ['person', 'person-outline'],
};

/**
 * Fabrique une pile Stack pour un onglet avec son écran principal et RouteDetailsScreen.
 */
function createTabStack(screenName, MainComponent, title) {
  return function TabStack() {
    return (
      <Stack.Navigator screenOptions={STACK_SCREEN_OPTIONS}>
        <Stack.Screen name={screenName} component={MainComponent} options={{ title }} />
        <Stack.Screen
          name="RouteDetails"
          component={RouteDetailsScreen}
          options={{ title: 'Détails du trajet' }}
        />
      </Stack.Navigator>
    );
  };
}

const HomeStack = createTabStack('Home', HomeScreen, 'CasaGo');
const SearchStack = createTabStack('SearchRoute', SearchRouteScreen, 'Itinéraire');
const LinesStack = createTabStack('LinesStops', LinesStopsScreen, 'Lignes & Arrêts');
const FavoritesStack = createTabStack('Favorites', FavoritesScreen, 'Favoris');

export default function MainTabNavigator({ onDemoLogout }) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarIcon: ({ focused, color, size }) => {
          const [activeIcon, inactiveIcon] = TAB_ICONS[route.name] || ['ellipse', 'ellipse-outline'];
          return <Ionicons name={focused ? activeIcon : inactiveIcon} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="AccueilTab" component={HomeStack} options={{ title: 'Accueil' }} />
      <Tab.Screen name="ItineraireTab" component={SearchStack} options={{ title: 'Itinéraire' }} />
      <Tab.Screen name="LignesTab" component={LinesStack} options={{ title: 'Lignes' }} />
      <Tab.Screen name="FavorisTab" component={FavoritesStack} options={{ title: 'Favoris' }} />
      <Tab.Screen
        name="ProfilTab"
        options={{
          title: 'Profil',
          headerShown: true,
          ...STACK_SCREEN_OPTIONS,
        }}
      >
        {(props) => <ProfileScreen {...props} onDemoLogout={onDemoLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}
