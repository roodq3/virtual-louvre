import { atelierSource } from '../src/rooms/crafts/atelier.js'
import { woodSource } from '../src/rooms/crafts/wood.js'
import { craftPhoto, carvingPhoto } from '../src/rooms/crafts/crafts.js'
import { plates as monumentPlates } from '../src/rooms/monuments/monuments.js'
import { roomPlate } from '../src/rooms/attic/attic.js'
import { installation, southPhotos } from '../src/rooms/caryatids/caryatids.js'
import { rosaWindows } from '../src/rooms/italian/italian.js'
import lowerPhotos from '../src/rooms/lower/lowerPhotos.json' with { type: 'json' }
import lowerPositions from './lowerPositions.json' with { type: 'json' }
import michelPhotos from '../src/rooms/michel/michelPhotos.json' with { type: 'json' }
import manegePhotos from '../src/rooms/manege/manegePhotos.json' with { type: 'json' }
import sculpturePhotos from '../src/rooms/thorvaldsen/thorvaldsenPhotos.json' with { type: 'json' }
import greekPhotos from '../src/rooms/greek/greekPhotos.json' with { type: 'json' }
import statesPhotos from '../src/rooms/states/statesPhotos.json' with { type: 'json' }
import { bulls, opposite, crossAisle, palaceWall } from '../src/rooms/assyria/assyria.js'
import { steleEast } from '../src/rooms/girsu/girsu.js'
// Maintenance only. The visitor bundle must not include placement estimates.
import catalogue from '../src/catalog/catalogue.json' with { type: 'json' }
import { states } from '../src/core/palace.js'
const file = 'https://commons.wikimedia.org/wiki/File:'
const site = 'https://www.louvre.fr/en/explore/the-palace/'
import { masterpieces, richelieu } from '../src/ui/links.js'
const references = {
  300: masterpieces,
  301: masterpieces,
  302: masterpieces,
  304: richelieu,
  305: richelieu,
  307: masterpieces,
  100: file + 'Visitors_in_front_of_La_Libert%C3%A9_guidant_le_peuple_%2816192428355%29.jpg',
  101:
    file +
    'Les_tableaux_magistraux_-_Legros%2C_Gericault_et_autre_Delacroix_-_Mus%C3%A9e_du_Louvre_%284388821245%29.jpg',
  102: file + 'Room_75%2C_Louvre_Museum%2C_25_September_2019.jpg',
  103: file + 'Salle_Daru_du_Louvre_%2830612872064%29.jpg',
  114: site + 'ideal-greek-beauty',
  115: site + 'a-stairway-to-victory',
  118: site + 'the-guardian-of-egyptian-art',
}
const vinci = file + 'Italian_paintings_in_the_Louvre_-_Room_5%2C_Vinci_paintings_02.jpg'
import rotundaPhotos from '../src/rooms/rotunda/rotundaPhotos.json' with { type: 'json' }
import carrePhotos from '../src/rooms/carre/carrePhotos.json' with { type: 'json' }
import { hangings } from '../src/rooms/carre/carre.js'
import redPhotos from '../src/rooms/redGallery/redPhotos.json' with { type: 'json' }
import cabinetPhotos from '../src/rooms/cabinet/cabinetPhotos.json' with { type: 'json' }
import grandePhotos from '../src/rooms/grande/grandePhotos.json' with { type: 'json' }
import westPhotos from '../src/rooms/west/westPhotos.json' with { type: 'json' }
import eastPhotos from '../src/rooms/east/eastPhotos.json' with { type: 'json' }
import septPhotos from '../src/rooms/sept/septPhotos.json' with { type: 'json' }
import glassPhotos from '../src/rooms/glass/glassPhotos.json' with { type: 'json' }
export function evidence(w, t) {
  if (w.amun)
    return [
      'https://collections.louvre.fr/media/room_image/CD201327.jpg',
      t(
        'CD201327，2020 年。按消失点和实物尺寸推算。阿蒙像距相机向前 5.21–5.79 米，E 11274 为 1.85–2.24 米，8 号柜三件为 5.87–7.54、7.34–8.47、8.52–9.98 米，查伊立像为 4.53–5.26 米。画框、头像与两组坐像仅据相邻物定位。',
        'CD201327, 2020. Forward ranges from vanishing points and recorded dimensions in metres. Amun 5.21–5.79, E 11274 1.85–2.24, case 8 reliefs 5.87–7.54, 7.34–8.47 and 8.52–9.98, Tchay 4.53–5.26. Painting, head and seated couples estimated from adjacent objects.',
      ),
    ]

  if (w.salt)
    return [
      'https://collections.louvre.fr/media/room_image/_MG_9949.jpg',
      t(
        '2020 年实景 _MG_9949。按消失点校正仰角。萨尔特头像距相机水平前向约 5.74 至 6.75 米，前三块浮雕约 6.70 至 7.44、5.45 至 6.11、4.95 至 5.65 米。N 125 缺下缘，按同柜排列推定。',
        '_MG_9949, 2020. Tilt corrected using vanishing points. Estimated forward distance 5.74–6.75 m for the Salt Head, 6.70–7.44, 5.45–6.11 and 4.95–5.65 m for the first three reliefs. The bottom of N 125 falls outside the frame. Position inferred from the same case.',
      ),
    ]

  if (w.amarna)
    return [
      'https://collections.louvre.fr/media/room_image/AD100321.jpg',
      t(
        'AD100321，2009 年。以两组正交消失点、柜脚与馆录高度推算。1 号柜胸像的光轴深度约 3.89 至 4.37 米，柜外大像约 8.59 至 9.66 米。拍摄朝向、遮挡和座高仍会影响估计。',
        'AD100321, 2009. Estimated from vanishing points, floor contacts and catalogue heights. Optical depth about 3.89 to 4.37 m for the bust in case 1 and 8.59 to 9.66 m for the colossus. Orientation, occlusion and mounts add uncertainty.',
      ),
    ]

  if (w.earlyNew)
    return [
      'https://collections.louvre.fr/media/room_image/CD201316.jpg',
      t(
        '以 CD201316 的柜脚落点、正交消失点及馆录高度估算。5 号柜光轴深度范围约 4.1–5.9 米，8 号柜约 8.2–10.8 米，14 号柜约 10.9–15.8 米。拍摄朝向、基座与遮挡还会影响位置。',
        'CD201316. Floor contacts, perpendicular vanishing points and recorded heights. Approximate depth ranges 4.1–5.9 m for case 5, 8.2–10.8 m for case 8 and 10.9–15.8 m for case 14. Orientation, stands and occlusion add uncertainty.',
      ),
    ]

  if (w.middle)
    return [
      'https://collections.louvre.fr/media/room_image/CD201308.jpg',
      t(
        'CD201308，以馆录高度、同柜尺度与地面落点估计。纵深灵敏度约为木像 ±0.45 米，后排约 ±2.1 米，2 号柜小件约 ±1.7 米。墙线配准、角度和支架另有不确定性。',
        'CD201308. Object heights, shared shelf and floor contacts. Estimated depth sensitivity about ±0.45 m for the wooden figures, ±2.1 m for the rear group and ±1.7 m in case 2. Orientation, alignment and plinths add uncertainty.',
      ),
    ]

  if (w.kingdom)
    return [
      'https://collections.louvre.fr/media/room_image/CD100846.jpg',
      t(
        'CD100846，按器物高度、镜头焦距、墙角与门轴推算。视距灵敏度为供品碑约 ±0.12 米，8 号柜约 ±0.32 米，书记员约 ±1.3 米，双人像约 ±3.6 米。图纸配准及柜体外形另有未定误差。',
        'CD100846. Scaled from object heights and the lens, aligned to the room corner and door axis. Depth sensitivity about ±0.12 m for the stele, ±0.32 m for case 8, ±1.3 m for the Scribe, ±3.6 m for the distant pair. Plan registration and case profiles have additional uncertainty.',
      ),
    ]

  if (w.thinite)
    return [
      'https://collections.louvre.fr/media/room_image/CD201291.jpg',
      t(
        '厅照 CD201291，按石碑宽度和供品碑尺寸交叉推算。杰特王石碑近角距门轴约 1.09 米，距门槛约 4.46 米，扰动范围 1.02 至 1.19 米及 4.24 至 4.80 米。供品碑中心距门轴约 2.57 米。底座和柜深为近似值。',
        'CD201291 scaled against both stelae. Near corner of Djet’s stele about 1.09 m from the door axis and 4.46 m from the threshold (1.02–1.19 and 4.24–4.80 m in sensitivity checks). Centre of offering stele about 2.57 m from the axis. Support and cabinet depths are estimates.',
      ),
    ]

  if (w.naqada)
    return [
      'https://collections.louvre.fr/media/room_image/CD201287.jpg',
      t(
        '厅照 CD201287 按两侧调色板和人像估算。独柜前缘比两侧退后约 1.66 米，扰动范围为 1.56 至 1.76 米。门洞净宽与平面图相差约 0.47 米。未测的厚度、展托和背部为近似值。',
        'CD201287 scaled from palettes and the standing figure. The central case is about 1.66 m behind the side cases (1.56 to 1.76 m in the sensitivity check). Doorway and plan spans differ by 0.47 m. Unrecorded depths, mounts and backs are estimates.',
      ),
    ]

  if (w.marie632)
    return [
      'https://commons.wikimedia.org/?curid=' +
        [
          46473135, 45943951, 46473135, 46473135, 46473135, 46473135, 37213315, 45943951, 45943951, 78945272,
          46805571,
        ][w.id - 2661],
      t(
        '2015 年末和 2016 年初室内陈设，方背椅据 2019 年近景。写字台左脚相对地毯的推算扰动约 4 至 5 厘米，地毯对墙距离、灯高和玻璃线为估计值。仪表按旧图及上弦孔区分。',
        'Late 2015 and early 2016, with a 2019 close-up for the side chair. Left desk feet relative to the rug vary by 4 to 5 cm in the sensitivity test. Rug offset, suspension height and glazing estimated. Dials distinguished by historical plates and winding holes.',
      ),
    ]

  if (w.louisXVI)
    return [
      w.id === 2660
        ? 'https://commons.wikimedia.org/?curid=37213318'
        : w.id >= 2657
          ? 'https://commons.wikimedia.org/?curid=50509282'
          : 'https://collections.louvre.fr/media/room_image/_ES_4861-Panorama-Ret.jpg',
      t(
        '2020 年 8 月全景，右墙参照 2016 年近景。左挂毯距后角约 0.71 至 0.80 米。地毯身份按 2014 年照片推定。门洞深度、朝向、玻璃线和吊灯高度为估计值。',
        'August 2020 panorama and July 2016 view of the right wall. Left tapestry about 0.71 to 0.80 m from the corner. Carpet inferred from July 2014. Recesses, orientation, glazing and suspension height estimated.',
      ),
    ]

  if (w.turkish)
    return [
      w.id === 2642
        ? 'https://commons.wikimedia.org/?curid=129249562'
        : w.id === 2644 || w.id === 2638 || w.id === 2641
          ? 'https://commons.wikimedia.org/?curid=77243468'
          : w.id === 2639 || w.id === 2640
            ? 'https://collections.louvre.fr/ark:/53355/cl010101226'
            : 'https://collections.louvre.fr/media/room_image/_ES_5127-Panorama%20ret.jpg',
      t(
        '参考 2019 年 2 月家具组合与 5 月镜墙照片。门板读点推算镜墙宽约 5.22 至 6.05 米。玻璃位置、吊灯高度及朝向为推算。',
        'Furniture in February 2019 and the mirrored wall in May. The door panels suggest a wall span of 5.22 to 6.05 m. Orientation, glazing and pendant height are estimates.',
      ),
    ]

  if (w.grog)
    return [
      'https://collections.louvre.fr/media/room_image/_MG_6236.jpg',
      t(
        '参考 2017–2019 年现场照片。以三面墙和玻璃前的横向过道推断朝向，桌后净距估计 1.15 米。',
        '2017–2019 photographs. Orientation inferred from the three walls and cross aisle. Estimated clearance behind the desk is 1.15 m.',
      ),
    ]

  if (w.boudoir)
    return [
      w.cab === 'TP'
        ? 'https://commons.wikimedia.org/?curid=46440769'
        : w.cab === '6'
          ? 'https://commons.wikimedia.org/?curid=45743865'
          : 'https://collections.louvre.fr/media/room_image/OO140369.jpg',
      t(
        '据 2014 至 2016 年展柜和器物照片估计。柜组朝向、器物纵深和底座高度待核。',
        'Based on 2014–16 photographs. Orientation in the room, depths and base heights remain uncertain.',
      ),
    ]

  if (w.antoinette)
    return [
      w.id <= 2582 || w.id > 2600
        ? 'https://commons.wikimedia.org/?curid=77270471'
        : 'https://collections.louvre.fr/media/room_image/_MG_8759.jpg',
      t(
        '馆方厅照与 2019 年斜视图。挂盘间距按直径推算，柜体朝向、层高和器物纵深待复核。',
        'Museum photograph and the 2019 oblique view. Plate spacing estimated from diameters. Case orientation, shelf heights and depths need checking.',
      ),
    ]

  if (w.weill)
    return [
      w.id <= 2576
        ? w.zone.img
        : 'https://commons.wikimedia.org/?curid=' + (w.id === 2578 ? 67238549 : 67238521),
      t(
        '厅照 291813 与 2018 年两张侧拍。陈列参照不同年份，侧墙沿深位置、门洞及朝向为估值。',
        'Room view 291813 and the two oblique views from 2018. Mixed dates. Side-wall offsets, doorways and orientation are estimates.',
      ),
    ]

  if (w.guerrand)
    return [
      w.id === 2571 ? 'https://commons.wikimedia.org/?curid=68365741' : w.zone.img,
      t(
        '对照厅照 291812、护壁 OA 12375 和 2018、2023 年现场图。橱柜切角、纵深与方位需复核。小圆桌据现场图复现。',
        'Room 291812, OA 12375 and 2018 and 2023 visitor photographs. Cabinet corners, longitudinal offsets and orientation need confirmation. The table follows the dated views.',
      ),
    ]

  if (w.auguste)
    return [
      w.zone.img,
      t(
        '厅照 291811 与 OA 11930 的 738 个图像对应点。落差与画幅可比对，绝对朝向、标高与桌长待测。',
        'Room image 291811 and 738 matches with OA 11930. Orientation, elevation and table length are estimates.',
      ),
    ]

  if (w.schlichting)
    return [
      w.showcase === '4' ? 'https://commons.wikimedia.org/?curid=78757368' : w.zone.img,
      t(
        '2019 年 4、8 号柜照片及馆藏档案。柜间方位与纵深待测，见 623-landmarks.csv。',
        'Case 4 and 8 photographs and museum records. Relative case positions and depths estimated. See 623-landmarks.csv.',
      ),
    ]

  if (w.chevreuse)
    return [
      'https://collections.louvre.fr/ark:/53355/cl010115582',
      t(
        '参照厅照、2016 至 2022 年安装照片及馆藏图。轴向和纵深为估计，见 622-landmarks.csv 和 622-alcove.csv。',
        'Gallery photographs and collection plates. Orientation and depth estimated. See 622-landmarks.csv and 622-alcove.csv.',
      ),
    ]

  if (w.luynes)
    return [
      'https://commons.wikimedia.org/?curid=161319243',
      t(
        '2023、2025 年两次摄影。按肖像尺寸推算器物间距，参见 621-wall.csv 和 621-envelope.csv。',
        'Two photographic projections, 2023 and 2025. Spacing from the measured portrait. See 621-wall.csv and 621-envelope.csv.',
      ),
    ]
  if (w.riahiTea)
    return [
      'https://commons.wikimedia.org/?curid=159447503',
      t(
        '西壁 1A 柜。2019 年署名厅照与 2025 年现场图。杯碟同组，纵深待核。参见 620-1A.csv。',
        'West case 1A. Gallery image credited 2019 and photograph from 2025. Check depth and pairs against 620-1A.csv.',
      ),
    ]

  if (w.porcelain)
    return [
      'https://commons.wikimedia.org/?curid=' + (w.n === '619' ? 77270619 : 77270700),
      t(
        '2019 年 1B 柜。按馆藏高度推算，投影、前后距离及相同器物的顺序待核。见 research/' +
          w.n +
          '-bay.csv。',
        'Case 1B in 2019. Projection based on catalogue heights. Depth and orientation within pairs uncertain. See research/' +
          w.n +
          '-bay.csv.',
      ),
    ]

  if (w.breteuil)
    return w.ceiling
      ? [
          'https://collections.louvre.fr/ark:/53355/cl010074461',
          t(
            '南窗定向，直径来自馆藏档案。八拱方向见 618-arches.csv。起拱高度和曲率为估计。',
            'The window orients the dome. The diameter is documented. See 618-arches.csv. Height and curvature estimated.',
          ),
        ]
      : [
          'https://commons.wikimedia.org/?curid=77243334',
          t(
            '按 2014、2019 年照片与同组器物尺寸推算，见 618-pitch.csv。组内同姿态的个体顺序存疑。OA 5242 图为整组陈设。',
            'Based on 2014 and 2019 photographs and object measurements. See 618-pitch.csv. Order within matching pairs is uncertain. OA 5242 uses an installation view.',
          ),
        ]

  if (w.rothschild) {
    const photo = {
      first: '80288946',
      second: '80289223',
      carlin: w.id === 2441 || w.id === 2442 || w.id === 2443 || w.id === 2454 ? '80289021' : '80288992',
      leleu:
        w.id <= 2459
          ? '80289286'
          : w.s && [2460, 2462, 2464, 2465, 2466, 2469].includes(w.id)
            ? '67238116'
            : '67238094',
    }[w.wall]
    return [
      'https://commons.wikimedia.org/?curid=' + photo,
      t(
        '依据 2014、2017 至 2019 年的照片和馆藏尺寸定位。展室进深、配对器物次序及玻璃分界为推算。见 617-sightings.csv 和 617-span.csv。',
        'Registered to photographs from 2014 and 2017–19 using collection dimensions. Chamber depths, pair order and glass planes are estimates. See 617-sightings.csv and 617-span.csv.',
      ),
    ]
  }

  if (w.piranesi) {
    const photo = { east: '80288814', west: '80288766', south: '80288884' }[w.wall]
    return [
      photo ? 'https://commons.wikimedia.org/?curid=' + photo : w.zone.img,
      t(
        '2019、2021 年现场照片与藏品尺寸交叉定位。深度、成对器物次序和西门转折为推算。见 616-sightings.csv 及各墙测算表。',
        'From 2019 and 2021 photographs and catalogue dimensions. Depth, pair order and the west passage are estimates. See 616-sightings.csv and the wall surveys.',
      ),
    ]
  }

  if (w.abondant) {
    const early = w.id === 2352 || w.id >= 2371
    const plate = w.wall === 'east' ? 0 : w.wall === 'west' ? 1 : 2
    const photo = early
      ? w.zone.img
      : 'https://collections.louvre.fr/media/cache/large/0000000021/0000113513/000111343' + plate + '_OG.JPG'
    return [
      photo,
      t(
        '陈设参照' +
          (early ? '2014 年全景' : '2020 年 OA 11234 图' + (plate + 1)) +
          '。内隔墙东移约 3 米，方向、进深和成对器物次序为推算。见 615-scale.csv、615-sightings.csv。',
        'Furnishing after the ' +
          (early ? '2014 overview' : '2020 OA 11234 plate ' + (plate + 1)) +
          '. Partition adjusted about 3 m east. Orientation, depth and pair order estimated. See 615-scale.csv and 615-sightings.csv.',
      ),
    ]
  }

  if (w.louis614)
    return [
      'https://commons.wikimedia.org/?curid=77243226',
      t(
        '2019 年端墙陈列，方位由导览图 1_80 推定。见 614-walls.csv 和 614-glass.csv。',
        'End wall in 2019. Orientation inferred from plan 1_80. See 614-walls.csv and 614-glass.csv.',
      ),
    ]

  if (w.cabinet613)
    return [
      [2337, 2338, 2339].includes(w.id)
        ? 'https://collections.louvre.fr/media/cache/large/0000000021/0000107208/0001113427_OG.JPG'
        : 'https://commons.wikimedia.org/?curid=' +
          ([2324, 2326, 2327, 2328, 2329, 2344, 2346, 2347, 2348].includes(w.id) ? 78729467 : 78729508),
      w.id === 2325
        ? t(
            '2019 年和 2021 年现场照片中的历史陈列。快照记载于卢森堡，馆方后标为未展出。',
            'Historical display in 2019 and 2021. The snapshot lists Luxembourg and the newer record lists this tapestry as off display.',
          )
        : t(
            '导览图 1_78。两张 2019 年照片与壁镜馆图。参见 613-width.csv 和 613-placement.csv。',
            'Map 1_78, two 2019 views and the museum mirror plate. See 613-width.csv and 613-placement.csv.',
          ),
    ]

  if (w.green612)
    return [
      w.id === 2308 || w.id === 2309
        ? w.zone.img
        : 'https://commons.wikimedia.org/?curid=' +
          ([2299, 2304, 2305, 2314, 2321].includes(w.id) ? 67160402 : 67160386),
      [2318, 2320, 2323].includes(w.id)
        ? t(
            '2018 年现场照片中的历史陈列。快照及较新记录标为未展出。',
            'Historical installation visible in 2018. Both catalogue records list the chair as off display.',
          )
        : t(
            '导览图 1_77。以 2018 年两幅照片为基准，炉架参照 2021 年馆图。坐标与辨识依据见 612-placement.csv。',
            'Map 1_77 and two 2018 photographs. The firedogs follow the 2021 museum view. See 612-placement.csv for coordinates and comparisons.',
          ),
    ]

  if (w.oeben)
    return [
      'https://commons.wikimedia.org/?curid=' + (w.wall === 'right' ? 67184854 : 67184845),
      t(
        '导览图 1_76。双视角推算的展柜坐标见 611-spatial.csv。两端间距、方向与成对器物次序见 611-placement.csv。',
        'Map 1_76 and two dated photographs. See 611-spatial.csv for the two-view fit and 611-placement.csv for adjustments at either end and the order of pairs.',
      ),
    ]

  if (w.queen610)
    return [
      w.wall === 'left' ? w.zone.img : 'https://commons.wikimedia.org/?curid=67161644',
      t(
        '导览图 1_75、实景 291798 及 2018 年转角照。台高、纵深、朝向与配对次序为推算。见 610-scale.csv 和 610-placement.csv。',
        'Map 1_75, photograph 291798 and 2018 oblique view. Base height, depth, orientation and order within pairs inferred. See 610-scale.csv and 610-placement.csv.',
      ),
    ]

  if (w.landau) {
    const u = w.id === 2213 ? 50508996 : w.id < 2217 ? 162913228 : w.caseNumber === 1 ? 86222734 : 86295533
    return [
      'https://commons.wikimedia.org/?curid=' + u,
      t(
        '导览图 1_74 与图 291797、OA 12446。方位和柜高为推算。单件见 609-case1.csv、609-case4.csv 和 609-scales.csv。',
        'Plan 1_74, photograph 291797 and OA 12446. Orientation and heights inferred. See 609-case1.csv, 609-case4.csv and 609-scales.csv.',
      ),
    ]
  }

  if (w.histoire) {
    const u = w.id <= 2202 ? 78729180 : 78729201
    return [
      'https://commons.wikimedia.org/?curid=' + u,
      t('2019 年 3 月 29 日现场与馆方图 291789。', '29 March 2019 and Louvre plan 291789.') +
        (w.id === 2208 || w.id === 2209
          ? t(
              '2026 年 7 月 26 日修订记录为黎塞留馆 519 厅。',
              ' The 26 July 2026 revision lists room 519 in Richelieu.',
            )
          : t('较新档案为未展出。', ' The later record lists this work as off display.')) +
        (w.ceiling
          ? t(
              '天顶约 7.2 ±1 米，依据馆图方位分配，未按馆录画幅放大。',
              ' Ceiling height 7.2 ±1 m. Orientation from the ceiling photographs, dimensions inferred separately.',
            )
          : t(
              '两墙间距的照片推算值大于图上外框约 0.8 米，沿用导览图通道。参见 601-depth.csv 与 601-furniture.csv。',
              ' Photographic separation exceeds the mapped room by about 0.8 m. Kept the plan openings. See 601-depth.csv and 601-furniture.csv.',
            )) +
        (w.cohort
          ? t('组内顺序待核。', ' Order within the pair uncertain.')
          : w.id === 2202
            ? t('箱柜位置按全厅纵深比例折算。', ' Display case depth rescaled to the room.')
            : ''),
    ]
  }
  if (w.louis) {
    const u = w.ceiling || w.wall === 'commode' ? 122599317 : w.id > 2188 ? 33528783 : 76112192
    return [
      'https://commons.wikimedia.org/?curid=' + u,
      t(
        '2019 年陈列，辅以 2014 年正面照片和馆方一层图。复核为未展出。肖像墙朝向推定，平面约 ±0.9 米。',
        '2019 installation, a 2014 front view and the Louvre first-floor plan. Later record off display. Portrait wall orientation inferred, plan ±0.9 m.',
      ) +
        (w.ceiling
          ? t(
              '天顶高约 7.1 ±1 米，图像与馆藏一致，馆录小尺寸不能定标。',
              ' Ceiling height 7.1 ±1 m. The small recorded size is unsuitable for scaling the matching composition.',
            )
          : w.id > 2188
            ? t('以挂毯定标，纵深约 ±0.4 米。', ' Scaled to the tapestry, depth ±0.4 m.')
            : t(
                '家具投影与窗距见 602-depth.csv 及 602-corner.csv。',
                ' See 602-depth.csv and 602-corner.csv for projections and window spacing.',
              )) +
        (w.cohort
          ? t('组内顺序不定。', ' Order within the group uncertain.')
          : w.id === 2193
            ? t('左侧斗柜编号待核。', ' Identification of the left commode tentative.')
            : ''),
    ]
  }
  if (w.bavaria) {
    const u = w.ceiling ? 68365383 : w.id === 2170 ? 158386601 : 68365358
    return [
      'https://commons.wikimedia.org/?curid=' + u,
      t(
        '2018 年陈列，2025 年近照和馆方一层图。19 件复核均为未展出。北墙方向推定，平面约 ±0.9 米，天顶高约 7.1 ±1 米。',
        '2018 installation, 2025 close-up and Louvre first-floor plan. All 19 later records say off display. North orientation inferred, plan ±0.9 m, ceiling height 7.1 ±1 m.',
      ) +
        (w.cohort
          ? t(
              '组内顺序不定，家具坐标试算见 603-depth.csv。',
              ' Order within the group uncertain. See 603-depth.csv for furniture ranges.',
            )
          : w.pavement
            ? t('地毯仅局部可见，暂定。', ' Partial carpet visible, identification tentative.')
            : w.ceiling
              ? t('画幅按实景及图像比例估计。', ' Canvas dimensions estimated from photographs.')
              : t(
                  '以中央挂毯定标，同墙宽差 0.4 至 2.8 厘米。',
                  ' Neighbouring widths differ by 0.4–2.8 cm using the central tapestry as a reference.',
                )),
    ]
  }
  if (w.cressent) {
    const u = w.ceiling ? 11461577 : w.id >= 2158 && w.id <= 2160 ? 141638163 : 78729251
    return [
      'https://commons.wikimedia.org/?curid=' + u,
      t(
        '馆方一层图及 2010 至 2025 年照片。27 件的复核位置均为未展出。红墙朝南推定，平面约 ±0.9 米，桌椅错位约 ±0.5 米，蓝区分隔约 ±1.2 米，天顶高约 7.1 ±1 米。',
        'First-floor plan and photographs from 2010 to 2025. All 27 later records say off display. South wall inferred, floor plan ±0.9 m, furniture ±0.5 m, blue bay ±1.2 m, ceiling height 7.1 ±1 m.',
      ) +
        (w.cohort
          ? t('成对器物顺序未定。', ' Order in pair unknown.')
          : w.id === 2161
            ? t(
                '台面取自旧影像，桌身依挂毯第二张照片推定。',
                'Top from the previous record, base inferred from the second tapestry view.',
              )
            : ''),
    ]
  }
  if (w.niarchos) {
    const u =
      w.id === 2134 || w.id === 2135
        ? 'https://commons.wikimedia.org/?curid=78729394'
        : w.id === 2132 || w.id === 2133
          ? 'https://commons.wikimedia.org/?curid=78729346'
          : 'https://collections.louvre.fr/media/room_image/OO140222.jpg'
    return [
      u,
      t(
        '一层图与 2014、2019 年照片。朝西推定，平面约 ±0.9 米，天顶高约 8.1 ±1 米。',
        'Plan and 2014 and 2019 photographs. West inferred. Plan ±0.9 m, estimated ceiling height 8.1 ±1 m.',
      ) +
        (w.wall === 'case'
          ? t(
              '24 号柜历史照片比对，柜内约 ±6 厘米。',
              'Visual attribution to historical case 24, local offsets ±6 cm.',
            )
          : w.wall === 'niche'
            ? t('台座轴距 4.87 米，纵深推定。', 'Pedestal spacing 4.87 m, depth inferred.')
            : w.wall === 'ceiling'
              ? t('画幅依比例估计。', 'Painting size estimated by aspect ratio.')
              : '') +
        (w.cohort ? t('成对扁瓶左右顺序未定。', ' Order within pair unknown.') : ''),
    ]
  }
  if (w.chagoury) {
    const u =
      w.wall === 'east' || w.id === 2129
        ? 'https://commons.wikimedia.org/?curid=90173426'
        : w.id === 2116
          ? 'https://collections.louvre.fr/media/cache/original/0000000021/0000115479/0001113413_OG.JPG'
          : 'https://collections.louvre.fr/media/room_image/_ES_6022-Panorama.jpg'
    return [
      u,
      t(
        '依一层图及 2014 至 2021 年照片。壁炉与三面镜的朝向按通道推定。平面约 ±0.8 米，层高 5.22 ±0.6 米。',
        'Floor plan and views from 2014 to 2021. Orientation inferred from the passage. Plan ±0.8 m, height 5.22 ±0.6 m.',
      ) +
        (w.cohort
          ? t('组内次序待核。', ' Individual order in the set is uncertain.')
          : w.id === 2105
            ? t(
                '登记高 113 厘米，依柜宽与正面照推算含架全高约 183 厘米。',
                'Recorded height 113 cm. Overall height about 183 cm from the frontal plate and width.',
              )
            : w.id === 2125
              ? t('采用 2019 年东侧陈列。', 'East arrangement as in 2019.')
              : ''),
    ]
  }
  if (w.dange) {
    const u =
      w.wall === 'commode'
        ? 'https://commons.wikimedia.org/?curid=77270791'
        : w.id <= 2086
          ? 'https://collections.louvre.fr/media/room_image/OO140267.jpg'
          : 'https://commons.wikimedia.org/?curid=60221961'
    return [
      u,
      t(
        '按一层图及 2014 至 2019 年照片定位。平面约 ±0.5 米，层高 5.05 ±0.8 米。门与壁炉的方位依据门轴偏移推断。',
        'Based on the floor plan and 2014–19 photographs. Plan ±0.5 m, height 5.05 ±0.8 m. Orientation inferred from the offset doorway.',
      ) +
        (w.cohort
          ? t('组内左右编号待核。', ' Individual order in the set is uncertain.')
          : w.id === 2088
            ? t('足凳和座椅合计 1.675 米。', ' Overall length of the chair and footstool 1.675 m.')
            : w.id === 2083
              ? t(
                  '馆图为旧装，门扇按整套木作馆图。',
                  ' The object plate shows an earlier installation. Leaves based on the ensemble photograph.',
                )
              : ''),
    ]
  }
  if (w.camondo) {
    const u =
      w.cohort || w.id === 2057
        ? 'https://commons.wikimedia.org/?curid=77271054'
        : 'https://collections.louvre.fr/media/room_image/_ES_3790-ret%20rouge.jpg'
    return [
      u,
      t(
        '按馆方平面与 2019、2021 年实景推定方位。平面约 ±0.6 米，天花高 5.28 米约 ±0.8 米。',
        'Orientation inferred from the museum plan and 2019 and 2021 views. Plan ±0.6 m, ceiling 5.28 ±0.8 m.',
      ) +
        (w.cohort
          ? t(
              '同组按类型定位，单件编号次序未定。',
              ' Set identified by type, individual accession order uncertain.',
            )
          : w.id === 2063
            ? t('炉板尺寸无实测，以炉口推算。', ' Fireback dimensions inferred from opening.')
            : w.id === 2073
              ? t('由正侧轮廓估算，非扫描。', ' Estimated front and side sections, no scan. ')
              : ''),
    ]
  }
  if (w.pavillon) {
    if (w.grille)
      return [
        'https://commons.wikimedia.org/?curid=122599625',
        t(
          '登记外框宽 2.53、高 4.50 米。由正片推算净开口 1.91 × 2.93 米，约 ±0.08 米。开扇方向参照 2019 年反向实景。',
          'Frame 2.53 × 4.50 m. Aperture 1.91 × 2.93 m estimated from the frontal plate, ±0.08 m. Open leaves follow the 2019 reverse view.',
        ),
      ]
    return [
      'https://collections.louvre.fr/media/room_image/Pavillon%20Sully_%20palier%20du%201er%20%C3%A9tage.jpg',
      t(
        '北门实景可见两根柱，柱位约 ±0.35 米。另两根位置未定。四个编号共用一处柱组坐标，编号与柱座未逐一对应。',
        'Two shafts visible by the north door, ±0.35 m. Other two positions unknown. Coordinates mark the group. No accession assigned to a particular base.',
      ),
    ]
  }
  if (w.seances) {
    const src = 'https://collections.louvre.fr/media/room_image/AE240147.jpg'
    if (w.ceiling)
      return [
        src,
        t(
          '按两端的希腊名签定向。画面边界与净高据图估计，高度约 ±1 米。',
          'End inscriptions give orientation. Aperture and height estimated, elevation ±1 m.',
        ),
      ]
    return [
      src,
      t(
        '柜位按 2024 年实景透视推算，纵深误差约 3 至 4 米。柜内相对位置约 ±0.22 米。' +
          ([2039, 2044, 2046].includes(w.id) ? '头像对应关系仍需核对。' : ''),
        'Case inferred from the 2024 view. Allow 3–4 m in depth, ±0.22 m inside the case.' +
          ([2039, 2044, 2046].includes(w.id) ? ' Head identification tentative.' : ''),
      ),
    ]
  }
  if (w.henri) {
    if (w.ceiling)
      return [
        'https://collections.louvre.fr/media/room_image/OO120677.jpg',
        t(
          '天顶照片内的位置和画芯尺寸已核对。朝向可能旋转 180°，两椭圆画中心相对距离 ±0.16 米，标高暂估 ±1 米。',
          'Apertures identified in the ceiling photograph. Orientation may differ by 180°. Relative centres ±0.16 m, elevation ±1 m.',
        ),
      ]
    return [
      'https://commons.wikimedia.org/?curid=51421718',
      t(
        '据 2016 年实景与两版柜号核对，西墙归属暂定，柜内约 ±0.25 米。' +
          (w.id === 2034 ? '高足器对应关系待确认。' : ''),
        'Relative positions from 2016, wall assignment provisional, within-case coordinates ±0.25 m.' +
          (w.id === 2034 ? ' The situla identification remains tentative.' : ''),
      ),
    ]
  }
  if (w.etruria) {
    const west = 'https://commons.wikimedia.org/?curid=163148593'
    if (w.ramCase === 15)
      return [
        west,
        t(
          '西侧 15 号柜与檐饰轮廓相符。次序暂定，柜体平面 ±1.2 米，柜内 ±0.2 米。',
          'West case 15 inferred from the antefixes. Sequence provisional. Case plan ±1.2 m, placement ±0.2 m.',
        ),
      ]
    if (w.ramCase)
      return [
        'https://collections.louvre.fr/media/room_image/AE240023.jpg',
        t(
          '北向柜面。3 号柜编号可见，2 号柜内陶器据轮廓推定，馆录 CA 3280 有两个高度。平面 ±0.8 米，层高 ±0.16 米。',
          'Cases face north. Case 3 numbered, vessels in case 2 inferred by profile. Two heights for CA 3280. Plan ±0.8 m, height ±0.16 m.',
        ),
      ]
    return [
      w.id < 2019 ? west : 'https://commons.wikimedia.org/?curid=161319734',
      w.id === 2018
        ? t(
            '东墙依据余下墙面及画幅推测，整墙位置待核。',
            'East wall inferred by elimination and canvas size. Whole-wall position unconfirmed.',
          )
        : t('2025 年实景。平面 ±0.75 米，高 ±0.9 米。', '2025 installation. Plan ±0.75 m, height ±0.9 m.'),
    ]
  }
  if (w.clarac) {
    if (w.id === 2014)
      return [
        'https://commons.wikimedia.org/?curid=129166539',
        t(
          '希腊文七城题字在东，画顶向西，馆录 5.15 × 3.56 米。平面 ±0.6 米，高度 ±1 米。',
          'The seven cities inscription faces east. Top to west. Canvas 5.15 × 3.56 m. Plan ±0.6 m, height ±1 m.',
        ),
      ]
    if (w.id === 2015)
      return [
        'https://commons.wikimedia.org/?curid=78589438',
        t(
          '四面弧顶按馆录方位和题记。颜色由黑白图和两期彩照近似。平面 ±0.65 米，高 ±0.8 米。',
          'Four coves located by catalogue and frame inscriptions. Tonal reconstruction from monochrome plates and two dated colour views. Plan ±0.65 m, height ±0.8 m.',
        ),
      ]
    return [
      'https://collections.louvre.fr/media/room_image/AE240777.jpg',
      t(
        '八幅灰调画，北墙中部与东墙北侧待核。平面 ±0.7 米，高 ±0.45 米。',
        'Eight grisailles. Centre north and north of east arch provisional. Plan ±0.7 m, height ±0.45 m.',
      ),
    ]
  }
  if (w.heim) {
    const east = 'https://collections.louvre.fr/media/room_image/AD100387.jpg'
    if (w.ceiling)
      return [
        east,
        t(
          '画顶朝北，画布按馆录 11.3 × 6.5 米，平面 ±0.6 米，高度 ±1 米。西侧小普林尼缺图，长边弧顶次序待核。',
          'Top to north. Catalogue canvas 11.3 × 6.5 m. Plan ±0.6 m, height ±1 m. West Pliny missing, long coves provisional.',
        ),
      ]
    if (!w.ramCase)
      return [
        east,
        t(
          '灰调画十一幅，东端牧人与耕牛已对照厅照，其余顺序暂定。平面 ±0.8 米，高 ±0.45 米。',
          'Eleven grisailles. East shepherd and oxen confirmed, other panels provisional. Plan ±0.8 m, height ±0.45 m.',
        ),
      ]
    const note =
      w.id >= 2012 ? t('轮廓部分遮挡，身份待复核。', 'Partly occluded, identification tentative. ') : ''
    return [
      'https://commons.wikimedia.org/?curid=63070879',
      note +
        '2017' +
        t(
          ' 年陈列。柜内横向 ±0.16 米，纵深 ±0.15 米，柜体平面 ±0.7 米，高 ±0.25 米。',
          ' display. Within case ±0.16 m laterally, ±0.15 m in depth. Case plan ±0.7 m, height ±0.25 m.',
        ),
    ]
  }
  if (w.meynier) {
    const west = 'https://collections.louvre.fr/media/room_image/BO130018.jpg'
    if (w.ceiling)
      return [
        west,
        t(
          '画面顶边朝北。画框按檐口照片拟合，馆方尺寸与图像比例不符。平面 ±0.8 米，高度 ±1 米。',
          'Top edge faces north. Frame fitted to the cornice, catalogue dimensions differ from plate ratio. Plan ±0.8 m, height ±1 m.',
        ),
      ]
    if (!w.ramCase)
      return [
        west,
        t(
          '八块灰调画，东西两端以厅照为据，南墙次序暂定。平面 ±0.65 米，高 ±0.45 米。',
          'Eight grisailles. East and west ends from photos, south sequence provisional. Plan ±0.65 m, height ±0.45 m.',
        ),
      ]
    const note =
      w.id === 2002
        ? t('后列未展出。', 'Later listed off display. ')
        : w.id === 2003
          ? t(
              '无实测尺寸，按相邻壶估高 41 厘米。',
              'Unmeasured. Estimated height 41 cm from adjacent askos. ',
            )
          : w.id === 2006
            ? t('与相似器物的区分待复核。', 'Check against similar vessels. ')
            : ''
    return [
      'https://commons.wikimedia.org/?curid=63158050',
      note +
        '2017' +
        t(
          ' 年历史陈列，柜内横向 ±0.13 米，纵深 ±0.15 米，柜体平面 ±0.6 米，高 ±0.25 米。',
          ' display. Within case ±0.13 m laterally, ±0.15 m in depth. Case plan ±0.6 m, height ±0.25 m.',
        ),
    ]
  }
  if (w.myrina) {
    if (w.ceiling)
      return [
        'https://commons.wikimedia.org/?curid=66237010',
        t(
          '东门照片确定长轴方位。画框填充范围按檐口估计，馆方尺寸与照片比例不一致。平面 ±0.8 米，高度 ±1 米。',
          'East doorway view confirms the long axis. Frame extent inferred from cornice, differing from listed dimensions. Plan ±0.8 m, height ±1 m.',
        ),
      ]
    if (!w.ramCase)
      return [
        'https://collections.louvre.fr/media/room_image/AD100381.jpg',
        t(
          '八块灰调画。东南角和西南角按照片，北侧顺序暂定。平面 ±0.6 米，高 ±0.45 米。',
          'Eight grisailles. South corners from photographs, north sequence provisional. Plan ±0.6 m, height ±0.45 m.',
        ),
      ]
    const east = w.ramCase === 13
    const note = w.id === 1980 ? t('后列阿尔勒。', 'Later listed at Arles. ') : ''
    return [
      'https://commons.wikimedia.org/?curid=' + (east ? '37419338' : '78589581'),
      note +
        (east ? '2012' : '2019') +
        t(
          ' 年实景，柜内横向 ±0.08 米，纵深 ±0.15 米，柜体平面 ±0.65 米，层高 ±0.15 米。',
          ' display. Within case ±0.08 m laterally, ±0.15 m in depth. Case plan ±0.65 m, shelf height ±0.15 m.',
        ),
    ]
  }
  if (w.columns) {
    if (w.ceiling)
      return [
        'https://commons.wikimedia.org/?curid=66231603',
        t(
          '格罗天顶画。据画幅和檐口照片，平面约 ±0.8 米，高度 ±1 米。两侧题材方向待核。',
          'Gros ceiling. Plan ±0.8 m, height ±1 m from frame and photograph. Verify orientation of flanking canvases.',
        ),
      ]
    const note = w.id === 1977 ? t('后列尼姆。', 'Later listed at Nîmes. ') : ''
    return [
      'https://collections.louvre.fr/media/room_image/AE240817.jpg',
      note +
        t(
          '按 2024 年照片还原，假定镜门朝南。平面约 ±1.2 米，高约 ±0.15 米。',
          '2024 display, mirrored doors assumed south. Plan ±1.2 m, height ±0.15 m.',
        ),
    ]
  }
  if (w.picot) {
    const west = 'https://collections.louvre.fr/media/room_image/CD150256.jpg'
    const east = 'https://commons.wikimedia.org/?curid=66237278'
    if (!w.ramCase)
      return [
        east,
        t(
          '据馆藏画幅和两向照片。高约 ±0.95 米，平面 ±0.65 米。灰调画第 1、4、5 幅位置待核。',
          'Museum dimensions and opposite views. ±0.95 m in height, ±0.65 m in plan. Check the positions of grisailles 1, 4 and 5.',
        ),
      ]
    const note =
      w.id === 1972
        ? t('E 10957 原列 7 柜，后列 8 柜。', 'E 10957 moved from case 7 to 8 in the records. ')
        : ''
    return [
      w.id < 1966 || w.id === 1970 ? west : east,
      note +
        t(
          '2015 与 2018 年照片推算，平面约 ±1.2 米，柜内约 ±0.22 米。部分纵深按侧面轮廓估计。',
          '2015 and 2018 views. Approx. ±1.2 m in plan and ±0.22 m in the case. Some depths inferred from silhouettes.',
        ),
    ]
  }
  if (w.joseph) {
    const a = 'https://collections.louvre.fr/media/room_image/AD100376.jpg'
    const source = {
      3: 81202271,
      4: 81202271,
      6: 81241843,
      9: 81083805,
      10: 80888199,
      11: 81027419,
      12: 81233527,
      17: 78663732,
    }[w.ramCase]
    if (!w.ramCase)
      return [
        a,
        t(
          '1827 年沙龙目录与厅照。高度 ±0.95 米，平面 ±0.75 米。南北侧斜面仅复原花环，东西侧取自照片。',
          'Salon of 1827 and gallery photographs. ±0.95 m vertically, ±0.75 m in plan. Only the swags on the north and south coves.',
        ),
      ]
    if (w.ramCase === 7)
      return [
        a,
        t(
          '据 AD100376 可见人像标定。柜宽约 2.40 ±0.25 米。平面 ±1.3 米，柜内 ±0.15 米。',
          'Calibrated with AD100376. Width 2.40 ±0.25 m. Plan ±1.3 m, inside case ±0.15 m.',
        ),
      ]
    return [
      'https://commons.wikimedia.org/?curid=' + source,
      t(
        '依据 2019 年照片与两期记录。柜内位置约 ±0.25 米，平面 ±1.5 米，部分纵深取自轮廓。',
        '2019 photographs compared with both catalogues. ±0.25 m within the case and ±1.5 m in plan. Some depths estimated from silhouettes.',
      ),
    ]
  }
  if (w.vernet) {
    const a = 'https://collections.louvre.fr/media/room_image/_MG_6562.jpg'
    const b = 'https://commons.wikimedia.org/?curid=78663774'
    if (w.ramCase === 3)
      return [
        'https://commons.wikimedia.org/?curid=86871329',
        t(
          '2019 年 7 月原展签和两期编号核对。依照片取相对位置，板面角度及层高推定。托板平面 ±0.55 米，高度 ±0.8 米，板上 ±0.035 米。',
          'July 2019 case label matched by inventory number. Mount angle and height inferred. ±0.55 m in plan, ±0.8 m in height, ±0.035 m on board.',
        ),
      ]
    if (w.id === 1902 || w.id === 1903)
      return [
        a,
        t(
          '馆方檐下画顺序与厅照比对。南侧一组三联头像取自厅照。高度 ±0.9 米，平面约 ±0.7 米。',
          'Museum order checked against the room view. South triptych from the installation photograph. Height ±0.9 m, plan ±0.7 m.',
        ),
      ]
    if (w.ramCase === 8)
      return [
        'https://commons.wikimedia.org/?curid=81237104',
        t(
          '正面照校正托板，支点顺序由左向右 N 443、E 16277、N 470。柜内 ±0.13 米，厅内约 ±1.2 米。',
          'Rectified shelf. N 443, E 16277 and N 470 from left to right. ±0.13 m on the shelf, ±1.2 m in plan.',
        ),
      ]
    if (w.ramCase === 12)
      return [
        b,
        t(
          '东拱门旁的三件木像。柜位和顺序推定。厅内 ±1.4 米，柜内 ±0.35 米。',
          'Three wood figures by the east arch. Position and order inferred. ±1.4 m in plan, ±0.35 m inside case.',
        ),
      ]
    return [
      a,
      t(
        '用 N 204 定标并与地板交线、展柜透视比对。柜位 ±0.85 米，柜内 ±0.22 米。',
        'N 204 used for scale with the floor and case edges. ±0.85 m in plan, ±0.22 m inside case.',
      ),
    ]
  }
  if (w.ramesside) {
    const a = 'https://collections.louvre.fr/media/room_image/_MG_6553.jpg'
    const b = 'https://commons.wikimedia.org/wiki/File:Room_641_of_the_Louvre_(242).jpg'
    if (w.id === 1885)
      return [
        a,
        t(
          '以 N 124 的实物高度和两壁消失点还原，2012 年正面照复核朝向。平面 ±1.15 米，高度 ±0.15 米。',
          'Height of N 124 and two vanishing points. Front checked against 2012 photograph. Allow ±1.15 m in plan and ±0.15 m vertically.',
        ),
      ]
    if (w.id === 1886 || w.id === 1887)
      return [
        b,
        t(
          '2022 年全景核对天顶方向和檐下画。第 3 幅东墙推定。高度 ±0.9 米，平面 ±0.8 米。',
          'Ceiling orientation and friezes from 2022 view. East wall for plate 3 inferred. Allow ±0.9 m vertically and ±0.8 m horizontally.',
        ),
      ]
    if (w.ramCase === 5)
      return [
        'https://commons.wikimedia.org/wiki/File:Vases_au_nom_de_Ramses_II_(Louvre,_E_11094).jpg',
        t(
          '2019 年 3 月合照，花瓣及王名圈对照。瓶序 C、A、B、D 推定。柜内 ±0.18 米。',
          'March 2019 group photograph. Order C, A, B, D inferred from petals and cartouches. Allow ±0.18 m within case.',
        ),
      ]
    return [
      w.id >= 1899 ? b : a,
      t(
        '馆方柜号与 2019、2022 年照片比对。柜位约 ±0.65 米，柜内约 ±0.28 米。',
        'Case number checked against 2019 and 2022 views. Allow ±0.65 m for case, ±0.28 m within it.',
      ),
    ]
  }
  if (w.midi) {
    const front = 'https://collections.louvre.fr/media/cache/large/0000000021/0000472801/0001341166_OG.JPG'
    const rear = 'https://collections.louvre.fr/media/cache/large/0000000021/0000007400/0001392613_OG.JPG'
    if (w.id === 1882)
      return [
        front,
        t(
          'N 21 第 2、4、6 幅及 2025 年装置第 1 幅。头向北，中央桥面。平面 ±0.75 米，台高 ±0.2 米。',
          'N 21 plates 2, 4, 6 and the 2025 installation view. Faces north on the central bridge. Allow ±0.75 m in plan and ±0.2 m at base.',
        ),
      ]
    if (w.id === 1883)
      return [
        rear,
        t(
          '对照 N 21 第 4、5 幅左侧红色石柱与 RF 4637 第 6 幅。题字不可辨，西侧门旁位置推定。平面 ±1.5 米，高度 ±0.25 米。',
          'Red plinth at left in N 21 plates 4 and 5, with plate 6 of RF 4637. Inscription not legible in the room photograph. West doorway inferred, ±1.5 m in plan and ±0.25 m in height.',
        ),
      ]
    return [
      front,
      t(
        '2020 年 MO200029 与 2025 年安装全景。宽、纵深和杆数据馆方记录。平面 ±0.85 米，高度 ±1.2 米。动态为模拟。',
        'MO200029 in 2020 and installation in 2025. Width, depth and number of tubes from the catalogue. Allow ±0.85 m in plan and ±1.2 m in height. Motion is illustrative.',
      ),
    ]
  }
  if (w.northCourt) {
    const gate = 'https://collections.louvre.fr/media/cache/large/0000000021/0000010052/0001183487_OG.JPG'
    if (w.id === 1878)
      return [
        'https://collections.louvre.fr/media/room_image/CD201348.jpg',
        t(
          'CD201348 右侧门前独立展台和 2018 年馆藏第 2 幅。平面约 ±0.85 米，高度 ±0.2 米。',
          'Free-standing plinth at the right door in CD201348 and plate 2 from 2018. Allow ±0.85 m in plan and ±0.2 m in height.',
        ),
      ]
    if (w.id === 1879)
      return [
        w.source,
        t(
          '第 8 至 12 幅为弧壁，结合 CD201348 推定南侧壁龛。平面约 ±1.5 米，底座高度约 ±0.08 米。',
          'Curved wall in plates 8 to 12. Southern niche inferred using CD201348. Allow ±1.5 m in plan and ±0.08 m at the base.',
        ),
      ]
    if (w.id === 1880)
      return [
        gate,
        t(
          '2023 年从展厅、梯上拍摄的两面。门柱高 3.28 米，净宽约 ±0.35 米，平面 ±0.8 米。',
          'Both directions on the stair in 2023. Jamb height 3.28 m. Allow ±0.35 m for clear width and ±0.8 m in plan.',
        ),
      ]
    return [
      gate,
      t(
        'N 420 正照中段卧狮的头部朝向与垂尾及馆方侧照比对，平面约 ±1.5 米，标高 ±0.6 米。',
        'Reclining lion on the intermediate landing in N 420, based on the head and hanging tail. Allow ±1.5 m in plan and ±0.6 m in elevation.',
      ),
    ]
  }
  if (w.chapel) {
    const link = 'https://collections.louvre.fr/media/room_image/'
    if (w.id === 1876)
      return [
        w.source,
        t(
          '三壁据第 11、58、59 幅与馆藏三向尺寸。北端朝向为推定，平面预留 ±1.5 米。',
          'Three walls from plates 11, 58 and 59 and catalogue dimensions. The northern orientation is inferred. Allow ±1.5 m in plan.',
        ),
      ]
    if (w.id === 1877)
      return [
        link + 'CD201347.jpg',
        t(
          '右侧玻璃展台与木模馆图。柜位约 ±1.5 米，展台高度 ±0.2 米。仅长度为馆方实测。',
          'Glass table at right and model plates. Allow ±1.5 m in plan and ±0.2 m for the table height. Only length is recorded.',
        ),
      ]
    return [
      link + 'CD201351.jpg',
      t(
        '浮雕和 2 号柜在同一照片内。结合门窗与展品尺寸推算，平面约 ±1.5 米，高度约 ±0.5 米。',
        'Ceiling and case 2 share a plate. Allow ±1.5 m in plan and ±0.5 m vertically from openings and object sizes.',
      ),
    ]
  }
  if (w.atelier)
    return [
      atelierSource(w.plate),
      t(
        '2020 年 7 号柜现场图，结合 8 号柜倒影与馆藏尺寸。柜位约 ±1.5 米，柜间距约 ±0.6 米，柜内约 ±0.12 米。',
        'Case 7 in 2020, reflections in case 8 and object measurements. Allow ±1.5 m for the case, ±0.6 m for aisle width and ±0.12 m within the case.',
      ),
    ]
  if (w.wood)
    return [
      woodSource(w.bay),
      t(
        '2006 年 9 号柜分幅照片。柜位约 ±1.5 米。图上定位，不代表实物深度或今天的位置。',
        '2006 case 9 photograph. Case location ±1.5 m. The image point does not establish physical depth or present position.',
      ),
    ]
  if (w.craft)
    return [
      w.number === 8 ? carvingPhoto : craftPhoto,
      t(
        '2020 年 CD201334 与第 8 号柜正照，结合 CD201329 门洞。柜体预留 ±1.5 米，柜内预留 ±0.09 米。',
        'CD201334, frontal view of case 8 and the opening in CD201329. Allow ±1.5 m for the case and ±0.09 m for the object.',
      ),
    ]

  if (w.scribe)
    return [
      'https://collections.louvre.fr/media/room_image/CD201329.jpg',
      t(
        '2020 年 CD201329。按 25 毫米等效焦距和实物尺寸交叉估计。柜体位置约 ±0.9 米，柜内落点约 ±0.12 米。',
        'CD201329, 2020. 25 mm equivalent focal length and recorded object sizes. Case positions ±0.9 m and offsets within cases ±0.12 m.',
      ),
    ]

  if (w.field)
    return w.number === 0
      ? [
          w.source,
          t(
            '馆图 1、40–46。长宽高据馆方尺寸。祭室在西侧间的位置预留 ±1.5 米，内部净宽约 ±0.4 米。',
            'Museum plates 1, 40–46. Overall dimensions from the record. Western bay position ±1.5 m and inner width ±0.4 m.',
          ),
        ]
      : [
          'https://collections.louvre.fr/media/room_image/Salle-333-01.jpg',
          t(
            '2023 年实景。以翁苏坐像高 77.7 厘米校核。底柜高度约 ±0.16 米，沿墙约 ±0.65 米。账簿两段的上下顺序待核。',
            '2023 gallery view scaled by the 77.7 cm statue. Plinth ±0.16 m and wall offset ±0.65 m. The order of the two mounted sections awaits confirmation.',
          ),
        ]

  if (w.nile)
    return w.boat
      ? [
          'https://commons.wikimedia.org/wiki/File:Vitrine_de_modèles_de_bateaux_égyptiens_(Louvre).jpg',
          t(
            '2019 年 Tangopaso 长柜侧视与 2021 年 _E1A8065 斜视。七艘船反算柜长 6.41 米，约 ±0.85 米。前后排约 ±0.18 米，沿柜约 ±0.30 米。',
            '2019 Tangopaso side view and 2021 _E1A8065 oblique view. Seven hull lengths imply 6.41 m ±0.85 m for the case. Rows ±0.18 m and longitudinal offsets ±0.30 m.',
          ),
        ]
      : [
          'https://collections.louvre.fr/media/room_image/_E1A8065.jpg',
          t(
            '据 2021 年 _E1A8065 比对石刻与木板轮廓。柜内高度约 ±0.16 米，沿墙位置约 ±0.65 米。',
            'Matched the panel contours against 2021 _E1A8065. Height ±0.16 m and wall position ±0.65 m.',
          ),
        ]

  if (w.crypt)
    return w.n === '337'
      ? [
          'https://collections.louvre.fr/media/room_image/_E1A8061.jpg',
          t(
            '2021 年 _E1A8061。按碑身高度 1.845 米折算基座 0.81 米，约 ±0.12 米。沿墙位置由两侧通道推算，约 ±0.8 米。',
            '2021 _E1A8061. Using the 1.845 m stela as scale, the pedestal measures about 0.81 m (±0.12 m). Wall position estimated to ±0.8 m from the two passages.',
          ),
        ]
      : [
          'https://collections.louvre.fr/media/room_image/ER980432.jpg',
          t(
            '1998 年 ER980432 及 2018 年 IMG 8378。基座约 0.405 米，约 ±0.10 米。纵深与栏杆位置约 ±1.2 米。以 2022 年右侧裂纹辨认 N 131 B，另一侧 N 131 A 为推定。',
            '1998 ER980432 and 2018 IMG 8378. Pedestal near 0.405 m (±0.10 m). Depth and barrier positions ±1.2 m. The crack on the right identifies N 131 B in the 2022 view. N 131 A on the opposite side is inferred.',
          ),
        ]

  if (w.melos)
    return [
      'https://collections.louvre.fr/media/room_image/AD100424.jpg',
      t(
        '2010 年 AD100424。以维纳斯高度、龛内两件雕像与檐线复测。轴向距离约 ±1.3 米，壁龛间距约 ±0.5 米，基座高约 ±0.08 米。侧展台两件被遮挡，身份和具体位置待复核。',
        '2010 photograph AD100424. Scaled from three statue heights and the cornice. Approximate tolerances of ±1.3 m in depth, ±0.5 m for niche spacing and ±0.08 m for pedestal height. The identification and positions of the two partly obscured figures on the side podium are tentative.',
      ),
    ]

  if (w.athena)
    return [
      'https://collections.louvre.fr/media/room_image/MO161384.jpg',
      t(
        '根据 2016 年实景、吊灯消失点及实物尺寸推定。台内横向约 ±0.20 米，纵向约 ±0.65 米，头像与独立像纵向约 ±1.4 米。相机在厅轴上的绝对位置、MR 285 背面及遮挡区域待核。',
        'Based on a 2016 view, the vanishing point of the lights and recorded dimensions. Within the podium allow ±0.20 m across and ±0.65 m in depth, or ±1.4 m for the head and wall statue. Camera station, rear of MR 285 and occluded surfaces are estimates.',
      ),
    ]

  if (w.lagide)
    return [
      'https://collections.louvre.fr/media/room_image/AD100457.jpg',
      t(
        '按 2010 年展厅照片及馆方尺寸估计。柜内位置约 ±0.20 米，柜体与圆心约 ±0.45 米。第 3 柜头像的识别存疑，背部轮廓及祭坛接缝为推算。',
        'Estimated from a 2010 photograph and catalogue measurements. Allow ±0.20 m within a case and ±0.45 m for case and altar centres. The head in case 3 is tentative. Rear profiles and altar joins are inferred.',
      ),
    ]

  if (w.pergamon)
    return [
      w.plate
        ? 'https://collections.louvre.fr/media/room_image/AD100457.jpg'
        : 'https://collections.louvre.fr/media/room_image/AD100459.jpg',
      t(
        '依 2010 年两张照片与馆藏尺寸推定。沿墙约 ±0.55 米，纵深约 ±0.25 米，围栏半径约 ±0.10 米。头像局部受遮挡，侧面及浮雕深度为估计。',
        'Inferred from two 2010 photographs and object dimensions. Allow ±0.55 m along the wall, ±0.25 m in depth, and ±0.10 m in rail radius. The heads are partly obscured. Side profiles and relief depths are estimates.',
      ),
    ]

  if (w.aigai)
    return [
      'https://collections.louvre.fr/media/room_image/' + (w.plate ? 'AD100459' : 'MO161378') + '.jpg',
      t(
        '依据' +
          (w.plate ? '2010 年反向照片' : '2016 年正向照片') +
          '与馆藏实测尺寸推定。柜内约 ±0.15 米，沿墙和展柜整体约 ±0.65 米。侧面轮廓与悬架高度为估计。',
        'Inferred from the ' +
          (w.plate ? '2010 reverse' : '2016 frontal') +
          ' photograph and recorded dimensions. Allow ±0.15 m within cases and ±0.65 m along walls or for case positions. Side profiles and mounts are estimated.',
      ),
    ]

  if (w.apulia)
    return [
      monumentPlates[1],
      t(
        '2010 年南侧厅照，陈列顺序及层位按器形对照。柜内横向约 ±0.15 米，高度 ±0.12 米，沿墙约 ±1.0 米。陶塑色调据展厅照估计。',
        '2010 photograph, identified by profile and shelf. Allow ±0.15 m across the case, ±0.12 m vertically and ±1.0 m along the wall. Clay tones inferred from the installation.',
      ),
    ]

  if (w.monument)
    return [
      monumentPlates[w.plate],
      t(
        '2010 年双向厅照与馆藏尺寸。平面位置约 ±0.50 米，高度约 ±0.12 米。轮廓按原图，未见面依相邻截面估计。',
        '2010 installation photographs and measured dimensions. Allow ±0.50 m in plan and ±0.12 m in height. Unseen surfaces interpolated from adjacent sections.',
      ),
    ]

  if (w.attic)
    return [
      roomPlate,
      w.s < 14
        ? t(
            '馆方 2010 年现场照，按四块浮雕实测宽高校正。柜内横向约 ±0.08 米，高度约 ±0.10 米，沿墙约 ±1.5 米。',
            '2010 Louvre photograph rectified with four measured reliefs. Allow ±0.08 m across the panel, ±0.10 m in height and ±1.5 m along the gallery.',
          )
        : t(
            '馆方 2010 年照片。柜内轮廓、题材与尺度推断，未读到铭牌。沿墙约 ±2 米，柜内横向约 ±0.35 米，高度约 ±0.15 米。',
            'Visual attribution from silhouettes, motifs and sizes in the 2010 photograph. Labels illegible. Allow ±2 m along the wall, ±0.35 m on the shelf and ±0.15 m in height.',
          ),
    ]

  const plate = {
    1634: 'nymph',
    1638: 'west',
    1646: 'west',
    1650: 'south',
    1651: 'hearth',
    1658: 'west',
  }[w.id]
  if (plate)
    return [
      southPhotos[plate],
      t(
        '按 2016 至 2021 年正反向厅照、厅图与雕塑实测高度交叉估计。横向约 ±0.65 米，纵向约 ±2.5 米，基高约 ±0.15 米。朝向按照片估计。',
        'Estimated from opposing 2016–21 views, the plan and measured sculpture heights. Allow ±0.65 m laterally, ±2.5 m longitudinally and ±0.15 m for the base. Orientation estimated visually.',
      ),
    ]
  if (w.caryatid)
    return [
      installation,
      t(
        '馆方 2019 年北向照。按雕塑高度反推。横向约 ±0.5 米，前两尊纵向约 ±2.5 米，后两组及东列约 ±5 米，基高约 ±0.15 米。' +
          ([1629, 1630].includes(w.id) ? '底座配对按外形及尺度推断，未见铭牌。' : ''),
        'Louvre view looking north, 2019. Scaled by statue heights. Allow ±0.5 m laterally, ±2.5 m along the hall for the nearer figures and ±5 m for the rear and east groups. Base height ±0.15 m.' +
          ([1629, 1630].includes(w.id)
            ? ' Support identification inferred from mouldings and dimensions. No readable label.'
            : ''),
      ),
    ]
  if (w.italian && w.n === '718')
    return [
      'https://collections.louvre.fr/media/room_image/salle718_AE260012.jpg',
      ['left', 'right'].includes(w.italian)
        ? t(
            '2026 年 1 月 6 日馆方照片。按七幅侧墙画的含框尺寸拟合，平面图侧门预留后沿墙约 ±0.75 米，画心高度约 ±0.25 米。',
            'Louvre installation of 6 January 2026. Seven side-wall frames constrain perspective. Allow ±0.75 m along the wall for the door reveals and ±0.25 m in height.',
          )
        : t(
            '2026 年 1 月 6 日馆方照片。东端五件含框尺寸联合拟合，横向约 ±0.25 米，高度约 ±0.2 米。',
            'Louvre installation of 6 January 2026. Fit of five framed paintings on the east pier. Allow ±0.25 m across and ±0.2 m in height.',
          ),
    ]
  if (w.italian === 'east' && w.n === '717')
    return [
      'https://collections.louvre.fr/media/room_image/salle718_AE260012.jpg',
      t(
        '2026 年 1 月 6 日馆方反向照片。从 718 厅北楼梯口可见 717 厅东墙。按含框尺寸与门套约束位置。沿墙约 ±1.50 米，中心高约 ±0.50 米。',
        'Louvre, 6 January 2026. Through the north stairway from room 718, looking at the east wall of 717. Based on the frame and reveal. Allow ±1.50 m along the wall and ±0.50 m in height.',
      ),
    ]
  if (w.italian === 'north' && w.n === '717')
    return [
      'https://collections.louvre.fr/media/room_image/salle717_AE260001.jpg',
      t(
        '2026 年 1 月 6 日馆方照片。以六幅北墙外框和两扇窗的边缘推算。沿墙约 ±0.55 米，中心高约 ±0.30 米。',
        'Louvre, 6 January 2026. Six frame extents and the two window reveals constrain this position. Allow ±0.55 m along the wall and ±0.30 m in height.',
      ),
    ]
  if (w.italian)
    return [
      w.zone.img.replace('cache/resolve/room_image_style/', ''),
      t(
        '2026 年 1 月 6 日馆方照片。参考两面含框画幅推算共用墙宽，沿墙位置约 ±0.55 米，画心高度约 ±0.3 米。',
        'Louvre installation on 6 January 2026. Shared pier inferred from framed works on both sides. Allow ±0.55 m along the wall and ±0.3 m in height.',
      ),
    ]
  if (w.goya)
    return [
      'https://collections.louvre.fr/media/room_image/Salle-719_01.jpg',
      t(
        '2023 年 10 月 31 日戈雅厅全景。按四幅含框尺寸反投影，局部沿墙约 ±0.45 米、高度约 ±0.15 米。RF 2009 5 已移至卢浮宫朗斯分馆。',
        '31 October 2023. Reprojection from four recorded framed sizes. Allow ±0.45 m along the wall and ±0.15 m in height. RF 2009 5 is now at Louvre-Lens.',
      ),
    ]
  if (w.lower) {
    const p = (lowerPhotos[w.zone.id] || lowerPhotos[w.n]).find((photo) =>
      photo[4].some(([id]) => w.id === id),
    )
    if (w.n === '185')
      return [
        p[3],
        p[1][t(0, 1)] +
          ' · ' +
          t(
            '根据 2019 年长柜照片与 28 毫米镜头参数推算。两件中心相距约 4 米，柜位约 ±3 米，底高约 ±0.1 米。复查均为未展出。',
            'From the 2019 case photograph and a 28 mm lens. Centres about 4 m apart. Approximate case position ±3 m and base height ±0.1 m. Both later listed off display.',
          ),
      ]
    if (w.n === '170')
      return [
        p[3],
        p[1][t(0, 1)] +
          ' · ' +
          t(
            '依据柱距与馆藏高度反推。位置见 research/170-projection.csv，柜位约 ±2 米，底高约 ±0.2 米；两壶次序待查。',
            'Inferred from bay spacing and object heights. Approximate case position ±2 m, shelf height ±0.2 m. See research/170-projection.csv for individual ranges and the uncertain order of two jugs.',
          ),
      ]
    if (w.id >= 1550)
      return [
        p[3],
        p[1][t(0, 1)] +
          ' · ' +
          (w.n === '169'
            ? t(
                '按三跨、窗与展柜推算，平面约 ±2 米，高程约 ±0.3 米。',
                'Window and case alignment, plan ±2 m, height ±0.3 m.',
              )
            : t(
                '石屏后第二跨，平面约 ±3 米，高程约 ±0.35 米。',
                'Second bay behind the screen, plan ±3 m, height ±0.35 m.',
              )),
      ]
    if (w.id >= 1528)
      return [
        p[3],
        p[1][t(0, 1)] +
          ' · ' +
          (w.n === '186'
            ? t(
                '以夹层俯拍与铺地全图推算，平面约 ±3.5 米，高程约 ±0.4 米。',
                'Balcony and pavement plate, plan ±3.5 m, height ±0.4 m.',
              )
            : t(
                '依门洞、石碑比例和搁板估算，平面约 ±2.5 米，高程约 ±0.25 米。',
                'Opening, stele and shelf estimate ±2.5 m, height ±0.25 m.',
              )),
      ]
    if (w.id >= 1487)
      return [
        p[3],
        p[1][t(0, 1)] +
          ' · ' +
          (w.n === '160'
            ? t('按柱跨约 ±3 米，高程约 ±0.35 米。', 'Bay estimate ±3 m, height ±0.35 m.')
            : t('按展柜与开口约 ±2 米，高程约 ±0.3 米。', 'Case and opening estimate ±2 m, height ±0.3 m.')),
      ]
    return [
      p[3],
      p[1][t(0, 1)] +
        ' · ' +
        t(
          '厅内平面约 ±1.2 米，高程约 ±0.35 米。展柜取照片顺序。',
          'Estimated plan coordinates ±1.2 m and height ±0.35 m. Cases follow the photograph.',
        ),
    ]
  }
  if (w.michel) {
    const photo = michelPhotos['403'].find((a) => a[4].some(([id]) => id === w.id))
    return [
      photo[3],
      photo[1][t(0, 1)] +
        ' · ' +
        t(
          '按照片前后关系、藏品尺寸和展厅平面推算。纵向约 ±3 米，横向约 ±0.8 米。',
          'Estimated from photographs, object dimensions and floor plan. Allow ±3 m along the room and ±0.8 m across.',
        ),
    ]
  }
  if (w.manege) {
    const view = manegePhotos['405'][0]
    const note = w.pair
      ? t('两柱共用组合位置。左右编号未核实。', 'Shared group position. Left and right numbers unconfirmed.')
      : [1425, 1426].includes(w.id)
        ? t(
            '对照 2023 年窗前侧照和两件互列的档案。两版档案均标为未展出。',
            'Also seen in 2023. The records identify the two as companions. Both editions list them as off display.',
          )
        : t(
            '按 2021 年实景、雕像高度与遮挡关系复原。',
            'Based on the 2021 photograph, statue heights and occlusions.',
          )
    return [
      view[3],
      view[1][t(0, 1)] +
        ' · ' +
        note +
        t(' 平面约 ±0.85 米，高度约 ±0.18 米。', ' Allow ±0.85 m in plan and ±0.18 m vertically.'),
    ]
  }
  if (w.sculpture) {
    const plate = sculpturePhotos[w.n][0]
    const note =
      w.mount === '03'
        ? t(
            '依照 2019 年柜内次序。柜体位置约 ±0.45 米，柜内约 ±0.06 米。较新记录为未展出。',
            '2019 display. Allow ±0.45 m for the case and ±0.06 m inside. Subsequently listed as not on display.',
          )
        : [1404, 1408].includes(w.id)
          ? t(
              '依据远窗柜号与轮廓推定。需以近照复核。平面约 ±0.65 米。',
              'Provisional identification from silhouettes and case numbers by the far window. Allow ±0.65 m in plan.',
            )
          : t(
              '依据 2019 年展厅实景、门洞及藏品尺寸。水平约 ±0.55 米，高度约 ±0.18 米。',
              '2019 photograph, doors and object measurements. Allow ±0.55 m in plan and ±0.18 m vertically.',
            )
    return [plate[3], plate[1][t(0, 1)] + ' · ' + w.inv + ' · ' + note]
  }
  if (w.greek) {
    const photo = greekPhotos[w.n].find((row) => row[4].some((v) => v[0] === w.id))
    const err = w.lunette
      ? t(
          '半圆画按实景拱框铺设，非档案标幅。西侧由 2019 年照片定位，东侧由同厅另一拱框推定。墙面宽度约 ±0.9 米，高度约 ±0.7 米。',
          'Lunettes fitted to the photographed arch, independent of catalogue dimensions. West attested in 2019, east inferred from the remaining bay. Allow ±0.9 m horizontally and ±0.7 m vertically.',
        )
      : w.ceiling
        ? t(
            '天顶中央，画面随筒拱弯曲。画心标高约 ±1.2 米。',
            'Centred on the barrel vault. Allow ±1.2 m vertically.',
          )
        : w.mount === 'east'
          ? t(
              '依据三联墙面的顺序和相邻拱口推算，墙面朝向待复查。整体 ±1.5 米，组内 ±0.15 米。',
              'Panel order and adjoining bay. Wall orientation needs confirmation. Allow ±1.5 m for the ensemble and ±0.15 m within it.',
            )
          : w.n === '407'
            ? t(
                '按立柱、柜号、实景与战神圆厅拱门视线推算。整体 ±1.1 米，柜内 ±0.09 米。',
                'Based on the pier, case numbers and view through the Mars Rotunda. Allow ±1.1 m overall and ±0.09 m within cases.',
              )
            : t(
                '据墙面、窗间墙或中央展台比对，平面 ±0.8 米，高度 ±0.28 米。',
                'Compared to the wall, window pier or central podium. Allow ±0.8 m in plan and ±0.28 m in elevation.',
              )
    return [photo[3], photo[1][t(0, 1)] + ' · ' + w.inv + ' · ' + err]
  }
  if (w.mars)
    return [
      'https://collections.louvre.fr/media/cache/large/0000000021/0000065941/0001343043_OG.JPG',
      t(
        'INV 20043、2024 年仰拍、MH250271、Anup Sadi 2026 年西北窗照片及地面层图。圆章定位长轴东西向，时间之神朝西南。平面约 ±0.45 米，画心高度约 ±1.2 米。',
        'INV 20043, 2024 view from below, MH250271, Anup Sadi’s 2026 view of the northwest window and level 0 plan. Medallions place Time in the southwest. Allow ±0.45 m horizontally and ±1.2 m in height.',
      ),
    ]
  if (w.glass) {
    const ref = glassPhotos.find((v) => v[4].some((m) => m[0] === w.id))
    return [
      ref[3],
      t(
        ref[1][0] +
          '。' +
          (w.glassCase
            ? '按柜内相对位置估算 ±0.07 米。柜体位置 ±0.4 米。' +
              (w.id === 1364
                ? '两扇宽度分别为 7.5、7.7 厘米，较新档案记于尼姆。'
                : w.id === 1365
                  ? '含框尺寸按附件记录。'
                  : '器形据照片及馆藏尺寸近似，背部纹饰未核。')
            : w.ceiling
              ? '天顶高度 ±1.2 米。' +
                (w.cove ? '沿弧展开宽度据实景取近似值，档案尺寸保留原值。' : '以《秋》标定时间之神头顶朝向。')
              : '以镜面、壁炉、窗间和门楣相对位置定向，水平 ±0.4 米，高度 ±0.3 米。'),
        ref[1][1] +
          (w.glassCase
            ? '. Relative offset ±0.07 m, case position ±0.4 m.'
            : w.ceiling
              ? '. Ceiling height ±1.2 m.'
              : '. Lateral position ±0.4 m, height ±0.3 m.'),
      ),
    ]
  }

  if (w.sept) {
    const ref = septPhotos.find((v) => v[4].some((m) => m[0] === w.id))
    return [
      ref[3],
      t(
        ref[1][0] +
          '。隔墙朝向据厅端门洞推断，纵向 ±4 米，同组相对间距 ±0.35 米，画心高度 ±0.25 米。' +
          (w.id === 1261
            ? '2021 年照片中在相反一面，采用 2025 年馆照。'
            : [1201, 1257, 1226].includes(w.id)
              ? '远景匹配，待近照复核。'
              : ''),
        ref[1][1] +
          '. Axis ±4 m, local spacing ±0.35 m, centre height ±0.25 m. Orientation inferred from doorways.',
      ),
    ]
  }

  if (w.east) {
    const ref = eastPhotos.find((v) => v[4].some((m) => m[0] === w.id))
    return [
      ref[3],
      t(
        ref[1][0] +
          '。沿长廊估算 ±4 米，组内间距 ±0.6 米，画心高 ±0.3 米。' +
          (w.id === 1168
            ? '较晚照片未见原位。'
            : w.id === 1103
              ? '2009 年在对墙，采用 2014 年位置。'
              : w.niche
                ? '根据正面轮廓与厚度近似，背面未见。'
                : ''),
        ref[1][1] + '. Estimated axial position ±4 m, relative spacing ±0.6 m and height ±0.3 m.',
      ),
    ]
  }

  if (w.west) {
    const ref = westPhotos.find((v) => v[4].some((m) => m[0] === w.id))
    const error = w.id < 1046 ? 2 : 4
    return [
      ref[3],
      t(
        ref[1][0] +
          '。沿轴估算 ±' +
          error +
          ' 米，组内间距 ±0.65 米，画心高 ±0.3 米。' +
          (w.id === 1032 ? '据 2012 年照片置于第五开间，较新馆方分区改为第四开间。' : ''),
        ref[1][1] +
          '. Estimated axial position ±' +
          error +
          ' m, relative spacing ±0.65 m and height ±0.3 m.',
      ),
    ]
  }

  if (w.grande) {
    const ref = grandePhotos.find((v) => v[4].some((m) => m[0] === w.id))
    return [
      ref[3],
      t(
        ref[1][0] +
          '。开间沿轴配准约 ±5 米，组内相对位置约 ±0.85 米，画心高 ±0.35 米。' +
          (w.slate
            ? '两面据馆图 1、12，东向正面按两端柱列推定。'
            : w.id === 1004
              ? '按 2007 年位置，较晚档案分区为 Tribune，复查时未展出。'
              : ''),
        ref[1][1] + '. Estimated axial position ±5 m, relative spacing ±0.85 m and height ±0.35 m.',
      ),
    ]
  }

  if (w.portraitBay) {
    const ref = cabinetPhotos[w.n].find((v) => v[4].some((m) => m[0] === w.id))
    return [
      ref[3],
      t(
        ref[1][0] +
          (w.bust
            ? (w.id === 946
                ? '。据卷发、鼻梁和披肩侧影推定北窗，身份与左右顺序仍需复核。'
                : '。从714北门可见翻领、卷发与胡须，按南侧窗间复原。') +
              '多视图截面近似，平面 ±1.5 米，高度 ±0.25 米。'
            : '。画框宽高与门窗透视推算，平面 ±1 米，高度 ±0.3 米。'),
        ref[1][1] +
          (w.bust
            ? '. Estimated profile and bay, allow ±1.5 m on plan, ±0.25 m vertically. Guérin is inferred from a partial profile.'
            : '. Framed dimensions and perspective. Allow ±1 m on plan and ±0.3 m vertically.'),
      ),
    ]
  }

  if (w.redWall) {
    const photos = redPhotos[w.n].filter((v) => v[4].some((m) => m[0] === w.id))
    const ref = photos[0]
    return [
      ref[3],
      t(
        '依据' +
          photos.map((v) => v[1][0]).join('、') +
          '。含框尺寸与门洞透视交叉估算，沿墙预留 ±2.5 米，高度 ±0.5 米。',
        'Based on ' +
          photos.map((v) => v[1][1]).join(', ') +
          '. Perspective estimates from the framed dimensions and door openings. Allow ±2.5 m horizontally and ±0.5 m vertically.',
      ),
    ]
  }

  if (w.carre) {
    const ref = carrePhotos.find((v) => v[4].some((m) => m[0] === w.id))
    return [
      ref[3],
      t(
        '按 2015 年馆照与 2011、2018 年现场照比对。沿墙预留 ±1.1 米，画心高 ±0.28 米。隔墙长度按厅宽和门洞视线估计，约 ±1.5 米。',
        'Compared the 2015 museum image with 2011 and 2018 views. Allow ±1.1 m along the wall and ±0.28 m vertically. The partition length is inferred from door sightlines, within about ±1.5 m.',
      ),
    ]
  }

  if (w.rotunda) {
    const z = w.zone
    const ref = rotundaPhotos[z.n].find((v) => v[4].some((p) => p[0] === w.id))
    if (w.ceiling)
      return [
        ref[3],
        z.n === '704'
          ? t(
              '以长廊入口上方的《水》确定南向。直径按平面估计，分区约 ±0.6 米，顶高 ±1.5 米。库德三件小尺幅不用于推算天顶画幅。',
              'Water above the gallery entrance fixes south. Allow ±0.6 m in plan and ±1.5 m in height. Couder’s small catalogue dimensions do not determine the decorated spans.',
            )
          : t(
              '按厅照和北跨柱距拟合画框与四面仿青铜装饰，平面约 ±0.6 米，高度约 ±1.4 米。',
              'First bay and four painted bronze returns aligned from the columns. Allow ±0.6 m in plan, ±1.4 m vertically.',
            ),
      ]
    if (z.n === '704')
      return [
        w.id >= 340 ? ref[3] : z.img,
        t(
          '阿波罗门与北窗两侧。按柱高 4.30 米与两尊雕像姿态配准。柱号按单件照中门框、石板及窗侧光推定，北侧编号仍可能互换。平面约 ±0.7 米，高度约 ±0.3 米。',
          'Portal and window groups aligned from 4.30 m shafts and statue poses. Doorframe, panelling and daylight suggest individual shafts. North pair may be reversed. Allow ±0.7 m horizontally and ±0.3 m vertically.',
        ),
      ]
    if ([307, 343].includes(w.id))
      return [
        rotundaPhotos[706][0][3],
        t(
          '由北向南先见 RF 321，再经柱列至 RF 322。按档案画幅配准东墙两跨，沿墙约 ±0.9 米，高度约 ±0.25 米。',
          'RF 321 followed by RF 322 on the east wall across the colonnade. Estimate ±0.9 m along the wall and ±0.25 m vertically.',
        ),
      ]
    return [
      w.id === 346 ? ref[3] : z.img,
      t(
        '按北壁龛长笛与身姿、南壁龛面纱和发髻比对。CC 209 采用 2021 年历史陈列。约 ±0.5 米，高度 ±0.2 米。背侧体积按馆藏三向尺寸推算。',
        'Northern niche from pose and flute, southern pair from veil and hairstyle. CC 209 follows the 2021 display. Allow ±0.5 m in plan and ±0.2 m vertically. Depth from catalogue measurements.',
      ),
    ]
  }

  const z = w.zone || states
  if (w.id === 761)
    return [
      file + 'Code_of_Hammurabi%2C_SB_8_%28420%29.jpg',
      t(
        '2022 年现场照中第二根立柱后侧的坐像，同厅 SB 61 的正侧背照及 89 × 52 × 55.5 厘米定形。预留 ±1.5 米，高度 ±0.15 米。',
        'Position behind the second pier in 2022. Profile from four views and the dimensions of SB 61. Allow ±1.5 m in plan, ±0.15 m in height.',
      ),
    ]
  if (w.babylon)
    return [
      w.id === 116 || w.id === 767
        ? 'https://collections.louvre.fr/media/room_image/_E1A7926-HDR.jpg'
        : file + 'Salle_227_des_antiquit%C3%A9s_orientales_du_Louvre.jpg',
      t(
        '依据 0 层柱网、2021 年馆照与 2023 年侧视图估位。法典碑约 ±1 米，马尔丁碑及壁画约 ±2 米，高度约 ±0.2 米。SB 7 沿用历史陈列。',
        'Level 0 piers and the 2021 and 2023 views. Allow ±1 m for the Code, ±2 m for the other works, ±0.2 m vertically. SB 7 retains its historic display.',
      ),
    ]
  if (w.akkad)
    return [
      file +
        (w.id > 723
          ? 'Near_Eastern_Antiquities_in_the_Louvre_-_Room_228_%28410%29.jpg'
          : w.id === 719
            ? 'Near_Eastern_Antiquities_in_the_Louvre%2C_room_228_%281849%29.jpg'
            : 'Near_Eastern_Antiquities_in_the_Louvre_-_Room_228_%2823%29.jpg'),
      t(
        '0 层平面、2010–22 年厅照及 ARK 实测长宽厚。底座中心约 ±1.5 米，底座高度 ±0.23 米。AO 5 至 8 的相对次序、轮换展及头像架须复核。雕像为分层截面，碑侧未测。',
        'Level 0 plan, gallery views from 2010 to 2022 and measured dimensions. Allow ±1.5 m in plan and ±0.23 m at base. Verify AO 5–8 sequence, rotations and head mounts. Section models with unmeasured stele edges.',
      ),
    ]
  if (w.court) {
    const side = w.x > 663 * 0.65 && ![402, 414, 408].includes(w.id) && w.z > 116 * 0.65
    return [
      file +
        (side
          ? 'Room_229_of_the_Louvre_Museum_%2815737385096%29.jpg'
          : [417, 416, 403, 459, 460].includes(w.id)
            ? 'Salle_des_Lamassu_au_Louvre.jpg'
            : [429, 407, 438, 437, 406, 433].includes(w.id)
              ? 'Louvre_Parijs_25-02-2019_10-31-61.jpg'
              : [421, 430, 431].includes(w.id)
                ? 'Near_Eastern_Antiquities_in_the_Louvre_-_Room_229_%281803%29.jpg'
                : [444, 443, 442, 408].includes(w.id)
                  ? 'Eastern_Antiquities_in_the_Louvre_-_Room_4_%28400%29.jpg'
                  : 'Schema_of_main_sculptures_of_room_4_of_Near_Eastern_antiquities_of_the_Louvre.jpg'),
      side
        ? t(
            '祭坛侧廊两墙，2014 年照片按轮廓、相对次序推定，平面 ±1.2 米，高度 ±0.3 米，左墙头像顺序待复核。',
            'Two walls near the altar, 2014 photo. Allow ±1.2 m in plan and ±0.3 m vertically. Check the order on the left wall.',
          )
        : t(
            '0 层平面、2015 年雕像示意图和 2010–23 年厅照。沿墙预留 ±1.3 米，高度 ±0.25 米，截面由照片估算。',
            'Level 0 plan, sculpture diagram and 2010–23 photos. Allow ±1.3 m in plan and ±0.25 m vertically. Profiles derived from photographs.',
          ),
    ]
  }
  if (w.assyria)
    return [
      w.id >= 680
        ? palaceWall
        : w.id === 679
          ? opposite
          : w.id === 678
            ? crossAisle
            : w.id === 677
              ? opposite
              : w.id === 672
                ? file + 'Room_230_display_2-IMG_7737.JPG'
                : bulls,
      w.id >= 680
        ? t(
            '2016 年尼尼微浮雕实景。参照 AO 19908、19904 与门槛估计东南侧室的方位和上下排。沿墙约 ±0.6 米，高度约 ±0.25 米，室位待复核。',
            '2016 view of the Nineveh panels. Relative to AO 19908, AO 19904 and the threshold, allow ±0.6 m along the wall and ±0.25 m in elevation. The southeast bay is inferred.',
          )
        : t(
            '以 0 层平面、2016–2023 年照片、牛身长度及门洞估算。牛座平面约 ±0.6 米，其他作品约 ±1.5 米，高度约 ±0.25 米。石牛和狮首截面未经扫描。',
            'Plan, 2016–23 views, doorway and bull lengths. Allow ±0.6 m at the bull plinths, ±1.5 m elsewhere and ±0.25 m vertically. Animal profiles are inferred.',
          ),
    ]
  if (w.stele)
    return [
      steleEast,
      t(
        '按 2015 年两面实景、2018 年 3、4 号柜照及 0 层图中央隔墙定位。平面预留 ±0.7 米，中心高度 ±0.2 米。基座和隔墙为两面贴合，未模拟残片厚度。',
        'The two 2015 views, cases 3 and 4 in 2018 and the central partition on the level 0 plan indicate the location. Allow ±0.7 m in plan and ±0.2 m in height. Separate faces follow the partition, without fragment depth.',
      ),
    ]
  if (w.susa)
    return [
      w.id === 656
        ? file + 'Galet_sculpture%2C_SB_6_%282022_312%29.jpg'
        : file + 'Near_Eastern_Antiquities_in_the_Louvre_-_Room_231_%28315%29.jpg',
      t(
        '2022 年正面与 2023 年馆照，按三扇窗、双狮和坐像比例拟合。位置约 ±0.8 米，高度约 ±0.12 米。' +
          (w.id === 656 ? 'SB 6 的独台按近照墙面、旧照左右顺序与 SB 172 对称推算，位置约 ±2 米。' : '') +
          (w.id === 654 || w.id === 655 ? '同档多组尺寸，按单狮轮廓区分裸像与底板。' : ''),
        '2022 front and 2023 Louvre views fitted by three bays and the statues. Plan ±0.8 m, height ±0.12 m.' +
          (w.id === 656 ? ' SB 6 inferred from older order and the opposite SB 172, ±2 m.' : ''),
      ),
    ]
  if (z.n === '701' && w.wall) {
    const photo =
      w.nx > 0.9
        ? 'Salon_Denon_%286284452707%29.jpg'
        : w.nx < -0.9 && w.id !== 562
          ? 'P1080776_Louvre_salle_rwk.JPG'
          : w.nz > 0.9
            ? 'Salon_Denon_%286235582484%29.jpg'
            : w.id === 552
              ? 'Louvres_most_astounding_room_%286235584118%29.jpg'
              : ''
    return [
      photo ? file + photo : z.img,
      w.denonVault
        ? t(
            '依厅照和图像辨认四向拱顶。档案尺寸 0.66 × 0.82 米与建筑不合，按开间拟合。中心高度约 ±2 米。',
            'Four coves identified by photographs. The recorded 0.66 × 0.82 m does not fit the architecture. Scaled by span, height ±2 m.',
          )
        : t(
            '馆照与 2011–2012 年照片按上下排、门洞和画幅配准。横向约 ±0.9 米，垂直约 ±0.7 米。下层曾换展。',
            'Museum and 2011–2012 views matched by register, doors and frame sizes. Allow ±0.9 m horizontally and ±0.7 m vertically. Lower hang has changed.',
          ),
    ]
  }
  if (['832', '833', '834'].includes(z.n) && w.wall)
    return [
      z.img,
      w.reverse
        ? t(
            '馆照中为背面。按胡桃木板实宽和相邻开口估计独立展柜，平面约 ±1.2 米，高度约 ±0.15 米。',
            'The photograph shows the reverse. Case inferred from panel widths and nearby opening. Allow ±1.2 m in plan and ±0.15 m vertically.',
          )
        : t(
            '按馆照中隔墙与通道方向、框宽拟合。横向约 ±0.5 米，垂直约 ±0.25 米。',
            'Fitted to the partition, passage and frame in the museum view. Allow ±0.5 m horizontally and ±0.25 m vertically.',
          ),
    ]
  if (z.n === '914' && w.wall)
    return [
      z.img,
      t(
        '2019 年馆照与画幅、框宽交叉比对。按西侧短墙定向，横向容差约 ±1.5 米，高度约 ±0.4 米。' +
          (w.id === 541 ? '左缘仅露小段，按同室系列排除推定，待补反向照。' : ''),
        '2019 room photograph, image details and frame widths. Orientation from the western partition. Allow ±1.5 m along the walls and ±0.4 m vertically.' +
          (w.id === 541 ? ' Identification by elimination at the left edge needs a reverse view.' : ''),
      ),
    ]
  if (w.gate)
    return [
      file + 'Louvre%2C_Galerie_d%27_Apollon_8541040745_Jpg_%28165453737%29.jpg',
      t(
        'SN 358 馆照与 2013 年北门实景核对。门框 2.54 × 4.82 米，沿墙及进深约 ±0.3 米。按单扇 0.97 × 3.11 米向厅内打开 90°，开启方向与角度待核。定位点在上楣。',
        'SN 358 matched to the 2013 north entrance. Frame 2.54 × 4.82 m, allow ±0.3 m along and across the wall. Each 0.97 × 3.11 m leaf is shown open 90° into the gallery. Swing direction and angle unconfirmed. Target on transom.',
      ),
    ]
  if (w.apollo) {
    const scheme = file + 'Galerie_apollon_sch%C3%A9ma_des_peintures_du_plafond.JPG'
    if (w.ceiling)
      return [
        scheme,
        t(
          '按拱顶图与实景校准题材方位。沿轴约 ±1.5 米，垂直约 ±0.8 米。' +
            (w.id === 606 ? '《黎明》档案为 0.66 × 0.82 米，拱顶隔框依《夜》对称推算。' : ''),
          'Vault scheme and gallery photographs. Allow ±1.5 m along the axis and ±0.8 m vertically.' +
            (w.id === 606
              ? ' Dawn is recorded as 0.66 × 0.82 m. Its compartment follows Night by symmetry.'
              : ''),
        ),
      ]
    return [
      z.img,
      t(
        '2014 年拍摄序列与 2026 年馆照交叉排序。可能相差一开间（约 5 米），同一开间内约 ±0.65 米，高度约 ±0.4 米。',
        '2014 photo sequence aligned with the 2026 museum view. Order may differ by one bay (about 5 m). Allow ±0.65 m within a bay and ±0.4 m vertically.',
      ),
    ]
  }
  if (w.id === 316) return [masterpieces, t('710 厅为历史路线关联。', 'Historical trail stop in 710.')]
  if (!w.wall) return null
  if ([104, 105, 127].includes(w.id))
    return [
      vinci,
      t(
        '2014 年同墙次序。档案注明第二开间，南墙位置由路线与照片推算，沿墙约 ±12 米，高约 ±0.5 米。',
        '2014 wall order. Second bay on file. South wall inferred from the itinerary. Allow ±12 m along the wall and ±0.5 m vertically.',
      ),
    ]
  const metres = (a, b) =>
    t(
      '沿墙约 ±' + a + ' 米，高度约 ±' + b + ' 米',
      'Allow ±' + a + ' m along the wall and ±' + b + ' m in height',
    )
  if (w.ceiling)
    return [
      file + 'The_triumph_of_french_painting_The_apotheosis_of_Poussin%2C_Le_Sueur_and_Le_Brune_-_Louvre.jpg',
      t(
        '按 2026 年档案及厅照定位于厅顶中央，画幅为 8.05 × 3.48 米。中心平面位置约 ±0.6 米，距地高度预留 ±1.6 米。',
        'Centred overhead from the 2026 record and room views. Canvas 8.05 × 3.48 m. Allow ±0.6 m horizontally and ±1.6 m vertically.',
      ),
    ]
  if ([532, 533].includes(w.id))
    return [
      file + 'Salle_Duch%C3%A2tel_1.jpg',
      t(
        '依 2021 年照片，面向 708 厅时，《三王来朝》在门左，《耶稣诞生》在门右。',
        'In the 2021 photograph, facing Room 708, the Adoration is on the left of the door and the Nativity on the right. ',
      ) + metres(0.55, 0.35),
    ]
  if (z.n === '707')
    return [
      z.img,
      t(
        '2009 年厅照可见通向 706 厅的门洞、门左小壁画及东墙拱顶壁画。按实物高度和门洞定向。',
        'The 2009 view shows the door to 706, a small fresco to the left and the arched fresco on the east wall. Aligned by doorway and recorded dimensions. ',
      ) + metres(w.id === 530 ? 1.6 : 0.45, 0.35),
    ]
  if (['824', '825', '912', '917', '940'].includes(z.n)) {
    const year = z.n === '824' ? '2009' : '2019'
    return [
      z.img,
      year +
        t(
          ' 年厅照可辨相邻关系。墙面朝向依门洞与平面图推断，可能镜转。',
          ' room view supports the grouping. Wall orientation inferred from openings and plan, possibly reversed. ',
        ) +
        metres(2, 0.5),
    ]
  }
  if (z.n === '700' && w.id !== 100 && w.id !== 101) {
    const north = w.nz > 0
    const url = north ? file + 'Salle_Mollien_%28salle_700%29_-_Palais_du_Louvre_-_2024.jpg' : references[101]
    return [
      url,
      t(
        north ? '按 2024 年双门方向照片推断北墙次序。' : '按历史全景推断南墙次序。',
        'Order from the ' +
          (north ? '2024 view towards the double doors. ' : 'historical panorama of the south side. '),
      ) + metres(5, 0.7),
    ]
  }
  if (z.n === '702' && w.id >= 500) {
    const url =
      w.id === 518 ? file + 'Salle_Daru_%2829663932033%29.jpg' : w.id === 517 ? references[102] : z.img
    return [
      url,
      t('按两端门洞校准，跨年份挂位。', 'Historical hanging aligned to the end doors. ') + metres(5, 0.7),
    ]
  }
  if (w.id >= 400 && w.id < 500)
    return [
      site + 'the-palace-of-sargon-ii',
      t(
        '据庭院全景与局部照片比对，墙面和基座为估算。沿墙约 ±4 米。',
        'Estimated from the courtyard and detail views. Allow ±4 m along the display.',
      ),
    ]
  if (w.id === 300 || w.id === 301 || w.id === 302)
    return [
      masterpieces,
      t(
        '据馆方路线和厅照推算，中轴组与南窗一侧。纵向约 ±8 米。',
        'From the trail and room view. Central group and south window. Allow ±8 m along the gallery.',
      ),
    ]
  if (w.id === 305)
    return [
      richelieu,
      t(
        '庭院中层中央，层差简化。约 ±6 米。',
        'Centre of the middle terrace. Simplified elevation. Allow ±6 m.',
      ),
    ]
  if (w.id === 304)
    return [
      richelieu,
      t('依据厅照定位于靠窗展柜，约 ±2 米。', 'Case by the window in the gallery view. Allow ±2 m.'),
    ]
  if (w.radius)
    return [
      references[w.id] || z.img,
      t('照片轮廓代模，基座位置约 ±2–4 米', 'Photo profile. Allow ±2–4 m for plinth position'),
    ]
  if (z === states && w.id === 73)
    return [
      statesPhotos.find(([name]) => name === 'states-rabbit')[3],
      t('2022 年 5 月，提香原作上方。', 'May 2022, above Titian’s original. ') + metres(1, 0.5),
    ]
  if (z === states)
    return [
      w.id < 2
        ? site + 'from-the-mona-lisa-to-the-wedding-feast-at-cana'
        : statesPhotos.slice(1).find(([, , , , pins]) => pins.some(([id]) => id === w.id))?.[3] || z.img,
      (w.id > 1 ? t('2021 年 12 月陈列。', 'December 2021 display. ') : '') + metres(1, w.y > 3 ? 0.8 : 0.5),
    ]
  if (z.n === '801')
    return [
      file +
        (w.id <= 208 || w.id >= 221
          ? 'Flanders_exposition_at_the_Richelieu_wing_of_the_Louvre.jpg'
          : 'Richelieu_wing_-_Louvre.jpg'),
      metres(1.5, 0.6),
    ]
  return [references[w.id], metres(5, 0.7)]
}

