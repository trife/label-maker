export const LABEL_PRESETS = [
  { name: 'Custom', width: null, height: null },
  { name: 'Avery 5960 / 5160 (2.625 × 1 in)', width: 2.625, height: 1 },
  { name: 'Avery 5163 / 5963 (4 × 2 in)', width: 4, height: 2 },
  { name: 'Avery 5167 (1.75 × 0.5 in)', width: 1.75, height: 0.5 },
  { name: 'Avery 5164 (4 × 3.33 in)', width: 4, height: 3.33 },
  { name: 'Avery 8163 (4 × 2 in)', width: 4, height: 2 },
  { name: 'Avery 5371 Business Card (3.5 × 2 in)', width: 3.5, height: 2 },
  { name: 'Uline S-7106 (4 × 3 in)', width: 4, height: 3 },
  { name: 'Uline S-6526 (4 × 6 in)', width: 4, height: 6 },
]

export const IN_TO_MM = 25.4
export const MM_TO_IN = 1 / IN_TO_MM
export const DPI = 96

export function inToPx(inches) {
  return inches * DPI
}

export function pxToIn(px) {
  return px / DPI
}

export function mmToIn(mm) {
  return mm * MM_TO_IN
}

export function formatUnit(inches, unit) {
  if (unit === 'mm') return parseFloat((inches * IN_TO_MM).toFixed(1))
  return parseFloat(inches.toFixed(3))
}

export function toInches(value, unit) {
  if (unit === 'mm') return value * MM_TO_IN
  return value
}
