# Releasing

How to ship a new version of the app to Google Play.

## Version numbers

Android shows a release as `<version name> (<version code>)`, for example `1.0.0 (3)`.

- **Version name** (`1.0.0`): what users see in the Play Store and in the phone's app info. Set it by hand in `version` in both `app.json` and `package.json`, before each store release:
  - Fixes only: raise the patch number (`1.0.0` → `1.0.1`).
  - New features: raise the minor number and reset the patch number (`1.0.1` → `1.1.0`).
  - Major redesigns: raise the major number (`1.1.0` → `2.0.0`).
- **Version code** (`3`): Android's internal build number. EAS stores it (`appVersionSource: remote` in `eas.json`) and raises it by 1 on every `production` build, so there's nothing to commit. Play rejects a bundle whose code isn't higher than every bundle uploaded before, and the number never resets when the version name changes.

Data changes (holidays, nakath, traditional rules) don't need a release. They reach phones through GitHub Pages (see `docs/DATA_SOURCES.md`).

## Steps

1. On a branch, raise `version` in `app.json` and `package.json`. Commit it as "Release 1.0.1", open a PR and merge it once `npm run check` passes.
2. From an up-to-date `main`, build the bundle:
   ```bash
   npx eas-cli@latest build --profile production --platform android
   ```
   This build shows real ads (`EXPO_PUBLIC_REAL_ADS=true`). Never tap them.
3. Download the `.aab` from the build page on expo.dev.
4. In Play Console, open Testing → Internal testing → Create new release, upload the `.aab`, and keep Play's suggested release name (`3 (1.0.0)`).
5. Install it on your phone from the internal testing link and check the main screens. Register the phone as an AdMob test device first.
6. Promote the release to closed testing or production.

Phones on an earlier version that came from Google Play get Play's update prompt the next time they open the app (at most once a day). It only appears for installs from Play: to see it, install an older version from a testing track, then publish a newer one to that track.
