// Rebuild only the maintenance register for the dated Uruk and Proto-Elamite case.
// Kept out of the visitor bundle, including the estimates and change log.
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { panels } from '../src/shared/cabinets.js'
import latest from './caseLocations.json' with { type: 'json' }
const entries = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz'))).rows.filter(
  (r) => r.ref === 1296,
)
const lookup = new Map(entries.map((r) => [r.ark, r]))
const daily = panels.filter((c) => c.ref === 1296)
const newMatches = {
  177052: '4 号，器腹红色格纹，两只齐平的短颈。另见 IMG 8989',
  177033: '上层双口瓶右侧黑底座，圆腹，斜口，尖喙，朝向推定',
  174541: '坐姿，眼部有深孔，前爪屈起，紧邻袋形小罐',
  174493: '前排白色跪坐者，手举到嘴边，与后方坐猴的分隔见斜照',
  174539: '后排褐色坐姿，膝部抬高，正面被白色祈祷者遮住部分',
  177030: '10 号，三口瓶前方，粗糙的黄褐色圆腹和长吻',
  177090: '13 号，器背三口，吻部向左',
  177093: '11 号，断臂水平向外，三口瓶与陶鸟之间',
  177079: '14 号，陶鸟前面较大的白色低首鸟，勿与 SB 3023 混同',
  122960: '3 号，后排双肩伸展，位于合掌祈祷者背后',
  122968: '2 号，前排粉红色小狗，朝向右边，旁有黑色底片',
  122961: '1 号，扁圆环叠起，在竖起的鼠形小像前面',
  122963: '4 号，后方杯前，横伸的细铁丝托住鼠身',
  122973: '6 号，中层左侧单独的粗顶弯角铜饰针，紧邻 8 号瓶',
  122971: '7 号，紧靠层板前缘，平放在双口瓶前',
  122969: '8 号，一长一短两个残口，斜放靠近隔板竖缝',
  122967: '跪姿深色，白色小像左侧，侧面手臂伸出',
  122966: '跪姿浅色，深色小像右侧，手臂贴在身前',
  122962: '坐姿，膝部向左伸出，颈部有凹槽。与馆图另一侧比对',
  122975: '14 号，白色小鸟，垂首，立在坐熊后方的支架上',
  122972: '前排红褐色圆团形，短吻，位置和朝向推定',
  122976: '16 号，后排灰色石兽，肩胛起伏',
  122974: '15 号，白色伏兽颈端突出，深色石兽斜前方',
  122965: '右前角近狮形铜针，弧形凹槽',
  149661: '1 号，左端长针，坐狮，长尾下弯',
  178760: '3 号，较短，顶分双兽首，长角形铜针旁',
  178763: '4 号，顶部对称的两条长弧线',
  179514: '6 号，尖喙向上，野山羊针左侧偏后',
  182942: '9 号，针头为野山羊，腹部镂空，位于后排',
  178774: '5 号，横置于黑色金属架，鸟首在右端',
  178752: '10 号，七件排成一弧，同一 ARK，依原照平放于前缘',
  122992: '8 号，透明托台上的金色犬饰。2025 年底已记未展出',
  178773: '15 号，高而弯，针钩位于展签前',
  178745: '大盆右前方剪影，红褐鸟形，黑色独立支架',
  181820: '左边项链，三条较长的垂饰，包围坐熊和小瓶',
  122979: '左边项链内，白色低矮长椭圆体，背部圆口，位置推定',
  181990: '细支架上深色几何四足兽，靠背板',
  181849: '透明座上浅色男子头部，旁边有另一深色小像',
  181855: '透明座上微小深色躯干，按轮廓及明度推算',
  178738: '底层前方的黑色展翅鸟饰，细金属立杆',
  122981: '背板附近屈膝祈祷者，面部和衣裙轮廓，位置推定',
  122978: '新月垂饰项链左侧，白色，尖吻朝左，位置推定',
  177921: '44 号，右侧项链圈内，黑色底片上的小鸟',
  177081: '46 号，新月垂饰项链后方，断口和弯喙',
  178758: '47 号，右侧项链，十一处隔珠、九枚新月形坠',
  174799: '49 号，最右侧白色袋形瓶，上窄下宽',
  122983: '50 号，最右侧彩绘小长瓶，下部变窄，位于 49 与 51 之间',
  177051: '51 号，横置扁瓶，两只小口，位于彩绘锥瓶前方',
  182940: '2 号，坐狮旁，顶部略偏斜，双兽首左边',
  122993: '7 号，矮小银犬与卷尾金犬并列',
  182941: '12 号，羊首呈横条，深色短杆，靠近犬饰上方',
  182939: '14 号，右端，双翘轮廓，前排，次序推断',
  178771: '11 号，短针头部外伸，斜照被 14 号遮挡，次序推断',
  178762: '13 号，最右侧短绞丝针，位置由粗细和高度推断',
}
const supplement = {
  149661: '5692',
  178760: '5692',
  178763: '5692',
  179514: '5692',
  182942: '5692',
  178774: '5692',
  178752: '5692',
  122992: '5692',
  178773: '5692',
  182940: '5692',
  122993: '5692',
  182941: '5692',
  182939: '5692',
  178771: '5692',
  178762: '5692',
  177051: '2987',
  122983: '2987',
  174799: '2987',
  177052: '2988',
  177090: '3030',
  177030: '3030',
  177093: '3034',
  177079: '2861',
  176941: '2861',
  122968: '6901',
  122960: '6901',
  122964: '6901',
  122971: '6901',
  122961: '9243',
  122963: '9243',
  122970: '9243',
  177921: '4890',
  177081: '4890',
  178758: '4890',
  122973: '4005',
  122969: '4005',
  122975: '4005',
  122974: '4005',
  122976: '4005',
  122962: '4003',
}
const images = {
  2987: 'https://commons.wikimedia.org/wiki/File:Vases_-_%C3%A0_deux_goulots_-_SB_2987_(premier_plan)_-_Tronconique_%C3%A0_d%C3%A9cor_g%C3%A9om%C3%A9trique_(plan_interm%C3%A9diaire)_-_SB_6600_-_En_forme_de_sac_(arri%C3%A8re_plan)_-_SB_394_-_3300-3100_av._J.-C._-_Suse_II_-_Louvre.jpg',
  3030: 'https://commons.wikimedia.org/wiki/File:Vase_zoomorphe_%C3%A0_trois_goulots_-_3500-3100_av._J.-C._-_Uruk_r%C3%A9cent_-_Suse_-_Louvre_-SB_3030.jpg',
  2861: 'https://commons.wikimedia.org/wiki/File:Vases_zoomorphes_-_SB_2861_(second_plan)_-_SB_3019_(_devant_%C3%A0_gauche)_-_SB_3023_(devant_%C3%A0_droite)_-_Suse_-_Louvre.jpg',
  4890: 'https://commons.wikimedia.org/wiki/File:Collier_-_SB_4890_-_Vases_en_forme_d%27oiseau_-_SB_4007_(deuxi%C3%A8me_plan)_-_SB_3021_(troisi%C3%A8me_plan)_-_3800-3100_av._J.-C._-_Suse_II_-_Louvre.jpg',
  2988: 'https://commons.wikimedia.org/wiki/File:Twin-necked_vase-Sb_2988-IMG_8989.JPG',
  4005: 'https://commons.wikimedia.org/wiki/File:Vase_%C3%A0_deux_goulots_-_motifs_en_dents_de_loup_-_3300-3100_av._J.-C._-_Suse_II_-_Louvre_-_SB_4005.jpg',
  5692: 'https://commons.wikimedia.org/wiki/File:Le_petit_chien_%C3%A0_b%C3%A9li%C3%A8re_perdu_dans_sa_vitrine.jpg',
  9243: 'https://commons.wikimedia.org/wiki/File:Poulie_(%3F)_-_SB_9243_(premier_plan)_-_Figurine_(souris_en_boule_sur_une_sorte_de_goupille)_-_SB_113_(second_plan)_-_3300-3100_av._J.-C._-_Suse_II_-_Louvre.jpg',
  6901: 'https://commons.wikimedia.org/wiki/File:Pendeloque_en_forme_de_chien_(premier_plan)_-_SB_6901_-_Figurine_dite_%22orant_cubiste%22_(plan_interm%C3%A9diaire)_-_SB_72_-_Statuette_de_guenon_(arri%C3%A8re_plan)_-_SB_6899_-_3300-3100_av._J.-C._-_Suse_II_-_Louvre.jpg',
  3034: 'https://commons.wikimedia.org/wiki/File:Statuette_of_an_orant-Sb_3034-IMG_8942.JPG',
  4003: 'https://commons.wikimedia.org/wiki/File:Seated_bear-Sb_4003-IMG_9000-black.JPG',
}
const fit = {
  177052: '长 7.6、高 4.1。馆录宽 12.4 与照片不一致，用同类瓶估算厚度 3',
  178763: '只列长度，弯颈间距按图拟合',
  122992: '重量 2.3 克未作几何尺寸',
  122993: '重量 0.4 克未作几何尺寸，厚度推算',
  178752: '馆方同一条七件，保留单件原文。模型记录弧形一排平放的整体包围尺寸',
  181820: '长 62 宽 21.5。按展陈展开外接范围，珠数、三组垂饰简化，附属饰件不单独定位',
  178758: '长 60 宽 10.5，按展陈弧形展开，模型为整体范围，珠数近似',
  122971: '平放，标注转动前的尺寸',
}
const lines = [
  [
    'ARK',
    '馆藏号',
    '柜面',
    '拍摄日期',
    '馆方测量字段',
    '尺寸推算说明',
    '层位',
    '照片横坐标px',
    '照片纵坐标px',
    '建模高度cm',
    '建模最大宽cm',
    '深度cm',
    '左右m',
    '支承面高m',
    '距该面玻璃m',
    '前倾角度',
    '垂直轴旋转角度',
    '本批核对特征',
    '实景',
    '实景署名',
    '同期斜照',
    '局部对照或展签',
    '馆藏',
    '较新记录日期',
    '较新位置原文',
    '误差说明',
  ],
]
for (const c of daily) {
  for (const w of c.items) {
    const obj = lookup.get(w.ark)
    const { tier, at, size, form } = w.shape
    const match = newMatches[w.ark.slice(-6)]
    const update = latest[w.ark]
    const error = '横向约 ±0.2 m'
    lines.push([
      w.ark,
      obj.inv,
      '正面',
      '2020-07-16',
      obj.dims.map((v) => v.join(' ')).join(' / '),
      fit[w.ark.slice(-6)] || '未列尺寸按图拟合',
      ['底座', '中层', '上层'][tier],
      ...w.mark.slice(0, 2).map((x) => x * 2),
      ...size,
      ...at.map((n) => +n.toFixed(4)),
      form.flat ? -90 : 0,
      form.yaw || 0,
      match || '沿用原照片标记',
      c.source,
      c.credit,
      'https://commons.wikimedia.org/wiki/File:Room_232_of_the_Louvre_display_case_3-P7160415.JPG',
      images[supplement[w.ark.slice(-6)]] || '',
      'https://collections.louvre.fr/en/ark:/53355/' + w.ark,
      update.date,
      update.location,
      error + '，高度 ±0.2 m，纵深 ±0.25 m。姿态、支架和缺失厚度为推算。',
    ])
  }
}
if (
  new Set(lines.slice(1).map((r) => r[0])).size !== 65 ||
  Object.keys(newMatches).length !== 54 ||
  lookup.size !== 161
)
  throw new Error('Check the SusaDaily source photographs and case membership')
const out =
  '\ufeff' +
  lines.map((line) => line.map((x) => '"' + String(x).replaceAll('"', '""') + '"').join(',')).join('\r\n') +
  '\r\n'
const path = 'reports/Louvre-SusaDaily.csv'
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8') !== out) throw new Error('Refresh ' + path)
} else writeFileSync(path, out)
console.log('SusaDaily gallery, 65 dated positions, 54 additional matches')
