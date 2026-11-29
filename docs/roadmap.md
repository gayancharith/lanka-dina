# Roadmap

Goal: Lankadina in the Google Play store before Avurudu, Apr 14, 2027.

## Done

Fonts, SQLite with Drizzle, the Nakath tab (Avurudu and Today), day detail notes and reminders, the Reminders screen with local notifications, Sinhala and Tamil translations (the app starts in the phone's language), data files with sources, Rahu kalaya and kala horawa from sunrise and sunset, updates from GitHub Pages without an app release, the official 2027 Avurudu nakath, the nakath share image, the development build (app ID `com.gayanwitharana.lankadina`, iOS simulator), AdMob test banners on Calendar, Upcoming and Nakath with the consent step, the app icon and splash screen (source SVGs and `render.sh` in `design/icon/`), the privacy policy page (`site/privacy.html`, linked from Settings), a "Privacy choices" row to change ad consent, the first Android run (all Maestro flows pass on the emulator), the EAS project with build profiles and a development build on a real Android phone, and the Play Store feature graphic and screenshot flow.

## Build next

1. **Release prep in the app.**
   - Privacy policy: have the wording checked before release, and decide whether to keep the personal contact email in `site/privacy.html` or switch to a dedicated one.
   - Check the "Privacy choices" row with a real consent message (needs the AdMob account; it only shows where a consent choice is required).
   - Real AdMob IDs (see "Real ads" below; needs the AdMob account).
2. **Exact-time reminders on Android (later).** For now the app declares no exact-alarm permission, so on Android 14 and later reminders can arrive a few minutes late. Decided Nov 29, 2026 to avoid Play review risk at launch. Revisit after launch: test on a real phone how late reminders arrive, then consider `USE_EXACT_ALARM` (granted automatically; Play allows it for calendar apps, with a declaration) or `SCHEDULE_EXACT_ALARM` (the user switches it on).

## Needs you

- **Official holiday data.** Download the 2026 and 2027 lists in a browser (the Central Bank's "Bank Holidays" page or the Holidays gazette on documents.gov.lk; both block automated downloads). See "Remaining data sources" below.
- **Tamil review.** A native speaker reviews the Tamil terms in `docs/glossary.md` and the app screenshots (`npm run screenshots:ta`). Add sourced Tamil terms for Maru direction, kala horawa and aya-waya.
- **Accounts:**

  | Account | Cost | Needed for |
  | --- | --- | --- |
  | Google Play developer | US$25 once | Publishing on Android |
  | AdMob | Free | The real app and ad unit IDs. Set up the consent and tracking messages under "Privacy & messaging" |
  | Apple Developer Program | US$99 a year | Only for an iOS release |

- **12 testers for the Play closed test** (see the deadline below).
- **Store listing:** description, and the "contains ads" and data safety forms. The feature graphic and 512 px icon are in `design/store/` (`render.sh` redraws them). `npm run screenshots:store` takes the phone screenshots on the Android emulator into `.maestro/output/store/`; retake them once the real holiday data is in, since they show the sample holidays.

## Play Store deadline

A new personal Play account must run a closed test with at least 12 testers, opted in for 14 days in a row, before it can apply for production access. Review then usually takes up to 7 days.

| By | What |
| --- | --- |
| January 2027 | Open the Play account and find 12 testers |
| Mid-February 2027 | Start the closed test with a release build |
| Early March 2027 | Apply for production access |
| Before Apr 14, 2027 | Live in the store |

## Real ads

The app shows Google's test ads. Real ads need the steps below. Checked against Google's AdMob help pages on Nov 28, 2026.

**Before the app is live**

1. Create the AdMob account and add the app as unpublished ("useful to set up and test your app before you release").
2. Create a banner ad unit for Android (and iOS if we ship there).
3. In "Privacy & messaging", set up the European consent message and the iOS tracking (IDFA) message.
4. Put the real IDs in the code: the app IDs in `app.json` (needs a rebuild), the banner unit per platform in `src/ads/ad-units.ts` (real IDs in release builds, the test unit in development), and for iOS Google's `skAdNetworkItems` list.
5. Put `app-ads.txt` at the root of the developer website (`gayanwitharana.com/app-ads.txt`), and list that website in the store listing. Required for new apps since January 2025.
6. In the Play Console, declare that the app contains ads and fill in the data safety form. The privacy policy must mention ads.

**After the app is live**

1. Link the app in AdMob to its store listing. That starts AdMob's app readiness review, which typically takes 2-3 days. Until it's approved and `app-ads.txt` is verified (up to 24 hours), ad serving is limited.
2. Add payment details. Identity and address verification start at US$10 of earnings; payouts start at US$100.

**Rules**

- Never tap real ads in our own app; it risks the account being flagged for invalid activity. Test ads are safe to tap.
- Simulators always get test ads. Register a real phone as a test device before running a build with real IDs on it.

## Remaining data sources

Each one is a data change in `data/`, published without an app release (see `docs/DATA_SOURCES.md`). All of them are needed before release.

- **Holidays 2026 and 2027:** still `sample-holidays`. Replace the sample files with `holidays-2026.json` and `holidays-2027.json` at version 2, from the official list.
- **Nakath sheet link:** `nakath-2027.json` links to gazette.lk's copy of the Ministry's sheet. Replace it with the Ministry's own URL when one is published, and add Tamil names from the Tamil sheet.
- **Traditional rules:** cite a reference for the Rahu kalaya parts and horawa order, and complete Maru for all 7 days (`sample-traditional.json`).
- **Aya-waya:** `aya-waya-2027.json` still holds the unverified sample numbers. Replace them with a sourced table (bump `version`, set `source`). Years without a file hide the card.

## Development build

The app runs as its own development build, not in Expo Go.

- **Build:** `npm run ios` builds locally and installs on the iOS simulator; free, no accounts. Rebuild only after native changes.
- **Android:** `npm run android` builds for the emulator.
- **EAS:** the project is `@gayan89/lankadina` on expo.dev. `eas.json` has three profiles: `development` (dev client, installable APK), `preview` (release APK for testers) and `production` (AAB for Play, build number managed by EAS). Build with `npx eas-cli@latest build --profile <profile> --platform android`.
