import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Link, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { GettoniChip } from '../../src/components/ui/GettoniChip';
import { registerWithEmail } from '../../src/services/auth';
import { WELCOME_GETTONI } from '../../src/constants/categories';
import { COLORS, FONT_SIZES, SPACING, RADIUS } from '../../src/constants/theme';

export default function RegisterScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate() {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Nome obbligatorio';
    if (!email.trim()) e.email = 'Email obbligatoria';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Email non valida';
    if (!password) e.password = 'Password obbligatoria';
    else if (password.length < 6) e.password = 'Minimo 6 caratteri';
    if (password !== confirm) e.confirm = 'Le password non coincidono';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleRegister() {
    if (!validate()) return;
    setLoading(true);
    try {
      await registerWithEmail(email.trim(), password, name.trim());
      router.replace('/(auth)/onboarding');
    } catch (err: any) {
      const msg =
        err.code === 'auth/email-already-in-use'
          ? 'Questa email è già registrata'
          : 'Errore durante la registrazione. Riprova.';
      Alert.alert('Errore', msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* Bonus benvenuto */}
          <View style={styles.bonusBanner}>
            <Ionicons name="gift-outline" size={24} color={COLORS.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.bonusTitle}>Bonus di Benvenuto!</Text>
              <Text style={styles.bonusText}>
                Ricevi subito{' '}
                <Text style={{ fontWeight: '800' }}>{WELCOME_GETTONI} Gettoni Tempo</Text>{' '}
                per iniziare a scambiare.
              </Text>
            </View>
            <GettoniChip amount={WELCOME_GETTONI} size="sm" />
          </View>

          {/* Form */}
          <View style={styles.form}>
            <Text style={styles.title}>Crea un account</Text>

            <Input
              label="Nome"
              icon="person-outline"
              placeholder="Il tuo nome"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              error={errors.name}
            />
            <Input
              label="Email"
              icon="mail-outline"
              placeholder="la-tua@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              error={errors.email}
            />
            <Input
              label="Password"
              icon="lock-closed-outline"
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              isPassword
              error={errors.password}
            />
            <Input
              label="Conferma Password"
              icon="lock-closed-outline"
              placeholder="••••••••"
              value={confirm}
              onChangeText={setConfirm}
              isPassword
              error={errors.confirm}
            />

            <Button
              label="Registrati"
              onPress={handleRegister}
              loading={loading}
              style={styles.btn}
            />

            <View style={styles.loginRow}>
              <Text style={styles.loginText}>Hai già un account? </Text>
              <Link href="/(auth)/login" asChild>
                <TouchableOpacity>
                  <Text style={styles.loginLink}>Accedi</Text>
                </TouchableOpacity>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { flexGrow: 1, padding: SPACING.lg },
  bonusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  bonusTitle: { fontSize: FONT_SIZES.sm, fontWeight: '700', color: COLORS.primary },
  bonusText: { fontSize: FONT_SIZES.xs, color: COLORS.text, marginTop: 2 },
  form: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: SPACING.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 4,
  },
  title: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  btn: { marginTop: SPACING.sm },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: SPACING.lg,
  },
  loginText: { fontSize: FONT_SIZES.sm, color: COLORS.textSecondary },
  loginLink: { fontSize: FONT_SIZES.sm, color: COLORS.primary, fontWeight: '700' },
});
