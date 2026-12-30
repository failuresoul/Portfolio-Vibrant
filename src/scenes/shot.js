// Everything the opening scene shows is a function of these numbers. The timeline animates them and the scene reads
// them every frame, so skipping only means setting END.
export const START = {
  camX: 1.7, camY: 1.5, camZ: 3.6, lookX: 0.5, lookY: 0.15, lookZ: 0,
  candle: 0, // light of the candle, 0 to 1
  crack: 0, // wax seal: 0 whole, 1 fallen apart
  debris: 0, // age of the wax splinters
  unroll: 0,
  letter: 1, // opacity
  embers: 0,
  snow: 0,
  fog: 0,
  torches: 0,
  dark: 0, // darkens the table behind the name
}

export const END = {
  camX: 0, camY: 6.4, camZ: 4.4, lookX: 0, lookY: 0, lookZ: 0.35,
  candle: 0.35,
  crack: 1,
  debris: 1,
  unroll: 1,
  letter: 0,
  embers: 0.45,
  snow: 1,
  fog: 1,
  torches: 1,
  dark: 0,
}
