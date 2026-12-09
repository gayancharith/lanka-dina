import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, View } from 'react-native';

import { Snowfall } from '@/components/seasonal/snowfall';
import { VesakLanterns } from '@/components/seasonal/vesak-lanterns';
import { useSeasonalEffect } from '@/seasonal/use-seasonal-effect';

function useAppActive(): boolean {
  const [active, setActive] = useState(AppState.currentState === 'active');

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) =>
      setActive(state === 'active'),
    );
    return () => subscription.remove();
  }, []);

  return active;
}

export function SeasonalEffects({ date, height }: { date: Date; height: number }) {
  const display = useSeasonalEffect(date);
  const isFocused = useIsFocused();
  const appActive = useAppActive();

  if (!display || height === 0) return null;
  const moving = display.moving && isFocused && appActive;

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ position: 'absolute', top: 0, left: 0, right: 0, height, overflow: 'hidden' }}
    >
      {display.effect === 'snow' ? (
        <Snowfall height={height} running={moving} />
      ) : (
        <VesakLanterns moving={moving} />
      )}
    </View>
  );
}
