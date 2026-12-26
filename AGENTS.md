# Lankadina — Sri Lankan calendar app

Android-first app for Sri Lankan public, bank and mercantile holidays, Poya days, and auspicious times (nakath).
Reference mockups: the `design/*.dc.html` files (HTML mockups, 390×844). Match layout, spacing and colors, and build the UI from our own components.

## Read first

- This file holds the instructions for every coding agent and tool. `CLAUDE.md` only imports it for Claude Code. Put new rules here, where every tool reads them.
- Before changing anything in `data/`, how data loads or updates, or the sources the app shows: read `docs/DATA_SOURCES.md`. Its rules apply as if they were written here.
- Before planning or changing a feature: read its entry in `docs/decisions.md`, and record new product decisions there.
- Before changing a screen or anything users see (times, notifications, sharing, the privacy policy): `docs/screens.md`; for styling, `docs/design-tokens.md`.
- Before changing the database schema: `docs/data-model.md`.
- Before writing or running Maestro flows or translation screenshots: `docs/e2e.md`.
- What reviewers check beyond the tests: `CODING_STANDARDS.md`.
- Remaining work: `docs/roadmap.md` and the GitHub epics it links (#102 App Store, #103 Android, #104 data); each sub-issue holds the steps. Store releases and version numbers: `docs/releasing.md`.

## Planning

- When planning or building a screen, list its states (new, viewing an existing item, editing, empty, error) and agree with the user on what each shows. Sketch the states the `design/` mockups don't cover, and encode the agreed behavior in a screen test.
- Call out any behavior the plan didn't decide instead of choosing silently.

## Expo has changed: read the versioned docs

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need and answer from the docs.

## Commands

- Add packages with `npx expo install <package>`, which resolves SDK-compatible versions. `npx expo install --fix` repairs incompatible versions; `npx expo-doctor` diagnoses dependency and config issues.
- Scripts live in `package.json`. A task is done when `npm run check` passes.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `npx eas-cli@latest <command>`; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Stack

- Expo (default template, TypeScript, Expo Router), development build with `expo-dev-client` (not Expo Go). `npm run ios` builds and installs it on the simulator (`expo run:ios`); rebuild only after native changes (a new native library, `app.json`, an SDK upgrade). `npm start` serves JavaScript to the installed build. `npm run android` builds for the Android emulator (pick one from `emulator -list-avds`; set `JAVA_HOME` to JDK 17). If the app shows code you've already changed, Metro is stale: restart it with `npx expo start --dev-client -c`
- Styling: NativeWind v4 with tailwindcss@^3.4.17. Design tokens live in `tailwind.config.js`; use `className`, not StyleSheet, for new UI
- expo-sqlite with Drizzle ORM: holidays, nakath + user reminders stored on device. Schema in `src/db/schema.ts`; after changing it run `npm run db:generate` (migrations in `src/db/migrations` ship with the app and run at startup)
- i18next (react-i18next) for translations
- State: React state/context first; add Zustand only if shared state gets painful
- expo-notifications: local reminders
- react-native-google-mobile-ads: AdMob banner. The real Android and iOS banner units (`src/ads/ad-units.ts`) only run in builds with `EXPO_PUBLIC_REAL_ADS=true`, which only the EAS `production` profile sets; every other build shows Google's test ads. Tap only test ads: tapping real ones breaks AdMob policy. `app.json` has the real Android and iOS AdMob app IDs, Google's `skAdNetworkItems` list, and the iOS tracking usage description. `prepareAds` gathers consent (and on iOS the tracking prompt) before it starts the SDK; ads still load if the user declines tracking. `<AdBanner />` goes in a screen's `ScreenScrollView` `footer` and hides itself until ads are ready or when an ad fails to load. `EXPO_PUBLIC_STORE_SCREENSHOTS=true` (set only on the Metro that `scripts/store-screenshots.sh` uses) leaves the banner out of development builds only
- i18n: English (default), Sinhala, Tamil. Store all UI strings in `src/locales/{en,si,ta}.json`; missing Sinhala/Tamil keys fall back to English
- expo-in-app-updates: Google Play flexible in-app updates on Android (`checkForAppUpdate`, at most once a day on launch; quiet when offline or not installed from Play). Once downloaded, the library installs the update and restarts the app
- react-native-view-shot + expo-sharing: the nakath share image (`/nakath-share` modal previews the card, captures it as PNG and opens the share sheet; falls back to text when file sharing isn't available)
- No backend. Holiday and nakath data live in `data/`, ship bundled with the app, and update from GitHub Pages without an app release (see docs/DATA_SOURCES.md). `updateRemoteData` checks `manifest-v2.json` at most hourly on launch and foreground; screens that read data wrap their content in `DataScope`, which remounts it after an update (the React Compiler memoizes data reads)

## Testing

- `npm run check` runs typecheck, lint, the Prettier check (`npm run format` fixes it) and Jest, then Jest again in a US time zone (`npm run test:abroad`), which skips tests named "on a phone in Sri Lanka" (tests of exact Sri Lankan clock text). Such a test checks only displayed or spoken text; when something happens (a notification, an announcement) goes in a separate test that runs in both time zones. Nakath times reach code outside `src/data/` and `src/db/` only as a `NakathTime` value (`src/data/nakath-time.ts`), which answers the moment, the phone and Sri Lanka clocks and the timeline order; the Sri Lanka time text stays inside those folders (a rule test checks this). `npm run check` must pass before any commit. CI also checks that migrations match the schema and that every changed `data/` file has a higher `version` (`scripts/check-data-versions.mjs`)
- A rule that matters goes into a check, not only into these instructions. `__tests__/project-rules.test.ts` enforces no hardcoded colors or English UI text in `src/`, matching light/dark tokens, Sinhala/Tamil keys that exist in English, the app ID, matching versions, real ads only in `production`, the ad banner only on Calendar, Upcoming and Nakath, no test-ID queries, executable scripts, and store listings that fit Play's limits and name every holiday source. When a review finding comes up twice, add a check for it
- Tests live in `__tests__/`, outside `src/app/`, where every file is a route. Jest config and mocks live in `jest/`; tests run against an in-memory better-sqlite3 database with the real migrations and the bundled data files
- Test behavior through what users see: query by role, label or text, not by styles or test IDs
- Screen tests use `renderRouter` from `expo-router/testing-library` with the real `src/app` routes; the tabs layout is swapped for `<Slot />` because native tabs render every tab at once
- Every bug fix comes with a test that fails without the fix

## Pull requests and review

- PR body: the four lines of `.github/pull_request_template.md`: why, decisions (mark the ones you made without asking), evidence (checks, Maestro flows, devices) and what wasn't verified
- `main` requires a passing CI `check` job and resolved review threads, so `gh pr merge` fails until both hold
- CodeRabbit reviews each PR. Before merging, wait for its review, then answer every thread: fix it (a bug fix comes with a failing test), or reply why not (an accepted risk, or a follow-up added to `docs/roadmap.md`), then resolve the thread (GraphQL `resolveReviewThread`). Tell the user about any finding you didn't fix
- If CodeRabbit skips the PR (review limit), the `CodeRabbit skip` workflow labels it `needs-own-review`. Before merging, check the labels (`gh pr view --json labels`); with that label, run an AI code review of the branch with your own tool, handle its findings the same way, then remove the label
- Before every production build, run `npm run release:smoke` (see `docs/releasing.md`)

## Rules

- `ios/` and `android/` are generated (Continuous Native Generation): configure native behavior in `app.json` and config plugins, and leave those folders to prebuild.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
- Holiday dates come from the official sources in `docs/DATA_SOURCES.md`, never from estimates
- Avurudu nakath times, directions and colors come only from the Ministry of Buddhasasana, Religious and Cultural Affairs official list. Show the source in the app
- Write content in our own words rather than copying third-party astrology sites
- Data files still awaiting a source are named `sample-*` (currently `sample-traditional.json`); replace them before release. There is no aya-waya file until a sourced table exists
- Keep the app fully usable offline
- Keep `site/privacy.html` true to what the app does with data
- App ID: `com.gayanwitharana.lankadina` for Android (`package`) and iOS (`bundleIdentifier`). Permanent after publishing: keep it exactly as is
