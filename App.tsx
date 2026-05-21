import { NavigationContainer, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';

import { AppNavigator } from './src/navigation/AppNavigator';
import { useFinanceStore } from './src/store/financeStore';
import { getPalette } from './src/constants/theme';

export default function App() {
  const systemScheme = useColorScheme();
  const themeMode = useFinanceStore((state) => state.themeMode);
  const dark = themeMode === 'dark' || (themeMode === 'system' && systemScheme === 'dark');
  const palette = getPalette(dark);
  const navigationTheme = dark ? DarkTheme : DefaultTheme;

  return (
    <NavigationContainer
      theme={{
        ...navigationTheme,
        colors: {
          ...navigationTheme.colors,
          background: palette.background,
          card: palette.surface,
          border: palette.border,
          primary: palette.credit,
          text: palette.text,
        },
      }}
    >
      <StatusBar style={dark ? 'light' : 'dark'} />
      <AppNavigator />
    </NavigationContainer>
  );
}
