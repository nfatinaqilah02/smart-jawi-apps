import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';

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
import { getProgress } from '@/lib/api/progress';

function ActivityCard({
  title,
  color,
  image,
  onPress,
}: {
  title: string;
  color: string;
  image: any;
  onPress: () => void;
}) {
  return (
    <Pressable style={[styles.activityCard, { backgroundColor: color }]} onPress={onPress}>
      <View style={styles.activityTextContainer}>
        <Text style={styles.activityTitle}>{title}</Text>
      </View>

      <View style={styles.activityImageContainer}>
        <Image source={image} resizeMode="contain" style={styles.activityImage} />
      </View>
    </Pressable>
  );
}

const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) return 'Selamat Pagi';
  if (hour >= 12 && hour < 19) return 'Selamat Petang';
  return 'Selamat Malam';
};

export default function HomeScreen() {
  const router = useRouter();
  const { isLoading: authLoading, error: authError } = useAuth();

  const [progressLoading, setProgressLoading] = useState(true);

  const loadProgress = useCallback(async () => {
    setProgressLoading(true);

    try {
      await Promise.all([
        getProgress('speech'),
        getProgress('writing'),
      ]);
    } catch {
      // ignore error
    } finally {
      setProgressLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!authLoading) loadProgress();
    }, [authLoading, loadProgress])
  );

  if (authLoading) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>Memuatkan Smart Jawi...</Text>
      </View>
    );
  }

  return (
    <View style={styles.background}>
      {/* PATTERN LAYER */}
      <Image
        source={require('../../assets/images/index/pattern.png')}
        style={styles.pattern}
        resizeMode="cover"
      />

      {/* CONTENT LAYER */}
      <View style={styles.content}>
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

          {authError && <Text style={styles.authError}>{authError}</Text>}

          {/* HERO */}
          <View style={styles.heroContainer}>
            <View style={styles.avatarCircle}>
              <Image
                source={require('../../assets/images/index/owl-avatar.png')}
                style={styles.avatarImage}
                resizeMode="contain"
              />
            </View>

            <Text style={styles.heroTitle}>{getGreeting()}</Text>
          </View>

          {/* ACTIVITIES */}
          <View style={styles.grid}>
            <ActivityCard
              title="Jom Belajar"
              color="#FDE047"
              image={require('../../assets/images/index/learn.png')}
              onPress={() => router.push('/belajar')}
            />

            <ActivityCard
              title="Jom Bermain"
              color="#7DD3FC"
              image={require('../../assets/images/index/game.png')}
              onPress={() => router.push('/quiz')}
            />

            <ActivityCard
              title="Jom Menyanyi"
              color="#86EFAC"
              image={require('../../assets/images/index/music.png')}
              onPress={() => router.push('/lagu')}
            />

            <ActivityCard
              title="Sentuh & Belajar"
              color="#86EFAC"
              image={require('../../assets/images/index/tap.png')}
              onPress={() => router.push('/tap')}
            />
          </View>

          {progressLoading && (
            <ActivityIndicator style={{ marginTop: 20 }} color="#4A90E2" />
          )}

        </ScrollView>
      </View>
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
    width: '100%',
    height: '100%',

    opacity: 0.1,

    zIndex: 0, 
  },

  content: {
    flex: 1,
    zIndex: 1,
  },

  container: {
    padding: 20,
  },

  loadingScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#BFEFFF',
  },

  loadingText: {
    marginTop: 12,
    fontWeight: '600',
  },

  authError: {
    backgroundColor: '#fff',
    color: '#d32f2f',
    padding: 10,
    borderRadius: 12,
    marginBottom: 16,
    textAlign: 'center',
  },

  heroContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },

  avatarCircle: {
    width: 100,
    height: 100,
    borderRadius: 60,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },

  avatarImage: {
    width: 80,
    height: 80,
  },

  heroTitle: {
    marginTop: 0,
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  activityCard: {
    width: '100%',
    height: 115,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
    overflow: 'visible',
  },

  activityTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },

  activityTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#222',
  },

  activityImageContainer: {
    right: -10,
    bottom: -10,
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },

  activityImage: {
    width: '100%',
    height: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
  },
});