import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import StarField from '../components/StarField';
import { COLORS } from '../constants/colors';
import { CATEGORIES } from '../services/claude';

const { width } = Dimensions.get('window');

export default function ResultScreen() {
  const { result, category, imageUri } =
    useLocalSearchParams<{ result: string; category: string; imageUri: string }>();
  const [displayedText, setDisplayedText] = useState('');
  const [typingDone, setTypingDone] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const sparkleAnim = useRef(new Animated.Value(0)).current;

  const cat = CATEGORIES.find((c) => c.id === category) ?? CATEGORIES[5];
  const fullText = result ?? '';

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 60,
        friction: 8,
      }),
    ]).start();

    // Typewriter effect
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setDisplayedText(fullText.slice(0, i));
      if (i >= fullText.length) {
        clearInterval(interval);
        setTypingDone(true);
      }
    }, 18);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (typingDone) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(sparkleAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
          Animated.timing(sparkleAnim, { toValue: 0, duration: 1000, useNativeDriver: true }),
        ])
      ).start();
    }
  }, [typingDone]);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `✨ ყავის მკითხაობა (${cat.emoji} ${cat.name})\n\n${fullText}\n\n— ბებია მარეხი, ყავის მკითხე`,
      });
    } catch {}
  };

  return (
    <View style={styles.container}>
      <StarField />
      <LinearGradient
        colors={['#1a0a2e', '#0d0618', '#1a0a2e']}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Pressable onPress={() => router.back()} style={styles.back}>
          <Text style={styles.backText}>← უკან</Text>
        </Pressable>

        <Animated.View
          style={[
            styles.headerCard,
            { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
          ]}
        >
          <LinearGradient
            colors={[COLORS.pinkAlpha, COLORS.goldAlpha]}
            style={styles.headerGradient}
          >
            <Text style={styles.headerEmoji}>{cat.emoji}</Text>
            <Text style={styles.headerTitle}>{cat.name}</Text>
            <Text style={styles.headerSub}>ბებია მარეხის მკითხაობა</Text>
          </LinearGradient>
        </Animated.View>

        {imageUri ? (
          <Animated.View style={[styles.imageWrapper, { opacity: fadeAnim }]}>
            <Image source={{ uri: imageUri }} style={styles.image} />
            <LinearGradient
              colors={['transparent', COLORS.bg]}
              style={styles.imageOverlay}
              pointerEvents="none"
            />
          </Animated.View>
        ) : null}

        {/* Reading text */}
        <Animated.View style={[styles.readingCard, { opacity: fadeAnim }]}>
          <LinearGradient
            colors={['rgba(30,15,53,0.95)', 'rgba(13,6,24,0.95)']}
            style={styles.readingGradient}
          >
            <Text style={styles.decorLine}>✦ ✦ ✦</Text>
            <Text style={styles.readingText}>{displayedText}</Text>
            {typingDone && (
              <Animated.Text style={[styles.decorLine, { opacity: sparkleAnim }]}>
                ✨ ✨ ✨
              </Animated.Text>
            )}
          </LinearGradient>
        </Animated.View>

        {typingDone && (
          <Animated.View style={[styles.actions, { opacity: fadeAnim }]}>
            <Pressable onPress={handleShare} style={styles.shareBtn}>
              <LinearGradient
                colors={[COLORS.purple, COLORS.pink]}
                style={styles.shareBtnGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.shareBtnText}>📤 გაზიარება</Text>
              </LinearGradient>
            </Pressable>

            <Pressable
              onPress={() => router.replace('/')}
              style={styles.newReadingBtn}
            >
              <Text style={styles.newReadingText}>🔮 ახალი მკითხაობა</Text>
            </Pressable>
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 48 },
  back: { marginBottom: 16 },
  backText: { color: COLORS.whiteDim, fontSize: 15 },
  headerCard: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.pink,
    shadowColor: COLORS.pink,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 10,
  },
  headerGradient: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  headerEmoji: { fontSize: 40, marginBottom: 6 },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.gold,
    letterSpacing: 1,
  },
  headerSub: {
    fontSize: 12,
    color: COLORS.whiteDim,
    marginTop: 4,
    letterSpacing: 2,
  },
  imageWrapper: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.purpleLight,
  },
  image: { width: '100%', height: '100%' },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
  },
  readingCard: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: COLORS.goldAlpha,
  },
  readingGradient: {
    padding: 20,
  },
  decorLine: {
    textAlign: 'center',
    color: COLORS.gold,
    fontSize: 14,
    letterSpacing: 6,
    marginBottom: 12,
  },
  readingText: {
    color: COLORS.whiteAlpha,
    fontSize: 16,
    lineHeight: 26,
    letterSpacing: 0.3,
  },
  actions: {
    gap: 12,
  },
  shareBtn: {
    borderRadius: 30,
    overflow: 'hidden',
    shadowColor: COLORS.pink,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
  shareBtnGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  shareBtnText: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  newReadingBtn: {
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 30,
    borderWidth: 1,
    borderColor: COLORS.whiteFaint,
  },
  newReadingText: {
    color: COLORS.whiteDim,
    fontSize: 16,
  },
});
