import { SymbolView } from "expo-symbols";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { Text } from "@/components/text";
import { useThemeColors } from "@/hooks/use-theme-colors";

type MonthHeaderProps = {
  year: number;
  monthName: string;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onToday?: () => void;
};

export function MonthHeader({
  year,
  monthName,
  onPreviousMonth,
  onNextMonth,
  onToday,
}: MonthHeaderProps) {
  const { t } = useTranslation();

  return (
    <View className="flex-row items-center justify-between pl-3 pr-1">
      <View className="flex-row items-baseline gap-1.5">
        <Text className="text-[19px] font-bold tracking-[-0.2px] text-text">
          {monthName}
        </Text>
        <Text className="text-[19px] font-medium text-text-muted">{year}</Text>
      </View>
      <View className="flex-row items-center">
        {onToday && (
          <Pressable
            accessibilityRole="button"
            onPress={onToday}
            className="mr-1 min-h-touch justify-center active:opacity-60"
          >
            <Text className="rounded-pill border border-border px-3 py-1.5 text-[13px] font-semibold text-text">
              {t("calendar.today")}
            </Text>
          </Pressable>
        )}
        <MonthNavButton
          label={t("calendar.previousMonth")}
          symbol="left"
          onPress={onPreviousMonth}
        />
        <MonthNavButton
          label={t("calendar.nextMonth")}
          symbol="right"
          onPress={onNextMonth}
        />
      </View>
    </View>
  );
}

type MonthNavButtonProps = {
  label: string;
  symbol: "left" | "right";
  onPress: () => void;
};

function MonthNavButton({ label, symbol, onPress }: MonthNavButtonProps) {
  const colors = useThemeColors();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="h-11 w-11 items-center justify-center rounded-full active:bg-subtle"
    >
      <SymbolView
        name={{ ios: `chevron.${symbol}`, android: `chevron_${symbol}` }}
        size={20}
        tintColor={colors["text-secondary"]}
      />
    </Pressable>
  );
}
