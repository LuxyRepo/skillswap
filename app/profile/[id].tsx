import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../src/components/ui/Button';
import { GettoniChip } from '../../src/components/ui/GettoniChip';
import { getUser, getUserReviews } from '../../src/services/users';
import { getOrCreateChat } from '../../src/services/chat';
import { useAuthStore } from '../../src/stores/authStore';
import { SKILL_CATEGORIES } from '../../src/constants/categories';
import { User, Review } from '../../src/types';
import { COLORS, FONT_SIZES, SPACING, RADIUS } from '../../src/constants/theme';

function getCategoryLabel(id: string): string {
  return SKILL_CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

export default function PublicProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { firebaseUser, profile: myProfile } = useAuthStore();
  const [user, setUser] = useState<User | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    Promise.all([getUser(id), getUserReviews(id)]).then(([u, r]) => {
      setUser(u);
      setReviews(r);
      setLoading(false);
    });
  }, [id]);

  async function handleOpenChat() {
    if (!firebaseUser || !myProfile || !user) return;
    setChatLoading(true);
    try {
      const chatId = await getOrCreateChat(
        { uid: firebaseUser.uid, displayName: myProfile.displayName, photoURL: myProfile.photoURL },
        { uid: user.uid, displayName: user.displayName, photoURL: user.photoURL }
      );
      router.push(`/(tabs)/chat/${chatId}`);
    } finally {
      setChatLoading(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.center}>
        <Text>Utente non trovato</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Back */}
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>

        {/* Avatar */}
        <View style={styles.avatarSection}>
          {user.photoURL ? (
            <Image source={{ uri: user.photoURL }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <Text style={styles.avatarLetter}>
                {user.displayName?.[0]?.toUpperCase()}
              </Text>
            </View>
          )}

          <Text style={styles.name}>{user.displayName}</Text>

          <View style={styles.metaRow}>
            <Ionicons name="location-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.metaText}>{user.city || 'Posizione non specificata'}</Text>
            {user.isOnline && (
              <>
                <View style={styles.dot} />
                <Text style={[styles.metaText, { color: COLORS.success }]}>Online</Text>
              </>
            )}
          </View>

          {user.reviewCount > 0 && (
            <View style={styles.ratingRow}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Ionicons
                  key={i}
                  name={i < Math.round(user.rating) ? 'star' : 'star-outline'}
                  size={18}
                  color={COLORS.gettoni}
                />
              ))}
              <Text style={styles.ratingText}>
                {user.rating.toFixed(1)} · {user.reviewCount} recensioni
              </Text>
            </View>
          )}
        </View>

        {/* Bio */}
        {user.bio ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Bio</Text>
            <Text style={styles.bio}>{user.bio}</Text>
          </View>
        ) : null}

        {/* Cosa Offre */}
        {user.skills.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Cosa Offre</Text>
            <View style={styles.tagsWrap}>
              {user.skills.map((s) => (
                <View key={s} style={styles.tag}>
                  <Text style={styles.tagText}>{getCategoryLabel(s)}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Cosa Cerca */}
        {user.learning.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Cosa Sta Imparando</Text>
            <View style={styles.tagsWrap}>
              {user.learning.map((s) => (
                <View key={s} style={[styles.tag, styles.tagLearning]}>
                  <Text style={[styles.tagText, styles.tagLearningText]}>
                    {getCategoryLabel(s)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Recensioni */}
        {reviews.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Recensioni</Text>
            {reviews.map((r) => (
              <View key={r.id} style={styles.review}>
                <View style={styles.reviewHeader}>
                  {r.fromUserPhoto ? (
                    <Image source={{ uri: r.fromUserPhoto }} style={styles.reviewAvatar} />
                  ) : (
                    <View style={[styles.reviewAvatar, styles.reviewAvatarFallback]}>
                      <Text style={styles.reviewAvatarLetter}>
                        {r.fromUserName[0]?.toUpperCase()}
                      </Text>
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={styles.reviewName}>{r.fromUserName}</Text>
                    <View style={styles.reviewStars}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Ionicons
                          key={i}
                          name={i < r.rating ? 'star' : 'star-outline'}
                          size={12}
                          color={COLORS.gettoni}
                        />
                      ))}
                    </View>
                  </View>
                </View>
                {r.comment && <Text style={styles.reviewComment}>{r.comment}</Text>}
              </View>
            ))}
          </View>
        )}

        {/* CTA */}
        {firebaseUser?.uid !== user.uid && (
          <Button
            label={`Manda un messaggio a ${user.displayName.split(' ')[0]}`}
            onPress={handleOpenChat}
            loading={chatLoading}
            style={styles.ctaBtn}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  back: { marginBottom: SPACING.md },
  avatarSection: { alignItems: 'center', marginBottom: SPACING.lg },
  avatar: { width: 100, height: 100, borderRadius: 50, marginBottom: SPACING.md },
  avatarFallback: {
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: { fontSize: 40, fontWeight: '800', color: COLORS.primary },
  name: { fontSize: FONT_SIZES.xxl, fontWeight: '800', color: COLORS.text, marginBottom: 6 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: SPACING.sm },
  metaText: { fontSize: FONT_SIZES.sm, color: COLORS.textSecondary },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: COLORS.textSecondary },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingText: { fontSize: FONT_SIZES.sm, color: COLORS.textSecondary, marginLeft: 4 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  cardTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: SPACING.sm,
  },
  bio: { fontSize: FONT_SIZES.md, color: COLORS.text, lineHeight: 22 },
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.full,
  },
  tagText: { fontSize: FONT_SIZES.xs, color: COLORS.primary, fontWeight: '600' },
  tagLearning: { backgroundColor: '#FFE8EC' },
  tagLearningText: { color: COLORS.secondary },
  review: {
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: SPACING.sm,
  },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: 6 },
  reviewAvatar: { width: 32, height: 32, borderRadius: 16 },
  reviewAvatarFallback: {
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewAvatarLetter: { fontSize: FONT_SIZES.sm, fontWeight: '700', color: COLORS.primary },
  reviewName: { fontSize: FONT_SIZES.sm, fontWeight: '700', color: COLORS.text },
  reviewStars: { flexDirection: 'row', gap: 2, marginTop: 2 },
  reviewComment: { fontSize: FONT_SIZES.sm, color: COLORS.textSecondary, lineHeight: 18 },
  ctaBtn: { marginTop: SPACING.md },
});
