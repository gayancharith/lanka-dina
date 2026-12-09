import { useColorScheme, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { useGlow, useOscillation, type ColorToken } from '@/components/seasonal/motion';
import { useThemeColors } from '@/hooks/use-theme-colors';
import { createSeededRandom } from '@/utils/seeded-random';

const LANTERN_COLORS: ColorToken[] = [
  'lantern-blue',
  'lantern-yellow',
  'lantern-red',
  'lantern-white',
  'lantern-orange',
];
const RIGHT_OFFSETS = [190, 146, 106, 62, 22];
const STRING_LENGTHS = [18, 34, 10, 26, 14];
const SWAY_DEGREES = 5;
const GLOW_PULSE_MS = 2600;

type Lantern = {
  color: ColorToken;
  right: number;
  stringLength: number;
  swayMs: number;
  start: number;
};

function createLanterns(): Lantern[] {
  const random = createSeededRandom(7);
  return LANTERN_COLORS.map((color, index) => ({
    color,
    right: RIGHT_OFFSETS[index],
    stringLength: STRING_LENGTHS[index],
    swayMs: (3.2 + random() * 1.6) * 1000,
    start: random() * 2 - 1,
  }));
}

export function VesakLanterns({ moving }: { moving: boolean }) {
  return createLanterns().map((lantern) => (
    <HangingLantern key={lantern.color} lantern={lantern} moving={moving} />
  ));
}

function HangingLantern({ lantern, moving }: { lantern: Lantern; moving: boolean }) {
  const colors = useThemeColors();
  const isDark = useColorScheme() === 'dark';
  const glow = useGlow('lantern-glow');
  const sway = useOscillation(moving, lantern.swayMs, lantern.start, 0);
  const pulse = useOscillation(moving, GLOW_PULSE_MS, 1, 0.5);

  const swayStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${sway.get() * SWAY_DEGREES}deg` }],
  }));
  const pulseStyle = useAnimatedStyle(() => ({
    opacity: interpolate(pulse.get(), [-1, 1], [0.82, 1]),
  }));

  const bodyColor = colors[lantern.color];

  return (
    <Animated.View
      style={[
        { position: 'absolute', top: 0, right: lantern.right, alignItems: 'center' },
        { transformOrigin: 'top' },
        swayStyle,
      ]}
    >
      <View
        style={{
          width: 1,
          height: lantern.stringLength,
          backgroundColor: colors['lantern-string'],
          opacity: 0.6,
        }}
      />
      <Cap color={colors['lantern-string']} />
      <Animated.View
        style={[
          {
            width: 22,
            height: 26,
            borderRadius: 7,
            backgroundColor: bodyColor,
            boxShadow: glow,
            borderWidth: isDark ? 0 : 1,
            borderColor: colors['lantern-outline'],
          },
          pulseStyle,
        ]}
      />
      <Cap color={colors['lantern-string']} />
      <View style={{ width: 1, height: 9, backgroundColor: bodyColor, opacity: 0.8 }} />
    </Animated.View>
  );
}

function Cap({ color }: { color: string }) {
  return <View style={{ width: 12, height: 3, borderRadius: 2, backgroundColor: color }} />;
}
