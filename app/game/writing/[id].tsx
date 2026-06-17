import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { AttemptResultCard } from '@/components/AttemptResultCard';
import {
  DrawingCanvas,
  type DrawingCanvasHandle,
} from '@/components/DrawingCanvas';
import { extractAttempt, submitWritingAttempt } from '@/lib/api/attempts';
import { getLetter, resolveWritingTemplateSource } from '@/lib/api/letters';
import type { Attempt, Letter, WritingTemplateSource } from '@/lib/api/types';

export default function WritingPlayScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const letterId = Number(id);
  const canvasRef = useRef<DrawingCanvasHandle>(null);

  const [letter, setLetter] = useState<Letter | null>(null);
  const [templateSource, setTemplateSource] = useState<WritingTemplateSource | null>(null);
  const [recentAttempts, setRecentAttempts] = useState<Attempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [resultAttempt, setResultAttempt] = useState<Attempt | null>(null);
  const [resultMessage, setResultMessage] = useState<string | null>(null);

  const loadLetter = useCallback(async () => {
    if (!letterId) {
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await getLetter(letterId, 'writing');
      setLetter(data.letter);
      setRecentAttempts(data.recent_attempts);
      setTemplateSource(await resolveWritingTemplateSource(letterId, data.letter));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuatkan huruf.');
    } finally {
      setLoading(false);
    }
  }, [letterId]);

  useEffect(() => {
    loadLetter();
  }, [loadLetter]);

  const submitDrawing = async () => {
    if (!canvasRef.current?.hasStrokes()) {
      Alert.alert('Ralat', 'Sila lukis huruf dahulu.');
      return;
    }

    const uri = await canvasRef.current.capture();
    if (!uri) {
      Alert.alert('Ralat', 'Sila lukis huruf dahulu.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await submitWritingAttempt(letterId, uri);
      const attempt = extractAttempt(response);
      setResultAttempt(attempt);
      setResultMessage(response.message);
      canvasRef.current?.clear();
    } catch (err) {
      Alert.alert('Ralat', err instanceof Error ? err.message : 'Gagal menghantar lukisan.');
    } finally {
      setSubmitting(false);
    }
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
      <View style={styles.container}>
        <Text style={styles.title}>TULIS HURUF INI</Text>

        <View style={styles.letterHeader}>
          <Text style={styles.referenceName}>{letter.name}</Text>
          <Text style={styles.hint}>Ikut garis panduan dan lukis di atasnya</Text>
        </View>

        <DrawingCanvas
          ref={canvasRef}
          templateSource={templateSource}
          writingGuide={letter.writing_guide}
          onDrawingStart={() => setIsDrawing(true)}
          onDrawingEnd={() => setIsDrawing(false)}
        />

        <View style={styles.actions}>
          <Pressable style={styles.secondaryButton} onPress={() => canvasRef.current?.clear()}>
            <Text style={styles.secondaryText}>Padam</Text>
          </Pressable>
          <Pressable style={styles.primaryButton} onPress={submitDrawing} disabled={submitting}>
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryText}>Hantar</Text>
            )}
          </Pressable>
        </View>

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
      </View>

      {isDrawing ? <View style={styles.drawBlocker} pointerEvents="none" /> : null}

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
    flex: 1,
    padding: 20,
    paddingTop: 48,
    gap: 16,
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
  },
  letterHeader: {
    alignItems: 'center',
    gap: 4,
  },
  referenceName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4b2e83',
  },
  hint: {
    fontSize: 13,
    color: '#555',
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: '#6f4ae6',
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
  },
  primaryText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  secondaryButton: {
    backgroundColor: '#ffd36b',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 24,
    justifyContent: 'center',
  },
  secondaryText: {
    fontWeight: 'bold',
    color: '#333',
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
  drawBlocker: {
    ...StyleSheet.absoluteFillObject,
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
