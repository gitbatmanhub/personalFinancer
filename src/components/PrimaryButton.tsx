import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text } from 'react-native';

import { usePalette } from './usePalette';

interface PrimaryButtonProps {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  tone?: 'primary' | 'danger' | 'ghost';
  disabled?: boolean;
}

export function PrimaryButton({
  label,
  icon,
  onPress,
  tone = 'primary',
  disabled,
}: PrimaryButtonProps) {
  const colors = usePalette();
  const backgroundColor =
    tone === 'danger' ? colors.debt : tone === 'ghost' ? colors.elevated : colors.credit;
  const textColor = tone === 'ghost' ? colors.text : '#ffffff';

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor, opacity: disabled ? 0.45 : pressed ? 0.82 : 1 },
      ]}
    >
      {icon ? <Ionicons name={icon} size={18} color={textColor} /> : null}
      <Text style={[styles.label, { color: textColor }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 46,
    alignItems: 'center',
    borderRadius: 8,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  label: { fontSize: 15, fontWeight: '700' },
});
