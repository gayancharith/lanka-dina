# Roadmap

Lankadina is live on Google Play (December 2026). Next goal: the App Store by Mar 31, 2027, before Avurudu on Apr 14.

The work is tracked as GitHub issues, one epic per area: [#102](https://github.com/gayancharith/lanka-dina/issues/102) iOS App Store release, [#103](https://github.com/gayancharith/lanka-dina/issues/103) Android after launch and [#104](https://github.com/gayancharith/lanka-dina/issues/104) data sources and translations. Each sub-issue holds the steps; this file keeps the status, dates and rules.

## Done

Fonts, SQLite with Drizzle, the Nakath tab (Avurudu and Today), day detail notes and reminders, the Reminders screen with local notifications, Sinhala and Tamil translations (the app starts in the phone's language), data files with sources, Rahu kalaya and kala horawa from sunrise and sunset, updates from GitHub Pages without an app release, the official 2027 Avurudu nakath, the nakath share image, the development build (app ID `com.gayanwitharana.lankadina`, iOS simulator), AdMob test banners on Calendar, Upcoming and Nakath with the consent step, the app icon and splash screen (source SVGs and `render.sh` in `design/icon/`), the privacy policy page (`site/privacy.html`, linked from Settings), a "Privacy choices" row to change ad consent, the first Android run (all Maestro flows pass on the emulator), the EAS project with build profiles and a development build on a real Android phone, the Play Store feature graphic and screenshot flow, the real AdMob IDs in production builds, and the Google Play release, with the app linked in AdMob.

## Android after launch

Epic [#103](https://github.com/gayancharith/lanka-dina/issues/103): AdMob payment details, the European consent message, the privacy policy wording, and exact-time reminders (no exact-alarm permission at launch, decided Nov 29, 2026, to avoid Play review risk).

## Needs you

- **Accounts:**

  | Account                 | Cost         | Needed for                                                                                                                          |
  | ----------------------- | ------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
  | Google Play developer   | US$25 once   | Done: the app is published                                                                                                          |
  | AdMob                   | Free         | Done for Android: the app (linked to Play), banner unit and European consent message. iOS: the AdMob app, banner unit, IDFA explainer and European consent message |
  | Apple Developer Program | US$99 a year | Only for an iOS release (see "App Store")                                                                                           |

- **Store listing:** `docs/store-listing.md` holds the Play text and form answers; when it changes, update the Play Console to match. The feature graphic and 512 px icon are in `design/store/` (`render.sh` redraws them). `npm run screenshots:store` takes the phone screenshots on the Android emulator into `.maestro/output/store/`.

## App Store

Goal: live on the App Store by Mar 31, 2027, before Avurudu. Decisions and reasons: "iOS App Store release" in `docs/decisions.md`. Check Apple's current rules when starting each step: screenshot sizes, privacy manifests and trader status change often.

| By                  | What                                                                                                                                                                   |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mid-January 2027    | Enroll in the Apple Developer Program (individual). Set up the business contact for EU trader status: the Zoho email, a phone number and an address that can be public |
| End of January 2027 | Ads and config in the app; iPad layout                                                                                                                                 |
| Mid-February 2027   | TestFlight build tested on a real iPhone and iPad; screenshots and listing ready                                                                                       |
| Mar 1, 2027         | Submit for review (leaves time for a rejection and an appeal)                                                                                                          |
| Mar 31, 2027        | Live on the App Store; link the app in AdMob                                                                                                                           |

Epic [#102](https://github.com/gayancharith/lanka-dina/issues/102) has one sub-issue per step, in order.

## Real ads

Production builds (EAS `production` profile) show real Android and iOS ads; every other build shows Google's test ads. Checked against Google's AdMob help pages on Nov 28, 2026, and the iOS SKAdNetwork list on Dec 26, 2026.

**Done for Android**

- The AdMob app and its banner unit; the real app ID in `app.json` and the banner unit in `src/ads/ad-units.ts`.
- The European consent message in "Privacy & messaging".
- `app-ads.txt` is live at `https://gayanwitharana.com/app-ads.txt` (repo `gayancharith/gayanwitharana.com`), and the Play listing names that website.
- The Play Console ads declaration and data safety form.
- The app is linked in AdMob to its Play listing. AdMob's readiness review ("Getting ready") typically takes 2-3 days; until it's approved and `app-ads.txt` is verified (up to 24 hours), ad serving is limited.

**Done for iOS**

- The AdMob iOS app and its banner unit; the real iOS app ID in `app.json` and the banner unit in `src/ads/ad-units.ts`.
- Google's `skAdNetworkItems` list in `app.json`.
- The IDFA explainer message and the European consent message in "Privacy & messaging".
- `prepareAds` shows the tracking prompt before the SDK starts; ads still load if tracking is declined.

**Still to do:** payment details ([#114](https://github.com/gayancharith/lanka-dina/issues/114)) and the European consent message ([#115](https://github.com/gayancharith/lanka-dina/issues/115)), in epic [#103](https://github.com/gayancharith/lanka-dina/issues/103).

**Rules**

- Never tap real ads in our own app; it risks the account being flagged for invalid activity. Test ads are safe to tap.
- Simulators always get test ads. Register a real phone as a test device before running a build with real IDs on it.

## Data sources and translations

Epic [#104](https://github.com/gayancharith/lanka-dina/issues/104): the Sinhala and Tamil holiday names, a Tamil review, the Ministry's own nakath sheet, the traditional rules and Maru, and aya-waya (optional). Each data change publishes without an app release (see `docs/DATA_SOURCES.md`).

## Development build

The app runs as its own development build, not in Expo Go.

- **Build:** `npm run ios` builds locally and installs on the iOS simulator; free, no accounts. Rebuild only after native changes.
- **Android:** `npm run android` builds for the emulator.
- **EAS:** the project is `@gayan89/lankadina` on expo.dev. `eas.json` has three profiles: `development` (dev client, installable APK), `preview` (release APK for testers) and `production` (AAB for Play, build number managed by EAS). Build with `npx eas-cli@latest build --profile <profile> --platform android`. Store releases and version numbers: see `docs/releasing.md`.
