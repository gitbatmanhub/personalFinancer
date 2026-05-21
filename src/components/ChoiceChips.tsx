import { Pressable, StyleSheet, Text, View } from 'react-native';

import { usePalette } from './usePalette';

interface Choice<T extends string> {
  label: string;
  value: T;
}

interface ChoiceChipsProps<T extends string> {
  label: string;
  choices: Choice<T>[];
  value?: T;
  onChange: (value: T) => void;
}

export function ChoiceChips<T extends string>({
  label,
  choices,
  value,
  onChange,
}: ChoiceChipsProps<T>) {
  const colors = usePalette();

  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <View style={styles.chips}>
        {choices.map((choice) => {
          const active = value === choice.value;
          return (
            <Pressable
              key={choice.value}
              onPress={() => onChange(choice.value)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.credit : colors.surface,
                  borderColor: active ? colors.credit : colors.border,
                },
              ]}
            >
              <Text style={[styles.chipLabel, { color: active ? '#ffffff' : colors.text }]}>
                {choice.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  label: { fontSize: 13, fontWeight: '800' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderRadius: 8,
    borderWidth: 1,
    minHeight: 38,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  chipLabel: { fontSize: 13, fontWeight: '800' },
});
