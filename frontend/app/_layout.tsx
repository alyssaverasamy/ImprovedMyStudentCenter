import { ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { UserProvider } from '../services/UserContext';

SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  initialRouteName: "/(tabs)/dashboard"
}

const someTheme = {
  dark: false,
  colors: {
    primary: '#009FBD',
    background: '#f9f9f9',
    card: '#f9f9f9',
    text: 'black',
    border: 'white',
    notification: 'rgb(255, 69, 58)',
  },
};

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <UserProvider>
      <ThemeProvider value={someTheme}>
        <Stack
          screenOptions={{
            headerShown: false, // Disable default header globally
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="myAcademics-tabs/ClassHistoryScreen"
            options={{ headerShown: false }}
          />
        </Stack>
      </ThemeProvider>
    </UserProvider>
  );
}
