import { campanaPlan, campanaEntry, campanaTransfers } from '../rooms/campana/campana.js'
import { italianStart } from '../rooms/italian/italian.js'
import { goyaArrival } from '../rooms/goya/goya.js'
import { studyRoom, roomStudyView } from '../rooms/islam/islamStudies.js'
import { deckId, overlook } from '../rooms/visconti/viscontiDeck.js'
import { apolloStart } from '../rooms/apollo/apollo.js'
import { room, exhibits } from '../catalog/gallery.js'
import { unit, findRoom, states, hall } from './palace.js'
const pi = Math.PI
const pose = (x, y, a = 0, v = 0.06) => [x * unit, y * unit, a, v]
export const doors = []
function door(floor, x, y, n, level, dest, radius = 2.9) {
  const zone = n === 'hall' ? hall : findRoom(n, level)
  if (!zone) throw Error('No destination ' + n)
  doors.push({
    id: doors.length,
    floor,
    x: x * unit,
    y: y * unit,
    zone,
    dest,
    radius,
  })
}
// Thresholds where the sectional plans change or a detailed model replaces the plan.
// The north opening is on axis with the single 701 doorway. At the south
// end two aisles flank the Wedding at Cana and converge on the long gallery.
door(null, 0, room.back / unit, 701, 1, pose(533.1, 361.25, 0), 2.34)
for (const side of [-1, 1]) {
  door(
    null,
    (side * 7.3) / unit,
    room.front / unit,
    side < 0 ? 712 : 710,
    1,
    pose(533.6 + side * 1.05, 423.4, Math.PI),
    2.43,
  )
}
door(1, 533, 364, 711, 1, [0, -5.83, pi, 0.07], 3.1)
door(1, 533.5, 421, 711, 1, [7.25, 20.98, 0, 0], 3.45)
door(1, 639, 353, 165205, 0)
door(1, 651, 353, 703, 1)

