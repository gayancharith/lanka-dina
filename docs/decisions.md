# Decisions

Product decisions agreed with the owner, with the reason for each. The current behavior is in `docs/screens.md`; this file keeps why it is that way and what is still open. Add a section when a planning session settles something.

## Reminders (Dec 5, 2026)

- Each reminder has its own optional, single-line note (100 characters max). Reminders were useless without their own text.
- A day can have several reminders. Editor at `/reminder/[id]`, or `/reminder/new?date=YYYY-MM-DD`; notification ids are `reminder-<id>`.
- Notification title: the note, else the holiday name, else "Reminder · <date>". Body: the holiday and date, or just the date.
- The day note is gone (no `/note` route, no "My note" section). A migration dropped the `notes` table without converting notes, because the app wasn't public yet.
- Every calendar day opens Day detail, which lists that day's reminders and one "Add reminder" button (default 8:00 AM, hidden on past days). Non-holiday days had no way in before.
- Editor field order: note, date, time. The Reminders tab row stays title, then date · time.
- Every reminder change reschedules notifications by itself: screens change reminders only through `src/reminders/reminders.ts` (a rule test checks this), which also builds the Reminders list. Saving a day reminder or turning a bell on asks for notification permission; deleting or turning a bell off doesn't. Data updates, launch, foreground, language and the automatic toggles still reschedule from where they happen. (Dec 22, 2026)
- Bell reminder rows keep a copy of the nakath's Sri Lanka date and time in `reminders.date` and `reminders.time`. Nothing reads them (the list and notifications use the nakath's own time), so they were left without a migration. (Dec 22, 2026)
- Open: no calendar marker for days with reminders yet. The editor shows Cancel and Save even for a saved, unchanged reminder; a "Close until something changes" fix was discussed but not built. Ask before changing either.

## Avurudu read aloud (Dec 7, 2026)

- Version 1 covers Avurudu mode only: no Read buttons on Day detail or Today, and no settings (default voice and speed). Voice commands are deferred.
- The toggle sits in the Avurudu countdown card next to Share. It shows from the day before the first timed nakath until the last one passes. It stays on only while that screen is open and keeps the screen awake (`expo-keep-awake`), because `expo-speech` only speaks in the foreground.
- It speaks 15 minutes before each nakath (name, time, direction, color, notes) and at the time (name, direction, color). Ranges such as Punya kalaya: the start only. Date-only rows are skipped.
- Turning it on announces the next nakath straight away (the full warning if it's within 15 minutes). After the last nakath it says so, switches off and hides.
- Without a voice for the UI language, it speaks the English text with an English voice; with no voice at all, the toggle hides. Tamil speaks what the screen shows (English names where `nameTa` is missing).
- Spoken times in all three languages use the 12-hour clock plus the time of day (morning 4–12, afternoon 12–16, evening 16–19, night 19–4), for example "6:18 in the evening" or "සවස හයයි දහඅටට". The owner, a native Sinhala speaker, confirmed the Sinhala wording.
- Google's Sinhala voice (si-LK) reads digit times like "6.18" with its own පස්වරු wording, so Sinhala times are spoken as number words. The Tamil voice hasn't been checked for the same problem.
- Check on a real device: Sinhala and Tamil voices, and the iOS silent switch.

## Seasonal effects (Dec 9, 2026)

- Themes follow festivals, not seasons, because Sri Lanka has no four seasons. They're data (`data/themes.json`), so a moved Poya date needs no app change.
- The owner overrode the original "play 8 seconds, then settle" spec: effects move slowly and continuously while Calendar is visible, and pause when the tab or app isn't.
- Reduce motion hides falling effects (snow, petals) and keeps the rest still, lanterns included with a steady glow. Settings has a "Seasonal effects" switch, on by default.
- The theme follows today's date, not the month paged to.
- The Avurudu countdown and the milk pot read a year's nakath from one lookup. Their fallbacks stay different on purpose, as `docs/DATA_SOURCES.md` documents: the countdown falls back to the next upcoming nakath, which changes as nakath pass, while the pot's lighting moment must stay fixed. (Dec 22, 2026)
- Setting names chosen by the owner: Sinhala "සෘතුමය ප්‍රයෝග", Tamil "பருவகால விளைவுகள்".
- `manifest.json` lists only holidays, nakath, traditional and aya-waya, because apps up to 1.2.0 reject the whole manifest on an unknown dataset. New datasets go only in `manifest-v2.json`.

## Times on phones outside Sri Lanka (Dec 21, 2026)

- Nakath show on the phone's own clock, at the same moment as in Sri Lanka: Sri Lankans abroad observe them at that moment in their local time. The data keeps the official Sri Lanka times, and the list, countdown, read-aloud and bell reminders all convert them, so a reminder and the screen never disagree. All-day nakath keep their date, and their reminders fire at 8:00 AM on the phone's clock.
- Rahu kalaya and kala horawa are calculated from Colombo's sunrise and sunset, so they stay on the Sri Lanka clock with "Times are Sri Lanka time" when the phone is on another time zone. Showing them converted would suggest they apply where the phone is.
- Not built: Rahu kalaya from the phone's own sunrise. It needs location permission (privacy policy and Play's data safety form), so it waits until after launch.
- The seasonal decoration follows the phone's own date.
- The share image and share text use Sri Lanka time, since they often go to family in Sri Lanka; shared from abroad, they add "Times are Sri Lanka time".
- The Reminders list sorts and hides past items by the phone's clock, like the times it shows.
- Code outside `src/data/` and `src/db/` gets nakath times only as a `NakathTime` value, never the Sri Lanka time text, so these rules live in one place. It answers time facts only (timed or all-day, moment, start of the Sri Lanka day, phone and Sri Lanka clocks, days until, timeline order); reminder and read-aloud rules stay in their own modules. Timeline order follows Sri Lanka time, so an all-day nakath stays before the timed ones on its date wherever the phone is. Rahu kalaya and kala horawa keep their own clock text for now. A rule test fails on `startsAt`, `endsAt` or `parseNakathTime` anywhere outside `src/data/` and `src/db/`, which also catches direct database queries. (Dec 22, 2026)

