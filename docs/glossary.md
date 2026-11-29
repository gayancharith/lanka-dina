# Glossary

The words Lankadina uses for its domain terms in English, Sinhala and Tamil. `src/locales/si.json` and `ta.json` must use these terms, and only these, so the app reads consistently.

## How to review

- Correct any term in place, and change that language's status to `Reviewed`.
- Tamil should follow Sri Lankan usage, not Tamil Nadu usage.
- **Source** says where a term should come from:
  - **Gazette:** must match the wording of the official public holiday gazette.
  - **Cultural Affairs:** must match the Department of Cultural Affairs Avurudu nakath list.
  - **Native review:** everyday or standard vocabulary. A native speaker's review is enough.
  - **Needs source:** I'm unsure of the term. Confirm it against a trusted almanac or the Department of Cultural Affairs, then change the source.
- Every term starts as `Draft`, proposed by Claude and not yet checked.

Not in this glossary:
- Weekday and month names. They come from the phone's date formatting.
- Individual nakath names, for example "Lighting the hearth". They come from the official data files and are translated there.

## Holidays

| English | Sinhala | Tamil | Source | Sinhala status | Tamil status |
| --- | --- | --- | --- | --- | --- |
| Holiday | නිවාඩු දිනය | விடுமுறை நாள் | Native review | Reviewed | Draft |
| Public holiday | රජයේ නිවාඩු දිනය | பொது விடுமுறை | Gazette | Reviewed | Draft |
| Bank holiday | බැංකු නිවාඩු දිනය | வங்கி விடுமுறை | Gazette | Reviewed | Draft |
| Mercantile holiday | වෙළඳ නිවාඩු දිනය | வர்த்தக விடுமுறை | Gazette | Reviewed | Draft |
| Poya day | පෝය දිනය | போயா தினம் | Gazette | Reviewed | Draft |
| Full moon | පුර පසළොස්වක | பூரணை | Gazette | Reviewed | Draft |
| Long weekend | දිග සති අන්තය | நீண்ட வார இறுதி | Native review | Reviewed | Draft |

## Holiday names

Used in `data/holidays-*.json` (`nameSi`, `nameTa`). The English names are CBSL's. Correct a name here and in the data files, and bump the file's `version`.

