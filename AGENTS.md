# Lankadina — Sri Lankan calendar app

Android-first app for Sri Lankan public, bank and mercantile holidays, Poya days, and auspicious times (nakath).
Reference mockups: the `design/*.dc.html` files (HTML mockups, 390×844). Match layout, spacing and colors; do not copy their markup.

This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Read first

- This file holds the instructions for every coding agent and tool. `CLAUDE.md` only imports it for Claude Code. Put new rules here, never only in one tool's own file or memory.
- Before changing anything in `data/`, how data loads or updates, or the sources the app shows: read `docs/DATA_SOURCES.md`. Its rules apply as if they were written here.
- Before planning or changing a feature: read its entry in `docs/decisions.md`, and record new product decisions there.
- Remaining work: `docs/roadmap.md`. Store releases and version numbers: `docs/releasing.md`.

## Planning

- When planning or building a screen, list its states (new, viewing an existing item, editing, empty, error) and agree with the user on what each shows. Sketch the states the `design/` mockups don't cover, and encode the agreed behavior in a screen test.
- Call out any behavior the plan didn't decide instead of choosing silently.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Stack

- Expo (default template, TypeScript, Expo Router), development build with `expo-dev-client` (not Expo Go). `npm run ios` builds and installs it on the simulator (`expo run:ios`); rebuild only after native changes (a new native library, `app.json`, an SDK upgrade). `npm start` serves JavaScript to the installed build. `npm run android` builds for the Android emulator (`Pixel_7_Pro_API_34`; set `JAVA_HOME` to JDK 17). If the app shows code you've already changed, Metro is stale: restart it with `npx expo start --dev-client -c`
- Styling: NativeWind v4 with tailwindcss@^3.4.17. Design tokens live in `tailwind.config.js`; use `className`, not StyleSheet, for new UI
- expo-sqlite with Drizzle ORM: holidays, nakath + user reminders stored on device. Schema in `src/db/schema.ts`; after changing it run `npm run db:generate` (migrations in `src/db/migrations` ship with the app and run at startup)
- i18next (react-i18next) for translations
- State: React state/context first; add Zustand only if shared state gets painful
- expo-notifications: local reminders
- react-native-google-mobile-ads: AdMob banner. The real Android banner unit (`src/ads/ad-units.ts`) only runs in builds with `EXPO_PUBLIC_REAL_ADS=true`, which only the EAS `production` profile sets; every other build shows Google's test ads. Never tap real ads. `app.json` has the real Android AdMob app ID and Google's sample iOS one. `prepareAds` gathers consent before it starts the SDK; `<AdBanner />` goes in a screen's `ScreenScrollView` `footer` and hides itself until ads are ready or when an ad fails to load. `EXPO_PUBLIC_STORE_SCREENSHOTS=true` (set only on the Metro that `scripts/store-screenshots.sh` uses) leaves the banner out of development builds only
- i18n: English (default), Sinhala, Tamil. Store all UI strings in `src/locales/{en,si,ta}.json`; missing Sinhala/Tamil keys fall back to English
- expo-in-app-updates: Google Play flexible in-app updates on Android (`checkForAppUpdate`, at most once a day on launch; quiet when offline or not installed from Play). Once downloaded, the library installs the update and restarts the app
- react-native-view-shot + expo-sharing: the nakath share image (`/nakath-share` modal previews the card, captures it as PNG and opens the share sheet; falls back to text when file sharing isn't available)
- No backend. Holiday and nakath data live in `data/`, ship bundled with the app, and update from GitHub Pages without an app release (see docs/DATA_SOURCES.md). `updateRemoteData` checks `manifest-v2.json` at most hourly on launch and foreground; screens that read data wrap their content in `DataScope`, which remounts it after an update (the React Compiler memoizes data reads)

## Design tokens

- Light and dark palettes live in `src/constants/colors.js`; mockups are `design/*.dc.html` (light) and `design/*Dark.dc.html` (dark)
- Use semantic class names (`bg-background`, `text-text-muted`, `bg-inverse text-on-inverse`); never hardcode colors or `text-white` in components
- Colors outside `className` (tab bar, icon tints, navigation theme) come from `useThemeColors()`
- Today circle, selected chips and primary buttons: `bg-inverse` with `text-on-inverse`; selected segment: `bg-elevated`
- Poya and nakath use the amber/poya token (light #B45309, dark #F59E0B). The Avurudu countdown card and active nakath bells use a poya tint background (light #FFFBEB, dark #3A2A0A); add it as a semantic token if it doesn't exist
- Font: Inter; Noto Sans Sinhala and Noto Sans Tamil for those languages (load via expo-font)
- Radius: cards 14, pills 999, buttons 14. Touch targets ≥ 44
- Section labels: 13px, 600, uppercase, letter-spacing 0.06em, muted

## App navigation

Bottom tabs (5): Calendar, Upcoming, Nakath, Reminders, Settings. Day detail is a stack screen pushed from Calendar/Upcoming.

First launch: `/language` asks for the language (සිංහල, தமிழ், English; one tap saves it and opens Calendar). `Stack.Protected` guards in the root layout keep every other screen behind it until `languageChosen` is set; installs that saved a valid language before the picker existed count as chosen. Notifications and the ads consent form wait for the choice.

## Screens

1. Calendar (month view; mockups `design/MainCard*.dc.html`): today's weekday and date at the top; the month sits in one rounded card holding the month/year header with prev/next and a Today pill when another month is shown, the weekday row, the grid and the legend; swipe the grid left/right to change months (`MonthPager`, a native paging `FlatList`; each month's height comes from its week count); 7-column grid, week starts Sunday (setting); Poya dates and today are filled circles (Poya `bg-poya-fill`, today `bg-inverse`, today on a Poya adds a `border-poya` ring); public holidays get an accent number and dot; Sundays use `text-sunday`; legend; "This month" list of holiday cards. AdMob banner above tab bar.
   - Seasonal effects (mockups `design/MainSnow*.dc.html`, `design/MainVesak*.dc.html`; later themes have no mockups): a decorative layer in the header band only, behind the date text and never over the card. Themes follow festivals, not seasons: `data/themes.json` lists each theme's effect and when it shows (one or more holiday ids without the year, or `holidayType: "poya"` for any Poya, plus days before and after; or a `MM-DD` date range). The holiday closest to the date wins, then file order; a holiday theme beats a date range; unknown effects are skipped. Effects live in `src/components/seasonal/` (Reanimated and plain views, colors as tokens): December snow, Vesak lanterns, Poson lotus petals, Esala torches, the Avurudu table (mockups `design/MainAvurudu*.html`, plain HTML; from 13 days before New Year day, so Apr 1, to 3 days after: kavum, kokis and aluwa on a banana leaf, a clay milk pot and a lit brass lamp, drawn as SVGs in `assets/images/seasonal/` and shown with `expo-image`; the pot sits calm until the nakath that `litFromNakath` names, the hearth-lighting one, then the fire lights and the milk boils over until the window ends; the sweets are dropped when the date text leaves too little room), Thai Pongal sun and kolam, a crescent and stars (Ramazan, Hajj, Milad-un-Nabi), oil lamps (Deepavali, Maha Sivarathri), Independence Day bunting and a full moon on other Poya days. Christmas keeps the snow; Good Friday and May Day have none. Everything stays on the right of the header, clear of the date. They follow today's date, not the month shown, animate slowly and continuously while Calendar is visible (deliberately not the spec's "8 seconds then still"), and pause when the tab or app isn't visible. Reduce motion hides falling effects and keeps the rest still; the Settings switch turns them off. Dev builds take `lankadina://?now=2027-05-18` to preview a date (the Calendar's today, month and theme all follow it); `.maestro/review/seasonal-effects.yaml` screenshots every theme in light and dark
2. Day detail: large date, holiday name (Poya in amber), type pills (Public/Bank/Mercantile), Rahu kalaya + Maru direction cards for that weekday (tap opens Nakath; Maru is hidden until all 7 weekdays have a direction), About text, that day's reminders (time and note; tap to edit). Button: Add reminder (hidden on past days). No ad.
3. Upcoming: filter chips (All / Poya / Holidays), list grouped by month with "In N days" countdown. AdMob banner above tab bar.
4. Nakath: segmented control Avurudu / Today. AdMob banner above tab bar.
   - Times: nakath show on the phone's own clock at the same moment as in Sri Lanka (the data holds Sri Lanka times; `toPhoneClock` converts them), so reminders, read-aloud and the countdown agree with the screen. The share image and text use Sri Lanka time. Rahu kalaya and kala horawa are Colombo's (from Colombo sunrise), shown on the Sri Lanka clock, with "Times are Sri Lanka time" when the phone is on another time zone (`src/utils/sri-lanka-time.ts`)
   - Avurudu: countdown card to the New Year dawn with a Share button; timeline of that year's nakath, entirely from the data (the items and their count change between years), followed by the source line from the year's data as plain text (no link). Each row: date, time, name, direction/color detail, and a bell toggle that schedules a reminder.
   - Today: Rahu kalaya card with time range and "Now / Not now" status; Maru direction (hidden until all 7 weekdays have one); current kala horawa; aya-waya card ("Set lagna" prompt, then the user's income/expense numbers for the year; hidden for a year without an `aya-waya-<year>.json`).
5. Reminders: automatic toggles (Every Poya day — evening before 7:00 PM; Long weekends — 2 weeks ahead), scheduled reminders list, + button to add. No ad. A day can have several reminders; each has an optional single-line note (100 characters max) that becomes the notification title (else the holiday name, else the date). Editor: `/reminder/[id]`, or `/reminder/new?date=YYYY-MM-DD`.
6. Settings: language segmented control (English / සිංහල / தமிழ்), week starts on (Sunday/Monday), appearance (System/Light/Dark) with a "Seasonal effects" switch (on by default), Notifications, Remove ads (coming soon), Privacy policy (opens `site/privacy.html` on the GitHub Pages site; keep that page true to what the app does with data), Holiday data updated date. No ad.

## Data model (SQLite)

- holidays(id, date TEXT ISO, name_en, name_si, name_ta, type: 'poya'|'public', is_public, is_bank, is_mercantile, about_en, about_si, about_ta)
- nakath(id, year, sort_order, key, name_en, name_si, name_ta, starts_at, ends_at NULL, direction NULL, color NULL, notes_en, notes_si, notes_ta)
- traditional_rules(id 1, rules JSON): Rahu kalaya parts, day rulers, horawa order, Maru directions and the location (Colombo) from `data/*traditional.json`; Rahu kalaya and kala horawa are calculated from that day's sunrise and sunset (`suncalc`)
- aya_waya(year, lagna, aya, waya): from `data/aya-waya-<year>.json`
- seasonal_themes(id 1, rules JSON): the theme rules from `data/themes.json`
- data_sources(dataset: 'holidays'|'nakath'|'traditional'|'aya-waya'|'themes', year (0 for traditional and themes), version, source_en, source_si, source_ta, source_url, retrieved_at, countdown_key): one row per data file in `data/`; `applyDataFile` replaces that dataset-year when a file has a higher version
- reminders(id, holiday_id NULL, nakath_id NULL, date, time, note NULL, kind: 'auto'|'custom', enabled)
- settings: language, languageChosen, week_start, lagna, seasonalEffects (store wherever settings currently live)

## Testing

- `npm run check` runs typecheck, lint, the Prettier check (`npm run format` fixes it) and Jest, then Jest again in a US time zone (`npm run test:abroad`), which skips tests named "on a phone in Sri Lanka" (tests of exact Sri Lankan clock text). Such a test checks only displayed or spoken text; when something happens (a notification, an announcement) goes in a separate test that runs in both time zones. Code outside `src/utils/` turns nakath times into moments only through `getNakathMoment` and `toPhoneClock` (a rule test checks this). `npm run check` must pass before any commit. CI also checks that migrations match the schema and that every changed `data/` file has a higher `version` (`scripts/check-data-versions.mjs`)
- A rule that matters goes into a check, not only into these instructions. `__tests__/project-rules.test.ts` enforces no hardcoded colors or English UI text in `src/`, matching light/dark tokens, Sinhala/Tamil keys that exist in English, the app ID, matching versions, real ads only in `production`, the ad banner only on Calendar, Upcoming and Nakath, no test-ID queries, executable scripts, and store listings that fit Play's limits and name every holiday source. When a review finding comes up twice, add a check for it
- Tests live in `__tests__/` (never inside `src/app/`, where every file is a route). Jest config and mocks live in `jest/`; tests run against an in-memory better-sqlite3 database with the real migrations and the bundled data files
- Test behavior through what users see: query by role, label or text, not by styles or test IDs
- Screen tests use `renderRouter` from `expo-router/testing-library` with the real `src/app` routes; the tabs layout is swapped for `<Slot />` because native tabs render every tab at once
- Every bug fix comes with a test that fails without the fix
- End-to-end: `npm run e2e` runs the Maestro flows in `.maestro/` against the installed development build (`com.gayanwitharana.lankadina`) on the booted iOS simulator; add `--device emulator-5554` to run them on Android. Flows must pass on both; use `runFlow: when: platform:` for platform-specific steps such as the share sheet. On the Android emulator, run `adb reverse tcp:8081 tcp:8081` first, and turn off Gboard's stylus handwriting (`adb shell settings put secure stylus_handwriting_enabled 0`), or its tutorial interrupts typing. Metro must be running on port 8081. Each flow starts with `subflows/open-route.yaml` (fresh launch through the dev-build link, switch to English, then a `lankadina://` deep link). Open every link with `subflows/open-link.yaml`, which confirms iOS's "Open in Lankadina?" dialog and ends with `subflows/assert-no-errors.yaml`. `open-route` also picks English on the first-launch language picker and answers the ads consent screen on a fresh install (`subflows/allow-ads-consent.yaml`). Run `subflows/allow-notifications.yaml` after any step that can trigger the notification permission prompt. Match times with `.` before AM/PM (iOS formats them with a narrow no-break space). Screenshots land in `.maestro/output/` (gitignored)
- Translation review: `npm run screenshots:si` and `npm run screenshots:ta` screenshot every screen in that language, light and dark, for checking text overflow (flows in `.maestro/review/`, not part of `npm run e2e`)

## Pull requests and review

- PR body: the four lines of `.github/pull_request_template.md`: why, decisions (mark the ones you made without asking), evidence (checks, Maestro flows, devices) and what wasn't verified
- `main` requires a passing CI `check` job and resolved review threads, so `gh pr merge` fails until both hold
- CodeRabbit reviews each PR. Before merging, wait for its review, then answer every thread: fix it (a bug fix comes with a failing test), or reply why not (an accepted risk, or a follow-up added to `docs/roadmap.md`), then resolve the thread (GraphQL `resolveReviewThread`). Tell the user about any finding you didn't fix
- If CodeRabbit skips the PR (review limit), the `CodeRabbit skip` workflow labels it `needs-own-review`. Before merging, check the labels (`gh pr view --json labels`); with that label, run an AI code review of the branch with your own tool, handle its findings the same way, then remove the label
- Before every production build, run `npm run release:smoke` (see `docs/releasing.md`)

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
- Holiday data must come from the official gazette; never invent dates
- Avurudu nakath must come from the Ministry of Buddhasasana, Religious and Cultural Affairs official list; never invent times, directions or colors. Show the source in the app
- Do not copy content from third-party astrology sites
- Data files still awaiting a source are named `sample-*` (currently `sample-traditional.json`); replace them before release. There is no aya-waya file until a sourced table exists
- Keep the app fully usable offline
- App ID: `com.gayanwitharana.lankadina` for Android (`package`) and iOS (`bundleIdentifier`). Permanent after publishing; never change it