## One app clock (Dec 22, 2026)

- Screens read now and today only from the app clock (`src/clock/`). In development builds a `?now=` link previews that date or time on every screen (Calendar, Nakath, read-aloud, Upcoming, Reminders, Day detail, the share card) until the app restarts or a link has `?now=off`; links without `?now=` keep the preview. Release builds always use the real clock.
- Notifications, data updates and in-app updates keep the real time, so a preview never schedules notifications or checks for updates at a fake time.

## Android permissions (Dec 18, 2026)

- The release build blocks `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE` (added to every Expo app by `expo-file-system`'s plugin) and `SYSTEM_ALERT_WINDOW` (Expo's template, for developer tools). The app never reads shared storage: the nakath share image is written to the app's cache and shared through a FileProvider.
- `docs/android-permissions.txt` lists what the release build asks for; `npm run release:smoke` fails on any change, so each new permission is checked against Play policy and `site/privacy.html` first.

## Review and checks (Dec 17, 2026)

- The owner reviews behavior on devices, not diffs. Code review is CodeRabbit plus checks in CI; every CodeRabbit thread gets a fix or a reasoned reply before merging.
- A rule that matters becomes a check (`__tests__/project-rules.test.ts`, CI), so it holds whatever tool writes the code.
- Formatting is Prettier with the repo's `.prettierrc`, checked in `npm run check` and CI, so no agent's default formatter rewrites whole files. (Dec 22, 2026)
- A PR whose CodeRabbit review was skipped gets the `needs-own-review` label from a workflow; the agent runs its own review and removes the label. The label doesn't block merging. (Dec 22, 2026)
- Instructions live in `AGENTS.md` and decisions here, not in one AI tool's own files or memory, so the project can change tools without losing them.
- `AGENTS.md` stays short and points to docs (`docs/screens.md`, `docs/data-model.md`, `docs/design-tokens.md`, `docs/e2e.md`) so every agent's context holds only what most tasks need. Judgement rules for reviewers live in `CODING_STANDARDS.md`. (Dec 22, 2026)

## iOS App Store release (Dec 24, 2026)

Planned with the owner; the work and dates are in `docs/roadmap.md` ("App Store").

- Live on the App Store by Mar 31, 2027, so iPhone users get the Avurudu nakath. Submit by Mar 1 to leave time for a rejection and an appeal.
- Enroll in the Apple Developer Program as an individual: the seller is the owner's legal name, like the Play account. An organization needs a legal entity and a D-U-N-S number.
- Declare as an EU trader with business contact details (the Zoho email, a phone number and an address that can be public), so the app is offered in the EU without publishing a home address. Not declaring would leave out all EU countries.
- Real ads from the first iOS release, with their own AdMob app and banner unit. The tracking prompt (AdMob's explainer, then Apple's dialog) shows at first launch inside the existing consent step, before the first ad, like the European consent message on Android.
- iPhone and iPad. On iPad every screen keeps the phone layout in a centered column about 600 px wide, in portrait and landscape; no two-pane layout.
- One version for both platforms: every release ships Android and iOS from the same commit and `version`, and EAS manages each platform's build number.
- Before submitting, test a TestFlight build on a real iPhone and iPad (registered as AdMob test devices), and run the Maestro flows on an iPad simulator.
- Screenshots come from `scripts/store-screenshots.sh`, extended to a 6.9″ iPhone and a 13″ iPad simulator. No App Preview video at launch.
- The App Store listing reuses the Play text and its independent-app wording, and presents the app as a holiday calendar first.
- If Apple rejects the app under guideline 4.3 (fortune telling is listed as saturated), reply that nakath are government-published cultural times for a national holiday, then appeal to the App Review Board. The iOS app keeps the Nakath tab and stays the same as Android.

## Contact email (Nov 29, 2026)

- The privacy policy and Play listing used the owner's personal Gmail (`vgayancharith@gmail.com`) as a stopgap, because a dedicated address was not ready before the Android launch.
- Switch to `lankadina@gayanwitharana.com` on Zoho Mail Free, with DNS verified on `gayanwitharana.com`. The privacy policy, Play listing and Apple EU trader contact use this address. (Dec 26, 2026)
