// Short bilingual labels from the Louvre's accessible room index. The original
// French heading stays with the plan record and is searchable in both languages.
export const names = {
  200538: ['古戎圆厅', 'Rotonde Goujon'],
  200342: ['亨利四世楼梯', 'Henri IV Staircase'],
  199369: ['大臣楼梯', 'Minister’s Staircase'],
  198805: ['荣誉楼梯', 'Grand Staircase'],
  198804: ['科尔贝尔楼梯', 'Colbert Staircase'],
  165627: ['北楼梯平台', 'North landing'],
  165624: ['南楼梯平台', 'South landing'],
  232197: ['叙利亭平台', 'Sully Pavilion'],
  292042: ['马赛克与织物', 'Mosaics and textiles'],
  296708: ['近东文物专题', 'Near Eastern displays'],
}
function series(start, rows) {
  for (const [i, row] of rows.trim().split('\n').entries()) if (row !== '-') names[start + i] = row.split('|')
}
series(
  100,
  `
马利庭院南部|South of Cour Marly
黎塞留长廊|Galerie Richelieu
-
雕塑专题|Sculpture displays
吉拉尔东地下厅|Girardon Crypt
-
陶塑前厅|Terracotta vestibule`,
)
series(
  130,
  `
叙利南圆厅|Sully South Rotunda
叙利北圆厅|Sully North Rotunda
叙利地下厅|Sully Crypt
-
建筑模型厅|Model room
-
圣路易北厅|Saint Louis North
圣路易南厅|Saint Louis South`,
)
series(
  161,
  `
触觉雕塑厅|Tactile gallery
研习厅二|Study gallery II
德拉罗比亚工坊|Della Robbia workshop
西班牙雕塑|Spanish sculpture
英格兰|England
美丽圣母厅|Beautiful Madonnas
研习厅三|Study gallery III
晚期哥特式|Late Gothic
晚期哥特式|Late Gothic
前古典希腊|Pre-Classical Greece
希腊铭文|Greek inscriptions
严谨风格平台|Severe Style landing`,
)
series(
  185,
  `
伊斯兰艺术 632–1000|Islamic Art 632–1000
伊斯兰艺术 1250–1800|Islamic Art 1250–1800
伊斯兰艺术 1000–1250|Islamic Art 1000–1250`,
)
series(
  200,
  `
埃斯塔热尔门|Estagel Gate
克吕尼与罗马式雕塑|Cluny and Romanesque art
圣但尼与哥特式起源|Saint-Denis
沙特尔的哥特式雕塑|Chartres
鲁瓦约蒙|Royaumont
莫比松|Maubuisson
布朗什朗德|Blanchelande
哥特式卧像|Gothic effigies
叶饰人面像|Foliate head
列日的让|Jean de Liège
菲利普·波墓|Tomb of Philippe Pot
让·科隆布|Jean Colombe
圣婴公墓的死神|Death of Saint-Innocent
让·古戎|Jean Goujon
风格主义雕塑|Mannerist sculpture
利吉耶·里希耶|Ligier Richier
弗朗克维尔|Pierre Francqueville
兑换桥纪念碑|Pont au Change
昂吉耶与萨拉赞|Anguier and Sarazin
学院小画廊|Academy gallery
卡菲耶与皮加勒|Caffieri and Pigalle
帕茹与布沙东|Pajou and Bouchardon
法尔科内与乌东|Falconet and Houdon
克洛迪翁|Clodion
18 世纪墓葬雕塑|Funerary monuments
肖代与新古典主义|Chaudet
巴里与浪漫主义|Barye
-
美索不达米亚|Mesopotamia
-
叙利亚北部|Northern Syria
苏萨古城|Ancient Susa
苏西亚纳与伊朗高原|Susiana and Iran
迦太基与塔尼特圣所|Carthage and the sanctuary of Tanit
马里古城|Mari
早期美索不达米亚|Early Mesopotamia
新石器时代至早王朝|Neolithic to Early Dynastic`,
)
series(
  300,
  `
古代塞浦路斯|Ancient Cyprus
乌加里特与比布鲁斯|Ugarit and Byblos
叙利亚内陆|Inland Syria
巴勒斯坦与外约旦|Palestine and Transjordan
中埃兰时期|Middle Elamite period
伊朗与巴克特里亚|Iran and Bactria
铁器时代的伊朗|Iron Age Iran
大流士一世王宫|Palace of Darius I
大流士一世王宫|Palace of Darius I
波斯波利斯与苏萨|Persepolis and Susa
伊朗与黎凡特|Iran and the Levant
比布鲁斯与西顿|Byblos and Sidon
腓尼基诸王国|Phoenician kingdoms
地中海的腓尼基人|Phoenician influence
古代阿拉伯|Ancient Arabia
商队之城|Caravan cities
塞浦路斯|Cyprus
神祇与魔法|Gods and magic
动物与神祇|Animals and gods
亡灵书|Book of the Dead
墓葬|Tombs
石棺|Sarcophagi
木乃伊|The mummy
奥西里斯地下厅|Crypt of Osiris
神庙|The temple
祭祀礼拜堂|Chapels
-
神庙北庭|North temple court
神庙南庭|South temple court
休闲生活|Leisure
服饰与珠宝|Personal adornment
住宅与家具|House and furniture
畜牧与渔猎|Herding and hunting
田间劳作|Agriculture
材料与工艺|Materials and techniques
文字与书吏|Writing and scribes
尼罗河|The Nile
古埃及专题|Egyptian displays
-
托勒密王朝|Ptolemaic world
小亚细亚的希腊艺术|Greeks in Asia Minor
希腊北部|Northern Greece
意大利南部|Southern Italy
祭献与丧葬纪念物|Votive and funerary art
古典与希腊化艺术|Classical Greek art
-
祭献与丧葬纪念物|Votive and funerary art
狄安娜厅|Salle de Diane
女像柱厅|Salle des Caryatides`,
)
series(
  400,
  `
托瓦尔森长廊|Thorvaldsen Gallery
巴洛克与洛可可|Baroque and Rococo
巴洛克与洛可可|Baroque and Rococo
-
德农平台|Denon Landing
骑术厅|Salle du Manège
达鲁长廊|Galerie Daru
奥林匹亚|Olympia
战神圆厅|Mars Rotunda`,
)
series(
  501,
  `
查理曼|Charlemagne
叙热|Suger
让娜·德夫勒|Jeanne d’Évreux
查理五世权杖|Charles V’s sceptre
瓦朗斯走廊|Valence corridor
圣阿纳托尔|Saint Anatoile
马克西米连狩猎挂毯|Hunts of Maximilian
繁花挂毯|Millefleurs
拉卡德|Larcade
路易十二|Louis XII
里乔|Riccio
德拉托雷|Della Torre
奖章厅|Medals
埃涅阿斯纪画师|Master of the Aeneid
弗朗索瓦一世|Francis I
-
法国锡釉陶廊|French maiolica
索瓦若|Sauvageot
埃菲亚|Effiat
亨利四世|Henry IV
贝尔纳·帕利西|Bernard Palissy
阿尔科纳蒂·维斯孔蒂|Arconati Visconti
圣灵骑士团厅|Order of the Holy Spirit
圣灵骑士团|Order of the Holy Spirit
亨利三世|Henry III
詹博洛尼亚圆厅|Giambologna Rotunda
阿道夫·罗斯柴尔德|Adolphe Rothschild
查理五世|Charles V
莱奥纳尔·利莫赞|Léonard Limosin
亨利二世|Henry II
保罗·加尼耶|Paul Garnier
黎塞留咖啡厅东侧|Café Richelieu East
黎塞留咖啡厅中部|Café Richelieu Centre
黎塞留咖啡厅西侧|Café Richelieu West
拿破仑三世套房|Napoleon III Apartments
拿破仑三世套房|Napoleon III Apartments
罗斯柴尔德收藏|Rothschild Collection
拿破仑三世套房|Napoleon III Apartments
拿破仑三世套房|Napoleon III Apartments
前厅|Antechamber
引廊|Entrance gallery
梯也尔收藏|Thiers Collection
家庭客厅|Family drawing room
-
剧场客厅|Theatre Salon
露台客厅|Terrace Salon
小餐厅|Small dining room
-
套房走廊|Corridor
埃莉斯·多纳-梯也尔|Élise Dosne-Thiers
德尔杜卡|Del Duca
雅各布-德马尔泰|Jacob-Desmalter
瓦拉迪耶|Valadier
布龙尼亚尔|Alexandre Brongniart
比耶内|Biennais
雷卡米耶夫人卧室|Madame Récamier’s room
雅各布兄弟|Jacob Brothers
国王寝宫|King’s bedroom
路易十八|Louis XVIII
克洛德·奥特|Claude Ott
奥尔良公爵|Duke of Orléans
奥尔良的玛丽|Marie d’Orléans
舍纳瓦尔|Chenavard
内穆尔公爵|Duke of Nemours`,
)
series(600, `礼拜堂|Chapel`)
series(
  605,
  `
尼亚尔科斯|Stavros Niarchos
夏古里|Chagoury
伊萨克·德·卡蒙多|Isaac de Camondo
维尔马雷府小室|Villemaré-Dangé
兰道厅|Salle Landau
玛丽·莱什琴斯卡厅|Salle Marie Leszczynska
让－弗朗索瓦·厄本厅|Salle Jean-François Oeben
洛可可装饰|Rocaille
中国风小室|Chinese cabinet
路易十五长廊|Louis XV Gallery
拉丰|L. Lafon
皮拉内西|Piranesi
路易十四至十六|Louis XIV to Louis XVI
布勒特伊|Breteuil
格罗格夫妇小室|Grog-Carven cabinet
里亚希|Djahangir Riahi
吕伊讷通道|Luynes passage
仪典卧室|State bedroom
施利希廷长廊|Schlichting Gallery
罗贝尔-约瑟夫·奥古斯特|Robert-Joseph Auguste
盖朗-爱马仕|Guerrand-Hermès
大卫-韦尔家族|David-Weill
王后长廊|Marie Antoinette Gallery
王后小室|Marie Antoinette’s cabinet
格罗格夫妇收藏|Grog-Carven
土耳其风格小室|Turkish cabinet
路易十六|Louis XVI
玛丽·安托瓦内特|Marie Antoinette
涅伽达文化|Naqada period
早王朝时期|Early Dynastic period
-
中王国时期|Middle Kingdom
新王国的开端|Early New Kingdom
阿肯那顿时期|Akhenaten
图坦卡蒙及其继承者|Tutankhamun
图坦卡蒙及其继承者|Tutankhamun
拉美西斯时代|Ramesside period
拉美西斯时代|Ramesside period
公元前一千纪的埃及|First millennium BC
末代法老与克娄巴特拉|The last pharaohs
列柱厅|Hall of Columns
希腊陶俑|Greek terracottas
希腊陶俑|Greek terracottas
希腊陶俑|Greek terracottas
克拉拉克厅|Clarac
克拉拉克前厅|Clarac vestibule`,
)
series(
  660,
  `
七壁炉厅|Seven Fireplaces
玻璃器厅|Glass gallery
亨利二世|Henry II
会议厅|Salle des Séances`,
)
series(
  704,
  `
阿波罗长廊圆厅|Apollo Rotunda
-
佩西耶与方丹厅|Percier and Fontaine
迪沙泰尔厅|Duchâtel
方形厅|Salon Carré
七米厅|Salle des Sept Mètres
-
-
-
英国与美国绘画|Britain and the US
贝斯特吉收藏|Beistegui Collection
展厅通道|Gallery passage
大画廊|Grande Galerie
萨尔瓦托·罗萨|Salvator Rosa
皮亚泽塔厅|Piazzetta
戈雅厅|Goya`,
)
series(
  800,
  `
北欧绘画|Northern European art
-
佛兰德斯大型绘画|Flemish grand painting
约 1600 年的佛兰德斯|Flanders around 1600
待归还绘画|Awaiting restitution
待归还绘画|Awaiting restitution
小幅架上绘画|Cabinet paintings
约 1600 年的佛兰德斯|Flanders around 1600
约 1600 年的佛兰德斯|Flanders around 1600
16 世纪德国绘画|16th-century Germany
老卢卡斯·克拉纳赫|Lucas Cranach the Elder
安特卫普绘画|Antwerp
南尼德兰绘画|Southern Netherlands
约 1550 年的尼德兰|Netherlands c. 1550
人文主义与宗教改革|Humanism and Reform
北尼德兰绘画|Northern Netherlands
北欧绘画|Northern European art
母题与变奏|Models and variations
商人与绘画|Art for merchants
科隆绘画|Painting in Cologne
法兰西王国绘画|Kingdom of France
地方艺术中心|Regional art centres
肖像画|Portraits
枫丹白露第一画派|First Fontainebleau School
枫丹白露第二画派|Second Fontainebleau School
-
尼古拉·普桑|Nicolas Poussin
克洛德·洛兰|Claude Lorrain
路易十三时期画家|Artists of Louis XIII
路易十三时期绘画|France under Louis XIII
瓦朗坦·德·布洛涅|Valentin de Boulogne
临时展陈|Temporary displays
15 世纪的普罗旺斯|Provence, 1450–1500
普罗旺斯的艺术复兴|Artistic revival in Provence
公爵的艺术赞助|Ducal patronage
14 世纪绘画|14th-century painting
荷兰风景画|Dutch landscapes
雷斯达尔及其时代|Jacob van Ruisdael
弗兰斯·波斯特|Frans Post
莱顿风俗画|Genre painting in Leiden
静物画|Still life
乌得勒支与多德雷赫特|Utrecht and Dordrecht
通道|Passage
肖像画|Portraiture
伦勃朗及其时代|Rembrandt and his circle
荷兰与意大利|Holland and Italy
弗兰斯·哈尔斯|Frans Hals
通道|Passage
雅各布·约尔丹斯|Jacob Jordaens
建筑景观画|Architectural views
安东尼·凡·戴克|Anthony van Dyck
荷兰风情画|Dutch scenes
荷兰风情画|Dutch scenes
安东尼·凡·戴克|Anthony van Dyck
佛兰德斯风景画|Flemish landscapes
彼得·保罗·鲁本斯|Peter Paul Rubens
鲁本斯草图|Rubens sketches
小大卫·特尼尔斯|David Teniers the Younger
通道|Passage
佛兰德斯与荷兰|Flanders and Holland
佛兰德斯、荷兰与俄国|Flanders, Holland, Russia
荷兰与比利时|Holland and Belgium
斯堪的纳维亚|Scandinavia
德国、俄国与瑞士|Germany, Russia, Switzerland
德国与奥地利|Germany and Austria`,
)
series(
  902,
  `
公主捐赠收藏|Princess’s bequest
里昂夫妇捐赠收藏|Lyon Collection
专题陈列|Special displays
专题陈列|Special displays
专题陈列|Special displays
专题陈列|Special displays
祭坛画|Altarpieces
宗教敬礼画|Devotional paintings
圣布鲁诺生平|Life of Saint Bruno
阿提卡主义|Atticism
拉图尔与勒南兄弟|La Tour and the Le Nains
菲利普·德·尚帕涅|Philippe de Champaigne
夏尔·勒布伦|Charles Le Brun
让·茹弗内|Jean Jouvenet
路易十四时期画家|Artists of Louis XIV
安托万·华托|Antoine Watteau
拉卡兹收藏|La Caze Collection
路易十五时期画家|Artists of Louis XV
让-西梅翁·夏尔丹|Jean-Siméon Chardin
风俗画|Genre painting
-
母鸡走廊|Couloir des Poules
让·雷斯图|Jean Restout
18 世纪粉彩画|18th-century pastels
18 世纪粉彩画|18th-century pastels
弗朗索瓦·布歇|François Boucher
狄德罗时代的画家|Diderot’s painters
弗拉戈纳尔|Fragonard
于贝尔·罗贝尔|Hubert Robert
于贝尔·罗贝尔|Hubert Robert
让-巴蒂斯特·格勒兹|Jean-Baptiste Greuze
维热-勒布伦|Élisabeth Vigée Le Brun
历史画|History painting
雅克-路易·大卫|Jacques-Louis David
瓦朗谢讷|Pierre de Valenciennes
轶事风俗画|Anecdotal painting
路易-莱奥波尔德·布瓦伊|Louis-Léopold Boilly
如画的意大利|Picturesque Italy
安格尔厅|Jean Auguste Ingres
泰奥多尔·籍里柯|Théodore Géricault
欧仁·德拉克洛瓦|Eugène Delacroix
泰奥多尔·夏塞里奥|Théodore Chassériau
泰奥多尔·卢梭|Théodore Rousseau
莫罗-内拉东收藏|Moreau-Nélaton Collection
浪漫主义的田园与戏剧|Romantic idyll and drama
科罗装饰浴室|Corot’s bath room
法国风景画|French landscapes
莫罗-内拉东收藏|Moreau-Nélaton Collection
莫罗-内拉东收藏|Moreau-Nélaton Collection
蒂埃里收藏|Thiéry Collection
卡米耶·科罗|Camille Corot`,
)
