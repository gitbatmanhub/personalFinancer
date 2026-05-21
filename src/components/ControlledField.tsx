import { useEffect, useState } from 'react';
import { Control, Controller, ControllerRenderProps, FieldValues, Path } from 'react-hook-form';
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
      render={({ field, fieldState: { error } }) => (
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
          {numeric ? (
            <NumericInput
              field={field}
              placeholder={placeholder}
              keyboardType={keyboardType}
              placeholderTextColor={colors.muted}
              backgroundColor={colors.surface}
              borderColor={error ? colors.debt : colors.border}
              color={colors.text}
            />
          ) : (
            <TextInput
              onBlur={field.onBlur}
              onChangeText={field.onChange}
              value={field.value === undefined || field.value === null ? '' : String(field.value)}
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
          )}
          {error ? <Text style={[styles.error, { color: colors.debt }]}>{error.message}</Text> : null}
        </View>
      )}
    />
  );
}

interface NumericInputProps<T extends FieldValues> {
  field: ControllerRenderProps<T, Path<T>>;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  placeholderTextColor: string;
  backgroundColor: string;
  borderColor: string;
  color: string;
}

function NumericInput<T extends FieldValues>({
  field,
  placeholder,
  keyboardType,
  placeholderTextColor,
  backgroundColor,
  borderColor,
  color,
}: NumericInputProps<T>) {
  const [draft, setDraft] = useState(() =>
    field.value === undefined || field.value === null ? '' : String(field.value),
  );
  const parsedDraft = parseNumericDraft(draft);

  useEffect(() => {
    const next = field.value === undefined || field.value === null ? '' : String(field.value);
    if (parsedDraft !== field.value && draft !== next) {
      setDraft(next);
    }
  }, [draft, field.value, parsedDraft]);

  return (
    <TextInput
      onBlur={field.onBlur}
      onChangeText={(text) => {
        const next = text.replace(',', '.');
        setDraft(next);
        field.onChange(parseNumericDraft(next));
      }}
      value={draft}
      placeholder={placeholder}
      placeholderTextColor={placeholderTextColor}
      keyboardType={keyboardType}
      style={[styles.input, { backgroundColor, borderColor, color }]}
    />
  );
}

const parseNumericDraft = (value: string) => {
  if (!value.trim()) {
    return 0;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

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
