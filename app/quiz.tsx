import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Image, ImageBackground, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/contexts/AuthContext';
import { getProgress } from '@/lib/api/progress';
import type { Progress } from '@/lib/api/types';
import { AppRoutes } from '@/lib/navigation';

function ActivityCard({ title, subtitle, color, icon, onPress }) {
  return (
    <Pressable style={[styles.card, { backgroundColor: color }]} onPress={onPress}>
      
      {/* TEXT */}
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{title}</Text>
        {/* {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null} */}
      </View>

      {/* ICON */}
      <Image source={icon} style={styles.icon} resizeMode="contain" />
    </Pressable>
  );
}

export default function QuizScreen() {
  const router = useRouter();
  const { isLoading: authLoading } = useAuth();

  const [speechProgress, setSpeechProgress] = useState<Progress | null>(null);
  const [writingProgress, setWritingProgress] = useState<Progress | null>(null);

  const loadProgress = useCallback(async () => {
    const [speech, writing] = await Promise.all([
      getProgress('speech'),
      getProgress('writing'),
    ]);

    setSpeechProgress(speech);
    setWritingProgress(writing);
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!authLoading) loadProgress();
    }, [authLoading, loadProgress])
  );

  return (
    <ImageBackground
      source={require('../assets/images/index/bg2.jpg')}
      style={styles.background}
      imageStyle={styles.backgroundImage}
      resizeMode="cover"
    >
      <ScrollView contentContainerStyle={styles.container}>

        <Text style={styles.header}>Aktiviti 🎮</Text>

        {/* ACTIVITIES (ALL SAME STYLE) */}

        <ActivityCard
          title="Padankan Huruf"
          subtitle="Cocokkan huruf dengan gambar"
          color="#FDE047"
          icon={require('../assets/images/index/puzzle.png')}
          onPress={() => router.push('/quiz_padankan')}
        />

        <ActivityCard
          title="Dengar & Pilih"
          subtitle="Latih pendengaran Jawi"
          color="#7DD3FC"
          icon={require('../assets/images/index/spelling.png')}
          onPress={() => router.push('/quiz_dengar')}
        />

        <ActivityCard
          title="Belajar Mengeja"
          subtitle="Ejaan perkataan Jawi"
          color="#86EFAC"
          icon={require('../assets/images/index/listening.png')}
          onPress={() => router.push('/quiz_mengeja')}
        />

        {/* Progress ALSO becomes activity cards */}
        <ActivityCard
          title="Sebut Huruf"
          subtitle={`${speechProgress?.completed ?? 0}/${speechProgress?.total ?? 0}`}
          color="#A78BFA"
          icon={require('../assets/images/index/talk.png')}
          onPress={() => router.push(AppRoutes.speechGame)}
        />

        <ActivityCard
          title="Tulis Huruf"
          subtitle={`${writingProgress?.completed ?? 0}/${writingProgress?.total ?? 0}`}
          color="#60A5FA"
          icon={require('../assets/images/index/write.png')}
          onPress={() => router.push(AppRoutes.writingGame)}
        />

      </ScrollView>
    </ImageBackground>
  );
}
const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: '#373858',
  },

  backgroundImage: {
    opacity: 0.8,
    height: 'auto',
    width: 'auto',
  },

  container: {
    padding: 20,
    paddingTop: 50,
  },

  header: {
    fontSize: 26,
    fontWeight: '800',
    color: '#000',
    marginBottom: 20,
  },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',

    paddingLeft: 20,
    paddingRight: 0,

    height: 120,
    borderRadius: 24,
    marginBottom: 20,

    overflow: 'visible',
  },

  textContainer: {
    flex: 1,
  },

  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#222',
  },

  subtitle: {
    fontSize: 13,
    color: '#333',
    marginTop: 4,
  },

  icon: {
    width: 130,
    height: 130,
    marginRight: -25,
    marginBottom: 10,
  },
});