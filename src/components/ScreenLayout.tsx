import { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { usePalette } from './usePalette';

interface ScreenLayoutProps extends PropsWithChildren {
  scroll?: boolean;
}

export function ScreenLayout({ children, scroll = true }: ScreenLayoutProps) {
  const colors = usePalette();
  const content = <View style={styles.content}>{children}</View>;

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: colors.background }]}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  content: {
    flex: 1,
    gap: 16,
    paddingHorizontal: 16,
    paddingBottom: 28,
    paddingTop: 12,
  },
});
