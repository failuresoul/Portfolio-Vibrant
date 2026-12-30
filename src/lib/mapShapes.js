// The drawing of the realm in a 1000 x 620 box, shared by the 2D map and the texture of the 3D table
export const MAP = { width: 1000, height: 620 }

export const COAST =
  'M55 70Q170 25 330 48T640 35T940 80Q975 210 945 330T935 550Q760 595 610 580T300 590T60 545Q30 400 58 290T55 70z'
export const COAST_ECHO =
  'M45 60Q170 13 330 36T645 23T952 70Q988 210 957 330T946 562Q760 607 610 592T300 602T48 556Q17 400 46 290T45 60z'
export const RIVER = 'M356 51Q400 160 335 235T390 380T350 480T400 580'
export const ROADS =
  'M500 310L220 175M500 310L570 118M500 310L790 190M500 310L780 450M500 310L200 425M500 310L470 502'
export const HILL_PEAKS = [
  [120, 110], [165, 95], [210, 118], [345, 80], [640, 75], [690, 100], [860, 105], [910, 130], [90, 330], [135, 350],
  [880, 340], [925, 365], [640, 430], [900, 540], [100, 540], [320, 560],
]
export const HILLS = HILL_PEAKS.map(([x, y]) => `M${x - 22} ${y + 16}L${x} ${y - 18}L${x + 22} ${y + 16}M${x} ${y - 18}l5 16-6 8`)
