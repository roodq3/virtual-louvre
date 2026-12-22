import { campanaBays, campanaPhotos } from '../src/rooms/campana/campana.js'
import { landauCases } from '../src/rooms/landau/landau.js'
import { visitorLevel } from '../src/rooms/visconti/visconti.js'
import { bay } from '../src/ui/terms.js'
import column from '../src/rooms/east/eastColumn.json' with { type: 'json' }
import { caseViews } from '../src/catalog/caseViews.js'
import { caseTitle, caseNote } from '../src/catalog/caseNotes.js'
import { audit } from './audit.mjs'
import index from '../src/catalog/archiveIndex.json' with { type: 'json' }
import catalogue from '../src/catalog/catalogue.json' with { type: 'json' }
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { zones, states, hall, wings, code, label, locationURL } from '../src/core/palace.js'
import { works } from '../src/catalog/gallery.js'
import { evidence, placement } from './evidence.mjs'
import { registerCase, cabinets, panels, objects } from '../src/shared/cabinets.js'
import images from '../src/catalog/caseImages.json' with { type: 'json' }
import updatedCovers from '../src/catalog/updatedCovers.json' with { type: 'json' }
import roomImages from '../src/catalog/roomImages.json' with { type: 'json' }
import roomLatest from './roomLocations.json' with { type: 'json' }
import latest from './caseLocations.json' with { type: 'json' }
import { caseSource, sameCase, caseEvidence } from './caseEvidence.mjs'
const { pending, counts, rows, places } = audit()
// The compact room index contains only the first four images. When
// a later notice promotes a different view, resolve it just as the
// archive reader does, from the full record in the catalogue shard.
function cover(row) {
  if (updatedCovers[row.ark]) {
    const [url, credit] = updatedCovers[row.ark]
    return [url.replace('https://collections.louvre.fr/media/cache/', ''), credit]
  }
  const i = (images[row.ark] || roomImages[row.ark])[2] || 0
  if (row.images[i]) return row.images[i]
  const file = 'public/catalog/' + row.ark.slice(0, -3) + '.json.gz'
  const plate = JSON.parse(gunzipSync(readFileSync(file)))[row.ark].image[i]
  return [plate.urlImage.replace('https://collections.louvre.fr/media/cache/', ''), plate.copyright]
}
// Prefix free-text cells that could otherwise be treated as spreadsheet formulas.
const safe = (v) => (typeof v === 'string' && /^[\s]*[=+@-]/.test(v) ? "'" + v : v)
const csv = (f, rows) =>
  writeFileSync(
    f,
    '\ufeff' +
      rows
        .map((r) => r.map((x) => '"' + String(x ?? '').replaceAll('"', '""') + '"').join(','))
        .join('\r\n') +
      '\r\n',
  )
// If only the cabinet is known, the front navigation link does not establish an object's side.
const cabinetLabel = (c, item) =>
  !item && [1272, 1298, 1367].includes(c.ref) ? c.title[0].replace(/ · [南北]面$/, '') : c.title[0]
