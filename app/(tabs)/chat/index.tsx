import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { subscribeToChats } from '../../../src/services/chat';
import { useAuthStore } from '../../../src/stores/authStore';
import { Chat } from '../../../src/types';
import { COLORS, FONT_SIZES, SPACING, RADIUS } from '../../../src/constants/theme';

function timeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'ora';
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}g`;
}

export default function ChatListScreen() {
  const router = useRouter();
  const { firebaseUser, profile } = useAuthStore();
  const [chats, setChats] = useState<Chat[]>([]);

  useEffect(() => {
    if (!firebaseUser) return;
    const unsub = subscribeToChats(firebaseUser.uid, setChats);
    return unsub;
  }, [firebaseUser]);

  function getOtherUser(chat: Chat) {
    const otherId = chat.participants.find((p) => p !== firebaseUser?.uid) ?? '';
    return {
      id: otherId,
      name: chat.participantNames[otherId] ?? 'Utente',
      photo: chat.participantPhotos[otherId] ?? null,
    };
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Messaggi</Text>
      </View>

      {chats.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="chatbubbles-outline" size={56} color={COLORS.border} />
          <Text style={styles.emptyTitle}>Nessun messaggio</Text>
          <Text style={styles.emptyText}>
            Trova qualcuno nell'Esplora e inizia a chattare!
          </Text>
        </View>
      ) : (
        <FlatList
          data={chats}
          keyExtractor={(c) => c.id}
          renderItem={({ item }) => {
            const other = getOtherUser(item);
            const unread = item.unreadCount?.[firebaseUser?.uid ?? ''] ?? 0;
            return (
              <TouchableOpacity
                style={styles.chatRow}
                onPress={() => router.push(`/(tabs)/chat/${item.id}`)}
                activeOpacity={0.7}
              >
                {other.photo ? (
                  <Image source={{ uri: other.photo }} style={styles.avatar} />
                ) : (
                  <View style={[styles.avatar, styles.avatarFallback]}>
                    <Text style={styles.avatarLetter}>
                      {other.name[0]?.toUpperCase()}
                    </Text>
                  </View>
                )}

                <View style={styles.chatInfo}>
                  <View style={styles.chatHeader}>
                    <Text style={styles.chatName}>{other.name}</Text>
                    <Text style={styles.chatTime}>{timeAgo(item.lastMessageAt)}</Text>
                  </View>
                  <Text
                    style={[styles.lastMsg, unread > 0 && styles.lastMsgUnread]}
                    numberOfLines={1}
                  >
                    {item.lastMessage || 'Avvia la conversazione...'}
                  </Text>
                </View>

                {unread > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{unread}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          }}
          contentContainerStyle={{ paddingBottom: SPACING.xl }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  title: { fontSize: FONT_SIZES.xxl, fontWeight: '800', color: COLORS.text },
  chatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  avatar: { width: 52, height: 52, borderRadius: RADIUS.full, marginRight: SPACING.md },
  avatarFallback: {
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: { fontSize: FONT_SIZES.xl, fontWeight: '700', color: COLORS.primary },
  chatInfo: { flex: 1 },
  chatHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 3 },
  chatName: { fontSize: FONT_SIZES.md, fontWeight: '700', color: COLORS.text },
  chatTime: { fontSize: FONT_SIZES.xs, color: COLORS.textSecondary },
  lastMsg: { fontSize: FONT_SIZES.sm, color: COLORS.textSecondary },
  lastMsgUnread: { fontWeight: '700', color: COLORS.text },
  badge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontSize: 11, color: '#fff', fontWeight: '700' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xl },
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
  },
});
