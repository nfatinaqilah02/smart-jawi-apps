import { getLetterByNfc } from '@/lib/api/letters';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import NfcManager, { NfcEvents, TagEvent } from 'react-native-nfc-manager';

type Letter = {
  id: number;
  name: string;
  arabic_char: string;
};

export default function NfcScanScreen() {
  const [loading, setLoading] = useState(false);
  const [letter, setLetter] = useState<Letter | null>(null);

  const startNfc = useCallback(async () => {
    try {
      const supported = await NfcManager.isSupported();

      if (!supported) {
        Alert.alert('NFC tidak disokong');
        return;
      }

      await NfcManager.start();

      NfcManager.setEventListener(
        NfcEvents.DiscoverTag,
        async (tag: TagEvent) => {
          try {
            setLoading(true);

            // 👇 usually you read id or payload`
            const tagId = tag.id;

            const result = await getLetterByNfc(tagId);

            setLetter(result);
            NfcManager.unregisterTagEvent().catch(() => {});
          } catch (err) {
            Alert.alert('Gagal membaca NFC');
          } finally {
            setLoading(false);
          }
        }
      );

      await NfcManager.registerTagEvent();
    } catch (err) {
      Alert.alert('Error NFC', 'Tidak dapat memulakan NFC');
    }
  }, []);

  const stopNfc = useCallback(() => {
    NfcManager.setEventListener(NfcEvents.DiscoverTag, null);
    NfcManager.unregisterTagEvent().catch(() => {});
  }, []);

  useEffect(() => {
    startNfc();

    return () => {
      stopNfc();
    };
  }, [startNfc, stopNfc]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Scan NFC</Text>

      {loading && <ActivityIndicator size="large" color="#6f4ae6" />}

      {letter && (
        <View style={styles.card}>
          <Text style={styles.arabic}>{letter.arabic_char}</Text>
          <Text style={styles.name}>{letter.name}</Text>
        </View>
      )}

      {!letter && !loading && (
        <Text style={styles.subtitle}>Dekatkan kad NFC ke telefon</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#9fe8ff',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 20,
  },
  subtitle: {
    marginTop: 10,
    fontSize: 14,
    color: '#444',
  },
  card: {
    marginTop: 20,
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
  },
  arabic: {
    fontSize: 48,
  },
  name: {
    fontSize: 18,
    marginTop: 6,
    fontWeight: '600',
  },
});