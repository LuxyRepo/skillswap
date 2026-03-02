import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../src/components/ui/Button';
import { Input } from '../../src/components/ui/Input';
import { SKILL_CATEGORIES } from '../../src/constants/categories';
import { updateUser } from '../../src/services/users';
import { useAuthStore } from '../../src/stores/authStore';
import { COLORS, FONT_SIZES, SPACING, RADIUS } from '../../src/constants/theme';

const STEPS = ['Offro', 'Cerco', 'Posizione'] as const;
type Step = (typeof STEPS)[number];

export default function OnboardingScreen() {
  const router = useRouter();
  const { firebaseUser, refreshProfile } = useAuthStore();

  const [step, setStep] = useState<Step>('Offro');
  const [skills, setSkills] = useState<string[]>([]);
  const [learning, setLearning] = useState<string[]>([]);
  const [city, setCity] = useState('');
  const [customSkill, setCustomSkill] = useState('');
  const [customLearning, setCustomLearning] = useState('');
  const [loading, setLoading] = useState(false);

  const stepIndex = STEPS.indexOf(step);

  function toggleTag(tag: string, list: string[], setList: (l: string[]) => void) {
    setList(list.includes(tag) ? list.filter((t) => t !== tag) : [...list, tag]);
  }

  function addCustom(value: string, list: string[], setList: (l: string[]) => void) {
    const trimmed = value.trim().toLowerCase();
    if (!trimmed || list.includes(trimmed)) return;
    setList([...list, trimmed]);
  }

  async function handleFinish() {
    if (!city.trim()) {
      Alert.alert('Manca la città', 'Inserisci la tua città o CAP per trovare persone vicine.');
      return;
    }
    setLoading(true);
    try {
      await updateUser(firebaseUser!.uid, { skills, learning, city: city.trim() });
      await refreshProfile();
      router.replace('/(tabs)/explore');
    } catch {
      Alert.alert('Errore', 'Impossibile salvare il profilo. Riprova.');
    } finally {
      setLoading(false);
    }
  }

  const currentList = step === 'Offro' ? skills : learning;
  const currentSetList = step === 'Offro' ? setSkills : setLearning;

  return (
    <SafeAreaView style={styles.safe}>
      {/* Progress bar */}
      <View style={styles.progressRow}>
        {STEPS.map((s, i) => (
          <View
            key={s}
            style={[styles.progressDot, i <= stepIndex && styles.progressDotActive]}
          />
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {step !== 'Posizione' ? (
          <>
            <Text style={styles.title}>
              {step === 'Offro' ? '✋ Cosa sai fare?' : '🎯 Cosa vuoi imparare?'}
            </Text>
            <Text style={styles.subtitle}>
              {step === 'Offro'
                ? 'Seleziona le tue competenze. Queste sono ciò che puoi offrire agli altri.'
                : 'Scegli cosa vorresti imparare. Ti mostreremo chi può insegnartelo.'}
            </Text>

            {/* Categoria chips */}
            <View style={styles.tagsGrid}>
              {SKILL_CATEGORIES.map((cat) => {
                const selected = currentList.includes(cat.id);
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[styles.catChip, selected && styles.catChipSelected]}
                    onPress={() => toggleTag(cat.id, currentList, currentSetList)}
                  >
                    <Ionicons
                      name={cat.icon as any}
                      size={18}
                      color={selected ? '#fff' : COLORS.primary}
                    />
                    <Text style={[styles.catLabel, selected && styles.catLabelSelected]}>
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Tag personalizzato */}
            <View style={styles.customRow}>
              <Input
                placeholder="Aggiungi tag personalizzato..."
                value={step === 'Offro' ? customSkill : customLearning}
                onChangeText={step === 'Offro' ? setCustomSkill : setCustomLearning}
                style={{ flex: 1 }}
              />
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => {
                  if (step === 'Offro') {
                    addCustom(customSkill, skills, setSkills);
                    setCustomSkill('');
                  } else {
                    addCustom(customLearning, learning, setLearning);
                    setCustomLearning('');
                  }
                }}
              >
                <Ionicons name="add" size={24} color="#fff" />
              </TouchableOpacity>
            </View>

            {/* Tag selezionati */}
            {currentList.length > 0 && (
              <View style={styles.selectedRow}>
                {currentList.map((tag) => (
                  <TouchableOpacity
                    key={tag}
                    style={styles.selectedTag}
                    onPress={() => toggleTag(tag, currentList, currentSetList)}
                  >
                    <Text style={styles.selectedTagText}>{tag}</Text>
                    <Ionicons name="close" size={14} color={COLORS.primary} />
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        ) : (
          <>
            <Text style={styles.title}>📍 Dove sei?</Text>
            <Text style={styles.subtitle}>
              Inserisci la tua città o CAP. Non mostriamo l'indirizzo esatto — solo la zona.
            </Text>
            <Input
              label="Città o CAP"
              icon="location-outline"
              placeholder="es. Milano oppure 20100"
              value={city}
              onChangeText={setCity}
              autoCapitalize="words"
            />
          </>
        )}

        {/* Navigazione */}
        <View style={styles.navRow}>
          {stepIndex > 0 && (
            <Button
              label="Indietro"
              variant="outline"
              onPress={() => setStep(STEPS[stepIndex - 1])}
              style={{ flex: 1 }}
            />
          )}
          {stepIndex < STEPS.length - 1 ? (
            <Button
              label="Avanti"
              onPress={() => setStep(STEPS[stepIndex + 1])}
              style={{ flex: 1 }}
            />
          ) : (
            <Button
              label="Inizia a Swappare!"
              onPress={handleFinish}
              loading={loading}
              style={{ flex: 1 }}
            />
          )}
        </View>

        {step !== 'Posizione' && (
          <TouchableOpacity onPress={() => setStep(STEPS[stepIndex + 1])} style={styles.skip}>
            <Text style={styles.skipText}>Salta per ora</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  progressRow: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    paddingTop: SPACING.md,
  },
  progressDot: {
    width: 32,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
  },
  progressDotActive: { backgroundColor: COLORS.primary },
  scroll: { padding: SPACING.lg },
  title: { fontSize: FONT_SIZES.xxl, fontWeight: '800', color: COLORS.text, marginBottom: 8 },
  subtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
    lineHeight: 20,
  },
  tagsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: SPACING.md },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  catChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  catLabel: { fontSize: FONT_SIZES.sm, color: COLORS.primary, fontWeight: '600' },
  catLabelSelected: { color: '#fff' },
  customRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  addBtn: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  selectedRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: SPACING.md },
  selectedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.primary + '40',
  },
  selectedTagText: { fontSize: FONT_SIZES.xs, color: COLORS.primary, fontWeight: '600' },
  navRow: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.lg },
  skip: { alignItems: 'center', paddingVertical: SPACING.md },
  skipText: { fontSize: FONT_SIZES.sm, color: COLORS.textSecondary },
});
