# Data sources

Where Lankadina's holiday, Poya and nakath data comes from, and how it reaches phones. Never invent or estimate dates or times.

## Public, bank and mercantile holidays (incl. Poya days)

| Priority | Source | Use |
| --- | --- | --- |
| 1 | Holidays gazette (Extraordinary Gazette under the Holidays Act No. 29 of 1971), Ministry of Public Administration, Provincial Councils and Local Government. PDFs on documents.gov.lk | Primary source. The 2027 schedule is already gazetted (25 public and bank holidays) |
| 2 | Central Bank of Sri Lanka, "Bank Holidays for 2027" (cbsl.gov.lk) | Easiest to transcribe. Its B/P/M markers map to `is_bank`, `is_public` and `is_mercantile` |
| 3 | Official government calendar PDF (documents.gov.lk) | Cross-check Poya days |

- A later gazette can amend holidays mid-year (in 2026, the day after Vesak Poya was declared a holiday). Publish the amended year file; phones pick it up without an app release.
- Poya days are dates only. The app doesn't show Poya begin and end times, because no official source publishes them.
- Commercial aggregators (qppstudio, holidaydb, etc.) are sanity checks only, never the source.

## Avurudu nakath (Sinhala and Tamil New Year auspicious times)

- Source: the official Avurudu Nakath Seettuwa issued by the **Ministry of Buddhasasana, Religious and Cultural Affairs**. The 2027 sheet has already been issued.
- The process is unstable. The Department of Cultural Affairs' committee was disbanded in 2024, and the 2026 sheet only came out on 17 March after a dispute. Some years may have no official sheet.
- The set of nakath changes between years (2026 added "placing the oil pot on the hearth" and times for leaving for urgent duties).

In the app:
- Nakath rows are data per year. Never hardcode the list, the count or the names of items.
- Each year file names the row the Avurudu countdown uses. If that row is missing, the countdown uses the next upcoming nakath.
- If a year has no official sheet, a named astrologer association's table may be used, labeled with its own source and never as official.
- Do not copy tables from third-party astrology websites.

## Rahu kalaya, kala horawa, maru direction, aya-waya

No government body publishes these. They are traditional rules or yearly tables.

- **Rahu kalaya and kala horawa** are calculated on the phone from Colombo sunrise and sunset: the day is split into 8 equal parts with one fixed part per weekday for Rahu kalaya, and planetary hours run from sunrise in a fixed planet order for kala horawa. The rule settings (weekday parts, planet order) live in `traditional.json` with their source, so a better reference only needs a data update. Label them "Calculated from sunrise and sunset · Colombo".
- **Maru direction** uses a fixed direction per weekday from `traditional.json`. Hidden until all 7 days come from a cited reference (the app hides it while any weekday is `null`).
- **Aya-waya** comes from a yearly file (`aya-waya-<year>.json`) with all 12 lagnas. The card is hidden for any year without a file. There is no file yet: the unverified 2027 sample was removed on Dec 1, 2026. Add `aya-waya-2027.json` once there is a sourced table, and check whether the official nakath sheet includes it.

## Seasonal themes

`data/themes.json` decides which festival decoration the Calendar header shows. It is the app's own choice, not sourced data, so its `source` is "Lankadina" and Settings doesn't list it.

- Each item has an `id`, an `effect` the app knows (`snow`, `lanterns`, `lotus-petals`, `torches`, `blossoms`, `avurudu-table`, `sun-rays`, `crescent`, `oil-lamps`, `bunting`, `full-moon`) and when it shows: `holiday` (a holiday id without its year, for example `vesak-full-moon-poya-day`, or a list of ids when CBSL spells a holiday differently between years, such as `id-ul-fitre` and `eid-ul-fitr`) or `holidayType: "poya"` (any Poya day), with `daysBefore` and `daysAfter` (0–30); or `from` and `to` as `MM-DD` (a range may wrap past New Year).
- A holiday theme may add `litFromNakath`, a nakath `key` (for example `lighting-the-hearth`). The Avurudu milk pot boils over from that nakath's time in the holiday's year. If the year has no such row it uses the row the countdown names, and without nakath data, the holiday's date.
- When windows overlap, the holiday closest to the date wins, then the earlier item in the file; any holiday theme beats a date range. CI checks that every holiday id a theme names exists in the holiday data.
- Holiday themes follow the holiday data, so a moved Poya date needs no theme change. If a year's holiday file lacks that holiday, its theme doesn't show.
- An effect name the installed app doesn't know is skipped, so a new effect can be listed before every phone has the release that draws it.

