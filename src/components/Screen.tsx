import { PropsWithChildren, ReactNode } from 'react';
import {
  I18nManager,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors, spacing, typography } from '../constants/theme';

interface ScreenProps {
  title?: string;
  subtitle?: string;
  scroll?: boolean;
  footer?: ReactNode;
}

export function Screen({
  children,
  title,
  subtitle,
  scroll = true,
  footer,
}: PropsWithChildren<ScreenProps>) {
  const body = (
    <View style={styles.inner}>
      {(title || subtitle) && (
        <View style={styles.heading}>
          {title && <Text style={styles.title}>{title}</Text>}
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
      )}
      {children}
    </View>
  );

  return (
    <View style={styles.root}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {body}
        </ScrollView>
      ) : (
        body
      )}
      {footer && <View style={styles.footer}>{footer}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  inner: {
    flex: 1,
    gap: spacing.lg,
    padding: spacing.lg,
    writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
  },
  heading: {
    gap: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: typography.title,
    fontWeight: '800',
    lineHeight: 34,
  },
  subtitle: {
    color: colors.muted,
    fontSize: typography.body,
    lineHeight: 22,
  },
  footer: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    padding: spacing.lg,
    backgroundColor: colors.surface,
  },
});
