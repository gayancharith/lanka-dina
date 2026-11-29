# Play Store listing

Text and form answers to paste into the Play Console. Keep this file in sync with what the app does and with `site/privacy.html`.

## Main store listing (English)

**App name** (30 characters max)

```
Lankadina: Sri Lanka calendar
```

**Short description** (80 characters max)

```
Sri Lankan holidays, Poya days and Avurudu nakath, all in one calendar.
```

**Full description** (4,000 characters max)

```
Lankadina puts every Sri Lankan public, bank and mercantile holiday, every Poya day and the Avurudu nakath in one calendar. In English, Sinhala and Tamil.

Holidays you can trust
• Public, bank and mercantile holidays from the Central Bank of Sri Lanka's official list
• Poya days marked on the month view
• Upcoming holidays with a countdown, filtered by Poya or holidays
• The source of every list, shown in the app

Avurudu nakath
• The official Sinhala and Tamil New Year auspicious times from the Ministry of Buddhasasana, Religious and Cultural Affairs
• A countdown to the dawn of the New Year
• The direction to face and the color to wear for each nakath
• A bell on each nakath to remind you before it starts
• Share the full list as an image or text with family

Every day
• Rahu kalaya for today, with a clear "Now" or "Not now"
• The current kala horawa
• Both calculated from Colombo sunrise and sunset

Plan ahead
• Reminders the evening before every Poya day
• A heads-up two weeks before each long weekend
• Notes and reminders on any date

Made for Sri Lanka
• English, සිංහල and தமிழ்
• Works offline. Holiday and nakath updates download on their own, with no app update needed
• Light and dark themes
• No account, no sign-in. Your notes and reminders stay on your phone

Lankadina is free and shows a small banner ad.
```

**App category:** Productivity. **Tags:** Calendar.

**Contact details:** email vgayancharith@gmail.com (switch to the Zoho address later, see the roadmap), website https://gayanwitharana.com, privacy policy https://gayancharithwitharana.github.io/lanka-dina/privacy.html.

**Graphics:** `design/store/icon-512.png`, `design/store/feature-graphic.png`, and phone screenshots from `npm run screenshots:store`.

Sinhala and Tamil listings: translate after the Tamil review, and have a native speaker check both.

## App content forms

**Ads:** Yes, the app contains ads.

**Target audience:** 13 and over (all three groups: 13-15, 16-17, 18 and over). Leaving out under-13 keeps the app out of the Families policy, which would need certified ad settings.

**Content rating questionnaire:** category "Reference, news or educational". Answer no to every content question (no violence, sexual content, gambling, user-generated content or sharing of location). Expected rating: Everyone / PEGI 3.

**Data safety.** The app itself collects nothing: notes, reminders and settings stay on the device. Everything below comes from the Google Mobile Ads SDK, which counts as both collected and shared because it sends data to Google. Based on Google's AdMob data disclosure page (read Nov 29, 2026); re-check it before submitting.

- Does the app collect or share user data? Yes
- Is all collected data encrypted in transit? Yes (the SDK uses TLS)
- Can users request deletion? No. There are no accounts; users can reset or delete their advertising ID in Android settings

| Data type                                             | Collected | Shared | Purposes                                                                       | Optional? |
| ----------------------------------------------------- | --------- | ------ | ------------------------------------------------------------------------------ | --------- |
| Location → Approximate location (from the IP address) | Yes       | Yes    | Advertising or marketing, Analytics, Fraud prevention, security and compliance | Required  |
| App activity → App interactions                       | Yes       | Yes    | Same                                                                           | Required  |
| App info and performance → Crash logs                 | Yes       | Yes    | Same                                                                           | Required  |
| App info and performance → Diagnostics                | Yes       | Yes    | Same                                                                           | Required  |
| Device or other IDs                                   | Yes       | Yes    | Same                                                                           | Required  |

The data download from GitHub Pages sends no user data, so it needs no entry.
