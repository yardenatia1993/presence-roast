import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { colors, radii, spacing, typography } from '../constants/theme';

interface PillToggleProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

export function PillToggle({ label, selected, onPress }: PillToggleProps) {
  return (
    <TouchableOpacity
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      activeOpacity={0.8}
      onPress={onPress}
      style={[styles.pill, selected && styles.selected]}
    >
      <Text style={[styles.text, selected && styles.selectedText]}>{selected ? '✓ ' : ''}{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  pill: {
    minHeight: 40,
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
  },
  selected: {
    backgroundColor: colors.successSoft,
    borderColor: colors.primary,
  },
  text: {
    color: colors.text,
    fontSize: typography.small,
    fontWeight: '700',
  },
  selectedText: {
    color: colors.primaryDark,
  },
});
