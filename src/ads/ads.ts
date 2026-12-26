import {
  getTrackingPermissionsAsync,
  PermissionStatus,
  requestTrackingPermissionsAsync,
} from 'expo-tracking-transparency';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import mobileAds, {
  AdsConsent,
  AdsConsentPrivacyOptionsRequirementStatus,
  type AdsConsentInfo,
} from 'react-native-google-mobile-ads';

let adsReady = false;
let privacyOptionsRequired = false;
let sdkStarted = false;
let preparing: Promise<void> | null = null;
const listeners = new Set<() => void>();

export function prepareAds(): Promise<void> {
  preparing ??= gatherConsent().then(applyConsent);
  return preparing;
}

export async function showPrivacyOptions(): Promise<void> {
  await AdsConsent.showPrivacyOptionsForm();
  await applyConsent(await AdsConsent.getConsentInfo());
}

async function gatherConsent(): Promise<AdsConsentInfo> {
  // Google's guidance: after a consent error, still request ads with the previous session's consent.
  const consent = await AdsConsent.gatherConsent().catch(() => AdsConsent.getConsentInfo());
  // UMP shows AdMob's IDFA explainer and Apple's ATT dialog when the IDFA message applies.
  // If ATT is still undetermined (for example after the European regulations form), ask now,
  // but only when ads can run: no point asking about tracking for ads that won't load.
  if (consent.canRequestAds) await requestTrackingIfNeeded();
  return consent;
}

async function requestTrackingIfNeeded(): Promise<void> {
  if (Platform.OS !== 'ios') return;
  try {
    const { status } = await getTrackingPermissionsAsync();
    if (status === PermissionStatus.UNDETERMINED) {
      await requestTrackingPermissionsAsync();
    }
  } catch {
    // Ads still load without the IDFA when the tracking prompt cannot be shown.
  }
}

async function applyConsent(consent: AdsConsentInfo): Promise<void> {
  privacyOptionsRequired =
    consent.privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
  if (consent.canRequestAds && !sdkStarted) {
    await mobileAds().initialize();
    sdkStarted = true;
  }
  adsReady = consent.canRequestAds;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useAdsReady(): boolean {
  return useSyncExternalStore(subscribe, () => adsReady);
}

export function usePrivacyOptionsRequired(): boolean {
  return useSyncExternalStore(subscribe, () => privacyOptionsRequired);
}

export function resetAdsForTests(): void {
  adsReady = false;
  privacyOptionsRequired = false;
  sdkStarted = false;
  preparing = null;
}
