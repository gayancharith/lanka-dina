import { Platform } from 'react-native';
import { TestIds } from 'react-native-google-mobile-ads';

const ANDROID_BANNER_AD_UNIT_ID = 'ca-app-pub-9914981998674958/9279449907';
const IOS_BANNER_AD_UNIT_ID = 'ca-app-pub-9914981998674958/3005838526';

const showsRealAds = process.env.EXPO_PUBLIC_REAL_ADS === 'true';

export const BANNER_AD_UNIT_ID = showsRealAds
  ? Platform.OS === 'ios'
    ? IOS_BANNER_AD_UNIT_ID
    : ANDROID_BANNER_AD_UNIT_ID
  : TestIds.BANNER;
