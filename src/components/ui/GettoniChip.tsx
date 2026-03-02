import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';

type Props = {
  amount: number;
  size?: 'sm' | 'md' | 'lg';
};

export function GettoniChip({ amount, size = 'md' }: Props) {
  const fontSize = { sm: FONT_SIZES.xs, md: FONT_SIZES.sm, lg: FONT_SIZES.xl }[size];
  const iconSize = { sm: 12, md: 14, lg: 22 }[size];
  const padding = { sm: 4, md: 6, lg: 10 }[size];

  return (
    <View style={[styles.chip, { paddingHorizontal: padding + 4, paddingVertical: padding }]}>
      <Ionicons name="time" size={iconSize} color={COLORS.gettoni} />
      <Text style={[styles.text, { fontSize }]}>
        {' '}{amount} Gettone{amount !== 1 ? 'i' : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    borderRadius: RADIUS.full,
    alignSelf: 'flex-start',
  },
  text: {
    color: COLORS.gettoni,
    fontWeight: '700',
  },
});
