jest.mock('expo-sqlite/kv-store', () => {
  const storedValues = new Map<string, string>();
  return {
    __esModule: true,
    default: {
      getItemSync: (key: string) => storedValues.get(key) ?? null,
      setItemSync: (key: string, value: string) => storedValues.set(key, value),
      clear: () => storedValues.clear(),
    },
  };
});

jest.mock('expo-tracking-transparency', () => ({
  getTrackingPermissionsAsync: jest.fn(async () => ({
    status: 'undetermined',
    granted: false,
    canAskAgain: true,
    expires: 'never',
  })),
  requestTrackingPermissionsAsync: jest.fn(async () => ({
    status: 'granted',
    granted: true,
    canAskAgain: true,
    expires: 'never',
  })),
  PermissionStatus: {
    UNDETERMINED: 'undetermined',
    GRANTED: 'granted',
    DENIED: 'denied',
  },
}));

jest.mock('react-native-google-mobile-ads', () => {
  const { Text } = require('react-native');
  const initialize = jest.fn(async () => []);
  return {
    __esModule: true,
    default: () => ({ initialize }),
    AdsConsent: {
      gatherConsent: jest.fn(async () => ({ canRequestAds: true })),
      getConsentInfo: jest.fn(async () => ({ canRequestAds: true })),
      showPrivacyOptionsForm: jest.fn(async () => ({ canRequestAds: true })),
    },
    AdsConsentPrivacyOptionsRequirementStatus: {
      REQUIRED: 'REQUIRED',
      NOT_REQUIRED: 'NOT_REQUIRED',
    },
    BannerAd: jest.fn(({ unitId }: { unitId: string }) => <Text>{`Test ad ${unitId}`}</Text>),
    BannerAdSize: { BANNER: 'BANNER' },
    TestIds: { BANNER: 'test-banner' },
    useForeground: jest.fn(),
  };
});

jest.mock('react-native-view-shot', () => ({
  captureRef: jest.fn(async () => 'file:///tmp/nakath.png'),
}));

jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(async () => true),
  shareAsync: jest.fn(async () => undefined),
}));

jest.mock('expo-localization', () => ({
  getLocales: jest.fn(() => [{ languageCode: 'en', languageTag: 'en-US' }]),
}));

jest.mock('@/db/client', () => {
  const Database = require('better-sqlite3');
  const { drizzle } = require('drizzle-orm/better-sqlite3');
  const schema = require('@/db/schema');
  return { db: drizzle(new Database(':memory:'), { schema }) };
});

jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(async () => ({ granted: true, canAskAgain: true })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
  cancelAllScheduledNotificationsAsync: jest.fn(async () => undefined),
  scheduleNotificationAsync: jest.fn(async () => 'scheduled'),
  setNotificationChannelAsync: jest.fn(async () => null),
  useLastNotificationResponse: jest.fn(() => undefined),
  clearLastNotificationResponseAsync: jest.fn(async () => undefined),
  SchedulableTriggerInputTypes: { DATE: 'date' },
  AndroidImportance: { DEFAULT: 3 },
}));

jest.mock('@expo/ui/community/datetime-picker', () => {
  const { Text } = require('react-native');
  return {
    __esModule: true,
    DateTimePicker: ({ value, mode }: { value: Date; mode: string }) => (
      <Text>{`${mode}: ${value.toISOString()}`}</Text>
    ),
  };
});

jest.mock('expo-in-app-updates', () => ({
  checkForUpdate: jest.fn(async () => ({ updateAvailable: false })),
  startUpdate: jest.fn(async () => true),
}));

jest.mock('expo-speech', () => ({
  speak: jest.fn(),
  stop: jest.fn(async () => undefined),
  getAvailableVoicesAsync: jest.fn(async () => [
    { identifier: 'en-us-x-voice', name: 'en-us-x-voice', quality: 'Default', language: 'en-US' },
  ]),
}));

jest.mock('expo-keep-awake', () => ({
  activateKeepAwakeAsync: jest.fn(async () => undefined),
  deactivateKeepAwake: jest.fn(async () => undefined),
}));
