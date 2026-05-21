import { Control, Controller, FieldValues, Path } from 'react-hook-form';
import { KeyboardTypeOptions, StyleSheet, Text, TextInput, View } from 'react-native';

import { usePalette } from './usePalette';

interface ControlledFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  numeric?: boolean;
}

export function ControlledField<T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  keyboardType,
  numeric,
}: ControlledFieldProps<T>) {
  const colors = usePalette();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onBlur, onChange, value }, fieldState: { error } }) => (
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
          <TextInput
            onBlur={onBlur}
            onChangeText={(text) => onChange(numeric ? Number(text.replace(',', '.')) : text)}
            value={value === undefined || value === null ? '' : String(value)}
            placeholder={placeholder}
            placeholderTextColor={colors.muted}
            keyboardType={keyboardType}
            style={[
              styles.input,
              {
                backgroundColor: colors.surface,
                borderColor: error ? colors.debt : colors.border,
                color: colors.text,
              },
            ]}
          />
          {error ? <Text style={[styles.error, { color: colors.debt }]}>{error.message}</Text> : null}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  field: { gap: 7 },
  label: { fontSize: 13, fontWeight: '800' },
  input: {
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 16,
    minHeight: 48,
    paddingHorizontal: 12,
  },
  error: { fontSize: 12, fontWeight: '700' },
});
