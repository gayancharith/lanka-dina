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
        <ScreenColumn className="flex-1">{children}</ScreenColumn>
      </ScrollView>
      {footer && (
        <View className="w-full items-center" style={{ paddingBottom: footerBottomInset }}>
          <ScreenColumn>{footer}</ScreenColumn>
        </View>
      )}
    </View>
  );
}

function ScreenColumn({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <View
      className={
        className
          ? `w-full max-w-column self-center ${className}`
          : 'w-full max-w-column self-center'
      }
    >
      {children}
    </View>
  );
}
