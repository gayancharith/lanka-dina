import type { ReactNode } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const CONTENT_BOTTOM_SPACING = 24;

type ScreenScrollViewProps = { children: ReactNode; footer?: ReactNode };

export function ScreenScrollView({ children, footer }: ScreenScrollViewProps) {
  const insets = useSafeAreaInsets();
  // Android's tab bar already clears the system navigation bar; padding the footer too leaves an empty band.
  const footerBottomInset = Platform.OS === 'android' ? 0 : insets.bottom;

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="flex-grow"
        contentContainerStyle={{
          paddingTop: insets.top,
          paddingLeft: insets.left,
          paddingRight: insets.right,
          paddingBottom: (footer ? 0 : insets.bottom) + CONTENT_BOTTOM_SPACING,
        }}
      >
        <View className="w-full max-w-[600px] flex-1 self-center">{children}</View>
      </ScrollView>
      {footer && <View style={{ paddingBottom: footerBottomInset }}>{footer}</View>}
    </View>
  );
}
