import {
  PropsWithChildren,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { authService } from '../../services/auth/authService';
import { androidUsageService } from '../../services/androidUsage/androidUsageService';
import { firebaseModeLabel } from '../../services/firebase/firebase';
import { groupService } from '../../services/groups/groupService';
import { notificationService } from '../../services/notifications/notificationService';
import { roastService } from '../../services/roasts/roastService';
import { scoreService } from '../../services/scoring/scoreService';
import { sessionService } from '../../services/sessions/sessionService';
import { textToSpeechService } from '../../services/textToSpeech/textToSpeechService';
import {
  ForbiddenApp,
  Group,
  GroupType,
  HumorStyle,
  RoastEvent,
  Score,
  Session,
  User,
} from '../../types';
import { secondsSince } from '../../utils/time';

interface CreateGroupParams {
  name: string;
  type: GroupType;
  humorStyle: HumorStyle;
}

interface AppContextValue {
  user: User | null;
  groups: Group[];
  selectedGroupId: string | null;
  selectedGroup: Group | null;
  activeSession: Session | null;
  latestRoast: RoastEvent | null;
  roastEvents: RoastEvent[];
  scores: Score[];
  isLoading: boolean;
  error: string | null;
  modeLabel: string;
  login: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateDisplayName: (displayName: string) => Promise<void>;
  selectGroup: (groupId: string) => Promise<void>;
  createGroup: (params: CreateGroupParams) => Promise<Group>;
  joinGroup: (inviteCode: string) => Promise<Group>;
  startSession: (groupId: string, forbiddenApps: ForbiddenApp[]) => Promise<Session>;
  simulateForbiddenAppOpened: (appId?: string) => Promise<RoastEvent | null>;
  endActiveSession: () => Promise<void>;
  refreshScores: (group?: Group | null) => Promise<void>;
  clearError: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

async function loadScores(group: Group | null): Promise<Score[]> {
  if (!group) {
    return [];
  }

  return scoreService.getScoresForGroup(group.id, group.memberIds);
}

export function AppProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [activeSession, setActiveSession] = useState<Session | null>(null);
  const [latestRoast, setLatestRoast] = useState<RoastEvent | null>(null);
  const [roastEvents, setRoastEvents] = useState<RoastEvent[]>([]);
  const [scores, setScores] = useState<Score[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearUserData = useCallback(() => {
    setUser(null);
    setGroups([]);
    setSelectedGroupId(null);
    setActiveSession(null);
    setLatestRoast(null);
    setRoastEvents([]);
    setScores([]);
  }, []);

  const selectedGroup = useMemo(
    () => groups.find((group) => group.id === selectedGroupId) ?? groups[0] ?? null,
    [groups, selectedGroupId],
  );

  const refreshScores = useCallback(async (group: Group | null = selectedGroup) => {
    const nextScores = await loadScores(group);
    setScores(nextScores);
  }, [selectedGroup]);

  const hydrateUserData = useCallback(async (nextUser: User) => {
    const nextGroups = await groupService.listGroupsForUser(nextUser.id);
    const firstGroup = nextGroups[0] ?? null;

    setGroups(nextGroups);
    setSelectedGroupId(firstGroup?.id ?? null);
    setScores(await loadScores(firstGroup));
  }, []);

  useEffect(() => authService.onAuthStateChanged(
    async (nextUser) => {
      if (!nextUser) {
        await androidUsageService.stopWatchingForbiddenApps();
        clearUserData();
        setIsLoading(false);
        return;
      }

      setUser(nextUser);
      await hydrateUserData(nextUser);
      setIsLoading(false);
    },
    (cause) => {
      setError(cause.message);
      setIsLoading(false);
    },
  ), [clearUserData, hydrateUserData]);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const nextUser = await authService.signInWithEmail(email, password);
      setUser(nextUser);
      await hydrateUserData(nextUser);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not sign in.');
    } finally {
      setIsLoading(false);
    }
  }, [hydrateUserData]);

  const signUp = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const nextUser = await authService.signUpWithEmail(email, password);
      setUser(nextUser);
      await hydrateUserData(nextUser);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not create account.');
    } finally {
      setIsLoading(false);
    }
  }, [hydrateUserData]);

  const logout = useCallback(async () => {
    await androidUsageService.stopWatchingForbiddenApps();
    await authService.signOut();
    clearUserData();
  }, [clearUserData]);

  const updateDisplayName = useCallback(async (displayName: string) => {
    if (!user) {
      return;
    }

    const nextUser = await authService.updateDisplayName(user, displayName.trim() || user.displayName);
    setUser(nextUser);
  }, [user]);

  const selectGroup = useCallback(async (groupId: string) => {
    const nextGroup = groups.find((group) => group.id === groupId) ?? null;
    setSelectedGroupId(groupId);
    setScores(await loadScores(nextGroup));
  }, [groups]);

  const createGroup = useCallback(async (params: CreateGroupParams) => {
    if (!user) {
      throw new Error('Sign in before creating a group.');
    }

    const newGroup = await groupService.createGroup({
      ...params,
      ownerId: user.id,
    });
    const nextGroups = [newGroup, ...groups];
    setGroups(nextGroups);
    setSelectedGroupId(newGroup.id);
    setScores(await loadScores(newGroup));
    return newGroup;
  }, [groups, user]);

  const joinGroup = useCallback(async (inviteCode: string) => {
    if (!user) {
      throw new Error('Sign in before joining a group.');
    }

    const joinedGroup = await groupService.joinGroupByInviteCode(inviteCode, user.id);
    const exists = groups.some((group) => group.id === joinedGroup.id);
    const nextGroups = exists
      ? groups.map((group) => (group.id === joinedGroup.id ? joinedGroup : group))
      : [joinedGroup, ...groups];

    setGroups(nextGroups);
    setSelectedGroupId(joinedGroup.id);
    setScores(await loadScores(joinedGroup));
    return joinedGroup;
  }, [groups, user]);

  const startSession = useCallback(async (groupId: string, forbiddenApps: ForbiddenApp[]) => {
    if (!user) {
      throw new Error('Sign in before starting a session.');
    }

    const group = groups.find((item) => item.id === groupId);
    if (!group) {
      throw new Error('Choose a group before starting a session.');
    }

    const session = await sessionService.createSession({
      groupId: group.id,
      startedBy: user.id,
      forbiddenApps,
      participants: group.memberIds,
    });

    setActiveSession(session);
    setSelectedGroupId(group.id);
    setLatestRoast(null);
    await androidUsageService.startWatchingForbiddenApps(forbiddenApps.map((app) => app.packageName));
    await refreshScores(group);
    return session;
  }, [groups, refreshScores, user]);

  const simulateForbiddenAppOpened = useCallback(async (appId?: string) => {
    if (!user || !activeSession) {
      return null;
    }

    const group = groups.find((item) => item.id === activeSession.groupId);
    if (!group) {
      throw new Error('Session group could not be found.');
    }

    const openedApp =
      activeSession.forbiddenApps.find((app) => app.id === appId)
      ?? activeSession.forbiddenApps[0];

    if (!openedApp) {
      throw new Error('No forbidden apps are selected for this session.');
    }

    const event = await roastService.createRoastEvent({
      session: activeSession,
      group,
      offenderUserId: user.id,
      offenderName: user.displayName,
      appName: openedApp.displayName,
    });

    await scoreService.recordViolation(user.id, group.id);
    await notificationService.notifyRoast(event);
    await textToSpeechService.speak(event.message);
    setLatestRoast(event);
    setRoastEvents((current) => [event, ...current]);
    await refreshScores(group);
    return event;
  }, [activeSession, groups, refreshScores, user]);

  const endActiveSession = useCallback(async () => {
    if (!activeSession || !user) {
      return;
    }

    const group = groups.find((item) => item.id === activeSession.groupId) ?? null;
    await sessionService.endSession(activeSession.id);
    await scoreService.addCleanSeconds(user.id, activeSession.groupId, secondsSince(activeSession.startedAt));
    await androidUsageService.stopWatchingForbiddenApps();
    setActiveSession(null);
    setLatestRoast(null);
    await refreshScores(group);
  }, [activeSession, groups, refreshScores, user]);

  const value = useMemo<AppContextValue>(() => ({
    user,
    groups,
    selectedGroupId,
    selectedGroup,
    activeSession,
    latestRoast,
    roastEvents,
    scores,
    isLoading,
    error,
    modeLabel: firebaseModeLabel,
    login,
    signUp,
    logout,
    updateDisplayName,
    selectGroup,
    createGroup,
    joinGroup,
    startSession,
    simulateForbiddenAppOpened,
    endActiveSession,
    refreshScores,
    clearError: () => setError(null),
  }), [
    activeSession,
    createGroup,
    endActiveSession,
    error,
    groups,
    isLoading,
    joinGroup,
    latestRoast,
    login,
    logout,
    refreshScores,
    roastEvents,
    scores,
    selectGroup,
    selectedGroup,
    selectedGroupId,
    simulateForbiddenAppOpened,
    signUp,
    startSession,
    updateDisplayName,
    user,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const value = useContext(AppContext);

  if (!value) {
    throw new Error('useApp must be used inside AppProvider.');
  }

  return value;
}
