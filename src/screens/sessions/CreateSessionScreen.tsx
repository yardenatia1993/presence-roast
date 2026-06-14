import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '../../app/navigation/navigationContext';
import { useApp } from '../../app/providers/AppProvider';
import { AppButton } from '../../components/AppButton';
import { Card } from '../../components/Card';
import { PillToggle } from '../../components/PillToggle';
import { Screen } from '../../components/Screen';
import { FORBIDDEN_APPS } from '../../constants/apps';
import { colors, spacing, typography } from '../../constants/theme';

export function CreateSessionScreen() {
  const navigation = useNavigation();
  const {
    groups,
    selectedGroup,
    activeSession,
    selectGroup,
    startSession,
  } = useApp();
  const [groupId, setGroupId] = useState(selectedGroup?.id ?? groups[0]?.id ?? '');
  const [selectedAppIds, setSelectedAppIds] = useState<string[]>(['instagram', 'youtube']);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (selectedGroup?.id) {
      setGroupId(selectedGroup.id);
    }
  }, [selectedGroup?.id]);

  const forbiddenApps = useMemo(
    () => FORBIDDEN_APPS.filter((app) => selectedAppIds.includes(app.id)),
    [selectedAppIds],
  );

  const toggleApp = (appId: string) => {
    setSelectedAppIds((current) => (
      current.includes(appId)
        ? current.filter((id) => id !== appId)
        : [...current, appId]
    ));
  };

  const handleStart = async () => {
    setError(null);
    try {
      await startSession(groupId, forbiddenApps);
      navigation.replace('ActiveSession');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not start session.');
    }
  };

  return (
    <Screen
      title="Start session"
      subtitle="Choose your group, mark the forbidden apps, and let accountability do its tiny dramatic work."
    >
      {activeSession && (
        <Card style={styles.notice}>
          <Text style={styles.noticeTitle}>A session is already active.</Text>
          <AppButton
            label="Open active session"
            onPress={() => navigation.replace('ActiveSession')}
            variant="secondary"
          />
        </Card>
      )}

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Group</Text>
        <View style={styles.groupList}>
          {groups.map((group) => {
            const selected = group.id === groupId;

            return (
              <AppButton
                key={group.id}
                label={`${selected ? 'Selected: ' : ''}${group.name}`}
                onPress={async () => {
                  setGroupId(group.id);
                  await selectGroup(group.id);
                }}
                variant={selected ? 'primary' : 'secondary'}
              />
            );
          })}
        </View>
      </Card>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Forbidden apps</Text>
        <View style={styles.pills}>
          {FORBIDDEN_APPS.map((app) => (
            <PillToggle
              key={app.id}
              label={app.displayName}
              onPress={() => toggleApp(app.id)}
              selected={selectedAppIds.includes(app.id)}
            />
          ))}
        </View>
      </Card>

      {error && <Text style={styles.error}>{error}</Text>}

      <AppButton
        disabled={!groupId || forbiddenApps.length === 0}
        label="Start quality time"
        onPress={handleStart}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  notice: {
    gap: spacing.md,
    backgroundColor: colors.accentSoft,
  },
  noticeTitle: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: '800',
  },
  card: {
    gap: spacing.md,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: typography.heading,
    fontWeight: '900',
  },
  groupList: {
    gap: spacing.sm,
  },
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  error: {
    color: colors.accent,
    fontSize: typography.small,
    fontWeight: '700',
  },
});
