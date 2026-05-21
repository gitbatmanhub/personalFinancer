import { Pressable, StyleSheet, Text, View } from 'react-native';

import { usePalette } from './usePalette';

interface ColorSwatchesProps {
  colors: string[];
  value: string;
  onChange: (value: string) => void;
}

export function ColorSwatches({ colors: choices, value, onChange }: ColorSwatchesProps) {
  const colors = usePalette();

  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: colors.text }]}>Color</Text>
      <View style={styles.row}>
        {choices.map((choice) => (
          <Pressable
            accessibilityLabel={`Color ${choice}`}
            key={choice}
            onPress={() => onChange(choice)}
            style={[
              styles.swatch,
              {
                backgroundColor: choice,
                borderColor: value === choice ? colors.text : colors.border,
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  label: { fontSize: 13, fontWeight: '800' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  swatch: { borderRadius: 8, borderWidth: 3, height: 38, width: 38 },
});
