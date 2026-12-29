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
import { colors } from '../theme';

// Navigateurs React Navigation (TP3 : Bottom Tabs + Stack imbriqués)
const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Icône pleine quand l'onglet est actif, contour sinon
const TAB_ICONS = {
  AccueilTab: ['home', 'home-outline'],
  ItineraireTab: ['navigate', 'navigate-outline'],
  LignesTab: ['bus', 'bus-outline'],
  FavorisTab: ['star', 'star-outline'],
  ProfilTab: ['person', 'person-outline'],
};

/**
 * Crée une pile (Stack) pour un onglet : l'écran principal, puis Détails et Agences au-dessus.
 * Les 4 onglets utilisent la même fonction, et la barre du bas reste visible.
 */
function createTabStack(screenName, MainComponent, title) {
  return function TabStack() {
    return (
      <Stack.Navigator screenOptions={stackScreenOptions}>
        <Stack.Screen name={screenName} component={MainComponent} options={{ title }} />
        <Stack.Screen name="RouteDetails" component={RouteDetailsScreen} options={{ title: 'Détails du trajet' }} />
        <Stack.Screen name="AgenciesSubscriptions" component={AgenciesSubscriptionsScreen} options={{ title: 'Agences & Tarifs' }} />
      </Stack.Navigator>
    );
  };
}

const HomeStack = createTabStack('Home', HomeScreen, 'CasaGo');
const SearchStack = createTabStack('SearchRoute', SearchRouteScreen, 'Itinéraire');
const LinesStack = createTabStack('LinesStops', LinesStopsScreen, 'Lignes & Arrêts');
const FavoritesStack = createTabStack('Favorites', FavoritesScreen, 'Favoris');

/**
 * Navigation principale de l'application (5 onglets en bas).
 */
export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarHideOnKeyboard: true,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarIcon: ({ focused, color }) => {
          const [active, inactive] = TAB_ICONS[route.name];
          return <Ionicons name={focused ? active : inactive} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen name="AccueilTab" component={HomeStack} options={{ title: 'Accueil' }} />
      <Tab.Screen name="ItineraireTab" component={SearchStack} options={{ title: 'Itinéraire' }} />
      <Tab.Screen name="LignesTab" component={LinesStack} options={{ title: 'Lignes' }} />
      <Tab.Screen name="FavorisTab" component={FavoritesStack} options={{ title: 'Favoris' }} />
      <Tab.Screen
        name="ProfilTab"
        component={ProfileScreen}
        options={{ title: 'Profil', headerShown: true, ...stackScreenOptions }}
      />
    </Tab.Navigator>
  );
}

// Tous les styles et options visuelles regroupés en bas du fichier
const styles = StyleSheet.create({
  header: { backgroundColor: colors.deep },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  scene: { backgroundColor: colors.background },
  tabBar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    height: 60,
    paddingBottom: 6,
    paddingTop: 4,
  },
  tabBarLabel: { fontSize: 11, fontWeight: '600' },
});

const stackScreenOptions = {
  headerStyle: styles.header,
  headerTintColor: colors.onPrimary,
  headerTitleStyle: styles.headerTitle,
  headerTitleAlign: 'center',
  contentStyle: styles.scene,
};
