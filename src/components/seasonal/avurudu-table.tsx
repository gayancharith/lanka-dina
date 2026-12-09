import { Image } from 'expo-image';
import { View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { Flame } from '@/components/seasonal/flame';
import { useLoop, useOscillation } from '@/components/seasonal/motion';
import { useThemeColors } from '@/hooks/use-theme-colors';

const SCENE_WIDTH = 214;
const SCENE_HEIGHT = 104;
const SCALE = 0.827;
const RIGHT_MARGIN = 8;
const GAP_FROM_DATE = 12;
const WIDTH_WITH_SWEETS = SCENE_WIDTH * SCALE + RIGHT_MARGIN + GAP_FROM_DATE;
const STEAM_MS = 3200;
const STEAM_WISPS = [
  { left: 127, start: 0 },
  { left: 136, start: 0.34 },
  { left: 145, start: 0.68 },
];
const HEARTH_FLAMES = [
  { left: 115, top: 80, size: 10, flickerMs: 900, start: 0.2 },
  { left: 155, top: 78, size: 11, flickerMs: 1050, start: -0.6 },
  { left: 137, top: 86, size: 8, flickerMs: 800, start: 0.7 },
];

type AvuruduTableProps = { moving: boolean; lit: boolean; widthBesideDate: number };

export function AvuruduTable({ moving, lit, widthBesideDate }: AvuruduTableProps) {
  const showSweets = widthBesideDate >= WIDTH_WITH_SWEETS;

  return (
    <View
      style={{
        position: 'absolute',
        right: RIGHT_MARGIN,
        top: 6,
        width: SCENE_WIDTH,
        height: SCENE_HEIGHT,
        transformOrigin: 'top right',
        transform: [{ scale: SCALE }],
      }}
    >
      {showSweets && (
        <Picture
          source={require('@/assets/images/seasonal/avurudu-kavili.svg')}
          box={{ left: 0, top: 58, width: 102, height: 42 }}
        />
      )}
      {lit &&
        HEARTH_FLAMES.map((flame) => (
          <View key={flame.left} style={{ position: 'absolute', left: flame.left, top: flame.top }}>
            <Flame
              size={flame.size}
              moving={moving}
              flickerMs={flame.flickerMs}
              start={flame.start}
            />
          </View>
        ))}
      <Picture
        source={require('@/assets/images/seasonal/avurudu-pot.svg')}
        box={{ left: 108, top: 42, width: 66, height: 60 }}
      />
      {lit && <BoilingMilk moving={moving} />}
      <Picture
        source={require('@/assets/images/seasonal/avurudu-lamp.svg')}
        box={{ left: 184, top: 60, width: 24, height: 44 }}
      />
      <View style={{ position: 'absolute', left: 191, top: 46 }}>
        <Flame size={10} moving={moving} flickerMs={950} start={-0.3} />
      </View>
    </View>
  );
}

type Box = { left: number; top: number; width: number; height: number };

function Picture({ source, box, tintColor }: { source: number; box: Box; tintColor?: string }) {
  return (
    <Image
      source={source}
      tintColor={tintColor}
      contentFit="fill"
      style={{ position: 'absolute', ...box }}
    />
  );
}

function BoilingMilk({ moving }: { moving: boolean }) {
  const swell = useOscillation(moving, 2600, 0, 0);

  const swellStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(swell.get(), [-1, 1], [1, 1.07]) }],
  }));

  return (
    <>
      <Animated.View
        style={[
          { position: 'absolute', left: 121, top: 34, width: 40, height: 32 },
          { transformOrigin: 'bottom' },
          swellStyle,
        ]}
      >
        <Picture
          source={require('@/assets/images/seasonal/avurudu-milk.svg')}
          box={{ left: 0, top: 0, width: 40, height: 32 }}
        />
      </Animated.View>
      {STEAM_WISPS.map((wisp) => (
        <SteamWisp key={wisp.left} left={wisp.left} start={wisp.start} moving={moving} />
      ))}
    </>
  );
}

function SteamWisp({ left, start, moving }: { left: number; start: number; moving: boolean }) {
  const color = useThemeColors()['season-snow'];
  const rise = useLoop(moving, STEAM_MS, start, 0.3);

  const riseStyle = useAnimatedStyle(() => ({
    opacity: interpolate(rise.get(), [0, 0.3, 1], [0, 0.8, 0]),
    transform: [{ translateY: interpolate(rise.get(), [0, 1], [6, -8]) }],
  }));

  return (
    <Animated.View
      style={[{ position: 'absolute', left, top: 8, width: 10, height: 24 }, riseStyle]}
    >
      <Picture
        source={require('@/assets/images/seasonal/avurudu-steam.svg')}
        box={{ left: 0, top: 0, width: 10, height: 24 }}
        tintColor={color}
      />
    </Animated.View>
  );
}
