import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { COLORS } from '@/constants';
import { BookSessionScreen } from '@/screens/BookSessionScreen';
import { SessionDetailsScreen } from '@/screens/SessionDetailsScreen';
import { SessionsScreen } from '@/screens/SessionsScreen';
import type { SessionsStackParamList } from './types';

const Stack = createNativeStackNavigator<SessionsStackParamList>();

export function SessionsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.navy },
        headerTintColor: COLORS.white,
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: COLORS.background },
      }}
    >
      <Stack.Screen name="Sessions" component={SessionsScreen} options={{ title: 'TutorHub' }} />
      <Stack.Screen name="SessionDetails" component={SessionDetailsScreen} options={{ title: 'Session' }} />
      <Stack.Screen
        name="BookSession"
        component={BookSessionScreen}
        options={{ title: 'Book session', presentation: 'modal' }}
      />
    </Stack.Navigator>
  );
}