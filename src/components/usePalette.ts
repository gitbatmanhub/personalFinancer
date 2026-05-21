import { useColorScheme } from 'react-native';

import { getPalette } from '../constants/theme';
import { useFinanceStore } from '../store/financeStore';

export function usePalette() {
  const systemScheme = useColorScheme();
  const themeMode = useFinanceStore((state) => state.themeMode);
  return getPalette(themeMode === 'dark' || (themeMode === 'system' && systemScheme === 'dark'));
}
