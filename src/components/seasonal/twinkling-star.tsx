import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { useOscillation } from '@/components/seasonal/motion';
import { useThemeColors } from '@/hooks/use-theme-colors';

export type StarPlacement = {
  right: number;
  top: number;
  size: number;
  periodMs: number;
  start: number;
};

export function TwinklingStar({ star, moving }: { star: StarPlacement; moving: boolean }) {
  const color = useThemeColors()['festival-star'];
  const twinkle = useOscillation(moving, star.periodMs, star.start, 0.4);

  const twinkleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(twinkle.get(), [-1, 1], [0.3, 0.95]),
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          right: star.right,
          top: star.top,
          width: star.size,
          height: star.size,
          backgroundColor: color,
          borderRadius: star.size / 5,
          transform: [{ rotate: '45deg' }],
        },
        twinkleStyle,
      ]}
    />
  );
}
