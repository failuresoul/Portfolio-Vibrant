// Weapon outlines on a 64 x 64 grid, and the wall each group of skills hangs on
const WHEELS = 'M8 56a6 6 0 1 0 12 0 6 6 0 0 0-12 0M44 56a6 6 0 1 0 12 0 6 6 0 0 0-12 0'
const SPELLS = [
  'M14 8h32a6 6 0 0 1 6 6v4H44v32a6 6 0 0 1-6 6H14a6 6 0 0 0 4-6V16a8 8 0 0 0-4-8zM24 20v3h14v-3zM24 29v3h14v-3zM24 38v3h10v-3z',
  'M30 32h4v30h-4zM32 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM16 14l5-2c0 9 5 13 11 13s11-4 11-13l5 2c0 13-8 18-16 18S16 27 16 14z',
  'M8 10c10-3 18-1 22 3v42c-4-4-12-6-22-3zM56 10c-10-3-18-1-22 3v42c4-4 12-6 22-3z',
  'M25 4h14v5h-3v14l14 26c3 6 0 11-6 11H20c-6 0-9-5-6-11l14-26V9h-3zM23 42h18l-5-9h-8z',
]
const BLADES = [
  'M32 2l5 8v30h10v5H35v10l4 4v3H25v-3l4-4V45H17v-5h10V10z',
  'M30 4h4v58h-4zM34 8c12 0 18 6 20 15-8-3-14 0-20 5zM30 9c-7 0-11 4-12 9l12 5z',
  'M32 8l5 7v22h9v4H35v14h-6V41H18v-4h9V15z',
  'M32 2l7 14-5 6v40h-4V22l-5-6z',
]
const ENGINES = [
  'M8 56h48v4H8zM20 56l10-30h4l10 30h-5l-7-22-7 22zM6 22l44-12 2 5L8 27zM48 6h12v14H48z',
  `${WHEELS}M6 46h52v5H6zM10 46l20-36h4l20 36h-6L32 18 16 46zM14 30h34l10 4-10 4H14z`,
  'M30 8h4v50h-4zM4 26C14 12 50 12 60 26l-4 3C46 18 18 18 8 29zM8 30l24 13 24-13v4L32 48 8 34zM20 56h24v4H20z',
  `${WHEELS}M14 6h7v5h7V6h8v5h7V6h7v42H14zM26 18v10h12V18zM26 34v10h12V34z`,
]
const TOOLS = [
  'M12 8h34l8 8v8H12zM28 24h8v36h-8z',
  'M20 4c-6 8-4 16 6 22L12 58l6 3 14-30 14 30 6-3-14-32c10-6 12-14 6-22l-5 3c3 6 1 10-5 13l-2 4-2-4c-6-3-8-7-5-13z',
  'M32 4a13 13 0 1 1 0 26 13 13 0 0 1 0-26zM32 10a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM29 30h6v30h-6zM35 46h9v5h-9zM35 54h7v5h-7z',
  'M12 22h34v10c10 0 12-6 12-10h2c0 12-8 18-18 18l2 8h8v8H12v-8h8l2-8c-6 0-10-4-10-8z',
]

export const WALLS = [
  { name: 'Spells', plain: 'Machine learning and NLP', labels: ['ML and NLP'], shapes: SPELLS },
  { name: 'Blades', plain: 'Programming languages', labels: ['Languages'], shapes: BLADES },
  { name: 'Siege engines', plain: 'Web, backend and databases', labels: ['Web and backend'], shapes: ENGINES },
  { name: 'Tools', plain: 'Infrastructure, hardware and other tools', labels: ['Tools and infrastructure', 'Other tools'], shapes: TOOLS },
]
