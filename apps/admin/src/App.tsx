import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, SafeAreaView, View } from 'react-native';

export default function App() {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="auto" />
      <View style={styles.header}>
        <Text style={styles.title}>⚙️ Ubber - Administrador</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.label}>Gerenciar usuários, corridas e pagamentos</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { padding: 24, alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#111827' },
  card: { margin: 16, padding: 16, backgroundColor: '#f3f4f6', borderRadius: 12 },
  label: { fontSize: 16, color: '#111827' },
});