import { View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { useGlow, useOscillation, useSpin } from '@/components/seasonal/motion';
import { useThemeColors } from '@/hooks/use-theme-colors';

const SUN_SIZE = 26;
const RAY_BOX = 66;
const RAY_COUNT = 8;
const KOLAM_ROWS = [1, 2, 3, 2, 1];
const KOLAM_GAP = 8;

export function PongalSun({ moving }: { moving: boolean }) {
  const colors = useThemeColors();
  const glow = useGlow('pongal-sun', 16);
  const turn = useSpin(moving, 40_000);
  const kolamPulse = useOscillation(moving, 4000, 0, 0.5);

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${turn.get() * 360}deg` }],
  }));
  const kolamStyle = useAnimatedStyle(() => ({
    opacity: interpolate(kolamPulse.get(), [-1, 1], [0.45, 0.8]),
  }));

  return (
    <>
      <View style={{ position: 'absolute', right: 22, top: 4, width: RAY_BOX, height: RAY_BOX }}>
        <Animated.View style={[{ width: RAY_BOX, height: RAY_BOX }, spinStyle]}>
          {Array.from({ length: RAY_COUNT }, (_, index) => (
            <View
              key={index}
              style={{
                position: 'absolute',
                left: RAY_BOX / 2 - 1,
                top: RAY_BOX / 2 - 5,
                width: 2,
                height: 10,
                borderRadius: 1,
                backgroundColor: colors['pongal-ray'],
                transform: [{ rotate: `${(index * 360) / RAY_COUNT}deg` }, { translateY: -26 }],
              }}
            />
          ))}
        </Animated.View>
        <View
          style={{
            position: 'absolute',
            left: (RAY_BOX - SUN_SIZE) / 2,
            top: (RAY_BOX - SUN_SIZE) / 2,
            width: SUN_SIZE,
            height: SUN_SIZE,
            borderRadius: SUN_SIZE / 2,
            backgroundColor: colors['pongal-sun'],
            boxShadow: glow,
          }}
        />
      </View>
      <Animated.View
        style={[{ position: 'absolute', right: 112, top: 22, alignItems: 'center' }, kolamStyle]}
      >
        {KOLAM_ROWS.map((dots, row) => (
          <View key={row} style={{ flexDirection: 'row', gap: KOLAM_GAP, marginTop: row ? 4 : 0 }}>
            {Array.from({ length: dots }, (_, dot) => (
              <View
                key={dot}
                style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: colors.kolam }}
              />
            ))}
          </View>
        ))}
      </Animated.View>
    </>
  );
}
