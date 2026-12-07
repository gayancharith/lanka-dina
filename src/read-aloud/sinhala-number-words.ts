const UNITS = ['', 'එක', 'දෙක', 'තුන', 'හතර', 'පහ', 'හය', 'හත', 'අට', 'නවය'];
const TEENS = ['දහය', 'එකොළහ', 'දොළහ', 'දහතුන', 'දාහතර', 'පහළොව', 'දාසය', 'දාහත', 'දහඅට', 'දහනවය'];
const TENS: Record<number, { exact: string; prefix: string }> = {
  2: { exact: 'විස්ස', prefix: 'විසි' },
  3: { exact: 'තිහ', prefix: 'තිස්' },
  4: { exact: 'හතළිහ', prefix: 'හතළිස්' },
  5: { exact: 'පනහ', prefix: 'පනස්' },
};

// The phone's Sinhala voice reads digits that look like a time as its own clock time
// (adding පස්වරු), so spoken times use words.
export function toSinhalaNumberWords(number: number): string {
  if (number < 10) return UNITS[number];
  if (number < 20) return TEENS[number - 10];
  const { exact, prefix } = TENS[Math.floor(number / 10)];
  const unit = number % 10;
  return unit === 0 ? exact : `${prefix}${UNITS[unit]}`;
}