const round = (n) => (n == null ? '' : +n.toFixed(3))
csv('reports/Louvre-cases.csv', [
  [
    '厅号',
    '柜号',
    '位置范围',
    '柜名',
    'ARK',
    '馆藏号',
    '中文名或原题',
    '英文名',
    '馆方位置原文',
    '馆方实物尺寸',
    '本地图片长宽px',
    '馆方原图',
    '署名',
    '展厅实景',
    '展厅署名',
    '厅照上X像素',
    '厅照上Y像素',
    '模型正面X米',
    '模型正面Y米',
    '模型正面Z米',
    '柜宽米',
    '柜内画面高米',
    '柜深米',
    '观赏点X米',
    '观赏点Z米',
    '偏航弧度',
    '仰角弧度',
    '位置依据与预留误差',
    '游览参数',
    '馆藏档案',
    '中文介绍',
    '英文介绍',
    '复查位置状态',
    '复查时馆方修订日期',
    '复查时展厅原文',
    '复查时位置原文',
    '复查数据来源',
  ],
  ...rows
    .filter((w) => images[w.ark])
    .map((w) => {
      const item = objects.get(w.ark),
        c = item?.cabinet || registerCase(w.ref),
        [width, height, i = 0] = images[w.ark]
      const shot = item?.detail || c,
        target = item || c,
        [path, credit] = w.images[i]
      return [
        code(c.zone),
        c.number,
        item ? (item.shape ? '柜中立体定位' : '柜中图像定位') : c.unplaced ? '仅确认柜号' : '仅定位到柜',
        cabinetLabel(c, item),
        w.ark,
        w.inv,
        item?.title[0] || caseTitle(w.ark)[0],
        item?.title[1] || caseTitle(w.ark)[1],
        places[w.ref].location,
        w.dims.map((v) => v.join(' ')).join(' · '),
        width + ' × ' + height,
        'https://collections.louvre.fr/media/cache/' + path,
        credit,
        [caseSource(shot, item), shot.secondSource].filter(Boolean).join(' | '),
        shot.credit,
        ...(item
          ? item.mark.slice(0, 2).map((v) => round((v * (shot.imageWidth || 2200)) / 1100))
          : ['', '']),
        ...[
          target.x,
          target.y,
          target.z,
          c.width,
          c.height,
          c.depth,
          ...(target.view || [null, null, null, null]),
        ].map(round),
        caseEvidence(c, item),
        c.unplaced ? '?ark=' + w.ark : '?case=' + target.id,
        'https://collections.louvre.fr/en/ark:/53355/' + w.ark,
        ...(item?.description || caseNote(w)),
        sameCase(c, latest[w.ark])
          ? '同厅同柜'
          : latest[w.ark].location === 'non exposé'
            ? '标为未展出'
            : '位置另有变化',
        latest[w.ark].date,
        latest[w.ark].room,
        latest[w.ark].location,
        'https://collections.louvre.fr/en/ark:/53355/' + w.ark + '.json',
      ].map(safe)
    })
    .sort(
      (a, b) =>
        a[0].localeCompare(b[0], 'en', { numeric: true }) ||
        String(a[1]).localeCompare(String(b[1]), 'en', { numeric: true }) ||
        a[4].localeCompare(b[4]),
    ),
])
csv('reports/Louvre-pending.csv', [
  [
    '模型编号',
    '馆翼',
    '楼层',
    '厅号',
    '展柜或分区',
    '资料状态',
    'ARK',
    '馆藏编号',
    '作品',
    '2025年6月展厅原文',
    '具体位置原文',
    '尺寸原文',
    '图片',
    '精选编号',
    '档案链接参数',
    '馆方档案',
  ],
  ...pending.map((row) => row.map(safe)),
])
csv('reports/Louvre-rooms.csv', [
  [
    '模型编号',
    '馆方图区ID',
    '馆翼',
    '楼层',
    '厅号',
    '馆方名称',
    '分类或地标',
    '英文简称',
    'SVG定位X',
    'SVG定位Y',
    '模型范围',
    '3D选件数',
    '实景来源',
    '图片署名',
    '馆方索引',
    '分层图',
    '2025年6月快照档案数',
    '厅内档案链接参数',
    '同厅已定位的快照记录',
    '待核对快照记录',
    '其中有图或图片链接',
    '其中有展柜或分区信息',
    '其中已有双语导读',
    '其中位置记录有变',
    '实景互动柜数',
    '实景柜内关联记录',
    '其中已定位到单件',
  ],
  ...zones.map((z) => [
    z.key,
    z.id,
    wings[z.wing][0],
    z.level,
    code(z),
    z.title,
    ...label(z),
    ...z.at,
    campanaBays[z.n]
      ? ['651', '652'].includes(z.n)
        ? '历史展柜及单件轮廓建模'
        : '历史图录与展厅建模'
      : z.n === '231'
      ? '1、2、3 号柜双面立体选件，4 号柜实景定位'
      : z.n === '232'
      ? '五柜均有单件模型，另有只定位到展柜的档案'
      : z.n === '233'
      ? '立体展柜及单件轮廓建模'
      : cabinets.some((c) => c.zone === z)
        ? '实景展柜及单件图像定位'
        : (z.level === -1 &&
              ([
                '160',
                '161',
                '162',
                '163',
                '164',
                '165',
                '166',
                '167',
                '168',
                '169',
                '170',
                '171',
                '172',
                '185',
              ].includes(z.n) ||
                z.id === '292042')) ||
            z === states ||
            [
              '325',
              '327',
              '328',
              '333',
              '334',
              '335',
              '336',
              '337',
              '338',
              '339',
              '340',
              '341',
              '342',
              '343',
              '344',
              '345',
              '346',
              '347',
              '348',
              '700',
              '701',
              '702',
              '704',
              '408',
              '705',
              '706',
              '707',
              '708',
              '712',
              '713',
              '714',
              '715',
              '661',
              '709',
              '710',
              '716',
              '914',
              '832',
              '833',
              '834',
            ].includes(z.n)
          ? '详细近似建模'
          : z.n === '650'
            ? '东西门与前厅护墙、壁灯和长凳'
            : z.n === '600'
              ? '礼拜堂入口的迈松城堡铁门'
              : z.id === '232197'
                ? '叙利馆一层平台的粉红花岗岩柱组'
                : z.n === '640'
                  ? '图坦卡蒙及其继承者，阿蒙与国王像、木护墙与葬礼浮雕'
                  : z.n === '639'
                    ? '图坦卡蒙及其继承者，鎏金华盖、木格天花、萨尔特头像与石灰岩浮雕'
                    : z.n === '638'
                      ? '阿肯那顿与娜芙蒂蒂时代，赭色墙面、鎏金门楣、玻璃陈列柜与砂岩胸像'
                      : z.n === '637'
                        ? '新王国的开端，红色隔墙、双面嵌柜与独立展柜'
                        : z.n === '636'
                          ? '中王国时期，嵌柜与沿窗陈列的木像'
                          : z.n === '635'
                            ? '古王国时期，公主供品碑、四组雕像与两座独柜'
                            : z.n === '634'
                              ? '早王朝时期，杰特王石碑和双人供品碑'
                              : z.n === '633'
                                ? '涅伽达文化，三座独立展柜和两侧嵌柜'
                                : z.n === '632'
                                  ? '玛丽·安托瓦内特展室的壁炉、写字台与地毯'
                                  : z.n === '631'
                                    ? '路易十六展室的挂毯、壁炉和家具'
                                    : z.n === '630'
                                      ? '土耳其风格小室的镜墙、壁炉和家具'
                                      : z.n === '629'
                                        ? '格罗格夫妇收藏的挂毯、灯具与家具'
                                        : z.n === '628'
                                          ? '王后内室的水晶、漆器和镶嵌家具'
                                          : z.n === '627'
                                            ? '塞夫尔瓷器与玛丽·安托瓦内特的旅行箱'
                                            : z.n === '626'
                                              ? '双童像、三门柜与三美神座钟'
                                              : z.n === '625'
                                                ? '吉马尔府邸的护壁、竖琴与座钟'
                                                : z.n === '624'
                                                  ? '奥古斯特厅的餐桌与戈雅挂毯'
                                                  : z.n === '623'
                                                    ? '施利希廷长廊'
                                                    : z.n === '622'
                                                      ? '舍夫勒斯府仪典卧室'
                                                      : z.n === '621'
                                                        ? '吕伊讷通道'
                                                        : z.n === '619'
                                                          ? '格罗格与卡尔旺瓷器室'
                                                          : z.n === '620'
                                                            ? '里亚希瓷器室'
                                                            : z.n === '618'
                                                              ? '布勒特伊厅'
                                                              : z.n === '617'
                                                                ? '路易十四至路易十六厅'
                                                                : z.n === '616'
                                                                  ? '皮拉内西厅'
                                                                  : z.n === '615'
                                                                    ? '拉丰厅的阿邦当城堡大客厅'
                                                                    : z.n === '614'
                                                                      ? '王太子肖像与路易十五时期的珍玩'
                                                                      : z.n === '613'
                                                                        ? '中国风小室的挂毯、漆器和书桌'
                                                                        : z.n === '612'
                                                                          ? '洛可可装饰厅的挂毯、座椅与壁炉陈设'
                                                                          : z.n === '611'
                                                                            ? '让－弗朗索瓦·厄本厅的机关家具、瓷器与鎏金铜饰'
                                                                            : z.n === '610'
                                                                              ? '玛丽·莱什琴斯卡厅的漆器、瓷器与钟表'
                                                                              : z.n === '609'
                                                                                ? '兰道厅的科学仪器与书斋陈设'
                                                                                : z.n === '601'
                                                                                  ? '国王史厅的挂毯、斑岩器与珠宝箱'
                                                                                  : z.n === '602'
                                                                                    ? '路易十四厅的肖像、挂毯与布尔家具'
                                                                                    : z.n === '603'
                                                                                      ? '巴伐利亚选侯书房的天顶画、挂毯与家具'
                                                                                      : z.n === '604'
                                                                                        ? '夏尔·克雷桑厅的挂毯、天顶画与家具'
                                                                                        : z.n === '605'
                                                                                          ? '尼亚尔科斯厅的四季胸像、彩陶与天顶画'
                                                                                          : z.n === '606'
                                                                                            ? '夏古里厅的镶嵌家具、挂毯与钟表'
                                                                                            : z.n === '608'
                                                                                              ? '维尔马雷－当热宅邸的护墙板、瓷器与家具'
                                                                                              : z.n === '607'
                                                                                                ? '卡蒙多厅的乌德里画板、壁炉与家具'
                                                                                                : z.n ===
                                                                                                    '663'
                                                                                                  ? '会议厅蓝色天顶与伊特鲁里亚石雕及陶器'
                                                                                                  : z.n ===
                                                                                                      '662'
                                                                                                    ? '布拉克天顶画三联与伊特鲁里亚青铜器陈列'
                                                                                                    : z.n ===
                                                                                                        '660'
                                                                                                      ? '七壁炉厅、四幅油画与伊特鲁里亚和意大利古代文物'
                                                                                                      : z.n ===
                                                                                                          '649'
                                                                                                        ? '《荷马的神化》、四面红色弧顶与荷马史诗八景'
                                                                                                        : z.n ===
                                                                                                            '648'
                                                                                                          ? '希腊陶俑、海姆天顶画与戈斯及樊雄灰调画'
                                                                                                          : z.n ===
                                                                                                              '647'
                                                                                                            ? '人面陶壶、游戏用具、梅尼耶天顶画与戈斯及樊雄灰调画'
                                                                                                            : z.n ===
                                                                                                                '646'
                                                                                                              ? '米里纳陶俑、皮科天顶画与弗拉戈纳尔灰调画'
                                                                                                              : z.n ===
                                                                                                                  '645'
                                                                                                                ? '列柱厅的格罗天顶画、青铜像与古代首饰'
                                                                                                                : z.n ===
                                                                                                                    '644'
                                                                                                                  ? '皮科天顶画、末代法老与托勒密时期艺术'
                                                                                                                  : z.n ===
                                                                                                                      '643'
                                                                                                                    ? '约瑟天顶画、青铜像与晚期埃及艺术'
                                                                                                                    : z.n ===
                                                                                                                        '642'
                                                                                                                      ? '拉美西斯时代、韦尔内天顶画与中央展柜'
                                                                                                                      : z.n ===
                                                                                                                          '641'
                                                                                                                        ? '拉美西斯时代、天顶画与展柜'
                                                                                                                        : z.id ===
                                                                                                                            '165624'
                                                                                                                          ? '南楼梯平台、桥面与三件作品'
                                                                                                                          : z ===
                                                                                                                              hall
                                                                                                                            ? '大厅与金字塔简化模型'
                                                                                                                            : z.tone
                                                                                                                              ? '图纸轮廓与照片参考'
                                                                                                                              : '图纸轮廓',
    works.filter((w) => w.wall && (w.zone || states) === z).length,
    campanaPhotos[z.n]?.map((entry) => entry.source).join(' · ') || (z.img && !z.img.includes('placeholder') ? z.img : ''),
    campanaPhotos[z.n]?.[0].credit || z.credit,
    locationURL(z),
    z.dept === 'Continents'
      ? locationURL(z)
      : 'https://collections.louvre.fr/assets/svg/niveau' + Math.max(z.level, -1) + '.svg',
    index.counts[z.key] || 0,
    index.counts[z.key] ? '?room=' + z.id + '&floor=' + z.level + '&archive=1' : '',
    ...['matched', 'remaining', 'hasImage', 'hasSublocation', 'hasGuide', 'review'].map(
      (field) => counts(z.key)[field],
    ),
    cabinets.filter((c) => c.zone === z).length,
    cabinets.filter((c) => c.zone === z).reduce((s, c) => s + c.count, 0),
    panels.filter((c) => c.zone === z).reduce((s, c) => s + c.items.length, 0),
  ]),
])
csv('reports/Louvre-art.csv', [
  [
    '编号',
    '馆藏号',
    '作品',
    '英文名',
    '作者',
    '时期',
    '材质',
    '高度m',
    '宽度m',
    '馆翼',
    '层',
    '关联厅',
    '收录方式',
    '坐标系',
    '模型X米',
    '画心或轮廓中心高米',
    '模型Z米',
    '朝向弧度',
    '建模预留误差',
    '展示参考',
    '档案',
    '图像',
    '图片来源',
    '许可',
    '像素',
    '馆方记录修订日期',
    '馆方位置原文',
    '记录与场景关系',
    '中文导读',
    '英文导读',
    '外框模型宽m',
    '外框模型高m',
    '观赏点X米',
    '观赏点Z米',
    '视角左右弧度',
    '视角俯仰弧度',
    '展位链接参数',
    '位置备注',
    '背面图片',
    '背面署名',
    '背面像素',
  ],
  ...works.map((w) => {
    const z = w.zone || states,
      e = evidence(w, (zh) => zh)
    return [
      w.id,
      w.inv,
      ...w.title,
      w.artist[0],
      w.date[0],
      w.medium[0],
      w.height,
      w.width,
      wings[z.wing][0],
      visitorLevel(z),
      w.columnSet || w.midi ? label(z)[0] : z.n,
      !w.wall
        ? '图录'
        : w.lower
          ? w.id === 1458
            ? '门框'
            : w.pavement
              ? '铺地马赛克'
              : w.n === '186'
                ? '壁面马赛克'
                : w.n === '171'
                  ? '铭文石刻'
                  : w.id === 1501
                    ? '井栏'
                    : w.id === 1502
                      ? '墓板'
                      : (w.id >= 1487 && w.id <= 1496) ||
                          [1504, 1505, 1506, 1508].includes(w.id) ||
                          w.id === 1453 ||
                          w.id === 1484 ||
                          (w.id >= 1454 && w.id < 1458)
                        ? '浮雕'
                        : '馆图截面'
          : w.michel
            ? w.id === 1432
              ? '门楼'
              : w.id >= 1444 && w.id <= 1450
                ? '浮雕'
                : '馆图截面'
            : w.manege
              ? w.pair
                ? '成组立柱'
                : w.id === 1428
                  ? '斑岩浴盆'
                  : '馆图轮廓与截面'
              : w.chapel ||
                  w.ramesside ||
                  w.northCourt ||
                  w.midi ||
                  w.kingdom ||
                  w.amun ||
                  w.salt ||
                  w.amarna ||
                  w.earlyNew ||
                  w.middle ||
                  w.thinite ||
                  w.naqada ||
                  w.marie632 ||
                  w.louisXVI ||
                  w.turkish ||
                  w.grog ||
                  w.boudoir ||
                  w.antoinette ||
                  w.weill ||
                  w.guerrand ||
                  w.auguste ||
                  w.schlichting ||
                  w.chevreuse ||
                  w.luynes ||
                  w.riahiTea ||
                  w.porcelain ||
                  w.breteuil ||
                  w.rothschild ||
                  w.piranesi ||
                  w.abondant ||
                  w.louis614 ||
                  w.cabinet613 ||
                  w.green612 ||
                  w.oeben ||
                  w.queen610 ||
                  w.landau ||
                  w.histoire ||
                  w.louis ||
                  w.bavaria ||
                  w.cressent ||
                  w.niarchos ||
                  w.chagoury ||
                  w.dange ||
                  w.camondo ||
                  w.pavillon
                ? placement(w, (s) => s)
                : w.atelier
                  ? '石器与圆雕柜'
                  : w.wood
                    ? '木工柜实景图内定位'
                    : w.craft
                      ? '材料与工艺展柜'
                      : w.scribe
                        ? '书写工具与书记员实景'
                        : w.field
                          ? '农事厅实景与祭室内景'
                          : w.nile
                            ? '尼罗河展柜两次摄影与馆藏实测'
                            : w.crypt
                              ? '古埃及展区馆方照片与展品轮廓'
                              : w.melos
                                ? '端墙、壁龛和展台的馆图轮廓'
                                : w.athena
                                  ? '实景定位与多角度雕像轮廓'
                                  : w.lagide
                                    ? w.id === 1723
                                      ? '旋转截面与四面馆图'
                                      : '实景定位与馆图轮廓'
                                    : w.pergamon
                                      ? w.id === 1713
                                        ? '实测直径与四面环带'
                                        : '展厅照片与馆图轮廓'
                                      : w.aigai
                                        ? w.id === 1709
                                          ? '青铜釜内外截面'
                                          : '展厅照片与馆图截面'
                                        : w.apulia
                                          ? w.shelf
                                            ? '旋转器形与环耳'
                                            : '立体陶塑与侧向轮廓'
                                          : w.monument
                                            ? w.bay === 0
                                              ? '多视角馆图与雕塑截面'
                                              : '浮雕轮廓与厚度'
                                            : w.attic
                                              ? w.s < 14
                                                ? '北壁玻璃柜内浮雕'
                                                : '高柜 · 馆图轮廓与截面'
                                              : w.sculpture
                                                ? '馆图轮廓与截面'
                                                : w.rotunda && w.height === 4.3
                                                  ? '花岗岩圆柱'
                                                  : w.rotunda && !w.ceiling && !w.radius
                                                    ? '壁画'
                                                    : w.babylon
                                                      ? w.id === 761
                                                        ? '四面坐像截面'
                                                        : w.id === 763
                                                          ? '壁画'
                                                          : w.id === 116
                                                            ? '四面石碑截面'
                                                            : w.id === 765
                                                              ? '双面石碑'
                                                              : '石碑正面'
                                                      : w.akkad
                                                        ? w.id > 723
                                                          ? '碑刻截面'
                                                          : '四面石雕截面'
                                                        : w.court
                                                          ? courtKind(w)
                                                          : w.assyria
                                                            ? w.id === 692
                                                              ? '平置门槛'
                                                              : w.id >= 679
                                                                ? '浮雕正面'
                                                                : '石雕'
                                                            : w.stele
                                                              ? '双面石碑'
                                                              : w.reverse
                                                                ? w.slate
                                                                  ? '双面石板画'
                                                                  : '双面木板画'
                                                                : w.ceiling
                                                                  ? '天顶画'
                                                                  : w.apollo
                                                                    ? w.gate
                                                                      ? '锻铁门'
                                                                      : '挂毯'
                                                                    : w.susa
                                                                      ? '多面照片截面近似'
                                                                      : w.id === 304
                                                                        ? '正侧背视图截面近似'
                                                                        : w.radius
                                                                          ? w.bust
                                                                            ? '四视图截面重建'
                                                                            : '照片轮廓'
                                                                          : w.slab
                                                                            ? '浮雕正面近似'
                                                                            : '历史挂位估算',
      !w.wall ? '' : z === states ? '711局部' : '分层图左上角',
      ...[w.x, w.y, w.z, w.angle].map(round),
      e?.[1],
      e?.[0],
      'https://collections.louvre.fr/en/ark:/53355/' + w.ark,
      w.source,
      w.credit,
      w.lic,
      w.pixels.join(' × '),
      catalogue[w.ark].date,
      catalogue[w.ark].location,
      catalogue[w.ark].room
        ? w.columnSet
          ? catalogue[w.ark].room.startsWith(z.title + ',')
            ? '平台、楼层、馆翼一致'
            : '档案已调厅，保留历史图录关联'
          : w.midi
            ? /^Palier du Midi, Aile (Aile )?Sully, Niveau 1$/.test(catalogue[w.ark].room)
              ? '平台、楼层、馆翼一致'
              : '档案已调厅，保留历史图录关联'
            : catalogue[w.ark].room.match(/Salle (\d+)/)?.[1] !== z.n
              ? '档案已调厅，保留历史图录关联'
              : '厅号、楼层、馆翼一致'
        : w.id === 6
          ? '档案记载于阿布扎比，巴黎仅作图录关联'
          : catalogue[w.ark].location === 'non exposé'
            ? '档案标为未展出，历史陈列或图录关联'
            : '馆方记录为其他地点，保留历史陈列关联',
      ...w.description,
      w.radius || w.slab ? '' : round(w.fw),
      w.radius || w.slab ? '' : round(w.fh),
      ...(w.view || [null, null, null, null]).map(round),
      w.wall ? '?art=' + w.id : '?room=' + z.n + '&floor=' + z.level,
      placement(w, (zh) => zh),
      w.reverse?.source,
      w.reverse?.credit,
      w.reverse?.pixels.join(' × '),
    ]
  }),
])

