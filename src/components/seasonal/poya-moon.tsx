import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { useGlow, useOscillation } from '@/components/seasonal/motion';
import { TwinklingStar, type StarPlacement } from '@/components/seasonal/twinkling-star';
import { useThemeColors } from '@/hooks/use-theme-colors';

const MOON_SIZE = 30;
const STARS: StarPlacement[] = [
  { right: 104, top: 22, size: 4, periodMs: 3400, start: 0.3 },
  { right: 140, top: 50, size: 3, periodMs: 2800, start: -0.5 },
  { right: 24, top: 64, size: 4, periodMs: 3800, start: 0.8 },
];

export function PoyaMoon({ moving }: { moving: boolean }) {
  const color = useThemeColors()['poya-moon'];
  const glow = useGlow('lantern-glow', 18);
  const pulse = useOscillation(moving, 5000, 0, 1);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: interpolate(pulse.get(), [-1, 1], [0.8, 1]),
  }));

  return (
    <>
      <Animated.View
        style={[
          {
            position: 'absolute',
            right: 34,
            top: 12,
            width: MOON_SIZE,
            height: MOON_SIZE,
            borderRadius: MOON_SIZE / 2,
            backgroundColor: color,
            boxShadow: glow,
          },
          pulseStyle,
        ]}
      />
      {STARS.map((star) => (
        <TwinklingStar key={`${star.right}-${star.top}`} star={star} moving={moving} />
      ))}
    </>
  );
}
