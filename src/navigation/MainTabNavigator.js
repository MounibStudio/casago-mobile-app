
import React from 'react';
import { StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from '../screens/home/HomeScreen';
import SearchRouteScreen from '../screens/search/SearchRouteScreen';
import LinesStopsScreen from '../screens/lines/LinesStopsScreen';
import AgenciesSubscriptionsScreen from '../screens/lines/AgenciesSubscriptionsScreen';
import FavoritesScreen from '../screens/favorites/FavoritesScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import RouteDetailsScreen from '../screens/details/RouteDetailsScreen';
import FloatingTabBar from './FloatingTabBar';

import { colors, typography } from '../theme';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Configuration commune des en-tetes
const STACK_SCREEN_OPTIONS = {
  headerStyle: {
    backgroundColor: colors.deep,
  },

  headerTintColor: colors.onPrimary,

  headerTitleStyle: {
    fontSize: 18,
    fontWeight: '800',
  },

  headerTitleAlign: 'center',
  headerShadowVisible: false,

  contentStyle: {
    backgroundColor: colors.background,
  },
};

// Icones actives et inactives des onglets
const TAB_ICONS = {
  AccueilTab: ['home', 'home-outline'],
  ItineraireTab: ['navigate', 'navigate-outline'],
  LignesTab: ['bus', 'bus-outline'],
  FavorisTab: ['star', 'star-outline'],
  ProfilTab: ['person', 'person-outline'],
};

/**
 * Cree une pile de navigation pour chaque onglet.
 * Les noms des routes existantes sont conserves.
 */
function createTabStack(screenName, MainComponent, title) {
  return function TabStack() {
    return (
      <Stack.Navigator
        screenOptions={STACK_SCREEN_OPTIONS}
      >
        <Stack.Screen
          name={screenName}
          component={MainComponent}
          options={{ title }}
        />

        <Stack.Screen
          name="RouteDetails"
          component={RouteDetailsScreen}
          options={{
            title: 'Détails du trajet',
          }}
        />

        <Stack.Screen
          name="AgenciesSubscriptions"
          component={AgenciesSubscriptionsScreen}
          options={{
            title: 'Agences & Tarifs',
          }}
        />
      </Stack.Navigator>
    );
  };
}

// Piles de navigation principales
const HomeStack = createTabStack(
  'Home',
  HomeScreen,
  'CasaGo'
);

const SearchStack = createTabStack(
  'SearchRoute',
  SearchRouteScreen,
  'Itinéraire'
);

const LinesStack = createTabStack(
  'LinesStops',
  LinesStopsScreen,
  'Lignes & Arrêts'
);

const FavoritesStack = createTabStack(
  'Favorites',
  FavoritesScreen,
  'Favoris'
);

/**
 * Navigation principale CasaGo.
 * Design System : Atlantic Blue.
 */
export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={({ route }) => ({
        headerShown: false,

        // Couleurs des onglets
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,

        // Configuration des titres
        tabBarShowLabel: true,
        tabBarLabelPosition: 'below-icon',
        tabBarLabelStyle: styles.tabBarLabel,

        // Configuration de la barre
        tabBarStyle: styles.tabBar,
        tabBarItemStyle: styles.tabBarItem,

        // Masquer la barre pendant la saisie
        tabBarHideOnKeyboard: true,

        // Icones de navigation
        tabBarIcon: ({ focused, color }) => {
          const [activeIcon, inactiveIcon] =
            TAB_ICONS[route.name] ||
            ['ellipse', 'ellipse-outline'];

          return (
            <Ionicons
              name={focused ? activeIcon : inactiveIcon}
              size={24}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen
        name="AccueilTab"
        component={HomeStack}
        options={{
          title: 'Accueil',
          tabBarAccessibilityLabel: 'Accueil CasaGo',
        }}
      />

      <Tab.Screen
        name="ItineraireTab"
        component={SearchStack}
        options={{
          title: 'Itinéraire',
          tabBarAccessibilityLabel: 'Rechercher un itinéraire',
        }}
      />

      <Tab.Screen
        name="LignesTab"
        component={LinesStack}
        options={{
          title: 'Lignes',
          tabBarAccessibilityLabel: 'Lignes et arrêts',
        }}
      />

      <Tab.Screen
        name="FavorisTab"
        component={FavoritesStack}
        options={{
          title: 'Favoris',
          tabBarAccessibilityLabel: 'Mes favoris',
        }}
      />

      <Tab.Screen
        name="ProfilTab"
        component={ProfileScreen}
        options={{
          title: 'Profil',
          headerShown: true,
          ...STACK_SCREEN_OPTIONS,
          tabBarAccessibilityLabel: 'Mon profil',
        }}
      />
    </Tab.Navigator>
  );
}

// Styles centralises
const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,

    borderTopWidth: 1,
    borderTopColor: colors.border,

    shadowColor: colors.secondary,
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.04,
    shadowRadius: 8,

    elevation: 3,
  },

  tabBarLabel: {
    ...typography.navigation,
    fontSize: 11,
    fontWeight: '600',
  },

  tabBarItem: {
    paddingHorizontal: 2,
  },
});
