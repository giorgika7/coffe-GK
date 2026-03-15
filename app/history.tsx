import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import StarField from '../components/StarField';
import { COLORS } from '../constants/colors';
import { CATEGORIES } from '../services/claude';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface HistoryItem {
  id: string;
  date: string;
  category: string;
  imageUri: string | null;
  result: string;
}

export default function HistoryScreen() {
  const [items, setItems] = useState<HistoryItem[]>([]);

  useFocusEffect(
    useCallback(() => {
      AsyncStorage.getItem('reading_history').then((raw) => {
        if (raw) setItems(JSON.parse(raw));
      });
    }, [])
  );

  const clearAll = () => {
    Alert.alert('ისტორიის გასუფთავება', 'ნამდვილად გინდა ყველა ჩანაწერის წაშლა?', [
      { text: 'გაუქმება', style: 'cancel' },
      {
        text: 'წაშლა',
        style: 'destructive',
        onPress: async () => {
          await AsyncStorage.removeItem('reading_history');
          setItems([]);
        },
      },
    ]);
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return `${d.getDate().toString().padStart(2, '0')}.${(d.getMonth() + 1)
      .toString()
      .padStart(2, '0')}.${d.getFullYear()} — ${d
      .getHours()
      .toString()
      .padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
  };

  const renderItem = ({ item }: { item: HistoryItem }) => {
    const cat = CATEGORIES.find((c) => c.id === item.category) ?? CATEGORIES[5];
    const preview = item.result.slice(0, 120) + (item.result.length > 120 ? '...' : '');

    return (
      <Pressable
        onPress={() =>
          router.push({
            pathname: '/result',
            params: {
              result: item.result,
              category: item.category,
              imageUri: item.imageUri ?? '',
            },
          })
        }
        style={styles.card}
      >
        <LinearGradient
          colors={['rgba(30,15,53,0.95)', 'rgba(13,6,24,0.95)']}
          style={styles.cardGradient}
        >
          <View style={styles.cardRow}>
            {item.imageUri ? (
              <Image source={{ uri: item.imageUri }} style={styles.thumb} />
            ) : (
              <View style={styles.thumbPlaceholder}>
                <Text style={{ fontSize: 24 }}>☕</Text>
              </View>
            )}
            <View style={styles.cardContent}>
              <Text style={styles.catLabel}>
                {cat.emoji} {cat.name}
              </Text>
              <Text style={styles.dateText}>{formatDate(item.date)}</Text>
              <Text style={styles.previewText}>{preview}</Text>
            </View>
          </View>
        </LinearGradient>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <StarField />
      <LinearGradient
        colors={['#1a0a2e', '#0d0618', '#1a0a2e']}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.back}>
          <Text style={styles.backText}>← უკან</Text>
        </Pressable>
        <Text style={styles.title}>📜 ჩემი მკითხაობები</Text>
        {items.length > 0 && (
          <Pressable onPress={clearAll}>
            <Text style={styles.clearText}>გასუფთავება</Text>
          </Pressable>
        )}
      </View>

      {items.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>🔮</Text>
          <Text style={styles.emptyText}>მკითხაობები ჯერ არ გაქვს</Text>
          <Pressable onPress={() => router.replace('/')} style={styles.startBtn}>
            <LinearGradient
              colors={[COLORS.purple, COLORS.pink]}
              style={styles.startBtnGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.startBtnText}>✨ დაიწყე</Text>
            </LinearGradient>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  back: {},
  backText: { color: COLORS.whiteDim, fontSize: 15 },
  title: { fontSize: 20, fontWeight: '700', color: COLORS.gold, flex: 1, textAlign: 'center' },
  clearText: { color: COLORS.rose, fontSize: 13 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 60 },
  emptyEmoji: { fontSize: 64, marginBottom: 16 },
  emptyText: { color: COLORS.whiteDim, fontSize: 16, marginBottom: 24 },
  startBtn: { borderRadius: 30, overflow: 'hidden' },
  startBtnGradient: { paddingHorizontal: 32, paddingVertical: 14 },
  startBtnText: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  list: { paddingHorizontal: 16, paddingBottom: 40, gap: 12 },
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.whiteFaint,
  },
  cardGradient: { padding: 14 },
  cardRow: { flexDirection: 'row', gap: 12 },
  thumb: { width: 72, height: 72, borderRadius: 10 },
  thumbPlaceholder: {
    width: 72,
    height: 72,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: { flex: 1 },
  catLabel: { color: COLORS.pink, fontSize: 13, fontWeight: '700', marginBottom: 2 },
  dateText: { color: COLORS.whiteDim, fontSize: 11, marginBottom: 6 },
  previewText: { color: COLORS.whiteAlpha, fontSize: 12, lineHeight: 18 },
});
