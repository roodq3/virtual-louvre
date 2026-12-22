// Regions on the north photograph P5280649. A single projection is used
// for both the gallery ray and the enlarged sections in the room guide.
const regions = [
  [
    ['左侧 · 石制容器和羊首', 'Stone vessels and ram’s head'],
    ['cl010182155', 'cl010189382', 'cl010176907', 'cl010177138', 'cl010186402'],
  ],
  [
    ['中央 · 印章、头像与梳子', 'Seal, head and comb'],
    ['cl010176471', 'cl010199566', 'cl010174504'],
  ],
  [
    ['中央 · 手镯、砝码与红玉髓', 'Bracelet, weight and carnelian'],
    ['cl010187029', 'cl010188675', 'cl010179685', 'cl010188652'],
  ],
  [
    ['右上 · 坐像与石瓶', 'Seated figure and stone vessels'],
    ['cl010177027', 'cl010182162', 'cl010177139', 'cl010182158', 'cl010182159'],
  ],
  [
    ['右侧 · 项链和护符', 'Necklace and amulet'],
    ['cl010178728', 'cl010182125'],
  ],
  [
    ['右侧 · 滑石器与盒盖', 'Steatite vessels and lid'],
    ['cl010177143', 'cl010182377', 'cl010182385'],
  ],
  [
    ['右下 · 小瓶、铜杯与印章', 'Flask, copper cup and seals'],
    ['cl010128459', 'cl010182374', 'cl010187139', 'cl010179697'],
  ],
  [['底座 · 雪花石膏柱', 'Alabaster column'], ['cl010188641']],
]
export function importSection(c, groups, ark) {
  const index = regions.findIndex(([, ids]) => ids.includes(ark))
  if (index < 0) throw Error(ark)
  const section = '0-' + index
  if (!groups.has(section)) {
    const { photo, imageHeight, imageWidth, credit, source } = c
    groups.set(section, {
      section,
      heading: regions[index][0],
      year: 2017,
      photo,
      imageHeight,
      imageWidth,
      credit,
      source,
    })
  }
  return groups.get(section)
}
