import { ProgressCard } from '@/components/ProgressCard';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View
} from 'react-native';

import { useAuth } from '@/contexts/AuthContext';
import { getProgress } from '@/lib/api/progress';
import type { Progress } from '@/lib/api/types';
import { AppRoutes } from '@/lib/navigation';

export default function QuizScreen() {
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

  return (
    <ImageBackground
      source={require('../assets/images/home_bg.png')}
      style={styles.background}
      resizeMode="stretch"
    >
      <View style={styles.overlay}>
        <View style={styles.buttonContainer}>

          <Pressable
            style={styles.button}
            onPress={() => router.push('/quiz_padankan')}
          >
            <Text style={styles.hurufText}>
              PADANKAN HURUF
            </Text>
          </Pressable>

          <Pressable
            style={styles.button}
            onPress={() => router.push('/quiz_dengar')}
          >
            <Text style={styles.nomborText}>
              DENGAR & PILIH
            </Text>
          </Pressable>

          <Pressable
            style={styles.button}
            onPress={() => router.push('/quiz_mengeja')}
          >
            <Text style={styles.sukuText}>
              BELAJAR MENGEJA
            </Text>
          </Pressable>
          
          <ProgressCard
            label="Latihan Sebut Huruf"
            completed={speechProgress?.completed ?? 0}
            total={speechProgress?.total ?? 0}
            percentage={speechProgress?.percentage ?? 0}
            loading={progressLoading}
            onPress={() => router.push(AppRoutes.speechGame)}
          />
  
          <ProgressCard
            label="Latihan Tulis Huruf"
            completed={writingProgress?.completed ?? 0}
            total={writingProgress?.total ?? 0}
            percentage={writingProgress?.percentage ?? 0}
            loading={progressLoading}
            onPress={() => router.push(AppRoutes.writingGame)}
          />

        </View>
      </View>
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
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  buttonContainer: {
    marginTop: 50,
    alignItems: 'center',
  },

  button: {
    width: 250,
    height: 65,

    backgroundColor: '#5B6DFF', // biru

    borderRadius: 30,

    justifyContent: 'center',
    alignItems: 'center',

    marginBottom: 20,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,

    elevation: 8,
  },

  hurufText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFE600', // kuning
  },

  nomborText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#7CFF4D', // hijau
  },

  sukuText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF4D4D', // merah
  },
});