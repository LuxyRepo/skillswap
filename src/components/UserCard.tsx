import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { User } from '../types';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../constants/theme';

type Props = {
  user: User;
};

export function UserCard({ user }: Props) {
  const router = useRouter();

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/profile/${user.uid}`)}
      activeOpacity={0.9}
    >
      {/* Avatar + info */}
      <View style={styles.header}>
        <View style={styles.avatarWrap}>
          {user.photoURL ? (
            <Image source={{ uri: user.photoURL }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <Text style={styles.avatarLetter}>
                {user.displayName?.[0]?.toUpperCase() ?? '?'}
              </Text>
            </View>
          )}
          {user.isOnline && <View style={styles.onlineDot} />}
        </View>

        <View style={styles.info}>
          <Text style={styles.name}>{user.displayName}</Text>
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={12} color={COLORS.textSecondary} />
            <Text style={styles.city}>{user.city || 'Posizione non indicata'}</Text>
          </View>
          {user.reviewCount > 0 && (
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={13} color={COLORS.gettoni} />
              <Text style={styles.rating}>
                {user.rating.toFixed(1)} ({user.reviewCount})
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Competenze offerte */}
      {user.skills.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Offro</Text>
          <View style={styles.tagRow}>
            {user.skills.slice(0, 4).map((skill) => (
              <View key={skill} style={styles.tag}>
                <Text style={styles.tagText}>{skill}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Vuole imparare */}
      {user.learning.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Cerco</Text>
          <View style={styles.tagRow}>
            {user.learning.slice(0, 3).map((tag) => (
              <View key={tag} style={[styles.tag, styles.tagLearning]}>
                <Text style={[styles.tagText, styles.tagLearningText]}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  header: { flexDirection: 'row', marginBottom: SPACING.sm },
  avatarWrap: { position: 'relative', marginRight: SPACING.md },
  avatar: { width: 56, height: 56, borderRadius: RADIUS.full },
  avatarFallback: {
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: { fontSize: FONT_SIZES.xl, fontWeight: '700', color: COLORS.primary },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.success,
    borderWidth: 2,
    borderColor: COLORS.card,
  },
  info: { flex: 1, justifyContent: 'center' },
  name: { fontSize: FONT_SIZES.lg, fontWeight: '700', color: COLORS.text, marginBottom: 2 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 2, marginBottom: 2 },
  city: { fontSize: FONT_SIZES.xs, color: COLORS.textSecondary },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  rating: { fontSize: FONT_SIZES.xs, color: COLORS.text, fontWeight: '600' },
  section: { marginTop: SPACING.xs },
  sectionLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  tagText: { fontSize: FONT_SIZES.xs, color: COLORS.primary, fontWeight: '600' },
  tagLearning: { backgroundColor: '#FFE8EC' },
  tagLearningText: { color: COLORS.secondary },
});
