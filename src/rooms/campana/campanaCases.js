// March 2019. Case centres are estimates in plan units. Display coordinates
// are in metres relative to the centre of each deck. h, w, d (diameter)
// and depth are in centimetres, from the museum notices.
export const islands = [
  {
    room: 653,
    bay: 15,
    x: 870.12,
    z: 359.48,
    width: 0.89,
    depth: 0.654,
    shelf: 1.438,
    items: [
      { ark: 'cl010254874', inv: 'NIII 1641', h: 6.2, w: 7.3, at: [-0.236, 0.116, 0.013], form: 'ram' },
      { ark: 'cl010260659', inv: 'CA 2942', h: 6.2, w: 15, at: [-0.062, 0.107, 0.151], form: 'bird' },
      {
        ark: 'cl010260929',
        inv: 'CA 3285',
        h: 10,
        w: 8.2,
        depth: 7.7,
        at: [0.037, 0.113, -0.099],
        form: 'bull',
      },
      { ark: 'cl010273955', inv: 'Cp 3659', h: 12.7, at: [0.216, 0.105, -0.056], upper: true, form: 'fruit' },
      { ark: 'cl010274097', inv: 'Cp 3691', h: 10.9, w: 5.4, at: [0.232, 0.109, 0.026], form: 'bust' },
    ],
  },
  {
    room: 653,
    bay: 16,
    x: 865.78,
    z: 358.78,
    width: 1.512,
    depth: 0.766,
    shelf: 1.553,
    items: [
      { ark: 'cl010269730', inv: 'Cp 170', h: 21, d: 24, at: [-0.454, 0, 0.04], form: 'cooler' },
      { ark: 'cl010281933', inv: 'MNE 938', h: 36.6, d: 40.5, at: [-0.037, 0.146, -0.047], form: 'krater' },
      {
        ark: 'cl010268263',
        inv: 'S 1166',
        h: 8.2,
        d: 22.5,
        w: 29.5,
        at: [-0.14, 0.013, 0.03],
        upper: true,
        form: 'cup',
      },
    ],
  },
  {
    room: 654,
    bay: 14,
    x: 851.59,
    z: 361.53,
    width: 1.56,
    depth: 0.738,
    shelf: 1.551,
    items: [
      {
        ark: 'cl010261519',
        inv: 'CA 454',
        h: 20.5,
        d: 14.5,
        w: 21,
        at: [0.018, 0, -0.051],
        upper: true,
        form: 'bearer',
      },
      {
        ark: 'cl010274824',
        inv: 'MNC 677',
        h: 9.5,
        d: 14.3,
        w: 20.5,
        at: [0.434, 0, 0.135],
        upper: true,
        form: 'kotyle',
      },
      {
        ark: 'cl010274835',
        inv: 'MNB 2858',
        h: 7.2,
        w: 10.2,
        depth: 0.7,
        at: [-0.354, 1.672, 0.039],
        form: 'furnace',
        plaque: true,
      },
      {
        ark: 'cl010274830',
        inv: 'MNB 2859',
        h: 9.1,
        w: 6.4,
        depth: 1,
        at: [-0.492, 1.105, 0.039],
        form: 'duel',
        plaque: true,
      },
      {
        ark: 'cl010274831',
        inv: 'MNC 216',
        h: 8.5,
        w: 4.5,
        depth: 0.5,
        at: [-0.341, 1.112, 0.039],
        form: 'kiln',
        plaque: true,
      },
      {
        ark: 'cl010274833',
        inv: 'MNC 214',
        h: 7.8,
        w: 5,
        depth: 0.7,
        at: [-0.341, 1.283, 0.039],
        form: 'warrior',
        plaque: true,
      },
    ],
  },
  {
    room: 654,
    bay: 15,
    x: 855.83,
    z: 360.86,
    width: 1.437,
    depth: 0.73,
    shelf: 1.558,
    items: [
      { ark: 'cl010268385', inv: 'Cp 72', h: 41.1, d: 28.5, w: 31, at: [-0.282, 0, -0.064], form: 'animal' },
      { ark: 'cl010260965', inv: 'CA 3327', h: 39, d: 25.5, at: [0.158, 0, 0.018], form: 'lion' },
    ],
  },
  {
    room: 655,
    bay: 19,
    x: 834.74,
    z: 361.66,
    width: 1.469,
    depth: 0.799,
    shelf: 1.542,
    items: [
      { ark: 'cl010255529', inv: 'Myrina 576', h: 35, d: 31.5, at: [-0.255, 0, 0.073], form: 'broken' },
      { ark: 'cl010255530', inv: 'Myrina 700', h: 43.5, d: 37, at: [0.245, 0, -0.034], form: 'band' },
      {
        ark: 'cl010255026',
        inv: 'AM 1007',
        h: 30.5,
        d: 21.5,
        at: [-0.241, 0, 0.072],
        upper: true,
        form: 'jug',
      },
      {
        ark: 'cl010268255',
        inv: 'Cp 21',
        h: 34.2,
        d: 34.1,
        w: 38.5,
        at: [0.249, 0.036, -0.094],
        upper: true,
        form: 'dinos',
      },
    ],
  },
]

// Eye positions for the eight photographed cases. These are viewing aids.
// Scope by room, as two different cabinets are numbered 15.
export const cabinetViews = [
  [651, 26, 903.4, 358.84, -0.29, 1.76, -0.105, -0.128],
  [652, 6, 884.3, 353, -0.77, 2.25, -0.42, -0.46],
  [652, 7, 884.3, 353, 0.57, 2.25, -0.39, -0.27],
  ...islands.map(({ room, bay, x, z }) => {
    const [offset, range, dx, dy] = {
      653: { 15: [0.015, 1.105, 0.02, -0.544], 16: [-0.04, 1.73, 0.003, -0.412] },
      654: { 14: [-0.27, 1.49, -0.071, -0.328], 15: [-0.031, 1.57, -0.251, -0.553] },
      655: { 19: [0.05, 1.885, 0.195, -0.539] },
    }[room][bay]
    return [room, bay, x, z, offset, range, dx, dy]
  }),
]
export function caseView(room, bay, scale) {
  const c = cabinetViews.find(([n, b]) => String(n) === String(room) && String(b) === String(bay))
  if (!c) return
  const [, , x, z, u, range, dx, dy] = c
  const distance = range - (c[0] === 652 ? 0.52 : 0)
  return [
    x * scale + u,
    z * scale + range,
    -Math.atan2(dx, distance),
    Math.atan2(dy, Math.hypot(dx, distance)),
  ]
}
