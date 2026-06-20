import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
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
      await convertGuest(
        name.trim(),
        email.trim(),
        password,
        passwordConfirmation
      );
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
    <View style={styles.background}>
      {/* PATTERN */}
      <Image
        source={require('../../assets/images/index/pattern.png')}
        style={styles.pattern}
        resizeMode="cover"
      />

      {/* CONTENT */}
      <ScrollView contentContainerStyle={styles.container}>

        {/* HEADER CARD */}
        <View style={styles.heroCard}>
          <Text style={styles.title}>PROFIL</Text>

          <Text style={styles.name}>
            {user?.name ?? 'Tetamu'}
          </Text>

          <Text style={styles.meta}>
            {user?.email ?? 'Tiada e-mel'}
          </Text>

          <Text style={styles.meta}>
            {user?.is_guest ? 'Akaun Tetamu' : 'Akaun Berdaftar'}
          </Text>
        </View>

        {/* CONVERT GUEST */}
        {user?.is_guest && (
          <>
            {!showConvert ? (
              <Pressable
                style={styles.primaryButton}
                onPress={() => setShowConvert(true)}
              >
                <Text style={styles.primaryText}>
                  Tukar ke Akaun Berdaftar
                </Text>
              </Pressable>
            ) : (
              <View style={styles.formCard}>
                <Text style={styles.formTitle}>
                  Naik Taraf Akaun
                </Text>

                <Pressable style={styles.primaryButton} onPress={handleConvert}>
                  {loading ? (
                    <ActivityIndicator color="#222" />
                  ) : (
                    <Text style={styles.primaryText}>Simpan</Text>
                  )}
                </Pressable>

                {error && (
                  <Text style={styles.errorText}>{error}</Text>
                )}
              </View>
            )}
          </>
        )}

        {/* ACTIONS */}
        <Pressable
          style={styles.secondaryButton}
          onPress={() => router.push(AppRoutes.login)}
        >
          <Text style={styles.secondaryText}>Log masuk akaun lain</Text>
        </Pressable>

        <Pressable
          style={styles.secondaryButton}
          onPress={() => router.push(AppRoutes.register)}
        >
          <Text style={styles.secondaryText}>Daftar akaun baru</Text>
        </Pressable>

        <Pressable
          style={styles.logoutButton}
          onPress={handleLogout}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.logoutText}>Log Keluar</Text>
          )}
        </Pressable>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: '#373858',
  },

  pattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.08,
  },

  container: {
    padding: 20,
    paddingTop: 50,
  },

  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,

    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },

  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#222',
    marginBottom: 10,
  },

  name: {
    fontSize: 22,
    fontWeight: '800',
    color: '#222',
  },

  meta: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },

  formCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 16,
    marginBottom: 16,
  },

  formTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 10,
  },

  primaryButton: {
    backgroundColor: '#FDE047',
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
    marginBottom: 12,
  },

  primaryText: {
    fontWeight: '800',
    color: '#222',
  },

  secondaryButton: {
    backgroundColor: '#7DD3FC',
    paddingVertical: 14,
    borderRadius: 24,
    alignItems: 'center',
    marginBottom: 12,
  },

  secondaryText: {
    fontWeight: '800',
    color: '#222',
  },

  logoutButton: {
    backgroundColor: '#EF4444',
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
    marginTop: 8,
  },

  logoutText: {
    fontWeight: '800',
    color: '#fff',
  },

  errorText: {
    color: '#d32f2f',
    marginTop: 8,
    textAlign: 'center',
  },
});