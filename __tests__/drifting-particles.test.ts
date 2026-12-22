import {
  createParticles,
  type DriftingParticlesProps,
} from '@/components/seasonal/drifting-particles';

const petals: DriftingParticlesProps = {
  width: 390,
  height: 150,
  running: false,
  count: 12,
  colors: ['pink'],
  shape: 'petal',
  minSize: 6,
  maxSize: 9,
  spinDegrees: 120,
};

describe('createParticles', () => {
  it('keeps petals and their drift beside the date', () => {
    const dateEndsAt = 390 - 180;
    for (const { left, drift } of createParticles({ ...petals, rightOnlyWidth: 180 })) {
      expect(left + Math.min(0, drift)).toBeGreaterThanOrEqual(dateEndsAt);
      expect(left).toBeLessThanOrEqual(390);
    }
  });

  it('spreads particles over the whole header without a side limit', () => {
    const lefts = createParticles(petals).map(({ left }) => left);
    expect(Math.min(...lefts)).toBeLessThan(195);
  });
});
