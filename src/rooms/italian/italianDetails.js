// Preserve each original quadrilateral, including those matched to a catalogue
// record later. Only unresolved ones become independently selectable studies.
import { findRoom } from '../../core/palace.js'
import { hangItalian, identifiedPanels } from './italian.js'
import { studies as cases } from '../islam/islamStudies.js'
const rooms = [717, 718].map((n, i) => ({
  zone: findRoom(n),
  file: 'denon' + n,
  year: 2026,
  pixels: [1500, i ? 911 : 878],
}))
export const installationSamples = []
// Corners clockwise, starting at top left. Keep the whole frame in this UV.
function panel(side, k, y, d, width, height, quad, words, shape = 'rect') {
  const room = rooms[+['left', 'right', 'pier'].includes(side)]
  const reference = side === 'east' ? rooms[1] : room
  const [zh, en, cn, text] = words.split('|')
  const xs = quad.filter((_, i) => !(i % 2)),
    ys = quad.filter((_, i) => i % 2)
  const left = Math.min(...xs),
    top = Math.min(...ys),
    right = Math.max(...xs),
    bottom = Math.max(...ys)
  const point = [(left + right) / 2, (top + bottom) / 2, (right - left) / 2, (bottom - top) / 2]
  const id = 'wall' + room.zone.n + '-' + (1 + installationSamples.filter((w) => w.zone === room.zone).length)
  installationSamples.push({
    ...hangItalian(side, k, y, d),
    room: reference,
    zone: room.zone,
    point,
    id,
    quad,
    shape,
    width,
    height,
    study: true,
    title: [zh, en],
    description: [cn, text],
  })
}
panel(
  'north',
  0.612,
  3.369,
  1.86,
  0.797,
  1.034,
  [841, 427, 871, 426, 871, 466, 841, 467],
  '暗色背景前的人物|Figure against a dark ground|一束光落在人物的上身，温暖的肤色在暗色背景前浮现。|A pool of light falls on the upper body, bringing the warm flesh tones forward against a dark ground.',
)
panel(
  'north',
  0.612,
  1.794,
  1.67,
  0.916,
  1.18,
  [840, 480, 875, 480, 875, 526, 840, 525],
  '金边椭圆画|Oval in a gilt surround|深色椭圆嵌在方形金框之中，细窄的亮边沿着画面的弧线延伸。|A narrow rim follows the curve of a dark oval set into a rectangular field of gold.',
)
panel(
  'north',
  4.414,
  4.372,
  3.04,
  2.102,
  2.52,
  [978, 359, 1057, 354, 1056, 452, 978, 455],
  '暮色中的群像|Figures in half-light|几个人物在深色调中聚拢。左边斜向下伸展的身影，把目光引向右下角的浅色衣褶。|Several figures gather in half-light. A body leaning down from the left leads the eye to the pale folds at the lower right.',
)
panel(
  'north',
  8.364,
  3.591,
  2.11,
  1.139,
  1.25,
  [1190, 408, 1243, 405, 1243, 459, 1190, 460],
  '横抱双臂的人物|Figure with folded arms|人物的脸与手在暗处显露，手臂在胸前形成一条斜线。|The face and hands emerge from the shadows, the arms tracing a diagonal across the chest.',
)
panel(
  'north',
  8.364,
  1.904,
  2.01,
  1.179,
  1.437,
  [1189, 467, 1243, 466, 1243, 530, 1189, 530],
  '蓝衣女子与孩子|Woman in blue with a child|鲜明的红蓝衣料包围着孩子，女子俯下头与孩子的脸靠在一起。|Bright red and blue fabrics surround a child. The woman lowers her head until the two faces almost touch.',
)
panel(
  'west',
  -9.87,
  2.245,
  2.694,
  2.962,
  2.185,
  [775, 436, 834, 444, 832, 530, 773, 530],
  '远景中的明暗|Light and shade in a distant view|画幅左侧的蓝灰色渐渐过渡到右侧的深色轮廓，近处的褐色衬出远处的冷色。|Blue-grey tones at the left give way to a darker silhouette at the right. Earth colours in the foreground set off the cooler distance.',
)
panel(
  'pier',
  -2.87,
  4.871,
  3.061,
  1.935,
  3.079,
  [537, 227, 652, 227, 652, 409, 537, 409],
  '云端的人物与红色披风|Figures in the clouds with a red mantle|左下方一袭鲜红的披风从云层间翻起，上方飞翔的小人把视线引向明亮的天空。|A red mantle billows out of the clouds at the lower left. A small flying figure draws the eye up into the luminous sky.',
  'octagon',
)
panel(
  'pier',
  -2.87,
  1.901,
  2.274,
  1.643,
  1.313,
  [545, 454, 641, 454, 641, 530, 545, 531],
  '伸手相迎的人物|A meeting of outstretched hands|暗色衣袍与红衣人物分列两边。画家用伸出的手臂，把两群人物连接在一起。|Dark robes and a figure in red occupy opposite sides. Outstretched arms bring the two groups together.',
)
panel(
  'pier',
  2.87,
  4.871,
  3.061,
  1.935,
  3.079,
  [879, 227, 993, 227, 993, 409, 879, 409],
  '云间的红衣人物|A figure in red among clouds|坐在云上的人物向一旁倾身，红色衣料沿对角线展开，灰蓝的天空在身后逐渐变亮。|A figure seated on clouds leans to one side. Red cloth spreads diagonally against a sky of increasingly luminous grey blue.',
  'octagon',
)
panel(
  'pier',
  2.87,
  1.88,
  2.274,
  1.643,
  1.313,
  [888, 456, 984, 456, 984, 534, 888, 533],
  '围坐的人物|A seated gathering|一抹蓝色衣褶从画面左下方展开，与另一侧红衣人物的动作相呼应。|A fold of blue cloth spreads from the lower left, echoing the gesture of the red-clad figure opposite.',
)
panel(
  'left',
  -7.448,
  5.024,
  3.04,
  2.029,
  2.328,
  [202, 199, 288, 246, 283, 371, 197, 345],
  '断拱下的风景|Landscape beneath a broken arch|从高大的石拱望出去，明亮的天空显得格外遥远。几块破损的石料勾勒出不规则的天际线。|Beyond the great stone arch the bright sky seems distant. Broken masonry traces an irregular skyline.',
)
panel(
  'left',
  -7.685,
  1.997,
  2.54,
  2.077,
  1.605,
  [201, 435, 288, 444, 285, 535, 195, 539],
  '水岸的城市|City on the waterfront|高低错落的房舍沿着水面展开，尖塔从层层屋顶之间升起。|Buildings of different heights line the water. A tower rises above the overlapping roofs.',
)
panel(
  'left',
  -10.54,
  5.513,
  3.842,
  1.804,
  3.54,
  [58, 55, 173, 55, 173, 366, 58, 366],
  '椭圆天空画|An oval sky|人物浮现在淡蓝和粉红的云层里，金色边框顺着椭圆形的天空环绕一周。|Figures float among clouds of pale blue and pink. A gilt rim encircles the oval sky.',
  'oval',
)
panel(
  'left',
  -10.54,
  2.284,
  2.725,
  1.987,
  2.073,
  [69, 380, 182, 402, 171, 539, 53, 546],
  '厅堂中的聚会|A gathering in a great hall|明暗相间的柱列后面挤满人物，前景中的几处浅色把人群从深暗的室内衬托出来。|A crowd gathers among alternating shafts of light and dark columns. Pale accents in the foreground distinguish the figures from the shadowed interior.',
)
panel(
  'right',
  -7.641,
  2.655,
  3.12,
  2.501,
  2.933,
  [1237, 377, 1348, 345, 1357, 552, 1243, 544],
  '画廊中的画廊|A gallery within a gallery|高大的厅堂里挂满大小不一的画作。连续的门框和窗棂将目光引向深处，参观者在这片建筑中显得很小。|Pictures of many sizes fill a lofty hall. Receding doors and window frames draw the eye into the distance, dwarfing the visitors.',
)
panel(
  'right',
  -10.103,
  2.999,
  3.421,
  1.706,
  2.979,
  [1372, 339, 1466, 314, 1470, 558, 1372, 554],
  '蓝衣男子全身像|A standing man in blue|深蓝长衣的男子站在明亮的石雕旁，两者之间的冷暖色调使各自的轮廓更加分明。|A man in a long blue coat stands beside a pale sculpture. Cool and warm tones sharpen the outlines of the two forms.',
)
panel(
  'right',
  -10.98,
  6.278,
  3.816,
  2.456,
  2.499,
  [1348, 122, 1496, 27, 1499, 254, 1352, 305],
  '红色帷幔下的人物|Figures beneath red drapery|一幅厚重的红色帷幔从上方垂下。下方站立的人物围成半圈，朝向画面中央。|A heavy red curtain descends from above. Below it a semicircle of standing figures turns towards the centre.',
)
// Two paintings on the far wall of 717 are visible through the
// northern passage of 718. Keep the photographic source independent.
panel(
  'east',
  -9.566,
  3.466,
  3.41,
  2.153,
  1.32,
  [432, 364, 499, 364, 499, 406, 432, 406],
  '红衣人物与人群|Figures in red in a crowd|一条明亮的红色衣褶穿过暗色人群，把聚集在左右两边的人物联系起来。|A brilliant fold of red cuts through the dark crowd, drawing the two groups together.',
)
panel(
  'east',
  -9.566,
  1.686,
  2.49,
  1.646,
  2.034,
  [442, 415, 494, 415, 494, 479, 442, 479],
  '岩石旁的人物|A figure beside rocks|暗色的岩石几乎占满画面。人物的手臂和衣褶被一束斜光照亮。|Dark rocks fill much of the scene. A slanting light picks out an arm and the folds of a robe.',
)
export const italianDetails = installationSamples.filter((w) => !Object.hasOwn(identifiedPanels, w.id))
export const studies = [...cases, ...italianDetails]
export const studyById = (id) => studies.find((w) => w.id === id)
