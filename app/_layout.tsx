import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack   screenOptions={{
        gestureEnabled: true,
      }} >
        
        {/* <Stack.Screen name="initialscreen" options={{ headerShown: false }} /> */}
        <Stack.Screen name="authenticator" options={{ headerShown: false }} />
        <Stack.Screen name="welcome" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ headerShown: false }} />
        <Stack.Screen name="logincompany" options={{ headerShown: false }} />
        <Stack.Screen name="registercompany" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(companyTabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
         <Stack.Screen name="jobdetails" options={{ headerShown: false }} />
         <Stack.Screen name="postJob" options={{ headerShown: false }} />
         <Stack.Screen name="editJob" options={{ headerShown: false }} />
         <Stack.Screen name="viewApplicants" options={{ headerShown: false }} />
         <Stack.Screen name="applicantDetails" options={{ headerShown: false }} />
         <Stack.Screen name="editProfile" options={{ headerShown: false }} />
         <Stack.Screen name="editCompanyProfile" options={{ headerShown: false }} />
         <Stack.Screen name="courseDetails" options={{ headerShown: false }} />
         <Stack.Screen name="postCourse" options={{ headerShown: false }} />
         <Stack.Screen name="editCourse" options={{ headerShown: false }} />
         <Stack.Screen name="courseStudents" options={{ headerShown: false }} />
         <Stack.Screen name="createReward" options={{ headerShown: false }} />

      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