// Display history is distinct from the 3D bay estimated from photographs.
export function placement(w, t) {
  if (w.amun)
    return w.id === 2737
      ? t('东墙', 'East wall')
      : w.number === 0
        ? t('柜外陈列', 'Outside cases')
        : t(w.number + ' 号柜', 'Case ' + w.number)

  if (w.salt)
    return w.number === 0 ? t('柜外陈列', 'Outside cases') : t(w.number + ' 号柜', 'Case ' + w.number)

  if (w.amarna)
    return w.number === 0 ? t('柜外陈列', 'Outside cases') : t(w.number + ' 号柜', 'Case ' + w.number)

  if (w.earlyNew)
    return w.number === 0 ? t('柜外陈列', 'Outside cases') : t(w.number + ' 号柜', 'Case ' + w.number)

  if (w.middle)
    return w.number === 0
      ? t('柜外陈列', 'Outside cases')
      : w.number === 2
        ? w.base > 1.3
          ? t('2 号柜上层', 'Case 2, upper shelf')
          : t('2 号柜下层', 'Case 2, lower shelf')
        : t(w.number + ' 号柜', 'Case ' + w.number)

  if (w.kingdom)
    return w.number === 8
      ? t(
          '8 号柜，从公主供品碑一端数第 ' + (w.id - 2686) + ' 组',
          'Case 8, group ' + (w.id - 2686) + ' from the end near the stele',
        )
      : t(w.number + ' 号独柜', 'Case ' + w.number)

  if (w.thinite)
    return w.id === 2684
      ? t('东侧隔墙前，面向西窗', 'In front of the east partition facing the west window')
      : t('南门西侧，5 号柜', 'Case 5, west of the south doorway')

  if (w.naqada) {
    const i = w.id - 2672
    return t(
      [
        '1 号独柜中央',
        '2 号柜左侧',
        '2 号柜中央',
        '2 号柜右侧',
        '3 号柜上排第三件',
        '3 号柜上排第四件',
        '3 号柜上排第五件',
        '3 号柜下排左侧第一件',
        '3 号柜下排左侧第二件',
        '3 号柜下排左侧第三件',
        '3 号柜白台最高人像',
        '6 号嵌柜下层靠右',
      ][i],
      [
        'Centre of case 1',
        'Left of case 2',
        'Middle of case 2',
        'Right of case 2',
        'Case 3, top row, third',
        'Case 3, top row, fourth',
        'Case 3, top row, fifth',
        'Case 3, lower row, first',
        'Case 3, lower row, second',
        'Case 3, lower row, third',
        'Case 3, tallest figure on the white step',
        'Case 6, lower shelf, right',
      ][i],
    )
  }

  if (w.marie632) {
    const i = w.id - 2661
    return t(
      [
        '地毯左半部',
        '地毯上方',
        '写字台下',
        '后墙镜下方',
        '半月桌中央',
        '左侧壁炉中央',
        '壁炉镜右侧',
        '边柜镜左侧',
        '右墙镜下方',
        '边柜右侧',
        '地毯前方',
      ][i],
      [
        'Left half of the rug',
        'Above the rug',
        'Under the rolltop desk',
        'Under the rear mirror',
        'Centre of the console',
        'Centre of the mantel',
        'Right of the mantel mirror',
        'Left of the commode mirror',
        'Below right mirror',
        'Right of the commode',
        'Front of the rug',
      ][i],
    )
  }

  if (w.louisXVI) {
    const i = w.id - 2645
    return t(
      [
        '地毯中央',
        '左侧挂毯下',
        '卷盖柜上方',
        '卷盖柜中央',
        '写字桌上方',
        '壁炉上方',
        '炉口前',
        '壁炉中央',
        '座钟右方',
        '座钟左方',
        '翻板柜顶',
        '左侧凹间',
        '右侧挂毯下',
        '边柜上方',
        '边柜中央',
        '写字桌下',
      ][i],
      [
        'Centre of the carpet',
        'Beneath left tapestry',
        'Above rolltop desk',
        'Top of rolltop desk',
        'Above writing desk',
        'Above mantel',
        'Before the hearth',
        'Centre of mantel',
        'Right of clock',
        'Left of clock',
        'Above fall-front cabinet',
        'Left recess',
        'Beneath right tapestry',
        'Above commode',
        'Centre of commode',
        'Under writing desk',
      ][i],
    )
  }

  if (w.turkish) {
    const i = w.id - 2636
    return t(
      [
        '后墙镜前',
        '台桌中央',
        '台桌前方',
        '左墙',
        '壁炉中央',
        '炉口前',
        '天顶中部',
        '左门圆章',
        '壁炉右侧门板下方',
      ][i],
      [
        'Before the rear mirror',
        'Centre of the console',
        'In front of the console',
        'Left wall',
        'Centre of mantel',
        'Before the hearth',
        'Canopy centre',
        'Left-hand door',
        'Lower panel by the fireplace',
      ][i],
    )
  }

  if (w.grog) {
    const i = w.id - 2624
    return t(
      [
        '正墙挂毯',
        '左壁挂毯',
        '右壁挂毯',
        '桌上方',
        '挂毯下',
        '柜面中央',
        '座钟左侧',
        '座钟右侧',
        '左角柜上',
        '右角柜上',
        '前方中央',
        '桌面右侧',
      ][i],
      [
        'Back wall',
        'Left wall',
        'Right wall',
        'Above the desk',
        'Below the tapestry',
        'Middle of the commode',
        'Left of the clock',
        'Right of the clock',
        'Left corner cupboard',
        'Right corner cupboard',
        'Front centre',
        'Right side of the desk',
      ][i],
    )
  }

  if (w.boudoir) {
    const i = w.id - 2603
    return t(
      w.showcase +
        ' 号柜 · ' +
        [
          '亭架',
          '小亭内',
          '上层',
          '中层中央',
          '底层左',
          '底层中央',
          '壶下',
          '底层右',
          '上层左',
          '上层右',
          '底层左',
          '底层右',
          '后方画框',
          '左后方',
          '桌面中央',
          '右侧',
          '前景',
          '正面',
          '柜底',
          '柜底',
          '柜底',
        ][i],
      'Case ' +
        w.showcase +
        ' · ' +
        [
          'upper shelf',
          'inside pavilion',
          'top shelf',
          'middle',
          'lower left',
          'bottom centre',
          'beneath ewer',
          'lower right',
          'upper left',
          'upper right',
          'lower left',
          'lower right',
          'rear wall',
          'back left',
          'table centre',
          'right',
          'front',
          'front',
          'base',
          'base',
          'base',
        ][i],
    )
  }

  if (w.antoinette) {
    const id = w.id
    if (id <= 2587)
      return t('8C 柜挂盘，左起第 ' + (id - 2580) + ' 只', '8C · hanging plate ' + (id - 2580) + ' from left')
    if (id <= 2591)
      return t(
        '8C 柜上搁板，左起第 ' + (id - 2587) + ' 件',
        '8C · upper shelf, item ' + (id - 2587) + ' from left',
      )
    return t(
      [
        '8C 柜下搁板左',
        '8C 柜下搁板中',
        '8B 柜上',
        '8B 柜中',
        '8B 柜底部',
        '8B 柜汤锅下',
        '8C 柜底左',
        '8C 柜底后排',
        '8C 柜底后排',
        '8C 柜底前排',
        '8C 柜箱盖内',
      ][id - 2592],
      [
        '8C lower shelf left',
        '8C lower shelf centre',
        '8B top',
        '8B middle',
        '8B base',
        '8B under pot',
        '8C base left',
        '8C back row',
        '8C back row',
        '8C front row',
        '8C inside case lid',
      ][id - 2592],
    )
  }

  if (w.weill)
    return t(
      [
        '中央画框',
        '双童像下',
        '柜面正中',
        '左台座',
        '右台座',
        '左侧墙',
        '右侧墙',
        '右门前写字台',
        '右门旁圆桌',
      ][w.id - 2572],
      [
        'Central frame',
        'Below the portrait',
        'Centre of the marble top',
        'Left pedestal',
        'Right pedestal',
        'Left return',
        'Right return',
        'Desk by the right doors',
        'Round table by the right doors',
      ][w.id - 2572],
    )

  if (w.guerrand)
    return t(
      ['正面双扇门及护壁', '悬挂于门前', '门前偏左', '镜前柜面', '右侧镜下', '竖琴后方'][w.id - 2566],
      [
        'Double doors and panelling',
        'Overhead, before the doors',
        'Left of centre',
        'On the commode',
        'Under the right mirror',
        'Behind the harp',
      ][w.id - 2566],
    )

  if (w.auguste) return t('餐桌长边 · 挂毯', 'Tapestry beside the dining table')

  if (w.schlichting)
    return w.showcase === '8'
      ? t('8 号柜 · 塞夫尔瓷器', 'Case 8 · Sèvres porcelain')
      : t('4 号柜 · 家具与钟表', 'Case 4 · Furniture and clocks')

  if (w.chevreuse)
    return w.id <= 2548
      ? t('床龛与两侧', 'Alcove and sides')
      : w.id <= 2550
        ? t('卷盖写字台', 'Roll-top desk')
        : w.id === 2551
          ? t('中央吊灯', 'Central chandelier')
          : w.id <= 2553
            ? t('拱镜下的抽屉柜', 'Commode under mirror')
            : t('壁炉', 'Chimneypiece')

  if (w.luynes)
    return w.id === 2516
      ? t('西壁左侧小框', 'West wall, left case')
      : t('西壁右侧肖像', 'West wall, portrait on right')
  if (w.riahiTea) return t('西侧 1A 柜', 'West case 1A')

  if (w.porcelain) return t('北侧 1B 柜', 'North case 1B')

  if (w.breteuil)
    return w.ceiling
      ? t('中央穹顶', 'Central dome')
      : w.s > 0
        ? w.t > 0
          ? t('东门南侧', 'South of east doorway')
          : t('东门北侧', 'North of east doorway')
        : w.t > 0
          ? t('西门南侧', 'South of west doorway')
          : t('西门北侧', 'North of west doorway')

  if (w.rothschild)
    return {
      first: t('南门东侧一号柜', 'Case 1, east of the south doorway'),
      second: t('南门西侧二号柜', 'Case 2, west of the south doorway'),
      carlin: t('东侧卡兰室', 'Carlin room, east'),
      leleu: t('西侧勒勒室', 'Leleu room, west'),
    }[w.wall]

  if (w.piranesi)
    return {
      east: t('东墙一侧', 'East wall'),
      west: t('西墙一侧', 'West wall'),
      north: t('北墙一侧', 'North wall'),
      south: t('南墙一侧', 'South wall'),
      middle: t('厅内独立展位', 'Freestanding display'),
    }[w.wall]

  if (w.abondant)
    return {
      east: t('壁炉一侧', 'Fireplace'),
      west: t('双镜一侧', 'Paired mirrors'),
      north: t('三扇窗一侧', 'Three windows'),
      central: t('客厅中央', 'Centre of salon'),
      overhead: t('中央吊灯', 'Chandelier'),
    }[w.wall]

  if (w.louis614) return t('展柜之间的端墙', 'End wall between the cases')

  if (w.cabinet613)
    return w.wall === 'left'
      ? t('西墙', 'West wall')
      : w.wall === 'right'
        ? t('壁炉一侧', 'Fireplace side')
        : w.wall === 'overhead'
          ? t('天顶', 'Ceiling')
          : w.wall === 'central'
            ? t('中间桌椅', 'Central furniture')
            : t('北墙', 'North wall')

  if (w.green612)
    return w.wall === 'left'
      ? t('左墙', 'Left wall')
      : w.wall === 'right'
        ? t('右侧壁炉区', 'Fireplace side')
        : w.wall === 'overhead'
          ? t('上方', 'Overhead')
          : w.wall === 'seating'
            ? t('桌椅区', 'Seating group')
            : t('主墙', 'Main wall')

  if (w.oeben)
    return w.wall === 'left'
      ? t('左侧', 'Left')
      : w.wall === 'right'
        ? t('右侧', 'Right')
        : w.wall === 'front'
          ? t('前排', 'Front')
          : t('中央展柜', 'Central case')

  if (w.queen610)
    return w.wall === 'left'
      ? t('左侧柜', 'Left return')
      : w.wall === 'middle'
        ? t('正面柜', 'Central bay')
        : t('右侧柜', 'Right return')
  if (w.landau)
    return w.caseNumber
      ? t('展柜 ', 'Case ') + w.caseNumber
      : w.id === 2213
        ? t('钟柜', 'Clock case')
        : w.id === 2216
          ? t('书斋护墙板', 'Library panelling')
          : t('镜前桌', 'Pier table')
  if (w.histoire)
    return w.ceiling
      ? t('天顶', 'Ceiling')
      : w.id === 2202
        ? t('独立玻璃展柜', 'Freestanding glass case')
        : w.id > 2202
          ? t('枫丹白露接见挂毯一侧', 'Audience wall')
          : t('盾徽挂毯一侧', 'Arms wall')

  if (w.louis)
    return w.ceiling
      ? t('天顶', 'Ceiling')
      : w.id > 2188
        ? t('帕尔纳索斯山一侧', 'Parnassus wall')
        : w.id > 2184
          ? t('窗间与窗前', 'Window bays')
          : t('路易十四肖像一侧', 'Portrait wall')

  if (w.bavaria)
    return w.ceiling
      ? t('天顶', 'Ceiling')
      : w.pavement
        ? t('地毯', 'Carpet')
        : w.wall === 'desk'
          ? t('地毯上的书桌', 'Desks on the carpet')
          : w.wall === 'hanging'
            ? t('花神组毯', 'The Triumph of Flora')
            : t('挂毯前的陈设', 'Furniture by the tapestries')

  if (w.cressent)
    return w.ceiling
      ? t('天顶', 'Ceiling')
      : w.pavement
        ? t('地毯', 'Carpet')
        : w.wall === 'blue'
          ? t('蓝墙家具', 'Blue bay')
          : t('红墙挂毯前', 'Tapestry bay')

  if (w.niarchos)
    return w.wall === 'case'
      ? t('红色展柜 · 24', 'Red case · 24')
      : w.wall === 'niche'
        ? t('四季壁龛', 'Niches of the Four Seasons')
        : w.wall === 'ceiling'
          ? t('天顶', 'Ceiling')
          : t('花卉画一侧', 'Flower painting')

  if (w.chagoury)
    return w.wall === 'east'
      ? t('带钟写字桌一侧', 'Desk with clock')
      : w.wall === 'north'
        ? t('三面镜木饰一侧', 'Three mirrored bays')
        : w.wall === 'centre'
          ? t('写字桌周围', 'Around the writing table')
          : t('壁炉一侧', 'Fireplace')

  if (w.dange)
    return w.wall === 'commode'
      ? t('漆柜一角', 'Commode corner')
      : w.wall === 'desk'
        ? t('斜面书桌一侧', 'Writing desk wall')
        : w.wall === 'centre'
          ? t('房间中央', 'Centre of the room')
          : w.wall === 'door'
            ? t('门框与门楣', 'Overdoor')
            : t('壁炉一角', 'Chimneypiece corner')

  if (w.camondo)
    return w.wall === 'console'
      ? t('挂钟与边桌一侧', 'Wall clock and console')
      : w.wall === 'centre'
        ? t('雕花长桌中轴', 'Central table axis')
        : t('壁炉与镜饰一侧', 'Chimneypiece wall')

  if (w.pavillon)
    return w.grille
      ? t('礼拜堂东门', 'East entrance to the chapel')
      : t('北门柱组入口', 'Column group at the north door')

  if (w.seances) return w.ramCase ? t('展柜 ', 'Case ') + w.ramCase : t('天顶', 'Ceiling')

  if (w.henri)
    return w.ramCase
      ? t('展柜 ', 'Case ') + w.ramCase
      : [
          t('天顶中央', 'Ceiling centre'),
          t('天顶西侧椭圆', 'Western oval'),
          t('天顶东侧椭圆', 'Eastern oval'),
        ][w.id - 2029]

  if (w.etruria)
    return w.ramCase
      ? t('展柜 ', 'Case ') + w.ramCase
      : [
          t('西墙', 'West wall'),
          t('东墙', 'East wall'),
          t('北墙上排', 'North wall, upper row'),
          t('北墙下排', 'North wall, lower row'),
        ][w.id - 2017]

  if (w.clarac)
    return w.id === 2014
      ? t('克拉拉克厅天顶画', 'Salle Clarac ceiling')
      : w.id === 2015
        ? t('四面红色弧顶', 'Four red coves')
        : t('檐口下荷马史诗八景', 'Eight Homeric scenes beneath the cornice')

  if (w.heim)
    return w.ceiling
      ? t('海姆天顶画', 'Heim ceiling')
      : w.ramCase
        ? t('中央展柜 ', 'Central case ') + w.ramCase + t(' · 自下第 ', ' · Level from base ') + (w.row + 1)
        : t('檐口下的古代生活十一景', 'Eleven scenes of ancient life below the cornice')

  if (w.meynier)
    return w.ceiling
      ? t('梅尼耶天顶画', 'Meynier ceiling')
      : w.ramCase
        ? t('中央展柜 ', 'Central case ') + w.ramCase + t(' · 自下第 ', ' · Level from base ') + (w.row + 1)
        : t('檐口下的古代生活八景', 'Eight scenes of ancient life below the cornice')

  if (w.myrina)
    return w.ceiling
      ? t('西布莉天顶画', 'Cybele ceiling')
      : w.ramCase
        ? t('中央展柜 ', 'Central case ') +
          w.ramCase +
          t(' · 自下第 ', ' · Level from base ') +
          (w.row + 1) +
          t(' 层', '')
        : t('檐口下的八幅灰调画', 'Eight grisailles below cornice')

  if (w.columns)
    return w.ceiling ? t('列柱厅天顶', 'Ceiling') : t('独立展柜', 'Freestanding display') + ' VI' + w.ramCase

  if (w.picot)
    return !w.ramCase
      ? w.ceiling
        ? t('展厅天顶', 'Ceiling')
        : t('四面檐口', 'Cornice')
      : w.id === 1970
        ? t('西墙南侧高柜', 'South case on west wall')
        : w.id >= 1971
          ? t('西长柜', 'Western table')
          : w.ramCase === 2
            ? t('北侧窄柜', 'North case')
            : t('东长柜', 'Eastern table')

  if (w.joseph)
    return w.ramCase
      ? t(w.ramCase + ' 号柜', 'Case ' + w.ramCase)
      : w.ceiling
        ? t('展厅天顶', 'Ceiling')
        : t('檐口下方', 'Under the cornice')

  if (w.vernet)
    return w.ramCase
      ? t(w.ramCase + ' 号柜', 'Case ' + w.ramCase)
      : w.ceiling
        ? t('展厅天顶', 'Ceiling')
        : t('檐口下方', 'Under the cornice')

  if (w.ramesside)
    return w.ramCase
      ? t(w.ramCase + ' 号柜', 'Case ' + w.ramCase)
      : t(
          ...{
            1885: ['东侧独立台座', 'Eastern plinth'],
            1886: ['展厅天顶', 'Ceiling'],
            1887: ['檐口下方', 'Under the cornice'],
          }[w.id],
        )

  if (w.midi)
    return t(
      ...{
        1882: ['中央桥面 · 朝北', 'Central bridge · facing north'],
        1883: ['西侧门边红色柱座', 'Red plinth beside the west doorway'],
        1884: ['中央桥面上方', 'Above the central bridge'],
      }[w.id],
    )
  if (w.northCourt)
    return t(
      ...{
        1878: ['北侧门前展台', 'Plinth by the north door'],
        1879: ['南侧弧形壁龛', 'Curved southern niche'],
        1880: ['通往南楼梯的门柱', 'Doorway to the south stair'],
        1881: ['楼梯中间平台', 'Intermediate landing'],
      }[w.id],
    )
  if (w.chapel)
    return t(
      ...{
        1874: ['天花板 · 黄道图', 'Ceiling · Zodiac'],
        1875: ['2 号柜 · 壁龛', 'Case 2 · Recess'],
        1876: ['先王室 · 三面石壁', 'Chamber of the Ancestors · Three walls'],
        1877: ['玻璃展台 · 祭庙木模', 'Glass case · Temple model'],
      }[w.id],
    )
  if (w.atelier)
    return t(
      '7 号柜 · ' + { 92459424: '圆雕', 92459431: '石器', 92459456: '建筑雕刻' }[w.plate],
      'Case 7 · ' +
        {
          92459424: 'Sculpture',
          92459431: 'Vessels',
          92459456: 'Architecture',
        }[w.plate],
    )
  if (w.wood)
    return t(
      '9 号柜 · ' + ['左幅', '中幅', '右幅'][w.bay],
      'Case 9 · ' + ['Left panel', 'Middle panel', 'Right panel'][w.bay],
    )
  if (w.craft)
    return (
      t(w.number + ' 号柜 · ', 'Case ' + w.number + ' · ') +
      (w.bay < 12
        ? w.bay < 8
          ? t('背板上部', 'Upper panel')
          : t('下部', 'Lower section')
        : w.bay < 24
          ? t('顶层左起第 ' + (w.bay - 11) + ' 件', 'Top shelf, ' + (w.bay - 11) + ' from left')
          : w.bay === 29
            ? t('底座', 'Base')
            : t('第二层', 'Second shelf'))
    )

  if (w.scribe)
    return (
      t(w.number + ' 号柜 · ', 'Case ' + w.number + ' · ') +
      t(
        [
          '独立坐像',
          '近端横置浮雕',
          '屈膝石像',
          '红色高座',
          '近侧小杯',
          '细柄磨光器',
          '研磨块',
          '倾斜立架',
          '彩绘圆筒',
          '近窗石碑',
          '右后红台',
          '高座月轮像',
          '尖盖盒',
          '铜立像',
        ][w.bay],
        [
          'Single seated figure',
          'Relief at near end',
          'Statue with raised knee',
          'Red riser',
          'Cup near front',
          'Smoother',
          'Grinder',
          'Inclined mount',
          'Painted cylinder',
          'Stele by window',
          'Right rear stand',
          'Disc on tall stand',
          'Pointed lid',
          'Standing bronze',
        ][w.bay],
      )
    )

  if (w.field)
    return (
      (w.number ? t(w.number + ' 号柜 · ', 'Case ' + w.number + ' · ') : '') +
      t(
        ['中央独立柜', '左上', '右上', '左下', '右下', '两段长卷', '西侧间祭室'][w.bay],
        [
          'Central case',
          'Upper left',
          'Upper right',
          'Lower left',
          'Lower right',
          'Both sections',
          'Western chamber',
        ][w.bay],
      )
    )

  if (w.nile)
    return (
      t(w.number + ' 号柜 · ', 'Case ' + w.number + ' · ') +
      (w.boat
        ? t('从左数第 ' + (w.bay + 1) + ' 艘', 'Boat ' + (w.bay + 1) + ' from the left')
        : t(
            ['右下', '左上', '右侧', '右侧', '左上'][w.bay - 8],
            ['Lower right', 'Upper left', 'Right', 'Right', 'Upper left'][w.bay - 8],
          ))
    )

  if (w.crypt)
    return [
      t('地下拱顶中轴', 'Axis of the crypt'),
      t('面向狮身像左侧', 'Left facing the sphinx'),
      t('面向狮身像右侧', 'Right facing the sphinx'),
      t('通道之间的石碑', 'Stela between passages'),
    ][w.bay]

  if (w.melos)
    return [
      t('长轴中央 · 独立基座', 'Central pedestal'),
      t('端墙左壁龛', 'Left niche on end wall'),
      t('端墙右壁龛', 'Right niche on end wall'),
      t('侧展台头像', 'Head on side podium'),
      t('侧展台躯干', 'Torso on side podium'),
    ][w.bay]

  if (w.athena)
    return [
      t('第一展台中央', 'Centre of podium 1'),
      t('第一展台左前', 'Front left of podium 1'),
      t('第一展台左侧方柱', 'Pedestal on the left of podium 1'),
      t('第一展台右前', 'Front right of podium 1'),
      t('第一展台右后', 'Rear right of podium 1'),
      t('北墙独立展台', 'Independent plinth along the north wall'),
    ][w.bay]

  if (w.lagide)
    return [
      t('中央圆台', 'Central circular plinth'),
      t('门旁第 1 柜中层', 'Middle shelf in case 1'),
      t('门旁宽柜下层左侧', 'Wide case by the doorway, lower left'),
      t('第 3 柜上层左侧', 'Case 3, upper left'),
    ][w.bay]

  if (w.pergamon) {
    if (w.id === 1713) return t('中央圆形围栏内', 'Inside the central circular rail')
    if (w.id < 1717) return t('南墙东段', 'East end of south wall')
    return w.bay === 2
      ? t('南墙墓碑后排', 'South wall, back row')
      : t('南墙墓碑前排', 'South wall, front row')
  }

  if (w.aigai) {
    if (w.bay === 0) return t('北侧第 2 展台', 'North plinth 2')
    if (w.bay === 6) return t('南侧展台', 'South plinth')
    const high = [1698, 1699, 1708].includes(w.id)
    return (
      t('第 ' + w.bay + ' 柜', 'Case ' + w.bay) +
      (w.bay === 5 ? '' : high ? t('上层', ', upper shelf') : t('下层', ', lower shelf'))
    )
  }

  if (w.apulia)
    return w.shelf ? t('第 4 柜上层', 'Case 4, upper shelf') : t('第 4 柜下层', 'Case 4, lower shelf')
  if (w.attic) {
    if (w.s < 14)
      return (
        t('北墙还愿浮雕，自左第', 'North wall, relief from the left · ') +
        ([1676, 1674, 1673, 1669].indexOf(w.id) + 1)
      )
    return (
      (w.s < 17 ? t('北墙西高柜', 'Western upright case') : t('北墙东高柜', 'Eastern upright case')) +
      (w.y > 1.45 ? t(' · 上层', ' · upper shelf') : t(' · 下层', ' · lower shelf'))
    )
  }
  if (w.monument)
    return [
      t('中央展台', 'Central podium'),
      t('南墙展台', 'South wall podium'),
      t('东墙玻璃柜', 'East wall case'),
    ][w.bay]
  if (['346', '348'].includes(w.n) && !w.wall) return t('展位待核', 'Position unconfirmed')
  if (w.id === 1634) return t('南拱门以北，西侧低围栏内', 'West railing north of the southern arch')
  if (w.id === 1638) return t('西列北端，方座上', 'Square plinth at the north end of the west row')
  if (w.id === 1646) return t('西列，东侧双笛像对面', 'West row opposite the two flautists')
  if (w.id === 1650) return t('西列，加比的狄安娜以南', 'West row south of Diana of Gabii')
  if (w.id === 1651) return t('南端壁炉前，中轴围栏内', 'Railing on the axis in front of the fireplace')
  if (w.id === 1658) return t('乐师楼座的西侧', 'West of the musicians’ gallery')
  if (w.id === 1652) return t('东侧双展台北座，方柱旁', 'East pair, northern plinth with the square pillar')
  if (w.id === 1653) return t('东侧双展台南座，树干旁', 'East pair, southern plinth with the tree trunk')
  if (w.caryatid)
    return t(
      ...[
        ['大厅中轴，围栏内', 'Centre of the hall, within the railing'],
        ['西侧柱列前', 'In front of the western colonnade'],
        ['楼座前东侧，圆座上', 'East of the axis, on the drum before the gallery'],
        ['楼座前西侧，圆座上', 'West of the axis, on the drum before the gallery'],
        ['楼座前西侧，西勒诺斯下方', 'West drum beneath Silenus'],
        ['楼座前东侧，调酒缸下方', 'East drum beneath the krater'],
      ][w.id - 1625],
    )
  if (w.lower)
    return t(
      lowerPositions[w.id],
      (lowerPhotos[w.zone.id] || lowerPhotos[w.n]).find((photo) =>
        photo[4].some(([id]) => w.id === id),
      )[1][1] +
        ' · ' +
        w.inv,
    )
  if (w.michel) {
    if (w.id >= 1444 && w.id <= 1447)
      return t(
        '窗前展板 · 左起第 ' + (w.id - 1443) + ' 件',
        'Window panels · ' + (w.id - 1443) + ' from left',
      )
    if (w.id >= 1448 && w.id <= 1450)
      return t('15 号柜 · 自上而下第 ' + (w.id - 1447) + ' 件', 'Case 15 · ' + (w.id - 1447) + ' from top')
    return t(
      ...({
        300: ['门楼中轴', 'Portal axis'],
        301: ['面向门楼左侧', 'Left facing the portal'],
        302: ['出口右窗', 'Window right of exit'],
        1432: ['莫利安楼梯前', 'At the Mollien staircase'],
        1440: ['14 号柜', 'Case 14'],
        1436: ['北侧长桌', 'North table'],
        1443: ['四件浮雕旁', 'Beside the four reliefs'],
      }[w.id] || (w.z < 230.75 ? ['北侧窗列', 'North windows'] : ['南侧窗列', 'South windows'])),
    )
  }
  if (w.manege) {
    if (w.pair) return t('中轴 · 成对立柱', 'Central axis · paired columns')
    if (w.id < 1427)
      return t('照片左排 · 第 ' + (w.id - 1422) + ' 座', 'Left row · pedestal ' + (w.id - 1422))
    return t(
      ...{
        1427: ['照片右排 · 第一座', 'Right row · first pedestal'],
        1428: ['中轴 · 前方矮台', 'Central axis · low plinth'],
        1429: ['中轴 · 两柱之间', 'Central axis · between the columns'],
      }[w.id],
    )
  }
  if (w.sculpture) {
    if (/^0/.test(w.mount))
      return (
        t(w.mount + ' 号柜', 'Case ' + w.mount) +
        (w.mount === '03' ? (w.y > 1.45 ? t(' · 上排', ' · upper row') : t(' · 下排', ' · lower row')) : '')
      )
    return t(
      ...{
        bronze: ['近窗大理石座', 'Marble pedestal by the window'],
        relief: ['尽端墙', 'End wall'],
        king: ['窗前圆柱座', 'Column by the window'],
        poet: ['窗前浅色胸像', 'Bust by the window'],
        samson: ['独立方座', 'Freestanding pedestal'],
        saint: ['01 号柜', 'Case 01'],
      }[w.mount],
    )
  }
  if (w.greek)
    return t(
      ...{
        west: [
          (w.id === 1378 ? 8 : w.id < 1383 ? 7 : 6) + ' 号柜',
          'Case ' + (w.id === 1378 ? 8 : w.id < 1383 ? 7 : 6),
        ],
        cup: ['2 号柜 · 陶器', 'Case 2 · pottery'],
        east: ['宙斯神庙浮雕墙', 'Temple of Zeus metope wall'],
        lapith: ['西墙 · 战神圆厅入口旁', 'West wall beside the Mars Rotunda'],
        weavers: ['东墙 · 饰带', 'East wall · frieze'],
        vault: ['筒拱中央', 'Centre of the barrel vault'],
        westLunette: ['西墙半圆画', 'West lunette'],
        eastLunette: ['东墙半圆画', 'East lunette'],
        head: ['中央展台 · 2019', 'Central podium · 2019'],
        pier: ['南窗间墙', 'South window pier'],
      }[w.mount],
    )
  if (w.mars) return t('战神圆厅天顶中央', 'Centre of the Mars Rotunda ceiling')
  if (w.glass) {
    if (w.glassCase)
      return t(
        '南墙 ' + w.glassCase + ' 号柜' + (w.y > 1 ? '上层' : '下层'),
        'South wall, case ' + w.glassCase + (w.y > 1 ? ', upper level' : ', lower level'),
      )
    if (w.glass === 'C') return t('天顶中央', 'Centre of ceiling')
    return (
      t(
        ...{
          N: ['北墙', 'North'],
          S: ['南墙', 'South'],
          E: ['东墙', 'East'],
          W: ['西墙', 'West'],
        }[w.glass],
      ) +
      (w.cove
        ? t(' · 穹顶弧面', ' cove')
        : w.glass === 'N' || w.glass === 'S'
          ? t(' · 窗间', ' window pier')
          : t(' · 门楣', ' overdoor'))
    )
  }

  if (w.sept)
    return t(
      ...{
        east: ['长墙', 'Long wall'],
        end: ['端墙', 'End wall'],
        cabinet: ['嵌入式展柜', 'Recessed display case'],
        temple: ['祭坛画隔墙', 'Altarpiece screen'],
        reverse: ['隔墙背面展柜', 'Case behind screen'],
        cross: ['十字架隔墙', 'Painted Cross screen'],
        portrait: ['肖像隔墙', 'Portrait screen'],
      }[w.sept],
    )

  if (w.east)
    return (
      (w.id >= 1142 ? t('第一开间', 'First bay') : t('第二开间', 'Second bay')) +
      (w.east === 'S' ? t('南墙', ' south wall') : t('北墙', ' north wall')) +
      (w.niche
        ? t(' · 壁龛', ' · Niche')
        : w.y > 3
          ? t(' · 上排', ' · Upper row')
          : w.y < 2
            ? t(' · 下排', ' · Lower row')
            : '')
    )

  if (['717', '718'].includes(w.n) && !w.wall) return t('仅知展厅，挂位待核', 'Room known, wall unconfirmed')
  if (w.italian) {
    const row = w.y > 3 ? t('，上排', ', upper row') : t('，下排', ', lower row')
    if (w.italian === 'left') return t('北侧墙', 'North wall') + row
    if (w.italian === 'right') return t('南侧墙', 'South wall') + row
    if (w.italian === 'east') return t('东墙，北楼梯对面', 'East wall, opposite the north stairway') + row
    if (w.italian === 'north') {
      const bay =
        w.station < rosaWindows[0][0]
          ? t('北墙，西窗左侧', 'North wall, left of west window')
          : w.station > rosaWindows[1][1]
            ? t('北墙，东窗右侧', 'North wall, right of east window')
            : t('北窗之间', 'Between north windows')
      return bay + row
    }
    if (w.italian === 'pier') return t('东端墙，两梯之间', 'East end, between the stairways')
    return t('西墙，两梯之间', 'West wall, between the stairways')
  }
  if ([1592, 1593].includes(w.id)) return t('待核墙位', 'Wall unconfirmed')
  if (w.n === '719')
    return !w.wall
      ? t('仅知展厅，缺墙位依据', 'Room known, wall unconfirmed')
      : w.goya === 'W'
        ? t('西端墙', 'West end wall')
        : t('北墙', 'North wall')
  if (w.west)
    return (
      (w.id < 1046 ? t('第五开间', 'Fifth bay') : t('第四开间', 'Fourth bay')) +
      (w.west === 'S' ? t('南墙', ' south wall') : t('北墙', ' north wall')) +
      (w.y > 3 ? t(' · 上排', ' · Upper row') : w.y < 2.1 ? t(' · 下排', ' · Lower row') : '')
    )

  if (w.grande)
    return w.slate
      ? t('中轴独立双面画，正面朝东', 'Two-sided central display, front facing east')
      : t(...(w.grande === 'S' ? ['南墙', 'South wall'] : ['北墙', 'North wall'])) +
          (w.id >= 1000 && w.id <= 1003
            ? ' · Tribune'
            : w.y > 2.7 && w.fh < 2
              ? t(' · 上排', ' · Upper row')
              : '')

  if (w.portraitBay) {
    if (w.bust)
      return w.id === 945
        ? t('东侧南窗', 'Southern window on the east side')
        : t('东侧北窗', 'Northern window on the east side')
    return (
      t(
        ...{
          W: ['西墙', 'West wall'],
          E: ['东墙', 'East wall'],
          S: ['南墙', 'South wall'],
          N: ['北墙', 'North wall'],
        }[w.portraitBay],
      ) +
      (w.y > 2.62 && w.fh < 1.4
        ? t(' · 上排', ' · Upper row')
        : w.y < 2.08 && w.fh < 1.26
          ? t(' · 下排', ' · Lower row')
          : '')
    )
  }

  if (w.redWall) {
    const loc = {
      N: ['北墙', 'North wall'],
      S: ['南墙', 'South wall'],
      W: ['西端墙', 'West end wall'],
      E: ['东端墙', 'East end wall'],
    }
    const tier = [823, 824, 804, 803, 814, 847, 865, 850, 837].includes(w.id)
      ? t(' · 上排', ' · Upper register')
      : [829, 817, 516, 808, 821, 832, 838, 835, 836, 125].includes(w.id)
        ? t(' · 下排', ' · Lower register')
        : ''
    return t(...loc[w.redWall]) + tier
  }

  if (w.carre) {
    const [x, z] = hangings[w.id]
    if (Math.abs(x) < 0.5)
      return x > 0 ? t('隔墙东面', 'East face of partition') : t('隔墙西面', 'West face of partition')
    if (x < -9) return t('西墙 · 大画廊门侧', 'West wall by the Grande Galerie')
    return x > 9 ? t('东墙 · 木门旁', 'East wall near the timber door') : z < 0 ? t('北墙', 'North wall') : ''
  }

  if (w.rotunda) {
    if (w.ceiling)
      return w.id === 345
        ? t('四边仿青铜饰带', 'Four painted bronze returns')
        : t('天顶画', 'Ceiling painting')
    if (w.zone.n === '704')
      return w.id >= 340 ? t('北侧窗间柱', 'North window shafts') : t('阿波罗长廊门侧', 'Apollo doorway')
    return [307, 343].includes(w.id) ? t('东墙壁画', 'East wall fresco') : t('端墙壁龛', 'End wall niche')
  }
  if (w.id === 761) return t('第二根立柱南侧', 'South of the second pier')
  if (w.babylon)
    return w.id === 116
      ? t('两柱之间的低展台', 'Low platform between the piers')
      : w.id === 763
        ? t('马里王宫壁画', 'Palace painting from Mari')
        : w.id === 765
          ? t('立柜中的马尔丁碑', 'Mardin fragment in the glass case')
          : t('两道门之间的浅色石碑', 'Pale stele between the doors')
  if (w.akkad)
    return w.id === 728
      ? t('东墙两门之间', 'Between the two east doorways')
      : w.id === 754
        ? t('展厅南端', 'South end')
        : w.id === 720 || w.id === 721
          ? t('中轴双头像', 'Central paired heads')
          : t('拉伽什雕像区', 'Lagash sculptures')

  if (w.court) {
    if ([402, 414].includes(w.id)) return t('宫门内侧', 'Inside the gateway')
    if ([444, 443, 442, 408].includes(w.id)) return t('北墙雪松运输图', 'North wall · transport of timber')
    if ([421, 430, 431].includes(w.id)) return t('南墙仪仗行列', 'South wall · royal procession')
    if ([417, 416, 403, 459, 460].includes(w.id))
      return t('西墙两道门之间及两侧', 'West wall · between and beside the doors')
    if (w.id === 450) return t('侧廊北端', 'North end of side gallery')
    if (w.x > 663 * 0.65) return t('祭坛旁头像', 'Heads beside the altar')
    return t('东墙宫廷浮雕', 'East wall · court reliefs')
  }
  if (w.assyria)
    return w.id === 692
      ? t('尼尼微石板间地面', 'Floor of the Nineveh bay')
      : w.id >= 680
        ? t(
            w.id <= 682
              ? '尼尼微上排'
              : w.id <= 687
                ? '尼尼微下排'
                : w.id === 691
                  ? '尼尼微右壁'
                  : '尼尼微左壁',
            w.id <= 682
              ? 'Nineveh upper row'
              : w.id <= 687
                ? 'Nineveh lower row'
                : w.id === 691
                  ? 'Nineveh right wall'
                  : 'Nineveh left wall',
          )
        : t(
            [
              '北侧守门牛',
              '南侧守门牛',
              '象牙柜东侧',
              '北壁盾兵',
              '北壁长袍男子',
              '北壁东端',
              '东窗前',
              '北侧廊口',
              '西壁北段',
              '西壁彩釉砖',
            ][w.id - 670],
            [
              'Northern bull',
              'Southern bull',
              'East of the ivories',
              'North wall, shields',
              'North wall, tunics',
              'East end of the north wall',
              'East window',
              'North bay',
              'Northwest wall',
              'West wall',
            ][w.id - 670],
          )
  if (w.stele)
    return t(
      '中央隔墙，历史面朝东，神话面朝西',
      'Central partition, historical face east and mythological face west',
    )
  if (w.susa)
    return t(
      ['东南窗间', '双狮之间', '石台后方', '西南窗间', '东侧守护狮', '西侧守护狮', '东侧独台', '西侧独台'][
        w.id - 650
      ],
      [
        'Southeast pier',
        'Between the two lions',
        'Behind the table',
        'Southwest pier',
        'Eastern lion',
        'Western lion',
        'East pedestal',
        'West pedestal',
      ][w.id - 650],
    )
  const r = catalogue[w.ark]
  if (!r.room)
    return w.id === 6
      ? t('档案记录为阿布扎比卢浮宫', 'Listed at Louvre Abu Dhabi')
      : t('档案标示未展出', 'Listed as off display')
  if (w.gate) return t('北入口双扇门', 'North entrance gates')
  if (w.apollo)
    return {
      west: t('西墙', 'West wall'),
      east: t('东墙', 'East wall'),
      north: t('北端', 'North end'),
      south: t('南端', 'South end'),
      vault: t('拱顶', 'Vault'),
    }[w.side]
  if (w.id === 558) return t('缺少同期墙面位置照片', 'Photographic evidence of the precise wall is missing')
  if (w.reverse) return t('独立展柜，背面朝东', 'Freestanding case, verso towards the east')
  if (w.zone?.n === '701')
    return (
      (w.nz > 0.9
        ? t('北', 'North ')
        : w.nz < -0.9
          ? t('南', 'South ')
          : w.nx > 0
            ? t('西', 'West ')
            : t('东', 'East ')) +
      (w.denonVault
        ? t('拱顶', 'cove')
        : w.y > 5
          ? t('墙上层', 'upper register')
          : t('墙下层', 'lower register'))
    )
  const no = r.location.match(/Vitrine (\d+)/)?.[1]
  if (no) return t('第 ' + no + ' 号展柜', 'Case ' + no)
  if (r.location.includes('2e travée')) return t('大画廊第二开间', 'Grande Galerie · second bay')
  if (r.location.includes('Vestibule')) return t('国家厅前厅', 'Vestibule of the Salle des États')
  if (r.location.includes('Partie médiane')) return t('庭院中层', 'Middle terrace')
  if (r.location.includes('Niveau supérieur est')) return t('上层东侧', 'Upper level, east')
  if (r.location.includes('Tribune')) return t('大画廊看台区', 'Grande Galerie · Tribune')
  if ((w.zone || states).n === '801')
    return t('历史陈列，馆方专题标示临时关闭', 'Historical display. Gallery listed as temporarily closed')
  return ''
}
