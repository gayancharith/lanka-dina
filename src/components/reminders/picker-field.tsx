import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, Pressable } from 'react-native';

import { Text } from '@/components/text';
import { useThemeColors } from '@/hooks/use-theme-colors';

type PickerFieldProps = {
  mode: 'date' | 'time';
  label: string;
  value: Date;
  minimumDate?: Date;
  onChange: (value: Date) => void;
};

export function PickerField({ mode, label, value, minimumDate, onChange }: PickerFieldProps) {
  const colors = useThemeColors();

  if (Platform.OS !== 'android') {
    return (
      <DateTimePicker
        mode={mode}
        value={value}
        minimumDate={minimumDate}
        accentColor={colors.holiday}
        onValueChange={(_, picked) => onChange(picked)}
      />
    );
  }
  return (
    <AndroidPickerField
      mode={mode}
      label={label}
      value={value}
      minimumDate={minimumDate}
      onChange={onChange}
    />
  );
}

// Android shows the picker as a dialog that opens as soon as it's mounted, so mount it only on tap.
function AndroidPickerField({ mode, label, value, minimumDate, onChange }: PickerFieldProps) {
  const { i18n } = useTranslation();
  const colors = useThemeColors();
  const [open, setOpen] = useState(false);
  const shown = new Intl.DateTimeFormat(
    i18n.language,
    mode === 'date' ? { dateStyle: 'medium' } : { hour: 'numeric', minute: '2-digit' },
  ).format(value);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${shown}`}
        onPress={() => setOpen(true)}
        className="min-h-touch justify-center"
      >
        <Text className="rounded-pill bg-subtle px-3 py-1.5 text-[15px] text-text">{shown}</Text>
      </Pressable>
      {open && (
        <DateTimePicker
          mode={mode}
          value={value}
          minimumDate={minimumDate}
          accentColor={colors.holiday}
          presentation="dialog"
          onValueChange={(_, picked) => {
            setOpen(false);
            onChange(picked);
          }}
          onDismiss={() => setOpen(false)}
        />
      )}
    </>
  );
}
