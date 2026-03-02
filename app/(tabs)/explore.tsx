import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { UserCard } from '../../src/components/UserCard';
import { GettoniChip } from '../../src/components/ui/GettoniChip';
import { getFeedUsers, searchUsers } from '../../src/services/users';
import { useAuthStore } from '../../src/stores/authStore';
import { User } from '../../src/types';
import { COLORS, FONT_SIZES, SPACING, RADIUS } from '../../src/constants/theme';

export default function ExploreScreen() {
  const { firebaseUser, profile } = useAuthStore();
  const [users, setUsers] = useState<User[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searching, setSearching] = useState(false);

  const loadFeed = useCallback(async () => {
    if (!firebaseUser) return;
    try {
      const results = await getFeedUsers(
        firebaseUser.uid,
        profile?.learning ?? []
      );
      setUsers(results);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [firebaseUser, profile]);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  async function handleSearch(text: string) {
    setQuery(text);
    if (!text.trim()) {
      loadFeed();
      return;
    }
    setSearching(true);
    try {
      const results = await searchUsers(text.trim().toLowerCase(), firebaseUser!.uid);
      setUsers(results);
    } finally {
      setSearching(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            Ciao, {profile?.displayName?.split(' ')[0] ?? 'Utente'} 👋
          </Text>
          <Text style={styles.subtitle}>Trova qualcuno con cui scambiare</Text>
        </View>
        {profile && <GettoniChip amount={profile.gettoni} size="md" />}
      </View>

      {/* Search bar */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={COLORS.textSecondary} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Cerca una competenza... (es. Chitarra)"
          placeholderTextColor={COLORS.textSecondary}
          value={query}
          onChangeText={handleSearch}
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => handleSearch('')}>
            <Ionicons name="close-circle" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>
        )}
        {searching && <ActivityIndicator size="small" color={COLORS.primary} />}
      </View>

      {/* Lista utenti */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : users.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="search-outline" size={48} color={COLORS.border} />
          <Text style={styles.emptyTitle}>
            {query ? 'Nessun risultato' : 'Nessun utente trovato'}
          </Text>
          <Text style={styles.emptyText}>
            {query
              ? `Nessuno offre ancora "${query}" nella tua zona.`
              : 'Invita amici ad unirsi a SkillSwap!'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={users}
          keyExtractor={(u) => u.uid}
          renderItem={({ item }) => <UserCard user={item} />}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadFeed();
              }}
              tintColor={COLORS.primary}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  greeting: { fontSize: FONT_SIZES.xl, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: FONT_SIZES.sm, color: COLORS.textSecondary, marginTop: 2 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  searchIcon: {},
  searchInput: { flex: 1, fontSize: FONT_SIZES.md, color: COLORS.text },
  list: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xl },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xl },
  emptyTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.md,
  },
  emptyText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 20,
  },
});
