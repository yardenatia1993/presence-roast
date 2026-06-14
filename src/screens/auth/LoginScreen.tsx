import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../../app/providers/AppProvider';
import { AppButton } from '../../components/AppButton';
import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';
import { TextField } from '../../components/TextField';
import { colors, spacing, typography } from '../../constants/theme';

export function LoginScreen() {
  const { login, signUp, isLoading, error, modeLabel, clearError } = useApp();
  const [email, setEmail] = useState('moshe@example.com');
  const [password, setPassword] = useState('password123');

  const handleLogin = async () => {
    clearError();
    await login(email, password);
  };

  const handleSignUp = async () => {
    clearError();
    await signUp(email, password);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.keyboard}
    >
      <Screen
        title="PresenceRoast"
        subtitle="Start a quality-time session, stay present, and let the app roast tiny scroll crimes."
      >
        <Card style={styles.card}>
          <View style={styles.modeBadge}>
            <Text style={styles.modeText}>{modeLabel}</Text>
          </View>
          <TextField
            autoCapitalize="none"
            keyboardType="email-address"
            label="Email"
            onChangeText={setEmail}
            value={email}
          />
          <TextField
            label="Password"
            onChangeText={setPassword}
            secureTextEntry
            value={password}
          />
          {error && <Text style={styles.error}>{error}</Text>}
          <AppButton label="Sign in" loading={isLoading} onPress={handleLogin} />
          <AppButton
            label="Create account"
            disabled={isLoading}
            onPress={handleSignUp}
            variant="secondary"
          />
        </Card>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboard: {
    flex: 1,
  },
  card: {
    gap: spacing.lg,
  },
  modeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.successSoft,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  modeText: {
    color: colors.primaryDark,
    fontSize: typography.small,
    fontWeight: '800',
  },
  error: {
    color: colors.accent,
    fontSize: typography.small,
    fontWeight: '700',
  },
});
