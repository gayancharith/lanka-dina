import { router, Slot } from 'expo-router';
import Storage from 'expo-sqlite/kv-store';
import {
  getTrackingPermissionsAsync,
  PermissionStatus,
  requestTrackingPermissionsAsync,
} from 'expo-tracking-transparency';
import { renderRouter, screen } from 'expo-router/testing-library';
import { act, userEvent } from '@testing-library/react-native';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import mobileAds, { AdsConsent, BannerAd } from 'react-native-google-mobile-ads';

import { prepareAds, resetAdsForTests } from '@/ads/ads';
import { loadSettings, saveSettings } from '@/settings/settings-storage';

const APP_DIRECTORY = {
  appDir: 'src/app',
  overrides: { '(tabs)/_layout': () => <Slot /> },
};

const banner = () => screen.queryByLabelText('Advertisement');

async function renderWithAds(initialUrl: string) {
  await renderRouter(APP_DIRECTORY, { initialUrl });
  await act(async () => {
    await prepareAds();
  });
}

beforeEach(() => {
  resetAdsForTests();
  (Storage as unknown as { clear: () => void }).clear();
  saveSettings({ ...loadSettings(), languageChosen: true });
  jest.mocked(AdsConsent.gatherConsent).mockClear();
  jest.mocked(getTrackingPermissionsAsync).mockClear();
  jest.mocked(requestTrackingPermissionsAsync).mockClear();
  jest.mocked(mobileAds().initialize).mockClear();
  jest.useFakeTimers({ now: new Date(2026, 10, 7, 9, 0), doNotFake: ['nextTick', 'setImmediate'] });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('ads consent', () => {
  it('waits until the user picks a language on a fresh install', async () => {
    (Storage as unknown as { clear: () => void }).clear();
    jest.mocked(AdsConsent.gatherConsent).mockClear();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderRouter(APP_DIRECTORY, { initialUrl: '/' });

    expect(AdsConsent.gatherConsent).not.toHaveBeenCalled();

    await user.press(screen.getByRole('button', { name: 'English' }));

    expect(AdsConsent.gatherConsent).toHaveBeenCalledTimes(1);
  });

  it('asks for iOS tracking after consent and before the ads SDK starts', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    const order: string[] = [];
    jest.mocked(AdsConsent.gatherConsent).mockImplementationOnce(async () => {
      order.push('consent');
      return { canRequestAds: true } as never;
    });
    jest.mocked(requestTrackingPermissionsAsync).mockImplementationOnce(async () => {
      await new Promise((answered) => setImmediate(answered));
      order.push('tracking answered');
      return {
        status: PermissionStatus.DENIED,
        granted: false,
        canAskAgain: false,
        expires: 'never',
      };
    });
    jest.mocked(mobileAds().initialize).mockImplementationOnce(async () => {
      order.push('sdk');
      return [];
    });

    await prepareAds();

    expect(order).toEqual(['consent', 'tracking answered', 'sdk']);
  });

  it('still starts ads when the user declines iOS tracking', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    jest.mocked(requestTrackingPermissionsAsync).mockResolvedValueOnce({
      status: PermissionStatus.DENIED,
      granted: false,
      canAskAgain: false,
      expires: 'never',
    });

    await renderWithAds('/');

    expect(requestTrackingPermissionsAsync).toHaveBeenCalled();
    expect(banner()).toBeOnTheScreen();
  });

  it('does not ask for iOS tracking when consent does not allow ads', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    jest.mocked(AdsConsent.gatherConsent).mockResolvedValueOnce({ canRequestAds: false } as never);

    await prepareAds();

    expect(requestTrackingPermissionsAsync).not.toHaveBeenCalled();
  });

  it('does not ask for tracking on Android', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');

    await prepareAds();

    expect(getTrackingPermissionsAsync).not.toHaveBeenCalled();
    expect(requestTrackingPermissionsAsync).not.toHaveBeenCalled();
  });
});

