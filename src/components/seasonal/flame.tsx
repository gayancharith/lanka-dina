import { View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { useGlow, useOscillation } from '@/components/seasonal/motion';
import { useThemeColors } from '@/hooks/use-theme-colors';

type FlameProps = { size: number; moving: boolean; flickerMs: number; start: number };

export function Flame({ size, moving, flickerMs, start }: FlameProps) {
  const colors = useThemeColors();
  const glow = useGlow('flame-inner', size);
  const flicker = useOscillation(moving, flickerMs, start, 0);

  const flickerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(flicker.get(), [-1, 1], [0.8, 1]),
    transform: [{ scaleY: interpolate(flicker.get(), [-1, 1], [0.86, 1.08]) }],
  }));

  return (
    <Animated.View
      style={[
        { width: size, height: size * 1.5, alignItems: 'center', justifyContent: 'flex-end' },
        { transformOrigin: 'bottom' },
        flickerStyle,
      ]}
    >
      <Teardrop size={size} color={colors['flame-outer']} glow={glow} />
      <View style={{ position: 'absolute', bottom: size * 0.12 }}>
        <Teardrop size={size * 0.5} color={colors['flame-inner']} />
      </View>
    </Animated.View>
  );
}

function Teardrop({ size, color, glow }: { size: number; color: string; glow?: string }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderTopRightRadius: 0,
        backgroundColor: color,
        boxShadow: glow,
        transform: [{ rotate: '-45deg' }],
      }}
    />
  );
}
