import { View } from 'react-native';

import { Flame } from '@/components/seasonal/flame';
import { useThemeColors } from '@/hooks/use-theme-colors';

const LAMP_WIDTH = 22;
const LAMPS_TOP = 18;
const LAMPS = [
  { right: 170, flickerMs: 900, start: 0.2 },
  { right: 130, flickerMs: 1100, start: -0.7 },
  { right: 90, flickerMs: 800, start: 0.9 },
  { right: 50, flickerMs: 1000, start: -0.1 },
  { right: 10, flickerMs: 950, start: 0.5 },
];

export function OilLamps({ moving }: { moving: boolean }) {
  const clay = useThemeColors()['lamp-clay'];

  return LAMPS.map((lamp) => (
    <View
      key={lamp.right}
      style={{
        position: 'absolute',
        right: lamp.right,
        top: LAMPS_TOP,
        width: LAMP_WIDTH,
        alignItems: 'center',
      }}
    >
      <Flame size={8} moving={moving} flickerMs={lamp.flickerMs} start={lamp.start} />
      <View
        style={{
          width: LAMP_WIDTH,
          height: 9,
          backgroundColor: clay,
          borderTopLeftRadius: 2,
          borderTopRightRadius: 2,
          borderBottomLeftRadius: LAMP_WIDTH / 2,
          borderBottomRightRadius: LAMP_WIDTH / 2,
        }}
      />
    </View>
  ));
}
