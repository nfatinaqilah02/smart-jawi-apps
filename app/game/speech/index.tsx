import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { getLetters } from '@/lib/api/letters';
import type { Letter } from '@/lib/api/types';
import { AppRoutes } from '@/lib/navigation';

export default function SpeechLettersScreen() {
  const router = useRouter();
  const [letters, setLetters] = useState<Letter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLetters = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getLetters('speech');
      setLetters(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuatkan huruf.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadLetters();
    }, [loadLetters])
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6f4ae6" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.error}>{error}</Text>
        <Pressable style={styles.retryButton} onPress={loadLetters}>
          <Text style={styles.retryText}>Cuba lagi</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>LATIHAN SEBUT HURUF</Text>
      <FlatList
        data={letters}
        keyExtractor={(item) => String(item.id)}
        numColumns={3}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable
            style={[styles.letterCard, item.is_completed && styles.completedCard]}
            onPress={() => router.push(AppRoutes.speechLetter(item.id))}
          >
            <Text style={styles.arabic}>{item.arabic_char}</Text>
            <Text style={styles.name}>{item.name}</Text>
            {item.is_completed ? <Text style={styles.badge}>✓</Text> : null}
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#9fe8ff',
    paddingTop: 48,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#9fe8ff',
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4b2e83',
    textAlign: 'center',
    marginBottom: 20,
  },
  list: {
    paddingBottom: 24,
  },
  letterCard: {
    flex: 1,
    margin: 6,
    minWidth: '28%',
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#6f4ae6',
  },
  completedCard: {
    borderColor: '#2ecc71',
    backgroundColor: '#f0fff4',
  },
  arabic: {
    fontSize: 36,
    marginBottom: 4,
  },
  name: {
    fontSize: 11,
    fontWeight: '600',
    color: '#333',
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 8,
    color: '#2ecc71',
    fontWeight: 'bold',
  },
  error: {
    color: '#c0392b',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#6f4ae6',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
  },
  retryText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
