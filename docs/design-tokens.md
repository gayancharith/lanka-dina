# Design tokens

- Light and dark palettes live in `src/constants/colors.js`; mockups are `design/*.dc.html` (light) and `design/*Dark.dc.html` (dark)
- Use semantic class names (`bg-background`, `text-text-muted`, `bg-inverse text-on-inverse`); never hardcode colors or `text-white` in components
- Colors outside `className` (tab bar, icon tints, navigation theme) come from `useThemeColors()`
- Today circle, selected chips and primary buttons: `bg-inverse` with `text-on-inverse`; selected segment: `bg-elevated`
- Poya and nakath use the amber/poya token (light #B45309, dark #F59E0B). The Avurudu countdown card and active nakath bells use a poya tint background (light #FFFBEB, dark #3A2A0A)
- Font: Inter; Noto Sans Sinhala and Noto Sans Tamil for those languages (load via expo-font)
- Radius: cards 14, pills 999, buttons 14. Touch targets ≥ 44
- Section labels: 13px, 600, uppercase, letter-spacing 0.06em, muted
- Screen column: max width 600 (`max-w-column`, `src/constants/layout.js`). On a wider window every screen, including the ad banner footer, sits in that centered column; phones stay full width
