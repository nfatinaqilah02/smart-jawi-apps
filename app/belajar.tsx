import { useRouter } from 'expo-router';
import { Image, ImageBackground, Pressable, ScrollView, StyleSheet, Text } from 'react-native';

export default function BelajarScreen() {
  const router = useRouter();

  return (
    <ImageBackground
      source={require('../assets/images/index/bg1.jpg')}
      style={styles.background}
      imageStyle={styles.backgroundImage}
      resizeMode="cover"
    >

      {/* PATTERN */}
      {/* <Image
        source={require('../assets/images/index/pattern.png')}
        style={styles.pattern}
        resizeMode="cover"
      /> */}

      {/* CONTENT */}
      <ScrollView contentContainerStyle={styles.container}>

        {/* TITLE */}
        <Text style={styles.title}>Jom Belajar 📚</Text>

        {/* CARDS */}
        <Pressable
          style={[styles.card, { backgroundColor: '#FDE047' }]}
          onPress={() => router.push('/belajar_huruf')}
        >
          <Text style={styles.cardText}>Kenal Huruf Jawi</Text>
          <Image
            source={require('../assets/images/index/learn.png')}
            style={styles.icon}
            resizeMode="contain"
          />
        </Pressable>

        <Pressable
          style={[styles.card, { backgroundColor: '#7DD3FC' }]}
          onPress={() => router.push('/belajar_nombor')}
        >
          <Text style={styles.cardText}>Kenal Nombor Jawi</Text>
          <Image
            source={require('../assets/images/index/game.png')}
            style={styles.icon}
            resizeMode="contain"
          />
        </Pressable>

        <Pressable
          style={[styles.card, { backgroundColor: '#86EFAC' }]}
          onPress={() => router.push('/belajar_sukukata')}
        >
          <Text style={styles.cardText}>Suku Kata Jawi</Text>
          <Image
            source={require('../assets/images/index/music.png')}
            style={styles.icon}
            resizeMode="contain"
          />
        </Pressable>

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

  pattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.08,
  },

  container: {
    padding: 20,
    paddingTop: 50,
  },

  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#000',
    marginBottom: 20,
  },

  card: {
    height: 110,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',

    paddingHorizontal: 16,
    marginBottom: 16,

    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },

  cardText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#222',
    flex: 1,
  },

  icon: {
    width: 80,
    height: 80,
  },
});