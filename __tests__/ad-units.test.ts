const bannerUnit = (realAds: string | undefined, os: 'android' | 'ios') => {
  jest.replaceProperty(process, 'env', { ...process.env, EXPO_PUBLIC_REAL_ADS: realAds });
  let unit = '';
  jest.isolateModules(() => {
    jest.replaceProperty(require('react-native').Platform, 'OS', os);
    unit = require('@/ads/ad-units').BANNER_AD_UNIT_ID;
  });
  return unit;
};

afterEach(() => {
  jest.restoreAllMocks();
});

describe('BANNER_AD_UNIT_ID', () => {
  it('uses the real Android unit only in builds that turn on real ads', () => {
    expect(bannerUnit('true', 'android')).toBe('ca-app-pub-9914981998674958/9279449907');
  });

  it('uses the real iOS unit only in builds that turn on real ads', () => {
    expect(bannerUnit('true', 'ios')).toBe('ca-app-pub-9914981998674958/3005838526');
  });

  it("uses Google's test unit everywhere else", () => {
    expect(bannerUnit(undefined, 'android')).toBe('test-banner');
    expect(bannerUnit(undefined, 'ios')).toBe('test-banner');
    expect(bannerUnit('false', 'android')).toBe('test-banner');
    expect(bannerUnit('false', 'ios')).toBe('test-banner');
  });
});
