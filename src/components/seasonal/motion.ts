import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import {
  cancelAnimation,
  Easing,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import type { light } from '@/constants/colors';
import { useThemeColors } from '@/hooks/use-theme-colors';

export type ColorToken = keyof typeof light;

const GLOW_OPACITY = { light: 0.35, dark: 0.75 };

export function useOscillation(
  moving: boolean,
  periodMs: number,
  start: number,
  still: number,
): SharedValue<number> {
  const value = useSharedValue(start);

  useEffect(() => {
    if (!moving) {
      value.set(still);
      return;
    }
    const halfPeriod = periodMs / 2;
    const easing = Easing.inOut(Easing.sin);
    value.set(
      withSequence(
        withTiming(1, { duration: ((1 - value.get()) / 2) * halfPeriod, easing }),
        withRepeat(withTiming(-1, { duration: halfPeriod, easing }), -1, true),
      ),
    );
    return () => cancelAnimation(value);
  }, [moving, value, periodMs, still]);

  return value;
}

export function useLoop(moving: boolean, periodMs: number, start: number, still: number) {
  const progress = useSharedValue(start);

  useEffect(() => {
    if (!moving) {
      progress.set(still);
      return;
    }
    const linear = (durationMs: number) => ({ duration: durationMs, easing: Easing.linear });
    progress.set(
      withSequence(
        withTiming(1, linear((1 - progress.get()) * periodMs)),
        withRepeat(
          withSequence(withTiming(0, { duration: 0 }), withTiming(1, linear(periodMs))),
          -1,
        ),
      ),
    );
    return () => cancelAnimation(progress);
  }, [moving, progress, periodMs, still]);

  return progress;
}

export function useSpin(moving: boolean, periodMs: number): SharedValue<number> {
  const turn = useSharedValue(0);

  useEffect(() => {
    if (!moving) return;
    turn.set(
      withRepeat(withTiming(turn.get() + 1, { duration: periodMs, easing: Easing.linear }), -1),
    );
    return () => cancelAnimation(turn);
  }, [moving, turn, periodMs]);

  return turn;
}

function withAlpha(hexColor: string, opacity: number): string {
  const alpha = Math.round(opacity * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hexColor}${alpha}`;
}

export function useGlow(token: ColorToken, radius = 14): string {
  const colors = useThemeColors();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return `0 0 ${radius}px ${withAlpha(colors[token], GLOW_OPACITY[scheme])}`;
}
