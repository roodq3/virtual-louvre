// Short translations of recurring museum terms. Never use a matching
// substring to infer a medium or object type. Keep the original text available.
function table(rows) {
  return new Map(
    rows
      .trim()
      .split('\n')
      .map((line) => {
        const [fr, zh, en] = line.trim().split('|')
        return [fr, [zh, en]]
      }),
  )
}
const types = table(`
figurine|小塑像|Figurine
vase|容器|Vessel
statue|雕像|Statue
amphore|双耳陶罐|Amphora
sceau cylindre|圆筒印章|Cylinder seal
œnochoé|单柄酒壶|Oinochoe
coupe|杯|Cup
statuette|小雕像|Statuette
amulette|护身符|Amulet
aryballe|球形油瓶|Aryballos
cratère|调酒缸|Krater
lécythe|细颈油瓶|Lekythos
jarre|大罐|Jar
boucle d'oreille|耳环|Earring
serviteur funéraire momiforme|木乃伊形随葬俑|Mummiform shabti
tablette|书写板|Tablet
alabastre|香膏瓶|Alabastron
épingle|饰针|Pin
relief|浮雕|Relief
bas-relief|浅浮雕|Low relief
bague|戒指|Ring
hydrie|三耳水罐|Hydria
cachet|印章|Stamp seal
scarabée|圣甲虫饰物|Scarab
bracelet|手镯|Bracelet
pyxis|圆形小盒|Pyxis
poids|砝码|Weight
stèle cintrée|圆顶碑|Round-topped stela
pendeloque|垂饰|Pendant
collier|项链|Necklace
pot|罐|Pot
stèle|碑|Stela
pendentif|吊坠|Pendant
perle|珠饰|Bead
skyphos|双耳深杯|Skyphos
vase plastique|塑形容器|Figural vessel
modèle|模型|Model
incrustation de meuble|家具镶嵌件|Furniture inlay
fibule|扣针|Fibula
couvercle de pyxis|圆盒盖|Pyxis lid
plat|盘|Dish
olpé|长颈单柄壶|Olpe
groupe de figurines|群像|Group of figurines
orthostate|直立墙板|Orthostat
gobelet|饮杯|Beaker
bol|碗|Bowl
modèle de sculpteur|雕塑家范本|Sculptor’s model
miroir|镜|Mirror
canthare|双耳高脚杯|Kantharos
amphorisque|小双耳瓶|Amphoriskos
élément de figurine|小塑像部件|Part of a figurine
jeton de comptabilité|计数筹码|Counting token
élément de collier|项链部件|Necklace element
péliké|梨形双耳罐|Pelike
panneau de briques|砖板|Brick panel
flacon|小瓶|Flask
revêtement de porte|门饰面板|Door facing
ostracon figuré|带图陶片或石片|Figured ostracon
brique|砖|Brick
lampe|灯|Lamp
brique décorative|装饰砖|Decorative brick
tessère|筹牌|Tessera
plaque|饰板|Plaque
stamnos|双耳贮藏罐|Stamnos
placage de meuble|家具贴面|Furniture veneer
tétradrachme|四德拉克马币|Tetradrachm
coupelle|小碟|Small dish
applique|贴饰|Appliqué
monnaie|钱币|Coin
urne|瓮|Urn
bouton|钮扣|Button
askos|皮囊形壶|Askos
antéfixe|瓦当|Antefix
vase canope|内脏罐|Canopic jar
sarcophage|石棺|Sarcophagus
papyrus documentaire|纸莎草文书|Documentary papyrus
masque|面具|Mask
tête|头像|Head
buste|半身像|Bust
peinture|绘画|Painting
portrait|肖像|Portrait
montre ronde|圆形表|Round watch
fauteuil|扶手椅|Armchair
chaise|椅子|Chair
tapisserie|挂毯|Tapestry
tasse|杯|Cup
assiette|餐盘|Plate
coffret|小匣|Casket
coffre|箱|Chest
boîte|盒|Box
tabatière|鼻烟盒|Snuffbox
couvercle|盖|Lid
table|桌|Table
commode|抽屉柜|Chest of drawers
console|靠墙桌|Console table
pendule|座钟|Clock
médaille|纪念章|Medal
croix|十字架|Cross
reliquaire|圣物匣|Reliquary
autoportrait|自画像|Self-portrait
`)
const materials = table(`
argile|黏土|Clay
bronze|青铜|Bronze
terre cuite|陶土|Terracotta
huile sur toile|布面油画|Oil on canvas
calcaire|石灰岩|Limestone
marbre|大理石|Marble
bois|木|Wood
or|金|Gold
céramique|陶瓷|Ceramic
argent|银|Silver
huile sur bois|木板油画|Oil on wood
faïence siliceuse|硅质釉陶|Siliceous faience
verre|玻璃|Glass
pierre|石材|Stone
cuivre|铜|Copper
faïence|釉陶|Faience
albâtre|雪花石膏|Alabaster
alliage cuivreux|铜合金|Copper alloy
émail peint|画珐琅|Painted enamel
albâtre égyptien|埃及雪花石|Egyptian alabaster
stéatite|滑石|Steatite
ivoire d'éléphant = défense d'éléphant|象牙|Elephant ivory
silex|燧石|Flint
vermeil = argent doré|银镀金|Gilt silver
cristal de roche|水晶|Rock crystal
porcelaine tendre|软质瓷|Soft-paste porcelain
coquillage = coquille|贝壳|Shell
cristal|水晶|Crystal
diorite|闪长岩|Diorite
grès|砂岩或炻器|Sandstone or stoneware
agate|玛瑙|Agate
cornaline|红玉髓|Carnelian
porcelaine dure|硬质瓷|Hard-paste porcelain
grauwacke|杂砂岩|Greywacke
métal|金属|Metal
os|骨|Bone
pierre calcaire|石灰岩|Limestone
basalte|玄武岩|Basalt
ivoire|象牙|Ivory
albâtre gypseux|石膏质雪花石|Gypsum alabaster
hématite|赤铁矿|Hematite
plomb|铅|Lead
laiton|黄铜|Brass
lapis lazuli|青金石|Lapis lazuli
porcelaine|瓷|Porcelain
serpentine|蛇纹石|Serpentine
lapis-lazuli|青金石|Lapis lazuli
plâtre|石膏|Plaster
céramique siliceuse à glaçure|施釉硅质陶器|Glazed siliceous ceramic
huile sur métal|金属板油画|Oil on metal
acier|钢|Steel
chlorite|绿泥石|Chlorite
bitume|沥青|Bitumen
jaspe|碧玉|Jasper
brèche|角砾岩|Breccia
fer|铁|Iron
fritte|熔块|Frit
marbre blanc|白色大理石|White marble
argile = argileuse|黏土|Clay
noyer|胡桃木|Walnut
papyrus|纸莎草|Papyrus
`)
const collections = table(`
Département des Antiquités grecques, étrusques et romaines|希腊、伊特鲁里亚与罗马古物|Greek, Etruscan and Roman Antiquities
Département des Objets d'art du Moyen Age, de la Renaissance et des temps modernes|装饰艺术|Decorative Arts
Département des Antiquités orientales|古代近东文物|Near Eastern Antiquities
Département des Antiquités égyptiennes|古埃及文物|Egyptian Antiquities
Département des Peintures|绘画|Paintings
Département des Sculptures du Moyen Age, de la Renaissance et des temps modernes|雕塑|Sculptures
Département des Arts de l'Islam|伊斯兰艺术|Islamic Art
Département des Arts de Byzance et des Chrétientés en Orient|拜占庭与东方基督教艺术|Byzantine and Eastern Christian Art
Musée national Eugène-Delacroix|德拉克洛瓦国家博物馆|Musée national Eugène-Delacroix
Sculptures des jardins|花园雕塑|Garden sculpture
Service de l'Histoire du Louvre|卢浮宫历史|History of the Louvre
`)
export const departments = Array.from(collections.keys())
const dims = table(`
Hauteur|高|Height
Largeur|宽|Width
Profondeur|深|Depth
Epaisseur|厚|Thickness
Longueur|长|Length
Poids|重|Weight
Diamètre|直径|Diameter
`)
const fr = (s) => s.trim().toLowerCase().replaceAll('’', "'")
export function category(w) {
  const raw = fr(w.kind || w.title)
  const kind = types.get(raw.split(/[;(]/)[0].trim())
  if (kind && /\bfragment\b/.test(raw)) return [kind[0] + '残片', kind[1] + ' fragment']
  return kind
}
export const collectionLabel = (w) => collections.get(w.department) || [w.department, w.department]
export const material = (w) =>
  materials.get(
    fr(w.material)
      .replace(/^(matériau|technique)\s*:\s*/, '')
      .split(/[,;(]|\s+(?:technique|matériau|couleur|décor)\s*:/)[0]
      .trim(),
  )
export function dimensionLabel(k, tr) {
  return tr(dims.get(k) || [k, k])
}
export function dating(w, t) {
  const years = w.years.filter((y) => Number.isInteger(y) && y !== 0)
  if (!years.length) return ''
  const year = (y) => (y < 0 ? t('公元前 ' + -y + ' 年', -y + ' BC') : t(y + ' 年', 'AD ' + y))
  const [a, b] = years
  return b && a !== b ? year(a) + t('至', ' – ') + year(b) : year(a)
}
export function bay(location, t) {
  const txt = location.replace(/\s+/g, ' ')
  if (/hors vitrine/i.test(txt)) return t('柜外陈列', 'Outside cases')
  const apollo = txt.match(/vitrine (centrale|murale|table) (\d+)/i)
  if (apollo) {
    const group = {
      centrale: t('中央柜', 'Central case'),
      murale: t('壁柜', 'Wall case'),
      table: t('桌柜', 'Table case'),
    }
    return group[apollo[1].toLowerCase()] + ' ' + apollo[2]
  }
  if (txt.endsWith('vitrine Ancien Régime')) return t('王室珠宝 · 旧制度时期', 'Crown jewels · Ancien Régime')
  if (txt.endsWith('vitrine Empire')) return t('王室珠宝 · 帝国时期', 'Crown jewels · Empire')
  if (txt.endsWith('vitrine 1800-1850')) return t('王室珠宝 · 1800–1850', 'Crown jewels · 1800–1850')
  const part = txt.match(/\bVitrine\s+((?:ge\s*)?\d+(?:\.\d+)?(?:\s*[a-h]\b)?(?:\s*bis)?)/i)?.[1]
  if (part) return t('展柜 ', 'Case ') + part
  const table = txt.match(/\bTable (\d+)/i)?.[1]
  if (table) return t('展台 ', 'Table ') + table
  if (txt.includes('Vestibule')) return t('前厅', 'Vestibule')
  if (txt.includes('Salle des Etats')) return t('国家厅主厅', 'Main gallery')
  if (txt.includes('1ère travée')) return t('第一开间', 'First bay')
  if (txt.includes('2e travée')) return t('第二开间', 'Second bay')
  if (txt.includes('Partie médiane')) return t('庭院中层', 'Middle terrace')
  if (txt.includes('Partie basse')) return t('庭院下层', 'Lower terrace')
  if (txt.endsWith(' - RDC')) return t('庭院地面层', 'Ground level')
  if (txt.includes('Tribune')) return t('看台区', 'Tribune')
  return ''
}

// Context applies to the object class, not an unsupported claim about a particular object's provenance or use.
const contexts = table(`
sceau cylindre|圆筒印章可以在软泥上滚动。印面上一圈的凹刻纹样会在泥面上展开成一幅连续的图像。|A cylinder seal could be rolled over soft clay. The designs cut around its surface would unfold as a continuous image.
amphore|双耳罐因器身两侧的把手而得名。比较罐颈的长短和肩部的弧线，可以看出不同器形的区别。|Amphoras take their name from the two handles on either side. Look at the length of the neck and the curve of the shoulders to distinguish shapes.
œnochoé|这种壶通常用来斟酒。把手与壶嘴相对，壶口常做成三叶形，让液体从一侧流出。|An oinochoe was a jug for pouring wine. The handle sits opposite the lip, which was often pinched into a trefoil to direct the flow.
aryballe|古希腊运动员常用这种小瓶盛油。圆鼓的瓶身能容纳液体，细小的开口让油慢慢流出。|Greek athletes often used these small flasks for oil. A rounded body held the liquid and a narrow opening slowed the flow.
cratère|古希腊宴饮时，人们在调酒缸中把酒和水混合。宽大的开口方便舀出混合后的酒。|At Greek drinking parties, wine and water were mixed in a krater. The broad opening made it easier to ladle out the mixture.
lécythe|细颈油瓶用于盛油，狭窄的瓶口便于控制用量。这类器物也常见于古希腊的墓葬中。|A lekythos held oil. Its narrow mouth controlled how much was poured. These vessels also appear in ancient Greek burials.
hydrie|三耳水罐的两只横向把手便于提起罐身，第三只纵向把手用来倾倒。|A hydria carried water. Two horizontal handles helped lift the vessel and a third, vertical handle helped tilt it for pouring.
serviteur funéraire momiforme|古埃及人将这类小人像随葬，相信在来世被召去劳作时，俑可以代替墓主人应召。|Ancient Egyptians placed shabtis in tombs in the belief that the figures would answer a call to work in the next life on behalf of the deceased.
alabastre|这种小瓶常用来保存香油。器名指瓶子的形制，因此同一类瓶子也可以由不同材料制成。|These small flasks often held scented oil. The name describes a vessel shape, so examples can be made of different materials.
orthostate|这类石板竖直安装在墙脚。在带有浮雕的建筑中，相邻石板的画面常常连成一幅长卷。|Orthostats stood upright along the base of a wall. In buildings with carved reliefs the scenes could continue across adjacent slabs.
fibule|扣针用针尖穿过织物，再把针尖固定在扣座上。弓形部分既能容纳布料，也为装饰留出了空间。|A fibula fastened cloth by securing the end of a pin in a catch. Its bow left space for folds of fabric and for decoration.
pyxis|古希腊的圆盒通常带盖，可以存放首饰或化妆用品。观察盖与盒身的边缘，可以看出两者如何套合。|A pyxis was usually a lidded box for small items such as jewellery or cosmetics. The rims show how the lid fitted the body.
vase canope|古埃及人用此类容器保存制作木乃伊时取出的内脏。不同形制的罐盖常与守护神有关。|Canopic jars held organs removed during Egyptian mummification. The forms of their lids often refer to protective deities.
`)
export function introduction(w, t, tr) {
  const key = fr(w.kind).split(/[;(]/)[0].trim()
  const context = contexts.get(key)
  if (context) return tr(context)
  const dept = tr(w.group)
  const [measure] = w.dims
  const size = measure && dimensionLabel(measure[0], tr)
  const origin = w.origin.replace(/^Lieu de création\s*:\s*/, '')
  const object = w.type ? tr(w.type) : t('藏品', 'Work')
  const intro = t(
    '这件' + object + '属于卢浮宫的' + dept + '收藏。',
    'This ' + object.toLowerCase() + ' belongs to the Louvre’s ' + dept + ' collection.',
  )
  const details =
    origin && origin.length < 90
      ? t('制作地为' + origin + '。', 'Its place of production is ' + origin + '.')
      : measure
        ? t('作品' + size + ' ' + measure[1] + '。', 'Its ' + size.toLowerCase() + ' is ' + measure[1] + '.')
        : ''
  return intro + (details ? ' ' + details : '')
}
