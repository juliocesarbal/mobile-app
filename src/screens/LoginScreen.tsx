/** Login del asesor (CU-01) contra MS1 (GraphQL). */
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../store/AuthContext';
import { colors, radius, spacing } from '../theme/theme';
import { AppButton } from '../components/ui';

export function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!email || !password) {
      setError('Ingresa correo y contrasena');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await login(email.trim(), password);
      // La navegacion cambia sola al autenticarse (RootNavigator).
    } catch (e) {
      setError('Credenciales incorrectas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <View style={styles.wrap}>
          <View style={styles.card}>
            <View style={styles.brand}>
              <View style={styles.mark}>
                <Text style={styles.markText}>C</Text>
              </View>
              <View>
                <Text style={styles.brandName}>
                  Courier <Text style={styles.brandBold}>Inteligente</Text>
                </Text>
                <Text style={styles.brandSub}>App del repartidor</Text>
              </View>
            </View>

            <Text style={styles.label}>Correo</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="asesor@courier.com"
              placeholderTextColor={colors.muted}
              autoCapitalize="none"
              keyboardType="email-address"
              autoCorrect={false}
            />

            <Text style={styles.label}>Contrasena</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor={colors.muted}
              secureTextEntry
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <AppButton
              title="Iniciar sesion"
              onPress={submit}
              loading={loading}
              style={styles.submit}
            />
            <Text style={styles.hint}>Solo usuarios con rol ASESOR operan la app.</Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  flex: { flex: 1 },
  wrap: { flex: 1, justifyContent: 'center', padding: spacing.lg },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.xl,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.xl },
  mark: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markText: { color: colors.paper, fontWeight: '800', fontSize: 22 },
  brandName: { fontSize: 20, color: colors.ink, fontWeight: '500' },
  brandBold: { fontWeight: '800' },
  brandSub: { color: colors.muted, fontSize: 13, marginTop: 2 },
  label: { color: colors.ink2, fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: spacing.md },
  input: {
    borderWidth: 1,
    borderColor: colors.line2,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.ink,
    backgroundColor: colors.surface2,
  },
  error: { color: colors.bad, marginTop: spacing.md, fontSize: 13 },
  submit: { marginTop: spacing.lg },
  hint: { color: colors.muted, fontSize: 12, textAlign: 'center', marginTop: spacing.md },
});
