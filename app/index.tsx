import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import GlowText from '../components/GlowText';
import StarField from '../components/StarField';
import { COLORS } from '../constants/colors';
import { CATEGORIES, getApiKey } from '../services/claude';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

export default function HomeScreen() {
  const [selected, setSelected] = useState<string | null>(null);
  const titleAnim = useRef(new Animated.Value(0)).current;
  const cardsAnim = useRef(new Animated.Value(0)).current;
  const cupAnim = useRef(new Animated.Value(0)).current;
  const cupRotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(titleAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(cardsAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(cupAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(cupAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.timing(cupRotate, {
        toValue: 1,
        duration: 8000,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const handleContinue = async () => {
    if (!selected) {
      Alert.alert('', 'გთხოვ, აირჩიე მკითხაობის კატეგორია');
      return;
    }
    const key = await getApiKey();
    if (!key) {
      router.push({ pathname: '/settings', params: { category: selected } });
    } else {
      router.push({ pathname: '/upload', params: { category: selected } });
    }
  };

  const cupTranslateY = cupAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -8],
  });

  const rotate = cupRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <StarField />
      <LinearGradient
        colors={['#1a0a2e', '#0d0618', '#1a0a2e']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View
          style={[styles.header, { opacity: titleAnim, transform: [{ translateY: titleAnim.interpolate({ inputRange: [0, 1], outputRange: [-30, 0] }) }] }]}
        >
          <Animated.View
            style={[styles.cupContainer, { transform: [{ translateY: cupTranslateY }] }]}
          >
            <Text style={styles.cupEmoji}>☕</Text>
            <Animated.View
              style={[
                styles.mysticalRing,
                { transform: [{ rotate }] },
              ]}
            />
          </Animated.View>
          <GlowText style={styles.title} glowColor={COLORS.gold} intensity={1.2}>
            ყავის მკითხე
          </GlowText>
          <Text style={styles.subtitle}>
            ✦ ბებია მარეხის სიბრძნე ✦
          </Text>
        </Animated.View>

        {/* Category selection */}
        <Animated.View
          style={[
            styles.section,
            {
              opacity: cardsAnim,
              transform: [{ translateY: cardsAnim.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }],
            },
          ]}
        >
          <Text style={styles.sectionTitle}>რაზე გინდა იმკითხაო?</Text>
          <View style={styles.grid}>
            {CATEGORIES.map((cat) => {
              const isSelected = selected === cat.id;
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => setSelected(cat.id)}
                  style={({ pressed }) => [
                    styles.card,
                    isSelected && styles.cardSelected,
                    pressed && styles.cardPressed,
                  ]}
                >
                  <LinearGradient
                    colors={
                      isSelected
                        ? [COLORS.pinkAlpha, COLORS.goldAlpha]
                        : ['rgba(30,15,53,0.9)', 'rgba(20,8,40,0.9)']
                    }
                    style={styles.cardGradient}
                  >
                    <Text style={styles.cardEmoji}>{cat.emoji}</Text>
                    <Text style={[styles.cardName, isSelected && styles.cardNameSelected]}>
                      {cat.name}
                    </Text>
                    {isSelected && (
                      <Text style={styles.checkmark}>✓</Text>
                    )}
                  </LinearGradient>
                </Pressable>
              );
            })}
          </View>
        </Animated.View>

        {/* CTA Button */}
        <Pressable
          onPress={handleContinue}
          style={({ pressed }) => [
            styles.ctaButton,
            pressed && { opacity: 0.8 },
          ]}
        >
          <LinearGradient
            colors={[COLORS.purple, COLORS.pink]}
            style={styles.ctaGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.ctaText}>🔮 ფოტოს ატვირთვა</Text>
          </LinearGradient>
        </Pressable>

        <Pressable onPress={() => router.push('/history')} style={styles.historyLink}>
          <Text style={styles.historyLinkText}>📜 ჩემი მკითხაობები</Text>
        </Pressable>

        <Pressable onPress={() => router.push('/settings')} style={styles.settingsLink}>
          <Text style={styles.settingsLinkText}>⚙️ პარამეტრები</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scroll: {
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  cupContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  cupEmoji: {
    fontSize: 72,
  },
  mysticalRing: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: COLORS.goldAlpha,
    borderStyle: 'dashed',
  },
  title: {
    fontSize: 34,
    fontWeight: '700',
    color: COLORS.gold,
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.whiteDim,
    letterSpacing: 3,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    color: COLORS.whiteAlpha,
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
  },
  card: {
    width: CARD_WIDTH,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.whiteFaint,
  },
  cardSelected: {
    borderColor: COLORS.pink,
    shadowColor: COLORS.pink,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 12,
    elevation: 8,
  },
  cardPressed: {
    opacity: 0.85,
  },
  cardGradient: {
    padding: 16,
    alignItems: 'center',
    minHeight: 90,
    justifyContent: 'center',
  },
  cardEmoji: {
    fontSize: 28,
    marginBottom: 6,
  },
  cardName: {
    fontSize: 13,
    color: COLORS.whiteDim,
    textAlign: 'center',
    fontWeight: '500',
  },
  cardNameSelected: {
    color: COLORS.pinkLight,
    fontWeight: '700',
  },
  checkmark: {
    position: 'absolute',
    top: 8,
    right: 10,
    color: COLORS.pink,
    fontSize: 14,
    fontWeight: '700',
  },
  ctaButton: {
    borderRadius: 30,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: COLORS.pink,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 10,
  },
  ctaGradient: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  ctaText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 1,
  },
  historyLink: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  historyLinkText: {
    color: COLORS.whiteDim,
    fontSize: 15,
  },
  settingsLink: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  settingsLinkText: {
    color: COLORS.whiteFaint,
    fontSize: 13,
  },
});
