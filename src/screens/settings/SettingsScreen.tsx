import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useApp } from '../../app/providers/AppProvider';
import { AppButton } from '../../components/AppButton';
import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';
import { TextField } from '../../components/TextField';
import { colors, spacing, typography } from '../../constants/theme';
import { androidUsageService } from '../../services/androidUsage/androidUsageService';
import { textToSpeechService } from '../../services/textToSpeech/textToSpeechService';
import { PermissionStatusInfo } from '../../types';

export function SettingsScreen() {
  const { user, modeLabel, updateDisplayName, logout } = useApp();
  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [usageGranted, setUsageGranted] = useState(false);
  const [ttsAvailable, setTtsAvailable] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadStatuses() {
      const [usageAccess, speech] = await Promise.all([
        androidUsageService.isUsageAccessGranted(),
        textToSpeechService.isAvailable(),
      ]);

      if (mounted) {
        setUsageGranted(usageAccess);
        setTtsAvailable(speech);
      }
    }

    loadStatuses();

    return () => {
      mounted = false;
    };
  }, []);

  const statuses: PermissionStatusInfo[] = [
    {
      key: 'usage',
      label: 'Usage Access permission',
      status: usageGranted ? 'ready' : 'planned',
      detail: usageGranted ? 'Granted by Android settings.' : 'Native UsageStatsManager module is planned.',
    },
    {
      key: 'overlay',
      label: 'Overlay permission',
      status: 'planned',
      detail: 'Reserved for future transparent session UI, not used for blocking.',
    },
    {
      key: 'notifications',
      label: 'Notifications permission',
      status: 'planned',
      detail: 'FCM will be added after Android credentials are configured.',
    },
    {
      key: 'tts',
      label: 'Text-to-Speech availability',
      status: ttsAvailable ? 'ready' : 'planned',
      detail: ttsAvailable ? 'Speech service is available.' : 'Mock TTS fallback is active.',
    },
  ];

  return (
    <Screen
      title="Settings"
      subtitle="Keep permissions explicit and consent-based while the native layer grows up."
    >
      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Profile</Text>
        <TextField
          label="Display name"
          onChangeText={setDisplayName}
          value={displayName}
        />
        <AppButton
          label="Save name"
          onPress={() => updateDisplayName(displayName)}
          variant="secondary"
        />
        <Text style={styles.mode}>{modeLabel}</Text>
      </Card>

      <View style={styles.statusList}>
        {statuses.map((item) => (
          <Card key={item.key} style={styles.statusCard}>
            <View style={styles.statusHeader}>
              <Text style={styles.statusLabel}>{item.label}</Text>
              <Text style={[styles.statusBadge, item.status === 'ready' && styles.readyBadge]}>
                {item.status}
              </Text>
            </View>
            <Text style={styles.statusDetail}>{item.detail}</Text>
            {item.key === 'usage' && (
              <AppButton
                label="Open usage settings"
                onPress={androidUsageService.openUsageAccessSettings}
                variant="secondary"
              />
            )}
          </Card>
        ))}
      </View>

      <AppButton label="Sign out" onPress={logout} variant="danger" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: typography.heading,
    fontWeight: '900',
  },
  mode: {
    color: colors.muted,
    fontSize: typography.small,
    fontWeight: '800',
  },
  statusList: {
    gap: spacing.md,
  },
  statusCard: {
    gap: spacing.md,
  },
  statusHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  statusLabel: {
    color: colors.text,
    flex: 1,
    fontSize: typography.body,
    fontWeight: '900',
  },
  statusBadge: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 8,
    color: colors.muted,
    fontSize: typography.small,
    fontWeight: '900',
    overflow: 'hidden',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    textTransform: 'uppercase',
  },
  readyBadge: {
    backgroundColor: colors.successSoft,
    color: colors.primaryDark,
  },
  statusDetail: {
    color: colors.muted,
    fontSize: typography.small,
    fontWeight: '700',
    lineHeight: 19,
  },
});
