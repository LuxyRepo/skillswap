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
import { loginWithEmail } from '../../src/services/auth';
import { COLORS, FONT_SIZES, SPACING } from '../../src/constants/theme';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  function validate() {
    const e: typeof errors = {};
    if (!email.trim()) e.email = 'Email obbligatoria';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Email non valida';
    if (!password) e.password = 'Password obbligatoria';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleLogin() {
    if (!validate()) return;
    setLoading(true);
    try {
      await loginWithEmail(email.trim(), password);
      router.replace('/(tabs)/explore');
    } catch (err: any) {
      const msg =
        err.code === 'auth/invalid-credential'
          ? 'Email o password non corretti'
          : 'Errore durante il login. Riprova.';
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
          {/* Logo */}
          <View style={styles.logoSection}>
            <View style={styles.logoCircle}>
              <Ionicons name="swap-horizontal" size={40} color="#fff" />
            </View>
            <Text style={styles.appName}>SkillSwap</Text>
            <Text style={styles.tagline}>Scambia competenze, cresci insieme</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <Text style={styles.title}>Bentornato</Text>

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

            <Button
              label="Accedi"
              onPress={handleLogin}
              loading={loading}
              style={styles.btn}
            />

            <View style={styles.registerRow}>
              <Text style={styles.registerText}>Non hai un account? </Text>
              <Link href="/(auth)/register" asChild>
                <TouchableOpacity>
                  <Text style={styles.registerLink}>Registrati</Text>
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
  scroll: { flexGrow: 1, padding: SPACING.lg, justifyContent: 'center' },
  logoSection: { alignItems: 'center', marginBottom: SPACING.xxl },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 10,
  },
  appName: {
    fontSize: FONT_SIZES.xxxl,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  tagline: { fontSize: FONT_SIZES.sm, color: COLORS.textSecondary, marginTop: 4 },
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
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: SPACING.lg,
  },
  registerText: { fontSize: FONT_SIZES.sm, color: COLORS.textSecondary },
  registerLink: { fontSize: FONT_SIZES.sm, color: COLORS.primary, fontWeight: '700' },
});
