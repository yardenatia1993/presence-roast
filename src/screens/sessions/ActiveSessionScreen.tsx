import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '../../app/navigation/navigationContext';
import { useApp } from '../../app/providers/AppProvider';
import { AppButton } from '../../components/AppButton';
import { Card } from '../../components/Card';
import { PillToggle } from '../../components/PillToggle';
import { Screen } from '../../components/Screen';
import { colors, spacing, typography } from '../../constants/theme';
import { getDisplayName } from '../../utils/members';
import { formatDuration, secondsSince } from '../../utils/time';

export function ActiveSessionScreen() {
  const navigation = useNavigation();
  const {
    activeSession,
    groups,
    latestRoast,
    scores,
    user,
    simulateForbiddenAppOpened,
    endActiveSession,
  } = useApp();
  const [selectedAppId, setSelectedAppId] = useState<string | undefined>();
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isRoasting, setIsRoasting] = useState(false);

  const group = useMemo(
    () => groups.find((item) => item.id === activeSession?.groupId) ?? null,
    [activeSession?.groupId, groups],
  );

  useEffect(() => {
    if (!activeSession) {
      return undefined;
    }

    setSelectedAppId(activeSession.forbiddenApps[0]?.id);
    setElapsedSeconds(secondsSince(activeSession.startedAt));
    const timer = setInterval(() => {
      setElapsedSeconds(secondsSince(activeSession.startedAt));
    }, 1000);

    return () => clearInterval(timer);
  }, [activeSession]);

  const userScore = scores.find((score) => score.userId === user?.id);

  const handleRoast = async () => {
    setIsRoasting(true);
    try {
      await simulateForbiddenAppOpened(selectedAppId);
    } finally {
      setIsRoasting(false);
    }
  };

  if (!activeSession || !group) {
    return (
      <Screen
        title="No active session"
        subtitle="Start a quality-time session to begin app accountability."
      >
        <AppButton
          label="Create session"
          onPress={() => navigation.replace('CreateSession')}
        />
      </Screen>
    );
  }

  return (
    <Screen
      title={formatDuration(elapsedSeconds)}
      subtitle={`${group.name} is actively defending attention.`}
    >
      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Members</Text>
        <View style={styles.members}>
          {activeSession.participants.map((memberId) => (
            <View key={memberId} style={styles.memberRow}>
              <Text style={styles.memberName}>{getDisplayName(memberId)}</Text>
              <Text style={styles.memberMeta}>
                {memberId === activeSession.startedBy ? 'Started session' : 'Participant'}
              </Text>
            </View>
          ))}
        </View>
      </Card>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Forbidden apps</Text>
        <View style={styles.pills}>
          {activeSession.forbiddenApps.map((app) => (
            <PillToggle
              key={app.id}
              label={app.displayName}
              onPress={() => setSelectedAppId(app.id)}
              selected={selectedAppId === app.id}
            />
          ))}
        </View>
      </Card>

      {latestRoast && (
        <Card style={styles.roastCard}>
          <Text style={styles.roastLabel}>Latest roast</Text>
          <Text style={styles.roastText}>{latestRoast.message}</Text>
        </Card>
      )}

      <Card style={styles.scoreCard}>
        <Text style={styles.sectionTitle}>Your score</Text>
        <View style={styles.scoreRow}>
          <Text style={styles.scoreValue}>{userScore?.points ?? 100}</Text>
          <Text style={styles.scoreMeta}>
            {userScore?.violations ?? 0} violations · {formatDuration(userScore?.cleanSeconds ?? 0)} clean
          </Text>
        </View>
      </Card>

      <View style={styles.actions}>
        <AppButton
          label="Simulate forbidden app opened"
          loading={isRoasting}
          onPress={handleRoast}
        />
        <AppButton
          label="End session"
          onPress={async () => {
            await endActiveSession();
            navigation.replace('Leaderboard');
          }}
          variant="secondary"
        />
      </View>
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
  members: {
    gap: spacing.sm,
  },
  memberRow: {
    minHeight: 44,
    alignItems: 'center',
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  memberName: {
    color: colors.text,
    flex: 1,
    fontSize: typography.body,
    fontWeight: '800',
  },
  memberMeta: {
    color: colors.muted,
    fontSize: typography.small,
    fontWeight: '700',
  },
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  roastCard: {
    gap: spacing.sm,
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  roastLabel: {
    color: colors.accent,
    fontSize: typography.small,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  roastText: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: '800',
    lineHeight: 23,
  },
  scoreCard: {
    gap: spacing.md,
  },
  scoreRow: {
    alignItems: 'baseline',
    flexDirection: 'row',
    gap: spacing.md,
  },
  scoreValue: {
    color: colors.primaryDark,
    fontSize: 36,
    fontWeight: '900',
  },
  scoreMeta: {
    color: colors.muted,
    flex: 1,
    fontSize: typography.small,
    fontWeight: '800',
  },
  actions: {
    gap: spacing.md,
  },
});
