import { getLetterByNfc } from '@/lib/api/letters';
import { Image } from 'expo-image';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Letter = {
  id: number;
  name: string;
  arabic_char: string;
};

type TagEvent = {
  id?: string;
};

export default function NfcScanScreen() {
  const [loading, setLoading] = useState(false);
  const [letter, setLetter] = useState<Letter | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [manualTag, setManualTag] = useState('');

  const fetchLetter = async (tagId: string) => {
    if (!tagId.trim()) {
      Alert.alert('Error', 'NFC ID kosong');
      return;
    }

    try {
      setLoading(true);
      setLetter(null);
      setMessage(null);

      const result = await getLetterByNfc(tagId.trim());

      if (!result) {
        setMessage('Letter not found');
        return;
      }

      setLetter(result);
    } catch (err: any) {
      const apiMessage =
        err?.response?.data?.message ||
        'Gagal membaca NFC / API';

      setMessage(apiMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleTag = useCallback(async (tag: TagEvent) => {
    const tagId = tag?.id;

    if (!tagId) return;

    await fetchLetter(tagId);

    if (Platform.OS !== 'web') {
      try {
        const NfcManager =
          require('react-native-nfc-manager').default;

        await NfcManager.unregisterTagEvent();
      } catch {}
    }
  }, []);

  const startNfc = useCallback(async () => {
    if (Platform.OS === 'web') {
      return;
    }

    try {
      const {
        default: NfcManager,
        NfcEvents,
      } = require('react-native-nfc-manager');

      const supported = await NfcManager.isSupported();

      if (!supported) {
        Alert.alert('NFC tidak disokong');
        return;
      }

      await NfcManager.start();

      NfcManager.setEventListener(
        NfcEvents.DiscoverTag,
        handleTag
      );

      await NfcManager.registerTagEvent();
    } catch (err) {
      console.log(err);
      Alert.alert('Error NFC');
    }
  }, [handleTag]);

  useEffect(() => {
    startNfc();

    return () => {
      if (Platform.OS === 'web') return;

      try {
        const {
          default: NfcManager,
          NfcEvents,
        } = require('react-native-nfc-manager');

        NfcManager.setEventListener(
          NfcEvents.DiscoverTag,
          null
        );

        NfcManager.unregisterTagEvent().catch(() => {});
      } catch {}
    };
  }, [startNfc]);

  return (
    <View style={styles.container}>
      <Image
        source={require('../../assets/images/index/pattern.png')}
        style={styles.pattern}
      />

      <View style={styles.content}>
        <View style={styles.testBox}>
          <View style={styles.row}>
            <TextInput
              value={manualTag}
              onChangeText={setManualTag}
              placeholder="Masukkan NFC ID"
              placeholderTextColor="#999"
              style={styles.input}
            />

            <Pressable
              style={styles.button}
              onPress={() => fetchLetter(manualTag)}
            >
              <Text style={styles.buttonText}>Test</Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.title}>Sentuh & Belajar</Text>

        {Platform.OS === 'web' && (
          <Text style={styles.subtitle}>
            NFC tidak disokong di web. Gunakan input di atas untuk ujian API.
          </Text>
        )}

        {loading && (
          <ActivityIndicator
            size="large"
            color="#6f4ae6"
            style={{ marginTop: 20 }}
          />
        )}

        {letter && (
          <View style={styles.card}>
            <Text style={styles.arabic}>
              {letter.arabic_char}
            </Text>

            <Text style={styles.name}>
              {letter.name}
            </Text>
          </View>
        )}

        {!!message && !letter && (
          <Text style={styles.error}>
            {message}
          </Text>
        )}

        {!letter && !loading && !message && Platform.OS !== 'web' && (
          <Text style={styles.subtitle}>
            Dekatkan kad NFC ke telefon
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#373858',
    padding: 20,
    paddingTop: 30,
  },

  content: {
    flex: 1,
    zIndex: 1,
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
  },

  testBox: {
    marginTop: 20,
    marginBottom: 20,
  },

  row: {
    flexDirection: 'row',
    gap: 10,
  },

  input: {
    flex: 1,
    height: 40,
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
  },

  button: {
    width: 80,
    backgroundColor: '#6f4ae6',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },

  buttonText: {
    color: '#fff',
    fontWeight: '700',
  },

  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
  },

  subtitle: {
    color: '#fff',
    textAlign: 'center',
    marginTop: 10,
  },

  card: {
    marginTop: 30,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
  },

  arabic: {
    fontSize: 72,
  },

  name: {
    marginTop: 10,
    fontSize: 22,
    fontWeight: '700',
  },

  error: {
    marginTop: 20,
    color: '#ff8a8a',
    textAlign: 'center',
  },
});