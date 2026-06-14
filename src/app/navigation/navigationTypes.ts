export type ScreenName =
  | 'Groups'
  | 'CreateGroup'
  | 'CreateSession'
  | 'ActiveSession'
  | 'Leaderboard'
  | 'Settings';

export interface NavigationActions {
  route: ScreenName;
  canGoBack: boolean;
  navigate: (screen: ScreenName) => void;
  replace: (screen: ScreenName) => void;
  goBack: () => void;
}