describe('ad banner', () => {
  it.each(['/', '/upcoming', '/nakath'])('shows a test banner on %s', async (url) => {
    await renderWithAds(url);

    expect(banner()).toBeOnTheScreen();
    expect(screen.getByText('Test ad test-banner')).toBeOnTheScreen();
  });

  it.each(['/settings', '/reminders', '/day/2026-11-24', '/nakath-share'])(
    'shows no banner on %s',
    async (url) => {
      await renderWithAds(url);

      expect(banner()).not.toBeOnTheScreen();
    },
  );

  it('shows no banner when consent does not allow ad requests', async () => {
    jest.mocked(AdsConsent.gatherConsent).mockResolvedValueOnce({ canRequestAds: false } as never);

    await renderWithAds('/');

    expect(banner()).not.toBeOnTheScreen();
  });

  it('still shows ads with the earlier consent when gathering consent fails', async () => {
    jest.mocked(AdsConsent.gatherConsent).mockRejectedValueOnce(new Error('offline'));

    await renderWithAds('/');

    expect(banner()).toBeOnTheScreen();
  });

  it('hides the banner space when the ad fails to load', async () => {
    const FailingBanner = ({ onAdFailedToLoad }: { onAdFailedToLoad: (error: Error) => void }) => {
      useEffect(() => onAdFailedToLoad(new Error('no fill')), [onAdFailedToLoad]);
      return null;
    };
    jest.mocked(BannerAd as unknown as jest.Mock).mockImplementation(FailingBanner);

    await renderWithAds('/');

    expect(banner()).not.toBeOnTheScreen();
    jest.mocked(BannerAd as unknown as jest.Mock).mockReset();
  });
});

describe('privacy choices', () => {
  const privacyChoices = () => screen.queryByRole('button', { name: 'Privacy choices' });
  const consent = (canRequestAds: boolean) =>
    ({ canRequestAds, privacyOptionsRequirementStatus: 'REQUIRED' }) as never;

  it('is hidden where no consent choice is required', async () => {
    await renderWithAds('/settings');

    expect(privacyChoices()).not.toBeOnTheScreen();
  });

  it('reopens the consent form and stops ads when the user withdraws consent', async () => {
    jest.mocked(AdsConsent.gatherConsent).mockResolvedValueOnce(consent(true));
    jest.mocked(AdsConsent.getConsentInfo).mockResolvedValueOnce(consent(false));
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderWithAds('/settings');

    await user.press(privacyChoices()!);

    expect(AdsConsent.showPrivacyOptionsForm).toHaveBeenCalled();
    await act(async () => router.navigate('/'));
    expect(banner()).not.toBeOnTheScreen();
  });

  it('asks for iOS tracking before ads start when the user consents later', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    jest.mocked(AdsConsent.gatherConsent).mockResolvedValueOnce(consent(false));
    jest.mocked(AdsConsent.getConsentInfo).mockResolvedValueOnce(consent(true));
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderWithAds('/settings');
    expect(requestTrackingPermissionsAsync).not.toHaveBeenCalled();
    const order: string[] = [];
    jest.mocked(requestTrackingPermissionsAsync).mockImplementationOnce(async () => {
      await new Promise((answered) => setImmediate(answered));
      order.push('tracking answered');
      return {
        status: PermissionStatus.DENIED,
        granted: false,
        canAskAgain: false,
        expires: 'never',
      };
    });
    jest.mocked(mobileAds().initialize).mockImplementationOnce(async () => {
      order.push('sdk');
      return [];
    });

    await user.press(privacyChoices()!);

    expect(order).toEqual(['tracking answered', 'sdk']);
  });
});

describe('store screenshot builds', () => {
  function adBannerWithStoreScreenshots(isDevelopmentBuild: boolean) {
    jest.replaceProperty(process, 'env', { ...process.env, EXPO_PUBLIC_STORE_SCREENSHOTS: 'true' });
    jest.replaceProperty(
      globalThis as unknown as { __DEV__: boolean },
      '__DEV__',
      isDevelopmentBuild,
    );
    let banner: unknown;
    jest.isolateModules(() => {
      banner = require('@/components/ads/ad-banner').AdBanner();
    });
    return banner;
  }

  afterEach(() => jest.restoreAllMocks());

  it('leave the ad banner out of development builds', () => {
    expect(adBannerWithStoreScreenshots(true)).toBeNull();
  });

  it('keep the ad banner in release builds', () => {
    expect(adBannerWithStoreScreenshots(false)).not.toBeNull();
  });
});
