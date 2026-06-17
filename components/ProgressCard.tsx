import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

interface ProgressCardProps {
  label: string;
  completed: number;
  total: number;
  percentage: number;
  onPress: () => void;
  loading?: boolean;
}

export function ProgressCard({
  label,
  completed,
  total,
  percentage,
  onPress,
  loading,
}: ProgressCardProps) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <Text style={styles.label}>{label}</Text>
      {loading ? (
        <ActivityIndicator color="#6f4ae6" />
      ) : (
        <>
          <Text style={styles.stats}>
            {completed}/{total} selesai
          </Text>
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { width: `${Math.min(percentage, 100)}%` }]} />
          </View>
          <Text style={styles.percent}>{percentage.toFixed(1)}%</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 280,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#8E2DE2',
  },
  label: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4b2e83',
    marginBottom: 8,
  },
  stats: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
  },
  barTrack: {
    height: 10,
    backgroundColor: '#e8e8e8',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 6,
  },
  barFill: {
    height: '100%',
    backgroundColor: '#A7D820',
  },
  percent: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
});
