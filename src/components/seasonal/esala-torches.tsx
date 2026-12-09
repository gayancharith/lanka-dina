import { View } from 'react-native';

import { Flame } from '@/components/seasonal/flame';
import { useThemeColors } from '@/hooks/use-theme-colors';

const TORCHES = [
  { right: 154, top: 18, flickerMs: 850, start: 0.3 },
  { right: 112, top: 6, flickerMs: 1050, start: -0.6 },
  { right: 70, top: 22, flickerMs: 780, start: 0.8 },
  { right: 28, top: 10, flickerMs: 960, start: -0.2 },
];

export function EsalaTorches({ moving }: { moving: boolean }) {
  const stick = useThemeColors()['torch-stick'];

  return TORCHES.map((torch) => (
    <View
      key={torch.right}
      style={{ position: 'absolute', right: torch.right, top: torch.top, alignItems: 'center' }}
    >
      <Flame size={12} moving={moving} flickerMs={torch.flickerMs} start={torch.start} />
      <View style={{ width: 8, height: 3, borderRadius: 1.5, backgroundColor: stick }} />
      <View style={{ width: 3, height: 26, borderRadius: 1.5, backgroundColor: stick }} />
    </View>
  ));
}
