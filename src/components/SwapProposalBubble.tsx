import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SwapProposal } from '../types';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../constants/theme';

type Props = {
  proposal: SwapProposal;
  isMine: boolean;
  onAccept: () => void;
  onComplete: () => void;
};

export function SwapProposalBubble({ proposal, isMine, onAccept, onComplete }: Props) {
  const statusColor = {
    pending: COLORS.warning,
    accepted: COLORS.primary,
    completed: COLORS.success,
    cancelled: COLORS.danger,
  }[proposal.status];

  const statusLabel = {
    pending: 'In attesa',
    accepted: 'Accettato',
    completed: 'Completato',
    cancelled: 'Annullato',
  }[proposal.status];

  return (
    <View style={styles.bubble}>
      <View style={styles.header}>
        <Ionicons name="swap-horizontal" size={20} color={COLORS.primary} />
        <Text style={styles.title}>Proposta Swap</Text>
        <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
          <Text style={[styles.statusText, { color: statusColor }]}>{statusLabel}</Text>
        </View>
      </View>

      <Text style={styles.skill}>"{proposal.skill}"</Text>

      <View style={styles.gettoniRow}>
        <Ionicons name="time" size={16} color={COLORS.gettoni} />
        <Text style={styles.gettoni}>
          {proposal.gettoni} Gettone{proposal.gettoni !== 1 ? 'i' : ''}
        </Text>
      </View>

      {/* Azioni */}
      {proposal.status === 'pending' && !isMine && (
        <TouchableOpacity style={styles.acceptBtn} onPress={onAccept}>
          <Ionicons name="checkmark-circle" size={18} color="#fff" />
          <Text style={styles.btnText}>Accetta</Text>
        </TouchableOpacity>
      )}

      {proposal.status === 'accepted' && isMine && (
        <TouchableOpacity style={[styles.acceptBtn, { backgroundColor: COLORS.success }]} onPress={onComplete}>
          <Ionicons name="checkmark-done" size={18} color="#fff" />
          <Text style={styles.btnText}>Paga e Completa</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
    maxWidth: '85%',
    alignSelf: 'center',
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  title: { fontSize: FONT_SIZES.md, fontWeight: '700', color: COLORS.text, flex: 1 },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  statusText: { fontSize: FONT_SIZES.xs, fontWeight: '700' },
  skill: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    marginBottom: SPACING.xs,
    fontStyle: 'italic',
  },
  gettoniRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: SPACING.sm },
  gettoni: { fontSize: FONT_SIZES.sm, color: COLORS.gettoni, fontWeight: '700' },
  acceptBtn: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    marginTop: 4,
  },
  btnText: { color: '#fff', fontWeight: '700', fontSize: FONT_SIZES.sm },
});
