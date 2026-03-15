import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import StarField from '../components/StarField';
import { COLORS } from '../constants/colors';
import { getApiKey, saveApiKey } from '../services/claude';

export default function SettingsScreen() {
  const { category } = useLocalSearchParams<{ category?: string }>();
  const [apiKey, setApiKey] = useState('');
  const [saved, setSaved] = useState(false);
  const [hasKey, setHasKey] = useState(false);

  useEffect(() => {
    getApiKey().then((k) => {
      if (k) {
        setHasKey(true);
        setApiKey('•'.repeat(20));
      }
    });
  }, []);

  const handleSave = async () => {
    const trimmed = apiKey.trim();
    if (!trimmed || trimmed.startsWith('•')) {
      Alert.alert('', 'გთხოვ, შეიყვანე ახალი API გასაღები');
      return;
    }
    await saveApiKey(trimmed);
    setSaved(true);
    setHasKey(true);
    setTimeout(() => setSaved(false), 2000);
    if (category) {
      router.replace({ pathname: '/upload', params: { category } });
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
        <Pressable onPress={() => router.back()} style={styles.back}>
          <Text style={styles.backText}>← უკან</Text>
        </Pressable>

        <Text style={styles.title}>⚙️ პარამეტრები</Text>

        <View style={styles.card}>
          <LinearGradient
            colors={['rgba(30,15,53,0.95)', 'rgba(13,6,24,0.95)']}
            style={styles.cardGradient}
          >
            <Text style={styles.label}>Anthropic API გასაღები</Text>
            <Text style={styles.desc}>
              Claude AI-ის გამოსაყენებლად საჭიროა API გასაღები.{'\n'}
              მიიღე console.anthropic.com-ზე.
            </Text>
            <TextInput
              value={apiKey}
              onChangeText={(t) => {
                setApiKey(t);
                setSaved(false);
              }}
              onFocus={() => {
                if (apiKey.startsWith('•')) setApiKey('');
              }}
              placeholder="sk-ant-..."
              placeholderTextColor={COLORS.whiteFaint}
              secureTextEntry
              style={styles.input}
              autoCorrect={false}
              autoCapitalize="none"
            />

            <Pressable onPress={handleSave} style={styles.saveBtn}>
              <LinearGradient
                colors={saved ? ['#2e7d32', '#43a047'] : [COLORS.purple, COLORS.pink]}
                style={styles.saveBtnGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.saveBtnText}>
                  {saved ? '✅ შენახულია!' : '💾 შენახვა'}
                </Text>
              </LinearGradient>
            </Pressable>

            {hasKey && (
              <Text style={styles.hasKeyText}>✓ API გასაღები კონფიგურებულია</Text>
            )}
          </LinearGradient>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>🔮 ყავის მკითხე</Text>
          <Text style={styles.infoText}>
            ეს აპლიკაცია იყენებს Claude AI-ს ყავის ჭიქის სურათების
            გასაანალიზებლად და მისტიკური ინტერპრეტაციების შესაქმნელად.{'\n\n'}
            ✦ API გასაღები შენახულია უსაფრთხოდ{'\n'}
            ✦ სურათები მხოლოდ ანალიზისთვის იგზავნება{'\n'}
            ✦ ისტორია ინახება მხოლოდ მოწყობილობაზე
          </Text>
        </View>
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
    marginBottom: 24,
    letterSpacing: 1,
  },
  card: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.goldAlpha,
  },
  cardGradient: { padding: 20 },
  label: {
    color: COLORS.gold,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
  },
  desc: {
    color: COLORS.whiteDim,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 16,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 12,
    padding: 14,
    color: COLORS.whiteAlpha,
    fontSize: 15,
    borderWidth: 1,
    borderColor: COLORS.whiteFaint,
    marginBottom: 16,
    fontFamily: 'monospace',
  },
  saveBtn: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  saveBtnGradient: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveBtnText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
  hasKeyText: {
    color: '#81c784',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 10,
  },
  infoCard: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.whiteFaint,
    backgroundColor: 'rgba(30,15,53,0.5)',
  },
  infoTitle: {
    color: COLORS.gold,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 10,
  },
  infoText: {
    color: COLORS.whiteDim,
    fontSize: 13,
    lineHeight: 22,
  },
});
