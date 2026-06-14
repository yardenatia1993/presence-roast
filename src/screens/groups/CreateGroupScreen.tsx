import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useNavigation } from '../../app/navigation/navigationContext';
import { useApp } from '../../app/providers/AppProvider';
import { AppButton } from '../../components/AppButton';
import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';
import { SegmentedControl } from '../../components/SegmentedControl';
import { TextField } from '../../components/TextField';
import { colors, spacing, typography } from '../../constants/theme';
import { GroupType, HumorStyle } from '../../types';

const groupTypeOptions: Array<{ label: string; value: GroupType }> = [
  { label: 'Couple', value: 'couple' },
  { label: 'Family', value: 'family' },
  { label: 'Friends', value: 'friends' },
];

const humorOptions: Array<{ label: string; value: HumorStyle }> = [
  { label: 'Gentle', value: 'gentle' },
  { label: 'Funny', value: 'funny' },
  { label: 'Savage', value: 'savage' },
  { label: 'Army', value: 'army' },
  { label: 'Mom-mode', value: 'mom-mode' },
];

export function CreateGroupScreen() {
  const navigation = useNavigation();
  const { createGroup } = useApp();
  const [name, setName] = useState('Coffee table treaty');
  const [type, setType] = useState<GroupType>('couple');
  const [humorStyle, setHumorStyle] = useState<HumorStyle>('funny');
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    setError(null);
    try {
      await createGroup({ name, type, humorStyle });
      navigation.replace('Groups');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not create group.');
    }
  };

  return (
    <Screen
      title="Create group"
      subtitle="Set the vibe for the people who are allowed to lovingly judge each other."
    >
      <Card style={styles.card}>
        <TextField
          label="Group name"
          onChangeText={setName}
          value={name}
        />
        <SegmentedControl
          label="Group type"
          onChange={setType}
          options={groupTypeOptions}
          value={type}
        />
        <SegmentedControl
          label="Humor style"
          onChange={setHumorStyle}
          options={humorOptions}
          value={humorStyle}
        />
        {error && <Text style={styles.error}>{error}</Text>}
        <AppButton label="Save group" onPress={handleSave} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.lg,
  },
  error: {
    color: colors.accent,
    fontSize: typography.small,
    fontWeight: '700',
  },
});
