import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getTransactions } from '../../src/services/wallet';
import { useAuthStore } from '../../src/stores/authStore';
import { Transaction } from '../../src/types';
import { COLORS, FONT_SIZES, SPACING, RADIUS } from '../../src/constants/theme';

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString('it-IT', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function WalletScreen() {
  const { firebaseUser, profile, refreshProfile } = useAuthStore();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    if (!firebaseUser) return;
    const txns = await getTransactions(firebaseUser.uid);
    setTransactions(txns);
    setLoading(false);
    setRefreshing(false);
  }

  useEffect(() => {
    load();
  }, [firebaseUser]);

  const renderTransaction = ({ item }: { item: Transaction }) => {
    const isPositive = item.amount > 0;
    return (
      <View style={styles.txRow}>
        <View style={[styles.txIcon, { backgroundColor: isPositive ? '#E8FBF2' : '#FFF0F0' }]}>
          <Ionicons
            name={isPositive ? 'arrow-down' : 'arrow-up'}
            size={18}
            color={isPositive ? COLORS.success : COLORS.danger}
          />
        </View>
        <View style={styles.txInfo}>
          <Text style={styles.txDesc}>{item.description}</Text>
          {item.otherUserName && (
            <Text style={styles.txUser}>
              {isPositive ? 'Da' : 'A'} {item.otherUserName}
            </Text>
          )}
          <Text style={styles.txDate}>{formatDate(item.createdAt)}</Text>
        </View>
        <View style={styles.txAmount}>
          <Ionicons name="time" size={14} color={isPositive ? COLORS.success : COLORS.danger} />
          <Text style={[styles.txAmountText, { color: isPositive ? COLORS.success : COLORS.danger }]}>
            {isPositive ? '+' : ''}{item.amount}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Saldo */}
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Saldo Gettoni Tempo</Text>
        <View style={styles.balanceRow}>
          <Ionicons name="time" size={40} color={COLORS.gettoni} />
          <Text style={styles.balanceAmount}>{profile?.gettoni ?? 0}</Text>
        </View>
        <Text style={styles.balanceSub}>
          1 Gettone = 1 ora della tua competenza
        </Text>

        {/* Statistiche */}
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {transactions.filter((t) => t.amount > 0).length}
            </Text>
            <Text style={styles.statLabel}>Swap ricevuti</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {transactions.filter((t) => t.amount < 0).length}
            </Text>
            <Text style={styles.statLabel}>Swap pagati</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {transactions
                .filter((t) => t.amount > 0)
                .reduce((s, t) => s + t.amount, 0)}
            </Text>
            <Text style={styles.statLabel}>Tot. guadagnati</Text>
          </View>
        </View>
      </View>

      {/* Storico */}
      <Text style={styles.sectionTitle}>Storico Transazioni</Text>

      {loading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: SPACING.xl }} />
      ) : transactions.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="receipt-outline" size={48} color={COLORS.border} />
          <Text style={styles.emptyText}>Nessuna transazione ancora.</Text>
          <Text style={styles.emptySubText}>
            Inizia a scambiare competenze per vedere lo storico qui.
          </Text>
        </View>
      ) : (
        <FlatList
          data={transactions}
          keyExtractor={(t) => t.id}
          renderItem={renderTransaction}
          contentContainerStyle={{ paddingBottom: SPACING.xl }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                refreshProfile();
                load();
              }}
              tintColor={COLORS.primary}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  balanceCard: {
    margin: SPACING.lg,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    alignItems: 'center',
  },
  balanceLabel: { fontSize: FONT_SIZES.sm, color: 'rgba(255,255,255,0.8)', marginBottom: SPACING.sm },
  balanceRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  balanceAmount: {
    fontSize: 64,
    fontWeight: '800',
    color: '#fff',
    lineHeight: 72,
  },
  balanceSub: { fontSize: FONT_SIZES.xs, color: 'rgba(255,255,255,0.7)', marginTop: 4, marginBottom: SPACING.lg },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    width: '100%',
  },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: FONT_SIZES.xl, fontWeight: '800', color: '#fff' },
  statLabel: { fontSize: FONT_SIZES.xs, color: 'rgba(255,255,255,0.7)', marginTop: 2, textAlign: 'center' },
  statDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.2)' },
  sectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: SPACING.md,
  },
  txIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txInfo: { flex: 1 },
  txDesc: { fontSize: FONT_SIZES.sm, fontWeight: '600', color: COLORS.text },
  txUser: { fontSize: FONT_SIZES.xs, color: COLORS.textSecondary, marginTop: 1 },
  txDate: { fontSize: FONT_SIZES.xs, color: COLORS.textSecondary, marginTop: 1 },
  txAmount: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  txAmountText: { fontSize: FONT_SIZES.lg, fontWeight: '800' },
  empty: { alignItems: 'center', padding: SPACING.xl },
  emptyText: { fontSize: FONT_SIZES.md, fontWeight: '700', color: COLORS.text, marginTop: SPACING.md },
  emptySubText: { fontSize: FONT_SIZES.sm, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4 },
});