| English | Sinhala | Tamil | Source | Sinhala status | Tamil status |
| --- | --- | --- | --- | --- | --- |
| Duruthu Full Moon Poya Day | දුරුතු පුර පසළොස්වක පෝය දිනය | துருத்து பூரணை தினம் | Gazette | Draft | Draft |
| Tamil Thai Pongal Day | දෙමළ තෛපොංගල් දිනය | தைப்பொங்கல் தினம் | Gazette | Draft | Draft |
| Navam Full Moon Poya Day | නවම් පුර පසළොස්වක පෝය දිනය | நவம் பூரணை தினம் | Gazette | Draft | Draft |
| Independence Day | නිදහස් දිනය | சுதந்திர தினம் | Gazette | Draft | Draft |
| Mahasivarathri Day | මහා ශිවරාත්‍රි දිනය | மகா சிவராத்திரி தினம் | Gazette | Draft | Draft |
| Medin Full Moon Poya Day | මැදින් පුර පසළොස්වක පෝය දිනය | மெதின் பூரணை தினம் | Gazette | Draft | Draft |
| Id-Ul-Fitre (Ramazan Festival Day) | ඊද් උල්-ෆිතර් (රාමසාන් උත්සව දිනය) | ஈதுல் பித்ர் (ரமழான் பெருநாள் தினம்) | Gazette | Draft | Draft |
| Bak Full Moon Poya Day | බක් පුර පසළොස්වක පෝය දිනය | பக் பூரணை தினம் | Gazette | Draft | Draft |
| Good Friday | මහ සිකුරාදා | பெரிய வெள்ளி | Gazette | Draft | Draft |
| Day prior to Sinhala & Tamil New Year Day | සිංහල හා දෙමළ අලුත් අවුරුදු දිනට පෙර දිනය | சிங்கள தமிழ் புத்தாண்டுக்கு முந்திய தினம் | Gazette | Draft | Draft |
| Sinhala & Tamil New Year Day | සිංහල හා දෙමළ අලුත් අවුරුදු දිනය | சிங்கள தமிழ் புத்தாண்டு தினம் | Gazette | Draft | Draft |
| Vesak Full Moon Poya Day | වෙසක් පුර පසළොස්වක පෝය දිනය | வெசாக் பூரணை தினம் | Gazette | Draft | Draft |
| May Day (International Workers' Day) | මැයි දිනය (ජාත්‍යන්තර කම්කරු දිනය) | மே தினம் (சர்வதேச தொழிலாளர் தினம்) | Gazette | Draft | Draft |
| Day following Vesak Full Moon Poya Day | වෙසක් පුර පසළොස්වක පෝය දිනට පසු දිනය | வெசாக் பூரணை தினத்திற்கு அடுத்த தினம் | Gazette | Draft | Draft |
| Id-Ul-Allah (Hadji Festival Day) | ඊද් උල්-අල්හා (හජ්ජි උත්සව දිනය) | ஈதுல் அழ்ஹா (ஹஜ் பெருநாள் தினம்) | Gazette | Draft | Draft |
| Adhi Poson Full Moon Poya Day | අධි පොසොන් පුර පසළොස්වක පෝය දිනය | அதி பொசன் பூரணை தினம் | Gazette | Draft | Draft |
| Poson Full Moon Poya Day | පොසොන් පුර පසළොස්වක පෝය දිනය | பொசன் பூரணை தினம் | Gazette | Draft | Draft |
| Esala Full Moon Poya Day | ඇසළ පුර පසළොස්වක පෝය දිනය | எசல பூரணை தினம் | Gazette | Draft | Draft |
| Milad-Un-Nabi (Holy Prophet's Birthday) | මිලාද් උන්-නබි (නබි නායකතුමාගේ උපන් දිනය) | மீலாதுன் நபி (நபிகள் நாயகம் பிறந்த தினம்) | Gazette | Draft | Draft |
| Nikini Full Moon Poya Day | නිකිණි පුර පසළොස්වක පෝය දිනය | நிக்கினி பூரணை தினம் | Gazette | Draft | Draft |
| Binara Full Moon Poya Day | බිනර පුර පසළොස්වක පෝය දිනය | பினர பூரணை தினம் | Gazette | Draft | Draft |
| Vap Full Moon Poya Day | වප් පුර පසළොස්වක පෝය දිනය | வப் பூரணை தினம் | Gazette | Draft | Draft |
| Deepawali Festival Day | දීපවාලි උත්සව දිනය | தீபாவளி பண்டிகை தினம் | Gazette | Draft | Draft |
| Ill Full Moon Poya Day | ඉල් පුර පසළොස්වක පෝය දිනය | இல் பூரணை தினம் | Gazette | Draft | Draft |
| Unduwap Full Moon Poya Day | උඳුවප් පුර පසළොස්වක පෝය දිනය | உந்துவப் பூரணை தினம் | Gazette | Draft | Draft |
| Christmas Day | නත්තල් දිනය | நத்தார் தினம் | Gazette | Draft | Draft |

## Avurudu and nakath

| English | Sinhala | Tamil | Source | Sinhala status | Tamil status |
| --- | --- | --- | --- | --- | --- |
| Nakath (auspicious times) | නැකත් | சுப நேரங்கள் | Cultural Affairs | Reviewed | Draft |
| Avurudu | අවුරුදු | புத்தாண்டு | Cultural Affairs | Reviewed | Draft |
| Sinhala and Tamil New Year | සිංහල හා දෙමළ අලුත් අවුරුද්ද | சிங்கள தமிழ் புத்தாண்டு | Cultural Affairs | Reviewed | Draft |
| Dawn of the New Year | අලුත් අවුරුදු උදාව | புத்தாண்டு பிறப்பு | Cultural Affairs | Reviewed | Draft |
| Punya kalaya | පුණ්‍ය කාලය | புண்ணிய காலம் | Cultural Affairs | Reviewed | Draft |
| Rahu kalaya | රාහු කාලය | ராகு காலம் | Native review | Reviewed | Draft |
| Maru direction | මරු දිශාව | — | Needs source | Reviewed | Draft |
| Kala horawa | කාල හෝරාව | — | Needs source | Reviewed | Draft |
| Aya-waya (income and expenses) | අය වැය | — | Needs source | Reviewed | Draft |
| Lagna | ලග්නය | லக்னம் | Native review | Reviewed | Draft |

## Lagnas

| English | Sinhala | Tamil | Source | Sinhala status | Tamil status |
| --- | --- | --- | --- | --- | --- |
| Mesha | මේෂ | மேஷம் | Native review | Reviewed | Draft |
| Vrushabha | වෘෂභ | ரிஷபம் | Native review | Reviewed | Draft |
| Mithuna | මිථුන | மிதுனம் | Native review | Reviewed | Draft |
| Kataka | කටක | கடகம் | Native review | Reviewed | Draft |
| Simha | සිංහ | சிம்மம் | Native review | Reviewed | Draft |
| Kanya | කන්‍යා | கன்னி | Native review | Reviewed | Draft |
| Thula | තුලා | துலாம் | Native review | Reviewed | Draft |
| Vrushchika | වෘශ්චික | விருச்சிகம் | Native review | Reviewed | Draft |
| Dhanu | ධනු | தனுசு | Native review | Reviewed | Draft |
| Makara | මකර | மகரம் | Native review | Reviewed | Draft |
| Kumbha | කුම්භ | கும்பம் | Native review | Reviewed | Draft |
| Meena | මීන | மீனம் | Native review | Reviewed | Draft |

## Planets (kala horawa)

| English | Sinhala | Tamil | Source | Sinhala status | Tamil status |
| --- | --- | --- | --- | --- | --- |
| Sun | රවි | சூரியன் | Needs source | Reviewed | Draft |
| Moon | චන්ද්‍ර | சந்திரன் | Needs source | Reviewed | Draft |
| Mars | කුජ | செவ்வாய் | Needs source | Reviewed | Draft |
| Mercury | බුධ | புதன் | Needs source | Reviewed | Draft |
| Jupiter | ගුරු | குரு | Needs source | Reviewed | Draft |
| Venus | සිකුරු | சுக்கிரன் | Needs source | Reviewed | Draft |
| Saturn | ශනි | சனி | Needs source | Reviewed | Draft |

## Directions

| English | Sinhala | Tamil | Source | Sinhala status | Tamil status |
| --- | --- | --- | --- | --- | --- |
| North | උතුර | வடக்கு | Native review | Reviewed | Draft |
| North-east | ඊසාන | வடகிழக்கு | Native review | Reviewed | Draft |
| East | නැගෙනහිර | கிழக்கு | Native review | Reviewed | Draft |
| South-east | ගිනිකොන | தென்கிழக்கு | Native review | Reviewed | Draft |
| South | දකුණ | தெற்கு | Native review | Reviewed | Draft |
| South-west | නිරිත | தென்மேற்கு | Native review | Reviewed | Draft |
| West | බටහිර | மேற்கு | Native review | Reviewed | Draft |
| North-west | වයඹ | வடமேற்கு | Native review | Reviewed | Draft |

## Colors

| English | Sinhala | Tamil | Source | Sinhala status | Tamil status |
| --- | --- | --- | --- | --- | --- |
| White | සුදු | வெள்ளை | Native review | Reviewed | Draft |
| Red | රතු | சிவப்பு | Native review | Reviewed | Draft |
| Green | කොළ | பச்சை | Native review | Reviewed | Draft |
| Blue | නිල් | நீலம் | Native review | Reviewed | Draft |
| Yellow | කහ | மஞ்சள் | Native review | Reviewed | Draft |
| Gold | රන්වන් | பொன்னிறம் | Native review | Reviewed | Draft |
| Black | කළු | கருப்பு | Native review | Reviewed | Draft |
| Purple | දම් | ஊதா | Native review | Reviewed | Draft |

## App words

| English | Sinhala | Tamil | Source | Sinhala status | Tamil status |
| --- | --- | --- | --- | --- | --- |
| Calendar | දින දර්ශනය | நாட்காட்டி | Native review | Reviewed | Draft |
| Upcoming | ඉදිරි දින | வருபவை | Native review | Reviewed | Draft |
| Reminder | මතක් කිරීම | நினைவூட்டல் | Native review | Reviewed | Draft |
| Settings | සැකසුම් | அமைப்புகள் | Native review | Reviewed | Draft |
| Note | සටහන | குறிப்பு | Native review | Reviewed | Draft |
| Today | අද | இன்று | Native review | Reviewed | Draft |
| Share | බෙදාගන්න | பகிர் | Native review | Reviewed | Draft |