// Include cabinet-only entries in the room inventory. Never assign them
// individual coordinates or a click target belonging to another object.
function courtKind(w) {
  return [402, 414, 416, 459, 460].includes(w.id) ? '翼牛' : w.id === 450 ? '祭坛' : '墙面浮雕'
}
const floorKeys = {
  Sully: '1_167',
  Midi: '1_106',
  338: '-1_13',
  186: '-1_28',
  '186-Islam': '-1_27',
  'Daru-0': '0_23',
  'Mollien-0': '0_114',
}
for (const roomNo of [
  'Sully',
  '600',
  'Midi',
  '619',
  '620',
  '621',
  '622',
  '623',
  '624',
  '625',
  '626',
  '627',
  '628',
  '629',
  '630',
  '631',
  '632',
  '633',
  '634',
  '635',
  '636',
  '637',
  '638',
  '639',
  '640',
  '618',
  '617',
  '616',
  '615',
  '614',
  '613',
  '612',
  '611',
  '610',
  '609',
  '601',
  '602',
  '603',
  '604',
  '605',
  '606',
  '608',
  '607',
  '663',
  '662',
  '660',
  '649',
  '648',
  '647',
  '646',
  '645',
  '644',
  '643',
  '642',
  '641',
  '169',
  '170',
  '171',
  '186',
  '186-Islam',
  '185',
  '187',
  '160',
  '162',
  '167',
  '163',
  '164',
  '165',
  '166',
  '168',
  '172',
  '347',
  '325',
  '327',
  '328',
  '333',
  '334',
  '335',
  '336',
  '337',
  '338',
  '339',
  '340',
  '341',
  '342',
  '343',
  '344',
  '345',
  '346',
  '348',
  '400',
  '401',
  '402',
  '403',
  '405',
  '407',
  '408',
  'Daru-0',
  'Mollien-0',
  '227',
  '227 bis',
  '228',
  '229',
  '230',
  '231',
  '232',
  '233',
  '234',
  '235',
  '236',
  '700',
  '701',
  '702',
  '703',
  '704',
  '705',
  '706',
  '707',
  '708',
  '711',
  '712',
  '713',
  '714',
  '715',
  '661',
  '709',
  '710',
  '716',
]) {
  const roomZone = zones.find((z) => (floorKeys[roomNo] ? z.key === floorKeys[roomNo] : code(z) === roomNo))
  const denonGround = roomZone.wing === 'Denon' && roomZone.level <= 0
  const roomRows = rows.filter(
    (row) =>
      places[row.ref].key === roomZone.key && (roomNo !== '334' || roomLatest[row.ark] || catalogue[row.ark]),
  )
  const sculpture = new Map(works.map((w) => [w.ark, w]))
  const sectionNo = (w) => (registerCase(w.ref) || landauCases.find((c) => c.ref === w.ref))?.number || 0
  roomRows.sort(
    (a, b) =>
      String(sectionNo(a)).localeCompare(String(sectionNo(b)), 'en', {
        numeric: true,
      }) || a.inv.localeCompare(b.inv, 'fr', { numeric: true }),
  )
  csv('reports/Louvre-' + roomNo.replace(' ', '-') + '.csv', [
    [
      'ARK',
      '馆藏编号',
      '中文名称',
      '英文名称',
      '原始题名',
      '2025 年 6 月陈列',
      '定位范围',
      '馆方较新记录',
      '馆方修订日期',
      '离线图片数',
      '中文导读或题材背景',
      '英文导读或题材背景',
      '档案参数',
      '展位参数',
      '卢浮宫档案',
      '本地图像来源',
      '图片署名',
    ],
    ...roomRows.map((row) => {
      const w = sculpture.get(row.ark)
      const c =
        objects.get(row.ark)?.cabinet || registerCase(row.ref) || landauCases.find((c) => c.ref === row.ref)
      const target = w || objects.get(row.ark)
      const missingStandalone =
        (roomNo === '635' && /^cl010374(?:93[3-7]|996)$/.test(row.ark)) ||
        (roomNo === '646' && /^cl010306(?:009|010|05[4-7])$/.test(row.ark))
      const textOnly =
        (roomNo === '630' &&
          ['cl010100710', 'cl010100711', 'cl010100712', 'cl010103615', 'cl010115562', 'cl010115563'].includes(
            row.ark,
          )) ||
        (roomNo === '623' && ['cl010102820', 'cl010113084'].includes(row.ark)) ||
        (roomNo === '622' && row.ark === 'cl010420504') ||
        (roomNo === '620' &&
          ['cl010101106', 'cl010101112', 'cl010110092', 'cl010113534'].includes(row.ark)) ||
        (roomNo === '605' &&
          [
            'cl010099301',
            'cl010099302',
            'cl010107024',
            'cl010117468',
            'cl010117862',
            'cl010117866',
            'cl010117867',
            'cl010117875',
          ].includes(row.ark)) ||
        (roomNo === '663' && ['cl010256065', 'cl010292283'].includes(row.ark)) ||
        missingStandalone ||
        row.ark === column.ark ||
        row.ark === 'cl010212234'
      // The eight historical coin records in room 170 no longer returned
      // individual notices. Keep the June location separate from this field.
      const historicalNotice =
        missingStandalone ||
        (roomNo === '339' && /^cl010(?:437|503)/.test(row.ark)) ||
        (roomNo === '340' && /^cl010437/.test(row.ark)) ||
        (roomNo === '341' && /^(cl010437|cl010503002)/.test(row.ark)) ||
        (roomNo === '342' && /^(cl01029805[3-7]|cl010437599)$/.test(row.ark)) ||
        (roomNo === '343' && ['cl010437597', 'cl010437598'].includes(row.ark)) ||
        (roomNo === '170' &&
          [
            'cl010501981',
            'cl010502401',
            'cl010502481',
            'cl010502521',
            'cl010502522',
            'cl010502523',
            'cl010502661',
            'cl010502662',
          ].includes(row.ark))
      const meta = w
        ? catalogue[row.ark]
        : row.ark === column.ark
          ? column
          : latest[row.ark] ||
            roomLatest[row.ark] ||
            (historicalNotice ? { location: '暂无新版条目', date: '未取得' } : undefined)
      // The main and study galleries both have a case numbered 1.
      const saltCase = ['639', '640'].includes(roomNo) && meta.location.match(/, Vitrine (ge )?([1-8])$/)
      const amunBay =
        roomNo === '640' &&
        (/Plafonds$/.test(meta.location)
          ? '天顶绘画'
          : /Hors vitrine$/.test(meta.location)
            ? '柜外陈列'
            : null)
      const image = w || textOnly ? null : cover(row)
      // The Niarchos catalogue uses the museum's small rendition except
      // where only the original scan survives. Preserve the remote URL in the raw archive.
      const localPath =
        roomNo === '616' && image
          ? image[0].replace(/^[^/]+/, 'small')
          : roomNo === '605' && image
            ? image[0].replace(/^[^/]+/, row.ark === 'cl010112820' ? 'original' : 'small')
            : image?.[0]
      const urls = w
        ? [w, ...(w.reverse ? [w.reverse] : w.other || [])].map((v) => v.source)
        : textOnly
          ? []
          : ['https://collections.louvre.fr/media/cache/' + localPath]
      const credits = w
        ? [w, ...(w.reverse ? [w.reverse] : w.other || [])].map((v) => v.credit)
        : textOnly
          ? []
          : [image[1]]
      for (const view of caseViews[row.ark] || []) {
        urls.push(view.source)
        credits.push(view.credit)
      }
      return [
        row.ark,
        row.inv,
        ...(target?.title || caseTitle(row.ark)),
        row.title || '（馆方题名为空）',
        [
          '619',
          '620',
          '621',
          '622',
          '623',
          '624',
          '625',
          '626',
          '627',
          '628',
          '629',
          '630',
          '631',
          '632',
          '633',
          '634',
          '635',
          '636',
          '637',
          '638',
          '639',
          '640',
          '618',
          '617',
          '616',
          '615',
          '614',
          '613',
          '612',
          '611',
          '610',
          '609',
          '601',
          '602',
          '603',
          '604',
          '605',
          '606',
          '608',
          '607',
          '663',
          '662',
          '660',
          '649',
          '648',
          '647',
          '646',
          '645',
          '644',
          '643',
          '642',
          '641',
          'Sully',
          '600',
          'Midi',
          '325',
          '327',
          '328',
          '333',
          '334',
          '335',
          '336',
          '337',
          '338',
          '339',
          '340',
          '341',
          '342',
          '343',
          '344',
          '345',
          '346',
          '348',
        ].includes(roomNo) ||
        denonGround ||
        roomZone.level === 1
          ? places[row.ref].location
          : c
            ? cabinetLabel(c, target)
            : w?.id === 304
              ? '1 号柜 · 埃比赫伊尔'
              : w?.wall
                ? '柜外'
                : places[row.ref].location,
        [
          '619',
          '620',
          '621',
          '622',
          '623',
          '624',
          '625',
          '626',
          '627',
          '628',
          '629',
          '630',
          '631',
          '632',
          '633',
          '634',
          '635',
          '636',
          '637',
          '638',
          '639',
          '640',
          '618',
          '617',
          '616',
          '615',
          '614',
          '613',
          '612',
          '611',
          '610',
          '609',
          '601',
          '602',
          '603',
          '604',
          '605',
          '606',
          '608',
          '607',
          '663',
          '662',
          '660',
          '649',
          '648',
          '647',
          '646',
          '645',
          '644',
          '643',
          '642',
          '641',
          'Sully',
          '600',
          'Midi',
          '325',
          '327',
          '328',
          '333',
          '334',
          '335',
          '336',
          '337',
          '338',
          '339',
          '340',
          '341',
          '342',
          '343',
          '344',
          '345',
          '346',
          '348',
        ].includes(roomNo)
          ? w
            ? placement(w, (s) => s)
            : c?.landau
              ? c.title[0]
              : [
                    '619',
                    '620',
                    '621',
                    '622',
                    '623',
                    '624',
                    '625',
                    '626',
                    '627',
                    '628',
                    '629',
                    '630',
                    '631',
                    '632',
                    '633',
                    '634',
                    '635',
                    '636',
                    '637',
                    '638',
                    '639',
                    '640',
                    '618',
                    '617',
                    '616',
                    '615',
                    '614',
                    '613',
                    '612',
                    '611',
                    '610',
                    '609',
                    '601',
                    '602',
                    '603',
                    '604',
                    '605',
                    '606',
                    '608',
                    '607',
                    '663',
                    '662',
                    '660',
                    '649',
                    '648',
                    '647',
                    '646',
                    '645',
                    '644',
                    '643',
                    '642',
                    '641',
                    '325',
                    '327',
                    '328',
                    '333',
                    '334',
                    '335',
                    '336',
                    '337',
                    '338',
                    '339',
                    '340',
                    '341',
                    '342',
                    '343',
                    '344',
                    '345',
                  ].includes(roomNo)
                ? historicalNotice
                  ? '旧档案，现状待核'
                  : [
                        '619',
                        '620',
                        '621',
                        '622',
                        '623',
                        '624',
                        '625',
                        '626',
                        '627',
                        '628',
                        '629',
                        '630',
                        '631',
                        '632',
                        '633',
                        '634',
                        '635',
                        '636',
                        '637',
                        '638',
                        '639',
                        '640',
                        '618',
                        '617',
                        '616',
                        '615',
                        '614',
                        '613',
                        '612',
                        '611',
                        '610',
                        '609',
                        '601',
                        '602',
                        '603',
                        '604',
                        '605',
                        '606',
                        '608',
                        '607',
                        '663',
                        '662',
                        '660',
                        '649',
                        '648',
                        '647',
                        '646',
                        '645',
                        '644',
                        '643',
                        '642',
                        '641',
                        '325',
                        '327',
                        '328',
                        '333',
                        '334',
                        '335',
                        '336',
                        '337',
                        '338',
                        '344',
                        '345',
                      ].includes(roomNo) && !meta.location.includes('Salle ' + roomNo + ' ')
                    ? meta.location === 'non exposé'
                      ? '未展出'
                      : '已转移'
                    : meta.room
                      ? ['325', '327'].includes(roomNo)
                        ? '1 号柜 · 柜内位置待核'
                        : saltCase
                          ? (saltCase[1] ? '研究陈列区 · ge ' : '') + saltCase[2] + ' 号柜'
                          : amunBay || '展位待核'
                      : '未展出'
                : '已转移或未展出'
          : denonGround
            ? w?.lower || w?.michel || w?.manege || w?.sculpture || w?.greek
              ? placement(w, (x) => x)
              : w?.mars
                ? '天顶中央'
                : w?.wall
                  ? '独立雕塑'
                  : bay(places[row.ref].location, (s) => s) || '展厅'
            : roomZone.level === 1
              ? w?.gate
                ? '北入口'
                : w?.wall
                  ? w.ceiling
                    ? '天顶分区'
                    : w.radius
                      ? '历史展位'
                      : '历史挂位'
                  : roomZone.n === '705'
                    ? bay(places[row.ref].location, (zh) => zh)
                    : '展厅'
              : w
                ? !w.wall
                  ? '展厅'
                  : w.id === 304
                    ? '1 号柜独立坐像'
                    : w.babylon
                      ? w.id === 761
                        ? '四面坐像截面'
                        : w.id === 763
                          ? '壁画'
                          : w.id === 116
                            ? '四面石碑截面'
                            : w.id === 765
                              ? '双面石碑'
                              : '石碑正面'
                      : w.akkad
                        ? w.id > 723
                          ? '碑刻截面'
                          : '四面石雕截面'
                        : w.court
                          ? courtKind(w)
                          : w.stele
                            ? '双面石碑'
                            : w.assyria && w.id === 692
                              ? '平置门槛'
                              : w.assyria && w.id >= 679
                                ? '墙面浮雕'
                                : '独立雕塑'
                : target?.shape
                  ? '柜内立体选件'
                  : target
                    ? '柜内图像'
                    : !c
                      ? '展厅'
                      : c.unplaced
                        ? '柜号'
                        : '展柜',
        meta.location,
        meta.date,
        urls.length,
        ...(target?.description || caseNote(row)),
        '?ark=' + row.ark,
        w?.wall
          ? '?art=' + w.id
          : !c
            ? denonGround
              ? '?room=' + roomZone.id + '&floor=' + roomZone.level
              : '?room=' + (roomZone.n === '186' ? roomZone.id : roomNo)
            : c.unplaced
              ? '?case=' + c.id
              : '?case=' + (target || c).id,
        'https://collections.louvre.fr/en/ark:/53355/' + row.ark,
        urls.join(' | ') || '无馆图',
        credits.join(' | ') || '无馆图',
      ].map(safe)
    }),
  ])
}
