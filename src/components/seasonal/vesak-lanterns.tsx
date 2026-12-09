import { useEffect } from 'react';
import { useColorScheme, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import type { light } from '@/constants/colors';
import { useThemeColors } from '@/hooks/use-theme-colors';
import { createSeededRandom } from '@/utils/seeded-random';

type ColorToken = keyof typeof light;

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
const STILL_GLOW = 0.9;
const GLOW_OPACITY = { light: 0.35, dark: 0.75 };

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

function withAlpha(hexColor: string, opacity: number): string {
  return `${hexColor}${Math.round(opacity * 255)
    .toString(16)
    .padStart(2, '0')}`;
}

export function VesakLanterns({ moving }: { moving: boolean }) {
  return createLanterns().map((lantern) => (
    <HangingLantern key={lantern.color} lantern={lantern} moving={moving} />
  ));
}

function HangingLantern({ lantern, moving }: { lantern: Lantern; moving: boolean }) {
  const colors = useThemeColors();
  const isDark = useColorScheme() === 'dark';
  const sway = useSharedValue(lantern.start);
  const glow = useSharedValue(1);

  useEffect(() => {
    if (!moving) {
      sway.set(0);
      glow.set(STILL_GLOW);
      return;
    }
    const halfSway = lantern.swayMs / 2;
    const easing = Easing.inOut(Easing.sin);
    sway.set(
      withSequence(
        withTiming(1, { duration: ((1 - sway.get()) / 2) * halfSway, easing }),
        withRepeat(withTiming(-1, { duration: halfSway, easing }), -1, true),
      ),
    );
    glow.set(withRepeat(withTiming(0, { duration: GLOW_PULSE_MS / 2, easing }), -1, true));
    return () => {
      cancelAnimation(sway);
      cancelAnimation(glow);
    };
  }, [moving, sway, glow, lantern.swayMs]);

  const swayStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${sway.get() * SWAY_DEGREES}deg` }],
  }));
  const glowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(glow.get(), [0, 1], [0.82, 1]),
  }));

  const bodyColor = colors[lantern.color];
  const glowColor = withAlpha(colors['lantern-glow'], GLOW_OPACITY[isDark ? 'dark' : 'light']);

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
            boxShadow: `0 0 14px ${glowColor}`,
            borderWidth: isDark ? 0 : 1,
            borderColor: colors['lantern-outline'],
          },
          glowStyle,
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
