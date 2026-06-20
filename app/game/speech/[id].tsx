import {
  AudioModule,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { AttemptResultCard } from '@/components/AttemptResultCard';
import { extractAttempt, submitSpeechAttempt } from '@/lib/api/attempts';
import { getLetter } from '@/lib/api/letters';
import type { Attempt, Letter } from '@/lib/api/types';
import { resolveRecordingUri, SPEECH_RECORDING_OPTIONS } from '@/lib/audio/recording';

export default function SpeechPlayScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const letterId = Number(id);

  const [letter, setLetter] = useState<Letter | null>(null);
  const [recentAttempts, setRecentAttempts] = useState<Attempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultAttempt, setResultAttempt] = useState<Attempt | null>(null);
  const [resultMessage, setResultMessage] = useState<string | null>(null);

  const audioRecorder = useAudioRecorder(SPEECH_RECORDING_OPTIONS);
  const recorderState = useAudioRecorderState(audioRecorder, 100);
  const samplePlayer = useAudioPlayer(
    letter?.audio_url_full ? { uri: letter.audio_url_full } : null
  );

  const loadLetter = useCallback(async () => {
    if (!letterId) {
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await getLetter(letterId, 'speech');
      setLetter(data.letter);
      setRecentAttempts(data.recent_attempts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuatkan huruf.');
    } finally {
      setLoading(false);
    }
  }, [letterId]);

  useEffect(() => {
    loadLetter();
  }, [loadLetter]);

  useEffect(() => {
    (async () => {
      const status = await AudioModule.requestRecordingPermissionsAsync();
      if (!status.granted) {
        Alert.alert('Kebenaran', 'Aplikasi memerlukan akses mikrofon untuk latihan sebut huruf.');
      }
      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });
    })();
  }, []);

  const startRecording = async () => {
    setResultAttempt(null);
    setResultMessage(null);
    await audioRecorder.prepareToRecordAsync(SPEECH_RECORDING_OPTIONS);
    audioRecorder.record();
  };

  const stopAndSubmit = async () => {
    if (!recorderState.isRecording) {
      return;
    }

    setSubmitting(true);
    try {
      await audioRecorder.stop();
      const { uri, durationMillis } = await resolveRecordingUri(audioRecorder);

      if (durationMillis < 500) {
        Alert.alert('Terlalu pendek', 'Sila rakam sekurang-kurangnya setengah saat.');
        return;
      }

      const response = await submitSpeechAttempt(letterId, uri);
      const attempt = extractAttempt(response);
      setResultAttempt(attempt);
      setResultMessage(response.message);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menghantar rakaman.';
      const hint =
        message.toLowerCase().includes('transcription') ||
        message.toLowerCase().includes('ai')
          ? '\n\nPastikan perkhidmatan AI backend sedang berjalan (port 9000).'
          : '';
      Alert.alert('Ralat', `${message}${hint}`);
    } finally {
      setSubmitting(false);
    }
  };

  const playSample = () => {
    if (!letter?.audio_url_full) {
      Alert.alert('Tiada audio', 'Audio rujukan belum tersedia untuk huruf ini.');
      return;
    }
    samplePlayer.seekTo(0);
    samplePlayer.play();
  };

  const dismissResult = () => {
    setResultAttempt(null);
    setResultMessage(null);
    loadLetter();
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6f4ae6" />
      </View>
    );
  }

  if (error || !letter) {
    return (
      <View style={styles.centered}>
        <Text style={styles.error}>{error ?? 'Huruf tidak dijumpai.'}</Text>
        <Pressable style={styles.button} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Kembali</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>SEBUT HURUF INI</Text>

        <View style={styles.card}>
          <Text style={styles.arabic}>{letter.arabic_char}</Text>
          <Text style={styles.name}>{letter.name}</Text>
          <Pressable style={styles.sampleButton} onPress={playSample}>
            <Text style={styles.sampleText}>🔊 Dengar contoh</Text>
          </Pressable>
        </View>

        {recorderState.isRecording ? (
          <Text style={styles.recordingHint}>
            Merakam... {(recorderState.durationMillis / 1000).toFixed(1)}s
          </Text>
        ) : null}

        <Pressable
          style={[styles.recordButton, recorderState.isRecording && styles.recordingButton]}
          onPress={recorderState.isRecording ? stopAndSubmit : startRecording}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.recordText}>
              {recorderState.isRecording ? '⏹ Hentikan & Hantar' : '🎤 Mula Rakam'}
            </Text>
          )}
        </Pressable>

        {recentAttempts.length > 0 ? (
          <View style={styles.attemptsBox}>
            <Text style={styles.attemptsTitle}>Percubaan terkini</Text>
            {recentAttempts.map((attempt) => (
              <Text key={attempt.id} style={styles.attemptRow}>
                {attempt.score} mata · {attempt.is_correct ? 'Lulus' : 'Gagal'}
              </Text>
            ))}
          </View>
        ) : null}
      </ScrollView>

      {resultAttempt ? (
        <AttemptResultCard
          attempt={resultAttempt}
          letterName={letter.name}
          serverMessage={resultMessage ?? undefined}
          onDismiss={dismissResult}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#9fe8ff',
  },
  container: {
    flexGrow: 1,
    padding: 20,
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
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4b2e83',
    textAlign: 'center',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  arabic: {
    fontSize: 96,
    marginBottom: 8,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  sampleButton: {
    backgroundColor: '#ffd36b',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  sampleText: {
    fontWeight: 'bold',
  },
  recordingHint: {
    textAlign: 'center',
    color: '#c0392b',
    fontWeight: '700',
    marginBottom: 12,
  },
  recordButton: {
    backgroundColor: '#6f4ae6',
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 24,
  },
  recordingButton: {
    backgroundColor: '#e74c3c',
  },
  recordText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  attemptsBox: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
  },
  attemptsTitle: {
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  attemptRow: {
    color: '#555',
    marginBottom: 4,
  },
  error: {
    color: '#c0392b',
    textAlign: 'center',
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#6f4ae6',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
