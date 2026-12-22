import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, View } from 'react-native';

import { AvuruduTable } from '@/components/seasonal/avurudu-table';
import { CrescentAndStars } from '@/components/seasonal/crescent-stars';
import { DriftingParticles } from '@/components/seasonal/drifting-particles';
import { EsalaTorches } from '@/components/seasonal/esala-torches';
import { IndependenceBunting } from '@/components/seasonal/independence-bunting';
import { OilLamps } from '@/components/seasonal/oil-lamps';
import { PongalSun } from '@/components/seasonal/pongal-sun';
import { PoyaMoon } from '@/components/seasonal/poya-moon';
import { VesakLanterns } from '@/components/seasonal/vesak-lanterns';
import { useThemeColors } from '@/hooks/use-theme-colors';
import type { SeasonalEffect } from '@/seasonal/theme-rules';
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

type SeasonalEffectsProps = { now: Date; width: number; height: number; widthBesideDate: number };

export function SeasonalEffects({ now, width, height, widthBesideDate }: SeasonalEffectsProps) {
  const display = useSeasonalEffect(now);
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
      <EffectView
        effect={display.effect}
        moving={moving}
        lit={display.lit}
        width={width}
        height={height}
        widthBesideDate={widthBesideDate}
      />
    </View>
  );
}

type EffectViewProps = {
  effect: SeasonalEffect;
  moving: boolean;
  lit: boolean;
  width: number;
  height: number;
  widthBesideDate: number;
};

function EffectView({ effect, moving, lit, width, height, widthBesideDate }: EffectViewProps) {
  const colors = useThemeColors();
  const falling = {
    width,
    height,
    running: moving,
    shape: 'petal' as const,
    minSize: 6,
    maxSize: 9,
  };
  const petals = { ...falling, rightOnlyWidth: widthBesideDate };

  switch (effect) {
    case 'snow':
      return (
        <DriftingParticles
          {...falling}
          count={18}
          colors={[colors['season-snow']]}
          shape="dot"
          minSize={3}
          maxSize={7}
          spinDegrees={0}
        />
      );
    case 'blossoms':
      return (
        <DriftingParticles
          {...petals}
          count={12}
          colors={[colors['blossom-red'], colors['blossom-coral']]}
          spinDegrees={200}
        />
      );
    case 'avurudu-table':
      return (
        <>
          {moving && (
            <DriftingParticles
              {...petals}
              count={6}
              colors={[colors['blossom-red'], colors['blossom-coral']]}
              spinDegrees={200}
              maxOpacity={0.4}
            />
          )}
          <AvuruduTable moving={moving} lit={lit} widthBesideDate={widthBesideDate} />
        </>
      );
    case 'lotus-petals':
      return (
        <DriftingParticles
          {...petals}
          count={12}
          colors={[colors['lotus-pink'], colors['lotus-blush']]}
          spinDegrees={120}
        />
      );
    case 'lanterns':
      return <VesakLanterns moving={moving} />;
    case 'sun-rays':
      return <PongalSun moving={moving} />;
    case 'torches':
      return <EsalaTorches moving={moving} />;
    case 'crescent':
      return <CrescentAndStars moving={moving} />;
    case 'oil-lamps':
      return <OilLamps moving={moving} />;
    case 'bunting':
      return <IndependenceBunting moving={moving} />;
    case 'full-moon':
      return <PoyaMoon moving={moving} />;
  }
}
