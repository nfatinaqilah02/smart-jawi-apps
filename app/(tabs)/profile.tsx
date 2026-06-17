import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useAuth } from '@/contexts/AuthContext';
import { AppRoutes } from '@/lib/navigation';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, convertGuest } = useAuth();
  const [showConvert, setShowConvert] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConvert = async () => {
    setLoading(true);
    setError(null);
    try {
      await convertGuest(name.trim(), email.trim(), password, passwordConfirmation);
      setShowConvert(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Penukaran akaun gagal.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await logout();
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>PROFIL</Text>
        <Text style={styles.label}>Nama</Text>
        <Text style={styles.value}>{user?.name ?? '-'}</Text>
        <Text style={styles.label}>E-mel</Text>
        <Text style={styles.value}>{user?.email ?? 'Tetamu'}</Text>
        <Text style={styles.label}>Jenis akaun</Text>
        <Text style={styles.value}>{user?.is_guest ? 'Tetamu' : 'Berdaftar'}</Text>
      </View>

      {user?.is_guest ? (
        <>
          {!showConvert ? (
            <Pressable style={styles.button} onPress={() => setShowConvert(true)}>
              <Text style={styles.buttonText}>Tukar ke Akaun Berdaftar</Text>
            </Pressable>
          ) : (
            <View style={styles.convertBox}>
              <Text style={styles.convertTitle}>Naik taraf akaun tetamu</Text>
              <TextInput
                style={styles.input}
                placeholder="Nama"
                value={name}
                onChangeText={setName}
              />
              <TextInput
                style={styles.input}
                placeholder="E-mel"
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />
              <TextInput
                style={styles.input}
                placeholder="Kata laluan"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
              <TextInput
                style={styles.input}
                placeholder="Sahkan kata laluan"
                secureTextEntry
                value={passwordConfirmation}
                onChangeText={setPasswordConfirmation}
              />
              {error ? <Text style={styles.error}>{error}</Text> : null}
              <Pressable style={styles.button} onPress={handleConvert} disabled={loading}>
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Simpan</Text>
                )}
              </Pressable>
            </View>
          )}
        </>
      ) : null}

      <Pressable style={styles.secondaryButton} onPress={() => router.push(AppRoutes.login)}>
        <Text style={styles.secondaryText}>Log masuk akaun lain</Text>
      </Pressable>

      <Pressable style={styles.secondaryButton} onPress={() => router.push(AppRoutes.register)}>
        <Text style={styles.secondaryText}>Daftar akaun baru</Text>
      </Pressable>

      <Pressable style={styles.logoutButton} onPress={handleLogout} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Log Keluar</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#9fe8ff',
    padding: 20,
    paddingTop: 48,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#4b2e83',
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
  },
  value: {
    fontSize: 16,
    fontWeight: '600',
    color: '#222',
  },
  button: {
    backgroundColor: '#6f4ae6',
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  secondaryButton: {
    backgroundColor: '#ffd36b',
    paddingVertical: 14,
    borderRadius: 24,
    alignItems: 'center',
    marginBottom: 12,
  },
  secondaryText: {
    fontWeight: 'bold',
    color: '#333',
  },
  logoutButton: {
    backgroundColor: '#c0392b',
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
    marginTop: 8,
  },
  convertBox: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  convertTitle: {
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  input: {
    backgroundColor: '#f7f7f7',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  error: {
    color: '#c0392b',
    marginBottom: 8,
    textAlign: 'center',
  },
});
