import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>CasaGo</Text>
      <Text style={styles.subtitle}>Mobilité urbaine intelligente à Casablanca</Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F4E79',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#555555',
    textAlign: 'center',
  },
});
