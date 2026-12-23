import type { NavigatorScreenParams } from '@react-navigation/native';

export type SessionsStackParamList = {
  Sessions: undefined;
  SessionDetails: { sessionId: number };
  BookSession: { sessionId: number };
};

export type AppTabParamList = {
  SessionsTab: NavigatorScreenParams<SessionsStackParamList>;
  BookingsTab: undefined;
  ProfileTab: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  App: NavigatorScreenParams<AppTabParamList>;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}