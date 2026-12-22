# Data model (SQLite)

Tables in `src/db/schema.ts`. After changing the schema, run `npm run db:generate`.

- holidays(id, date TEXT ISO, name_en, name_si, name_ta, type: 'poya'|'public', is_public, is_bank, is_mercantile, about_en, about_si, about_ta)
- nakath(id, year, sort_order, key, name_en, name_si, name_ta, starts_at, ends_at NULL, direction NULL, color NULL, notes_en, notes_si, notes_ta)
- traditional_rules(id 1, rules JSON): Rahu kalaya parts, day rulers, horawa order, Maru directions and the location (Colombo) from `data/*traditional.json`; Rahu kalaya and kala horawa are calculated from that day's sunrise and sunset (`suncalc`)
- aya_waya(year, lagna, aya, waya): from `data/aya-waya-<year>.json`
- seasonal_themes(id 1, rules JSON): the theme rules from `data/themes.json`
- data_sources(dataset: 'holidays'|'nakath'|'traditional'|'aya-waya'|'themes', year (0 for traditional and themes), version, source_en, source_si, source_ta, source_url, retrieved_at, countdown_key): one row per data file in `data/`; `applyDataFile` replaces that dataset-year when a file has a higher version
- reminders(id, holiday_id NULL, nakath_id NULL, date, time, note NULL, kind: 'auto'|'custom', enabled)
- settings: language, languageChosen, week_start, lagna, seasonalEffects
