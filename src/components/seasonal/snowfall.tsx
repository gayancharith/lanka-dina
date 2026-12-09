import { useEffect } from 'react';
import { useWindowDimensions } from 'react-native';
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

import { useThemeColors } from '@/hooks/use-theme-colors';
import { createSeededRandom } from '@/utils/seeded-random';

const FLAKE_COUNT = 18;
const START_ABOVE = 12;
const SIDE_MARGIN = 20;

type Flake = {
  size: number;
  left: number;
  durationMs: number;
  startProgress: number;
  drift: number;
  opacity: number;
};

function createFlakes(width: number): Flake[] {
  const random = createSeededRandom(7);
  return Array.from({ length: FLAKE_COUNT }, () => ({
    size: 3 + Math.round(random() * 4),
    left: Math.round(random() * (width - SIDE_MARGIN)),
    durationMs: (6 + random() * 5) * 1000,
    startProgress: random(),
    drift: Math.round(random() * 30 - 15),
    opacity: 0.5 + random() * 0.5,
  }));
}

export function Snowfall({ height, running }: { height: number; running: boolean }) {
  const { width } = useWindowDimensions();
  const color = useThemeColors()['season-snow'];

  return createFlakes(width).map((flake, index) => (
    <FallingFlake key={index} flake={flake} height={height} running={running} color={color} />
  ));
}

type FallingFlakeProps = { flake: Flake; height: number; running: boolean; color: string };

function FallingFlake({ flake, height, running, color }: FallingFlakeProps) {
  const progress = useSharedValue(flake.startProgress);

  useEffect(() => {
    if (!running) return;
    const linear = (durationMs: number) => ({ duration: durationMs, easing: Easing.linear });
    const fall = withTiming(1, linear(flake.durationMs));
    progress.set(
      withSequence(
        withTiming(1, linear((1 - progress.get()) * flake.durationMs)),
        withRepeat(withSequence(withTiming(0, { duration: 0 }), fall), -1),
      ),
    );
    return () => cancelAnimation(progress);
  }, [running, progress, flake.durationMs]);

  const fallStyle = useAnimatedStyle(() => {
    const fallen = progress.get();
    return {
      opacity: interpolate(fallen, [0, 0.12, 0.7, 1], [0, flake.opacity, flake.opacity, 0]),
      transform: [
        { translateX: fallen * flake.drift },
        { translateY: -START_ABOVE + fallen * (height + START_ABOVE) },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          top: 0,
          left: flake.left,
          width: flake.size,
          height: flake.size,
          borderRadius: flake.size / 2,
          backgroundColor: color,
        },
        fallStyle,
      ]}
    />
  );
}
