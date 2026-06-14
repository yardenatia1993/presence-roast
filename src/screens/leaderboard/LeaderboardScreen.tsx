import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '../../app/navigation/navigationContext';
import { useApp } from '../../app/providers/AppProvider';
import { AppButton } from '../../components/AppButton';
import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';
import { colors, spacing, typography } from '../../constants/theme';
import { getDisplayName } from '../../utils/members';
import { formatDuration } from '../../utils/time';

export function LeaderboardScreen() {
  const navigation = useNavigation();
  const { groups, selectedGroup, selectedGroupId, selectGroup, scores } = useApp();

  const rankedScores = useMemo(
    () => [...scores].sort((left, right) => right.points - left.points),
    [scores],
  );

  return (
    <Screen
      title="Leaderboard"
      subtitle="Presence points go up with clean time and down when the scroll temptation wins."
    >
      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Group</Text>
        <View style={styles.groupButtons}>
          {groups.map((group) => (
            <AppButton
              key={group.id}
              label={group.name}
              onPress={() => selectGroup(group.id)}
              variant={group.id === selectedGroupId ? 'primary' : 'secondary'}
            />
          ))}
        </View>
      </Card>

      <View style={styles.rows}>
        {rankedScores.map((score, index) => (
          <Card key={`${score.groupId}-${score.userId}`} style={styles.row}>
            <Text style={styles.rank}>{index + 1}</Text>
            <View style={styles.person}>
              <Text style={styles.name}>{getDisplayName(score.userId)}</Text>
              <Text style={styles.meta}>
                {formatDuration(score.cleanSeconds)} clean · {score.violations} violations
              </Text>
            </View>
            <Text style={styles.points}>{score.points}</Text>
          </Card>
        ))}
      </View>

      {selectedGroup && rankedScores.length === 0 && (
        <Card style={styles.card}>
          <Text style={styles.emptyText}>No scores yet for {selectedGroup.name}.</Text>
          <AppButton
            label="Start session"
            onPress={() => navigation.replace('CreateSession')}
            variant="secondary"
          />
        </Card>
      )}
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
  groupButtons: {
    gap: spacing.sm,
  },
  rows: {
    gap: spacing.md,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  rank: {
    color: colors.info,
    fontSize: typography.heading,
    fontWeight: '900',
    minWidth: 28,
    textAlign: 'center',
  },
  person: {
    flex: 1,
    gap: spacing.xs,
  },
  name: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: '900',
  },
  meta: {
    color: colors.muted,
    fontSize: typography.small,
    fontWeight: '700',
  },
  points: {
    color: colors.primaryDark,
    fontSize: typography.heading,
    fontWeight: '900',
  },
  emptyText: {
    color: colors.muted,
    fontSize: typography.body,
    lineHeight: 22,
  },
});
