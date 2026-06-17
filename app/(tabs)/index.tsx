import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useAuth } from '@/contexts/AuthContext';
import { getProgress } from '@/lib/api/progress';
import type { Progress } from '@/lib/api/types';

export default function HomeScreen() {
  const router = useRouter();
  const { isLoading: authLoading, error: authError } = useAuth();
  const [speechProgress, setSpeechProgress] = useState<Progress | null>(null);
  const [writingProgress, setWritingProgress] = useState<Progress | null>(null);
  const [progressLoading, setProgressLoading] = useState(true);

  const loadProgress = useCallback(async () => {
    setProgressLoading(true);
    try {
      const [speech, writing] = await Promise.all([
        getProgress('speech'),
        getProgress('writing'),
      ]);
      setSpeechProgress(speech);
      setWritingProgress(writing);
    } catch {
      setSpeechProgress(null);
      setWritingProgress(null);
    } finally {
      setProgressLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!authLoading) {
        loadProgress();
      }
    }, [authLoading, loadProgress])
  );

  if (authLoading) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color="#6f4ae6" />
        <Text style={styles.loadingText}>Memuatkan Smart Jawi...</Text>
      </View>
    );
  }

  return (
    <ImageBackground
      source={require('../../assets/images/home_bg.png')}
      style={styles.background}
      resizeMode="stretch"
    >
      <ScrollView contentContainerStyle={styles.overlay}>
        {authError ? <Text style={styles.authError}>{authError}</Text> : null}
        <View style={styles.buttonContainer}>
          <Pressable style={styles.button} onPress={() => router.push('/belajar')}>
            <Text style={styles.buttonText}>BELAJAR JAWI</Text>
          </Pressable>

          <Pressable style={styles.button} onPress={() => router.push('/quiz')}>
            <Text style={styles.buttonText}>JOM MAIN GAME</Text>
          </Pressable>

          <Pressable style={styles.button} onPress={() => router.push('/lagu')}>
            <Text style={styles.buttonText}>JOM MENYANYI</Text>
          </Pressable>
        </View>
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  loadingScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#9fe8ff',
  },
  loadingText: {
    marginTop: 12,
    color: '#4b2e83',
    fontWeight: '600',
  },
  authError: {
    color: '#c0392b',
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 10,
    marginBottom: 12,
    textAlign: 'center',
  },
  buttonContainer: {
    marginTop: 10,
  },
  button: {
    width: 270,
    height: 75,
    backgroundColor: '#A7D820',
    borderRadius: 18,
    borderWidth: 3,
    borderColor: '#8E2DE2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 6,
  },
  buttonText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FF5F00',
  },
});
