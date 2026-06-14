import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, typography } from '../../constants/theme';
import { LoginScreen } from '../../screens/auth/LoginScreen';
import { CreateGroupScreen } from '../../screens/groups/CreateGroupScreen';
import { GroupsScreen } from '../../screens/groups/GroupsScreen';
import { LeaderboardScreen } from '../../screens/leaderboard/LeaderboardScreen';
import { ActiveSessionScreen } from '../../screens/sessions/ActiveSessionScreen';
import { CreateSessionScreen } from '../../screens/sessions/CreateSessionScreen';
import { SettingsScreen } from '../../screens/settings/SettingsScreen';
import { useApp } from '../providers/AppProvider';
import { NavigationProvider, useNavigation } from './navigationContext';
import { ScreenName } from './navigationTypes';

const routeTitles: Record<ScreenName, string> = {
  Groups: 'Groups',
  CreateGroup: 'Create group',
  CreateSession: 'Start session',
  ActiveSession: 'Active session',
  Leaderboard: 'Leaderboard',
  Settings: 'Settings',
};

function renderScreen(route: ScreenName) {
  switch (route) {
    case 'CreateGroup':
      return <CreateGroupScreen />;
    case 'CreateSession':
      return <CreateSessionScreen />;
    case 'ActiveSession':
      return <ActiveSessionScreen />;
    case 'Leaderboard':
      return <LeaderboardScreen />;
    case 'Settings':
      return <SettingsScreen />;
    case 'Groups':
    default:
      return <GroupsScreen />;
  }
}

function Shell() {
  const navigation = useNavigation();
  const { activeSession, modeLabel } = useApp();

  const openSessionScreen = () => {
    navigation.replace(activeSession ? 'ActiveSession' : 'CreateSession');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          {navigation.canGoBack ? (
            <TouchableOpacity
              accessibilityRole="button"
              onPress={navigation.goBack}
              style={styles.backButton}
            >
              <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.backSpacer} />
          )}
          <View style={styles.brandWrap}>
            <Text style={styles.brand}>PresenceRoast</Text>
            <Text style={styles.mode}>{modeLabel}</Text>
          </View>
          <View style={styles.backSpacer} />
        </View>
        <Text style={styles.routeTitle}>{routeTitles[navigation.route]}</Text>
      </View>

      <View style={styles.content}>{renderScreen(navigation.route)}</View>

      <View style={styles.tabBar}>
        <TabButton
          label="Groups"
          active={navigation.route === 'Groups' || navigation.route === 'CreateGroup'}
          onPress={() => navigation.replace('Groups')}
        />
        <TabButton
          label="Session"
          active={navigation.route === 'CreateSession' || navigation.route === 'ActiveSession'}
          onPress={openSessionScreen}
        />
        <TabButton
          label="Board"
          active={navigation.route === 'Leaderboard'}
          onPress={() => navigation.replace('Leaderboard')}
        />
        <TabButton
          label="Settings"
          active={navigation.route === 'Settings'}
          onPress={() => navigation.replace('Settings')}
        />
      </View>
    </SafeAreaView>
  );
}

interface TabButtonProps {
  label: string;
  active: boolean;
  onPress: () => void;
}

function TabButton({ label, active, onPress }: TabButtonProps) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.tabButton, active && styles.activeTab]}
    >
      <Text style={[styles.tabText, active && styles.activeTabText]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function AppNavigator() {
  const { user } = useApp();

  if (!user) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <LoginScreen />
      </SafeAreaView>
    );
  }

  return (
    <NavigationProvider>
      <Shell />
    </NavigationProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.surface,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  headerTop: {
    minHeight: 42,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  brandWrap: {
    alignItems: 'center',
    flex: 1,
    gap: spacing.xs,
  },
  brand: {
    color: colors.text,
    fontSize: typography.heading,
    fontWeight: '900',
  },
  mode: {
    color: colors.muted,
    fontSize: typography.small,
    fontWeight: '700',
  },
  routeTitle: {
    color: colors.text,
    fontSize: typography.small,
    fontWeight: '800',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  backButton: {
    minHeight: 36,
    minWidth: 64,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  backText: {
    color: colors.primary,
    fontSize: typography.small,
    fontWeight: '800',
  },
  backSpacer: {
    minWidth: 64,
  },
  content: {
    flex: 1,
  },
  tabBar: {
    minHeight: 68,
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  tabButton: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: colors.successSoft,
  },
  tabText: {
    color: colors.muted,
    fontSize: typography.small,
    fontWeight: '800',
  },
  activeTabText: {
    color: colors.primaryDark,
  },
});