// Transfer between plans, not a measured stair footprint.
door(1, 186, 425, 424, 0, pose(193, 422, 0))
door(0, 193, 423, 719, 1, pose(186, 425, Math.PI / 2))
// These are explicit virtual transfers across disconnected plan sections.
// No opening or stairs are implied at these coordinates.
door(-1, 562, 410, 186, -1, pose(562, 417, -pi / 2))
door(-1, 562, 416, 185, -1, pose(562, 407))
door(0, 835, 344, 337, 0, pose(844, 344, -pi / 2))
door(0, 843, 344, 338, 0, pose(834, 344, pi / 2))
door(0, 626, 355, 703, 1)
door(0, 438, 354, 700, 1)
door(1, 431, 355, 197658, 0)
door(-1, 531, 210, 103, -1)
door(-1, 574, 253, 132, -1)
door(-1, 531, 293, 160, -1)
door(-1, 531, 136, 103, 0)
door(0, 533, 134, 'hall')
door(-1, 531, 354, 165205, 0)
door(0, 626, 347, 'hall')
door(-1, 729, 253, 200342, 0)
door(0, 743, 233, 232197, 1)
door(1, 745, 251, 900, 2)
door(2, 744, 250, 232197, 1)
door(1, 740, 246, 200342, 0, undefined, 2.1)
door(0, 514, 74, 198807, 1)
door(1, 509, 74, 199370, 0)
door(1, 516, 74, 165568, 2)
door(2, 514, 74, 198807, 1)
door(0, 480, 149, 198805, 1)
door(1, 485, 140, 199369, 0)
for (const n of [102, 105, 338]) {
  for (const f of [-1, 0]) {
    const z = findRoom(n, f)
    door(
      f,
      ...(n === 338 ? (f === 0 ? [830.4, 345.1] : [828.3, 341.25]) : n === 105 ? [568, 126] : z.at),
      n,
      f === 0 ? -1 : 0,
      undefined,
      n === 338 ? 1.62 : 2.9,
    )
  }
}
// Virtual transfer between the gallery rail and the aisle at its foot.
// Both share the same 2-D plan. Only offer the passage on its own storey.
const balcony = overlook(unit)
const aisle = pose(576.56, 400.54, -2.45, -0.38)
door(-1, balcony[0] / unit, balcony[1] / unit, '292042', -2, aisle, 1.46)
doors.at(-1).from = deckId
door(-1, aisle[0] / unit, aisle[1] / unit, deckId, -1, balcony, 1.38)
doors.at(-1).from = '292042'
// End of the first stair flight. Cross the remaining elevation via
// the same explicit inter-floor control as the other landings.
door(0, 923.04, 357.07, 165624, 1, pose(924.1, 346.19, 0, 0.014), 0.82)
door(1, 924.1, 347.43, 327, 0, pose(923.23, 356.53, 0, -0.357), 1.28)
for (const [south, north, x, a, b] of campanaTransfers) {
  for (const [from, to, z] of [[south, north, a], [north, south, b]]) {
    door(1, x, z, to, 1, undefined, 1.17)
    doors.at(-1).from = findRoom(from, 1).id
  }
}
// Preserve mouse orientation when walking across a scene boundary.
// Re-enter along the side of the threshold used instead of at the room spawn.
export function threshold(p) {
  if (p.floor === null) {
    if (p.z < room.back + 0.6 && Math.abs(p.x) < room.northOpening - 0.26) return doors[0]
    if (p.z > room.front - 0.6 && Math.abs(p.x) > 6.38) return doors[p.x < 0 ? 1 : 2]
  }
}
export function throughStates(p) {
  if (p.z > 392 * unit) return [p.x < 533.6 * unit ? -7.25 : 7.25, 21.65, p.yaw, p.pitch]
  return [Math.max(-0.68, Math.min(0.68, p.x - 533.1 * unit)), -6.32, p.yaw, p.pitch]
}
export function nearest(p) {
  let r = Infinity,
    found
  for (const d of doors) {
    if (p.floor !== d.floor || (d.from && p.zone?.id !== d.from)) continue
    const dist = Math.hypot(d.x - p.x, d.y - p.z)
    if (dist < d.radius && dist < r) {
      r = dist
      found = d
    }
  }
  return found
}
// Visitors arrive facing the photographed wall group, not a single canvas.
const roomViews = {
  ...Object.fromEntries(Object.keys(campanaPlan).map((n) => [n, pose(...campanaEntry(n))])),
  ...italianStart,
  719: goyaArrival,
  185: pose(556, 397.5, -pi / 2 + 0.545, 0.041),
  160: pose(512.16, 351.6, pi / 2, -0.073),
  161: pose(491.79, 337.3, -pi / 2, 0.017),
  162: pose(487.94, 336.15, pi / 2 + 0.354, -0.033),
  167: pose(412.74, 399.51, -0.693, -0.066),
  163: pose(446.12, 346.35, pi, 0.038),
  164: pose(432.77, 356.47, -0.019, 0.115),
  165: pose(433.92, 366.45, -2.818, -0.06),
  166: pose(433.83, 385.81, pi / 2 + 0.167, -0.06),
  168: pose(435.66, 392.47, pi - 0.602, -0.09),
  169: pose(420.52, 403.056, -pi + 0.441, -0.059),
  170: pose(556.1, 351.01, -pi / 2 - 0.048, -0.063),
  171: pose(561.1, 335.36, -pi / 2 - 0.675, 0.012),
  172: pose(619.94, 352.93, -pi / 2 + 0.347, 0.008),
  405: pose(533.1, 366.314, Math.PI, 0.102),
  400: pose(433.97, 368.69, -2.778, -0.047),
  401: pose(436.326, 383.003, 2.788, -0.023),
  402: pose(436.687, 392.988, 2.897, 0.042),
  343: pose(754.03, 336.36, -2.629, -0.046),
  342: pose(773.62, 346.27, 2.259, -0.044),
  341: pose(776.77, 341.62, -2.122, -0.037),
  340: pose(798.24, 337.68, 2.368, -0.074),
  325: pose(939.03, 278.19, 2.64, 0.216),
  600: pose(731.62, 253.49, -1.28, 0.102),
  634: pose(922.6, 178.68, pi + 0.068, -0.023),
  633: pose(924.12, 169.43, pi - 0.057, -0.055),
  632: pose(909.5, 166.15, 0, 0.074),
  631: pose(893.2, 166.15, 0, 0.095),
  630: pose(884.2, 166.15, 0, 0.105),
  629: pose(874.3, 166.22, 0, 0.13),
  628: pose(909.1, 149.29, 0, -0.019),
  627: pose(902.57, 156.7, 0.846, 0.018),
  626: pose(890.58, 151.07, -Math.PI / 2, 0.052),
  625: pose(884.2, 149.87, 3.14, -0.105),
  624: pose(871.14, 150.1, -2.525, 0.031),
  623: pose(865.12, 151.042, 2.795, 0.037),
  622: pose(855.04, 154.16, 0, 0.074),
  621: pose(848.06, 146.62, pi / 2 - 0.15, 0.018),
  619: pose(821.78, 163.91, -0.065, 0.006),
  620: pose(839.27, 163.76, 0.055, 0.03),
  618: pose(830.04, 161.62, -3.093, 0.297),
  617: pose(829.12, 154.06, -2.03, 0.012),
  616: pose(830.55, 151.45, 0.405, 0.057),
  615: pose(808.7, 154.28, 0, 0.053),
  614: pose(797.6, 153.05, 0, 0.012),
  613: pose(788.6, 165.84, -0.045, 0.025),
  612: pose(780.3, 164.91, 0, 0.04),
  611: pose(789.1, 148.85, Math.PI, -0.07),
  610: pose(780.3, 148.4, Math.PI, -0.069),
  609: pose(771.65, 158.9, 1.27, 0.042),
  601: pose(743.78, 225.07, 1.052, 0.142),
  602: pose(742.9, 211.15, 0.56, 0.083),
  603: pose(743.85, 192.28, 0.743, 0.094),
  604: pose(742.1, 170.76, 2.345, 0.103),
  605: pose(742.15, 154, Math.PI / 2, 0.065),
  606: pose(708.64, 162.22, 0.37, 0.096),
  608: pose(756.34, 161.15, -0.548, 0.097),
  607: pose(747.44, 150.62, -2.625, 0.008),
  663: pose(736.1, 283.88, Math.PI, 0.076),
  662: pose(738.66, 333.87, 1.468, 0.25),
  660: pose(730.66, 343.68, 3.14, 0.12),
  650: pose(752.1, 344.6, 1.57079, 0.058),
  649: pose(763.13, 345.16, 1.53, 0.086),
  648: pose(766.65, 345.45, -1.57, 0.14),
  647: pose(798.51, 345.42, 1.57, 0.127),
  646: pose(812.78, 345.31, 1.52, 0.096),
  645: pose(830.4, 336.16, Math.PI, 0.046),
  644: pose(847.95, 344.85, -1.784, 0.133),
  643: pose(877.34, 344.28, 1.827, 0.036),
  642: pose(894.445, 343.38, 2.132, 0.032),
  641: pose(910.63, 344.19, 1.235, 0.148),
  327: pose(921.51, 337.55, -2.453, -0.023),
  328: pose(936.85, 359.42, -0.31, -0.054),
  333: pose(867.92, 368.25, -0.012, 0.069),
  334: pose(904.125, 350.923, 0.175, -0.038),
  335: pose(882.32, 349.356, -0.958, -0.032),
  336: pose(862.47, 340.23, -2.167, -0.026),
  337: pose(846.8, 348.17, -1.084, 0.105),
  345: pose(740.31, 361.1, pi / 2, 0.031),
  344: pose(797.62, 361.08, pi / 2, 0.006),
  339: pose(810.39, 338.29, 2.403, -0.116),
  346: pose(727.6, 344.55, -1.25, 0.07),
  348: pose(736.1, 311.6, 0, 0.171),
  407: pose(666.43, 356.74, 1.083, 0.037),
  347: pose(714.4, 339.96, 1.934, 0.154),
  408: pose(680.81, 334.19, Math.PI, 0.149),
  713: pose(435.91, 399.87, Math.PI - 0.556, 0.111),
  714: pose(432.44, 394.77, -0.185, 0.121),
  715: pose(433.07, 380.05, -0.297, 0.083),
  708: pose(666.25, 431.84, 1.069, 0.13),
  704: pose(679.19, 335, Math.PI + Math.atan2(1.67, 12.1), 0.2),
  // Stand clear of the north-west pier and look down the central aisle.
  706: pose(661.23, 373.14, -2.608, 0.16),
  720: pose(254.78, 403.71, -pi + 0.236),
  233: pose(643.7, 160.67, Math.PI / 2, -0.016),
  232: pose(668.16, 159.21, Math.PI / 2 - 0.096, -0.13),
  228: pose(636.02, 131.13, 0.151, -0.069),
  230: pose(675.17, 99.83, -2.395, -0.082),
  231: pose(680.1, 153.53, Math.PI, -0.195),
  234: pose(619.18, 147.56, 0.121, -0.119),
  235: pose(621.24, 157.36, 1.29, -0.135),
  236: pose(612.21, 148.78, Math.PI / 2, -0.19),
  701: pose(533.1, 338.36, Math.PI, 0.193),
  832: pose(648.36, 159.82, Math.PI / 2 - 0.01, 0.025),
  833: pose(636.05, 160.63, Math.PI / 2 + 0.035, 0.022),
  834: pose(617.43, 148.35, -Math.PI / 2, 0.045),
  707: pose(660.61, 404.48, -0.541, 0.118),
  640: pose(921.446, 320.54, -2.769, 0.002),
  639: pose(923.692, 316.93, 0.008, 0.165),
  638: pose(930.394, 289.66, 2.18, -0.028),
  637: pose(917.08, 266.993, -2.661, -0.031),
  636: pose(920.285, 260.531, -0.202, -0.059),
  635: pose(927.1, 230.415, -0.038, -0.104),
  824: pose(634, 96.3, -0.644, 0.052),
  825: pose(651.9, 84.1, -2.79, 0.062),
  912: pose(813.7, 156.42, 0.45, 0.055),
  914: pose(876.9, 157.6, Math.PI / 2, 0.124),
  917: pose(918.45, 176.45, -0.82, 0.1),
  940: pose(805.66, 342.35, -2.837, 0.114),
}
export function arrival(z, model, requested) {
  if (z === states) return requested || room.spawn
  const [x, y] = z.at
  const w = exhibits.find((w) => w.zone === z)
  let initial =
    requested ||
    (z.n === '338' && (z.level === 0 ? pose(830.4, 344.91, pi, 0.114) : pose(828.3, 344.32, pi, 0.108))) ||
    (studyRoom(z) && roomStudyView(studyRoom(z))) ||
    // The open route from the Lefuel landing leads east toward 505.
    (z.id === '232197' && pose(746.89, 257.73, 0.633, 0.055)) ||
    (z.id === '165624' && pose(931.15, 341.21, pi - 0.009, 0.159)) ||
    (z.id === '292042' && pose(572.23, 407.42, -pi / 2 + 0.67, 0.025)) ||
    (z.id === '198807' && pose(514.5, 74.1, -pi / 2)) ||
    (z.id === '291726' ? pose(640.41, 81.65, Math.PI - 0.078, -0.079) : roomViews[z.n]) ||
    (z === hall
      ? pose(549, 272, 0.73, 0.345)
      : z.n === '229'
        ? pose(652.9, 132.8, 0, 0.16)
        : z.n === '403'
          ? pose(496.45, 355.15, Math.PI / 2, 0.109)
          : z.n === '705'
            ? apolloStart
            : z.n === '700'
              ? pose(449.2, 353.02, -pi / 2, 0.146)
              : z.n === '702'
                ? pose(613.55, 356.98, pi / 2, 0.148)
                : z.n === '661'
                  ? pose(705.2, 341.56, pi, 0.173)
                  : z.n === '709'
                    ? pose(629.98, 379.46, 2.745, 0.104)
                    : z.n === '710'
                      ? pose(583.38, 423.91, 2.487, 0.164)
                      : z.n === '712'
                        ? pose(500.48, 429.55, pi / 2 + 0.022, 0.11)
                        : z.n === '716'
                          ? pose(346.35, 432.94, -pi / 2 + 0.022, 0.136)
                          : z.n === '544'
                            ? pose(426, 163, 0, 0.28)
                            : z.n === '801'
                              ? pose(529, 139, -0.168, 0.154)
                              : w?.view || pose(x, y, z.bounds[2] > z.bounds[3] ? pi / 2 : 0, 0.115))
  const [a, b, t, v] = initial
  const ok = (x, y) => model.pass(x, y) && (requested || model.at(x, y) === z)
  if (ok(a, b)) return initial
  for (let j = 1; j < 85; j++)
    for (let i = 0; i < 32; i++) {
      const angle = (i * pi) / 16
      const q = a + Math.cos(angle) * j * 0.16,
        k = b + Math.sin(angle) * j * 0.16
      if (ok(q, k)) return [q, k, t, v]
    }
  return pose(x, y)
}
