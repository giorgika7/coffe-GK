import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import StarField from '../components/StarField';
import { COLORS } from '../constants/colors';
import { CATEGORIES, getApiKey, readCoffeeCup } from '../services/claude';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function UploadScreen() {
  const { category } = useLocalSearchParams<{ category: string }>();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const floatAnim = useRef(new Animated.Value(0)).current;

  const cat = CATEGORIES.find((c) => c.id === category) ?? CATEGORIES[5];

  const pickImage = async (useCamera: boolean) => {
    let result;
    if (useCamera) {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('', 'კამერის წვდომა საჭიროა');
        return;
      }
      result = await ImagePicker.launchCameraAsync({
        base64: true,
        quality: 0.7,
        allowsEditing: true,
        aspect: [1, 1],
      });
    } else {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('', 'გალერეის წვდომა საჭიროა');
        return;
      }
      result = await ImagePicker.launchImageLibraryAsync({
        base64: true,
        quality: 0.7,
        allowsEditing: true,
        aspect: [1, 1],
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
      });
    }

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      setImageBase64(result.assets[0].base64 ?? null);
    }
  };

  const startReading = async () => {
    if (!imageBase64) {
      Alert.alert('', 'გთხოვ, ჯერ ატვირთე ყავის ჭიქის ფოტო');
      return;
    }

    const apiKey = await getApiKey();
    if (!apiKey) {
      Alert.alert('', 'API გასაღები არ არის კონფიგურებული', [
        { text: 'პარამეტრები', onPress: () => router.push('/settings') },
        { text: 'გაუქმება', style: 'cancel' },
      ]);
      return;
    }

    setLoading(true);
    try {
      const result = await readCoffeeCup(imageBase64, category ?? 'general', apiKey);

      // Save to history
      const historyItem = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        category: category ?? 'general',
        imageUri,
        result,
      };
      const existing = await AsyncStorage.getItem('reading_history');
      const history = existing ? JSON.parse(existing) : [];
      history.unshift(historyItem);
      if (history.length > 50) history.pop();
      await AsyncStorage.setItem('reading_history', JSON.stringify(history));

      router.push({
        pathname: '/result',
        params: { result, category: category ?? 'general', imageUri: imageUri ?? '' },
      });
    } catch (err: any) {
      Alert.alert('შეცდომა', err?.message ?? 'მკითხაობა ვერ მოხერხდა');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StarField />
      <LinearGradient
        colors={['#1a0a2e', '#0d0618', '#1a0a2e']}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Back + Title */}
        <Pressable onPress={() => router.back()} style={styles.back}>
          <Text style={styles.backText}>← უკან</Text>
        </Pressable>

        <Text style={styles.title}>ფოტოს ატვირთვა</Text>
        <Text style={styles.categoryBadge}>
          {cat.emoji} {cat.name}
        </Text>
        <Text style={styles.hint}>
          ყავის ჭიქა გადმოაბრუნე, 3 წუთი დაიცადე, შემდეგ გადაიღე სურათი
        </Text>

        {/* Image area */}
        {imageUri ? (
          <View style={styles.imageWrapper}>
            <Image source={{ uri: imageUri }} style={styles.image} />
            <LinearGradient
              colors={['transparent', 'rgba(13,6,24,0.6)']}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
          </View>
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderEmoji}>☕</Text>
            <Text style={styles.placeholderText}>სურათი არ არის არჩეული</Text>
          </View>
        )}

        {/* Buttons */}
        <View style={styles.row}>
          <Pressable style={styles.pickBtn} onPress={() => pickImage(true)}>
            <LinearGradient
              colors={[COLORS.bgCard, COLORS.bgSecondary]}
              style={styles.pickBtnGradient}
            >
              <Text style={styles.pickBtnEmoji}>📷</Text>
              <Text style={styles.pickBtnText}>კამერა</Text>
            </LinearGradient>
          </Pressable>
          <Pressable style={styles.pickBtn} onPress={() => pickImage(false)}>
            <LinearGradient
              colors={[COLORS.bgCard, COLORS.bgSecondary]}
              style={styles.pickBtnGradient}
            >
              <Text style={styles.pickBtnEmoji}>🖼️</Text>
              <Text style={styles.pickBtnText}>გალერეა</Text>
            </LinearGradient>
          </Pressable>
        </View>

        {/* Start Reading */}
        {imageUri && (
          <Pressable
            onPress={startReading}
            disabled={loading}
            style={({ pressed }) => [styles.readBtn, pressed && { opacity: 0.85 }]}
          >
            <LinearGradient
              colors={loading ? ['#555', '#444'] : [COLORS.purple, COLORS.pink]}
              style={styles.readBtnGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.readBtnText}>
                {loading ? '🔮 ვკითხულობ...' : '✨ მკითხაობის დაწყება'}
              </Text>
            </LinearGradient>
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 40 },
  back: { marginBottom: 8 },
  backText: { color: COLORS.whiteDim, fontSize: 15 },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.gold,
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: 1,
  },
  categoryBadge: {
    textAlign: 'center',
    fontSize: 16,
    color: COLORS.pink,
    marginBottom: 12,
    fontWeight: '600',
  },
  hint: {
    textAlign: 'center',
    fontSize: 13,
    color: COLORS.whiteDim,
    marginBottom: 24,
    lineHeight: 20,
    paddingHorizontal: 16,
  },
  imageWrapper: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.purpleLight,
  },
  image: { width: '100%', height: '100%' },
  placeholder: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.whiteFaint,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  placeholderEmoji: { fontSize: 56, marginBottom: 12 },
  placeholderText: { color: COLORS.whiteDim, fontSize: 14 },
  row: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  pickBtn: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.whiteFaint,
  },
  pickBtnGradient: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  pickBtnEmoji: { fontSize: 24, marginBottom: 4 },
  pickBtnText: { color: COLORS.whiteAlpha, fontSize: 13, fontWeight: '500' },
  readBtn: {
    borderRadius: 30,
    overflow: 'hidden',
    shadowColor: COLORS.pink,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 10,
  },
  readBtnGradient: { paddingVertical: 18, alignItems: 'center' },
  readBtnText: { color: COLORS.white, fontSize: 18, fontWeight: '700', letterSpacing: 1 },
});
