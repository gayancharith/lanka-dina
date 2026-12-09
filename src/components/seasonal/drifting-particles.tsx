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

import { createSeededRandom } from '@/utils/seeded-random';

const START_ABOVE = 12;
const SIDE_MARGIN = 20;

export type DriftingParticlesProps = {
  height: number;
  running: boolean;
  count: number;
  colors: string[];
  shape: 'dot' | 'petal';
  minSize: number;
  maxSize: number;
  spinDegrees: number;
  maxOpacity?: number;
};

type Particle = {
  size: number;
  left: number;
  durationMs: number;
  startProgress: number;
  drift: number;
  opacity: number;
  color: string;
  spin: number;
};

function createParticles(
  width: number,
  { count, colors, minSize, maxSize, spinDegrees, maxOpacity = 1 }: DriftingParticlesProps,
): Particle[] {
  const random = createSeededRandom(7);
  return Array.from({ length: count }, (_, index) => ({
    size: minSize + Math.round(random() * (maxSize - minSize)),
    left: Math.round(random() * (width - SIDE_MARGIN)),
    durationMs: (6 + random() * 5) * 1000,
    startProgress: random(),
    drift: Math.round(random() * 30 - 15),
    opacity: (0.5 + random() * 0.5) * maxOpacity,
    color: colors[index % colors.length],
    spin: (random() > 0.5 ? 1 : -1) * spinDegrees,
  }));
}

export function DriftingParticles(props: DriftingParticlesProps) {
  const { width } = useWindowDimensions();

  return createParticles(width, props).map((particle, index) => (
    <DriftingParticle
      key={index}
      particle={particle}
      shape={props.shape}
      height={props.height}
      running={props.running}
    />
  ));
}

type DriftingParticleProps = {
  particle: Particle;
  shape: DriftingParticlesProps['shape'];
  height: number;
  running: boolean;
};

function DriftingParticle({ particle, shape, height, running }: DriftingParticleProps) {
  const progress = useSharedValue(particle.startProgress);

  useEffect(() => {
    if (!running) return;
    const linear = (durationMs: number) => ({ duration: durationMs, easing: Easing.linear });
    const fall = withTiming(1, linear(particle.durationMs));
    progress.set(
      withSequence(
        withTiming(1, linear((1 - progress.get()) * particle.durationMs)),
        withRepeat(withSequence(withTiming(0, { duration: 0 }), fall), -1),
      ),
    );
    return () => cancelAnimation(progress);
  }, [running, progress, particle.durationMs]);

  const fallStyle = useAnimatedStyle(() => {
    const fallen = progress.get();
    return {
      opacity: interpolate(fallen, [0, 0.12, 0.7, 1], [0, particle.opacity, particle.opacity, 0]),
      transform: [
        { translateX: fallen * particle.drift },
        { translateY: -START_ABOVE + fallen * (height + START_ABOVE) },
        { rotate: `${fallen * particle.spin}deg` },
      ],
    };
  });

  const { size, color, left } = particle;
  const shapeStyle =
    shape === 'dot'
      ? { width: size, height: size, borderRadius: size / 2 }
      : {
          width: size,
          height: size * 1.4,
          borderTopLeftRadius: size,
          borderBottomRightRadius: size,
          borderTopRightRadius: size / 4,
          borderBottomLeftRadius: size / 4,
        };

  return (
    <Animated.View
      style={[
        { position: 'absolute', top: 0, left, backgroundColor: color },
        shapeStyle,
        fallStyle,
      ]}
    />
  );
}
