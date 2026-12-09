import { View } from 'react-native';

import { TwinklingStar, type StarPlacement } from '@/components/seasonal/twinkling-star';
import { useThemeColors } from '@/hooks/use-theme-colors';

const MOON_SIZE = 30;
const STARS: StarPlacement[] = [
  { right: 96, top: 14, size: 6, periodMs: 2600, start: -0.6 },
  { right: 128, top: 40, size: 5, periodMs: 3200, start: 0.4 },
  { right: 162, top: 18, size: 4, periodMs: 2900, start: 0.9 },
  { right: 82, top: 58, size: 4, periodMs: 3600, start: -0.2 },
  { right: 20, top: 62, size: 5, periodMs: 2400, start: 0.1 },
];

export function CrescentAndStars({ moving }: { moving: boolean }) {
  const colors = useThemeColors();

  return (
    <>
      <View
        style={{ position: 'absolute', right: 34, top: 12, width: MOON_SIZE, height: MOON_SIZE }}
      >
        <View
          style={{
            width: MOON_SIZE,
            height: MOON_SIZE,
            borderRadius: MOON_SIZE / 2,
            backgroundColor: colors.crescent,
          }}
        />
        <View
          style={{
            position: 'absolute',
            left: -9,
            top: -3,
            width: MOON_SIZE - 2,
            height: MOON_SIZE - 2,
            borderRadius: (MOON_SIZE - 2) / 2,
            backgroundColor: colors.background,
          }}
        />
      </View>
      {STARS.map((star) => (
        <TwinklingStar key={`${star.right}-${star.top}`} star={star} moving={moving} />
      ))}
    </>
  );
}
