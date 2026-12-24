# Roadmap

Goal: Lankadina in the Google Play store before Avurudu, Apr 14, 2027.

## Done

Fonts, SQLite with Drizzle, the Nakath tab (Avurudu and Today), day detail notes and reminders, the Reminders screen with local notifications, Sinhala and Tamil translations (the app starts in the phone's language), data files with sources, Rahu kalaya and kala horawa from sunrise and sunset, updates from GitHub Pages without an app release, the official 2027 Avurudu nakath, the nakath share image, the development build (app ID `com.gayanwitharana.lankadina`, iOS simulator), AdMob test banners on Calendar, Upcoming and Nakath with the consent step, the app icon and splash screen (source SVGs and `render.sh` in `design/icon/`), the privacy policy page (`site/privacy.html`, linked from Settings), a "Privacy choices" row to change ad consent, the first Android run (all Maestro flows pass on the emulator), the EAS project with build profiles and a development build on a real Android phone, the Play Store feature graphic and screenshot flow, and the real AdMob IDs in production builds.

## Build next

1. **Release prep in the app.**
   - Privacy policy: have the wording checked before release.
   - Contact email: the personal Gmail for now (decided Nov 29, 2026). Later, create a Zoho Mail address on `gayanwitharana.com` (check that the free plan is still offered) and switch `site/privacy.html` and the Play listing to it.
2. **Exact-time reminders on Android (later).** For now the app declares no exact-alarm permission, so on Android 14 and later reminders can arrive a few minutes late. Decided Nov 29, 2026 to avoid Play review risk at launch. Revisit after launch: test on a real phone how late reminders arrive, then consider `USE_EXACT_ALARM` (granted automatically; Play allows it for calendar apps, with a declaration) or `SCHEDULE_EXACT_ALARM` (the user switches it on).

## Needs you

- **Sinhala and Tamil holiday names.** Review the draft names in `docs/glossary.md` ("Holiday names"), or save CBSL's Sinhala and Tamil "Bank Holidays" pages in a browser so they can be checked (the site blocks automated downloads).
- **Tamil review.** A native speaker reviews the Tamil terms in `docs/glossary.md` and the app screenshots (`npm run screenshots:ta`). Add sourced Tamil terms for Maru direction, kala horawa and aya-waya.
- **Accounts:**

  | Account                 | Cost         | Needed for                                                                                                                        |
  | ----------------------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------- |
  | Google Play developer   | US$25 once   | Publishing on Android                                                                                                             |
  | AdMob                   | Free         | Created, with the Android app, banner unit and European consent message. The iOS tracking (IDFA) message waits for an iOS release |
  | Apple Developer Program | US$99 a year | Only for an iOS release (see "App Store")                                                                                         |

- **12 testers for the Play closed test** (see the deadline below).
- **Store listing:** paste the text and form answers from `docs/store-listing.md` into the Play Console, and have the description read over. The feature graphic and 512 px icon are in `design/store/` (`render.sh` redraws them). `npm run screenshots:store` takes the phone screenshots on the Android emulator into `.maestro/output/store/`.

## Play Store deadline

A new personal Play account must run a closed test with at least 12 testers, opted in for 14 days in a row, before it can apply for production access. Review then usually takes up to 7 days.

| By                  | What                                       |
| ------------------- | ------------------------------------------ |
| January 2027        | Open the Play account and find 12 testers  |
| Mid-February 2027   | Start the closed test with a release build |
| Early March 2027    | Apply for production access                |
| Before Apr 14, 2027 | Live in the store                          |

## App Store

Goal: live on the App Store by Mar 31, 2027, before Avurudu. Decisions and reasons: "iOS App Store release" in `docs/decisions.md`. Check Apple's current rules when starting each step: screenshot sizes, privacy manifests and trader status change often.

| By                  | What                                                                                                                                                                   |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mid-January 2027    | Enroll in the Apple Developer Program (individual). Set up the business contact for EU trader status: the Zoho email, a phone number and an address that can be public |
| End of January 2027 | Ads and config in the app; iPad layout                                                                                                                                 |
| Mid-February 2027   | TestFlight build tested on a real iPhone and iPad; screenshots and listing ready                                                                                       |
| Mar 1, 2027         | Submit for review (leaves time for a rejection and an appeal)                                                                                                          |
| Mar 31, 2027        | Live on the App Store; link the app in AdMob                                                                                                                           |

**Work**

1. **Ads.** Create the iOS AdMob app and banner unit; put the real `iosAppId` in `app.json` (it has Google's sample one) and let `src/ads/ad-units.ts` use the real iOS unit in production builds (today it shows test ads on iOS). Add Google's `skAdNetworkItems` list, and create the IDFA tracking message in AdMob's "Privacy & messaging" so the existing consent step shows it at first launch. `userTrackingUsageDescription` and the privacy policy's iPhone text already exist.
2. **iPad.** Turn on `supportsTablet`, and keep every screen in a centered column about 600 px wide in portrait and landscape. Run the Maestro flows on an iPad simulator.
3. **Config.** Set `ios.config.usesNonExemptEncryption: false`. Check the generated privacy manifest (the AdMob SDK ships its own) and add `ios.privacyManifests` entries if the build reports missing API reasons.
4. **Builds and releases.** `npx eas-cli@latest build --profile production --platform ios` (EAS creates the signing certificates), then `npx eas-cli@latest submit --platform ios`. Both platforms share one `version`; EAS manages each build number. Extend `docs/releasing.md` into one checklist for both platforms, with an iOS release smoke run (`npm run release:smoke` is Android-only).
5. **Real devices.** Test a TestFlight build on a real iPhone and iPad, registered as AdMob test devices first: real ads and the tracking prompt, notifications on a locked phone, the open checks in `docs/decisions.md` (Sinhala and Tamil voices, the silent switch), and the iPad layout.
6. **Listing.** Reuse the text in `docs/store-listing.md` (independent-app wording, the Central Bank as the only named source), category Productivity. Fill in the App Privacy labels (what AdMob collects, with tracking), the age rating and EU trader status. Extend `scripts/store-screenshots.sh` to a 6.9″ iPhone and a 13″ iPad simulator. No App Preview video.
7. **If rejected under 4.3** (fortune telling): reply that nakath are government-published cultural times for a national holiday, then appeal to the App Review Board.

## Real ads

Production builds (EAS `production` profile) show real Android ads; every other build shows Google's test ads. Real ads need the steps below. Checked against Google's AdMob help pages on Nov 28, 2026.

**Before the app is live**

1. Done: the AdMob app (Android, unpublished) and its banner ad unit.
2. Done for Android: the real app ID in `app.json` and the banner unit in `src/ads/ad-units.ts`. iOS, if we ship there: its own AdMob app, banner unit and Google's `skAdNetworkItems` list.
3. Done for Android: the European consent message in "Privacy & messaging". The iOS tracking (IDFA) message waits for an iOS release.
4. Done: `app-ads.txt` is live at `https://gayanwitharana.com/app-ads.txt` (repo `gayancharith/gayanwitharana.com`), and the store listing names that website. AdMob only crawls it once the app is linked to its store listing (see below).
5. In the Play Console, declare that the app contains ads and fill in the data safety form. The privacy policy must mention ads.

**After the app is live**

1. Link the app in AdMob to its store listing. That starts AdMob's app readiness review, which typically takes 2-3 days. Until it's approved and `app-ads.txt` is verified (up to 24 hours), ad serving is limited.
2. Add payment details. Identity and address verification start at US$10 of earnings; payouts start at US$100.
3. Test the European consent message and the "Privacy choices" row on the emulator. On Nov 30, 2026, Google's consent service answered "not required" even with the EEA forced; the cause is unconfirmed. Check that the European message is assigned to the Android app in AdMob, and that `AdsConsent.gatherConsent()` succeeds (`src/ads/ads.ts` falls back to the saved consent on any error, which can look like "not required"; to see the error, temporarily log it in the `catch` of `gatherConsent` and watch `npx expo start` or `adb logcat`). To test, temporarily pass `debugGeography: AdsConsentDebugGeography.EEA` and the emulator's hashed ID (`A1D616DAF90997EDEAE4D79E233BA718`) in `testDeviceIdentifiers` to `AdsConsent.gatherConsent` in `src/ads/ads.ts`, clear the app's data and relaunch.

**Rules**

- Never tap real ads in our own app; it risks the account being flagged for invalid activity. Test ads are safe to tap.
- Simulators always get test ads. Register a real phone as a test device before running a build with real IDs on it.

## Remaining data sources

Each one is a data change in `data/`, published without an app release (see `docs/DATA_SOURCES.md`). All except aya-waya are needed before release.

- **Holiday names in Sinhala and Tamil:** the 2026 and 2027 files have draft Sinhala and Tamil names (see "Holiday names" in `docs/glossary.md`). Review them, or check them against CBSL's Sinhala and Tamil "Bank Holidays" pages, and bump `version` for any correction.
- **Nakath sheet link:** `nakath-2027.json` links to gazette.lk's copy of the Ministry's sheet. Replace it with the Ministry's own URL when one is published, and add Tamil names from the Tamil sheet.
- **Traditional rules:** cite a reference for the Rahu kalaya parts and horawa order, and complete Maru for all 7 days (`sample-traditional.json`). Maru stays hidden in the app until then.
- **Aya-waya (optional for launch):** the card is hidden, since the unverified 2027 sample file was removed. To show it, add `aya-waya-2027.json` from a sourced table, import it in `src/data/data-files.ts`, and publish.

## Development build

The app runs as its own development build, not in Expo Go.

- **Build:** `npm run ios` builds locally and installs on the iOS simulator; free, no accounts. Rebuild only after native changes.
- **Android:** `npm run android` builds for the emulator.
- **EAS:** the project is `@gayan89/lankadina` on expo.dev. `eas.json` has three profiles: `development` (dev client, installable APK), `preview` (release APK for testers) and `production` (AAB for Play, build number managed by EAS). Build with `npx eas-cli@latest build --profile <profile> --platform android`. Store releases and version numbers: see `docs/releasing.md`.
