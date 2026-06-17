import type { Attempt } from '@/lib/api/types';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface AttemptResultCardProps {
  attempt: Attempt;
  letterName?: string;
  serverMessage?: string;
  onDismiss: () => void;
}

function getResultTitle(attempt: Attempt): string {
  return attempt.is_correct ? 'Tahniah!' : 'Cuba Lagi';
}

function getResultMessage(attempt: Attempt, letterName?: string): string {
  if (attempt.type === 'speech') {
    if (attempt.is_correct) {
      return `Bagus! Sebutan "${letterName ?? attempt.transcription ?? 'huruf'}" anda betul.`;
    }
    return 'Sebutan belum tepat. Dengar contoh dan cuba lagi dengan lebih jelas.';
  }

  if (attempt.is_correct) {
    return `Bagus! Tulisan huruf ${letterName ?? ''} anda lulus.`.trim();
  }
  return 'Tulisan belum cukup hampir. Perhatikan contoh huruf dan cuba lagi.';
}

function getPassLabel(attempt: Attempt): string {
  const threshold = attempt.type === 'speech' ? 50 : 45;
  return attempt.is_correct
    ? `Lulus (≥ ${threshold} mata)`
    : `Belum lulus (< ${threshold} mata)`;
}

function getDetailLines(attempt: Attempt): string[] {
  const ai = attempt.ai_response ?? {};
  const lines: string[] = [];

  if (attempt.type === 'speech') {
    if (typeof ai.expected === 'string') {
      lines.push(`Jawapan dijangka: ${ai.expected}`);
    }
    if (attempt.transcription) {
      lines.push(`Transkripsi: ${attempt.transcription}`);
    }
    if (typeof ai.match_type === 'string') {
      lines.push(`Padanan: ${ai.match_type.replaceAll('_', ' ')}`);
    }
  } else {
    if (typeof ai.expected_name === 'string') {
      lines.push(`Huruf dijangka: ${ai.expected_name}`);
    }
    if (typeof ai.expected_char === 'string') {
      lines.push(`Aksara: ${ai.expected_char}`);
    }
    if (typeof ai.similarity === 'number') {
      lines.push(`Persamaan: ${Math.round(ai.similarity * 100)}%`);
    }
  }

  return lines;
}

export function AttemptResultCard({
  attempt,
  letterName,
  serverMessage,
  onDismiss,
}: AttemptResultCardProps) {
  const details = getDetailLines(attempt);

  return (
    <View style={styles.overlay}>
      <View style={[styles.card, attempt.is_correct ? styles.passCard : styles.failCard]}>
        <Text style={styles.emoji}>{attempt.is_correct ? '🎉' : '💪'}</Text>
        <Text style={styles.title}>{getResultTitle(attempt)}</Text>
        <Text style={styles.message}>{getResultMessage(attempt, letterName)}</Text>

        <View style={styles.scoreCircle}>
          <Text style={styles.scoreValue}>{attempt.score}</Text>
          <Text style={styles.scoreLabel}>MATA</Text>
        </View>

        <Text style={[styles.passLabel, attempt.is_correct ? styles.passText : styles.failText]}>
          {getPassLabel(attempt)}
        </Text>

        {serverMessage ? <Text style={styles.serverMessage}>{serverMessage}</Text> : null}

        {details.length > 0 ? (
          <View style={styles.detailsBox}>
            {details.map((line) => (
              <Text key={line} style={styles.detailLine}>
                {line}
              </Text>
            ))}
          </View>
        ) : null}

        <Pressable style={styles.button} onPress={onDismiss}>
          <Text style={styles.buttonText}>Teruskan</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    zIndex: 10,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 3,
  },
  passCard: {
    borderColor: '#2ecc71',
  },
  failCard: {
    borderColor: '#e67e22',
  },
  emoji: {
    fontSize: 42,
    marginBottom: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#4b2e83',
    marginBottom: 8,
  },
  message: {
    fontSize: 15,
    color: '#444',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 16,
  },
  scoreCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#f3ecff',
    borderWidth: 4,
    borderColor: '#6f4ae6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  scoreValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#6f4ae6',
  },
  scoreLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6f4ae6',
  },
  passLabel: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 10,
  },
  passText: {
    color: '#2ecc71',
  },
  failText: {
    color: '#e67e22',
  },
  serverMessage: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    marginBottom: 10,
  },
  detailsBox: {
    width: '100%',
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  detailLine: {
    fontSize: 13,
    color: '#555',
    marginBottom: 4,
  },
  button: {
    backgroundColor: '#6f4ae6',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 24,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
