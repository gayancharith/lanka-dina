import { View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { useOscillation, type ColorToken } from '@/components/seasonal/motion';
import { useThemeColors } from '@/hooks/use-theme-colors';

const FLAG_COLORS: ColorToken[] = ['flag-maroon', 'flag-gold', 'flag-green', 'flag-orange'];
const FLAG_COUNT = 8;
const FLAG_SPACING = 24;
const STRING_TOP = 10;
const SWAY_DEGREES = 6;

export function IndependenceBunting({ moving }: { moving: boolean }) {
  const colors = useThemeColors();

  return (
    <>
      <View
        style={{
          position: 'absolute',
          right: 0,
          top: STRING_TOP,
          width: FLAG_COUNT * FLAG_SPACING + 8,
          height: 1,
          backgroundColor: colors['lantern-string'],
          opacity: 0.6,
        }}
      />
      {Array.from({ length: FLAG_COUNT }, (_, index) => (
        <Pennant
          key={index}
          right={10 + index * FLAG_SPACING}
          color={colors[FLAG_COLORS[index % FLAG_COLORS.length]]}
          moving={moving}
          swayMs={3000 + (index % 3) * 600}
          start={((index * 7) % 10) / 5 - 1}
        />
      ))}
    </>
  );
}

type PennantProps = {
  right: number;
  color: string;
  moving: boolean;
  swayMs: number;
  start: number;
};

function Pennant({ right, color, moving, swayMs, start }: PennantProps) {
  const sway = useOscillation(moving, swayMs, start, 0);

  const swayStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${sway.get() * SWAY_DEGREES}deg` }],
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          right,
          top: STRING_TOP,
          width: 0,
          height: 0,
          borderLeftWidth: 8,
          borderRightWidth: 8,
          borderTopWidth: 15,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
          borderTopColor: color,
        },
        { transformOrigin: 'top' },
        swayStyle,
      ]}
    />
  );
}
