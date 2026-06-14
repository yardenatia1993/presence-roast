import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '../../app/navigation/navigationContext';
import { useApp } from '../../app/providers/AppProvider';
import { AppButton } from '../../components/AppButton';
import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';
import { TextField } from '../../components/TextField';
import { colors, spacing, typography } from '../../constants/theme';

export function GroupsScreen() {
  const navigation = useNavigation();
  const {
    groups,
    selectedGroupId,
    selectGroup,
    joinGroup,
    error,
    clearError,
  } = useApp();
  const [inviteCode, setInviteCode] = useState('ROAST42');
  const [joinError, setJoinError] = useState<string | null>(null);

  const handleJoin = async () => {
    clearError();
    setJoinError(null);
    try {
      await joinGroup(inviteCode);
    } catch (cause) {
      setJoinError(cause instanceof Error ? cause.message : 'Could not join group.');
    }
  };

  return (
    <Screen
      title="Your groups"
      subtitle="Pick the people you want to be present with, then start a no-scroll session."
    >
      <View style={styles.actions}>
        <AppButton
          label="Create group"
          onPress={() => navigation.navigate('CreateGroup')}
        />
        <AppButton
          label="Start session"
          onPress={() => navigation.navigate('CreateSession')}
          variant="secondary"
        />
      </View>

      <Card style={styles.joinCard}>
        <Text style={styles.cardTitle}>Join by invite code</Text>
        <TextField
          autoCapitalize="characters"
          label="Invite code"
          onChangeText={setInviteCode}
          value={inviteCode}
        />
        {(joinError || error) && <Text style={styles.error}>{joinError ?? error}</Text>}
        <AppButton label="Join group" onPress={handleJoin} variant="secondary" />
      </Card>

      <View style={styles.groupList}>
        {groups.map((group) => {
          const isSelected = group.id === selectedGroupId;

          return (
            <Card key={group.id} style={[styles.groupCard, isSelected && styles.selectedCard]}>
              <View style={styles.groupHeader}>
                <View style={styles.groupTitleWrap}>
                  <Text style={styles.groupName}>{group.name}</Text>
                  <Text style={styles.groupMeta}>
                    {group.type} · {group.humorStyle} · {group.memberIds.length} members
                  </Text>
                </View>
                <Text style={styles.invite}>{group.inviteCode}</Text>
              </View>
              <View style={styles.groupActions}>
                <AppButton
                  label={isSelected ? 'Selected' : 'Use group'}
                  onPress={() => selectGroup(group.id)}
                  variant={isSelected ? 'primary' : 'secondary'}
                  style={styles.flexButton}
                />
                <AppButton
                  label="Session"
                  onPress={async () => {
                    await selectGroup(group.id);
                    navigation.navigate('CreateSession');
                  }}
                  variant="secondary"
                  style={styles.flexButton}
                />
              </View>
            </Card>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  joinCard: {
    gap: spacing.md,
  },
  cardTitle: {
    color: colors.text,
    fontSize: typography.heading,
    fontWeight: '800',
  },
  error: {
    color: colors.accent,
    fontSize: typography.small,
    fontWeight: '700',
  },
  groupList: {
    gap: spacing.md,
  },
  groupCard: {
    gap: spacing.lg,
  },
  selectedCard: {
    borderColor: colors.primary,
    backgroundColor: colors.successSoft,
  },
  groupHeader: {
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  groupTitleWrap: {
    flex: 1,
    gap: spacing.xs,
  },
  groupName: {
    color: colors.text,
    fontSize: typography.heading,
    fontWeight: '900',
  },
  groupMeta: {
    color: colors.muted,
    fontSize: typography.small,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  invite: {
    alignSelf: 'flex-start',
    color: colors.info,
    fontSize: typography.small,
    fontWeight: '900',
  },
  groupActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  flexButton: {
    flex: 1,
  },
});