## Data files

- The data lives in `data/` in this (public) repository: one file per dataset per year, for example `holidays-2026.json`, `holidays-2027.json`, `nakath-2027.json`, `aya-waya-<year>.json` (none yet), plus `traditional.json`.
- Every file has `source` (`en`, with optional `si` and `ta`; Sinhala and Tamil fall back to English), `source_url` and `retrieved_at`. Provenance is stored per file, not per row.
- Ids are stable and don't contain the date, for example `2027-thai-pongal`, so a date correction keeps the same row.
- `holidays-2026.json` and `holidays-2027.json` come from the Central Bank's "Bank Holidays" pages (retrieved Nov 29, 2026). Their dates, flags and English names are CBSL's. The Sinhala and Tamil names are draft translations by Claude, not CBSL's wording; have a native speaker review them or check them against CBSL's Sinhala and Tamil pages (see `docs/glossary.md`). `sample-traditional.json` is still sample data.

## Updates without an app release

- GitHub Pages publishes `data/` together with `manifest-v2.json`, which lists every file and its version, at https://lankadina.gayanwitharana.com/. The `Publish data` workflow runs on every push to `main` that changes `data/`: it validates every file, builds the site with `scripts/build-data-site.mjs` and deploys it. Repository settings → Pages → Source must be "GitHub Actions", with the custom domain `lankadina.gayanwitharana.com` (DNS: a `lankadina` CNAME to `gayancharith.github.io` at Namecheap).
- `manifest.json` is still published for app versions up to 1.2.0. It lists only `holidays`, `nakath`, `traditional` and `aya-waya` files, because those versions reject the whole manifest if it names any other dataset. Newer versions read `manifest-v2.json` and skip datasets they don't know.
- The app bundles the same files, each with its own version. On launch and when it returns to the foreground (at most once an hour), it fetches the manifest and downloads only files with a higher version than the phone has.
- A downloaded file replaces its whole dataset-year in SQLite in one transaction, so removed holidays disappear. Offline or on any error, the app keeps what it has.
- After an update, notifications are rescheduled. A custom reminder linked to a removed or moved holiday keeps its date and loses the link. A nakath bell reminder is deleted along with its nakath.
- Every data PR runs the app's validation in CI before it can be published (`__tests__/data-folder.test.ts`: each file matches the schema in `src/data/data-file-schema.ts`, is named after its dataset and year, and is bundled with the app). The phone validates downloaded files with the same schema and skips any that don't match.

## How to change data

1. Edit the file in `data/` (on GitHub's website or locally), for example add an amended holiday to `holidays-2027.json`.
2. Increase its `version` by 1 (CI fails a PR that changes a file without a higher version, because phones would skip it), and set `retrievedAt` to the day you read the source. Update `source` and `sourceUrl` if the source changed.
3. Open a PR. CI checks the file; merge when it passes.
4. The `Publish data` workflow deploys it. Phones pick it up the next time the app opens (at most an hour later if it's already open), and reschedule their reminders.

A new year is a new file, for example `holidays-2028.json` at version 1. Import it in `src/data/data-files.ts` in the same PR (CI checks this). Phones already installed download it; the next app release also bundles it.

## Showing sources in the app

- The source name comes from the data file, in the user's language. Without a source, nothing is shown.
- Settings shows one line per holiday year: source, updated date (`retrieved_at`), linked to `source_url` when one exists.
- The Avurudu view names the nakath year's source after the last nakath, as plain text with no link.
- Data changes go through `data/`; only new calculations or features need an app release.
