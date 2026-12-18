# 卢浮宫全馆模型资料与陈列依据

[展厅登记表](reports/Louvre-rooms.csv) 可按图区编号回查楼层、馆翼、原文厅名、馆方实景照片、署名和原始链接。[藏品位置表](reports/Louvre-art.csv) 给出 1,479 件选件的馆藏档案、图像授权、尺寸、模型中心坐标及陈列参考。表内的档案修订日期指数据源版本。这两张表和[展位待核对表](reports/Louvre-pending.csv)可用 `npm run registers` 重新导出。资料核对日期为 2026-12-13 至 2026-12-16。

## 648 厅希腊陶俑

[展厅调查](research/README.md#648-厅古风及古典时期希腊陶俑调查)以 1_115 图区、2010 年 [AD100387](https://collections.louvre.fr/media/room_image/AD100387.jpg) 和 2017 年 [Tangopaso 厅照](https://commons.wikimedia.org/?curid=63070879) 为据。另见[柜位观测点](research/648-shelves.csv)、[逐条核对表](research/648-audit.csv)、[图址及署名](research/648-images.csv)、[离线文件清单](research/648-plates.csv)。MOSSOT 拍摄的[东拱门](https://commons.wikimedia.org/?curid=19062535)及[弧顶与主画](https://commons.wikimedia.org/?curid=19062533)按 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) 缩小，另一张[朱庇特细部](https://commons.wikimedia.org/?curid=19062532)属公有领域。SpirosK photography 的[弧顶画](https://commons.wikimedia.org/?curid=37419345)与[金底小天使](https://commons.wikimedia.org/?curid=37419347)按 [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) 缩小，前者还在场景中截取画芯。以上署名来自 Wikimedia Commons。馆方图片保留其自身署名，供内部查阅。

## 647 厅陶器与游戏用具

[展柜位置调查](research/README.md#647-厅陶器与游戏用具的柜位核对)将 1_114 图区、馆方 2013 年 BO130018 与 2017 年反向照片对应。馆方档案变动见[逐件表](research/647-audit.csv)，图像来源见[新旧地址和署名](research/647-images.csv)与[本地图版](research/647-plates.csv)。[6 处柜内标记](research/647-shelves.csv)来自 Tangopaso 的公有领域照片。2018 年的[拱券照片](https://commons.wikimedia.org/?curid=68406822)由 Zakarie Faibis 拍摄，按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 缩小显示。2025 年天花细部由 Phyrexian 拍摄，属公有领域。卢浮宫图片保留原署名，供项目内部查阅。

## 646 厅希腊陶俑

[陈列与装饰研究](research/README.md#646-厅希腊陶俑的历史柜位调查)使用 1_113 图区和现场照片核对。皮科的天顶画和弗拉戈纳尔的八幅灰调画分别按组登记。19 件柜内作品按[照片坐标](research/646-shelves.csv)对应历史柜位。详细出处见[新旧馆藏记录](research/646-audit.csv)、[馆方图址与署名](research/646-images.csv)和[离线图版清单](research/646-plates.csv)。2012 年 SpirosK photography 的实景照片按 [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) 缩小显示，图上按钮由导览叠加。馆藏图片仍按各自署名和使用条件供个人或团队内部查阅。

## 645 厅列柱厅

[图纸、照片与陈列年代](research/README.md#645-厅列柱厅的两期陈列)按 1_133 图区与 2024 年馆方照片 AE240817 核对。天顶画与三座独立展柜可直接点选。早期照片中的首饰仅在照片内设置入口。全厅的[馆藏号和位置变更](research/645-audit.csv)、[本地图片来源与署名](research/645-plates.csv)和[历次馆图链接](research/645-images.csv)按 ARK 关联。馆藏图片保留各自权利声明，使用范围仍为个人与团队内部查阅。

## 维护资料与游览内容

独立的[展品位置复核页](Louvre-maintenance.html)、本文件、[作品位置表](reports/Louvre-art.csv) 和 [实景与模型对照册](Louvre-comparison.pdf) 保留用于后续复核的推断、尺寸误差、照片年份和场景差异。误差值是用于重建的经验范围，不能当作测量置信区间。浏览器应用只读取作品内容、导航与署名。位置备注的代码在 `scripts/evidence.mjs`，由登记表和对照册脚本调用。作品说明、展厅实景、帮助和观赏点地图不输出这些维护备注。

## 档案数据和展柜归属

- 文字来源为 [Musée du Louvre 馆藏数据库](https://collections.louvre.fr/)，经 [Agathe1489/Louvre-ARK](https://huggingface.co/datasets/Agathe1489/Louvre-ARK) 保存的 2025 年 6 月历史快照。此为第三方镜像。下载的 `louvre_data.jsonl` 共 1,049,539,092 字节，SHA-256 为 `0390fcc3f456bbd4bc9b8eeacd01dc4a4eb7a96f86a7c6e12a15c13b1c44b5f2`。重建脚本在校验后才写入结果。单件出处为表内 ARK 永久链接。记录的修订时间和展厅原文可在 [展厅档案表](reports/Louvre-archive.csv) 核查。
- 250,769 个不同 ARK 均收录在 `public/catalog/`。按 ARK 末三位之前的前缀分成 510 份 gzip 文件，保留每条的 44 个原始字段和子项。源数据字段的尾部空格也保留，例如 `modified `。无独立室内坐标或三维网格。每个 ARK 可以定位到一条馆藏档案，一条档案可能记录一组物品。
- [字段统计](Louvre-fields.xlsx)列出字段覆盖、各部门计数和五条实例。[全量索引](Louvre-inventory.zip)提供 17 列 CSV，含馆方永久链接、法文原文、位置类别及首图链接。字段的统计标准是非空值，布尔字段的真、假均计入。243,158 条有图片，123,118 条有至少两条图片记录，229,322 条有测量记录，185,342 条有描述。尺寸项目可能只有重量、直径、长度或带附件值。
- 展厅字段为空的 219,617 条通过 `catalog/search.json.gz` 补入全馆检索。其中 200,851 条的 `currentLocation` 是 `non exposé`。余下 18,766 条归为其他位置，可能指向分馆、借展、寄存地或馆外机构。按当时的原文分类，不据此判断现状，也不生成虚拟展位。完整详情可浏览来源、题记、保管情况、展览及参考文献等有内容的段落。选择页面按需打开原始分区，仅缓存最近几份解析记录。
- 展厅检索单独索引了 `room` 非空的 31,152 个不同 ARK。它们涉及 1,998 组展厅和位置表述。能匹配楼层图区的记录共 30,841 条，分属 380 个图区。另有 311 条没有可靠的图区对应，涉及拿破仑厅、旧厅号、宫殿外部、巴林特展等。馆方文字中共有 22,701 条可识别出数字展柜号，不能由编号推导柜子在室内的平面坐标或推断柜内排列。
- `number` 和 `name` 分别表示同馆翼同层的唯一厅号或原名匹配。227 与 227 bis 依馆方 ID 分开。`terrace` 用于 102、105 的 RDC 平台。`planLevel` 用于 323 的奥西里斯地窖和分层合图的 186、187，其中 186 依部门区分。其余记为 `unmapped`，在游览界面归入“其他展厅”。例如 230 厅巴林专题与现行目录名不符，保留原文，不直接转挂到叙利亚展区。
- 精选 1,087 件中有 1,031 个 ARK 也在有展厅字段的记录内。这 1,031 件中有 93 件的展厅字段与较新记录有差异，差异标记保存在维护表。作品导读和尺寸优先使用核实后的精选资料。档案页面保留历史展厅归属，展厅目录标明 2025 年 6 月。
- [条款](https://collections.louvre.fr/en/page/cgu) 中的 Etalab 开放许可适用于条目文字。题名、技法、原位置等保留法文。展厅索引整理空白并截取前 1,500 字，单件页使用完整描述。按词表识别 13,679 条器类及 25,947 条材料或技法，其他内容沿用原文。图像权利另计，展厅子集有 31,001 条含馆方图像，151 条无图。检索用的简表保留前四图，单件页可访问全部图像记录。全库共 542,022 条图像记录，同一作品可能有多种拍摄角度。未自动下载整库图片，外部链接并未逐一测试。点击按钮时由访客浏览器请求对应图片，失败时可打开馆方条目。

## 逐厅盘点规则

`scripts/audit.mjs` 按 ARK 和模型图区编号同时匹配。只匹配到柜号、厅号或仅收入图录的作品保留在待核对表。其中 1,442 行可关联已建模展柜，1,379 条标为“已定位展柜，待核柜内位置”，63 条标为“已定位历史展柜，复查展陈变更”。另有 491 件可确认历史柜号但无法确定柜位。538 个柜内图像点位和 33 件立体展柜选件列入单件匹配数。表内共 29,568 条，含暂时无法对应模型图区的 311 条。分层图上 29,257 条待核对记录中，22,789 条可辨认展柜或分区，29,106 条有本地图片或馆方图片链接。不同字段可能重叠。409 条已列入精选双语图录，其中 51 条在较新记录里的位置有变。列出这些数据是为了核实图像、位置及陈列年份，不能将整组展柜集中摆放在厅中心，也不能据此断定展品今天还在原处。

## 平面与建筑

- [卢浮宫馆藏平面图](https://collections.louvre.fr/en/plan) 的分层源图为 [−1 层及大厅](https://collections.louvre.fr/assets/svg/niveau-1.svg)、[0 层](https://collections.louvre.fr/assets/svg/niveau0.svg)、[1 层](https://collections.louvre.fr/assets/svg/niveau1.svg)、[2 层](https://collections.louvre.fr/assets/svg/niveau2.svg)。四幅图分别有 45、121、170、119 个图区。数字包括跨层庭院、厅号分区、楼梯和平台。455 表示源图的区域数，不能用作独立展厅数量。拿破仑大厅采用 −1 层合图中的中央区域，界面另列为 −2 层。
- [馆方 2026 年 5 月英文导览图](https://api-www.louvre.fr/sites/default/files/2026-05/2026-05_Plan_Louvre_EN.pdf) 第 2 页补充了德农馆 0 层五大洲画廊。对照 1 层 718 厅一带的边线，转描外廓和中部隔断。开放区域按 424、427、433 三个厅号位置近似划分，划分线不会生成墙面。与 719 厅之间用楼层切换点连接。图号以 plan- 开头的记录由本项目生成。0 层由 121 增至 124 个图区，含大厅共 459 个目的地。
- [馆方无障碍目录](https://collections.louvre.fr/en/plan-accessible) 提供 391 个唯一的馆方索引项，其中 381 个带实景照片，10 个为占位图。部分索引同时对应两层空间。程序对没有照片的区域不展示占位图片。按 P 可见原始摄影署名及链接。馆方动态更新的厅号、图示和照片未必属于同一天。
- `scripts/plans.py` 分离平面图的展区矩形、服务通道及深色遮罩，以每图纸单位五个采样点重建墙线和可通行范围。程序填补楼梯符号的细缝，剔除楼上表示金字塔的图标，处理达鲁平台横线。图形处理可能使窄门与实地不同。`src/core/visit.js` 列出的门槛和楼层转换为虚拟参观连接。对于门洞不清楚的 185 与 186、337 与 338 等区段，仅设虚拟切换点。在可见楼梯条带的端部和莫利安楼梯至 403、404 的参观路线上，修复符号留下的短断口。皮热和马利庭院内部以实景照片确认视线可越过露台，未把台阶画成通顶墙，通行时简化为同一标高。
- 平面坐标以 SVG 左上角为原点，向右为 X，向下为 Z。依据 711 厅可见净宽约 26.4 图纸单位与局部模型约 17.8 米，主厅纵深约 48.8 单位与约 30.8 米，反推尺度约为 0.67 和 0.63 米，采用 0.65 米。作为交叉检查，801 厅长墙约 52 单位、即约 33.8 米，能容纳 8 幅 2.95 米宽画和 1 幅 7.27 米宽画，画幅净宽合计 30.87 米。平面误差暂预留约 ±15%，个别图区可能更大。该值为模型容差，未经现场验证。
- 普通图区使用约 9.8 米的统一渲染上界，局部按天窗、拱顶及庭院改变。照片明暗与色温会影响取色结果。层高、檐线、柱式、家具、天光、石材及地面属于示意，尚无逐厅测量，不能给出可靠误差上限。真实装饰以 P 面板原照为准。参考 [马利和皮热庭院](https://www.louvre.fr/en/explore/the-palace/shining-new-light-on-sculpture)、[拿破仑三世套间](https://www.louvre.fr/en/explore/the-palace/the-splendour-of-the-second-empire)、[大画廊](https://www.louvre.fr/en/explore/the-palace/italian-painting-in-perspective) 和 [红厅](https://www.louvre.fr/en/explore/the-palace/think-big)。
- [馆方金字塔专题](https://www.louvre.fr/en/explore/the-palace/a-pyramid-for-a-symbol) 列出约高 21 米、底边 35 米。[金字塔资料](https://en.wikipedia.org/wiki/Louvre_Pyramid) 列出约高 21.6 米。模型采用高 21.6 米、底边 35.4 米的近似几何。大厅地面与玻璃屋顶之间的层差、玻璃格数及楼梯细节简化。
- [Google Arts & Culture 卢浮宫条目](https://artsandculture.google.com/entity/louvre/m04gdr) 和 [科尔萨巴德庭院现场图](https://artsandculture.google.com/asset/sites-éternels-musée-du-louvre-vue-de-la-cour-khorsabad-avec-la-porte-des-taureaux-anonyme-sous-sargon-ii-construit-de-713-à-705-avant-j-c-and-coll-du-musée-du-louvre-département-des-antiquités-orientales/2wEQmZD7fjw5Rg) 提供补充参考，厅号以[卢浮宫 229 厅专题](https://www.louvre.fr/en/explore/the-palace/the-palace-of-sargon-ii)为准。[Google Earth 卢浮宫定位](https://earth.google.com/web/@48.860611,2.337644,41a,1400d,35y,0h,0t,0r) 供外部位置查阅，未从中取得室内坐标或建筑测量值。项目没有打包 Google Earth 的地图、三维瓦片或街景。

## 馆藏档案复核

每一件作品可用登记表中的档案链接核对。链接末尾加 `.json` 可取得馆方结构化记录。`src/catalog/catalogue.json` 保存本次查阅的编号、尺寸、馆方位置原文和修订日期。更新时将按 ARK 编号命名的 JSON 放在本地目录，运行 `python scripts/extract.py 目录` 再运行 `npm test`。测试换算厘米和米，检查所有已填高度、宽度和馆藏号，并逐项比对厅号、楼层和馆翼。

- 对照逐件复查时的馆方档案，1,087 件中有 995 件的厅号、馆翼、楼层均与虚拟馆关联厅相符。77 件标为未展出，3 件调厅，12 件分布在卢浮宫朗斯分馆、巴黎五大洲展厅、阿布扎比、凡尔赛、伦敦、尼姆、巴约讷和克拉科夫。不同年代的展厅照片记录了不同的陈列，不能据此判断实地参观当日能看到哪些作品。
- 635 厅书记员像档案列出第 10 号展柜，照片中可辨坐像和黑色柜架，位置按照片估算。503 厅圣母子像虽有第 30 号柜的记录，尚不能可靠识别照片中的展柜，只在图录中展示。
- [卢浮宫杰作导览](https://api-www.louvre.fr/sites/default/files/2025-09/2025-chefsdoeuvres-ENG-light.pdf) 和 [黎塞留馆寻宝导览](https://api-www.louvre.fr/sites/default/files/2025-09/2025-Richelieu-ENG-ligth.pdf) 提供房间顺序、观赏方向和相对位置。R 中的两条专题路线依此拆分站点。选件与跨厅跳转为本项目设计。
- [Google Arts & Culture 的米兰宫廷女子肖像](https://artsandculture.google.com/asset/portrait-of-an-unknown-woman-incorrectly-known-as-la-belle-ferronniere-leonardo-da-vinci-1452-1519-paris-mus%C3%A9e-du-louvre/tQGQxYg52tKHTg?hl=en) 对应 INV 778。采用 [Commons 标为公有领域的图像](https://commons.wikimedia.org/wiki/File:La_Belle_Ferroni%C3%A8re_-_Google_Arts.jpg)，仅作历史路线资料。

## 陈列核对

以下数值均为经验预留量。图录中的作品高度和宽度来自馆方档案，有带附件尺寸的新增作品以该尺寸作为画框外缘，其余框线、垂直距离及朝向以图像估计。模型坐标仅用于虚拟参观。位置复核页和对照册提供相应参考。

| 展区 | 依据 | 处理方式 |
|---|---|---|
| 700 莫利安厅 | [南墙广角照](https://commons.wikimedia.org/wiki/File:Les_tableaux_magistraux_-_Legros%2C_Gericault_et_autre_Delacroix_-_Mus%C3%A9e_du_Louvre_%284388821245%29.jpg)与[相邻作品](https://commons.wikimedia.org/wiki/File:Visitors_in_front_of_La_Libert%C3%A9_guidant_le_peuple_%2816192428355%29.jpg) | 2010 年可辨《但丁之舟》在《梅杜萨之筏》和《自由引导人民》之间。2019 年和 2024 年上排风景画及小画次序已有变化，以分墙照片和含框尺寸重新拟合，详见 2.19 节。 |
| 702 达鲁厅 | [2019 年从达鲁楼梯方向看双门](https://commons.wikimedia.org/wiki/File:Room_75%2C_Louvre_Museum%2C_25_September_2019.jpg)和[另一视点](https://commons.wikimedia.org/wiki/File:Salle_Daru_du_Louvre_%2830612872064%29.jpg) | 《拿破仑加冕礼》与《荷拉斯兄弟之誓》位于相对两壁。按双门、东端拱门朝向、作品含框尺寸和肖像组的相邻关系校核，详见 2.19 节。 |
| 710 大画廊 | [Coyau，2014 年 12 月 7 日，旧厅号 5](https://commons.wikimedia.org/wiki/File:Italian_paintings_in_the_Louvre_-_Room_5%2C_Vinci_paintings_02.jpg) | 可确认《圣母子与圣安妮》《施洗者圣约翰》《岩间圣母》从左至右。各件馆方位置字段为 2e travée，即第二开间。从 708 厅向西，经白色大理石柱后左侧为南墙。根据现场照片维持同墙次序，绝对开间宽度及画心仍为估算，2.23 版结合带框尺寸与壁龛位置，沿墙暂留 ±4 米、高度 ±0.3 米。P 面板可点选历史照片 |
| 801 美第奇长廊 | [卢浮宫专题及临时关闭说明](https://www.louvre.fr/en/explore/the-palace/to-the-glory-of-a-queen-of-france)、[北端三肖像及东墙](https://commons.wikimedia.org/wiki/File:Flanders_exposition_at_the_Richelieu_wing_of_the_Louvre.jpg)、[南端和双门](https://commons.wikimedia.org/wiki/File:Richelieu_wing_-_Louvre.jpg) | 以双门和画幅确定端墙。北端两幅窄画及三幅家族肖像，东墙从出生到加冕，南端《亨利四世升天与王后摄政》，西墙从众神会议到和解。按实物画宽及剩余墙长分配间距。沿墙约 ±1.5 米，高度约 ±0.6 米 |
| 345、703、338 | [米洛的维纳斯](https://www.louvre.fr/en/explore/the-palace/ideal-greek-beauty)、[达鲁楼梯](https://www.louvre.fr/en/explore/the-palace/a-stairway-to-victory)、[塔尼斯狮身人面像](https://www.louvre.fr/en/explore/the-palace/the-guardian-of-egyptian-art) | 按基座、拱门及视轴估算中心位置，误差约 ±2 至 4 米。保留正面可辨识的轮廓，缺少侧面和背面几何，厚度未经测量。仅胜利女神的记录总高包括船首与基座 |
| 403 米开朗基罗长廊 | 卢浮宫杰作第 9、10 站及 [厅照](https://collections.louvre.fr/en/recherche?location%5B0%5D=291594) | 从莫利安楼梯进入，两尊《奴隶》在厅中。沿行进方向靠近出口右侧窗边为卡诺瓦作品。纵向估算留 ±3 米。券拱、成对的窗和菱形铺地为照片近似 |
| 706 佩西耶与方丹厅 | 杰作路线第 4 站及 [厅照](https://collections.louvre.fr/en/recherche?location%5B0%5D=291856) | 从 703 向南，东墙 RF 321 在柱列前，RF 322 在柱列后。沿墙约 ±0.9 米，高度约 ±0.25 米 |
| 105 皮热庭院 | 黎塞留馆导览第 2 站及 [MR 2075](https://collections.louvre.fr/en/ark:/53355/cl010092130) | 档案注明 Partie médiane。路线指向庭院中层中央，位置留 ±6 米 |
| 234 马里 | 黎塞留馆导览第 4 站及 [AO 17551 A](https://collections.louvre.fr/en/ark:/53355/cl010120528) | 档案注明第 1 号展柜。依照厅照的窗与独立柜相对关系估算，位置留 ±2 米 |
| 228 美索不达米亚 | [馆方厅照](https://collections.louvre.fr/media/room_image/_E1A7944-HDR.jpg)、南北反向照片和展柜双面照 | 见下文群像序列、东墙双门和临窗四柜 |
| 229 科尔萨巴德庭院 | [宫殿专题](https://www.louvre.fr/en/explore/the-palace/the-palace-of-sargon-ii)、[庭院反向全景](https://api-www.louvre.fr/sites/default/files/2021-02/cour-khorsabad.jpg)、黎塞留馆导览第 6 站 | 按下文复核的雕像图、俯拍和两端照片定位。以 2.13 版为准 |

[图片覆盖统计](reports/Louvre-coverage.csv)通过 `python scripts/coverage.py` 生成。按 ARK 将全量索引、展厅记录、分区表、本地精选图、柜图及只定位到展厅的独立图片逐一匹配。计数针对至少有一张本地图的档案。其余两类分别为仅提供联网图链接和无图。统计中各作品采用快照当时的展厅归属，包括有图但未展出的记录。

### 227 至 236 厅位置复查

[汇总表](reports/Louvre-227-236.csv)覆盖 11 个独立的馆方图区，按模型区分开 227 和 227 bis，保留 5a、5b、5c 与 8a、8b、8c 等展柜后缀。2025 年 6 月的 2,713 条记录包含 10,265 条馆图链接。逐条比对馆方 JSON 的 `room` 和 `currentLocation`，2,576 条原文一致，126 条为未展出，11 条的说明有其他变动。原文相同不能证明柜内单件仍在同一坐标。227 厅另有 5 件馆方位置改为巴约讷。228 厅的 AO 16 保留独立的 V2 MET 标记。当前总表中的场景单件和待核展位按 ARK 及模型图区与场景交叉核对，图片、位置变动和模型完成度分列。

将馆方 JSON 按 ARK 命名后，可运行以下命令复查并更新表格。示例日期代表本批保存条目的核对日期。再次下载时需按实际核对日期填写。227 bis 尚无已核实的展柜照片分类，该列留空。

```bash
python scripts/review_locations.py 目录 227 '227 bis' 228 229 --checked 2026-12-14
python scripts/review_locations.py 目录 227 '227 bis' 228 229 230 231 232 233 234 235 236 --checked 2026-12-14 --overview reports/Louvre-227-236.csv
```

### 2.15 版黎塞留馆 0 层 234 厅

[马里厅目录](reports/Louvre-234.csv)以展厅 291732 为准。417 个馆藏号有 1,080 条本地图像，含馆图 1,079 张和埃比赫伊尔的高清正面图。馆方快照共有 2,161 张照片。258 件目前只确定展柜，145 件只有历史柜号，另有一件同心圆小杯只列厅名。1 号柜的独立坐像及三个壁柜里的 12 件可点选。目录中有 274 个不同的中文名称与 110 段不同的中文导读或题材背景。

- 2、6、7 号柜及同心圆小杯合计 146 个馆藏号，完整保留 782 个馆图条目。38 幅单件首图长边不足 1,000 像素，部分高分辨率照片显示成组陈列，个别还展示相邻场景。沿用单件首图，原图保持原始分辨率。可对照[《战争镶板》中的马科动物](https://collections.louvre.fr/en/ark:/53355/cl010212030)与[青金石嵌件](https://collections.louvre.fr/en/ark:/53355/cl010132484)。组合图只提供题材与构图参考。
- [埃比赫伊尔](https://collections.louvre.fr/en/ark:/53355/cl010120528)补入 27 张馆图，包含[坐像背面](https://collections.louvre.fr/media/cache/large/0000000021/0000120528/0000215621_OG.JPG)。曲面依据正侧轮廓，背面按头部、肩胛、衣裙和座凳分区投影，铭文仅见于纹理。坐像位置按厅照和馆方路线估计，预留约 ±2 米。
- [复查表](reports/Louvre-234-235-audit.csv)保留了 2.10 版的状态。使用当前记录时请以 [234 厅目录](reports/Louvre-234.csv) 为准。2、6、7 号柜的 145 件只关联历史柜号，其余尚缺的 1,082 张馆图位于 3、4、5 号柜的记录中。

### 2.15 版黎塞留馆 0 层 227 厅

[馆方平面编号 291726](https://collections.louvre.fr/en/recherche?location%5B0%5D=291726) 对应图区 `0_58`。[Nicolas Guiraud 的 2021 年正面照](https://collections.louvre.fr/media/room_image/_E1A7926-HDR.jpg)可见两柱之间的低台和其后的 SB 7。[Tangopaso 的侧向厅照](https://commons.wikimedia.org/wiki/File:Salle_227_des_antiquit%C3%A9s_orientales_du_Louvre.jpg)说明壁画 AO 19825 和马尔丁碑分列两侧。[2022 年东向照](https://commons.wikimedia.org/wiki/File:Code_of_Hammurabi%2C_SB_8_%28420%29.jpg)可见第二柱背后的坐像。[西向照](https://commons.wikimedia.org/wiki/File:Code_of_Hammurabi%2C_SB_8_%28421%29.jpg)可见通往 226 厅的门洞和 1 号柜。后两张均为 Onceinawhile，CC BY-SA 4.0。

[法典 SB 8](https://collections.louvre.fr/en/ark:/53355/cl010174436) 高 225、宽 79、厚 47 厘米。建模使用馆方照片序号 0、7、1、8 的正、侧、背、侧轮廓。浮雕的局部起伏为截面近似，不具备铭文级几何。台座约 2.24 × 1.96 米，定位预留 ±1 米，柱面、洞口和天花高度待测。[坐像 SB 61](https://collections.louvre.fr/en/ark:/53355/cl010121492) 为辉长岩，尺寸 89 × 52 × 55.5 厘米。四面图按序号 0、2、5、4 映射，位置约 ±1.5 米。其余三件位置预留约 ±2 米。柜外展品高度预留 ±0.2 米。馆方尺寸只约束对应物件，建筑比例仍按平面与照片交叉估计。

1 号柜合并三张照片，顺序为 Rama 的[左侧三件雕像](https://commons.wikimedia.org/wiki/File:Room_227_display_case_1-P5280764.JPG)、Onceinawhile 西向照中间的头像及 Rama 的[右侧泥板](https://commons.wikimedia.org/wiki/File:Room_227_display_1-IMG_7782-rectified.jpg)。两张 Rama 照片分别为 2017 和 2018 年，CC BY-SA 3.0 FR。三图裁切、缩放并列，保留各自署名及许可。模型以单一柜面呈现，位置预留 ±1.5 米。6 号柜按近景及柜楣识别，以陶俑比例估宽，平面位置证据较弱，预留 ±5 米。8a 和 10 号柜按食模倒影推定相向，预留 ±3 米。13 号柜按柱网和壁画推算，预留 ±4 米。[展柜登记表](reports/Louvre-cases.csv)列出每件作品对应的照片。以上仅是维护预留量。

[逐件目录](reports/Louvre-227.csv)共 385 个 ARK，含 320 个不同的中文名称、107 段不同的中文介绍或同类背景。馆图 1,536 张，另附 Mbzt 的高清法典照片，合计 1,537 张。4 条馆方题名为空的记录保留空题名标识。2026 年 12 月 14 日的[核查](reports/Louvre-227-audit.csv)发现 24 件标为未展出，另 5 件标为巴约讷。6 件历史柜中点位与柜外 SB 7 均按历史展陈保留，当前状态无从实地确认。未定位的 16 个柜号仍可查阅。现场与目录取自不同年份，不能作为同一天的陈列记录。

### 2.14 版黎塞留馆 0 层 227 bis 专题厅

[馆方专题厅目录](https://collections.louvre.fr/en/recherche?location%5B0%5D=296708) 的平面编号为 296708，模型编号为 `0_59`。227 汉谟拉比法典厅的平面编号为 291726，模型编号为 `0_58`。以数字 227 合并资料会把两个不同展览的记录混在一起。专题厅的[馆方照片](https://collections.louvre.fr/media/room_image/_MG_8203.jpg)显示马尼什图苏及阿卡德王朝相关展板，不能据此确定古亚述贸易题材的柜面和落点。1 至 4 号柜各 10、6、7、18 条，另 8 条只有厅号。保留柜号筛选，不赋予柜体和单件位置。

[逐件目录](reports/Louvre-227-bis.csv)列出本地 96 张馆图、权利人、法文原名和双语说明。题材参考各馆藏记录的描述与铭文，含 [AO 4660](https://collections.louvre.fr/en/ark:/53355/cl010123090) 的释放文书以及 [AO 7067](https://collections.louvre.fr/en/ark:/53355/cl010123092) 的家书。[位置复查](reports/Louvre-227-bis-audit.csv)中 49 条位置原文与历史快照一致，不能据此判断展柜坐标。游客目录与单件资料分别由 `src/shared/cabinets.js`、`src/catalog/cappadocia.json` 和 `src/catalog/cappadociaViews.json` 提供。

### 2.14 版黎塞留馆 0 层 228 厅

**空间与年代**　[馆方分层平面图](https://collections.louvre.fr/en/plan?niveau=0)上的 291727 对应 `0_57`。图形按全层比例折算，长边约 26 米，宽约 11 米。[馆方厅照](https://collections.louvre.fr/media/room_image/_E1A7944-HDR.jpg) © 2021 Musée du Louvre, Dist. GrandPalaisRmn / Nicolas Guiraud。由此取窗外庭院局部、梁下的成对灯带和浅色石台，窗景重复使用同一视角。与下列反向照片对照，以相邻 229 厅两个门洞、窗间墙和双头像座为参照。展台中心的平面位置预留 ±1.5 米，高度 ±0.23 米，梁底约 5.6 米，预留 ±1 米。模型代表历史陈列，照片间存在轮换和遮挡。

- [Rmashhadi 2010 年北望](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre_-_Room_228_%2823%29.jpg)，公有领域。比对中轴 AO 3293、两侧坐像和 AO 12、AO 13 高低头像。AO 5、6、7、8 的分配参考头肩残损、底座与朝向，仍须逐台核对标签。
- Darafsh 2016 年[北望](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre%2C_room_228_%281849%29.jpg)及[回望南端](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre%2C_room_228_%281845%29.jpg)，CC BY-SA 3.0。可见 AO 10 断足后的支架，以及部分空台。
- [Onceinawhile 2022 年东墙与南端](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre_-_Room_228_%28410%29.jpg)，CC BY-SA 4.0。辨认两门之间的 AO 52 与南端 SB 20。未能据此确认 SB 4 的具体展位。AO 9504 的宽度由馆方完整尺寸数组核对，不能只取前三条高度。AO 3293 的纵深采用长度，横向采用宽度。
- [Rama 的柜照分类](https://commons.wikimedia.org/wiki/Category:Near_Eastern_Antiquities_in_the_Louvre_-_Room_228)，2018 年 9 月 30 日，CC BY-SA 3.0 FR。柜号 2 至 5 依次为 IMG 9003/9009、9002/9008、9004/9007、9005/9006。各图的确切文件名和署名见 `src/rooms/akkad/akkadPhotos.json` 和 [登记表](reports/Louvre-cases.csv)。利用 5 号柜 MNB 1512 高 60 厘米与 MNB 1511 高 56.5 厘米、窗间距及 2 号柜 AO 2678 高 34.5 厘米推算，柜宽约 2.10 米、玻璃高度约 2.01 米、进深约 0.86 米，宽高容差约 ±0.22 米，进深 ±0.25 米。柜位预留 ±1.3 米。小件识别由材质、比例与断面比对，反光和相似器形可能造成误认。1 号柜分类中的 IMG 9051 柜题为史前史，未用于阿卡德印章柜。6 号柜仅确认 AO 6043 局部图，两个柜号只接入档案。
- 以上 Commons 厅照缩小至 2200 像素宽，柜照按原像素投影，标点由程序叠加。衍生图沿用各自许可。[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) · [法国版](https://creativecommons.org/licenses/by-sa/3.0/fr/) · [4.0](https://creativecommons.org/licenses/by-sa/4.0/)。

**馆图和铭文**　[逐件登记](reports/Louvre-228.csv)列出全部 252 条、987 张馆图的著作权标注和来源，权利归原作者与权利人。按 ARK 保存历史题名和 2025 年位置，说明依据馆方 description、inscriptions、dimension 和材料字段重新撰写。AO 16 保留 V2 MET 归属。14 件头像和雕像用四向馆图映射截面，另有两碑仅投影正面。弧面、侧棱、截面和缺失部分未做扫描。AO 12 的第 5 张图片可解码，馆方 JPEG 数据段存在警告，重复读取馆方原件的字节相同。对照时请结合其余角度。详见 [逐件复查](reports/Louvre-228-audit.csv)。

### 2.13 版黎塞留馆 0 层 229 厅

[本厅逐件清单](reports/Louvre-229.csv)以 2025 年 6 月的 126 个 ARK 为底本，保存 507 条不同图像的链接和署名。两张首图的长边不足千像素，N 8098 为 611 × 489，AO 19919 为 626 × 480。[复查表](reports/Louvre-229-audit.csv)列出馆方较新记录与历史展位。122 条位置原文一致，另 4 条的馆方位置为未展出。与其他展柜一致，四件作品保留在拍摄当时的照片中。作品说明不承担展陈变更记录的功能。

**宫门与西墙**　[卢浮宫庭院照片](https://collections.louvre.fr/media/room_image/AD100348.jpg)、[2015 年雕像位置示意图](https://commons.wikimedia.org/wiki/File:Schema_of_main_sculptures_of_room_4_of_Near_Eastern_antiquities_of_the_Louvre.jpg)（Tangopaso，CC BY-SA 3.0）和[2023 年俯拍](https://commons.wikimedia.org/wiki/File:Salle_des_Lamassu_au_Louvre.jpg)（Tangopaso，公有领域）明确五牛、两位英雄和两个西门的相对位置。西墙从南向北依次为 AO 19861、19859、19862、30043、30228，最后两件是石膏翻模。东侧门洞北边为 [AO 19857](https://collections.louvre.fr/en/ark:/53355/cl010122557)，南边为 [AO 19858](https://collections.louvre.fr/en/ark:/53355/cl010122558)。两件均高 4.20 米，沿门洞长 4.36、4.40 米。门洞和厚度、头部与腿部起伏由照片与尺寸估算。翼牛主体是带浮雕起伏的网格，翼牛两端及转角纹理仍有拉伸，未取得扫描件。西墙两牛靠门洞一端的纹理参照 AO 19857 的正面，尚缺同角度照片。AO 19862 的记录中厚度为 0.63 厘米，保存原字段，模型未按此值推算体积。

**庭院浮雕**　[2010 年侍从组](https://commons.wikimedia.org/wiki/File:Orthostates_du_palais_de_Sargon_%C3%A0_Khorsabad%2C_AO_19875%2C_AO_19882%2C_AO_19884_%26_AO_19883_%2822%29.jpg)和[2019 年东墙](https://commons.wikimedia.org/wiki/File:Louvre_Parijs_25-02-2019_10-31-61.jpg)（Paul Hermans，CC BY-SA 4.0）给出大臣、带轮座椅、战车、牵马者与抬凳侍从的次序。AO 19878 和 AO 19879 共用双联构图，各取一侧。南墙按[三块石板合照](https://commons.wikimedia.org/wiki/File:Orthostates_de_Dur_Sharrukin%2C_AO_19865%2C_AO_19876_%26_AO_19877_%2829%29.jpg)和[2016 年南望](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre_-_Room_229_%281803%29.jpg)（Darafsh，CC BY-SA 3.0）排列。北墙依据[东望照片](https://commons.wikimedia.org/wiki/File:Eastern_Antiquities_in_the_Louvre_-_Room_4_%28400%29.jpg)与[运木组图](https://commons.wikimedia.org/wiki/Category:Assyrian_Timber_Transportation_relief)，从西到东 AO 19891、19890、19889、19888。每块按各自长宽入模，补配上缘与现场有差别。沿墙预留约 ±1.3 米，标高约 ±0.25 米。

**侧廊**　[2014 年照片](https://commons.wikimedia.org/wiki/File:Room_229_of_the_Louvre_Museum_%2815737385096%29.jpg)（Nathanael Burton，CC BY-SA 2.0）提供祭坛、九块头像和通道的关系。祭坛为 AO 19900，馆录高 83 厘米，台面直径 68 厘米。正后方四块按外形对应 AO 19894、22195、7374、19893。左墙五块按外形、下颌、发卷与相对高度推测，截面和次序待复核。平面预留 ±1.2 米，标高 ±0.3 米。

**1 号柜**　[Rama 2017 年柜照](https://commons.wikimedia.org/wiki/File:Display_case_1_room_4-P5280843.JPG)（CC BY-SA 3.0 FR，4608 × 3072）与[局部照片](https://commons.wikimedia.org/wiki/Category:Room_229_of_the_Louvre,_display_1)用于识别 39 个点位。铭文砖宽 32.6 厘米，陶像 N 8282 高 23 厘米。结合玻璃透视取宽 2.77、高 2.014、深 0.45 米。按侧廊空间及其他墙面排布推测柜体位于东墙，沿墙位置预留 ±5 米，不能凭此确定实地墙段。小件中的两枚王印封泥、断裂头像、双针和羚羊首的对应关系仍需展签核验。34 条只设柜号，22 条只列入本厅，包括费利克斯·托马的油画。

### 2.12 版黎塞留馆 0 层 230 厅

**空间依据**　[卢浮宫 0 层图](https://collections.louvre.fr/en/plan?niveau=0)的 292013 对应 `0_55`。参照 [馆方 2023 年照片](https://collections.louvre.fr/media/room_image/Salle-230_01.jpg)（© 2023 Musée du Louvre, Dist. GrandPalaisRmn / Raphaël Chipault）及 Tangopaso 2023 年 11 月 19 日拍摄的[南望](https://commons.wikimedia.org/wiki/File:Salle_230_des_antiquit%C3%A9s_orientales_du_Louvre_1.jpg)和[北望](https://commons.wikimedia.org/wiki/File:Salle_230_des_antiquit%C3%A9s_orientales_du_Louvre_2.jpg)两幅公有领域照片。按通往 231 厅的门、天花灯轨、石柱、高窗及釉砖狮的先后关系确定主廊。吊顶取高 6.5 米，预留 ±1.5 米。墙面颜色、窗扇和玻璃反光作了简化。

**守门牛**　[AO 11500](https://collections.louvre.fr/en/ark:/53355/cl010120228) 为 153 × 225 × 67 厘米，[AO 11501](https://collections.louvre.fr/en/ark:/53355/cl010120229) 为 158 × 237 × 62 厘米，依次为高、长、宽。两件的馆方正面、侧面和背面照片分别投射到水平截面生成的网格。轮廓、背面深度和石纹接缝仍有偏差。[2022 年窗侧照片](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre_-_Room_230_(379).jpg)（Onceinawhile，CC BY-SA 4.0）显示两牛分据侧廊左右，座位平面预留 ±0.6 米。展座取深色的新样式。2016 年旧照里神像立在窗前，[Rama 2018 年照片](https://commons.wikimedia.org/wiki/File:Room_230_display_2-IMG_7737.JPG)里在象牙柜旁。按后者摆放，窗前改用伊什塔尔碑。北侧两块玄武岩石板按 [AO 11502 与 AO 28490 合照](https://commons.wikimedia.org/wiki/File:Orthostates_d%27Arslan_Tash%2C_AO_11502_%26_AO_28490_%281777%29.jpg)排列。

**尼尼微石板**　[Darafsh 2016 年照片](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre%2C_room_230_%281737%29.jpg)（CC BY-SA 3.0）与 [2022 年局部](https://commons.wikimedia.org/wiki/File:Orthostates_n%C3%A9o-assyriens%2C_AO_19908_%26_AO_19904_%28335%29.jpg)的破损边缘、上下排间距和人物轮廓一致。按 AO 19908 宽 103 厘米，AO 19904 宽 77 厘米，AO 19901 长 442 厘米与门槛 AO 19915 的 207 × 126 厘米估算墙面间距。与 0 层图比对后采用东南端的无窗侧室，沿墙约 ±0.6 米，高度约 ±0.25 米。照片未完整覆盖到相邻出口，侧室归属仍有不确定性。柜外 20 件保留厅级归属，含无实测尺寸的 AO 19921。三维几何见 `src/rooms/assyria/assyriaScene.js`，中心、朝向和观赏点见 `src/rooms/assyria/assyria.js`。

**展柜照片和位置**　[展柜登记表](reports/Louvre-cases.csv)逐件列出原始文件页、摄影者、授权与像素标记。下列范围是建模预留量，没有实测误差统计。CC BY-SA 图片的裁切、缩放与拼合沿用原图授权，详见 [3.0](https://creativecommons.org/licenses/by-sa/3.0/) 与 [4.0](https://creativecommons.org/licenses/by-sa/4.0/)。

| 柜号 | 档案 | 单件点位 | 对应关系和限制 |
|---|---:|---:|---|
| 1 | 6 | 4 | 馆照右侧西墙壁画，按色块、裂纹与尺寸辨认上方和两侧的四块，在投影中心采用馆方正面图。两件小残片次序未定。柜位约 ±1.2 米 |
| 2 | 39 | 39 | Onceinawhile 2022 年 389 号全景与 393、394、395 号局部，CC BY-SA 4.0。东侧室南墙，约 ±0.8 米。方形花饰和两颗牛首可能互换 |
| 3 | 53 | 3 | Tangopaso 的北望照片里可辨立柱边的锥形盔，馆照对应反面两件金属器饰。只取西端可见区域。按中柱推算，约 ±1.5 米 |
| 4 | 72 | 16 | Darafsh 2016 年 1764、1765 号照片，CC BY-SA 3.0。按棱柱与驱邪牌的位置摆在中央立柱以南。柜背用馆照一角，其他区域留空。约 ±1.5 米 |
| 5 | 35 | 5 | Darafsh 2016 年 1743 和 1755 号照片，CC BY-SA 3.0。两幅 960 × 636 局部上下拼合，图组之间比例和间距未知。西侧墙面约 ±2 米 |
| 6 | 59 | 42 | Darafsh 2016 年 1740 和 1741 号照片，CC BY-SA 3.0。左取 (0,0) 起 900 × 1300，右取 (244,90) 起 566 × 1083 调高至 1300，去除重复的面具列。西侧墙面约 ±1.5 米，相似面具和斜倚像需进一步验证 |

[本厅逐件表](reports/Louvre-230.csv)逐张记录 1,021 张馆图的署名和原始链接。各件主图均使用快照的第一张，AO 19846 为 382 × 640，其余 306 幅长边至少 1,000 像素。714 张附图的顺序、署名及分辨率见 `src/rooms/assyria/assyriaViews.json`。历史藏品原文与单件位置、近年变动分开存放，维护记录不进入导读。

**230 厅位置复查**

[复查表](reports/Louvre-230-audit.csv)按 ARK 对照 2025 年 6 月快照与 2026 年 12 月 14 日可读的馆方记录。307 条中有 264 条列出 1 至 6 号柜，43 条列为柜外。296 条位置原文未变，8 条改为未展出。[AO 8189](https://collections.louvre.fr/en/ark:/53355/cl010123075) 和 [AO 8190](https://collections.louvre.fr/en/ark:/53355/cl010123076) 现列叙利馆 0 层 302 厅，[AO 8184](https://collections.louvre.fr/en/ark:/53355/cl010120469) 列在美国托莱多艺术博物馆。官网位置可能继续变更。这份对照沿用档案参数和原图署名，[实景分类](https://commons.wikimedia.org/wiki/Category:Near_Eastern_Antiquities_in_the_Louvre_-_Room_230)仅供寻找展柜照片，不代表其中每件作品已逐件定位。本轮按历史陈列逐件定位了 132 件。

### 2.11 版黎塞留馆 0 层 236 厅

[卢浮宫 0 层平面图](https://collections.louvre.fr/en/plan)中，236 厅为图区 0_54，现场照为 [MO291734](https://collections.louvre.fr/media/room_image/_MG_6222.jpg)。按每图面单位 0.65 米估计，主厅东西宽约 9.6 米、南北进深约 13 米。内隔墙平行于长边，位于东北侧 5 号柜与西侧扶梯连廊之间。坐标、照片四角和柜体尺度在 `src/rooms/girsu/girsu.js` 和 `src/shared/cabinets.js`，点位和独立复查数据分别见 [逐件清单](reports/Louvre-236.csv)及[历史位置复查](reports/Louvre-236-audit.csv)。

**中央石碑**　[AO 50 馆藏条目](https://collections.louvre.fr/en/ark:/53355/cl010121794)记录高 180、宽 130、厚 11 厘米。以 Kikuyu3 于 2015 年拍摄的[历史面](https://commons.wikimedia.org/wiki/File:St%C3%A8le_aux_vautours_20_Face_historique_Ensemble_.jpg)和[神话面](https://commons.wikimedia.org/wiki/File:St%C3%A8le_aux_vautours_00_Face_mythologique_Vue_d%27ensemble.jpg)核对门洞、扶梯和两侧悬柜，两幅均采用 CC BY-SA 4.0。朝向分别推定为东与西。轮廓按 2024 年两幅馆图描绘，柜底、金属边框和拱顶为几何近似。为匹配馆方图上实心隔墙，两面分置墙面，未表现柜后通透视线或雕刻起伏。预留平面 ±0.7 米，高度 ±0.2 米。

**展柜**　Rama 2018 年 9 月 30 日拍摄的[1 号](https://commons.wikimedia.org/wiki/File:Room_236_display_1-IMG_9083.JPG)、[3 号](https://commons.wikimedia.org/wiki/File:Room_236_display_3-IMG_9147.JPG)、[4 号](https://commons.wikimedia.org/wiki/File:Room_236_display_4-IMG_9166.JPG)、[6 号](https://commons.wikimedia.org/wiki/File:Room_236_display_6-IMG_9085.JPG)照片采用 [CC BY-SA 3.0 FR](https://creativecommons.org/licenses/by-sa/3.0/fr/)，等比缩至宽 2200 像素，透视映射版本沿用相同许可。以 AO 3866 高 20 厘米和 AO 351 边长 20 厘米估计 3、4 号悬柜尺度，方位参照[碑旁实景](https://commons.wikimedia.org/wiki/File:Room_236_display_3-IMG_9084.JPG)。1 号柜处于西南侧的判断主要依赖墙段对称，预留 ±3 米，6 号依靠左侧门口与右侧墙角估计在东南，预留 ±2 米。5 号仍据馆方照片定位，预留 ±1.5 米。大柜图像经过透视校正，馆图无法独立确认的小件不设置点击区域。

**窗边组**　Tangopaso 的[2023 年照片](https://commons.wikimedia.org/wiki/File:Salle_236_des_Antiquit%C3%A9s_Orientales_du_Louvre.jpg)为公有领域。按正向图截取左上角 (461,1340)、宽 422 高 839 像素的柜体局部，西北位置预留 ±2 米。参照 AO 11251、AO 8842、AO 3151 的馆方图像和轮廓，建立三件有厚度的正面模型。AO 8842 的档案高宽与横置图比例不符，按图幅比例和相邻物估计。玻璃反射区域和其余器物没有补画。柜内水平和高度预留 ±0.15 米，深度 ±0.25 米。

**馆图与说明**　239 条记录中有 237 条附柜号，另 2 条标为柜外。门枢石 MNB 1418 只确认到厅。每条记录至少一张离线图，887 张图均按完整档案的图像地址与署名逐一校验。四件作品的目录首图改用较清楚的第二图，首图仍可选。3、4 号柜泥板与铭文锥的文字根据馆方 description 和 inscriptions 撰写，部分普通器物另以同类用途、图像题材和实际尺寸介绍。柜内 64 件可直接互动，51 件为新增照片点位，3 件为新增轮廓件，10 件沿用 5 号柜。

### 2.10 版黎塞留馆 0 层 235 厅

**空间依据**　[馆方分层图](https://collections.louvre.fr/en/plan?niveau=0)的 291733 对应 `0_64`。以[馆方 2019 年照片](https://collections.louvre.fr/media/room_image/_MG_6218.jpg)的门洞为基准。Tangopaso 于 2023 年 11 月 19 日拍摄的[8 号柜](https://commons.wikimedia.org/wiki/File:Salle_235_des_antiquit%C3%A9s_orientales_du_Louvre_1.jpg)和[9 号柜](https://commons.wikimedia.org/wiki/File:Salle_235_des_antiquit%C3%A9s_orientales_du_Louvre_2.jpg)均为公有领域照片。两柜分处窗两侧，9 号柜在东墙，下方有单独支架。按照片近似遮光板、窗台与框线，窗宽及窗台高度预留 ±0.4 米。沿墙柜位预留 ±1 米。

**柜面与单件**　[Rama 于 2020 年拍摄的正面照](https://commons.wikimedia.org/wiki/File:Room_235_of_the_Louvre_display_9-P7180760.JPG)为 CC BY-SA 3.0 FR，原图 3226 × 2661。AO 31534 的 28.3 厘米对应约 735 像素。以高 5 厘米的 AO 18739 约 130 像素作第二把标尺，两者均约 26 像素每厘米。由此取可见正面约 1.25 × 1.03 米，宽高预留 ±0.15 米，进深取 0.42 米，预留 ±0.2 米。柜内单件依原照做平面点选，不代表三维测量。侧面近照来自 [Gary Todd，2016 年，CC0](https://commons.wikimedia.org/wiki/File:Bronze_Ram_from_Archaic_Period_of_Sumer%2C_2900-2340_BC_%2828186218232%29.jpg)。依[馆方档案](https://collections.louvre.fr/en/ark:/53355/cl010155636)将动物称为公牛。

右方印章区按展签、印纹、材质和实测直径核对。由上至下，展签 1 至 11 及 13 暂对应 AO 25216、21122、4707、22296、18739、10920、21119、6973、6605、21121、4107、4711。12 号位空置，未把王印 AO 22299 填入空位。左侧两枚耳环靠跨接金丝区别，封泥依轮廓与尺寸推定，其中相似小件应结合更清晰的展签再核。14 条记录只关联柜，AO 9060 只关联厅。馆方图仅 768 × 325 的 AO 18739 可切换到整柜近照查看印纹。

**档案范围**　[逐件登记](reports/Louvre-235.csv)覆盖 2025 年 6 月该厅全部 63 条档案。按原始 `image` 项核验了 218 张馆图，其中 55 张超出展厅索引的前四图。两张补充现场照片另计。[234 与 235 厅复查](reports/Louvre-234-235-audit.csv)中，433 条位置原文一致，47 条复查时为未展出。复查状态只进入维护文件。

### 2.9 版黎塞留馆 0 层 233 厅

**展期与地点**　[馆方分层图](https://collections.louvre.fr/en/plan?niveau=0)的图区 291731 对应 `0_62`。选用卢浮宫 2024 年出版的[《迦太基布匿石碑》图 7-1](https://livres.louvre.fr/steles-puniques-carthage/essai/7/#fig-t07-fig01)，摄影 © Musée du Louvre / Raphaël Chipault，图注明确为科尔贝尔厅，展期从 2023 年 1 月至 2024 年 12 月。[Tangopaso 于 2023 年 5 月 11 日拍摄的 233 厅](https://commons.wikimedia.org/wiki/File:Salle_233_des_Antiquit%C3%A9s_Orientales_du_Louvre.jpg)为公有领域。两张照片可对照同一组双山花、顶部高窗、三面壁柜和有隔板的中央柜。馆方通用厅照 [MO190707](https://collections.louvre.fr/media/room_image/MO190707.jpg) 摄于 2019 年，只用于对照入口和通行关系。

[2023 年展讯](https://www.louvre.fr/decouvrir/vie-du-musee/carthage-et-son-sanctuaire-des-steles-pour-la-deesse-tanit)文末写作 313 厅。2025 年 6 月快照中的 83 条记录均标示 233 厅，复查时仍列出柜号的 78 条也均为 233 厅。模型采用这些逐件记录及同期照片。本次还原的是专题展，馆方研究所涉及的整批 1,420 件石碑不全在此次展览中。

**尺度与方位**　按平面图 22.4 × 11.4 个单位的主体矩形推算约 14.6 × 7.4 米。由左侧高窗、北侧通道、东侧 232 厅入口与图 7-1 的消失点推定由东向西观察，方位仍需带方向信息的全景核实。以 [AO 23058](https://collections.louvre.fr/ark:/53355/cl010147820) 高 25.8 厘米和 [AO 3206](https://collections.louvre.fr/ark:/53355/cl010156249) 高 31 厘米分别估量后墙与中央柜比例。壁柜宽约 1.74 米、深约 0.61 米，中央柜约 3.12 × 1.78 米，顶部约 2.22 米。柜位预留 ±1.5 米，柜宽及台高分别预留约 ±0.35 米和 ±0.15 米。展板、柜架、灯带及山花简化，装饰照片按面映射。展墙与柜体有独立碰撞范围。

| 柜号 | 记录 | 独立模型 | 位置依据 |
|---|---:|---:|---|
| 1 | 10 | 4 | 右侧壁柜。以童子纹碑白色底座、上方带口耳的残碑和石块的轮廓推定。侧角遮挡较重 |
| 2 | 17 | 12 | 后墙右柜。核对项链、手掌与双鱼、麦穗形碑顶及右下角成对立碑。四块遮挡处石碑的标记取自 2023 年照片 |
| 3 | 25 | 6 | 中央柜两面各三件。[AO 23323](https://collections.louvre.fr/ark:/53355/cl010148111) 侧面的数字可与馆藏号核对。另一面按双耳陶罐的曲折线、器高和壶口比对 |
| 4 | 12 | 8 | 后墙左柜。棕榈叶尖顶碑、斜向隆起的碑、下层白座小碑共同确定两排次序 |
| 5 | 19 | 0 | 仅确认档案柜号，不分配三维位置。通过 `?case=233-5` 进入目录，不提供未核实的展柜坐标 |

**定位方法**　`src/rooms/carthage/carthage.js` 定义各柜朝向及观赏点，`src/catalog/caseReadings.json` 的 `shape.at` 依次为沿展面水平偏移、底面高度和距玻璃内侧的深度，单位米。`shape.size` 依次为高、宽、厚，单位厘米。档案仅列重量的 AO 2006 项链用照片比例估计为约 16 × 13 厘米，不能据此推断原串长度。陶器按轮廓旋转并简化把手，石碑按单件馆照描出轮廓，再按馆方厚度拉伸，无背面图的部分采用素色截面。器物正面纹理与档案原图共用同一来源。三维外形没有经过扫描。单件平面与高度各预留 ±0.15 米，深度预留 ±0.25 米。相似碑形、侧视图及反光处仍有误判可能。

**图像坐标**　图 7-1 原图 7840 × 5865，使用馆方公开深度缩放图的第 13 层。1、2、3、4 号柜分别以像素 (5888,2944)、(3456,2944)、(3200,3584)、(2176,3072) 为局部左上角，宽高分别为 640 × 1024、1024 × 896、1536 × 768、1024 × 768。[展柜表](reports/Louvre-cases.csv)记录局部像素坐标。2 号柜中 AO 23142、23286、23305、23850 四件采用 2816 × 2112 的 Tangopaso 全幅坐标。1 号柜在馆照中斜视角度较大，图像标记用于定位线索，走近后使用独立模型拾取。[逐件表](reports/Louvre-233.csv)附全部 83 件的中英短文和原始图片署名。[复查表](reports/Louvre-233-audit.csv)另存馆方原题、材质、尺寸和原始位置。

### 2.8 版黎塞留馆 0 层 232 厅

**实景与通行**　馆方平面图 291730 的图区为 `0_60`。使用[卢浮宫 MO171719](https://collections.louvre.fr/media/room_image/MO171719.jpg)（© 2017 Musée du Louvre, Dist. GrandPalaisRmn / Antoine Mongodin），对照 [Tangopaso 2023 年东侧实景](https://commons.wikimedia.org/wiki/File:Salle_232_des_Antiquit%C3%A9s_Orientales_du_Louvre.jpg)（公有领域）和 [Rama 2020 年西侧实景](https://commons.wikimedia.org/wiki/File:Room_232_of_the_Louvre_display_case_2-P7160405.JPG)（CC BY-SA 3.0 FR）。东侧朝西看时，南窗在左，锡亚勒克大陶罐在中央柜右后方。后一个视角里可见对面 231 厅的窗与石雕。图库照片与导览图都显示中央有东西通道。平面图的西侧门洞中心另成一个矩形，与两侧存在约一图纸单位的空隙。`src/rooms/susa-region/susiana.js` 保留两侧门框，只连通 649.1 至 653.5、156.9 至 160.5 间的过道。同时修正墙线、小地图和碰撞掩膜。门楣、窗框、地面接缝与柜体细节已简化。此处通行表示历史空间关系，不说明当前开放状态。

**展柜与尺寸**　南窗西侧为 1 号柜，东侧为 5 号柜。4 号柜靠西北，3 号柜靠东北，2 号柜在两排之间。参考[直径 78 厘米的雪花石膏大盆 SB 20904](https://collections.louvre.fr/en/ark:/53355/cl010191275)、[高 80 厘米的弯流高瓶 SB 19314](https://collections.louvre.fr/en/ark:/53355/cl010189973)、[高 78 厘米的陶罐 AO 19455](https://collections.louvre.fr/en/ark:/53355/cl010144223)，将柜宽估为 2.78 至 2.85 米，整体高约 2.14 米，深 0.57 至 1.29 米。柜位平面预留 ±1 米，柜高 ±0.25 米。单件的标记指向历史照片上的投影，横向、高度各预留约 ±0.2 米。小件、相似纹饰与反光区域仍需按编号牌复核。未扫描柜内纵深，斜视时可见照片中的透视和反光。

| 柜面 | 照片和日期 | 档案条数 | 已定位 |
|---|---|---:|---:|
| [1 号](https://commons.wikimedia.org/wiki/File:Room_232_of_the_Louvre_display_case_1-P7160409.JPG) | Rama，2020-07-16 | 44 | 12 |
| [2 号南面](https://commons.wikimedia.org/wiki/File:Room_232_of_the_Louvre_display_case_2_%28782%29.jpg) | Darafsh，2016-07-01 | 93 | 13 |
| [2 号北面](https://commons.wikimedia.org/wiki/File:Room_232_of_the_Louvre_display_case_2-P7160406.JPG) | Rama，2020-07-16 | 与南面合计 93 | 10 |
| [3 号](https://commons.wikimedia.org/wiki/File:Room_232_of_the_Louvre_display_case_3-P7160403.JPG) | Rama，2020-07-16 | 161 | 11 |
| [4 号](https://commons.wikimedia.org/wiki/File:Room_232_of_the_Louvre_display_case_4-P7160410.JPG) | Rama，2020-07-16 | 128 | 14 |
| [5 号](https://commons.wikimedia.org/wiki/File:Room_232_of_the_Louvre_display_case_5-P7160402.JPG) | Rama，2020-07-16 | 100 | 6 |

Rama 的照片沿用 [CC BY-SA 3.0 FR](https://creativecommons.org/licenses/by-sa/3.0/fr/)，Darafsh 的照片沿用 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)。照片依 EXIF 转向，等比缩至 2200 像素宽，显示时按柜面角点透视校正。2 号柜的南北两面来自不同年份，陈列次序有变化。柜内导览以同一 ARK 只计一次。1、2、3、4、5 号柜分别有 32、70、150、114、94 条记录尚未逐件定位。

[232 厅清单](reports/Louvre-232.csv)含 526 条数据和 532 次图片引用。SB 9236 至 SB 9241 的图像中有共用的整串项链照，另附 6 张独立细节图。柜中 66 件有专门撰写的中英短文。其余标题按法文器名、材质、纹饰和残片标记整理，`scripts/susiana.py` 可重新生成，`src/rooms/susa-region/susianaNotes.js` 按题材和遗址给出背景。原始法文及每张图的馆方署名仍可查阅。

### 2.7 版黎塞留馆 0 层 231 厅

**资料日期**　取 [231 厅分层图](https://collections.louvre.fr/en/plan?niveau=0) 的 291729 图区。[馆方 2023 年照片](https://collections.louvre.fr/media/room_image/Salle-231_03.jpg)为 © I. M. Pei / Musée du Louvre © 2023 Musée du Louvre, Dist. GrandPalaisRmn / Raphaël Chipault。2026 年 12 月 14 日按 ARK 复查 266 条记录，8 件柜外石雕仍在同厅，257 件仍在同厅同柜。另有 [SB 24161 项链](https://collections.louvre.fr/en/ark:/53355/cl010204226.json) 标为未展出，保留历史柜号，未设独立图像点位。馆藏链接和改订日期收录在两份登记表。

**摆放依据**　比较 Darafsh 的 [2016 年正面](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre_-_Room_231_(1167).jpg)和[侧面](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre_-_Room_231_(1091).jpg)，以及 Onceinawhile 的 [2022 年正面](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre_-_Room_231_(315).jpg)。较早的双狮互相面对，两块穿孔石列在坐像两旁。2022 年和 2023 年双狮朝前，之间为狮首石台 SB 17，后方是 [SB 54](https://collections.louvre.fr/en/ark:/53355/cl010174482) 纳伦迪女神。东侧守护狮 SB 98 能从侧面的小孔辨认，西侧 SB 99 张口。两处窗间的 SB 48 与 SB 55 分别高 1.35 和 0.84 米。东西次序按面向南侧三扇拱窗时的左右关系确定。推定平面误差 ±0.8 米，展台高度 ±0.12 米。[SB 172](https://commons.wikimedia.org/wiki/File:Galet_perfor%C3%A9,_SB_172_(2022_319).jpg) 在照片右侧独台。[SB 6](https://commons.wikimedia.org/wiki/File:Galet_sculpture,_SB_6_(2022_312).jpg) 近照可见独台和墙，缺少同期全景，依旧照次序及另一侧穿孔石推定东侧，平面误差约 ±2 米。

**造型与图像**　`src/rooms/susa/susa.js` 中的八组基座参数同时驱动碰撞、物件中心和观赏点。平面原点取分层图 (680.1, 159.56)，模型局部横轴指向西，纵轴指向北。拱窗、座椅和石质地坪参照照片，窗顶、进深和不可见的区域简化。两狮档案各有两组尺寸且没有注明配件。按比例分别取裸像 50 × 36 × 94 厘米、48 × 41 × 106 厘米，另置薄底板。SB 6 按高 57、宽 41、深 65 厘米估算。截面与投影见 `src/rooms/susa/susaScene.js`，不是激光扫描。石雕共 30 幅馆方图片逐张署名、保留原图链接，见 `src/rooms/susa/susa.json`。石狮正面另参考 Darafsh 所摄的 [SB 98](https://commons.wikimedia.org/wiki/File:Statue_de_lion-gardien,_SB_98_(1144).jpg) 和 [SB 99](https://commons.wikimedia.org/wiki/File:Statue_de_lion-gardien,_SB_99_(1103).jpg)，投影贴图遵循 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)。Onceinawhile 的前述照片按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 缩放及取窗景。馆方图像单独适用其使用条款。

**展柜**　Rama 于 2017 年 5 月 28 日拍摄的 [1 号柜](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_1_(P5280658).jpg)、[2 号柜](https://commons.wikimedia.org/wiki/File:Display_2_room_231-P5280650.jpg)、[3 号柜](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_3_(P5280659).jpg)、[4 号柜](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_4_(P5280649).jpg) 沿用 [CC BY-SA 3.0 FR](https://creativecommons.org/licenses/by-sa/3.0/fr/)，旋转至正向、缩至 2200 像素宽，在浏览器中作透视校正。照片中 1 号柜后方有 3 号柜，2 号柜后方有 4 号柜。依东西门洞、南窗与 2016 年侧照推定两排位置，预留 ±1.8 米。柜体外形以高 51 厘米的藏宝罐、近 60 厘米的大陶罐、柜底和门框为尺度参照。37 个单件位置来自相应柜照，个别小件需近照复核。其余 221 条只到柜。SB 14473、SB 17774 仅各有一张 447 × 557、558 × 480 像素的照片，保留原尺寸。没有放大替代原图。SB 14473 另附 Zunkir 的[侧面](https://commons.wikimedia.org/wiki/File:Bracelet_Sb_14473_coupe.jpg)（4678 × 1656，CC BY-SA 4.0）与 ALFGRN 的[俯视](https://commons.wikimedia.org/wiki/File:Indus_bracelet_made_of_Fasciolaria_Trapezium_or_Xandus_Pyrum_imported_to_Susa_in_2600-1700_BCE_LOUVRE_Sb14473.jpg)（1201 × 864，CC BY-SA 2.0）。[Darafsh 2016 年拍摄的展架局部](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_4_(1308).jpg)（4928 × 3264，CC BY-SA 3.0）可放大查看 SB 17774 砝码以及 SB 80 B、SB 2425、SB 5884、SB 14473、SB 17751。展架上的 SB 13099 与较新记录不一致，未按该照片新增点位。

### 2.6 版黎塞留馆 0 层 234 至 236 厅

[馆方分层图](https://collections.louvre.fr/assets/svg/niveau0.svg)提供三个厅的边界和门洞。展厅照片均署名 © 2019 Musée du Louvre, Dist. GrandPalaisRmn / Antoine Mongodin。柜号和单件尺寸来自 2025 年 6 月馆藏记录。现场照片早于档案，柜内陈列可能调整。照片可以验证实物的视觉关系，无法证明同柜所有物品同时在场。没有将画面之外的物品补排到空位。

- [234 厅全幅](https://collections.louvre.fr/media/room_image/_MG_9077.jpg) 中的皮热庭院窗、1 号独立展柜与 3 号立柜确定朝向。马里出土的[两位乐师](https://collections.louvre.fr/en/ark:/53355/cl010120542)高 23.1 厘米，[女子头像](https://collections.louvre.fr/en/ark:/53355/cl010120546)高 14.8 厘米。3 号柜在左，预留 ±1 米。窗下 4 号柜由四件长 20.7、23.5、30.8、39.5 厘米的舟形器皿和浅盘识别，预留 ±0.6 米。独立柜遮住画面左侧，仅使用右侧可见区域贴图。窗右 5 号柜的成串饰品与金棒对应首饰记录，预留 ±0.5 米。两粒红玉髓珠的相对位置按长度推定。侧面反光及局部遮挡保留在贴图中。
- [235 厅全幅](https://collections.louvre.fr/media/room_image/_MG_6218.jpg) 中的 8 号柜位于通往马里厅的门洞左侧。参照高 27 厘米的[萨塔姆像](https://collections.louvre.fr/en/ark:/53355/cl010121503)、高 25.5 厘米的[吉纳克奉献像](https://collections.louvre.fr/en/ark:/53355/cl010121515)和高 27 厘米的[宴饮图石板](https://collections.louvre.fr/en/ark:/53355/cl010155077)，核对陈列台高度和缩短关系。预留 ±1 米。近似头像按发式、像座相对尺度和面部特征比对，需在取得更近照片时复查。
- [236 厅全幅](https://collections.louvre.fr/media/room_image/_MG_6222.jpg) 在门洞左面有带吉尔苏浮雕的大柜。以高 39 厘米的[乌尔南舍浮雕](https://collections.louvre.fr/en/ark:/53355/cl010121762)、高 29 厘米的[卵形奠基石](https://collections.louvre.fr/en/ark:/53355/cl010120623)和直径 38.8 厘米的圆座交叉判定 5 号柜。柜体接近东墙，预留 ±1.5 米。上一版的皮热庭院南侧柱列超出庭院，已按平面图退回三厅以北。
- 1 号柜的埃比赫伊尔像按馆藏尺寸高 52.5、宽 20.6、厚 30 厘米取水平截面，正面照片见藏品位置表。[侧面照片](https://collections.louvre.fr/media/cache/large/0000000021/0000120528/0000215625_OG.JPG) © 2011 Musée du Louvre, Dist. GrandPalaisRmn / Raphaël Chipault。背面纹理由 2.15 版补入，截面和遮挡处按相邻轮廓推算，玻璃、壁面及窗外庭院作了简化。

[展柜登记表](reports/Louvre-cases.csv)依 ARK 列出 2,504 幅馆藏图片的原始链接、署名、像素和对应实景。24 条记录另选较大的第二或第三视图，未对低分辨率图片插值。原图权利归相应权利人，仅供个人及团队内部研习。538 条图像点位中，196 条用归一到 2200 像素宽的全幅照片登记，28 条保留 3226 像素原始宽度，39 条来自 229 厅的 4608 像素原照，109 条来自 230 厅不同宽度的实景或拼图，87 条来自 228 厅八张双面柜照，79 条来自 227 厅五组柜照。程序把 4 个角点拟合为单应变换，再把照片上的椭圆点击区域与三维玻璃柜正面对应。每件投影位置横向和垂直各预留约 ±0.2 米，叠放、离玻璃的距离和拍摄视差仍待核实。1,442 条仅到柜的记录，像素列留空，模型坐标指向柜中心。227 厅的 243 条、227 bis 专题厅的 41 条、233 厅 5 号柜的 19 条及 228 厅 1、6 号柜的 43 条、234 厅 2、6、7 号柜的 145 条记录不含柜体坐标。

`src/shared/cabinets.js` 存放展柜变换和观赏点，`src/catalog/caseReadings.json` 中的标记以半幅像素表示。`src/catalog/caseTitles.json` 与 `src/catalog/caseNotes.js` 负责其余记录的名称和题材背景。图像清单 `src/catalog/caseImages.json` 的数组包含宽、高和可选的原档案图片下标，默认为 0。检查展品位置时使用 `scripts/caseEvidence.mjs` 和独立复核页。调整馆藏快照时先校验柜号、展厅、ARK 与图片下标，再更新点位。

### 66 个柜号档案的时间差异

2026 年 12 月 14 日逐条请求馆方 JSON，核实 2,504 个 ARK、馆翼、楼层、厅号和柜号。返回记录的修订日期介于 2025 年 8 月 19 日和 2026 年 8 月 11 日之间。2,377 条仍标示同厅同柜，119 条为 `non exposé`。后者有 21 条原列 227 厅，14 条原列 228 厅，4 条原列 229 厅，8 条原列 230 厅，1 条原列 231 厅 4 号柜，1 条原列 232 厅 3 号柜，5 条原列 233 厅 2、4、5 号柜，32 条原列 234 厅 3、7 号柜，15 条原列 235 厅 9 号柜，18 条原列 236 厅 1、2、4、5、6 号柜。“未展出”仅反映馆方条目的位置字段，无法据此确定具体撤展日期或原因。

| 历史实景中仍有图像点位的作品 | 2025 年 6 月位置 | 后续馆方条目 |
|---|---|---|
| 汉谟拉比四十三年年名表 | 227 厅 1 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010168465.json) |
| 汉谟拉比开凿运河纪念铭板 | 227 厅 1 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010172975.json) |
| 牛人与放射状圆盘 | 227 厅 6 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010119504.json) |
| 编发女子祈祷像 | 227 厅 8a 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010120530.json) |
| 佩胸饰的女子像 | 227 厅 8a 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010120559.json) |
| 亚赫敦·利姆铭文陶盘 | 227 厅 10 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010143051.json) |
| 水中探出的山羊 | 228 厅 4 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010119645.json) |
| 古地亚的奠酒杯 | 228 厅 4 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010143800.json) |
| 陶船模型 | 228 厅 4 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010119097.json) |
| 金色棕榈树干包片 | 229 厅 1 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010120492.json) |
| 黄金奠基铭板 | 229 厅 1 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010144642.json) |
| 白银奠基铭板 | 229 厅 1 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010146085.json) |
| 青铜棕榈树干包片 | 229 厅 1 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010172613.json) |
| 祭坛上的塔尼特符号碑 | 233 厅 2 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010147899.json) |
| 两位乐师 | 234 厅 3 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010120542.json) |
| 牛群与芦苇棚纹石器残片 | 236 厅 2 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010169540.json) |
| 恩美铁那铭文锥 A | 236 厅 4 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010120625.json) |
| 埃安那图姆的历史铭文锥残片 | 236 厅 4 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010165294.json) |
| 祭司杜杜浮雕 | 236 厅 6 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010121765.json) |
| 恩美铁那银瓶 | 236 厅 6 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010120706.json) |
| 贝壳灯 | 236 厅 6 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010140075.json) |
| 携鱼者浮雕 | 236 厅 5 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010121773.json) |
| 奠酒仪式浮雕 | 236 厅 5 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010121761.json) |
| 乌尔南舍浮雕 | 236 厅 5 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010121762.json) |
| 狮首鹰与双狮浮雕 | 236 厅 5 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010121768.json) |
| 狮与公牛纹记账泥板 | 232 厅 5 号柜 | [巴约讷博纳－埃勒博物馆](https://collections.louvre.fr/en/ark:/53355/cl010176885.json) |
| 船神与神庙纹滚筒印章 | 235 厅 9 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010165063.json) |
| 船神与蝎子纹滚筒印章 | 235 厅 9 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010145847.json) |
| 宽带绞丝金戒 | 235 厅 9 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010136104.json) |
| 开口舟形金耳环 | 235 厅 9 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010136101.json) |
| 带细金丝的舟形耳环 | 235 厅 9 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010136100.json) |
| 人牛与双牛金坠饰 | 235 厅 9 号柜 | [未展出](https://collections.louvre.fr/en/ark:/53355/cl010135574.json) |

232 厅另外三条变动包括 [SB 3168](https://collections.louvre.fr/en/ark:/53355/cl010122774.json) 改记同厅 V4 MET、[SB 5692](https://collections.louvre.fr/en/ark:/53355/cl010122992.json) 未展出与 [AO 22919](https://collections.louvre.fr/en/ark:/53355/cl010147672.json) 改记巴约讷。

复核页的“展厅记录有变”包含上列三十二件已定位作品以及精选作品的五条差异。另 95 条未在柜内逐件定位，见待核对表。66 个柜号复查记录位于 `scripts/caseLocations.json`，仅保存馆方修订时间、厅号和位置原文。若要重查，把登记表末列的馆方 JSON 按 `cl#########.json` 存入同一目录，先备份旧比较结果，运行 `python scripts/check_cases.py 目录`、`npm run registers` 和 `npm run maintenance`，再对比变更。当档案有更新时需复核测试中锁定的历史计数。

### 2.5 版德农厅

[馆方 2024 年南向照片](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/AE240782.jpg)可辨南墙《布鲁图斯判处儿子死刑》与两侧肖像、东墙《罗杰解救安杰莉卡》及相邻上层画作。按 1 层图中 701 的双侧双门和南端单门定向。展墙中心线间距约 16.64 米，以 7.83 × 4.40 米的画幅与门高、窗带比例拟合。四幅顶画的档案各列 0.66 米高、0.82 米宽，与照片中的跨度不合，拱顶按大厅比例单独缩放。窗带重复使用东墙照片，中央花饰以北向照片局部对称展开。挂画中心沿墙约 ±0.9 米，垂直约 ±0.7 米。穹顶中心高约 23 米，预留 ±2 米。长凳、门套和灯架为照片比例近似。由此向 711 望去可见《基督下葬》，跨过门槛进入独立坐标场景。

| 方向 | 辅助照片及来源 | 画面 |
|---|---|---|
| 北 | [smerikal，2011，CC BY-SA 2.0](https://commons.wikimedia.org/wiki/File:Salon_Denon_%286235582484%29.jpg) | 上层《维吉尼娅之死》，顶画为弗朗索瓦一世 |
| 东 | [Mbzt，2012，CC BY 3.0](https://commons.wikimedia.org/wiki/File:P1080776_Louvre_salle_rwk.JPG) | 上层按拉斐尔、亨利四世、伊丽莎白一世排列，顶画为路易十四。下层曾更换，以 2024 年馆照为准 |
| 南 | [smerikal，2011，CC BY-SA 2.0](https://commons.wikimedia.org/wiki/File:Louvres_most_astounding_room_%286235584118%29.jpg) | 顶画为拿破仑一世 |
| 西 | [Kimberly Vardeman，2011，CC BY 2.0](https://commons.wikimedia.org/wiki/File:Salon_Denon_%286284452707%29.jpg) | 上层《费德尔与伊波利特》和《安德洛玛刻与皮洛士》，顶画为圣路易 |

影像衍生的窗带与中央花饰沿用各自原许可。编号 558 的[馆藏记录](https://collections.louvre.fr/ark:/53355/cl010065589)有两组宽高，取最先列出的米制尺寸 2.92 × 3.90 米。无法确认墙位，仅列图录。快照中同厅的《米兰大教堂内部》在较新馆方记录中标为未展出。

### 2.5 版黎塞留馆的早期法国绘画

[832 厅](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/SO090038.jpg)、[833 厅](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/SO090036.jpg)和 [834 厅](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/SO090035.jpg)的馆方照片均署名 Stéphane Olivier，2009 年。隔墙、通道与画框宽度确定主体作品的相对位置。画心沿墙约 ±0.5 米，高度约 ±0.25 米。832 厅《布尔邦祭坛画》的弧边取自作品照片，金属围栏和灯轨简化。其余墙面仍缺作品。

832 厅独立玻璃柜中，左侧红绿衣摆与[《朝拜圣婴》RF 966](https://collections.louvre.fr/ark:/53355/cl010060658)背面的主教袍角吻合。右侧衣裙、浅盘与[《圣母访亲》RF 1991 12](https://collections.louvre.fr/ark:/53355/cl010063702)背面的圣露西亚吻合。用木板宽 47.5 和 47.2 厘米拟合柜内距离，背面朝东，正面朝西。展柜位置约 ±1.2 米，画心高约 ±0.15 米。835 厅照片与现有圆形画册图的人物位置不一致，待补充证据。

### 2.4 版阿波罗长廊

705 厅位于德农馆 1 层。按馆方[展厅实景 AE260949](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/AE260949%20-%20Collections.jpg)确定观看方向、窗墙、木地板和护壁的关系。照片署名为 © 2026 Musée du Louvre, Dist. GrandPalaisRmn / Audrey Viger。2025 年 6 月快照有 376 条记录，其中 11 幅拱顶画、28 幅挂毯和北入口锻铁门共有 40 个三维观赏点，其余 336 件按历史分区查阅。2026 年的现场图中没有旧照里的中央展柜，未将这些历史展柜植入同一场景。房间号以馆藏网为准，不表示开放情况。

| 项目 | 依据及使用方法 | 尚需复核 |
|---|---|---|
| 平面 | [法国国家博物馆联合会 Panorama de l’art](https://panoramadelart.com/analyse/palais-du-louvre-galerie-dapollon)记载长 60 米、宽 9 米、12 扇窗。沿一层图中 705 厅的长轴，以北门中心为原点，向南为纵深。按照片分配东侧 11 个开间及南端 1 个开间 | 图上的 80.4 单位按主尺度只长 52.3 米。保留北门，单独延长模型和碰撞范围。小地图按行走距离显示，全馆地图用反变换投回原图。北门宽度、侧墙开间和窗洞深度没有现场测量值 |
| 拱顶 | 对照[拱顶分区图](https://commons.wikimedia.org/wiki/File:Galerie_apollon_sch%C3%A9ma_des_peintures_du_plafond.JPG)和[长廊专条](https://fr.wikipedia.org/wiki/Galerie_d%27Apollon)。北至南为大地、夜、黄昏、阿波罗、晨星、黎明、水。北侧一对为春、冬，南侧为秋、夏。以椭圆筒拱和两端半穹顶分配画幅 | 拱脚 5.94 米、拱顶 9.68 米为照片推算。沿轴约 ±1.5 米，高度约 ±0.8 米。端部 12 米的档案宽度不可直接当作平面尺寸。INV 6825《黎明》档案尺寸 0.66 × 0.82 米，与照片中的八角隔框比例不合，图录保留原数，模型以《夜》的隔框对称推算 |
| 挂毯 | 以 Faqscl 于 2014 年 8 月 29 日 17:41 至 17:49 的连续照片核对顺序，辅以[从南向北](https://commons.wikimedia.org/wiki/File:Louvre%2C_Galerie_d%27_Apollon_8541040745_Jpg_%28165453737%29.jpg)、[从北向南](https://commons.wikimedia.org/wiki/File:General_view_of_the_Galerie_d%27Apollon_%2829998163890%29.jpg)、[南端望向天顶](https://commons.wikimedia.org/wiki/File:Galleria_d%27apollo_04.JPG)及 2026 年厅照。可辨认维斯孔蒂与安吉耶、佩尔西耶与迪佩拉克等相对关系。四幅君主肖像宽 2.33 至 2.395 米，分布在长墙中段 | 按同组拍摄顺序推定的位置可能偏一个开间，约 5 米。开间内约 ±0.65 米，垂直约 ±0.4 米。相机拍摄时间只作线索，不等于逐件现场定位。部分照片有展柜灯光反射。门扇、镀金灰塑、护壁图案在相同类型的开间复用，未逐格测绘 |

维护时可在 `src/rooms/apollo/apollo.js` 核对分区和顺序，在 `src/rooms/apollo/apolloScene.js` 核对曲面、灯光与饰面。挂毯照片按四角校正取景，独立详情保留来源照片。39 件馆藏号、尺寸和文件页列在[作品位置表](reports/Louvre-art.csv)，逐图署名与许可、衍生贴图处理方法见 [THIRD-PARTY.txt](public/THIRD-PARTY.txt)。照片由 Faqscl、Shonagon、MOSSOT、Neoclassicism Enthusiast、Thesupermat、Sailko、Mario Leonardo Iñiguez 和 Thomas Roessler 等提供。按原署名许可使用。

### 2.4 版夏尔·勒布伦厅

叙利馆 2 层 914 厅的[馆方照片](https://collections.louvre.fr/en/recherche?location%5B0%5D=291960)由 Antoine Mongodin 摄于 2019 年。馆藏档案中 8 件作品都保留了馆方高清图、编号及尺寸，6 件在厅照可见范围内。以二层平面中的两侧开口定位西端短墙。照片中人物和树木帮助辨认《亚历山大与波罗斯》，白马与雄鹰可辨《阿尔贝拉之战》。端墙上层帐幔、下层坡地与远方城镇分别对应《墨勒阿革洛斯之死》和《从曼斯费尔德浴场眺望卢森堡城》。右缘白衣人物见于《亚历山大进入巴比伦》。左缘《渡过格拉尼库斯河》按局部、题材与四幅组画排除推定，仍须反向照片验证。《墨勒阿革洛斯与阿塔兰忒狩猎》和《路易十四抵达马斯特里赫特城外的营地》只有厅号，暂未挂墙。

- [INV 2897](https://collections.louvre.fr/en/ark:/53355/cl010060589) 与 [INV 2894](https://collections.louvre.fr/en/ark:/53355/cl010060586) 带框宽为 12.83 和 10.76 米。同墙至少需要 23.59 米。原图短墙到东墙只有 22.1 米，长墙继续向西延伸至 840.1 单位。利用两侧通道间的空间，把短墙从 848.5 调到 844.1 单位，留出约 24.96 米墙长。短墙宽约 6.24 米，依据上层画宽 4.85 米和厅照比例推算。保留外轮廓与通往 913 厅的开口。
- 长墙装有四幅大画。低护栏、两排六张长凳、中央采光顶和左边上行台阶据厅照概括。台阶 9 级、升高约 1.45 米，仅复现照片可见段。墙面方位、台阶高度及平台背面都需要更多资料。沿墙位置约 ±1.5 米，高度约 ±0.4 米。`src/rooms/lebrun/lebrun.js` 记录平面和碰撞范围，`src/catalog/collection.js` 记录作品位置，`src/core/architecture.js` 记录家具和照明。

### 2.3 版迪沙泰尔厅

707 厅位于德农馆 1 层，馆方图号 291857。平面上 706 位于北侧，708 位于南侧。现场照与分层图用通向 706 的柱列和门洞相互定向。模型展示本批快照所属的 5 个 ARK，不能据此断定其他年代没有增减。

| 作品 | 位置依据 | 制作与复核 |
|---|---|---|
| [RF 265](https://collections.louvre.fr/en/ark:/53355/cl010066248)、[MI 715](https://collections.louvre.fr/en/ark:/53355/cl010064959) | [Stéphane Olivier，2009 年厅照](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/SO090111.jpg) | 望向 706 厅时，左边的《祝福的基督》高 1.4 米，右边长墙的拱顶壁画高 4.35 米。沿墙预留 ±0.45、±1.6 米，高度均为 ±0.35 米。 |
| [MI 714](https://collections.louvre.fr/en/ark:/53355/cl010064960)、[MI 713](https://collections.louvre.fr/en/ark:/53355/cl010064961) | [Tangopaso，2021 年 12 月 9 日](https://commons.wikimedia.org/wiki/File:Salle_Duch%C3%A2tel_1.jpg) | 从北侧望向 708，左为《三王来朝》，右为《耶稣诞生》。对照东墙拱顶壁画复核方向。两幅均高 2.22 米、宽 1.65 米，沿墙预留 ±0.55 米、高度 ±0.35 米。 |
| [INV 6626](https://collections.louvre.fr/en/ark:/53355/cl010060953) | [Livioandronico2013 的天顶正视照](https://commons.wikimedia.org/wiki/File:The_triumph_of_french_painting_The_apotheosis_of_Poussin%2C_Le_Sueur_and_Le_Brune_-_Louvre.jpg)及 2021 年厅照 | 2025 年快照标为 0.815 × 0.36 米，改用 2026-06-26 修订的 8.05 × 3.48 米。画面水平置于厅顶，四周设弧面过渡。中心横向预留 ±0.6 米，距地高度设为 8.09 米，预留 ±1.6 米。 |

门洞、低栏、踢脚护墙、石材拼花和墙顶灯具依现场照简化。照片与输入贴图独立保留，弧面用几何展开坐标映射。天顶环带图片及其缩放、曲面映射沿用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)，门廊照片由 Tangopaso 释放至公有领域。壁画及天顶画正面照片来自各件馆方条目，详见 [署名表](public/THIRD-PARTY.txt)。

### 2.2 版逐墙核对

本批从图录移入场景 5 件，新增 23 件，涵盖 8 个空间。馆藏位置可确定厅号，有时还包括柜号，未给出墙面坐标。程序先比对画面、画幅及外框，再按同墙次序、邻近开口、窗列和转角推算方向。下表依据的厅照可在 P 面板对照。方向若推反，实际偏差可能超过所列预留量。

| 展厅与现场依据 | 可核对的内容 | 建模与限制 |
|---|---|---|
| [635 古王国](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/CD100846.jpg)，2020 | 独立黑柜中是盘腿坐像，藏品档案注明 Vitrine 10，高 53.7 厘米、宽 44 厘米、深 35 厘米 | 侧影与右侧窗列推算柜位，纵向约 ±5 米。展柜、窗列与顶灯为简化几何。照片轮廓不能还原侧背细节 |
| [824 枫丹白露第二画派](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/SO090021.jpg)，2009 | 525 居上，526 在下，522 在旁。121 在通往邻厅的门旁 | 按开口还原相对关系。照片最右的《爱神的葬礼》RF 1954 4 在[馆方记录](https://collections.louvre.fr/en/ark:/53355/cl010065501)中属 823 厅，未在 824 厅挂出 |
| [825 普桑](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/_MG_5992.jpg)，2019 | 505 至 508 连续四幅，画框合宽 7.92 米，502 在转角另一面 | 依照长墙倾角放置，预留间隔约 0.39 米。图录收录的《阿卡迪亚的牧人》未在这张照片中出现 |
| [912 拉图尔](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/_MG_5645.jpg)，2019 | 123 是独立展板上的纸牌场景。相邻墙从左到右为 504、512、503、509 | 根据平面图中央隔断、墙脚风口及防护栏定位。照片左端的小画没有充分依据，不纳入本组 |
| [917 华托](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/_MG_5670.jpg)，2019 | 112 位于浅色画墙，500 位于转角的浅蓝墙，长凳位于二者前方 | 用带框尺寸确定画幅比例。500 采用 2024 年修复后图像，厅照为较早状态 |
| [940 安格尔](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/_MG_0936.jpg)，2019 | 501 圆画外框 1.4 米见方。527 在照片左墙，手与椅背可作对照 | 未复原上层整排人物稿，309 仍只收在图录。展墙朝向推算自侧面开口 |
| [700 朝向双门](https://commons.wikimedia.org/wiki/File:Salle_Mollien_%28salle_700%29_-_Palais_du_Louvre_-_2024.jpg)，2024 | 北侧 126、515、520。南侧见上表的 2010 年照片 | 通过双门确定观察方向。2010 年南墙选段依次为 521、101、516、100，中间还悬挂其他未纳入作品。两次拍摄之间有改挂 |
| [702 朝向胜利女神](https://commons.wikimedia.org/wiki/File:Salle_Daru_%2829663932033%29.jpg)，2016 | 518 在加冕礼旁，另一侧的 517 可在 2019 年照片核对。南侧 103、513、514 见馆方厅照 | 依据单拱门与双门判断朝向，以加冕礼画幅为尺度参照。上下错层的小画未逐一恢复 |

五个 2 层画厅的预留量沿墙约 ±2 米，垂直约 ±0.5 米。参照画框高度和顶缘关系，天井下缘设为约 4.8 至 5.5 米。局部天窗尺度、纹理、座椅、照明和墙面色调为视觉近似。对 700 与 702 厅沿用上表 ±5 米和 ±0.7 米预留量。展位图和相机取自同一套模型坐标，圆点编号为避免遮挡可略作偏移，金色线段保留模型中的真实范围。观赏点为互动设置，不代表拍摄机位。

### 图片使用

700、702 厅四张附加照片分别来自 Shonagon（CC0）、vasse nicolas,antoine 和 Mario Leonardo Iñiguez（[CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)）、Cheng-en Cheng（[CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)）。503 和 522 的作品图片由 Philippe Lelong 拍摄，使用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。参考照片采用 Commons 缩略图，标记由界面单独叠加。署名与原始链接见 [授权记录](public/THIRD-PARTY.txt) 与位置表。

《奴隶》两张照片由 Jörg Bittner Unna 拍摄，采用 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)。卡诺瓦作品照片为 Jean-Pol GRANDMONT，采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。埃比赫伊尔由 Applejuice 拍摄，采用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。让娜·德夫勒的圣母子像由 Shonagon 以 CC0 提供。各项图像缩放与轮廓映射的来源和许可见作品详情及登记表。

仅供内部教育体验。馆方中幅图、图纸及资料须遵守[卢浮宫馆藏网站使用条款](https://collections.louvre.fr/en/page/cgu)。馆方照片保留署名及原始链接，801 厅端墙肖像在详情中列出 Jean Schormans 的摄影署名和馆藏永久链接。Wikimedia Commons 具体文件页见 [reports/Louvre-art.csv](reports/Louvre-art.csv)。米洛的维纳斯照片为 Livioandronico2013，按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 使用。汉谟拉比法典照片为 Mbzt，按 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) 使用。710 厅历史照片为 Coyau，按 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) 使用。缩放、轮廓展示及带标记的相应图像沿用原图许可。其他素材的相关许可见文件页和 `public/THIRD-PARTY.txt`。本项目不代表卢浮宫或其合作机构。对外发布和商业使用需另行核实授权。

## 德农馆 1 层档案复查

[汇总表](reports/Louvre-Denon-1.csv)与[逐件表](reports/Louvre-Denon-1-audit.csv)按 2025 年 6 月的展厅号归类。用每条档案的 ARK 比对 2026 年 12 月 14 日取得的馆方记录，保留两个日期的位置原文。18 个图区共有 1,012 条档案、4,508 张馆图。1,011 条有本地图片，310 条与同厅的单件位置相匹配。这两项会重叠。702 条待确认具体展位，含后来已撤展或调厅的作品。

- 607 条位置原文一致，105 条厅号相同但措辞或分区有变化。仅凭文字变化不能推断实物移动。
- 4 条涉及其他厅号。RF 1982 75 从 700 变为 701，INV 7077 从 700 变为 702，MR 129 从 705 变为 519，RF 1983 50 从 716 变为 712。
- 288 条现标为未展出，8 条为其他位置。使用 `scripts/review_floor.py` 复核时须提供相同日期留存的馆方 JSON。逐件表保留链接，馆方后续更新可能改变复查结果。

## 711 厅选件

**2.16 版复查**　[44 条历史档案](reports/Louvre-711.csv)按 2025 年 6 月的分区收录，28 条主厅、13 条前厅、3 条只给厅号。2026 年 12 月 14 日核对各自的馆方 JSON，25 条主厅、10 条前厅、3 条只有厅号，另 6 条标为未展出。[逐件复查表](reports/Louvre-711-audit.csv)并列两次位置记录和馆方修订日期。展厅快照本身不能确定哪一面墙。

**图片和导读**　[清单](reports/Louvre-711.csv)按 ARK 列出 361 个馆方图像链接、逐图署名、17 张原有图像、两种语言的作品名与导读。编号 30 至 73 中的 27 件增补作品以馆方首图为主图，资料见 [作品表](reports/Louvre-art.csv)。其余 334 张馆图见 `src/rooms/states/statesViews.json`。两幅《兔子圣母》共用一张现场照片，计两次引用，合计 380 次引用、379 个不同的来源链接。本组资料仅供个人或团队内部研习。标为馆方图像的摄影作品保留原权利人署名，原作进入公有领域并不代表其照片可任意再发行。

**定位口径**　38 件可走近的绘画中有 34 件与上述 44 条记录重合，5、11、13、23 另见其他时期陈列。3、30、35、38、58、59、68、70、71、72 暂无足够照片确认到墙面。

[2022 年 5 月 25 日两幅《兔子圣母》](https://commons.wikimedia.org/wiki/File:Madonne_au_Lapin_par_Titien_et_Manet.jpg)由 Tangopaso 摄，文件页标作公有领域。马奈 RF 2017 7 在提香 INV 743 正上方。由两画高 0.70 和 0.71 米、框间距与照片透视估算，两画中心相差约 1.07 米，垂直预留 ±0.5 米。提香横向位置沿用 2021 年 12 月的转角照，预留约 ±1 米。2021 年照片内上方尚空，右侧为《弗朗索瓦一世》。2022 年近照右下角只露出《镜前的女子》展签，未据此替换右侧画作。场景组合了两个日期，实景页按时间分开。

### 原有 22 件的图像来源

尺寸来自下表所链卢浮宫馆藏记录，访问日期 2026-12-13。照片按 Wikimedia Commons 文件页的标记记录。每幅均另制等比缩略图。Mbzt、APK 的图片使用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)，缩放版本以同一许可提供。PDM 表示来源页面标作公有领域。仅供本项目内部预览，另行发布前请按发行地复核权利。

|编号|馆藏|作品尺寸（高 × 宽，米）|图像与来源|许可标记|像素|
|---|---|---|---|---|---|
|0|[INV 779](https://collections.louvre.fr/en/ark:/53355/cl010062370)|0.794 × 0.534|[C2RMF](https://commons.wikimedia.org/wiki/File:Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg)|PDM|3757 × 5600|
|1|[INV 142](https://collections.louvre.fr/en/ark:/53355/cl010064382)|6.77 × 9.94|[Paolo Veronese 008](https://commons.wikimedia.org/wiki/File:Paolo_Veronese_008.jpg)|PDM|4214 × 2863|
|8|[INV 147](https://collections.louvre.fr/en/ark:/53355/cl010064379)|5.6 × 3.3|[APK](https://commons.wikimedia.org/wiki/File:Jupiter_Hurling_Thunderbolts_at_the_Vices.jpg)|CC BY-SA 4.0|1280 × 2006|
|7|[INV 570](https://collections.louvre.fr/en/ark:/53355/cl010064392)|1.43 × 3.62|[Mbzt](https://commons.wikimedia.org/wiki/File:F0427_Louvre_Le_Tintoret_Le_Paradis_INV570_rwk.jpg)|CC BY-SA 4.0|5496 × 2124|
|25|[INV 139](https://collections.louvre.fr/en/ark:/53355/cl010066781)|1.0 × 0.99|[Louvre](https://commons.wikimedia.org/wiki/File:Veronese_-_Vierge_%C3%A0_l%27Enfant_avec_saint_Georges_et_sainte_Justine_pr%C3%A9sentant_un_b%C3%A9n%C3%A9dictin_agenouill%C3%A9%2C_INV_139_%3B_MR_392.jpg)|PDM|1280 × 1283|
|12|[INV 752](https://collections.louvre.fr/en/ark:/53355/cl010062278)|1.96 × 3.85|[Musée du Louvre](https://commons.wikimedia.org/wiki/File:Jupiter_and_Antiope%2C_by_Titian.jpg)|PDM|5374 × 2678|
|24|[INV 742](https://collections.louvre.fr/en/ark:/53355/cl010066783)|1.125 × 1.39|[Shonagon](https://commons.wikimedia.org/wiki/File:La_Vierge_%C3%A0_l%27Enfant_avec_saint_%C3%89tienne%2C_saint_J%C3%A9r%C3%B4me_et_saint_Maurice_-_Titien_-_Mus%C3%A9e_du_Louvre_Peintures_INV_742.jpg)|PDM|3590 × 2852|
|20|[INV 137](https://collections.louvre.fr/en/ark:/53355/cl010061271)|2.0 × 2.03|[Wilfredo Rodríguez](https://commons.wikimedia.org/wiki/File:Susannah_and_the_Elders_-_Paolo_Veronese_-_Louvre_INV_137.jpg)|CC0|4533 × 4575|
|16|[INV 746](https://collections.louvre.fr/en/ark:/53355/cl010062280)|1.69 × 2.44|[Shonagon](https://commons.wikimedia.org/wiki/File:Les_P%C3%A8lerins_d%27Emma%C3%BCs_-_Titien_-_Mus%C3%A9e_du_Louvre_Peintures_INV_746_%3B_MR_517.jpg)|PDM|5600 × 3717|
|14|[INV 748](https://collections.louvre.fr/en/ark:/53355/cl010064395)|3.03 × 1.8|[The Yorck Project](https://commons.wikimedia.org/wiki/File:Titian_-_Christ_crowned_with_Thorns_-_Louvre.jpg)|PDM|1920 × 3278|
|4|[INV 757](https://collections.louvre.fr/en/ark:/53355/cl010062290)|1.0 × 0.89|[The Yorck Project](https://commons.wikimedia.org/wiki/File:Tizian_079.jpg)|PDM|1920 × 2154|
|5|[INV 146](https://collections.louvre.fr/en/ark:/53355/cl010067589)|2.42 × 4.16|[Shonagon](https://commons.wikimedia.org/wiki/File:Les_P%C3%A8lerins_d%27Emma%C3%BCs_-_Paolo_Veronese_-_Mus%C3%A9e_du_Louvre_Peintures_INV_146_%3B_MR_385.jpg)|CC0|5600 × 3216|
|10|[INV 138](https://collections.louvre.fr/en/ark:/53355/cl010061270)|2.06 × 3.34|[Shonagon](https://commons.wikimedia.org/wiki/File:Esther_et_Assu%C3%A9rus_-_Paul_V%C3%A9ron%C3%A8se_-_Mus%C3%A9e_du_Louvre_Peintures_INV_138_%3B_MR_387.jpg)|PDM|5600 × 3417|
|11|[INV 145](https://collections.louvre.fr/en/ark:/53355/cl010061292)|1.02 × 1.02|[Louvre](https://commons.wikimedia.org/wiki/File:Veronese_-_La_Crucifixion%2C_INV_145_%3B_MR_389.jpg)|PDM|1280 × 1284|
|23|[INV 149](https://collections.louvre.fr/en/ark:/53355/cl010064380)|1.15 × 0.95|[Louvre](https://commons.wikimedia.org/wiki/File:Veronese_-_Femme_avec_un_enfant_et_un_chien%2C_INV_149_%3B_MR_395.jpg)|PDM|960 × 1149|
|9|[INV 743](https://collections.louvre.fr/en/ark:/53355/cl010062261)|0.71 × 0.87|[Louvre](https://commons.wikimedia.org/wiki/File:La_Vierge_au_Lapin_%C3%A0_la_Loupe.jpg)|PDM|1920 × 1559|
|21|[INV 753](https://collections.louvre.fr/en/ark:/53355/cl010062269)|1.09 × 0.89|[Gallerix](https://commons.wikimedia.org/wiki/File:Titian_francis_I_of_france.jpg)|PDM|1920 × 2337|
|13|[INV 749](https://collections.louvre.fr/en/ark:/53355/cl010062279)|1.48 × 2.12|[Shonagon](https://commons.wikimedia.org/wiki/File:Le_Transport_du_Christ_vers_le_tombeau_-_Titien_-_Mus%C3%A9e_du_Louvre_Peintures_INV_749_%3B_MR_516.jpg)|CC0|5600 × 3462|
|22|[INV 754](https://collections.louvre.fr/en/ark:/53355/cl010066480)|1.23 × 1.07|[Stephane.magnenat](https://commons.wikimedia.org/wiki/File:Titien_-_Conjugal_allegory_-_Louvre.jpg)|PDM|1280 × 1246|
|2|[INV 71](https://collections.louvre.fr/en/ark:/53355/cl010062281)|1.05 × 1.37|[C2RMF](https://commons.wikimedia.org/wiki/File:Le_Concert_champ%C3%AAtre%2C_by_Titian%2C_from_C2RMF_retouchedFXD.jpg)|PDM|3840 × 3057|
|3|[INV 755](https://collections.louvre.fr/en/ark:/53355/cl010062292)|0.99 × 0.76|[C2RMF](https://commons.wikimedia.org/wiki/File:Portrait_d%27une_Femme_%C3%A0_sa_Toilette%2C_by_Titian%2C_from_C2RMF_retouched.jpg)|PDM|3840 × 4764|
|6|[RF 2111](https://collections.louvre.fr/en/ark:/53355/cl010065927)|1.19 × 1.03|[Louvre](https://commons.wikimedia.org/wiki/File:Veronese_-_Une_patricienne_de_Venise%2C_dit_La_Belle_Nani%2C_vers_1560%2C_RF_2111.jpg)|PDM|1280 × 1494|

## 建筑和陈列依据

德农馆 1 层 711 厅使用独立的局部模型。场景按 2019 年改造后的面貌制作，门口切换到全馆分层场景，场内只收录有图像证据的选件。选取的陈列照片跨越多个日期，不能据此判断某日实际在展作品或开放路线。没有使用馆方测绘图、激光点云或现场测距。

- [卢浮宫国家厅专题](https://www.louvre.fr/en/explore/the-palace/from-the-mona-lisa-to-the-wedding-feast-at-cana)明确写有德农馆、1 层、711 厅，夜蓝墙色、顶部天光、独立陈列的《蒙娜丽莎》和正对它的《迦拿的婚宴》。[馆方正面照片](https://api-www.louvre.fr/sites/default/files/2020-12/la-joconde-salle-des-etats.jpg)用于校对展柜、弧形木栏和拼花地板。
- [2026 年 5 月导览图](https://api-www.louvre.fr/sites/default/files/2026-05/2026-05_Plan_Louvre_EN.pdf)，[馆方地图入口](https://www.louvre.fr/en/visit/map-entrances-directions)。确认 711 与 701、大画廊的相对关系。此图是轴测导览示意，不直接从图上读取米数。模型中的门洞、封闭端和指北方向是简化表达，不作实际导航。
- [正面远景](https://commons.wikimedia.org/wiki/File:Salle_des_%C3%89tats_-_salle_de_la_Joconde_-_Mona_Lisa_room_-_after_2109_renovation_-_2.jpg)和[同组照片](https://commons.wikimedia.org/wiki/Category:Salle_des_%C3%89tats_-_Mona_Lisa_room,_after_2109_renovation)用于比较开场画面、天窗格栅、檐口、金属外框、画面悬挂线及护栏。文件名中的 2109 沿用来源拼写。
- [左墙](https://commons.wikimedia.org/wiki/File:Salle_de_la_Joconde,_cot%C3%A9_gauche.jpg)和[右墙](https://commons.wikimedia.org/wiki/File:Salle_de_la_Joconde,_cot%C3%A9_droit.jpg)由 Tangopaso 摄于 2021 年 12 月 15 日，文件页标作公有领域。面向《蒙娜丽莎》时，左墙从入口向里可辨上下两层的 36 与 46、20、12 下方的 40 与 24、8、7 下方的 31、37、25 下方的 49。49 的辨认依据为上方亮天、左缘建筑和下部人物群，照片下部有遮挡，后续应复核。右墙依次可见 32 与 45、16、55 与 43、51 与 14、47 与 4、5、10 下方的 11 与 23。以圆形画面的直径 1.09 和 1.21 米确定两侧金色方框中的内圈。
- [前厅转角](https://commons.wikimedia.org/wiki/File:Salle_derri%C3%A8re_celle_de_la_Joconde_1.jpg)、[展墙背面照片 2](https://commons.wikimedia.org/wiki/File:Salle_derri%C3%A8re_celle_de_la_Joconde_2.jpg)及[照片 3](https://commons.wikimedia.org/wiki/File:Salle_derri%C3%A8re_celle_de_la_Joconde_3.jpg)由 Tangopaso 摄于 2021 年 12 月 29 日，文件页标作公有领域。结合[2022 年 2 月正面远照](https://commons.wikimedia.org/wiki/File:Salle_des_%C3%89tats_-_salle_de_la_Joconde_-_Mona_Lisa_room_-_after_2109_renovation.jpg)（Shonagon，CC0）核对展墙背面画框朝向与右墙五幅小画的次序。9、21、60 在右墙靠近前厅的一端，64 在相邻端墙上方，66、65、67 在其下方。站在背面面对展墙时，从左到右为 22、13、2。2、21、23、49、60 在照片中可见，较新记录为未展出。
- 画心位置以相邻画框外廓和墙脚线按比例换算。实景圆点的横、纵百分比分别按完整照片的宽、高归一化，见 `src/rooms/states/statesPhotos.json`。上排画心高度预留约 ±0.8 米。展厅长宽与四处端部通道仍依下表估算。

## 估算记录

模型单位为米，中央展墙正面中点的地面为原点，面向《蒙娜丽莎》时右方为 +X，身后为 +Z。实物画幅直接取馆藏档案，馆方未列或不明确的框边厚度按近似值补充。档案与照片的外框可能来自不同年份。标有画框的椭圆画编号 8 按带框外廓贴图。

| 项目 | 采用值 | 依据和不确定性 |
|---|---|---|
| 《蒙娜丽莎》 | 画板 0.794 × 0.534，带附件 1.01 × 0.77 | 馆藏 INV 779；中央展柜比例的参照 |
| 《迦拿的婚宴》 | 画幅 6.77 × 9.94 | 馆藏 INV 142；对面端墙水平比例的参照 |
| 中央独立展墙 | 宽 10.70、高 8.55、厚 0.72 | 正面远景缩到 960 像素宽，金属外框约 341 × 273，画框约 24 × 32。以 1.01 米比 32 像素为比例尺得到约 10.76 × 8.62 米。画框读数若差 2 像素，高宽约有 6% 差异，另有透视和前后距离影响。厚度按侧视估计，可信度较低 |
| 展厅 | 宽 17.8、长 30.8 | 正面视图的展墙占比、两侧通道、两壁多幅带框作品横向累计长度、对面巨幅画与入口相对宽度约束。调节进深使左右画框透视接近照片，端部超出照片的部分误差更大。建议宽度预留约 ±2 米、长度约 ±5 米的后续校正空间 |
| 墙顶和天窗 | 墙高 10.6、采光面约 12.4 | 依中央展墙与檐口的相对高度拟合，垂直尺寸预留约 ±2 米。格栅密度及檐口截面简化 |
| 画心及间距 | 逐件见 src/catalog/gallery.js 的 hanging | 由同墙作品和地面线相对定位。以《蒙娜丽莎》为例，图中画心离地约 66 像素，对应约 2.08 米，模型采用 2.06 米。其他挂位沿墙预留约 ±1 米、高度约 ±0.5 米的校正空间，上层画和照片边缘不确定性更高 |

预留量是建模阶段的经验估计，没有现场测量支持，不能视为经验证的误差上限。墙漆、木纹、画框花饰、光照和展牌由程序近似生成。馆方文本只作史实参照，中英文导读由本项目撰写。公共区域的排队设施、参观者、部分展品和不可访问空间未建模。


## 德农馆 1 层圆厅、平台与壁画厅 · 2.17

以 2025 年 6 月档案的 ARK 与厅号分组，逐条对照后续馆方记录。五厅 47 件中 39 件有独立场景入口。本版增加 25 条双语图录和 18 件单件定位。具体署名与图像网址可查 [701](reports/Louvre-701.csv)、[703](reports/Louvre-703.csv)、[704](reports/Louvre-704.csv)、[706](reports/Louvre-706.csv)、[707](reports/Louvre-707.csv)。[位置与更新日期](reports/Louvre-Denon-1-audit.csv)和[展位估计](reports/Louvre-art.csv)分开保存。较新馆方记录将 CC 209、CC 210 和 INV 7915 标为未展出。

- **704 厅**　[卢浮宫圆厅实景](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/_MG_0997.jpg)与 [2008 年朝南的入口照片](https://commons.wikimedia.org/wiki/File:Rotonde_d%27Apollon_%282703970047%29.jpg)同时可见阿波罗长廊门户及柱列。照片中门上是《水》，由此校准[完整天顶](https://commons.wikimedia.org/wiki/File:Ceiling_of_the_rotonde_d%27Apollon_in_2022.jpg)的南向。圆顶网格对 2022 年照片作椭圆投影与分区裁切，保留 GabbyJonathan23 署名，[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。四个斜向圆章共用 INV 6552。平面图以圆厅中心至 705 门洞的连线确定局部轴，直径约 11.7 米，分区预留 ±0.6 米，高度预留 ±1.5 米。库德三件目录中的小幅尺寸仅用于作品资料。
- **柱与雕像**　向南时右侧女子握卷，左侧女子托起衣褶。MR 1159 到 1162 按高 4.30 米、直径约 0.73 米建模，用各柱馆照中的木框、窗光和铭牌分组。北侧两根的个体编号有互换可能。柱和人物沿墙约 ±0.7 米，高约 ±0.3 米，人物用正面轮廓和馆藏深度构造截面，背面没有实测点云。
- **706 厅**　[北门视线](https://commons.wikimedia.org/wiki/File:Salle_Percier-Fontaine_et_fresque_de_Botticelli_1.jpg)与[馆方南向全景](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/MH250275.jpg)可交叉确定两幅波提切利壁画的相对次序。壁龛头像按面纱和发式匹配，长笛女像依 2021 年陈列。仿青铜装饰与中央画分别可选。[拱券照片](https://commons.wikimedia.org/wiki/File:Salle_Percier-Fontaine_%2849630688182%29.jpg)和[天顶全图](https://commons.wikimedia.org/wiki/File:Plafond_de_la_salle_Percier_et_Fontaine_%E2%80%93_Mus%C3%A9e_du_Louvre.jpg)用于对照开间。北跨天顶平面约 ±0.6 米，高度约 ±1.4 米。柱纹和檐部纹样有重复，地面拼花取自照片比例。重复使用的檐部图案裁自 Neoclassicism Enthusiast 的[现场照片](https://commons.wikimedia.org/wiki/File:Salle_Percier-Fontaine_of_the_Louvre_%2801%29.jpg)，沿用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。
- **位置待考**　701 厅两件、703 平台三件和 706 厅三件只有厅级入口。2011 年照片能确认胜利女神右手在玻璃柜内，但与 2025 年平台视线无法准确配准。图片和双语说明可从本厅目录打开，无虚构展位。现场照片原始地址、拍摄年份、授权、坐标见 `src/rooms/rotunda/rotundaPhotos.json`。各项预留误差均属于建模估计。


## 方形厅 · 2.18

德农馆 1 层的 [708 厅](https://collections.louvre.fr/en/recherche?location%5B0%5D=291858)对应[分层平面图](https://collections.louvre.fr/en/plan?niveau=1)的 291858、项目图区 `1_139`。按平面折算长约 20 米、宽约 14.9 米。衬墙内净宽与净深约 19.2 米与 14.2 米。北门通向 707 厅，西门通向大画廊东端。由门洞比例、现场照及馆藏含框尺寸估算墙体内衬、裙线、玻璃顶、弧面及隔墙。天顶高度和隔墙长度各预留约 ±1.5 米。沿墙位置约 ±1.1 米，画心高约 ±0.28 米。这些数值是建模估计的预留范围。

**图像比对**　[Antoine Mongodin 于 2015 年拍摄的馆照](https://collections.louvre.fr/media/room_image/MO151003.jpg)为西墙两层画作及隔墙东侧的主要依据。[huangjiahui，2011，CC BY-SA 2.0](https://commons.wikimedia.org/wiki/File:Louvre_-_Denon_Room_3_-_01.jpg)可辨北墙《圣罗马诺之战》及邻作。Tangopaso 于 2018 年拍摄的[大画廊入口](https://commons.wikimedia.org/wiki/File:Salon_Carr%C3%A9_D201805_1.jpg)及[隔墙和东墙](https://commons.wikimedia.org/wiki/File:Salon_Carr%C3%A9_D201805_2.jpg)为公有领域照片。各年小幅作品有调整，采用可辨认的历史挂法。[APK 的天窗照片，2023](https://commons.wikimedia.org/wiki/File:Salon_Carr%C3%A9_-_ceiling.jpg)用于弧顶装饰。裁切、缩放、重新映射后的照片沿用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。照片坐标和署名见 `src/rooms/carre/carrePhotos.json`。

**档案比对**　[历史目录](reports/Louvre-708.csv)包括 24 条记录、188 张快照照片。INV 286 的两个版本合并后补入 2 张照片。[乔托 INV 309](https://collections.louvre.fr/en/ark:/53355/cl010064459)和[契马布埃 INV 254](https://collections.louvre.fr/en/ark:/53355/cl010064463)在快照里均为未展出，2026 年 8 月 11 日修订的馆方档案均已归到 708 厅。两件分别收录 23 张、33 张照片。26 件的图像去重后共 246 张。[逐件复核清单](reports/Louvre-708-review.csv)分别列出两个时期的位置、照片依据、图录入口及 19 处历史挂位。剩余 7 件仅关联展厅。图库中保留各图的馆方网址和独立署名。

## 莫利安厅与达鲁厅 · 2.19

**尺度与通路**　按[卢浮宫 1 层平面图](https://collections.louvre.fr/en/plan?niveau=1)，700 厅与 702 厅的模型图区分别为 `1_134` 和 `1_136`。长墙各约 48.1 米和 45.5 米，两厅宽约 12.35 米。对着德农厅的一端各有两门，另一端为拱门，分别朝向莫利安楼梯与达鲁楼梯。根据中央天窗的消失点、门框和大画尺寸反推，弧顶起点约 9 米，玻璃顶约 11.8 米，高度预留约 ±2 米。中轴长凳的数量和间距随年份而变。两厅沿用同一弧面轮廓及源自莫利安厅的饰带纹样，具体装饰有简化。

**莫利安厅**　[2019 年 Antoine Mongodin 馆照](https://collections.louvre.fr/media/room_image/_MG_6774.jpg)朝西，从《梅杜萨之筏》可以看到拱门两侧的《贞德》和《浴中的苏珊娜》。[Shonagon 于 2024 年拍摄的中轴视图](https://commons.wikimedia.org/wiki/File:Salle_Mollien_%28salle_700%29_-_Palais_du_Louvre_-_2024.jpg)标为 CC0。用其校对北墙的高低两排、东墙双门和天窗，弧顶照片按同一开间重复映射。2019 年在南墙的《阿尔及尔的女人们》和谢费尔的《弗兰切斯卡与保罗的幽魂》在 2024 年出现在北墙，模型采用北墙位置。骑兵画的角度较斜，细节可勘验[同一方向的早期照片](https://commons.wikimedia.org/wiki/File:P1080650_Louvre_salle_rwk.JPG)。同时参考 vasse nicolas,antoine 于 2010 年的南墙照片（CC BY 2.0）。2012 年可见的 RF 1982 75 已转 701 厅，INV 7077 已转 702 厅，两件保留在历史图录内。

**达鲁厅**　[2019 年馆照](https://collections.louvre.fr/media/room_image/_MG_6762.jpg)及 [Cheng-en Cheng 同年从东端拍摄的照片](https://commons.wikimedia.org/wiki/File:Room_75%2C_Louvre_Museum%2C_25_September_2019.jpg)（CC BY-SA 2.0）表明《大宫女》在普吕东寓意画下方，《雷卡米耶夫人像》两侧有两幅小肖像。[Mario Leonardo Iñiguez 的反向照片](https://commons.wikimedia.org/wiki/File:Salle_Daru_%2829663932033%29.jpg)（2016，CC BY 2.0）显示朝向达鲁楼梯的拱门及北墙局部。室内模型使用这些历史挂位。部分肖像在后续馆方档案中已撤展。小幅作品的辨认及次序比大型油画更容易受遮挡和反光影响。

**核对方法**　以墙线和天窗确定纵向消失点，在已知厅宽下，以画心至消失点的水平像距反推沿墙距离。再用含框尺寸、门洞和相邻组画检查间隙。横向预留 ±2.5 米，画心高 ±0.5 米。长墙两端的不确定性较大。所有估值用于模型维护。每件画与现场照片的关系见[复核表](reports/Louvre-700-702-review.csv)，全图标记见 `src/rooms/redGallery/redPhotos.json`。作品页按图片切换署名。快照 449 张馆图，另有 7 张两版差集图片及[《雷卡米耶夫人像》](https://collections.louvre.fr/en/ark:/53355/cl010059215)的 5 张馆图。14 张既有主图另计，共 475 张。


## 713 至 715 厅 · 2.20

[复核表](reports/Louvre-713-715-review.csv)保留 47 件作品的 ARK、两期位置和日期、原图署名、百分比标记和估位余量。2025 年 6 月档案共 174 条图片。2026 年 12 月 14 日核实的《万魔殿》另有 1 个图片网址，按网址去重后合计 175 张。较新位置中 40 件同厅，5 件未展出，2 件在其他地点。历史陈列复原采用 29 个画位及两个窗前胸像位置。其余 16 件仅供查阅。

### 空间、尺度与摄影依据

使用[卢浮宫平面图](https://collections.louvre.fr/en/plan)德农馆 1 层图区 291865、291866 和 291867 的多边形与共用门洞。分层图每单位按 0.65 米换算。713、714、715 厅的内轮廓依次约为 10.53 × 9.23、10.53 × 8.97 和 7.54 × 9.88 米。内衬、门套、护栏及展桌另计。以画框为参照，估算三处顶高约 6.06、5.92、6.08 米，预留 ±1 米。画位沿墙方向预留 ±1 米，画心高 ±0.3 米。窗位预留 ±1.5 米，像心高 ±0.25 米。上述数字均为建模余量，尚无实测精度。木作颜色、格顶层次和展桌外观由下列照片估算，柜内纸张只表现材质与反光。通道以外未细化的区域仍沿用楼层基础场景。

- 713 厅 [劳伦斯与雷伯恩 · 2019](https://collections.louvre.fr/media/room_image/_MG_8141.jpg)，© 2019 Musée du Louvre, Dist. GrandPalaisRmn / Antoine Mongodin。对应文件 `public/rooms/britain19.jpg`。
- 713 厅 [朝向大画廊 · 2021](https://commons.wikimedia.org/wiki/File:Salle_9_des_peintures_italiennes_D211215a.jpg)，Tangopaso · Public domain · 2021-12-15。对应文件 `public/rooms/britain21.jpg`。
- 713 厅 [《万魔殿》与两幅塔斯马尼亚风景 · 2021](https://commons.wikimedia.org/wiki/File:Salle_9_des_peintures_italiennes_D211215b.jpg)，Tangopaso · Public domain · 2021-12-15。对应文件 `public/rooms/britain21b.jpg`。
- 714 厅 [收藏家与他的藏画 · 2019](https://collections.louvre.fr/media/room_image/_MG_6784.jpg)，© 2019 Musée du Louvre, Dist. GrandPalaisRmn / Antoine Mongodin。对应文件 `public/rooms/beistegui19.jpg`。
- 714 厅 [鲁本斯与法国肖像 · 2021](https://commons.wikimedia.org/wiki/File:Salle_10_des_peintures_italiennes_D211215.jpg)，Tangopaso · Public domain · 2021-12-15。对应文件 `public/rooms/beistegui21.jpg`。
- 715 厅 [北门和临窗的胸像 · 2023](https://collections.louvre.fr/media/room_image/Salle-715_01.jpg)，© 2023 Musée du Louvre, Dist. GrandPalaisRmn / Raphaël Chipault。对应文件 `public/rooms/passage23.jpg`。

### 柜厅定向及未决问题

- 713 厅两张反向照片的交集是窗间的奥尔斯顿夫人。根据 714 厅南门向大画廊的贯通视线，把红衣少校与安格斯坦夫妇所在墙判为南墙，窗间肖像在西侧，《万魔殿》在北侧。方位由照片推定，仍需按新照片复核。714 厅以北门透见的多梅尼基诺像定向，收藏家在东侧，红色衣襟的迈耶在西侧凸出的展墙。
- 715 厅两件大理石像的高宽深分别为 0.65 × 0.57 × 0.28 米和 0.46 × 0.54 × 0.305 米。以各自的正背面和两个侧面照片描出截面，分区投影至网格。面部凹凸及衣纹深度仅由轮廓估算。盖兰的含附件高度是 0.75 米。南窗的翻领像可从 714 厅北门辨认。北窗只见局部，根据发际、鼻线和披衣形状对照[盖兰左侧面](https://collections.louvre.fr/en/ark:/53355/cl010091401)及 [Tangopaso 拍摄的窗前胸像](https://commons.wikimedia.org/wiki/File:Pierre-Narcisse_Gu%C3%A9rin_(Louvre,_LP_1263).jpg)推定，仍需同框照片复核。两件在较新记录中均未展出。
- 《夕阳下的内米湖》日期栏与馆方文字冲突，采用[馆方说明](https://collections.louvre.fr/en/ark:/53355/cl010064781)中的约 1790 年。《从台伯河望马里奥山》日期栏作约 1744 年，与琼斯的生平和[馆方说明](https://collections.louvre.fr/en/ark:/53355/cl010086101)所述意大利时期不符，导读仅列 18 世纪。档案原文保留。


## 712 厅 · 2.21

[复核表](reports/Louvre-712-review.csv)逐条列出 57 个 ARK、快照及较新展厅字段、馆图计数和照片标记。2025 年 6 月有 227 张，2026 年 12 月 14 日复核的图片网址在《圣殇》和科雷焦《圣凯瑟琳的神秘婚礼》中另有 4 张。合并得 231 张馆图。馆方较新记录中有 52 件仍在同厅、4 件未展出、1 件在尼姆。卡斯蒂廖内肖像保留原有编号 107 和独立高清图。下列照片用于比对历史展位。

- [画廊中轴 · 2013](https://collections.louvre.fr/media/room_image/OO130054.jpg)，© 2013 Musée du Louvre, Dist. GrandPalaisRmn / Olivier Ouadah。对应文件 `public/rooms/galerie13.jpg`。
- [拉斐尔与同代画家 · 2011](https://commons.wikimedia.org/wiki/File:Grande_Galerie_du_Louvre_%286284455817%29.jpg)，Kimberly Vardeman · CC BY 2.0 · 2011-10-02。对应文件 `public/rooms/galerie11.jpg`。
- [从长廊望向双面画 · 2019](https://commons.wikimedia.org/wiki/File:Grande_Galerie%2C_Louvre_Museum%2C_25_September_2019_01.jpg)，Cheng-en Cheng · CC BY-SA 2.0 · 2019-09-25。对应文件 `public/rooms/galerie19.jpg`。
- [拱券下的石板画 · 2019](https://commons.wikimedia.org/wiki/File:Grande_Galerie%2C_Louvre_Museum%2C_25_September_2019_02.jpg)，Cheng-en Cheng · CC BY-SA 2.0 · 2019-09-25。对应文件 `public/rooms/galerie19b.jpg`。
- [《大卫战胜歌利亚》正面 · 2007](https://collections.louvre.fr/media/cache/large/0000000021/0000067107/0000134660_OG.JPG)，© 2007 GrandPalaisRmn (musée du Louvre) / Gérard Blot。对应文件 `public/rooms/blot07_2.jpg`。
- [圣托马的疑惑 · 2007](https://collections.louvre.fr/media/cache/large/0000000021/0000067107/0000134663_OG.JPG)，© 2007 GrandPalaisRmn (musée du Louvre) / Gérard Blot。对应文件 `public/rooms/blot07_5.jpg`。
- [尼科洛·德尔·阿巴特的风景 · 2007](https://collections.louvre.fr/media/cache/large/0000000021/0000067107/0000134664_OG.JPG)，© 2007 GrandPalaisRmn (musée du Louvre) / Gérard Blot。对应文件 `public/rooms/blot07_6.jpg`。
- [《大卫战胜歌利亚》背面 · 2007](https://collections.louvre.fr/media/cache/large/0000000021/0000067107/0000134656_OG.JPG)，© 2007 GrandPalaisRmn (musée du Louvre) / Gérard Blot。对应文件 `public/rooms/blot07_8.jpg`。
- [庞托尔莫与布龙齐诺 · 2007](https://collections.louvre.fr/media/cache/large/0000000021/0000067107/0000134657_OG.JPG)，© 2007 GrandPalaisRmn (musée du Louvre) / Gérard Blot。对应文件 `public/rooms/blot07_9.jpg`。

### 开间定位和复核

- 以[卢浮宫分层图](https://collections.louvre.fr/en/plan?niveau=1)德农馆 1 层 343012 多边形为依据。西端接 716 厅，东端接 710 厅，北侧保留 713 和 711 厅的门口。以 0.65 米每图单位换算，南侧长边投影约 63.05 米，横向净跨估计 9.9 米。内衬之间取 9.50 米，中轴斜率取 −2.2/97。柱脚、穹顶起拱和玻璃格数由照片推算，最高点约 9.56 米，预留 ±1.5 米。柱纹、镀金卷叶、壁龛和凳子采用近似轮廓，不在空壁龛内猜放雕像。
- [INV 566](https://collections.louvre.fr/en/ark:/53355/cl010067107)实物宽 1.72 米、高 1.33 米。两侧使用馆图第 1、12 张。按正面全景中框外缘与内缘之比，外框估约 2.06 × 1.66 米。参考 2007 年前后向照片与 716 厅远端门洞、2011 年柱间画组和 2013 年中轴照片推定，正面朝东。底座高约 1.18 米。台面护栏取自 2013 年，2007 年照片未见该护栏。沿轴整体位置预留 ±5 米，组内相对位置约 ±0.85 米，画心高约 ±0.35 米。上述数字为建模余量，未作现场测绘。
- 从东向西看，南侧可辨认萨尔维亚蒂、彼得·德·维特、布龙齐诺，北侧是两件尼科洛·德尔·阿巴特的风景画。《普洛塞庇娜被劫》左下人群、右侧抱举人物和云层与原作吻合。邻近黑框作品带有醒目的金色标志，缺乏与《狩猎》对应的证据，暂缺展位。反方向可见《圣殇》及两旁的肖像和圣母群像。科雷焦《维纳斯、萨堤尔与熟睡的丘比特》按 2007 年图复位，2025 年字段为 Tribune，复核时未展出。
- 拉斐尔两件、皮翁博《圣母访亲》与萨尔托《仁爱》依 2011 年照片的相对顺序归入东侧柱间。《仁爱》和《画家与友人的肖像》只露出局部。2007、2011、2013、2019 年图像显示的挂位与家具存在差异。其余 39 件只列入图录。图表的百分数以未裁剪的原图左上角为原点。两张 Cheng-en Cheng 照片为 [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)，Kimberly Vardeman 照片为 [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)。其余照片沿用馆方署名，仅供个人及团队内部研习。


### 716 厅与相邻墙段

[716 厅复核表](reports/Louvre-716-review.csv)列出 66 条快照档案及 20 件作品的初步照片线索，尚未把这些线索计为新增展位。原档案的 216 张馆图与较新档案合并去重后共 219 张。RF 1983 50 的展厅从 716 改记为 712，按同一 ARK 保留两期位置。

[716 厅馆方照片](https://collections.louvre.fr/media/room_image/Salle-716_01.jpg)左侧的黑甲骑士与侍童对应 712 厅 INV 57。其右两幅反光严重，先列作 INV 54、INV 77 的候选线索。拍摄点所在的图库分区未必与画作档案中的开间一致。三件均保留在 712 厅图录中，没有据此挂画。另见 712 厅复核表末四栏。


## 716 厅 · 2.22

以[卢浮宫一层平面图](https://collections.louvre.fr/en/plan?niveau=1)德农馆 343014 为据。可从[716 厅逐件复核表](reports/Louvre-716-review.csv)查阅档案原文、编号与屏幕标记。2025 年 6 月的 66 条记录含 216 张图片。[INV 524](https://collections.louvre.fr/en/ark:/53355/cl010060766)补入 3 个较新角度，合计 219 张。全景和细节均保留原图、署名和来源。2026 年 12 月 14 日复核，62 件仍在同厅，其中 INV 523、INV 534、INV 249 更改了分区。INV 535、INV 538、INV 537 标为未展出，RF 1983 50 改列 712 厅。后四件都只列历史图录。

- [第五开间向东 · 2012](https://commons.wikimedia.org/wiki/File:P1080646_Louvre_salle_rwk.JPG)，Mbzt · CC BY 3.0 · 2012-02-23。对应文件 `public/rooms/fifth12.jpg`。
- [维纳斯与海伦 · 2014](https://commons.wikimedia.org/wiki/File:Grande_Galerie_du_Louvre_%2816104912397%29.jpg)，KimonBerlin · CC BY-SA 2.0 · 2014-12-24。对应文件 `public/rooms/fifth14.jpg`。
- [第四开间向西 · 2012](https://commons.wikimedia.org/wiki/File:Grande_Galerie%2C_Louvre%2C_Paris%2C_France_-_panoramio_%2825%29.jpg)，Nick Thweatt · CC BY-SA 3.0 · 2012-06-29。对应文件 `public/rooms/fourth12.jpg`。
- [成对的石柱 · 2012](https://commons.wikimedia.org/wiki/File:P1080637_Louvre_salle_rwk.JPG)，Mbzt · CC BY 3.0 · 2012-02-23。对应文件 `public/rooms/arches12.jpg`。
- [大画廊的穹顶 · 2010](https://commons.wikimedia.org/wiki/File:Mus%C3%A9e_du_Louvre_-_Plafond.jpg)，Gzen92 · CC BY-SA 4.0 · 2010-08-08。对应文件 `public/rooms/cupola10.jpg`。
- [柱头上的金叶 · 2026](https://commons.wikimedia.org/wiki/File:Ornamentation_of_Grande_Galerie%2C_Louvre.jpg)，Julian Lupyan · CC0 · 2026-07-05。对应文件 `public/rooms/capitals26.jpg`。

### 第四、第五开间的取舍

- 东端接 712 厅，西端接 717 厅。馆图由 436.7 到 276.9 的南墙投影按每图单位 0.65 米换算，轴向全长约 104 米。两处弧形凹室大致以平面图的横坐标 377.22、312.48 为中心，相距约 42 米。中轴斜率 −3.55/160，内衬净跨约 9.50 米。纵向和横向尺寸为估算值，整体预留约 5%。柱头、穹顶轮廓、拱券、天窗和金属栏绳按画框及人物比例推算，高度预留 ±1.5 米。实景中的两处采光口以发光面处理。
- Mbzt 的 P1080646 及 KimonBerlin 照片朝东，右手依次可辨出图尔基、雷尼、普桑、圭尔奇诺。南墙取 INV 85 的 3.07 × 2.89 米及 INV 7291 的 3.10 × 2.97 米框尺寸作为约束。北墙靠近柱列的一组为上二下三，INV 12 的金色车驾、INV 11 的林下群像及 INV 798 的镜子可供核对。2012 年 INV 523 在 INV 9 下方，较新记录列第四开间。第五开间轴向余量 ±2 米。
- Thweatt 照片朝西，依据远端的门、柱列及两侧采光口定位。按透视校正图中白袖、乐器、红色衣袍和画框长宽比核对南墙的《音乐会》《圣塞西莉亚》和《圣殇》。北墙拱形画的下方红裙、蓝衣人物和上方云层与 INV 190 相符，其左的高举手臂和展开的翼与 INV 121 相符。第四开间轴向余量 ±4 米。两组组内间距和画心高度分别预留 ±0.65 米及 ±0.30 米。估算未经现场实测。
- 东侧穹顶的中央纹饰通过两张相反方向的 Mbzt 照片局部投影，视线之外的细节与边缘无法精确接合。西侧以色调和弧面近似。Gzen92 的穹顶特写未精确确认到具体开间，只作结构参考。两处凹室内的柜位和雕像尚无可靠的逐件对应。P1080637 右缘的暗色群像和 Thweatt 照片右下方的小画需另找清晰近照，未据此放置《大洪水》或肖像。
- Mbzt 原图和投影依据 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) 使用。KimonBerlin、Nick Thweatt 与 Gzen92 照片分别按 [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)、[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)、[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 保留原文件。Julian Lupyan 的图采用 [CC0](https://creativecommons.org/publicdomain/zero/1.0/)。馆方图片沿用各自的摄影署名和条款，供内部研习。

## 710 厅 · 2.23

[卢浮宫 1 层平面图](https://collections.louvre.fr/en/plan?niveau=1)的德农馆 343011 对应第一、第二开间。墙体随图上轴线旋转约 1.27°，半宽取 4.75 米。北墙 709 厅门洞和西北端 711 厅通道留空。地板拼缝、天窗、石柱和拱券参照[馆方 2019 年照片](https://collections.louvre.fr/media/room_image/_MG_6788.jpg)（© 2019 Musée du Louvre, Dist. GrandPalaisRmn / Antoine Mongodin）与 Mbzt 的反向和同向长廊照片。柱距、壁龛和矮座尺度为估算，仍需实测核对。

以 [710 厅清单](reports/Louvre-710.csv) 的 114 个 ARK 为准。2025 年 6 月快照有 685 张图片，2026 年 12 月 14 日复核后取两版并集，得到 732 张，逐文件核对图片尺寸和摘要。113 件有馆图，其中 5 件保留已有 Wikimedia Commons 主图。仅 [SN 747](https://collections.louvre.fr/en/ark:/53355/cl010103561) 无公开图片及实测尺寸，保留大理石材质、部门与第一开间记录。近一次逐件复查中有 6 件未展出，2 件在巴约讷，1 件在尼姆。

### 现场照片和挂位

- [达·芬奇与卢伊尼 · 2014](https://commons.wikimedia.org/wiki/File:Italian_paintings_in_the_Louvre_-_Room_5%2C_Vinci_paintings_02.jpg)，Coyau · CC BY-SA 3.0 · 2014-12-07。对应文件 `public/rooms/leonardo.jpg`。
- [密涅瓦与祭坛画 · 2009](https://commons.wikimedia.org/wiki/File:Grande_Galerie_du_Louvre%2C_7_August_2009_006.jpg)，Jean-Louis Zimmermann · CC BY 2.0 · 2009-08-07。对应文件 `public/rooms/minerve09.jpg`。
- [贝利尼与安东内洛 · 2011](https://commons.wikimedia.org/wiki/File:Louvre_-_Denon_Room_5_-_01.jpg)，Anca Pandrea · CC BY 2.0 · 2011-01-24。对应文件 `public/rooms/bellini11.jpg`。
- [第一开间向西 · 2026](https://commons.wikimedia.org/wiki/File:CF6264_Louvre_Grande_galerie_rwk.jpg)，Mbzt · CC BY 4.0 · 2026-02-18。对应文件 `public/rooms/first26.jpg`。
- [拉斐尔与罗马诺 · 2019](https://commons.wikimedia.org/wiki/File:Grande_Galerie%2C_Louvre_Museum_-_Paris%2C_France%2C_2019_41.jpg)，Sandra Soster · CC BY-SA 4.0 · 2019-01-20。对应文件 `public/rooms/raphael19.jpg`。
- [第二开间向西 · 2009](https://commons.wikimedia.org/wiki/File:Grande_Galerie_du_Louvre%2C_7_August_2009_003.jpg)，Jean-Louis Zimmermann · CC BY 2.0 · 2009-08-07。对应文件 `public/rooms/travee09.jpg`。
- [第二开间向东 · 2011](https://commons.wikimedia.org/wiki/File:Grande_Galerie_du_Louvre_%286235035199%29.jpg)，Smerikal · CC BY-SA 2.0 · 2011-10-08。对应文件 `public/rooms/travee11.jpg`。

- 第一开间南墙取 Zimmermann 2009 年照片。贝利尼《髑髅地》RF 1970 39 在 RF 1992 10 与 MI 693 之间，2011 年照片可复查。2019 年圣奥古斯丁与圣安东尼已移至另一幅画上方，2026 年两幅小画之间不见《髑髅地》。MI 488 是卡佩斯特拉诺的圣约翰。壁龛采用 MR 287 正面图轮廓，按 1.79 米高、0.39 米厚近似，盾牌内侧、侧面和背面尚不能还原。北墙圆画的馆藏记录为直径 0.92 米，2026 年可辨下方的海中行列。
- 第二开间南墙取 Coyau 2014 年照片。以 INV 776、INV 775、INV 777 带框宽 1.54、0.80、1.975 米约束组内比例。INV 361《萨洛米》位于《岩间圣母》右侧，2009 年照片里则在北墙 INV 360 旁，只保留一个位置。2019 年 Soster 照片中，INV 610 的右侧有一组上大下小的画，中央小画两侧分别为圣母子与维纳斯。各组沿长廊估算余量 ±4 米，组内间距约 ±0.6 米，画心高约 ±0.3 米。相邻画幅随年份变化，未求出统一日期的全厅挂法。
- [逐件复核表](reports/Louvre-710-review.csv)列出实际采用的 31 个位置与各自照片。记录中的图像百分比用于对照实景，不能代替建筑测量值。馆藏尺寸、较新地点与主图来源见[作品表](reports/Louvre-art.csv)。其余 83 件不安放到未经确认的墙面或壁龛。

## 709 厅 · 2.24

[七米厅 108 件复核表](reports/Louvre-709-review.csv)逐件记录照片证据、馆藏号、历史位置和展位参数。2025 年 6 月快照与较新记录各列出 485 张图。根据 2026 年 12 月 14 日取得的档案，97 件仍标为本厅，11 件标为未展出。16 处线索中采用 15 处，转角柜内的一件只见斜侧面，保留复核线索。其余 93 件全部可打开本地图和双语介绍，不指定三维坐标。

- [馆方全景](https://collections.louvre.fr/media/room_image/MH250278.jpg)，© 2025 Musée du Louvre, Dist. GrandPalaisRmn / Mehrak Habibi。左侧蓝袍圣母与萨塞塔 RF 1956 11 A 对应。对面独立隔墙上为 MI 394，右手嵌入式展柜从左向右可辨出 MI 486、纵向排列的 RF 1271 B 和 A、MI 592 与 MI 539。
- [第一张现场照](https://commons.wikimedia.org/wiki/File:Salle_des_Sept-M%C3%A8tres_1.jpg)，Tangopaso，2021 年 12 月 15 日，公有领域。与馆方照片视线相同。左侧有低护栏，MI 394 两个上角切斜，三个拱券的中间可见圣婴。
- [第二张现场照](https://commons.wikimedia.org/wiki/File:Salle_des_Sept-M%C3%A8tres_2.jpg)，Tangopaso，2021 年 12 月 29 日，公有领域。近处由左至右为 RF 1981 48 彩绘十字架、INV 312 金地受难图、MI 690 圣彼得。远处隔断上的侧面肖像与馆方图右缘的 RF 766 相符。这件作品在较新版记录中已标为未展出。两张照片之间的隔墙朝向还要结合入口复核。

**平面与陈列方向**　馆方一层平面图 291859（`1_143`）中，厅身在图上横跨 622.1 至 631.7，纵向约 370.3 至 417.1，按项目采用的 0.65 米比例约 6.24 × 30.42 米。厅名不作为实测宽度。北端有偏东的小门洞，南端偏中央门洞直通大画廊 710 厅。将 12 月 29 日远处的圆画和横向门楣旁的窄墙与北端墙体对应，由此推断十字架在东侧靠南的隔墙上，2025 年的摄影者向南看。两张照片均无指南针信息，方向仍有反转的可能。纵向坐标预留 ±4 米，组内间隔 ±0.35 米，画心高度 ±0.25 米。上述范围是用于复核的估计量，不是测绘精度。

**推算方法**　以高 1.90 米的 MI 394 与暗色柜框内高 0.71 米的 MI 486 分别估量远、近景。馆照里 MI 394 约占 110 像素，其隔断高约 320 像素。参考十字架实际高度 0.965 米、现场人物及画框比例，将隔断取约 5.9 米，立柱、木地板人字纹、玻璃柜槽、顶棚格栅与 0.52 米低栏按照片简化。隔断的横截面与天窗高度保留约 ±1.5 米的不确定性。图库中的多联画记录 1219 给出 0.127 米单板宽度，图片含左右两板，图录保留整幅比例。1201 的 0.61 米直径为画心，0.96 米为含附件直径。局部异形画板在场景中沿外缘取轮廓，详情保留未经裁切的馆图。

**需要复核的具体位置**　2021 年远处的公主肖像与 2025 年近处的肖像似在不同隔墙面，仅在 2025 年所见的一侧放置一次。馆方复查时该肖像与《阿波罗与牧人达夫尼斯》均列为未展出。北端圆画和下方小画、十字架后方展柜中的小画属于远景比对，后续以正视照片复核。萨塞塔的《帕多瓦的圣安东尼》根据红色书本、修士袍、作品高度和同一祭坛画的来源确认相邻关系。另一块《福音书作者圣约翰》未在照片中确定，未按祭坛原样补排。维护页保存参考照片、拍摄年份和不确定性，导览文字仅介绍作品。

## 661 厅 · 2.25

[玻璃器厅 57 条复核记录](reports/Louvre-661-review.csv)列出每个馆藏号的原始图链接、图像校验值、历史位置、复查位置与照片依据。13 项绘画中，INV 6538 为天顶中央的时间之神。四季在穹顶四周，四元素在门上，战争、艺术、科学、商业分列窗间。其余 44 条分属 1 至 4 号壁柜，依次为 5、12、14、13 条。部分档案的表述已更改。2025 年 6 月档案含 176 张馆图，复查版 178 张，按链接去重共 182 张。复查时 47 件仍列在同厅，9 件未展出，1 件在尼姆。22 处照片线索中采用 21 处。P 29 右侧的浮雕未能确认，其余未定位的作品也只收入图录。

- [馆方正视照片](https://collections.louvre.fr/media/room_image/AE240208.jpg)，© 2024 Musée du Louvre, Dist. GrandPalaisRmn / Audrey Viger。左柜中上方的立像壁画 P 29 与下层的玻璃瓮 Cp 9075 对应坎帕纳收藏 3 号柜。右柜内双联板 LP 1267 和高耳陶罐 ED 210 对应迪朗收藏 2 号柜。柜号按展品对应，不能将其他壁柜直接按数字顺序定位。
- [天顶全图](https://commons.wikimedia.org/wiki/File:Louvre_ceiling_painting_by_Jean-Baptiste_Mauzaisse.jpg)，APK，2023 年 9 月 10 日，CC BY-SA 4.0。以 INV 6538 的展翼和右下方倾斜的建筑残迹为方向基准。照片中的上、右、下、左依次为秋、夏、春、冬。
- [同墙两门及镜面](https://commons.wikimedia.org/wiki/File:Palais_du_Louvre_-_Salle_des_Bijoux_-2.JPG)，MOSSOT，2012 年 4 月 6 日，CC BY-SA 3.0。画面中《春》下方的《水》在左，《火》在右。旧独立展柜不能用来还原 2024 年墙柜。
- [窗间与《水》](https://commons.wikimedia.org/wiki/File:Salle_des_bijoux_1.jpg)、[壁炉和《空气》](https://commons.wikimedia.org/wiki/File:Salle_des_bijoux_2.jpg)、[门上《土地》](https://commons.wikimedia.org/wiki/File:Salle_des_bijoux_-_porte.jpg)，Tangopaso，2023 年 11 月 23 日，公有领域。此前的“珠宝厅”和“博斯科雷亚莱珍宝厅”等称呼帮助核实同一组装饰画在不同年代的记录。

**方向与空间**　[一层平面图](https://collections.louvre.fr/en/plan?niveau=1)中，图区 291846（`1_128`）主体横向约 694.7 至 715.7，纵向约 337.9 至 352.5。按每单位 0.65 米估算，含门洞约 13.65 × 9.49 米。以两端的通行门均偏北为方向依据，将通往 704 的壁炉墙放在西侧，另一端的壁镜墙接通 660，南侧三窗朝向庭院。模型墙内净空取 11.68 × 9.24 米，东西两端各约一米留给门洞进深。入口折角及墙体厚度均为推算，方向仍待带方位的影像确认。

**画面与饰面**　以窗间画的实测高约 1.34 米和 P 29 带框高 72 厘米为标尺。窗间画中心约高 4.32 米，四元素中心约高 4.58 米。水平位置预留 ±0.4 米，画心高度 ±0.3 米。天顶中央 INV 6538 采用馆藏尺寸，在约 7.37 米处水平放置。四季的登记尺寸仍保留在图录，弧面可见宽度按照片取约 5.30 米，以四分之一椭圆连接檐口与中央天顶，天顶高度预留 ±1.2 米。金饰转角取自 APK 的天顶全图并按 CC BY-SA 4.0 标注，门扇和镜面局部取自 Tangopaso 的照片，窗景及柜楣饰纹取自 2024 年馆照。镜面为固定视角，木地板的光照和纹理是参照照片的近似表现。

**柜内单件**　两柜主体宽约 1.38 米，柜楣高约 3.19 米。陈列面取高 0.478 米。3 号柜下层从左至右设 1354、1346、1356，2 号柜下层设 1363、1355、1357，上层各放 1365、1364。按照片中的口沿、器肩、底足、把手形状及同柜归属匹配，柜内偏移预留 ±0.07 米。其中 1354 至 1357 仍需更清晰的现场近照核实图案。器身由轮廓旋转生成，正面投射馆藏图片，背面压暗。把手与内壁是简化的几何模型。1、4 号柜在上述资料中无明确的墙面位置，暂不布置。按档案记录的柜号与按照片得到的柜内位置分栏保留，误差为建模复核参考。

## 阿波罗长廊第二批 · 2.26

[历史柜号与馆图复核表](reports/Louvre-705-review.csv)覆盖本次新增的 337 条中文、英文导读。区分 3 组中央柜、5 组桌柜、5 组壁柜、3 组珠宝柜及柜外陈设。2025 年 6 月的 1,207 条馆图记录与复查时的 1,218 条按作品和链接合并为 1,233 条。本版提供这批藏品的 337 张历史主图、SN 358 第二视图及上一批 39 件的本地图，合计 377 张。337 张历史主图中，317 张长边至少 1,000 像素。MR 280 的首图顺序有变化，OA 2043 的题名与正文所述面数不一致。保留原始题名与字段供复查。图像署名、尺寸和 SHA-256 见复核表。

**北入口**　[SN 358](https://collections.louvre.fr/en/ark:/53355/cl010117423) 记载这道锻铁门于 1819 年装入阿波罗长廊。对比 [1990 年正视图](https://collections.louvre.fr/media/cache/large/0000000021/0000117423/0001276333_OG.JPG) 和 [Thomas Roessler 于 2013 年拍摄的北端](https://commons.wikimedia.org/wiki/File:Louvre%2C_Galerie_d%27_Apollon_8541040745_Jpg_%28165453737%29.jpg)中门上方的冠饰、卷叶和连环纹，门位于《大地的凯旋》下方，连接 704 厅。总宽 2.54 米，高 4.82 米。将第二组尺寸 97 × 311 厘米解释为单扇宽和高。立框约宽 0.30 米，上楣高 1.71 米，中心高 3.965 米。位置表中的坐标为上楣观赏目标。门框沿墙和进深各预留 ±0.3 米。两扇门朝厅内打开 90° 是为了展示正常通行状态，朝向与开合角度有待反向照片核实。门框与门扇分别建模，透雕细部用馆方正面照片近似，背面未独立复原。

**展柜**　[历史展厅及复查原文](reports/Louvre-Denon-1-audit.csv)中，705 厅有 39 条位置文本未变、102 条同厅位置描述不同、233 条标为未展出、1 条在其他厅和 1 条其他地点。2026 年实景与 2025 年柜号共存于资料中。剩余 336 件通过历史分区与档案打开，避免在缺少同一时期影像定位的情况下混用两期陈列。

## 德农馆地面层 · 2026 年 12 月 14 日复查

[按厅汇总](reports/Louvre-Denon-0.csv)和[逐件核对](reports/Louvre-Denon-0-audit.csv)覆盖 2025 年 6 月快照中可映射到本层的 10 个图区，共 239 条历史记录及 1,454 条图片记录。按 ARK 请求馆方 JSON 后，181 条位置文本未变，50 条标为未展出，4 条列在其他厅，4 条列在其他地点。表中“同厅单件定位”以场景中已有的独立作品为准。目录参数中的地图编号可以区分两座没有数字厅号的楼梯。

- 403 厅的 [CAMP 86](https://collections.louvre.fr/en/ark:/53355/cl010089344)、[CAMP 87](https://collections.louvre.fr/en/ark:/53355/cl010089345)、[RF 577](https://collections.louvre.fr/en/ark:/53355/cl010093110) 和 [RF 578](https://collections.louvre.fr/en/ark:/53355/cl010093111) 在复查时均列在黎塞留馆 103 厅。原厅归属保留用于查询历史陈列。
- [408 厅战神圆厅](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/MH250271.jpg)可辨认环形地面拼花、石灰色护壁、拱门和镀金拱顶。[INV 20043](https://collections.louvre.fr/en/ark:/53355/cl010065941) 是 1826 年的天顶画，馆藏尺寸长 6.35 米、高 4.35 米。尺寸描述画面自身。穹顶高程仍需用侧面照片校验。
- [达鲁楼梯下层](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/Escalier%20Daru-Salle%20406-01.jpg)的模型图区为 `0_23`。2025 年记录中有[大理石灯台 MR 976](https://collections.louvre.fr/en/ark:/53355/cl010304019)。不能仅凭楼梯名称将它放到上层平台或胜利女神像旁。上述待核位置未计入本版新增点位。

[地面层图像核对表](reports/Louvre-Denon-0-images.csv)逐件记录 239 张历史主图、408 厅天顶画的 6 张补充照片、347、407 厅的 154 张补充照片、400 至 402 厅的 210 张补充照片、405 厅的 182 张、403 厅的 624 张，以及两处楼梯的 68 张补充照片。1,483 张均按原始文件解码，1,329 张长边至少 1,000 像素。表中同时保留图像署名、像素、校验值和链接。按作品汇总时只取每个 ARK 的首行。历史馆图 1,454 条，复查馆图 1,479 条，按 ARK 与图片链接合并为 1,483 条。2.27 版首次加入主图与天顶画的其他角度，2.28 版补齐 347、407 厅的档案图，2.29 版增加 400 至 402 厅的其余馆图，2.30 版补齐 405 厅的 33 条陈列档案。2.31 版补齐 403 厅和两处楼梯的全部馆图。403 厅原有三件雕塑各保留一张原选图，合计 1,486 幅。405 厅另两件历史选件的 13 幅图单独计数。覆盖统计按作品去重，新增 236 个有本地图的 ARK。

## 战神圆厅 · 2.27

**分区与尺度**　以馆方地面层图的 291636 区为基准，在项目平面坐标 (680.50, 340.95) 处拟合八边形，每图单位 0.65 米。墙面距中心 5.39 米。按通道轮廓拟合南侧 409 厅、西侧 407 厅、东侧 347 厅的拱口，净宽分别约 3.34、2.48、3.66 米。平面位置暂留 ±0.45 米。用[实景 MH250271](https://collections.louvre.fr/media/room_image/MH250271.jpg)中两侧的展柜、木顶、黑色长凳与南面的红色门厅比对方向。两条长凳设有独立阻挡范围。

**天顶**　[INV 20043 / C 132](https://collections.louvre.fr/en/ark:/53355/cl010065941) 的灰泥面油画沿长轴和短轴分别为 6.35、4.35 米。按[2024 年椭圆画框全景](https://collections.louvre.fr/media/cache/large/0000000021/0000065941/0001343043_OG.JPG)内缘将照片映射到穹顶中央的曲面。按实景比例暂取起拱高 4.23 米，画心高 8.84 米，竖直方向预留 ±1.2 米。以西北窗和东南方两个圆章的相对位置核对长轴东西向，底边朝南，时间之神在西南侧。灰泥装饰用曲面贴图呈现。拱顶曲率和局部装饰尺度仍待核实。409 厅仅延伸南侧视野中的红色墙面与拱顶，其他朝向尚未精细复原。

**收录范围**　地面层十个图区的 239 条历史记录包括 403 厅的三件独立雕塑与 408 厅的天顶画。其余 235 条的题名和导读见 `src/rooms/denon/denonGroundNotes.json`。同一件纪念碑拆分登记的柱身、柱础与柱头保留各自的 ARK 和图片，依据馆方题名、材质、纹饰和沿革说明互相对应。只有展柜号或展厅名的档案保留原始分区。模型参数和校核依据独立保存在本文件、位置表与维护页中。


**北窗和侧拱**　Anup Sadi 于 2026 年 7 月 26 日拍摄的[西北窗与天顶](https://commons.wikimedia.org/wiki/File:Louvre_Museum_-_Room_408_(1).jpg)、[整幅天顶](https://commons.wikimedia.org/wiki/File:Louvre_Museum_-_Room_408_(2).jpg)和[侧拱装饰](https://commons.wikimedia.org/wiki/File:Louvre_Museum_-_Room_408_(3).jpg)提供了朝向参照。第一张里的窄窗在通往 407 厅的侧拱与北侧大窗之间。穹顶西北、东北、西南三枚圆章的位置与馆方图一致。使用第一和第三张的 1,280 像素版本作为实景参照，局部纹样经分区、投影与明暗调整用于模型，相关图像及其改编沿用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。东北侧窗洞的下半部依据西北窗对称推算，东侧拱饰借用西侧照片。中央和窄窗的开间净宽分别暂取 3.32 米和 2.30 米，均为图像推算，预留 ±0.45 米。窗台暂取约 0.52 米，下半部窗格、窗台及玻璃后的景物没有独立测量资料。

### 狄安娜厅与奥林匹亚厅的展位核对

[347 厅的 15 条记录](reports/Louvre-347-review.csv)与 [407 厅的 38 条记录](reports/Louvre-407-review.csv)均保留历史位置、馆方修订信息、尺寸及照片来源。两表中 36 条带有照片线索，包含单品近景、成组陈列与待核实的判断。图中横纵位置自左上角起，以照片宽、高的百分比标示，只作寻找细节的索引。模型仍需依据墙面、柜体和展厅平面换算位置。其余 17 条在可用的展厅照片中尚未匹配。两表的图片总数按同一档案内的图片网址去重，不同档案可能共用同一张照片。

- 狄安娜厅采用[馆方南向实景](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/SO090105.jpg)的宽幅裁切版核对两侧浮雕。另用 [2019 年的西墙与通道](https://commons.wikimedia.org/wiki/File:Greek_antiquities_in_the_Louvre_-_Room_6_D201903.jpg)比对朝向 408 厅的门洞和上方半圆画。INV 20310 的档案尺寸与画面比例冲突，保留原始数据，暂缓据此设定墙面尺寸。
- [奥林匹亚厅实景](https://collections.louvre.fr/media/room_image/MO181132.jpg)的高柜自左向右为第 8、7、6 号柜，另见右边的陶器和青铜像。2006 年墙上的三组浮雕与 2012 年低柜照片分开记录。2012 年的低柜陈列有别于 2018 年的实景。Ma 717 a、b、c 分别为雅典娜、赫拉克勒斯头像和手臂，档案共用全组照片。Ma 720 a、b、c 的现代拼接及补配范围仍需核查。

## 奥林匹亚厅和狄安娜厅 · 2.28

[德农馆地面层平面图](https://api-www.louvre.fr/sites/default/files/2026-05/2026-05_Plan_Louvre_EN.pdf)与馆方互动图的 291635 和 291591 图区确定门洞、墙线与石柱范围。沿用每图单位 0.65 米的换算。两厅包围框包含过道与壁龛，不能当作实测净空。以下余量供复测排序，未经测量学验证。坐标见 [reports/Louvre-art.csv](reports/Louvre-art.csv)。浏览器内三个场景模块分别为 `src/rooms/greek/greek.js`、`src/rooms/greek/greekScene.js` 和 `src/rooms/greek/greekObjects.js`。

### 407 厅 · 奥林匹亚

[2018 年馆方照片 MO181132](https://collections.louvre.fr/media/room_image/MO181132.jpg)给出第 8、7、6 号柜的顺序、立柜颜色、玻璃、照明及中央神庙模型。另比对[2019 年柜体](https://commons.wikimedia.org/wiki/File:Travaux_d%27H%C3%A9rakl%C3%A8s,_Olympie,_CC_278,_CC_282_%26_CC_283_(2019_102).jpg)和 [408 厅西侧通道](https://collections.louvre.fr/media/room_image/MH250271.jpg)所见的柜体转角。以长 1.20 米的狮身 CC 278、柜内人物头像和台面为参照，三柜开间各取 1.74 米，总高 2.82 米，柜体整体平面预留 ±1.1 米，柜内预留 ±0.09 米。2 号柜中的 Cp 986 采用直径 23.5 厘米、含把宽 30.8 厘米的立放姿态。Cp 812 和 Cp 3284 以器形、图案及相对高度确定左右顺序。器物照片只覆盖有正面依据的一侧。

[2006 年三联浮雕墙](https://commons.wikimedia.org/wiki/File:Greek_antiquities_in_the_room_of_Olympia.jpg)和[2012 年展台背后的墙面](https://commons.wikimedia.org/wiki/File:Temple_of_Zeus_in_Olympia,_Metopes_(7463104650).jpg)提供组合与间距。三块底板中心距暂取 2.36 米。东侧位置由无窗墙段和门洞推断，朝向仍需现场核对。整体平面预留 ±1.5 米，残片间距 ±0.15 米。Ma 717 和 Ma 720 两组逐件保留档案，在各自共用的馆图上按断边描出轮廓，凸起与背面采用截面近似。Ma 720 b、c 的拼接和翻模界线仍需近照。拱顶起拱高暂取 3.61 米，石拱、护栏、灯带和木质神庙模型均是按照片比例制作的环境构件。第 5 号柜及部分小铜像仅保留图录，避免混用改陈前的柜位。

### 347 厅 · 狄安娜厅

依据[朝南的馆方照片 SO090105](https://collections.louvre.fr/media/room_image/SO090105.jpg)将 LL 87 放在西侧，MR 825 放在东侧。按[2019 年西向照片](https://commons.wikimedia.org/wiki/File:Greek_antiquities_in_the_Louvre_-_Room_6_D201903.jpg)中的窗间墙轮廓区分上方 MNB 2089、下方 MND 2045，并用 MND 1485 的四个方向照片贴合拉博德头像截面。平面预留 ±0.8 米，高度预留 ±0.28 米。中央头像台采用 2019 年陈列，2009 年窗前的旧位置仅在实景对照中保留。

[普吕东天顶画](https://collections.louvre.fr/en/ark:/53355/cl010062498)按 2.94 × 2.44 米映射到拱顶，起拱高暂取 4.95 米、画心高约 8.55 米，标高预留 ±1.2 米。参考[2019 年室内](https://commons.wikimedia.org/wiki/File:Ceiling_of_the_Salle_de_Diane,_Louvre_Museum,_2019_88.jpg)复核朝向。[拱顶全景](https://commons.wikimedia.org/wiki/File:Paris_1er_Mus%C3%A9e_du_Louvre_Salle_de_Diane_985.jpg)和[石膏装饰](https://commons.wikimedia.org/wiki/File:Paris_1er_Mus%C3%A9e_du_Louvre_Salle_de_Diane_986.jpg)由 GFreihalter 于 2025 年 3 月 13 日拍摄。局部纹样经裁切、对称复用和曲面投影，未逐格还原所有石膏主题。原图和改编纹样均沿用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。

两端半圆画均按 8.60 × 3.18 米的拱框范围显示。西面[加尔尼耶 INV 20310](https://collections.louvre.fr/en/ark:/53355/cl010061045)在西向照片中可辨。东面[梅里美 INV 20090](https://collections.louvre.fr/en/ark:/53355/cl010061337)据同厅另一端同形拱框及馆藏照片配对推定，缺少包含门洞的正面全景。两幅馆图长宽比分别约 2.78、2.84，与档案中 0.58 × 0.38、4.37 × 3.30 米的比例不同。档案原值保留，画面在场景内的覆盖范围另存，宽度预留 ±0.9 米、高度 ±0.7 米。

### 德农馆 400 至 402 厅的历史照片索引

2.29 版按 2019 年现场记录复原 19 个历史展位。对照 Antoine Mongodin 为卢浮宫拍摄的 2019 年展厅原图（每张 2200 × 1467 像素）和藏品档案，29 件中有 17 件可凭细节比对，2 件依据柜号与轮廓推定，1 件被遮挡而仅有线索，另 9 件暂无线索。百分比表示照片中的位置，横向从左算起，纵向从上算起。三厅的 239 张馆藏照片均已收入离线版。

- [400 厅核对表](reports/Louvre-400-review.csv)对应[馆方照片 _MG_9993](https://collections.louvre.fr/media/room_image/_MG_9993.jpg)。窗间墙上带玻璃罩的直幅浮雕与尽端墙的 RF 3698 不同，前者身份待查。01、02 号柜须再核对近照。04 号柜 RF 2192 在较新的馆方档案中标为未展出。
- [401 厅核对表](reports/Louvre-401-review.csv)对应[馆方照片 _MG_0004](https://collections.louvre.fr/media/room_image/_MG_0004.jpg)。将窗前胸像与 [RF 3716](https://collections.louvre.fr/en/ark:/53355/cl010095041) 的背面和侧面图比对。03 号柜的 14 件都已在较新的记录中标为未展出。最右侧下排的 RF 2007.10 只见部分轮廓，不能据此定点。
- [402 厅核对表](reports/Louvre-402-review.csv)对应[馆方照片 _MG_0001](https://collections.louvre.fr/media/room_image/_MG_0001.jpg)。01 号柜 RF 2490 同时见于 401 厅门洞后。右墙祈祷像的造型与本厅另外两条记录不符，不以室号推断身份。

### 三厅的尺度与造型 · 2.29

按馆方[地面层互动平面图](https://collections.louvre.fr/en/plan?niveau=0)的 291593、292045、296315 图区，沿用每单位约 0.65 米。400 厅约 4.81 × 10.01 米，401 厅约 7.54 × 4.16 米，402 厅纵深约 6.24 米，主体通道约 1.95 米宽，西边有凹进与开口。未取得建筑施工图。整体尺度预留约 10% 误差。门洞用连续照片里相互对应的门扇和柜体估算，宽约 1.47 和 1.34 米，预留 ±0.22 米。顶面约 3.41 至 3.60 米，预留 ±0.55 米。红墙、象牙白墙裙、斜拼地板、木柜、灯具和大理石台座均按照片近似制作，未见的表面沿用邻近材质。

- [展位及参观路线](src/rooms/thorvaldsen/thorvaldsen.js)以东侧窗墙和 400 厅南端为基准。按台座、开口、雕像实际尺寸和前后遮挡关系估计。独立展位平面误差预留 ±0.55 米，高度 ±0.18 米。远窗两件的平面预留 ±0.65 米。03 号柜按作品宽高和相互次序估算，柜体约 ±0.45 米，柜内约 ±0.06 米。以上为建模预留量，未经现场测量。
- [馆图轮廓](src/shared/bronzeProfiles.json)保留原图索引、裁切比例和逐行边界。使用[截面模型](src/shared/sculptureMesh.js)把正面轮廓与可用的侧影和背影按高度对应，依据馆方宽、高和深度生成三角网格。看不到的深度以椭圆截面近似，平面浮雕按厚度近似。不同机位下被遮挡的细部、底座和窄缝存在误差。RF 2013.3 两个带座宽度均保存在目录中，展示采用 0.17 米宽与 0.32 米高。RF 3716 本体高 0.372 米，连座 0.48 米。
- RF 2192 及已放入 03 号柜的 10 件作品在较新馆方条目中标记为未展出。将它们列入历史复原的依据是 2019 年照片和 2025 年 6 月档案。相关修订和后续复核仅存于登记表、维护页和本资料页。

### 德农馆 405 厅的砖石拱顶与历史陈列

本版选用[2021 年馆方主视图 _E1A7385](https://collections.louvre.fr/media/room_image/_E1A7385.jpg)，© Musée du Louvre, Dist. GrandPalaisRmn / Nicolas Guiraud。按馆方[地面层平面图](https://collections.louvre.fr/en/plan?niveau=0)的 291595 图区，主体东西约 17.16 米、南北约 31.72 米，北端与 404 厅相接。每图单位约 0.65 米，平面整体预留约 10% 的比例误差。根据拱肋及柱列重复关系将长向分作六跨，跨度约 5.29 米。两排立柱距中轴各约 3.23 米，起拱约 6.18 米，拱顶约 9.14 米，标高预留 ±1.1 米。两侧下行口只表示所见的围栏与坡道，地下走向待查。

- [左右展台和中轴组](src/rooms/manege/manege.js)据馆方实景、作品实际高度及遮挡推定。以双环浴盆 MR 993 的宽 2.31 米、斑岩柱的带座高 2.725 米和前景 MR 373 的带座高 2.02 米交叉比较。独立展台水平预留 ±0.85 米，高度 ±0.18 米。MR 1092、MR 1093 的记录共用两柱中点与同一观赏位置。未确定左右编号，选任一柱均打开同一组资料。
- [2023 年 7 月 17 日侧照](https://commons.wikimedia.org/wiki/File:Statues_de_la_salle_du_Man%C3%A8ge_du_Louvre.jpg)由 Tangopaso 发布至公有领域。照片中从近及远为 MR 373、MR 379、[MR 1588](https://collections.louvre.fr/en/ark:/53355/cl010091870)、[MR 1586](https://collections.louvre.fr/en/ark:/53355/cl010091869)。后两件的馆方记录互列配对关系。两版记录均标记为未展出，故单列于[照片补充记录](reports/Louvre-405-photo-review.csv)。窗间墙的五人牵手浮雕与《博尔盖塞舞女》构图吻合，但不能凭现有照片区分 MR 747 大理石原作和 MOUL 2005.10 石膏翻模，暂未安放。
- [2007 年右排照片](https://commons.wikimedia.org/wiki/File:Palais_du_Louvre_-_Salle_du_Man%C3%A8ge_-0a.jpg)由 Albeins 发布，GFDL。该照片仅作为旧陈列的外部参考。近处的 MR 314 与 2021 年的 MR 140 不同。其余尚不能核实的 26 件保留在[本厅目录](reports/Louvre-405.csv)。[展位核对表](reports/Louvre-405-review.csv)按 2025 年 6 月的 33 条档案逐条列出。187 张原图加 28 张补充图片共 215 张，另两件配对雕像有 13 张。
- [中央拱顶照片](https://commons.wikimedia.org/wiki/File:Salle_du_Man%C3%A8ge_au_Louvre_(7648906696).jpg)由 SpirosK 摄于 2012 年 3 月 3 日。拱心与饰带纹样经裁切和投影，沿用 [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)。[柱头照片 08](https://commons.wikimedia.org/wiki/File:Salle_du_Man%C3%A8ge_-_Louvre_-_image_08.jpg)及[柱头照片 698](https://commons.wikimedia.org/wiki/File:Salle_du_Man%C3%A8ge_au_Louvre_(698).jpg)由 Darafsh 摄于 2016 年 7 月 1 日，柱头裁片及曲面改编沿用 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)。[厅内模型](src/rooms/manege/manegeScene.js)中的柱头交替复用两种纹样，红砖与石灰岩拱肋按可见图案近似构造，没有辨认每一片雕饰的位置。
- [雕像截面](src/rooms/manege/manegeProfiles.json)在馆藏照片上取轮廓，MR 373 和 MR 140 用正、侧、背三个方向，MR 1588 和 MR 1586 用正、侧两个方向。其余按正面与实测厚度生成近似体积。背部、肢体空隙、衣纹及底座仍可能失真。MR 993 和双柱按档案尺寸与轮廓制作曲面，器物细节以馆图为准。以上误差均为复原预留值，未经现场测绘。


### 德农馆 403 厅的门楼和窗前展台

参考[德农馆地面层图](https://collections.louvre.fr/assets/svg/niveau0.svg)和 [2013 年正面实景](https://collections.louvre.fr/media/room_image/BO130006.jpg)。图面 291594 的长宽为 73 与 19 个图纸单位，沿用每单位 0.65 米的尺度，换算约 47.45 × 12.35 米。东西向八跨、拱脚高度、窗框及地面拼花的节距按两端透视推算。几何放样见 `src/rooms/michel/michel.js` 和 `src/rooms/michel/michelScene.js`。作品轴线沿厅约 ±3 米，横向约 ±0.8 米，桌面、台座及上下层高约 ±0.2 米。数值用于复核时标示估计范围，未经现场测量。

[斯坦加宫门楼 RF 204](https://collections.louvre.fr/en/ark:/53355/cl010092855)高 7.10 米、宽 5.48 米、深 1.09 米。门洞、立柱与檐口按馆图正面比例构建，背面简化。下段踏步参考[馆方档案的第十幅照片](https://collections.louvre.fr/media/cache/large/0000000021/0000092855/0000257164_OG.JPG)。步高和进深为估计，通往楼上的部分仍沿用原有楼层切换点。2019 年照片可见《垂死的奴隶》在门洞中轴附近，《反抗的奴隶》在左后方。门楼与两座台座的间距仍需复测。人物采用不同角度的馆图轮廓和截面推算，侧面、背部和手指间隙可能失真。MR 2674 的圆面按馆方宽度推算高度。

[112 条逐件复核](reports/Louvre-403-review.csv)中的 37 条带照片坐标。23 件在三维空间，12 件只在历史照片上点选，另有 2 件仅作线索。MR 3259 复查时位于巴约讷，RF 1623 已标为未展出，虚拟馆依历史照片展示。15 号柜的顺序由近照确定，另四柜只确认照片上的相邻关系，具体窗位未核对。未将不同年代的照片合并当作某日的实际陈列。

相册原图和署名如下。圆点作为界面元素单独绘制，原照片与导览说明分开保存。

- [望向斯坦加宫门楼 · 2013](https://collections.louvre.fr/media/room_image/BO130006.jpg)，© 2013 Musée du Louvre, Dist. GrandPalaisRmn / Franck Bohbot
- [两尊奴隶与门楼 · 2019](https://commons.wikimedia.org/wiki/File:Dying_Slave_by_Michelangelo_(40634125623).jpg)，Armand, 28 March 2019, CC BY 2.0
- [两尊墨丘利 · 2016](https://commons.wikimedia.org/wiki/File:Italian_sculptures_in_the_Louvre_-_Room_403_(340).jpg)，Darafsh, 1 July 2016, CC BY-SA 3.0
- [窗前的阿多尼斯 · 2016](https://commons.wikimedia.org/wiki/File:Italian_sculptures_in_the_Louvre_-_Room_403_(349).jpg)，Darafsh, 1 July 2016, CC BY-SA 3.0
- [15 号柜 · 2016](https://commons.wikimedia.org/wiki/File:Pierre-Etienne_Monnot_-_Mod%C3%A8les_pour_marbres_(291).jpg)，Darafsh, 1 July 2016, CC BY-SA 3.0
- [佩纳的四件浮雕 · 2005](https://commons.wikimedia.org/wiki/File:%E6%B3%95%E5%9C%8B%E7%BE%85%E6%B5%AE%E5%AE%AE62.jpg)，林高志, 29 August 2005, CC BY-SA 4.0
- [长廊东端 · 2016](https://commons.wikimedia.org/wiki/File:Time_discovering_Truth_and_the_Arts,_ENT_2005.07_(352).jpg)，Darafsh, 1 July 2016, CC BY-SA 3.0
- [阿波罗 · 2016](https://commons.wikimedia.org/wiki/File:Apollon_vainqueur_du_serpent_Python,_MR_3261_(313).jpg)，Darafsh, 1 July 2016, CC BY-SA 3.0
- [4 号柜 · 2016](https://commons.wikimedia.org/wiki/File:Italian_sculptures_in_the_Louvre,_room_403,_display_case_(312).jpg)，Darafsh, 1 July 2016, CC BY-SA 3.0
- [9 号柜 · 2016](https://commons.wikimedia.org/wiki/File:Italian_sculptures_in_the_Louvre,_room_403,_display_case_(303).jpg)，Darafsh, 1 July 2016, CC BY-SA 3.0
- [17 号柜与 16 号柜 · 2016](https://commons.wikimedia.org/wiki/File:Italian_sculptures_in_the_Louvre,_room_403,_display_case_(295).jpg)，Darafsh, 1 July 2016, CC BY-SA 3.0
- [长桌上的酒神女伴 · 2008](https://commons.wikimedia.org/wiki/File:Louvre_-_panoramio_-_anibal_amaro_(8).jpg)，anibal amaro, 4 June 2008, CC BY 3.0

## 德农馆地下层与历史陈列照片

[逐件复查](reports/Louvre-Denon-B1-audit.csv)保留 2025 年 6 月快照中的 1,258 条记录和 2026 年 12 月 14 日取得的馆方结果。两处 186 厅分别对应图区 292043 和 292042。[16 个图区](reports/Louvre-Denon-B1.csv)共 648 条位置文字一致，63 条展厅文字有变，521 条标为未展出，18 条有其他地点。位置文字一致不能证明在柜内的次序相同。

170 厅第 28 和 41 号柜各有四枚钱币在复查时，馆方的英文页面和两个语言入口的 JSON 均返回 HTTP 404。保留原档案号、柜号和原图链接，较新位置、修订日期和图片数量留空。再次运行 `scripts/review_floor.py` 时可对有记录的 404 逐条传入 `--not-found ARK`。没有明确指定的缺失文件仍会使核对中止。

[照片核对表](reports/Louvre-Denon-B1-review.csv)列出 163 至 168 厅、172 厅共 109 条档案。以原照片左上角为原点，向右、向下各按宽高的百分比记点，点位约有 1 至 2 个百分点的误差。42 件有图面位置，38 件复查时位置文字一致。RF 3528 的复查地点为克拉科夫，Ma 696.1、MNB 691 和 Ma 862 标为未展出。各点只用于复查历史照片，尚无实测三维坐标。

- 163 厅使用 2014 年 Philippe Fuzeau 拍摄的 FU140768。将单件馆照与[《升天》祭坛](https://collections.louvre.fr/en/ark:/53355/cl010093197)的 2012 年全图、下方局部及 2006 年全图分别做局部特征配准。RF 944 B、C、D 对应四块饰板中左起第一、第二、第四块。其中心在宽 1,500 像素的局部照上分别约为 259、560、1,217 像素。第三块不另行编造条目。
- 164 至 168 厅使用 Antoine Mongodin 的 2019 年馆方照片。164 厅的门框与整组档案分别保留，不计作两处展位。165、168 厅照片中部分分组与 2025 年位置文字有出入，均保留两套依据。172 厅使用 Raphaël Chipault 的 2023 年照片。每张照片的原始链接、署名和藏品图链接均见表内。

## 2.32 版的通道与陈列

[通行检查表](reports/Louvre-layout.csv)按 459 个地图分区逐一检查模型的初始视角。每 5 厘米检验一次碰撞，截取正前方及左右各约 18° 三条线，最远 20 米。数值仅表示虚拟环境的通行净距，不能推断真实建筑尺寸。两个标区的通行边界相接也不能单独证明存在实门。本次把 706 厅起点移出柱脚附近，并调整一层勒菲埃尔楼梯平台及 720 厅朝向，正前方净距依次为 6.2、15.75、4.7 米。

[地下层六厅照片清单](reports/Louvre-Denon-B1-images.csv)按馆方图址合并了历史与复查照片。56 条有图档案共 371 幅图，逐幅保留尺寸、来源、署名和 SHA-256。另有一条组合档案仅有文本。

[卢浮宫馆方楼层图](https://collections.louvre.fr/en/plan)使用德农馆 1 层和 −1 层边界。[馆方一层图](https://collections.louvre.fr/en/plan?niveau=1)的 711 厅北门在 533.1 图单位附近，连通 701 厅。原模型把两处角落当成入口。按 531.5 至 534.7 的开口范围及两边砌体估算净宽约 2.14 米，预留 ±0.25 米。[前厅照片](public/rooms/states-vestibule.jpg)可见转角采光、立柱和墙边栏杆。北墙四幅画保留原顺序，向东平移约 0.28 米，避免门套贴近第一幅画。南墙两处通道在画后汇向大画廊，过门连接在独立模型与全馆坐标之间切换，未测绘门后各段长度。

[地下层平面图](https://collections.louvre.fr/en/plan?niveau=-1)与[六厅作品位置](src/rooms/lower/lower.js)、[现场照片与标点](src/rooms/lower/lowerPhotos.json)和[原始比对表](reports/Louvre-Denon-B1-review.csv)配合使用。摄影署名与馆方原图链接按厅保留。按照片中的作品实测高度、展柜和门洞相对尺度推算，平面位置预留 ±1.2 米，悬挂及台座高度 ±0.35 米，拱顶约 ±0.9 米。雕塑由正面轮廓和可辨认的侧、背面照片估出截面。柜框、光照与材料为模拟，未获得测绘或激光扫描数据。

- [163 厅](https://collections.louvre.fr/media/room_image/FU140768.jpg)以两侧通向西班牙雕塑和多纳泰罗长廊的标牌定向。RF 944 A 的拱形主件高 3.49 米，宽 2.48 米。按下沿细节对照，B、C、D 分处左起第一、第二、第四格。第三格沿用总图中的相应局部，点选返回主件。
- [164 厅](https://collections.louvre.fr/media/room_image/_MG_9964.jpg)的石灰岩门框 RF 622 A 高 4.995 米、宽 2.29 米、厚 0.495 米。以四级台阶和柱间净距拟合北端轴线。南北方向需反向照片确认。RF 622 A、B、C 的组合档案 cl010212234 无单独馆图，保留在目录。
- [165 厅](https://collections.louvre.fr/media/room_image/_MG_9970.jpg)以 2019 年柜内相对顺序为准。OA 201、RF 1960、RF 2294 和 2025 年 6 月记录的分柜有别。照片沿墙的透视较大，柜内横向预留 ±0.12 米。
- [166 厅](https://collections.louvre.fr/media/room_image/_MG_9972.jpg)的长柜、中央玻璃柜和墙边高柜依据 2019 年照片。RF 1526 A、B 上下分件。RF 3528 整组的高、宽、深分别用 0.91、0.265、0.24 米，排除圣婴单体尺寸。新档案指向克拉科夫。
- [168 厅](https://collections.louvre.fr/media/room_image/_MG_9991.jpg)取东侧过道，RF 2010.01、RF 1833、RF 2301 同柜。RF 2301 的分柜与 2025 年记录不同。对面按彩绘山景、人物及城楼辨认 RF 4720。
- [172 厅](https://collections.louvre.fr/media/room_image/Salle-172_01.jpg)按 2023 年照片还原。1.32 米高的米利都躯干像在环形栏杆内，另两件在上楼方向右侧。馆方分层图把楼梯描成单独闭环。仅在横坐标 629.7 到 630.7、纵坐标 347.5 到 355.9 间接合两段墙边和通行掩模。照片未显示整个上部楼梯，踏步按透视估为 16 级、总高 2.36 米，预留 ±0.6 米。三件作品新档案均为未展出。

### 研习厅照片的交叉核对

馆方把 [FU140754（2014 年）](https://collections.louvre.fr/media/room_image/FU140754.jpg) 索引在 162 厅，把 [_MG_9977（2019 年）](https://collections.louvre.fr/media/room_image/_MG_9977.jpg) 索引在 167 厅。两图都能看到戴宽檐帽、举剑的人物（RF 1649）、四扇黑色柜门、抱书的圣保罗（RFR 49）与骑马的圣乔治（RFR 8），近远次序相反。透视、拱券和台座也相符。可能是同一排长柜从两端拍摄，也可能发生过整组迁移。单件记录和图像标点见[复查表](reports/Louvre-Denon-B1-review.csv)。后续依据 Tangopaso 的实景确认 162 厅的意大利雕塑长柜。详见下文。

## 2.33 版 · 多纳泰罗长廊和研习厅

### 房间、门洞与高差

以馆方德农馆 −1 层的平面边界为基准。模型平面每单位折合 0.65 米。`src/rooms/lower/lower.js` 将平面点位、离地高度、观看方向和退距分开保存。`scripts/lowerPositions.json` 只供维护用。误差范围为建模预留量，尚无现场测距和激光扫描。

- 160 厅的 14 个封闭轮廓分两排，中心位置取平面图轮廓的中心，柱距约 5.37 米。按 [2010 年馆照](https://collections.louvre.fr/media/room_image/AD100411.jpg) 和 2016 年不同方向照片拟合八角石柱、柱头、砖砌拱面、齿状石带和灯轨。柱位按平面图预留 ±0.3 米。24 跨拱顶的起拱约 3.27 米、顶高约 4.56 米，高度预留 ±0.7 米。南墙窗洞以明亮玻璃和内侧窗台表现，未向庭院开通。
- 以东端为起点，北侧第一处栅门通往 161 厅，第二处通往 162 厅。两段比萨浮雕在第一处门的两侧。第一组下层依次为 CAMP 2 D、C、I，上层 H。另一组下层为 A、E、F，上层 B、G。G 的右转面部、双手及缺损的左缘和照片相符，J 仍留在目录。用柱跨、墙端和展台估算水平位置，预留 ±3 米，竖向 ±0.35 米。
- RF 3015 按 0.9 × 0.735 米、高 0.93 米建成空心井栏，依次选用附图 1、4、3、2。现场正面编索纹可辨，另外三面相对次序待环拍复核。RF 1185 的 2.375 米是平放后的长边，0.085 米为厚度。与 RF 1665 A 成对的 RF 1665 B 深度在档案中为 0.58 米，现场侧影更接近 A 的 0.06 米，仅显示模型按后者估计，登记值未改。RF 3016 A、B、C 难从照片中分辨各自的排列，三条均保留在目录。
- [161 厅馆照](https://collections.louvre.fr/media/room_image/MO140817.jpg)与 2019 年反向照片显示扶手和西端短阶。按三阶合计 0.45 米估算，预留 ±0.2 米。160 通往 162 的门洞内部没有等高数据，用约 1.04 米长的斜面连接两层。161 厅没有对应的历史展厅档案，未把触摸复制品当成原作陈列。
- 162 厅采用可读到厅号的 2019 年照片，按门洞、展柜中断与朝西视线推算两段玻璃柜。北侧若干大理石肖像尚不能区分，留在目录。167 厅取通往 166 厅的开口在东北方，南端向北看，东侧长柜，北端祭坛。两厅展柜位置预留 ±2 米，高程 ±0.3 米。木雕柜的邻接次序由两张反向实景共同支持。RF 2531 的展开宽度取双翼和中间部分的合计，武士 RF 1649 连附件总高取 1.25 米。
- [实景对照](reports/Louvre-Denon-B1-review.csv)保存原图百分比点与识别依据。[图像表](reports/Louvre-Denon-B1-images.csv)保存每幅图的尺寸、SHA-256、来源与权利声明。2025 年 6 月的厅号按原样保留。167 厅的 52 条记录中，复查时有 12 条在 160 厅、4 条标为未展出。这些记录没有拿来填补其他展位。雕塑按馆图截面拟合，没有完整侧背照片的局部只能近似表现。

### 现场照片与署名

画面文件沿用原始照片或 Wikimedia Commons 提供的缩略图，标记由界面另行叠加。CC BY-SA 3.0 照片按[原许可](https://creativecommons.org/licenses/by-sa/3.0/)提供。馆方图像仅用于本项目内部学习，保留每张原始版权标注。

- 160 厅 [多纳泰罗长廊与石屏 · 2016](https://commons.wikimedia.org/wiki/File:Italian_sculptures_in_the_Louvre,_room_160_(1868).jpg)，Darafsh · 2016 · Wikimedia Commons · CC BY-SA 3.0。对应文件 `public/rooms/lower160.jpg`。
- 160 厅 [南侧窗下的井栏与浮雕 · 2016](https://commons.wikimedia.org/wiki/File:Italian_sculptures_in_the_Louvre,_room_160_(1875).jpg)，Darafsh · 2016 · Wikimedia Commons · CC BY-SA 3.0。对应文件 `public/rooms/lower160south.jpg`。
- 160 厅 [比萨浮雕，门左 · 2013](https://commons.wikimedia.org/wiki/File:Atelier_pisano,_busti_di_evangelisti,_apostoli,_profeti_e_sibille,_1350-1400_ca._forse_da_s.paolo_a_ripa_d%27arno,_pisa,_01.JPG)，Sailko · 2013 · Wikimedia Commons · CC BY-SA 3.0。对应文件 `public/rooms/lower160left.jpg`。
- 160 厅 [比萨浮雕，门右 · 2013](https://commons.wikimedia.org/wiki/File:Atelier_pisano,_busti_di_evangelisti,_apostoli,_profeti_e_sibille,_1350-1400_ca._forse_da_s.paolo_a_ripa_d%27arno,_pisa,_02.JPG)，Sailko · 2013 · Wikimedia Commons · CC BY-SA 3.0。对应文件 `public/rooms/lower160right.jpg`。
- 160 厅 [长凳之间的墓板 · 2016](https://commons.wikimedia.org/wiki/File:Room_160_of_Louvre_Museum_(1895).jpg)，Darafsh · 2016 · Wikimedia Commons · CC BY-SA 3.0。对应文件 `public/rooms/lower160slab.jpg`。
- 161 厅 [扶手与触摸展台 · 2019](https://commons.wikimedia.org/wiki/File:Italian_sculptures_in_the_Louvre_-_Study_gallery_1_D201903_b.jpg)，Tangopaso · 2019 · Wikimedia Commons · Public domain。对应文件 `public/rooms/lower161.jpg`。
- 162 厅 [意大利雕塑 · 2019](https://commons.wikimedia.org/wiki/File:Italian_sculptures_in_the_Louvre_-_Study_gallery_2_D201903.jpg)，Tangopaso · 2019 · Wikimedia Commons · Public domain。对应文件 `public/rooms/lower162.jpg`。
- 167 厅 [木雕长柜与祭坛 · 2019](https://collections.louvre.fr/media/room_image/_MG_9977.jpg)，© 2019 Musée du Louvre, Dist. GrandPalaisRmn / Antoine Mongodin。对应文件 `public/rooms/lower167.jpg`。


### 跨期现场照片的观察记录

[34 条补充观察](reports/Louvre-Denon-B1-observations.csv)中，4 条为比对 160 厅实景时发现的跨厅记录，9 条源于 169 厅，8 条源于 170 厅，2 条源于 171 厅，11 条源于 186 厅马赛克区。表中百分比以原图左上角为原点，只表示照片中的识别位置。没有将这些点直接投影至展厅。运行 `python scripts/denon_observations.py` 可按 ARK 重新关联德农馆 −1 层复查表。

- 2016 年长廊照片中石屏后，从左到右可见 RF 618、616、617、619。四件在 2025 年 6 月均列为 169 厅，复查档案均写 160 厅第二跨。石屏与长凳定向时可把四像当作参照。
- 169 厅中心的 RF 2008.01 在 2019 年照片与 2025 年档案中均可见。较新记录写的是五大洲展厅。涉及地点变化时，需单独标示年代。
- 卢浮宫有两个同号 186 厅，马赛克区按馆方房间 ID 292042 区分。MND 1954 与 MND 1947 的首图相同，对应上部几何纹与下部交战图。没有按两张同样的全景图重复制作为两个展板。

## 2.34 版 · 希腊铭文与维斯孔蒂庭院

本节供维护与复核。馆藏数据库以 ARK 为作品键。新的[照片复查表](reports/Louvre-Denon-B1-review.csv)按图区、ARK、原照片左上角为原点的百分比列出识别依据。全表 225 条，98 条关联到展位，127 条暂留目录。其中门框组合 cl010212234 没有原图。[逐图表](reports/Louvre-Denon-B1-images.csv)列出 1,457 张馆图的原始链接、署名、像素及 SHA-256 值。

### 171 厅

[馆方平面图](https://collections.louvre.fr/en/plan?niveau=-1)第 291690 区北邻外墙，南侧两处与 170 相接。轮廓横跨 42.2 个图纸单位，按项目比例约为 27.4 × 4.4 米。参考 [2023 年厅照](https://collections.louvre.fr/media/room_image/Salle-171.jpg)的连续筒拱、拱肋、偏置灯槽、石台与搁板。影像中横向门洞明显窄于分区图留白，按通道两侧可见的碑宽补门垛，保留两处可通过的开口。拱高、灯带间距、台座高度和墙面法向均为推算。沿走廊预留 ±2.5 米，台面预留 ±0.25 米。仅以门洞和采光方向推测相机朝向，尚需反向全景验证。

与 161、162、167 厅一同复核五处侧向开口。参照上图及前节的三张长廊照片，用横向拱面与纵向筒拱的交线收口，避免直通的拱脚穿过门楣。171 厅门洞中心按模型约 2.34 米，其他三处按灯槽和上方门楣估算，约 2.7 米。高度预留 ±0.35 米。测试在每扇门中线及左右 0.55 米处各取六点，从当地地面（含坡面）向上测量，检查模型是否仍有低于 2.1 米的遮挡。

- [MND 226](https://collections.louvre.fr/en/ark:/53355/cl010278094)可凭希腊铭文、中央缺口和六格饰带识别。馆方第二张照片还显示右侧一块右上角斜缺的石碑，与 [MR 1059](https://collections.louvre.fr/en/ark:/53355/cl010279162)外形吻合。相对位置的依据强于其相对西端墙面的角度。
- [MNC 1622](https://collections.louvre.fr/en/ark:/53355/cl010276736)以左缘断口、弧形接缝和中部孔洞定位。NIII 1468 与 MNC 2461 的判断依据是紧邻开口处横放的厚石块及下一座灰色独立石碑的长宽、色泽和侧面厚度，置信度较前者低。尚需用正对搁板的近照辨认刻文。其余 19 条没有设置展位。

### 186 马赛克与织物

[马赛克与织物](https://collections.louvre.fr/en/recherche?location%5B0%5D=292042)和[伊斯兰艺术 1250–1800](https://collections.louvre.fr/en/recherche?location%5B0%5D=292043)分别为 292042 与 292043。不能仅按 186 关联图片。[馆方楼层图](https://collections.louvre.fr/assets/svg/niveau-1.svg)把上下两个标高合并到一张图中，21 个对象的房间字段均为 Niveau -2。档案分区、旧链接和遮罩继续使用 -1_28 与 -1_27。参观页面按实际馆藏记录列在 −2 层，两处均接受指定馆方 ID 和 floor=-2 的网址。可从地图进入，也可沿 180 厅或 185 厅的原有切换点前往。

- [2023 年现场全景](https://collections.louvre.fr/media/room_image/Salle-186%20Mosaique%20et%20tissu_02.jpg)可见悬挑楼板、金属网顶、倾斜支柱与两组展屏。[Ma 2234 的第 2 至 6 张照片](https://collections.louvre.fr/en/ark:/53355/cl010250145)从夹层向下拍摄，显示两条侧廊铺地和中央铺地在同一空间延伸。原 -1_28 色块按本项目比例仅约 5 米宽，容不下单组约 10.9 米宽的铺地。保留东西端和南边界，在合图中向北展开下层通道，并收回上层与其重叠的局部区域。夹层边缘采用照片估算，平面预留 ±3.5 米，高程 ±0.4 米。185 厅的部分上层空间仍需分层建模，现模型不能从夹层上方俯瞰。展板背后、庭院北半部和展屏以外的陈设尚不完整。
- 展屏顺序按实景由近及远为 MNE 614、613、1187，接 MNE 1188、446、447、448。尽端的 [MND 1954](https://collections.louvre.fr/en/ark:/53355/cl010250169) 与 [MND 1947](https://collections.louvre.fr/en/ark:/53355/cl010277136) 有不同的图片网址，解码后的 1,500 × 1,000 像素完全相同。上部采用约 2.10 × 0.75 米的存留几何带，下部只取战斗画面。组合底板宽度约 4.01 米。两个可选区域避免重叠。
- [Ma 2231](https://collections.louvre.fr/en/ark:/53355/cl010250194) 的第二张彩色铺地全图为 1,192 × 1,500 像素。以中殿 5.48 × 4.26 米、长侧廊 13.88 × 2.20 米、短侧廊 12.18 × 2.17 米复核比例。将七条档案映射到铺地图的不同区域。唱诗席四周和两列柱间各有四个可分别点击的区域，各自归回同一条档案。左右方向依据长短侧廊在俯拍图中的投影与原图对齐。馆方总图反映拼接方案，残片边缘与现状可能不完全一致。
- [凤凰马赛克 MND 1948](https://collections.louvre.fr/en/ark:/53355/cl010250190)尺寸原文为 5730 cm、4323 cm。与 4.01 米端墙展板同框时，铺地约为其宽度的 1.4 倍，原值照录会超出庭院。按缩小十倍的工作假设建成 5.73 × 4.323 米的水平面，不能视作馆方更正值。原始字段保留在 catalogue.json 和逐图表，作品卡不标注争议尺寸。
- 186 马赛克区的 MND 1949 和 Ma 2236.f 缺少精确展位，186 伊斯兰艺术区的 OA 3114、AD RI 2003/26 -1 同样只入目录。上述区域的 45 条档案共有 358 张馆图，可分别离线查阅。展位照片证据不会显示在作品介绍里。

### 材质与照明复核

- 711 厅参照[中央展墙](public/rooms/states-island.jpg)与[侧墙](public/rooms/states-right.jpg)的天窗、深蓝墙面、木地板及护栏。橡木贴图按原图 2048 像素宽的八列和每 64 像素一道斜缝计算板间粗糙度、反光及接缝。扶栏的四根立柱与弧形扶手共用同一条椭圆投影。墙面与金饰使用 `src/core/finishes.js`，金饰的亮斑随观察角度变化。金饰和木纹使用项目已有纹样，非原馆饰面扫描。
- 参照[铭文厅 2023](https://collections.louvre.fr/media/room_image/Salle-171.jpg)给长廊石灰岩加上层理、细孔和凹缝，灯槽沿走廊一侧形成反射。参照[维斯孔蒂庭院 2023](https://collections.louvre.fr/media/room_image/Salle-186%20Mosaique%20et%20tissu_02.jpg)区分网顶日光、悬挑楼板下的灯列与立屏背后的暗面。使用统一的世界坐标计算铺地明暗，跨多个档案编号的拼接处不重新起算。日光方向、色温、反射强度和光圈大小依照照片明暗关系调节，暂无馆内照度实测数据。
- 全馆共用的 `src/core/galleryLight.js` 从场景深度估计接触阴影，按深度保边合成。屏幕以外的遮挡物无法贡献此项阴影。楼层还使用展柜与台座占地范围衰减间接光，保留原始通行图和藏品坐标。软件 WebGL 移动时跳过多重采样、接触阴影与国家厅实时反射，停稳后恢复。以上处理仅作用于场景，独立高清图与馆藏图片文件不变。


## 2.35 版 · 德农馆地下层 169 厅和 160 厅第二跨

**平面和光照**

- [藏品索引平面图](https://collections.louvre.fr/en/plan)的德农馆 −1 层图区 `-1_40` 中，169 厅的平面范围约为 X 419.9 至 436.3、Z 401.7 至 417.5。沿用全馆换算系数 0.65 米，约 10.66 × 10.27 米。四处柱墩的中心取 X 425、431.2 与 Z 406.4、412.6 的交点。北壁有三处开口，中间是与 168 厅弧形结构相接的凹口，沿两边通行。碰撞保留柱墩在平面图上的实际轮廓。
- [2019 年实景 _MG_9984](https://collections.louvre.fr/media/room_image/_MG_9984.jpg)，© 2019 Musée du Louvre, Dist. GrandPalaisRmn / Antoine Mongodin。依据窗格、柱身、拱脚和独立玻璃柜的遮挡关系选取从西北望向东南的视角。拱顶高约 4.56 米、起拱约 3.27 米，暂留 ±0.6 米。窗在南侧的判断、窗间距、拱顶和灯轨高度均待第二视角核实。窗帘透光、砖色、射灯、玻璃反射和地面光斑按这张照片近似，未测量现场照度。
- [RF 1338](https://collections.louvre.fr/en/ark:/53355/cl010093565) 高 1.77 米，作为入口 6 号柜的尺度参照。14 号柜从近到远为 RF 2857、1651、2804，RF 1651 浮雕本体为 55 × 40.5 厘米，另设 60 × 45 厘米的托板。柱后是 RF 2810，壁柜为 RF 4438，窗前并排为 RF 1824 和 RF 1381。按门柱、展柜和作品高度反推，平面暂留 ±2 米，底座高度 ±0.3 米。视野外的作品与柜位未补造。
- [RF 2008.01](https://collections.louvre.fr/en/ark:/53355/cl010094268) 高 1.35 米，长 1.2 米，深 0.41 米。以两侧和后方照片约束体积，正斜面补用首图。2019 年厅照和 2025 年 6 月记录均支持 169 厅历史陈列。复查记录指向巴黎五大洲展厅，不再为其建立第二个展位。斜视时耳朵、手和衣褶交接处的投影可能拉伸。13 件新增模型均为馆图截面近似，不具备扫描模型的深度精度。
- [2016 年 160 厅石屏与背后四像](https://commons.wikimedia.org/wiki/File:Italian_sculptures_in_the_Louvre,_room_160_(1868).jpg)，Darafsh，Wikimedia Commons，CC BY-SA 3.0。从东向西看，第二跨从左向右为 [RF 618](https://collections.louvre.fr/en/ark:/53355/cl010093145)、[616](https://collections.louvre.fr/en/ark:/53355/cl010093143)、[617](https://collections.louvre.fr/en/ark:/53355/cl010093144)、[619](https://collections.louvre.fr/en/ark:/53355/cl010093146)。复查位置为 Salle 160, Travée 02。以 2016 年石屏约 308 像素宽、各雕像约 65 像素高的等比缩图为参照。石屏宽 1.71 米、高 0.78 米，雕像高约 1.10 米，推得前后距离比约 0.33。按展台上表面 0.856 米和视点高 1.65 米反推，屏座约 0.50 米，四像中心间隔约 0.51 米。暂留平面 ±3 米、高度 ±0.35 米。四件仍在历史厅号 169 的清单中，按 ARK 直达 160 厅。跨厅展位不计入历史同厅匹配数。

**影像清单**　[169 厅登记表](reports/Louvre-169.csv)收录 130 条双语导读。991 张历史照片和 8 张较新视角均已关联。999 张中 956 张长边达到 1,000 像素，低分辨率资料按原图保留。[地下层图片清单](reports/Louvre-Denon-B1-images.csv)列出尺寸、散列值、URL 和逐图署名。[位置复核](reports/Louvre-Denon-B1-review.csv)和[观察记录](reports/Louvre-Denon-B1-observations.csv)另存照片坐标。各馆图版权以逐图署名为准，仅供个人或团队内部研习。

### 170 厅 13 号柜的比对

[实景](https://collections.louvre.fr/media/room_image/_E1A7591.jpg)右边 13 号柜上排，[LP 293](https://collections.louvre.fr/en/ark:/53355/cl010267925) 的腹部有七道舌状纹，可与另外两把有肩纹的壶区别。右侧两把暂按 [CA 550](https://collections.louvre.fr/en/ark:/53355/cl010254781) 和 [MNB 2058](https://collections.louvre.fr/en/ark:/53355/cl010254780) 的次序记录。前景框架遮挡了其中一把，待第二张现场照核实。这三处只记录在维护用的照片观察表，未在此版本增加场景点位。


## 2.36 版 · 170 厅与 172 厅的接合

**空间**　[馆方地下一层 SVG](https://collections.louvre.fr/assets/svg/niveau-1.svg) 的 291689 号区域、[2021 年东向实景](https://collections.louvre.fr/media/room_image/_E1A7591.jpg)（© Musée du Louvre, Dist. GrandPalaisRmn / Nicolas Guiraud）及[2023 年楼梯照片](https://collections.louvre.fr/media/room_image/Salle-172_01.jpg)（© Musée du Louvre, Dist. GrandPalaisRmn / Raphaël Chipault）是本期依据。主体图上范围为 X 546.5–616.5、Z 342.1–361.3。按每格约 0.65 米推算，主厅长约 45.5 米、宽约 12.5 米，整体尺度沿用德农馆地下层的校准。两行各八根柱取自图中孔洞，分出三廊九跨。柱面、拱肋与铺装以实景的砖石颜色和接缝重建，未逐块测量。灯轨中心高约 4.27 米，拱顶高约 4.56 米，预留约 ±0.5 米误差。窗光、玻璃反射与台座阴影为实时近似。门洞宽度和开扇方式依照片推算，通往 172 厅的半扇门可通行。楼梯上方仍仅限已复原的平台。

**展柜与视线**　[工作表](research/README.md)保存照片端点、估算假设、扰动范围及两步复算程序。柜位沿纵轴约有 ±2 米的系统误差，底高约 ±0.2 米，小型物件的单件反推区间可能更宽，详见[逐件区间](research/170-projection.csv)。20 号柜的双耳罐、双马车与酒壶按同一柜板约 1 米校正。13 号柜高层按约 1.62 米处理，CA 550 与 MNB 2058 两件的次序仍需侧面实景核对。23 号柜和 30 号柜均隔着前排玻璃可见，横向轮廓的吻合度高于进深。各柜层及台座的宽、深为结合器物和透视的近似值，不能用作馆舍测绘数据。

**对象与年代**　[13 件定位记录及其他档案](reports/Louvre-170.csv)均有馆藏条目和照片署名。29 个取景轮廓用于近似体积和纹理。缺少侧面照片时沿正面宽度推断截面，细柄、足座、遮挡区域和背面仍可能失真。CA 2957、CA 2959 和高足狄诺斯的场景宽度从图像估计，原始尺寸字段保留馆方数据。陶棺长边朝向侧廊。金制长流器 [MNC 906](https://collections.louvre.fr/en/ark:/53355/cl010256122) 按 2021 年陈列，复查时标为未展出，优先展示长边 1,500 像素的彩色侧视图。旧首图仍在同组中。八条古币的个别馆藏链接复查时返回 404，保留 2025 年 6 月资料并将新版状态单列。

**档案与校验**　历史 382 条共 1,179 幅图，加上 66 幅新视角后为 1,245 幅，848 幅长边达到 1,000 像素。地下一层这 14 个图区的 [3,701 张原图](reports/Louvre-Denon-B1-images.csv) 逐图登记，未取得的新版图片数量留空。用 `python research/project170.py` 复算近似坐标，用 `node --test tests/lower.test.js` 检查穿门路径、展柜碰撞、射线选择与双语馆图。复查表及本节保留推算说明，游客导读仅介绍作品。


## 2.37 版 · 维斯孔蒂庭院上下层

**平面**　馆方分层图中 185 厅为 291699，187 厅为 296499，186 厅的两个展区分别为 292042 和 292043。参观楼层以馆藏档案为准，前者在地下第一层，其余三个在地下第二层。模型键和维护表中的 −1 仍指平面图文件。上层独立读取未剪裁的 291699 栅格。下层沿用马赛克图版和阳台照片校过的展厅范围，南北回廊间留出开口。护栏上方保留约 4.54 米的上下层高差。上下层可以通过虚拟入口互相切换。入口不表示建筑楼梯的实测位置。

**陈列**　入口长柜引自[2019 年 12 月 3 日实景](https://collections.louvre.fr/media/room_image/_MG_7439.jpg)，© R. Ricciotti – M. Bellini – R. Pierard / Musée du Louvre, Dist. GrandPalaisRmn，© 2019 Musée du Louvre, Dist. GrandPalaisRmn / Antoine Mongodin。展厅地图和全景灯箱局部取自同一照片。金属网顶、灯带、投光、玻璃边和石板纹理由程序生成。屋顶曲面只拟合起伏与透光外观，不能当作网架施工图。斜撑、灯具数量及远端玻璃柜位置待补充照片确认。长柜两端选取[王侯头像 MAO 1237](https://collections.louvre.fr/en/ark:/53355/cl010319072)和[蒙松狮 OA 7883](https://collections.louvre.fr/en/ark:/53355/cl010330266)。两件均在较新记录中标作未展出。头像的 25.5 厘米与 32.5 厘米高度有歧义，按前者拟合本体。狮的 54.5 厘米为长度，13.7 厘米为宽。两件各取三个方向的图片估计轮廓，细部及背面未作三维扫描。参见[约束、读图点和误差](research/README.md)。

**覆盖**　185 厅 519 条旧档中 2 件有图像与展区证据，余 517 件保留在图录。2025 年快照中有 1,560 幅图，另补 41 件的 128 幅较新馆图链接。1,688 幅中有 584 幅保存在本地，其余需按需联网，馆方 URL 不保证始终有效。187 厅仅有两条柜号 50 的历史记录，两条都有离线首图。德农馆地下层 16 个图区共 1,258 条历史记录，1,257 条有离线馆图。[逐图表](reports/Louvre-Denon-B1-images.csv)登记 4,287 张离线原图，3,805 张长边至少 1,000 像素。[展位表](reports/Louvre-Denon-B1-review.csv)有 126 件可走近，其中 122 件与历史厅号一致。四件美德像在 160 厅显示。

## 2.38 版 · 伊斯兰艺术展区的实景细节

- 186 厅伊斯兰艺术区使用[馆方原图](https://collections.louvre.fr/media/room_image/Salle-186_de%201250%20%C3%A0%201800_02.jpg)，© 2023 Musée du Louvre, Dist. GrandPalaisRmn / Raphaël Chipault。平面图编号 292043。两组展板的 35 件细节、独立方柜里的两只碗和墙面三片装饰分别对应 40 处观察点。相邻马赛克与织物展区使用编号 292042，仍有 17 件带馆藏号的定位作品。
- 187 厅使用[馆方原图](https://collections.louvre.fr/media/room_image/_MG_7455.jpg)，© R. Ricciotti – M. Bellini – R. Pierard / Musée du Louvre, Dist. GrandPalaisRmn 及 © 2019 Musée du Louvre, Dist. GrandPalaisRmn / Antoine Mongodin。平面图编号 296499。近柜 11 处、中柜 4 处、远柜 2 处。玻璃反射中重复的轮廓不重复计数。
- 两张照片按馆方文件原样存储。放大时焦点取自原图，像素数对应整张展厅照。两厅现有 4 条档案都能在 C 键目录中打开原始馆图。尚无证据将这 4 条与新增的 57 处照片细节匹配。因此单独统计照片观察点，不增加已定位馆藏数。档案检索页面在复查时返回 HTTP 429，沿用已有馆方条目和 2025 年快照。误差、镜头参数及复核方法详见[测量说明](research/README.md)和[逐点记录](research/visconti-details.csv)。
- 两个展区与庭院共用馆方地下平面图的投影。上下层之间的行走衔接沿用平面图入口和虚拟切换点。西侧的展陈密度、187 厅更远处的陈列、连续楼梯的高差及未入镜的展品尚待补证。

## 2.39 版 · 德农馆 719 厅

[卢浮宫一层图](https://collections.louvre.fr/en/plan)的 291873 区提供房间外轮廓、短隔墙、通往 718 厅的东门和东北角方向。[719 厅原图](https://collections.louvre.fr/media/room_image/Salle-719_01.jpg)摄于 2023 年 10 月 31 日，2000 × 1512，© 2023 Musée du Louvre, Dist. GrandPalaisRmn / Raphaël Chipault。北墙窗间、墙面轨道、天花灯槽、护栏、木椅与人字形拼花地板据此复原。底图未给出墙内饰面厚度。采用平面图南侧隔墙与实景左缘短墙配准，未从照片核实相机背面布置。木地板、窗间反光和照度都为视觉拟合。

六件作品的尺寸、题名、年代、图像及署名见 [goyaArt.json](src/rooms/goya/goyaArt.json) 和 [goyaViews.json](src/rooms/goya/goyaViews.json)。四幅肖像使用同件作品的带框照片作为框饰，无框原图单独裁切映射到画心。单件详情保留完整原图。馆方复核记录的修订日期为 2026 年 8 月 11 日。

| 馆藏号及馆方档案 | 模型采用的展示 | 2025 年 6 月档案 | 较新馆方位置 |
|---|---|---|---|
| [MI 697](https://collections.louvre.fr/en/ark:/53355/cl010059836) | 西端墙 | 831 厅临展 | 719 厅 |
| [RF 2009 5](https://collections.louvre.fr/en/ark:/53355/cl010067553) | 北墙，西段 | 卢浮宫朗斯分馆 | 卢浮宫朗斯分馆 |
| [RF 1476](https://collections.louvre.fr/en/ark:/53355/cl010064755) | 北墙，窗洞东侧 | 未展出 | 719 厅 |
| [RF 1132](https://collections.louvre.fr/en/ark:/53355/cl010064756) | 北墙，靠近拍摄者 | 未展出 | 719 厅 |
| [RF 1976 69](https://collections.louvre.fr/en/ark:/53355/cl010064320) | 仅目录 | 未展出 | 719 厅 |
| [RF 1937 120](https://collections.louvre.fr/en/ark:/53355/cl010066557) | 仅目录 | 未展出 | 719 厅 |

邻厅 718 的名称按 [INV 20022 的展厅字段](https://collections.louvre.fr/en/ark:/53355/cl010064428) 与[馆方 2026 年照片](https://collections.louvre.fr/media/room_image/salle718_AE260012.jpg)改为皮亚泽塔厅。此处保留历史快照里的登记方式，不把较新的信息写回旧档。

[定位方法及误差](research/README.md)与馆藏介绍分开。照片供个人及团队内部研习使用。作品处于公有领域不代表其摄影复制品可公开再分发。


## 2.40 版 · 德农馆 717、718 厅

[717 厅实景](https://collections.louvre.fr/media/room_image/salle717_AE260001.jpg)和[718 厅实景](https://collections.louvre.fr/media/room_image/salle718_AE260012.jpg)均由 Audrey Viger 于 2026 年 1 月 6 日拍摄。© 2026 Musée du Louvre, Dist. GrandPalaisRmn / Audrey Viger。复原按这一组陈列，不能据此确认参观当日的挂位。

| 厅 | 馆藏号 | 作品 | 含框宽 × 高（米） | 馆图数 | 看向所在墙面时的位置 |
| --- | --- | --- | --- | ---: | --- |
| 717 | [MI 896](https://collections.louvre.fr/en/ark:/53355/cl010059588) | 腰挂水壶的哲学家 | 1.165 × 1.425 | 5 | 西墙高排左一 |
| 717 | [MI 897](https://collections.louvre.fr/en/ark:/53355/cl010066758) | 手持书卷的哲学家 | 1.165 × 1.43 | 4 | 西墙高排左二 |
| 717 | [INV 584](https://collections.louvre.fr/en/ark:/53355/cl010060743) | 隐多珥女巫召来撒母耳的幽灵 | 2.39 × 3.34 | 3 | 西墙中央 |
| 717 | [MI 894](https://collections.louvre.fr/en/ark:/53355/cl010059590) | 绘制几何图形的哲学家 | 1.165 × 1.425 | 5 | 西墙高排右二 |
| 717 | [MI 895](https://collections.louvre.fr/en/ark:/53355/cl010059589) | 戴眼镜的哲学家 | 1.175 × 1.425 | 4 | 西墙高排右一 |
| 717 | [MI 868](https://collections.louvre.fr/en/ark:/53355/cl010066826) | 圣母的婚礼 | 1.605 × 1.41 | 3 | 西墙下排左 |
| 717 | [MI 869](https://collections.louvre.fr/en/ark:/53355/cl010059592) | 牧羊人来拜 | 1.6 × 1.4 | 3 | 西墙下排右 |
| 717 | [MI 871](https://collections.louvre.fr/en/ark:/53355/cl010059591) | 塞涅卡之死 | 2.26 × 1.9 | 3 | 北墙窗间 |
| 717 | [INV 586](https://collections.louvre.fr/en/ark:/53355/cl010064941) | 猎人和士兵出没的岩石风景 | 2.22 × 1.71 | 4 | 仅图录 |
| 717 | [INV 585](https://collections.louvre.fr/en/ark:/53355/cl010066310) | 英雄之战 | 未列 | 6 | 仅图录 |
| 718 | [INV 20022](https://collections.louvre.fr/en/ark:/53355/cl010064428) | 圣母升天 | 2.8 × 5.49 | 12 | 东墙中央 |

馆方快照中这 11 件原有 47 张照片，另有 5 张来自逐件复核时的馆方记录。52 张照片的署名与链接分别存放于 `src/rooms/italian/italianArt.json` 和 `src/rooms/italian/italianViews.json`。原始图像用于个人及团队内部研习，各张摄影作品保留各自权利声明。

2.40 版在两厅另记录了 19 处细节，出自上述两张实景。仅描述可见图像，未将其与某个馆藏号强行匹配。详见[取样坐标](research/denon-studies.csv)与[透视复核说明](research/README.md)。718 厅还可查阅已收录的里贝拉《跛足少年》。这幅画的墙位仍待确认。

## 2.41 版 · 德农馆 718 厅

根据 [2026 年 1 月 6 日馆方实景](https://collections.louvre.fr/media/room_image/salle718_AE260012.jpg)复核 12 条[逐件记录](research/718-italian.csv)。现场照由 Audrey Viger 拍摄，© 2026 Musée du Louvre, Dist. GrandPalaisRmn / Audrey Viger。下表的左右方位从面向相应墙面的观众看去。

| 作品编号 | 馆藏号 | 作品 | 含框宽 × 高（米） | 馆图数 | 挂位 |
| --- | --- | --- | --- | ---: | --- |
| 1595 | [RF 1944 21](https://collections.louvre.fr/en/ark:/53355/cl010059877) | 古罗马景观画廊 | 3.4 × 2.61 | 8 | 南墙下排靠门 |
| 1596 | [INV 408](https://collections.louvre.fr/en/ark:/53355/cl010060786) | 使徒在多立克式废墟中布道 | 2.68 × 1.98 | 4 | 北墙高排靠门 |
| 1597 | [RF 1944 22](https://collections.louvre.fr/en/ark:/53355/cl010059876) | 近代罗马景观画廊 | 3.37 × 2.64 | 6 | 仅图录 |
| 1598 | [INV 414](https://collections.louvre.fr/en/ark:/53355/cl010066827) | 罗马阿根廷剧院的音乐庆典 | 2.91 × 2.45 | 10 | 仅图录 |
| 1599 | [INV 413](https://collections.louvre.fr/en/ark:/53355/cl010064929) | 波利尼亚克枢机参观圣伯多禄大殿 | 2.52 × 1.78 | 3 | 仅图录 |
| 1600 | [RF 1981 37](https://collections.louvre.fr/en/ark:/53355/cl010066762) | 查尔斯·约翰·克劳尔肖像 | 1.87 × 2.61 | 3 | 南墙下排肖像 |
| 1601 | [RF 1964 4](https://collections.louvre.fr/en/ark:/53355/cl010064922) | 巴克斯与阿里阿德涅 | 1.92 × 3.07 | 2 | 东墙右上 |
| 1602 | [RF 1964 2](https://collections.louvre.fr/en/ark:/53355/cl010064924) | 狄安娜与恩底弥翁 | 1.92 × 3.07 | 2 | 东墙左上 |
| 1603 | [INV 259](https://collections.louvre.fr/en/ark:/53355/cl010064462) | 圣母无原罪始胎与圣安瑟伦、圣马丁 | 1.59 × 2.61 | 3 | 仅图录 |
| 1604 | [RF 1990 2](https://collections.louvre.fr/en/ark:/53355/cl010061149) | 争执 | 1.61 × 1.28 | 5 | 东墙左下 |
| 1605 | [RF 1990 1](https://collections.louvre.fr/en/ark:/53355/cl010066455) | 画像时刻 | 1.635 × 1.31 | 5 | 东墙右下 |
| 1606 | [RF 1980 191](https://collections.louvre.fr/en/ark:/53355/cl010062999) | 阿喀琉斯在帐中弹琴 | 1.585 × 1.21 | 2 | 仅图录 |

53 张馆图含 2025 年档案快照中的 50 张，以及较新馆方记录中的 3 张。每幅主图的链接与署名见 `src/rooms/italian/italianArt.json`，其余角度见 `src/rooms/italian/italianViews.json`。7 处原有实景细节已对应到独立藏品，当时 718 厅另有 4 处、717 厅另有 8 处以原照片细节展示。仅有展厅记录的作品保留在图录中。详见[透视与尺度复核](research/README.md)。

## 2.42 版 · 718 厅的两面侧墙

逐件馆藏档案和[2026 年 1 月 6 日实景照](https://collections.louvre.fr/media/room_image/salle718_AE260012.jpg)共同支持以下四件的挂位。照片由 Audrey Viger 拍摄，© 2026 Musée du Louvre, Dist. GrandPalaisRmn / Audrey Viger。另有主图与细节图合计 17 张，含 2025 年馆藏快照的 15 张和逐件档案补充的 2 张。图像链接与摄影署名分别见 `src/rooms/italian/italianArt.json`、`src/rooms/italian/italianViews.json`。

| 作品编号 | 馆藏号 | 作品 | 含框宽 × 高（米） | 馆图数 | 挂位 |
| --- | --- | --- | --- | ---: | --- |
| 1607 | [INV 415](https://collections.louvre.fr/en/ark:/53355/cl010066805) | 为王太子诞生筹备的纳沃纳广场焰火庆典 | 2.8 × 1.38 | 3 | 北墙靠近楼梯下排 |
| 1608 | [RFML.PE.2020.25.1](https://collections.louvre.fr/en/ark:/53355/cl010470701) | 云中的朱诺 | 2.28 × 3.475 | 5 | 北墙椭圆画 |
| 1609 | [INV 676](https://collections.louvre.fr/en/ark:/53355/cl010062255) | 赫利奥多罗斯被逐出圣殿 | 2.335 × 1.78 | 5 | 北墙椭圆画下方 |
| 1610 | [RF 2011 56](https://collections.louvre.fr/en/ark:/53355/cl010067627) | 维纳斯将海伦引见给帕里斯 | 2.86 × 2.36 | 4 | 南墙高排 |

《云中的朱诺》为移至画布的湿壁画，馆方记录画幅高 3.50 米、含框高 3.475 米。两项分别原样保留。模型采用含框外缘，在内侧留出金框剖面，未改写任何馆方照片。图像匹配与位置依据见[复核表](research/718-italian.csv)和[复核说明](research/README.md)。

## 2.45 版 · 348 厅西列与南端

五张参考照以完整构图收录于实景相册。相册提供原始文件页。壁炉投影以外的三张只用作位置对照。

| 照片及署名 | 用途 | 使用条件 |
| --- | --- | --- |
| [Tangopaso，2015 年 9 月 11 日](https://commons.wikimedia.org/wiki/File:Chemin%C3%A9e_de_la_salle_des_Caryatides.jpg) | 正面石饰、炉框与炉内铁板，`caryChimney348.jpg` | 公有领域 |
| [Sandra Soster，2019 年 1 月 20 日](https://commons.wikimedia.org/wiki/File:Salle_des_Caryatides_of_the_Louvre_Museum_-_Paris,_France,_2019_87.jpg) | 壁炉顶拱、人物与半人马的视线关系，`caryHearth348.jpg` | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)，在扇形拱面上取样，校正透视与明暗。改编的顶拱贴图沿用同一许可 |
| [Darafsh，2016 年 7 月 1 日](https://commons.wikimedia.org/wiki/File:Salle_des_Caryatides,_Mus%C3%A9e_du_Louvre_(658).jpg) | 从南望北的柱组、半人马与宁芙，`caryThreshold348.jpg` | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [TimeTravelRome，2021 年 5 月 28 日](https://commons.wikimedia.org/wiki/File:Louvre_Antiquities_DSC01980_(51228836291).jpg) | 西列三座与东侧两位吹笛者，`caryWest348.jpg` | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| [Tangopaso，2021 年 7 月 28 日](https://commons.wikimedia.org/wiki/File:Salle_des_Caryatides_d%C3%A9serte_%C3%A0_la_r%C3%A9ouverture_du_Louvre.jpg) | 反向核对马耳叙阿斯、宁芙和南拱门，`carySouth348.jpg` | 公有领域 |

新增 109 张单件馆图的逐图网址和权利人保留于 `src/rooms/caryatids/caryViews.json`，主图资料在 `src/rooms/caryatids/caryArt.json`。按 [馆方逐件记录](research/348-audit.csv)核查版权说明，适用内部研习范围。新增 6 个展位的 84 张馆图包含先前已有的 6 张主图。另补 MR 238 的 31 幅图，因陈列位置仍有疑问而未设置展位。

## 2.44 版 · 348 厅女像柱厅

- [卢浮宫地面层平面图](https://collections.louvre.fr/assets/svg/niveau0.svg)与[2019 年 11 月 26 日北向照片](https://collections.louvre.fr/media/room_image/_MG_6808.jpg)构成主要依据。照片 © 2019 Musée du Louvre, Dist. GrandPalaisRmn / Antoine Mongodin。原件 2200 × 1466，用于图像对照、地面标尺和拱带细部。馆方图片保留署名，仅用于内部研习。外部分发请另行核实授权。
- [Salle des Caryatides (Louvre) 2014-11-07](https://commons.wikimedia.org/wiki/File:Salle_des_Caryatides_(Louvre)_2014-11-07.jpg)，Nathanael Burton，2014 年 11 月 7 日，按 [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) 使用。原始 JPEG 完整保留于 `public/rooms/tribune348.jpg`。基于这张照片的楼座投影贴图沿用 CC BY-SA 2.0。改动包括在三维表面按坐标取样、曲面映射及避开遮挡，未在原文件中增删像素。
- [旧明信片](https://commons.wikimedia.org/wiki/File:Mus%C3%A9e_du_Louvre_-_Salle_des_Caryatides_%28sic%29%2C_Louvre%2C_Paris_%28g0464%29.jpg)、[壁炉近照](https://commons.wikimedia.org/wiki/File:Chemin%C3%A9e_de_la_salle_des_Caryatides.jpg)及[莱斯科翼建筑史](https://en.wikipedia.org/wiki/Lescot_Wing#The_Lower_Great_Hall)仅用于比对拱带、柱序与乐师楼座所在方向。旧照中的雕像摆放和当前馆藏展厅归属分开处理。
- [38 条逐件清单](reports/Louvre-348.csv)列馆藏号、两版位置、导读、图源及署名。[复核表](research/348-audit.csv)列实测尺寸与条目修订日期。[相对距离校验](research/calibrate348.py)使用馆方的六件高度和北向照片上的像素点。详见[厅内依据和误差](research/README.md)。
- 六个主要识别点为 [MR 152](https://collections.louvre.fr/en/ark:/53355/cl010278930)、[MR 154](https://collections.louvre.fr/en/ark:/53355/cl010278726)、[MR 985](https://collections.louvre.fr/en/ark:/53355/cl010279157)、[MR 346](https://collections.louvre.fr/en/ark:/53355/cl010279218)、[MR 187](https://collections.louvre.fr/en/ark:/53355/cl010278936)、[MR 188](https://collections.louvre.fr/en/ark:/53355/cl010278937)。另有 [MR 1094](https://collections.louvre.fr/en/ark:/53355/cl010305728) 与 [MR 1095](https://collections.louvre.fr/en/ark:/53355/cl010305729)，两者均为可单独检索的斑岩圆座。

## 2.43 版 · 717 厅北墙和东墙

[罗萨厅](https://collections.louvre.fr/media/room_image/salle717_AE260001.jpg)和[皮亚泽塔厅](https://collections.louvre.fr/media/room_image/salle718_AE260012.jpg)两张馆方照片均拍摄于 2026 年 1 月 6 日，© 2026 Musée du Louvre, Dist. GrandPalaisRmn / Audrey Viger。北墙以第一张的窗边和画框为依据，东墙 INV 577 和 RF 1948 41 由第二张左侧北楼梯口可见。以下 44 张馆图包含旧档中的 39 张，以及从逐件记录补入的 5 张。馆方原图链接和署名见 `src/rooms/italian/italianArt.json`、`src/rooms/italian/italianViews.json`。各幅外框宽、高取自单件条目的含附件尺寸。

| 作品编号 | 馆藏号 | 作品 | 含框宽 × 高（米） | 馆图数 | 挂位与图录 |
| --- | --- | --- | --- | ---: | --- |
| 1611 | [INV 685](https://collections.louvre.fr/en/ark:/53355/cl010066803) | 帕多瓦的圣安东尼与圣婴 | 0.92 × 1.2 | 2 | 717 北墙西窗左上 |
| 1612 | [RF 1983 30](https://collections.louvre.fr/en/ark:/53355/cl010065476) | 罗得和他的女儿们 | 1.045 × 1.305 | 2 | 717 北墙西窗左下，椭圆画口 |
| 1613 | [RF 1981 36](https://collections.louvre.fr/en/ark:/53355/cl010065465) | 受辱的基督 | 2.04 × 2.57 | 3 | 717 北墙中央上排 |
| 1614 | [MI 892](https://collections.louvre.fr/en/ark:/53355/cl010059573) | 圣母与熟睡的圣婴 | 1.16 × 1.295 | 3 | 717 北墙东窗右上 |
| 1615 | [RF 1997 36](https://collections.louvre.fr/en/ark:/53355/cl010066904) | 圣母子 | 1.19 × 1.537 | 3 | 717 北墙东窗右下 |
| 1616 | [INV 700](https://collections.louvre.fr/en/ark:/53355/cl010066755) | 参孙和大利拉 | 2.854 × 1.873 | 3 | 717 图录 |
| 1617 | [INV 395](https://collections.louvre.fr/en/ark:/53355/cl010062323) | 施洗者圣约翰在旷野布道 | 1.44 × 1.86 | 3 | 717 图录 |
| 1618 | [INV 577](https://collections.louvre.fr/en/ark:/53355/cl010061310) | 鹌鹑的奇迹 | 2.145 × 1.35 | 2 | 717 东墙，北梯对面上排 |
| 1619 | [RF 1987 13](https://collections.louvre.fr/en/ark:/53355/cl010061323) | 天使报喜 | 1.91 × 2.63 | 5 | 717 图录 |
| 1620 | [INV 105](https://collections.louvre.fr/en/ark:/53355/cl010066482) | 雅各与拉班立约 | 2.15 × 2.32 | 3 | 717 图录 |
| 1621 | [INV 939](https://collections.louvre.fr/en/ark:/53355/cl010059349) | 牧羊人来拜 | 2.13 × 2.73 | 4 | 718 图录 |
| 1622 | [RF 125](https://collections.louvre.fr/en/ark:/53355/cl010064780) | 隐修士圣保罗 | 1.8 × 2.23 | 5 | 718 图录 |
| 1623 | [RF 1948 41](https://collections.louvre.fr/en/ark:/53355/cl010064812) | 东方战士，又称《巴巴里海盗》 | 1.452 × 1.95 | 3 | 717 东墙，北梯对面下排 |
| 1624 | [MI 863](https://collections.louvre.fr/en/ark:/53355/cl010059586) | 摩西击石出水 | 2.9 × 2.285 | 3 | 717 图录 |

RF 1983 30 保留馆方矩形主图文件和完整金框角饰，以椭圆画口表现内侧凹入。七条仅录入图录的记录缺少可靠的画框对应关系。INV 939 与 RF 125 的记录使用 718 厅的穆里略厅名，两条均按厅号收录。详见[照片比对记录](research/717-candidates.csv)、[复核步骤与坐标](research/README.md)及[馆方 1 层平面图](https://collections.louvre.fr/assets/svg/niveau1.svg)。

### 叙利馆 348 厅资料复核

[38 条历史档案及复查](research/348-audit.csv)附馆方原始链接、图片署名和修订日期。[拍摄资料和标尺复核](research/README.md)记录 2019 年照片中四件作品的观测位置，以及与 2013 年达鲁长廊照片的差异。此项不计入本版新增三维展位。

### 346 厅 · 近景浮雕与相邻展厅

[现场位置和量尺](research/README.md)、[19 条档案比对](research/346-audit.csv)和[四件浮雕的原图证据](research/346-reliefs.csv)属于复原资料。参考 [AD100472](https://collections.louvre.fr/media/room_image/AD100472.jpg) 和 [AD100470](https://collections.louvre.fr/media/room_image/AD100470.jpg)，© 2010 Musée du Louvre, Dist. GrandPalaisRmn / Angèle Dequier。LP 2647 的[单件正面图](https://collections.louvre.fr/media/cache/large/0000000021/0000279041/0000621433_OG.JPG)署名 © 2006 Musée du Louvre, Dist. GrandPalaisRmn / Daniel Lebée/Carine Deambrosis。其他单件署名和来源见观测表。仅用于内部研究。

## 2.46 版 · 叙利馆地面层 346 厅至 339 厅

[卢浮宫地面层导览](https://collections.louvre.fr/en/plan?niveau=0)与[馆方平面图](https://collections.louvre.fr/assets/svg/niveau0.svg)用于确定房间轮廓、相邻关系和门洞。346 厅为 0_7，343 至 339 厅对应 0_6 至 0_2。按项目比例每图纸单位约 0.65 米，344 和 345 的南侧通路以图区为准。建筑截面、表面、室内光源与展柜位置为照片推算。导览图没有标高，不能用作测绘图。

| 展厅 | 原始摄影 | 用于重建的细部 |
| --- | --- | --- |
| 346 | [AD100472](https://collections.louvre.fr/media/room_image/AD100472.jpg) | 红褐墙面、灰色墙裙、檐口雕花、浅色筒拱、菱格铺石、玻璃展柜 |
| 343 | [AD100470](https://collections.louvre.fr/media/room_image/AD100470.jpg) | 西端至东侧开口的轴线、三重拱圈、窗光和灯轨 |
| 342 | [AD100466](https://collections.louvre.fr/media/room_image/AD100466.jpg) | 反向核验 343 厅与 346 厅的关系、阶梯状立方体拼花 |
| 341 | [MO161378](https://collections.louvre.fr/media/room_image/MO161378.jpg) | 回纹及方形嵌石 |
| 340 | [AD100459](https://collections.louvre.fr/media/room_image/AD100459.jpg) | 调酒缸所在圆心、放射纹、方形边带 |
| 339 | [AD100457](https://collections.louvre.fr/media/room_image/AD100457.jpg) | 星形拼花、中央浅色方框与深色圆章 |

AD 系列署名 © 2010 Musée du Louvre, Dist. GrandPalaisRmn / Angèle Dequier。MO161378 署名 © 2016 Musée du Louvre, Dist. GrandPalaisRmn / Antoine Mongodin。346 厅图像用于取样及实景比对，保留原图和署名。其余五厅使用既有导览照片作参考。程序模拟墙面、石板及柜面反射，没有为当前照度或反射系数提供实测值。各厅的地面纹样按照片近似绘制，拼石块数和图案边界仍待实测。

[346 厅旧档](reports/Louvre-346.csv)列出 19 个 ARK、图片、署名及中英导读。[档案复查](research/346-audit.csv)与[浮雕角点表](research/346-reliefs.csv)保留官方数据和来源。2026 年 8 月 11 日修订的 [LP 2647](https://collections.louvre.fr/ark:/53355/cl010279041) 在较早快照列于罗德兹，单独归入精选图录。核对 [346 厅展位表](research/346-sites.csv)时，四块浮雕的证据强于两座高柜的六件。模型表现的是依据 2010 年照片复原的局部陈列。MND 955 的两张馆图各 600 × 617 像素，按馆方现有尺寸展示。所有作品图的出处见 [精选作品表](reports/Louvre-art.csv)和 [补充视角](src/rooms/attic/atticViews.json)。

[343 厅复查](research/343-audit.csv)保留 41 条旧记录。两条银币档案 FG 290、FG 403 在法文和英文地址均返回 HTTP 404，图片和署名栏沿用旧档。另两件较新记录标为未展出。无有效响应的条目没有计入较新展厅清单。

### 2.47 · 343 厅陈列与 342 厅关联记录

343 厅的两张安装照为 [AD100470](https://collections.louvre.fr/media/room_image/AD100470.jpg) 和 [AD100466](https://collections.louvre.fr/media/room_image/AD100466.jpg)，© 2010 Musée du Louvre, Dist. GrandPalaisRmn / Angèle Dequier。前者由 343 厅向东看，后者从 342 厅向西看。原图来自馆方展厅图像库，均保留完整画幅。不同视角可在 [P 实景面板](src/ui/guide.js) 查看。四个局部视图与 13 个标记的坐标来自同一组资料。

[343 厅导读与图片署名](reports/Louvre-343.csv)逐项列出 2025 年 6 月快照里的 41 件。每件都有离线主图，已定位的 13 件另收录 [43 幅补充图](src/rooms/monuments/monumentViews.json)。这些补充图与主图均按馆方 URL 和作者署名逐一对照过。其余 28 件在本厅档案中可查看。[手工标点](research/343-sites.csv)与[米制定位](research/343-model.csv)分开保存。复原依据、尺寸估算办法及缺失面说明见[研究记录](research/README.md)。[伏狮 LL 415](https://collections.louvre.fr/en/ark:/53355/cl010279124) 的旧修部分按馆图保留。造型未使用实物扫描，使用多角度照片投影与轮廓截面，尤其是狮尾、交叠腿部、背部残缺处及独立底座的深度均需复核。

[342 厅复查](research/342-audit.csv)包括 27 条历史档案及 100 条历史图像记录。21 条有对应的馆方 JSON，均标为 342 厅，共 78 幅馆图。MNE 919 的英文入口返回 503，法文入口成功。cl010298053 至 cl010298057 以及银币 FG 1365 的法文和英文入口都返回 404，保留旧快照。[器物与部件的关系](research/342-links.csv)根据原始档案的 relatedWork 双向核对，不能单凭 404 判断撤展或去向。

[第 4 柜的照片测量](research/342-cabinet4.csv)引用 AD100466 及 5 件作品的馆藏页，供后续复核。342 厅的上述五件仅属候选位置，未计入 2.47 版的 1,302 件可交互作品。

### 2.48 · 342 厅第 4 柜

[AD100466](https://collections.louvre.fr/media/room_image/AD100466.jpg) 为 © 2010 Musée du Louvre, Dist. GrandPalaisRmn / Angèle Dequier。从 342 厅朝西看，画面左侧为南墙，可由背后的 343 厅伏狮及 346 厅拱廊判断方向。展柜、窗影、红褐色石材、柜顶灯带及说明牌按照片近似重建。地面采用三色阶梯状拼花。柜架和展签为模型绘制，柜内标签为中英文导览。两侧柜形依据可见立柱与基座延伸，照片边缘看不到的部分未经实测。

[五个候选展位](research/342-cabinet4.csv)与[模型坐标](research/342-model.csv)按 ARK 对应。高耳酒杯 [Cp 3660](https://collections.louvre.fr/en/ark:/53355/cl010274589) 与玻璃深杯 [MNC 2200](https://collections.louvre.fr/en/ark:/53355/cl010280996) 用内外剖面和单独的耳柄建模。下层根据 [Cp 5209](https://collections.louvre.fr/en/ark:/53355/cl010255522)、[Cp 4312](https://collections.louvre.fr/en/ark:/53355/cl010266068)、[Cp 4311](https://collections.louvre.fr/en/ark:/53355/cl010266067) 的馆图绘制截面。Cp 5209 的提梁另行建模，深度约 22.5 厘米，取自侧面比例。缺少侧照的表面按相邻轮廓估计。陶土色参考现场照片，放大阅读使用未着色的馆图。

[全厅作品表](reports/Louvre-342.csv)保留 27 件记录、100 条图片来源及署名。[关联表](research/342-links.csv)中的五个附塑条目有独立的 ARK，图像可能显示同一器物。Bj 1894 首图在两个版本中顺序不同，已按 URL 匹配。未落实位置的 16 条与未取得新版的 6 条分开列出。

相邻 341 厅的初查采用 [MO161378](https://collections.louvre.fr/media/room_image/MO161378.jpg)，© 2016 Musée du Louvre, Dist. GrandPalaisRmn / Antoine Mongodin。[98 条复核结果](research/341-audit.csv)及[13 处候选标记](research/341-sightings.csv)仅作研究记录，未计入本次建模数量。

### 2.49 · 341 厅希腊北部

[MO161378](https://collections.louvre.fr/media/room_image/MO161378.jpg) 为 © 2016 Musée du Louvre, Dist. GrandPalaisRmn / Antoine Mongodin，由西向东拍摄。该图用于核对第 1、2、5 柜，北墙的柱头、墩柱，以及南侧的石床和墓门。[AD100459](https://collections.louvre.fr/media/room_image/AD100459.jpg) 为 © 2010 Musée du Louvre, Dist. GrandPalaisRmn / Angèle Dequier。由相邻的 340 厅朝西看，可以透过拱门看见 341 厅中央展柜的另一面和南侧西端的三件墓碑。两图年代相差六年，不能由此确定这批作品同日同厅在展。墙体开口以馆方 0 层平面图 0_4 为准。

[全厅明细](reports/Louvre-341.csv)逐条列出来源和署名。[模型表](research/341-model.csv)可回查照片原始像素、位置、朝向、宽高和建模深度。展柜的玻璃、灯槽、垫台、铭牌和悬架依据现场照片绘制。门钉和圆饰另建几何体，柱头和石床结合照片轮廓与深度建模。侧背面与承托件的形状有推算成分。柜内位置估计误差约 ±0.15 米，沿墙或展柜整体位置约 ±0.65 米。

[青铜大釜](https://collections.louvre.fr/en/ark:/53355/cl010253942) Elé 281 与 [Br 4665.2](https://collections.louvre.fr/en/ark:/53355/cl010292579) 关联。后者另有足部图片，整器图与前者逐像素相同。模型仅放一件，保留两条档案供查询。门钉 [Br 5664](https://collections.louvre.fr/en/ark:/53355/cl010258501) 和 [Br 5665](https://collections.louvre.fr/en/ark:/53355/cl010258502) 按新记录分别对应各自的细节图。[CA 936](https://collections.louvre.fr/en/ark:/53355/cl010264062) 按新版增补三图。原始快照保留。

### 340 厅的后续核查

[AD100457](https://collections.louvre.fr/media/room_image/AD100457.jpg) 与 [AD100459](https://collections.louvre.fr/media/room_image/AD100459.jpg) 均为 © 2010 Musée du Louvre, Dist. GrandPalaisRmn / Angèle Dequier。[候选观察点](research/340-sightings.csv)由两张照片与[馆藏尺寸及主图](research/340-audit.csv)交叉核对。[LP 1739](https://collections.louvre.fr/en/ark:/53355/cl010276707) 所列直径用于复算环绕圆器的金属护栏。参数和复核方法见[测量说明](research/README.md)。

### 2.50 · 340 厅小亚细亚的希腊艺术

[AD100459](https://collections.louvre.fr/media/room_image/AD100459.jpg) 和 [AD100457](https://collections.louvre.fr/media/room_image/AD100457.jpg) 均为 © 2010 Musée du Louvre, Dist. GrandPalaisRmn / Angèle Dequier。前者用于核对圆器、两尊头像、立像、前排墓碑、地面、围栏、墙面与檐口，后者用于辨认被圆器挡住的墓碑，尤其是后排两件。南墙的石材采样取自前者。参照物是[帕加马圆器 LP 1739](https://collections.louvre.fr/en/ark:/53355/cl010276707)，直径 167 厘米，高 97.5 厘米。四幅器腹照片为 © 2010 GrandPalaisRmn (musée du Louvre) / Hervé Lewandowski。

[46 条馆藏记录](reports/Louvre-340.csv)中的 144 张照片均列出原图与署名。[照片定位](research/340-sightings.csv)与[模型表](research/340-model.csv)可按 ARK 交叉核对。十件作品的位置取自历史陈列，不能证明今天仍在相同的展位。沿墙方向约 ±0.55 米，纵深约 ±0.25 米，围栏半径约 ±0.10 米。东侧头像因照片裁切而存疑。纹带衔接、浮雕厚度、展架与灯光为近似复原。

### 2.51 · 339 厅托勒密王朝

[AD100457](https://collections.louvre.fr/media/room_image/AD100457.jpg) © 2010 Musée du Louvre, Dist. GrandPalaisRmn / Angèle Dequier。用于辨认展位、柜框、红色石材、地面拼花和檐口。参照物为[牛头骨花环祭坛 LL 93](https://collections.louvre.fr/en/ark:/53355/cl010276244)，实物高 68.5 厘米，直径 60 厘米。器身展开选用 0000827843 至 0000827846，© 2010 GrandPalaisRmn (musée du Louvre) / Hervé Lewandowski。铭文细节单独收在图录中。

[72 条档案](reports/Louvre-339.csv)的[263 幅图像](research/339-images.csv)逐图记录馆方链接、署名、像素、校验值及新旧顺序。[照片定位](research/339-sightings.csv)和[模型坐标](research/339-model.csv)按 ARK 对应。2010 年照片可说明当年的陈列，最新的房间字段只能确认所在展厅。MNC 2196 在照片中较小，具体格位尚待复核。

344 厅下一批的[档案复核表](research/344-audit.csv)保留新旧位置。馆方[实景 MO161384](https://collections.louvre.fr/media/room_image/MO161384.jpg) © 2016 Musée du Louvre, Dist. GrandPalaisRmn / Antoine Mongodin。

[344 厅 48 条双语文本](research/344-readings.csv)依据馆方藏品档案中的题名、描述和实体尺寸撰写。[438 幅馆方照片](research/344-plates.csv)按档案逐图列出作者、原图、图序、像素与校验值。[六个位置](research/344-sightings.csv)取自 2016 年馆方实景，目前只完成相机坐标系内的测量。

### 2.52 · 344 厅古典与希腊化艺术

[MO161384](https://collections.louvre.fr/media/room_image/MO161384.jpg) © 2016 Musée du Louvre, Dist. GrandPalaisRmn / Antoine Mongodin。图中可见主展台、北侧独立台、拱脚、红色角砾岩纹理、地面浅色菱形拼花和两列灯具。根据[戴项链的密涅瓦 MR 285](https://collections.louvre.fr/en/ark:/53355/cl010279208)等实物的高度与照片透视估计台面尺寸。

[48 条记录](reports/Louvre-344.csv)对应的[438 张照片](research/344-plates.csv)按馆方次序列出网址、署名、照片像素与 SHA-256。对照[位置复核表](research/344-audit.csv)和[视点测量](research/344-sightings.csv)区分同厅、外借和未展出。MR 282 的手臂姿态与厅景有差异，详见[复核记录](research/README.md)。[模型取点](research/344-model.csv)用于复查展品相对位置。

345 厅测量依据为 [AD100424](https://collections.louvre.fr/media/room_image/AD100424.jpg) © 2010 Musée du Louvre, Dist. GrandPalaisRmn / Angèle Dequier。[LL 299](https://collections.louvre.fr/en/ark:/53355/cl010277627)、[MNC 926](https://collections.louvre.fr/en/ark:/53355/cl010278264) 和 [MR 235](https://collections.louvre.fr/en/ark:/53355/cl010279152) 的高度用来估计端墙和台座关系。见[复核记录](research/README.md)及[图源和署名](research/345-plates.csv)。

### 2.53 · 345 厅米洛的维纳斯

[2010 年厅景 AD100424](https://collections.louvre.fr/media/room_image/AD100424.jpg) © 2010 Musée du Louvre, Dist. GrandPalaisRmn / Angèle Dequier。提取裸露的墙石、踢脚和基座纹理。参照拼花边线、两排檐口、栏杆端点和壁龛内像高进行相对测量。

[20 条馆藏](reports/Louvre-345.csv)包括 99 张[馆方图像](research/345-plates.csv)，维纳斯另保留 [Livioandronico2013 的正面照片](https://commons.wikimedia.org/wiki/File:Front_views_of_the_Venus_de_Milo.jpg)，CC BY-SA 4.0。雕像模型用到的三张维纳斯馆图为 0000827259、0000827252 和 0000623280，分属斜前、侧、背三个方向。其余出处见[展位表](research/345-model.csv)及[轮廓取样程序](research/profile345.py)。侧展台两件身份尚须其他视角核实。

### 古埃及展厅预查

[337 厅实景](https://collections.louvre.fr/media/room_image/_E1A8061.jpg) © 2021 Musée du Louvre, Dist. GrandPalaisRmn / Nicolas Guiraud。[338 厅实景](https://collections.louvre.fr/media/room_image/ER980432.jpg) © 1998 Musée du Louvre, Dist. GrandPalaisRmn / Étienne Revault。[N 158](https://collections.louvre.fr/en/ark:/53355/cl010022810) 与 [N 23](https://collections.louvre.fr/en/ark:/53355/cl010010062) 为尺度依据。原图来源及逐图署名分别见 [337 厅](research/337-plates.csv)和 [338 厅](research/338-plates.csv)。

辅助照片仅用于辨别展位与测量。[Rama 的 2018 年全景](https://commons.wikimedia.org/wiki/File:Room_338-IMG_8378.JPG)及[相邻视角](https://commons.wikimedia.org/wiki/File:Room_338-IMG_8379.JPG)，CC BY-SA 3.0 FR。[Onceinawhile 的 2022 年全景](https://commons.wikimedia.org/wiki/File:Visitors_in_the_Louvre_(2022_282).jpg)，CC BY-SA 4.0。Gary Todd 2016 年拍摄的两张石刻细节为 CC0。详见[逐图清单](research/338-evidence.csv)。

### 2.54 · 337 与 338 厅

[专题厅 _E1A8061](https://collections.louvre.fr/media/room_image/_E1A8061.jpg) © 2021 Musée du Louvre, Dist. GrandPalaisRmn / Nicolas Guiraud。[地下厅 ER980432](https://collections.louvre.fr/media/room_image/ER980432.jpg) © 1998 Musée du Louvre, Dist. GrandPalaisRmn / Étienne Revault。立面开口、楼梯、壁面标字、浮雕与栏杆依据两张厅景及[五张补充照片](research/338-evidence.csv)进行相对定位。

[337 厅 23 张图](research/337-plates.csv)和[338 厅 20 张图](research/338-plates.csv)逐项列出原图链接、署名、图序和校验值。N 23 另保留 [Musée du Louvre 发布的 CC0 照片](https://commons.wikimedia.org/wiki/File:Grand_sphinx_de_Tanis_-_Mus%C3%A9e_du_Louvre_Antiquit%C3%A9s_%C3%A9gyptiennes_N_23_%3B_A_23_%3B_Salt_3837.jpg)。展品外形采用分段建模与多角度馆图投影。照片许可各异，内部研究版的汇集不授予对外发布权。

### 336 厅预查

[尼罗河厅全景](https://collections.louvre.fr/media/room_image/_E1A8065.jpg) © 2021 Musée du Louvre, Dist. GrandPalaisRmn / Nicolas Guiraud。另以 Tangopaso 2019 年拍摄的展柜图及其他局部图交叉校验。摄影者、拍摄时间、许可、原始链接与 SHA-256 分列于[图片证据表](research/336-evidence.csv)。馆藏系统两版图像地址及署名详见[图像索引](research/336-image-index.csv)。

### 2.55 · 336 厅，尼罗河

[2021 年厅景 _E1A8065](https://collections.louvre.fr/media/room_image/_E1A8065.jpg) © 2021 Musée du Louvre, Dist. GrandPalaisRmn / Nicolas Guiraud。厅景和局部贴图沿用馆方摄影署名。[2019 年长柜侧视](https://commons.wikimedia.org/wiki/File:Vitrine_de_modèles_de_bateaux_égyptiens_(Louvre).jpg) 由 Tangopaso 拍摄，标为公有领域。两张照片的取景点、参考物和补充资料详见[观察表](research/336-observations.csv)及[来源清单](research/336-evidence.csv)。

[442 幅馆藏照片](research/336-plates.csv)保留图片原始链接、署名和 SHA-256 值，覆盖 138 个 ARK。独立模型与柜内图录分别收录 [13 份](research/336-readings.csv)和 [125 份](research/336-archive.csv)中文、英文导读。仅供个人或团队内部研究体验，馆方摄影与公有领域照片应按各自条款使用。

**相邻展厅预查**　[333 厅 Salle-333-01](https://collections.louvre.fr/media/room_image/Salle-333-01.jpg) © 2023 Musée du Louvre, Dist. GrandPalaisRmn / Raphaël Chipault。[335 厅 CD201329](https://collections.louvre.fr/media/room_image/CD201329.jpg) © 2020 Musée du Louvre, Dist. GrandPalaisRmn / Christian Décamps。档案与图片出处收录于 [333 厅](research/333-audit.csv)和 [335 厅](research/335-audit.csv)的复核表。

### 2.56 · 333 厅，田间劳作

[馆方厅景](https://collections.louvre.fr/media/room_image/Salle-333-01.jpg) © 2023 Musée du Louvre, Dist. GrandPalaisRmn / Raphaël Chipault。[E 10958 A 祭室](https://collections.louvre.fr/en/ark:/53355/cl010077681) © 2021 Musée du Louvre, Dist. GrandPalaisRmn / Raphaël Chipault 等。各张照片以馆藏记录中的逐图署名为准。[159 幅照片](research/333-plates.csv)与[中英文导读](research/333-readings.csv)通过 ARK 关联。展柜、坐像、纸莎草与祭室的局部贴图沿用相应的摄影来源与使用限制。保留个人或团队内部研究使用范围。对外发布前需另行核对许可。

### 2.57 · 335 厅，文字与书吏

[馆方厅景 CD201329](https://collections.louvre.fr/media/room_image/CD201329.jpg) © 2020 Musée du Louvre, Dist. GrandPalaisRmn / Christian Décamps。依据地图中编号 291608 的边界、此照及馆藏尺寸交叉推算。参考[盘腿书记员 N 43](https://collections.louvre.fr/en/ark:/53355/cl010009497)、[书记员残像 E 33416](https://collections.louvre.fr/en/ark:/53355/cl010421144)、[彩绘圆筒盒 N 1319](https://collections.louvre.fr/en/ark:/53355/cl010006869)与[法令石碑 N 273](https://collections.louvre.fr/en/ark:/53355/cl010027713)。[照片与署名](research/335-plates.csv)、[展位观察](research/335-observations.csv)、[双语导读](research/335-readings.csv)、[模型坐标](research/335-model.csv)及[空间复核资料](research/README.md)按 ARK 关联。历史题名与 2025 年位置保留不变。

### 334 厅材料与工艺的照片预查

[馆方照片 CD201334](https://collections.louvre.fr/media/room_image/CD201334.jpg) © 2020 Musée du Louvre, Dist. GrandPalaisRmn / Christian Décamps。[8 号柜正照](https://commons.wikimedia.org/wiki/File:Room_334_of_the_Louvre_display_case_8-P7160555-56-57.JPG) © 2020 Rama，[CC BY-SA 3.0 FR](https://creativecommons.org/licenses/by-sa/3.0/fr/)。10 号柜[左半](https://commons.wikimedia.org/wiki/File:Room_334_of_the_Louvre_display_case_10-Paris_768.jpg)与[右半](https://commons.wikimedia.org/wiki/File:Room_334_of_the_Louvre_display_case_10-Paris_767.jpg) © 2006 Vania teofilo，[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)。参照图的原始链接和署名见[照片记录](research/334-evidence.csv)。[75 份馆藏档案](research/334-audit.csv)与[观测点](research/334-observations.csv)用于核对日期、器形和展位。

### 2.58 · 334 厅，材料与工艺

[卢浮宫 0 层平面图](https://collections.louvre.fr/assets/svg/niveau0.svg)中的 291607 号区域对应 334 厅。[柜前照片 CD201334](https://collections.louvre.fr/media/room_image/CD201334.jpg)和[从相邻展厅拍摄的 CD201329](https://collections.louvre.fr/media/room_image/CD201329.jpg)均由 Christian Décamps 摄，© 2020 Musée du Louvre, Dist. GrandPalaisRmn。陶器、石雕及其他作品的[167 张馆图](research/334-plates.csv)逐张注明作者与权利信息。[位置复核](research/334-audit.csv)、[照片读数](research/334-observations.csv)和[坐标表](research/334-model.csv)按 ARK 关联。

[8 号柜正面拼接照](https://commons.wikimedia.org/wiki/File:Room_334_of_the_Louvre_display_case_8-P7160555-56-57.JPG)由 Rama 于 2020 年 7 月 16 日摄，取自 Wikimedia Commons，按 [CC BY-SA 3.0 FR](https://creativecommons.org/licenses/by-sa/3.0/fr/) 使用。展厅参照图等比缩小至宽 2990 像素，另显示局部放大图。9 号柜的[左段](https://commons.wikimedia.org/wiki/File:Room_334_of_the_Louvre_display_case_09-Paris_771.jpg)、[中段](https://commons.wikimedia.org/wiki/File:Room_334_of_the_Louvre_display_case_09-Paris_770.jpg)、[右段](https://commons.wikimedia.org/wiki/File:Room_334_of_the_Louvre_display_case_09-Paris_769.jpg)和 10 号柜的两幅早期比照均由 Vania teofilo 于 2006 年 11 月 23 日摄，取自 Wikimedia Commons，按 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) 使用。9 号柜照片等比缩小至高 1400 像素，柜内取局部校正透视。上述照片的缩图及改编部分沿用各自的许可。出处和原片校验值见[参照照片索引](research/334-evidence.csv)。

### 2.59 · 334 厅，9 号木工柜

通过[57 条官方记录与复核用链接](research/334-9-audit.csv)可追溯馆藏号、馆方修订日、尺寸及材质。[馆藏图像台账](research/334-9-plates.csv)逐图列出 148 张照片的来源、署名、两版次序、尺寸与 SHA-256。旧版独有的 5 张置于相应档案的较新版照片之后。作品介绍为本项目按馆藏记录与图像撰写的[中英导读](research/334-9-readings.csv)。

本版取用 Vania teofilo 于 2006 年 11 月 23 日拍摄的 [771](https://commons.wikimedia.org/wiki/File:Room_334_of_the_Louvre_display_case_09-Paris_771.jpg)、[770](https://commons.wikimedia.org/wiki/File:Room_334_of_the_Louvre_display_case_09-Paris_770.jpg) 与 [769](https://commons.wikimedia.org/wiki/File:Room_334_of_the_Louvre_display_case_09-Paris_769.jpg) 三幅 2112 × 2816 原图。照片来自 Wikimedia Commons，按 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) 使用。场景将照片投影到柜内，实景页另作局部放大并叠加交互标记，照片改编沿用原许可。图中位置只代表拍摄时的陈列。

### 334 厅其他展柜的摄影与档案

研究附录另核对了 2、3、4、6、7 号柜的 131 条档案。参见[四柜资料](research/334-2346-audit.csv)、[7 号柜资料](research/334-7-audit.csv)及[现场照索引](research/334-evidence.csv)。2006 年 11 月 23 日的照片由 Vania teofilo 拍摄，许可为 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)。2020 年 7 月 16 日的 7 号柜照片由 Rama 拍摄，许可为 [CC BY-SA 3.0 FR](https://creativecommons.org/licenses/by-sa/3.0/fr/)。三张 2020 年参照图先按相机方向转正再读取坐标。附录只分发来源、校验值、观测读数与文字，未将这些柜内读数作为展厅空间坐标。


[通道测算](research/craftAisle.py)另对照 Rama 于 2020 年 7 月 16 日拍摄的 8 号柜三张原片 [P7160555](https://commons.wikimedia.org/wiki/File:Room_334_of_the_Louvre_display_case_8-P7160555.JPG)、[P7160556](https://commons.wikimedia.org/wiki/File:Room_334_of_the_Louvre_display_case_8-P7160556.JPG)、[P7160557](https://commons.wikimedia.org/wiki/File:Room_334_of_the_Louvre_display_case_8-P7160557.JPG)，许可为 [CC BY-SA 3.0 FR](https://creativecommons.org/licenses/by-sa/3.0/fr/)。焦距来自原片 EXIF，传感器尺寸按 Olympus OM-D E-M10 Mark II 的四分之三系统规格估算。

### 2.60 · 334 厅，7 号石雕与石器柜

[馆方记录表](research/334-7-audit.csv)列出 74 个 ARK、原题、尺寸、材质与馆方链接。[图像账册](research/334-7-plates.csv)逐张列出 190 幅原图的图序、署名、像素数和哈希值。[中英介绍](research/334-7-readings.csv)按馆藏档案及照片重新撰写。

实景图由 Rama 于 2020 年 7 月 16 日拍摄，分别为 [P7160554](https://commons.wikimedia.org/wiki/File:Room_334_of_the_Louvre_display_case_7-P7160554.JPG)、[P7160553](https://commons.wikimedia.org/wiki/File:Room_334_of_the_Louvre_display_case_7-P7160553.JPG) 和 [P7160552](https://commons.wikimedia.org/wiki/File:Room_334_of_the_Louvre_display_case_7-P7160552.JPG)，来自 Wikimedia Commons。三幅照片按相机方向转正、缩放，实景页放大局部并叠加选取点。右幅同时用于柱身局部贴图。照片改编沿用 [CC BY-SA 3.0 FR](https://creativecommons.org/licenses/by-sa/3.0/fr/) 许可。反向交叉核查采用[实景来源清单](research/334-evidence.csv)中的 P7160555 至 557。

### 334 厅 11 号柜的陈列研究

[259 条馆方档案及尺寸](research/334-11-audit.csv)和[566 条图像出处与署名](research/334-11-image-index.csv)均来自卢浮宫藏品数据库。研究表使用馆方尺寸、材质、图像和铭文信息。[双语短文](research/334-11-readings.csv)据此撰写。2.60 版已经接入全部 259 条双语导读与 4 幅新增照片的链接。本批照片按需从馆方载入。位置推算留在研究记录中。

[2、3、4、6 号柜的 57 条导读](research/334-2346-readings.csv)也已接入本厅档案。[图像索引](research/334-2346-image-index.csv)记录 44 幅补充照片、215 幅沿用图以及 7 幅仅见于旧版数据的图。详情页保留 2025 年快照中的顺序，并在后面补入新图。图像链接和署名来自各条卢浮宫藏品档案。

[实景出处表](research/334-11-evidence.csv)保留 Wikimedia Commons 原图页、拍摄者、日期、许可和原图摘要。Vania teofilo 的 [19106481](https://commons.wikimedia.org/?curid=19106481) 和 [19106479](https://commons.wikimedia.org/?curid=19106479) 拍于 2006 年 11 月 23 日，采用 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)。Rama 的 [389296](https://commons.wikimedia.org/?curid=389296) 采用 [CC BY-SA 3.0 FR](https://creativecommons.org/licenses/by-sa/3.0/fr/)。Zakarie Faibis 的 [68405131](https://commons.wikimedia.org/?curid=68405131) 拍于 2018 年 4 月 18 日，采用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。[取点规则和估算范围](research/README.md)与展品导读分开记录。

### 334 厅 12 号柜的陈列研究

[馆藏资料](research/334-12-audit.csv)、[图源及署名](research/334-12-image-index.csv)来自卢浮宫藏品数据库。本批先核对 88 条，档案、图片摘要、双语介绍和照片取点随源码保存。

Vania teofilo 于 2006 年 11 月 23 日拍摄的 [19106476](https://commons.wikimedia.org/?curid=19106476)、[19106477](https://commons.wikimedia.org/?curid=19106477) 和 [19106478](https://commons.wikimedia.org/?curid=19106478) 来自 Wikimedia Commons，采用 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)。原始链接及摘要见[照片来源](research/334-12-evidence.csv)。

### 2.61 · 334 厅六组展柜实景导览

另有四张来自 Wikimedia Commons 的照片均由 Vania teofilo 于 2006 年 11 月 23 日拍摄，许可为 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)。分别是 [2 号柜](https://commons.wikimedia.org/?curid=19106537)、[3 号柜](https://commons.wikimedia.org/?curid=19106495)、[4 号柜](https://commons.wikimedia.org/?curid=19106490)、[6 号柜](https://commons.wikimedia.org/?curid=19106506)。见[照片来源](research/334-evidence.csv)和[取点表](research/334-2346-observations.csv)。40 个原始观察点有 34 个同时符合馆方位置与图像对应要求。

导览共使用 11 幅实景原件，文件内容与出处表中的 SHA-256 摘要逐一相符。标记和选框在浏览器中另绘。摄影人、日期、原图页和许可链接随照片切换。[11 号柜](research/334-11-observations.csv)与[12 号柜](research/334-12-observations.csv)分别采用 100 和 31 个可独立对应的取点。点位只对应各自照片。不同年份的照片不作空间拼接。

12 号柜 [88 篇中英导读](research/334-12-readings.csv)使用[档案核查表](research/334-12-audit.csv)所列卢浮宫记录。39 个新增链接均附原始署名，排在 2025 年 6 月快照的原有图序后。馆图仍由读者选择是否联网载入。

[蓝玻璃双耳高足瓶 E 14706](https://collections.louvre.fr/en/ark:/53355/cl010013199)的器形、制作方式与尺寸见[馆方资料核对表](research/334-room-audit.csv)。首图由 Adrien Didierjean 摄影，© 2024 GrandPalaisRmn (musée du Louvre)。[四张馆图的出处与署名](research/334-room-image-index.csv)单列。展厅资料未给出具体展柜。

### 325 与 328 厅资料

[6 条档案](research/325-328-audit.csv)与[120 个图像链接及署名](research/325-328-image-index.csv)来自卢浮宫藏品数据库。展厅原片 [CD201351](https://collections.louvre.fr/media/room_image/CD201351.jpg) 与 [CD201347](https://collections.louvre.fr/media/room_image/CD201347.jpg) 均为 © 2020 Musée du Louvre, Dist. GrandPalaisRmn / Christian Décamps。参考图核验值见[图片记录](research/325-328-references.csv)。


### 2.62 · 325 厅祭祀礼拜堂，328 厅神庙南庭

以[馆方分层图](https://collections.louvre.fr/en/plan)、[325 厅实景 CD201351](https://collections.louvre.fr/media/room_image/CD201351.jpg)和[328 厅实景 CD201347](https://collections.louvre.fr/media/room_image/CD201347.jpg)为主要空间依据。两幅实景均为 © 2020 Musée du Louvre, Dist. GrandPalaisRmn / Christian Décamps。神庙南庭的说明牌取自该原片右侧，未另造法文文字。展台朝向参考[327 厅实景](public/rooms/296327.jpg)中可辨认的深色门及立像头部。保留门洞，不据旧照恢复已调厅的大型狮身人面像。

[逐件复核](research/325-328-audit.csv)与[图像链接](research/325-328-image-index.csv)可对应到[十二张离线作品图及署名](research/325-328-plates.csv)。325 厅包括 [E 13482](https://collections.louvre.fr/ark:/53355/cl010028871)、[N 384](https://collections.louvre.fr/ark:/53355/cl010011609)、[E 13481 BIS](https://collections.louvre.fr/ark:/53355/cl010035431)，以及可在 1 号柜查阅的 [N 202](https://collections.louvre.fr/ark:/53355/cl010010840) 与 [E 27462](https://collections.louvre.fr/ark:/53355/cl010033793)。328 厅为 [AF 13586](https://collections.louvre.fr/ark:/53355/cl010364403)。[复原推算](research/README.md)记录可核实的范围和待核事项。馆方照片按原有署名在个人或内部研究环境中使用，公开传播需单独核对权利。

### 2.63 · 327 厅神庙北庭

- [卢浮宫地面层图](https://collections.louvre.fr/assets/svg/niveau0.svg)中的 296327 与[馆方 2020 年厅照 CD201348](https://collections.louvre.fr/media/room_image/CD201348.jpg)提供门洞、壁龛、墙柱和地面参照。石材着色器直接读取该图的石柱表面和四块地面嵌花。照片署名 © 2020 Musée du Louvre, Dist. GrandPalaisRmn / Christian Décamps。
- [E 26097](https://collections.louvre.fr/ark:/53355/cl010004189)、[N 383](https://collections.louvre.fr/ark:/53355/cl010008070)、[N 420](https://collections.louvre.fr/ark:/53355/cl010010052)、[N 432 C](https://collections.louvre.fr/ark:/53355/cl010010170)各自的实物尺寸、照片和署名见[逐件登记表](reports/Louvre-327.csv)和[馆图清单](research/327-plates.csv)。[重建记录](research/README.md)详述每件作品可以核查的方向、未能验证的坐标及楼梯的通行处理。
- 2026 年 12 月 15 日核查 165 条历史记录。柜外四件仍列在本厅。1 号柜使用原有 161 个馆藏号，其中 159 个仍指向同柜，2 个较新位置为未展出。按馆方两期档案的网址合并图像，保留历史链接和较新署名，不把不同版本的记录叠加为新增实物。场景不会自动请求外部图片。

### 2.64 · 叙利馆一层南楼梯平台

- 参照卢浮宫[一层图区 165624](https://collections.louvre.fr/assets/svg/niveau1.svg)、[2020 年厅照 MO200029](https://collections.louvre.fr/media/room_image/MO200029.jpg)、2024 年 N 21 第 2、4、5、6 幅及 2025 年《南楼梯的波动》第 1、5 幅。以柱脚、窗洞与栏杆比对不同视角。石材表面用 MO200029 取样，光照、铺地和柱头细部据照片近似。
- 馆藏档案 [N 21 / A 21](https://collections.louvre.fr/ark:/53355/cl010007400)、[RF 4637](https://collections.louvre.fr/ark:/53355/cl010095564)、[RFML.HL.2020.3.1](https://collections.louvre.fr/ark:/53355/cl010472801)分别记录实物尺寸、材质及陈列地点。2025 年 6 月快照中的 14 幅图均在[26 幅图源清单](research/landing-plates.csv)内。图像及作品各自的权利与署名按原记录保留。仅供个人和团队内部核对，公开传播前需单独核查授权。
- 另核对 327 厅北壁龛旧照，见[11 件相关藏品的 41 条图片记录](research/327-niche.csv)。2025 年 6 月馆藏快照及较新记录中，N 391 A 至 F 均列于卢浮宫朗斯分馆，未作为巴黎的同厅展位计数。


### 2.65 · 641 厅拉美西斯时代

- [卢浮宫一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)图区 291826 和[卢浮宫摄影 _MG_6553](https://collections.louvre.fr/media/room_image/_MG_6553.jpg)，© 2019 Musée du Louvre, Dist. GrandPalaisRmn / Antoine Mongodin。柱面斑纹取自拱门周围，铺地、玻璃、背衬和金饰由场景程序生成。
- [2022 年全厅照](https://commons.wikimedia.org/wiki/File:Room_641_of_the_Louvre_(242).jpg)，© Onceinawhile，[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。实景相册保留原图。弧顶局部图案按照片中的相应区域取样，作裁切、映射和亮度调整。该改编纹理按同一许可提供。
- [2019 年蓝釉瓶合照](https://commons.wikimedia.org/wiki/File:Vases_au_nom_de_Ramses_II_(Louvre,_E_11094).jpg)，Tangopaso，公有领域。另参照 [2012 年胸像正面](https://commons.wikimedia.org/?curid=30171083)，© Carole Raddato，[CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)，用于比对角度。
- [馆方新旧档案比对](research/641-audit.csv)、[跨期图源与署名](research/641-images.csv)、[本地原图与 SHA-256](research/641-plates.csv)分别记录 53 件本厅藏品和旧照中的 N 124。卢浮宫藏品及馆方照片权利仍按各自署名保留。团队内部使用，公开发布前请逐一核查许可。


### 2.66 · 642 厅与相邻展厅的史料

- [馆方实景 _MG_6562](https://collections.louvre.fr/media/room_image/_MG_6562.jpg) © 2019 Musée du Louvre, Dist. GrandPalaisRmn / Antoine Mongodin。用作实景图、中央展柜定标及南墙三人圆章的局部取样。馆图及作品照片按馆方署名保留，限个人和团队内部学习。各作品的图像权利应分别核实。
- [东门、藻井及木雕展柜](https://commons.wikimedia.org/?curid=78663774)，Tangopaso，2019 年 3 月 13 日，公有领域。[8 号柜正面](https://commons.wikimedia.org/?curid=81237104)和[3 号柜护身符与展签](https://commons.wikimedia.org/?curid=86871329)，Rama，2019 年 7 月 11 日，[CC BY-SA 3.0 FR](https://creativecommons.org/licenses/by-sa/3.0/fr/)。相册收录等比例缩小版，照片上的可点选标记在程序中单独绘制。原图与署名见链接。
- [韦尔内 INV 8364](https://collections.louvre.fr/ark:/53355/cl010061991) 的中央画与四个斜面，[阿贝尔·德·皮若尔 INV 2197](https://collections.louvre.fr/ark:/53355/cl010062496) 的肖像与档案所列观赏顺序。[作品原图、署名与校验值](research/642-plates.csv)及[两期图源](research/642-images.csv)可按 ARK 查对。
- [位置变更表](research/642-audit.csv)和[旧展签交叉索引](research/642-3-label.csv)供复核。643 厅的[2010 年厅照](https://collections.louvre.fr/media/room_image/AD100376.jpg) © 2010 Musée du Louvre, Dist. GrandPalaisRmn / Angèle Dequier，用于下一片展区的位置研究。643 厅 [241 条档案](research/643-audit.csv)与[跨期照片索引](research/643-images.csv)未计入 642 厅的新增展品。


### 2.67 · 643 厅的室内装饰与展柜

- [厅照 AD100376](https://collections.louvre.fr/media/room_image/AD100376.jpg) © 2010 Musée du Louvre, Dist. GrandPalaisRmn / Angèle Dequier。按照片中左侧玻璃柜、门洞和墙角复算室内位置。[约瑟天顶画](https://collections.louvre.fr/ark:/53355/cl010062470)与[古埃及日常生活灰调组画](https://collections.louvre.fr/ark:/53355/cl010498041)的作品资料来自卢浮宫。馆图请按各幅原署名使用，本导览供个人及团队内部学习。
- [东向全景](https://commons.wikimedia.org/?curid=78663732)由 Tangopaso 于 2019 年拍摄，公有领域。Gary Todd 的 2016 年[拱门](https://commons.wikimedia.org/?curid=101240613)、[斜面装饰](https://commons.wikimedia.org/?curid=101240670)和[花环与孩童](https://commons.wikimedia.org/?curid=101240660)适用 [CC0](https://creativecommons.org/publicdomain/zero/1.0/)。斜面在运行时取用照片局部。
- Rama 于 2019 年拍摄的[3、4 号柜](https://commons.wikimedia.org/?curid=81202271)、[6 号柜](https://commons.wikimedia.org/?curid=81241843)、[9 号柜](https://commons.wikimedia.org/?curid=81083805)、[10 号柜](https://commons.wikimedia.org/?curid=80888199)、[11 号柜](https://commons.wikimedia.org/?curid=81027419)与[12 号柜](https://commons.wikimedia.org/?curid=81233527)按 [CC BY-SA 3.0 FR](https://creativecommons.org/licenses/by-sa/3.0/fr/) 使用。实景相册保留照片，程序另行叠加标记。原图与授权可在各文件页查阅。
- [馆图及署名](research/643-plates.csv)、[展柜照片与位置对照](research/643-shelves.csv)、[时期差异](research/643-audit.csv)及[逐图比对](research/643-images.csv)。相邻 644 厅[厅照 CD150256](https://collections.louvre.fr/media/room_image/CD150256.jpg) © 2015 Musée du Louvre, Dist. GrandPalaisRmn / Christian Décamps。[644 厅的 100 条档案](research/644-audit.csv)及[两期图片索引](research/644-images.csv)单列，未计入本次展品。

### 2.68 · 644 厅末代法老与克娄巴特拉

- [馆方展厅照片 CD150256](https://collections.louvre.fr/media/room_image/CD150256.jpg) © 2015 Musée du Louvre, Dist. GrandPalaisRmn / Christian Décamps。[反向全景](https://commons.wikimedia.org/?curid=66237278)由 Tangopaso 于 2018 年拍摄，公有领域。两张照片用于比对长柜、北侧窄柜、西墙高柜和拱门。西门上方半圆区使用第一张照片的一部分。
- [皮科天顶画 INV 7210](https://collections.louvre.fr/ark:/53355/cl010061562)与[戈斯和万雄的八幅灰调画 INV 8472](https://collections.louvre.fr/ark:/53355/cl010065699)。[翼形日轮](https://commons.wikimedia.org/?curid=101240693)由 Gary Todd 于 2016 年拍摄，CC0。四侧斜面采用同一视图，花环与人物存在重复。檐线、柱头和窗洞为近似模型。
- [壁炉](https://commons.wikimedia.org/?curid=122448613)由 Neoclassicism Enthusiast 于 2021 年拍摄，适用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。相册保留原片，壁炉模型中按相同许可将原片局部映射到两侧镶嵌、横带和后板。地板木纹、石材与金色装饰沿用相邻展厅的材质来源。
- [218 张馆图的出处与署名](research/644-plates.csv)、[陈列观察点](research/644-shelves.csv)、[八幅灰调画顺序](research/644-grisaille.csv)和[位置变更](research/644-audit.csv)。雕像为按照片轮廓、正反面和局部截面生成的近似模型，未做现场扫描。西长柜的 E 10957 保留照片所示位置，档案中的 7 号柜与 8 号柜标注分别对应不同日期。

#### 645 厅研究资料

[馆方室内照片 AE240817](https://collections.louvre.fr/media/room_image/AE240817.jpg) © 2024 Musée du Louvre, Dist. GrandPalaisRmn / Audrey Viger。[柜位变更表](research/645-cases.csv)、[藏品档案比对](research/645-audit.csv)、[逐图来源](research/645-images.csv)、[天顶和独立柜作品](research/645-study.csv)、[首饰历史编号](research/645-octagon.csv)。照片作者及年代、平面尺度与柜脚推算详见[研究说明](research/README.md)。本版未按旧档案补摆 645 厅的展品。

#### 649 厅模型与依据

- 对应 `src/rooms/clarac/clarac.js`、`src/rooms/clarac/claracScene.js` 和 `src/rooms/clarac/claracObjects.js`。主画中心在西北角以东 3.51 米、以南 4.485 米，离地约 6.57 米。弧面下沿约 5.46 米，灰调画中心约 4.18 米。高度以主画尺寸、相邻厅檐口和门洞投影估算，天顶暂取 ±1 米，檐下组画 ±0.45 米，平面 ±0.6 米。两幅待查的灰调画另有整幅换位的可能。
- 四组人物取自馆方黑白图版，红色底、亮部象牙色与转角纹饰以 2019 和 2023 年彩照近似。画框题记参照 2023 年照片，门额字样按可见部分补全。地板、窗光、檐下阴影以及门洞深度均为近似。2019 年玻璃柜的历史影像只在相册中保留。
- 导览编号 2014 至 2016 对应三个馆藏号。四面弧顶和八幅檐下画都按组交互，可在详情中按图序查阅。用 `python research/check649.py` 交叉核对[13 张本地图版](649-plates.csv)、原图、署名、分辨率、文件摘要及中英文内容。

### 650 厅克拉拉克前厅调查

- 叙利馆一层，馆方图区 291835，模型编号 1_118。核对[一层分区图](https://collections.louvre.fr/assets/svg/niveau1.svg)和[2026 年 5 月导览图](https://api-www.louvre.fr/sites/default/files/2026-05/2026-05_Plan_Louvre_EN.pdf)。前者从西向东将 660、650、649 厅分开，后者将 650 至 645 标在同一段导览线上，并在西端标出 C 电梯。2025 年 6 月目录在 650 厅没有单独登记的作品。
- [2023 年照片](https://collections.louvre.fr/media/room_image/Salle-650-01.jpg) © Musée du Louvre, Dist. GrandPalaisRmn / Raphaël Chipault。按画面正中为西侧闭门理解，左侧为长凳和低门，右侧可见双扇门与壁灯下的小通道。2024 年 [AE240777](https://collections.louvre.fr/media/room_image/AE240777.jpg) 穿过 649 厅向西，轴线上的两门均开启。[Tangopaso 于 2025 年 2 月 19 日拍摄的斜向照片](https://commons.wikimedia.org/?curid=161319734)为公有领域，通过左侧高门可见 660 厅的深色护墙及叠挂油画，右侧小通道旁的壁灯与双扇门可与 2023 年照片互证。低门和 C 电梯的对应关系仍属推断。小通道深处无连续影像，暂不推定与其他展厅连通。
- 图上东西内墙间约 (751.5 − 742.5) × 0.65 = 5.85 米。东西门洞的接缝中点均为 (342.1 + 347.1) / 2 = 344.6。但按图区外接矩形直接生成墙体会使两道门偏离墙中线约 1.5 米。照片可见西门两侧饰板近乎等宽。以 976 × 850 等比例图估计地平线 y≈498、地墙交线 y≈641，假设相机高 1.50 至 1.80 米。可用 `python research/geometry650.py` 复核西墙宽 4.72 至 5.67 米、门洞宽 1.87 至 2.25 米、门顶高 4.00 至 4.80 米的推算。原型按门洞轴线和两侧细部取宽 5.395 米，门宽 2.10 米、高 4.54 米，顶棚约 6.29 米。平面南北界暂取 ±0.7 米，东侧饰面、灯具发光强度、长凳长度和折返空间均属近似。

### 660 厅七壁炉厅调查

- 叙利馆一层 1_117，馆方图区 291845。[馆方 AE240023](https://collections.louvre.fr/media/room_image/AE240023.jpg) © 2024 Musée du Louvre, Dist. GrandPalaisRmn / Audrey Viger，画面中可见意大利与伊特鲁里亚文物导览板。右侧柜列被挡住，不能只从这张照片推导各柜往后的全部坐标。
- [235 条档案](660-audit.csv)含 4 幅无柜号的画，另 231 条有柜号。2026 年 12 月 16 日以馆方 ARK 记录复核，229 条位置原文一致。旧 1 号柜的 cl010506802、cl010506821、cl010506822，2 号柜的 cl010265944、cl010283664，12 号柜的 cl010259449 已标为未展出。[图序、图址及署名](660-images.csv)中，旧图 638 张、复核图 657 张，有 633 个地址相同。可执行 `python research/ramesside.py --room 660` 核查。这些是图源与陈列资料，未计作本地图片或独立展位。

#### 650 与 660 厅模型范围

- 前厅正式场景使用 `src/rooms/vestibule/vestibulePlan.js` 的墙线和门洞，`src/rooms/vestibule/vestibuleScene.js` 的饰板、壁灯和长凳。650 厅在 2025 年快照中无独立展品。2023 年照片的门扇处于关闭状态，漫游按 2024 和 2025 年可见的开启状态实现。
- 七壁炉厅的尺寸可用 `python research/geometry660.py` 复算。平面主体东西约 13.26 米、南北约 18.72 米，东西门中线在北墙南 1.625 米，北通道中心距西墙约 1.82 米。换算系数每图单位 0.65 米，改用 0.62 或 0.68 时，宽与长分别相差约 0.61 和 0.86 米。该范围只检验换算灵敏度。南墙三窗和东西侧窗借助 [AE240023](https://collections.louvre.fr/media/room_image/AE240023.jpg) 与[西墙](https://commons.wikimedia.org/?curid=163148593)比对。上部檐口约 10 米，顶光约 13.3 米，估计高度误差可达 1 至 2 米。仅西坡有完整[天窗细部](https://commons.wikimedia.org/?curid=163148761)，其他坡面的连续花饰借用该图。四个转角各用独立照片，方位尚待核对。
- 以 [S 5916](https://collections.louvre.fr/ark:/53355/cl010286384) 的 61 × 58 厘米作比例尺。1380 × 698 图中胸像高约 191 像素、宽约 185 像素，3 号柜横跨 325 像素，正面估宽约 1.02 至 1.04 米。模型宽 0.979 米，差约 4 至 6 厘米。胸像与玻璃前沿不共面。2、3 号柜的前后差与导览牌的遮挡关系依入口照拟合，15 号柜以陶制檐饰和西墙照片对照，4 号柜的空间对应证据偏弱。柜中心横向先留 ±0.6 米，纵深 ±1.2 米。柜内层高、朝向、隔板和把手均据图近似。背面未见于图版之处仅补材质。七个远柜只有轮廓和照片局部，入口跳到本厅展柜目录。不得以远柜位置替代逐件坐标。
- 西墙 [INV 5270](https://collections.louvre.fr/ark:/53355/cl010061167) 画布 7 × 3.2 米，含框 7.315 × 3.46 米。西墙和北墙上层 INV 8214 的相对位置见 [MOSSOT 的西北角照片](https://commons.wikimedia.org/?curid=19011207)。东侧 INV 8219 为另一幅 7.1 米长画，北墙下层 INV 8216 与上层同宽，位置由尺寸和 650 厅门内视线推定。后两幅不在参照照上标注热点。具体挂高暂取 ±0.7 米，墙面归属仍需反向实景确认。
- `python research/check660.py` 校验 12 条选件、223 条仅可在目录中浏览的记录和 243 张图版。按馆方 ARK 和图像路径核对大图、预览图和旧图。6 条复核时标为未展出的档案都不在 12 件场景选件里。馆方图片权利人见 [660-plates.csv](660-plates.csv)。中文与英文短文以题名、图像、年代、尺寸、制作地及图案说明为据，未引用维护状态。

### 662 厅亨利二世厅调查

- 2.75 版已加入三幅天顶画与三件青铜器。叙利馆一层 1_129，馆方编号 291847，西南接 660 厅，北通 663 厅。按[楼层图](https://collections.louvre.fr/en/plan?niveau=1)外接主体估计东西宽 16.51 米、南北长 7.15 米。南门接缝中线按 662 厅一侧为西墙以东 1.755 米，按 660 厅一侧为 1.82 米，差 6.5 厘米。北门中线距西墙约 10.40 米。
- [位置复核](662-audit.csv)覆盖 264 个馆藏标识，262 条保持原位置。原 23 号柜的 [Cp 8](https://collections.louvre.fr/ark:/53355/cl010252955) 与 [Cp 3196](https://collections.louvre.fr/ark:/53355/cl010252988) 在较新的记录中位于旧金山荣勋宫。2025 年 6 月和本次复核各有 649、674 个图像记录，646 个地址相同。参见[图片网址及两次署名](662-images.csv)。运行 `python research/ramesside.py --room 662` 核对。
- 乔治·布拉克的《鸟》于 1953 年装入旧天顶。依据[馆方 OO120677](https://collections.louvre.fr/media/room_image/OO120677.jpg)，从照片左至右分别是椭圆画 [INV 20378](https://collections.louvre.fr/ark:/53355/cl010065751)、中央画 [INV 20379](https://collections.louvre.fr/ark:/53355/cl010065746) 和椭圆画 [INV 20380](https://collections.louvre.fr/ark:/53355/cl010065750)。整幅摄影 © 2012 Musée du Louvre, Dist. GrandPalaisRmn / Olivier Ouadah，作品 © ADAGP, Paris, 2024 pour Georges Braque。仅作内部研究。左右两画中心与中央画中心的投影距离约 6.32 米与 6.41 米。六种画面比例尺给出的范围分别为 6.21 至 6.45 米和 6.30 至 6.55 米。将比例外推至照片两侧花带得到约 8.12 米，大于平面换算的 7.15 米。未确定相机朝向、穹顶坡度或花带端点，暂不将图像左右直接等同于地理东西。可用 `python research/geometry662.py` 复算。
- 其余 261 条在档案中分属 17 至 25 号柜。[Darafsh 于 2016 年 7 月 1 日拍摄的照片](https://commons.wikimedia.org/?curid=51421718)为 Wikimedia Commons [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) 资料。与 MND 2302 铜座、MND 2070 水壶和 MND 2073 铜器逐件对照，照片中可见两组器物相对位置，暂不能定出其靠墙方向。MND 2080 有两个相近的候选，不按两件计。[图中候选点](662-sightings.csv)记录了来源与可信度，运行 `python -B research/sightings662.py` 复核。核对时应考虑照片与档案相隔约九年，位置可能变化。

#### 662 厅模型范围

- 以平面图每单位 0.65 米计算。改为 0.62 或 0.68 时，长边相差 0.76 米，短边相差 0.33 米。此为比例敏感度。天顶净高在 2.56 米高展柜上方按照片墙面余量试取 6.54 米，预留 ±1 米，未取得建筑剖面。模型按馆方实景中三个开口的边界分段投射天顶雕饰。三幅画的画幅采用馆藏值。为使仰视与实景一致，暂把照片左边映到图西，可能整组需转动 180°。
- 以 Darafsh 照片右侧的 MND 2302 为标尺，柜中实物高 93 厘米。缩略图 665 × 441 中其高约 76 像素，展柜顶缘因透视倾斜。17 与 19 号柜在照片中分别宽约 300 和 137 像素，模型取 3.71 和 1.70 米。相邻器物中心、隔板及底座按相对投影推算，柜内先留 ±0.25 米。MND 2073 的认定为中等把握。柜体暂放图西，玻璃中有竖向亮窗倒影，图东两个亮窗的位置与分格属于推断。墙面石块、浅色石板地面和木质展柜据照片拟色，无法由此判定石种。青铜器背面缺少可见依据的部分仅按轮廓补面。确认方位前，柜内误差不能用作绝对坐标误差。未核准的邻柜与器物只留在实景和目录。
- 用 `python research/check662.py` 复查[六件作品导读](662-readings.json)、258 条目录记录与[270 张本地图](662-plates.csv)。原 23 号柜中已调往旧金山的两条均未设置三维展位。图版核对包括 SHA-256、像素、来源路径、署名及图序。短说明由馆藏题名、用途、尺寸与时代等字段整理。

### 663 厅会议厅调查

2.76 版在 663 厅增加蓝色天顶和 3 座独立展柜，合计可选 17 条记录。馆方将此厅称作 Salle des Séances。馆藏部为希腊、伊特鲁里亚和罗马文物部。馆方 [AE240147](https://collections.louvre.fr/media/room_image/AE240147.jpg) 照片 © 2024 Musée du Louvre, Dist. GrandPalaisRmn / Audrey Viger，供内部学习。图中为新陈列的木地板、落地柜与墙柜，南端门额有 MUSEE NAPOLEON III 字样。

#### 年代与照片对应

- [2025 年 6 月快照与复核档案](663-audit.csv)共 634 条，632 条分布于 26 至 50 号柜，另两条是天顶画和杯。606 条仍记作相同位置，12 条转至罗马朱利亚别墅国家伊特鲁里亚博物馆，6 条转至旧金山荣勋宫，2 条转至巴约讷博纳埃勒博物馆，8 条标记为未展出。记录修订日不等于移展日期。两批记录分别有 1,595 及 1,604 幅图，1,587 条图像网址相同。详见[图片与署名](663-images.csv)。主编号次序有三处互换，列在 `research/ramesside.py` 中，按 ARK 和共同副号核对。运行 `python research/ramesside.py --room 663`。
- [照片点位](663-sightings.csv)是 4 张照片内的 26 个识别点，涉及 20 条不同档案。前景左侧 40 号柜可见带翼狮、残狮首和斯芬克斯，右侧 39 号柜上层有拟人形瓮和罐盖，底层为长条石棺浮雕。中央 32 号柜的双人像背向镜头。[Cp 5194.1](https://collections.louvre.fr/ark:/53355/cl010298046) 记录陶床，[Cp 5194.2](https://collections.louvre.fr/ark:/53355/cl010298047) 记录上部双人像。两条的 114 厘米都是组合总高，不能累加。两侧可见玻璃反影，不重复计算。2024 年照片上可见但复核时已调往旧金山的三个候选件为 Cp 5193.1、Cp 5193.2 和 Cp 6350。中等把握的候选需要近照补证。运行 `python -B research/sightings663.py`。
- 从另一侧对照 Shonagon 的[斜向照片](https://commons.wikimedia.org/?curid=142544067)、[正面照片](https://commons.wikimedia.org/?curid=143183091)和[较晚的正面照片](https://commons.wikimedia.org/?curid=189017607)，均为 CC0。拍摄日分别为 2023 年 12 月 19 日、26 日，以及 2026 年 4 月 10 日。可据此检查床身、头像方向和 39 号柜。Shonagon 的[残头像细部](https://commons.wikimedia.org/?curid=147820317)为 2024 年 4 月 5 日的 CC0 照片。
- 2011 年 10 月 8 日 smerikal 拍摄的[旧陈列全景](https://commons.wikimedia.org/?curid=112528407)和[另一端](https://commons.wikimedia.org/?curid=112528404)采用 [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)。当时有石材地板、高脚玻璃柜。借助蓝色天顶两端波留克列特斯和米隆的希腊文名签可区分朝向，旧照不用于定位 2024 年的展品。门窗五金可对照 Tangopaso 于 2025 年 3 月 5 日拍摄的[第一张](https://commons.wikimedia.org/?curid=187634404)和[第二张](https://commons.wikimedia.org/?curid=187634569)公有领域照片。上述个人摄影均来自 Wikimedia Commons。

#### 单张照片的尺寸试算

[楼层图](https://collections.louvre.fr/en/plan?niveau=1)的 1_130 图区、馆方编号 291848，向南接 662 厅。主体范围横向 726.3 至 745.9，纵向 275.3 至 324.5。按每图单位 0.65 米约合 12.74 × 31.98 米。换算系数变动 ±0.03 时，宽差约 0.59 米，长差约 1.48 米。南端门中线距西侧 6.63 米，北端偏东的折向通道距西侧约 11.05 米，二者不可按中轴对称复制。

用 `python research/geometry663.py` 复算。取图西北角为原点，X 向东、Z 向南。AE240147 缩至 1380 × 698，按两侧柜线交会的中位数取地平线约 366 像素。用 [MNE 768](https://collections.louvre.fr/ark:/53355/cl010277325) 的 109 厘米校准相机高度，按 [Cp 6346](https://collections.louvre.fr/ark:/53355/cl010277272) 的 179.5 × 35.5 厘米估焦距。假设摄影机接近中央轴线，墙宽外推约 13.72 米，与平面图相差约 0.98 米。中央柜陶床的长、高给出每米约 76 与 78 像素。

40 与 39 号柜的横向中心暂估为 9.03、3.73 米，北缘 Z 约 9.95 米，32 号柜中心 X 约 6.35 米，北缘 Z 约 16.29 米。仅把标尺两端高度各改动一个像素、墙脚改动两个像素，前两柜北缘就在 6.03 至 13.07 米之间，中央柜北缘在 13.18 至 18.75 米之间。这个范围只反映取点敏感度。相机校正、透视畸变、柜脚遮挡与底座退距仍需另行核对。不得直接把以上推算当作逐件测量值。


#### 663 厅中英文文稿

[17 条展品导读](663-readings.json)对应实景中可辨认且新旧位置一致的条目。[其余 617 条短文](663-catalogue.json)按作品标识整理，源自题名、年代、产地、图案、工艺与尺寸，未完成逐篇审校。部分器物仅存残片。用 `python research/check663.py` 检查两套文稿的覆盖与互斥关系。两份无重复键的 JSON 共覆盖 634 条历史记录，已接入双语目录。

[圣甲虫项链](https://collections.louvre.fr/ark:/53355/cl010252685)与[冠饰](https://collections.louvre.fr/ark:/53355/cl010255777)均有前后两组制作年代，避免合并成一段连续年代。项链的组装时间取自说明里的 1859 年。[水罐残片](https://collections.louvre.fr/ark:/53355/cl010264128)的年份数值为正数，法文年代表述为公元前六世纪最后四分之一，依文字与相邻同类记录写作约公元前 520 年。档案原值保持不变。


#### 663 厅复原范围与待核对项

- 天顶画在模型中净露出约 29.4 × 9.0 米，画面连边缘为 29.42 × 9.18 米，距地面约 9.2 米。面积按平面图净宽、两侧檐口和 640 × 197 像素的正视图比例推估。若严格按图像比例固定长边，则短边约为 9.06 米，和采用值相差 0.12 米。高度取柱头、檐口在现场照片中的比例。缺少实测净高，门窗深度、柱径、柱头雕饰、北端墙面与反射光为简化表达。南端题签为波留克列特斯，北端为米隆。
- 32、39、40 号柜按可见边线与器物尺寸布置。未获得连续现场照的沿墙柜和未辨认的柜内陈列仍待补齐，不按档案次序生成位置。房屋形瓮、卧榻形瓮、人形瓮与夫妻石棺各分两条档案点选。陶床和双人像以总高 114 厘米、长 194 厘米的组合校准，床体与盖上人物交界处据正面图估计。卷发石雕头像和咆哮的狮子分别按 11.5 和 4 厘米的外露支架高放置，此值取带附件高度减去本体高度。支撑件的插入部分不另计。
- 使用真实图版轮廓和横截面近似起伏，双人像参考第八张陶床图的背部发辫与手臂，带翼狮的端面参考 AE240147，卧榻形瓮上表面另用盖的俯视照。无直接摄影依据的部位按邻近材质衔接，不能用作器物测量。现场点位的置信程度见 [663-sightings.csv](663-sightings.csv)。透过展柜反光、遮挡及远距拍摄定位的器物还需更近的柜内照片验证。
- 634 条中有 632 条在两次记录的至少一版有图。cl010256065 与 cl010292283 两版均无图，保留介绍。cl010257952 的图片来自旧快照。cl010253027、cl010268292 与 cl010268341 的首列馆藏号发生变化，两种编号均见于对应档案。用 `python research/check663.py` 核对 [654 张图版](663-plates.csv)的哈希、像素、来源、图序及署名。2025 年后位置变化的 28 条均不在 17 条场景选件中。

### 600 厅礼拜堂与叙利亭一层平台调查

2.77 版在两处相连的空间中开放五份档案。铁门独立选取，四份柱身档案共用一处入口。按[馆方一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)图区 291788 和 232197 检索，前者是 600 厅，后者是没有数字厅号的叙利亭平台。可由平台向南经楼梯平台到 663 厅，向北到 601 厅一侧。平面图的共用交通空间在位图中为 250。按 0.65 米每图单位复算如下。

- 600 厅的矩形索引约为 16.58 × 14.32 米，可行走轮廓内的主体约为 15.47 × 12.48 米。平台矩形索引约为 6.90 × 14.32 米，主体内宽约 5.98 米。两个索引矩形只用来确定图区。墙体厚度、门洞和两侧凹进按位图另算。
- 门洞沿 Y 从 248.0 到 254.6，中心线 Y 为 251.3。图上总宽约 4.29 米，比例改为 0.62 或 0.68 米时为 4.09 或 4.49 米。若将 [SN 729](https://collections.louvre.fr/ark:/53355/cl010117422) 居中，两侧各约 0.88 米。铁门尺寸为 253 × 450 厘米，铰链开度与门扇厚度未实测。1819 年铁门装在礼拜堂入口。该件应与门框和步行通道一起建模，不能靠墙另立一扇门。
- [铁门正面照](https://collections.louvre.fr/media/cache/large/0000000021/0000117422/0000239430_OG.JPG)为 1050 × 1500 像素。分轴测量外框 X 约 198 至 861，Y 约 134 至 1380。以内侧轴线 X 约 278 与 779、上槛下缘 Y 约 570 试算，门扇关闭时覆盖的开口约为 1.91 × 2.93 米。每条边允许 6 像素取点误差时，宽约 1.83 至 1.99 米，高约 2.86 至 3.00 米。此范围未计透视、铰链和打开时门扇厚度的影响。现场净宽待测。
- 馆方[平台照片](https://collections.louvre.fr/media/room_image/Pavillon%20Sully_%20palier%20du%201er%20%C3%A9tage.jpg)由 Raphaël Chipault 摄于 2023 年，© Musée du Louvre, Dist. GrandPalaisRmn。照片左侧可见向内开启的铁门、上方透雕和临展条幅。低处回形石材镶边参照此图，临展条幅不视为常设陈列。平台北侧门口可辨两根粉红花岗岩柱，另两根的具体位置尚待反打照片。平台两端按图各宽 3.64 米，不能据此推定门扇净宽。
- 四柱均高 207 厘米、直径 26 厘米，均列为柜外陈列。2019 年的 MR 1118 与 MR 1119 图版分别为 0000917913 和 0000917915，都是 686 × 1500 像素，全图亮度相关系数约 0.99899。MR 1120 和 MR 1121 的拍摄方向不同。四件以独立 ARK 登记，暂不根据馆藏编号推定各自柱座。
- 馆方[礼拜堂旧陈列](https://collections.louvre.fr/media/room_image/MO160864.jpg)由 Antoine Mongodin 摄于 2016 年，© Musée du Louvre, Dist. GrandPalaisRmn。图中雕像、玻璃柜和绘画属于当时的陈列。2025 年 6 月本厅快照与后续核对均仅列铁门，不能把旧照中的每件作品视为当下在展。
- [礼拜堂档案](600-audit.csv)、[平台档案](232197-audit.csv)与[五条双语文稿](pavillon-readings.json)一一对应。两次记录共用[五张铁门照片](600-images.csv)和[四张柱身照片](232197-images.csv)。用 `python -B research/ramesside.py --room 600` 及 `python -B research/ramesside.py --room 232197` 核对清单，运行 `python -B research/pavillon.py` 复算尺度。如提供以 ARK 命名的原尺寸 JPG 目录作为参数，可复算照片相关系数。


铁门按[正片和其余馆藏图](pavillon-plates.csv)的宽高比取样。2019 年[礼拜堂向外的反向照片](https://commons.wikimedia.org/?curid=122599625)可见打开的门扇、圆拱高窗及地坪反光。2011 年[上部门饰](https://commons.wikimedia.org/?curid=26286419)用于横饰裁切。门轴方向、墙面顶线与窗棂按照片推断。平台与礼拜堂天花高度分别按 7.95 和 5.85 米估计，约 ±1 米。视角不同、照片畸变和缺少立面测绘都会影响估值。石纹、金属反光和采光为近似效果。平台北门两根柱轴相距约 2.82 米，各自平面位置估计约 ±0.35 米。柱头、柱础和门框构件为照片近似。模型将详图和误差分开保存，维修页和表内可见依据，展品正文只保留艺术品介绍。

运行 `node research/sullyWalk.mjs` 检查 660 → 662 → 663 → 叙利亭平台 → 600 → 叙利亭平台 → 601。在同一楼层内按平面位图像素取点，使用实际行走器的前进键、转身角度和逐步碰撞处理逐段复走。2.77 版共走 1,072 个 13 厘米步长。此值是模型连通性检查中经过各展厅出生点的折线路程，不能用于估算现场参观距离。

### 601 至 604 厅历史陈列与位置变动

2025 年 6 月快照中，这四厅有 110 条展厅记录。2026 年 12 月 16 日核对每条馆方记录的 `currentLocation`，其中 106 条写明 `non exposé`，另 4 条的展厅已变。两次位置没有一条完全相同。此结果只适用于这 110 条记录，无法据此判断当日展厅是否开放或有哪些新陈列。图像数按 ARK 及照片地址计算，包含同件不同角度。

| 厅号 | 历史记录 | 后续标为未展出 | 后续记录在其他厅 | 旧图数 | 复核图数 | 两版共用 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [601](601-audit.csv) | 20 | 18 | 2 | 72 | 72 | [72](601-images.csv) |
| [602](602-audit.csv) | 44 | 42 | 2 | 306 | 309 | [306](602-images.csv) |
| [603](603-audit.csv) | 19 | 19 | 0 | 120 | 122 | [120](603-images.csv) |
| [604](604-audit.csv) | 27 | 27 | 0 | 130 | 129 | [129](604-images.csv) |

- 601 厅的 [OA 6626](https://collections.louvre.fr/ark:/53355/cl010112499) 与 [MR 3262](https://collections.louvre.fr/ark:/53355/cl010114232) 改列 519 厅。602 厅的[《昼》](https://collections.louvre.fr/ark:/53355/cl010102849)与[《夜》](https://collections.louvre.fr/ark:/53355/cl010107544)改列拿破仑大厅 001 号临时展区。
- 602 厅的 INV 2628 和 INV 7492 各增加 2 和 1 张图。603 厅 INV 4101 增加 2 张图。604 厅 [OA 5090](https://collections.louvre.fr/ark:/53355/cl010113573) 在旧快照有 1 张图，复核记录无图。
- 查询历史室内格局可对照 Tangopaso 在 Wikimedia Commons 发布的公有领域照片。601 厅的[第一面墙](https://commons.wikimedia.org/?curid=78729180)与[对面陈列](https://commons.wikimedia.org/?curid=78729201)均摄于 2019 年 3 月，旧编号为 33。602 厅的[地毯与肖像](https://commons.wikimedia.org/?curid=76112192)摄于 2019 年 1 月。603 厅的[室内陈列](https://commons.wikimedia.org/?curid=68365358)与[天顶](https://commons.wikimedia.org/?curid=68365383)摄于 2018 年 4 月。604 厅的[门轴与临窗陈列](https://commons.wikimedia.org/?curid=78729251)摄于 2019 年 3 月。后续使用这些照片定位时必须保留拍摄年份。
- 离线复核命令为 `python -B research/ramesside.py --room 601`，末尾的厅号可换成 602、603 或 604。2.76 版仅加入以上核对清单，未把这些历史记录放到当前三维展位。


#### 四厅天顶题名与尺寸复核

- [INV 2627](https://collections.louvre.fr/ark:/53355/cl010060551) 与[八角形的 INV 2628](https://collections.louvre.fr/ark:/53355/cl010060552) 都列高 0.65 米、宽 0.545 米。不得把这组数字直接当成整个天顶的开口尺寸。[INV 4685](https://collections.louvre.fr/ark:/53355/cl010061042) 的四个寓意形象位于顶棚边缘的弧形过渡面，每侧中央一个。照片应区分中央画面、弧面和装饰边框。
- [INV 4101](https://collections.louvre.fr/ark:/53355/cl010077967) 的本次记录没有列出长宽。它与 INV 2627 的历史字段都提到自 1962 年起曾有吊顶遮挡，需要结合不同时期的现场影像判断。不能沿用 2018 年和 2019 年照片推断今天的可见性。
- [INV 6551](https://collections.louvre.fr/ark:/53355/cl010060675) 记录高 10.6 米、宽 5.5 米。[INV 7492](https://collections.louvre.fr/ark:/53355/cl010066115) 肖像的画布为 2.77 × 1.94 米，带附件为 3.395 × 2.45 米。后者可以用作 602 厅历史照片的尺度参考，须先核对画框和照片时期。

### 605 至 608 厅的实景与位置变更

在 2026 年 12 月 16 日复核这四厅的 471 条馆方档案。与 2025 年 6 月对比，有 261 条位置原文相同。[变动明细](605-608-changes.csv)列出其余 210 条。605 厅有 15 件只换了展柜，另有 162 件标为未展出，1 件在巴黎卡纳瓦莱博物馆。606 厅的 OA 10450 也已标为未展出。608 厅的 31 条仅部门字段从 `[OArt]` 变成 `[-/OArt]`，厅名及厅号未变。这批档案有 307 条仍与原厅有明确关联。605 厅的 OA 6582 和 MNC 21013 分别在 24 号及 5 号柜，未取得馆方图片。

| 厅号与位置复核表 | 记录数 | 旧版图数 | 较新图数 | 两版同址图数 | 现场照与出处 |
| --- | ---: | ---: | ---: | ---: | --- |
| [605](605-audit.csv) | 368 | 1,788 | [1,870](605-images.csv) | 1,754 | [OO140222](https://collections.louvre.fr/media/room_image/OO140222.jpg)，2014，Olivier Ouadah |
| [606](606-audit.csv) | 35 | 165 | [166](606-images.csv) | 165 | [_ES_6022](https://collections.louvre.fr/media/room_image/_ES_6022-Panorama.jpg)，2021，Eric Sander |
| [607](607-audit.csv) | 37 | 192 | [193](607-images.csv) | 192 | [_ES_3790](https://collections.louvre.fr/media/room_image/_ES_3790-ret%20rouge.jpg)，2021，Eric Sander |
| [608](608-audit.csv) | 31 | 124 | [124](608-images.csv) | 124 | [OO140267](https://collections.louvre.fr/media/room_image/OO140267.jpg)，2014，Olivier Ouadah |

四张厅照均为 © Musée du Louvre, Dist. GrandPalaisRmn。[实景识别表](605-608-sightings.csv)从未裁切画面左上角起算，横向向右，纵向向下，各取画幅百分比。每行是同一作品或一组实物的照片线索。43 组共涉及 51 个登记号。坐标取可见部位，人工取点可能偏约 1 至 2 个百分点。多人像、家具遮挡、原图透视和镜中倒影均会影响判断。照片只提供视线方向，不能直接换算成三维坐标。成对编号没有指定左右关系。以下各项尚未作为新展位计入 2.77 版。

- 605 厅照片中，左边有长髯的冬季人物柱与 OA 2611 一致，右边葡萄冠人物柱与 OA 2610 一致。两件均只保留历史线索。天顶 INV 20030 的建筑透视和云层可以辅助判断方向。左墙油画只露出局部，需比对 INV 4464 和 INV 4464 bis。
- 606 厅的 OA 11029 位于镜面中间，左镜中也能看到它。OA 5451 与 OA 5452 均宽 82 厘米，登记高度分别为 113 和 185 厘米。照片上两柜落在高架上，核清是否含架之前不能按登记高度等比缩放。OA 5088 宽 157 厘米，位于钟下。
- 607 厅红帘旁的墙画、壁炉和中央群像可形成一组对照。OA 7339 高 79 厘米，放在高 103 厘米的 OA 5976 上。SN 754 壁炉宽 164 厘米。壁镜中出现的另一幅画未计作本墙作品。
- 608 厅的蓝底护墙、镜框与门框分别有单件记录。OA 12449 3 et 4 对应的门框与门楣画高 300 厘米、宽 186.5 厘米。OA 11302 和 OA 11303 在右侧小桌上。炉面中央的钟未从当厅清单中可靠对应。茶具桌仍需对比两种桌面的轮廓。

用 `python -B research/salonSightings.py` 复核照片线索、馆藏号、位置变动和图片来源。用 `python -B research/ramesside.py --room 605` 逐册检查，厅号可换至 613。脚本也可读取按 ARK 命名的原始 JSON 或 GZIP 文件。`node research/sullyWalk.mjs --decorative` 从 601 厅经过 602 至 605 厅，在 606 厅折返，再过 607 至 611 厅，从 614 厅折向 613 和 612 厅回到 609 厅。15 段实际行走均可连通。此项检查的是当前模型通行条件。

### 609 至 613 厅位置复核

五厅的 253 条记录中，250 条的位置字段保持一致。609 厅的天球仪 OA 10677 和天文仪器盒 OA 10149，以及 613 厅的扶手椅 OA 10931，在新记录中标为未展出。609 厅 4 号柜玻璃棱镜 HG 983,003,0004 没有馆图。图片数是档案内的图像引用数，不能用作本地图片数。

| 厅号与位置复核表 | 记录数 | 旧版图数 | 较新图数 | 两版同址图数 |
| --- | ---: | ---: | ---: | ---: |
| [609](609-audit.csv) | 119 | 425 | [434](609-images.csv) | 423 |
| [610](610-audit.csv) | 45 | 254 | [252](610-images.csv) | 252 |
| [611](611-audit.csv) | 28 | 250 | [250](611-images.csv) | 250 |
| [612](612-audit.csv) | 31 | 168 | [169](612-images.csv) | 167 |
| [613](613-audit.csv) | 30 | 104 | [104](613-images.csv) | 104 |

### 601 至 622 厅门洞与通道复核

运行 `python -B research/salonPlan.py` 核对[31 处剖面](601-622-passages.csv)。坐标以[馆方一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)左上角为原点，X 向东，Z 向南。模型将图面单位按 0.65 米折算，每格 0.13 米。若一侧边缘各偏一格，宽度可能相差 0.26 米。比例、门框、门扇及栏杆另计，不能作为现场实测或无障碍通行尺寸使用。三处跨过公共走廊的读数仅用于检查视线。脚本区分公共区、墙与展厅边界。

- 601 至 604 厅有两条平行通道，中线在图面 X 724.8 和 744.1 附近。604 通往 605 的两处开口中线位于 X 727.7 和 738.5，不能按一条通轴贯穿。605 往西通向 606，往东的两个开口向 607，轴线分别在 Z 151.1 和 159.1。
- 608 与 609 厅边缘的编号延伸到了走廊。沿墙中线重新取样，608 南口在 X 757.9，估宽 1.17 米。609 北口在 X 771.8，南口在 X 772.0，估宽分别为 1.30 和 1.56 米。两厅没有穿越中间墙体的直通门。608 厅 OA 12449 3 et 4 的 186.5 厘米是构件登记宽度，不能替代门口的通行宽度。
- `node research/sullyWalk.mjs --rocaille` 复走 614 至 617 厅，经 618 折到 619，再经 618 到 620，回到 616 向东进 621 和 622 厅。图面 617 正南通向 618，两侧分别接 619 和 620。轴线在 X 830.3、Z 157.8 附近。`--decorative` 与 `--rocaille` 的路线检查使用模型中的出生点、当前障碍物和实际行走器，不涉及现场人流管制。


### 614 至 620 厅位置复核

这七厅的 633 条快照记录中，有 625 条在 2026 年 12 月 16 日复核时位置原文一致。四条较新档案标为未展出。三条指向巴黎以外的博物馆。一件在馆内跨厅移动。馆方地点字段不能单独证明临时借展或永久调拨。

| 厅号与位置复核表 | 记录数 | 旧版图数 | 较新图数 | 两版同址图数 |
| --- | ---: | ---: | ---: | ---: |
| [614](614-audit.csv) | 189 | 996 | [1,005](614-images.csv) | 996 |
| [615](615-audit.csv) | 32 | 96 | [95](615-images.csv) | 95 |
| [616](616-audit.csv) | 164 | 425 | [426](616-images.csv) | 425 |
| [617](617-audit.csv) | 65 | 210 | [217](617-images.csv) | 208 |
| [618](618-audit.csv) | 9 | 24 | [24](618-images.csv) | 24 |
| [619](619-audit.csv) | 63 | 328 | [321](619-images.csv) | 321 |
| [620](620-audit.csv) | 111 | 526 | [526](620-images.csv) | 526 |

- 614 厅的鼻烟盒 OA 6829、617 厅的挂毯 OA 6526、619 厅的一对三枝壁灯 OA 11027 和 OA 11028 均为 `non exposé`。618 厅的[斑岩花瓶 MR 2818](https://collections.louvre.fr/ark:/53355/cl010114450)在新记录中改列为 614 厅柜外陈列。按厅号回查时应保留 618 的历史条目，不另造馆藏。
- 616 厅的 MNE 1340 改列巴约讷博纳·埃勒博物馆。另两条浮雕饰带残片都写作 MNE 542，分别对应 [cl010303876](https://collections.louvre.fr/ark:/53355/cl010303876) 和 [cl010303877](https://collections.louvre.fr/ark:/53355/cl010303877)，均改列尼姆罗马文化博物馆。两条仍需用 ARK 分别检索。
- 620 厅 3 号柜同套器皿中的茶壶 OA 11065、奶壶 OA 11066、糖罐 OA 11067 和杯碟 OA 11078 缺图，不能直接将同套其他单件图复用为本件图片。运行 `python -B research/ramesside.py --room 620` 可核对图序和来源。


### 621 至 626 厅与跨厅调动

| 厅号与位置复核表 | 记录数 | 旧版图数 | 较新图数 | 两版同址图数 |
| --- | ---: | ---: | ---: | ---: |
| [621](621-audit.csv) | 1 | 1 | [1](621-images.csv) | 1 |
| [622](622-audit.csv) | 37 | 190 | [190](622-images.csv) | 190 |
| [623](623-audit.csv) | 140 | 841 | [845](623-images.csv) | 839 |
| [624](624-audit.csv) | 38 | 142 | [142](624-images.csv) | 134 |
| [625](625-audit.csv) | 14 | 76 | [83](625-images.csv) | 76 |
| [626](626-audit.csv) | 25 | 130 | [129](626-images.csv) | 129 |

[跨厅总表](600-626-summary.csv)和[355 条位置文字变动](600-626-relocations.csv)涵盖 600 至 626 厅及叙利亭平台。以这 28 个区域的 1,727 条历史记录为样本，每个 ARK 只出现一次。1,372 条位置原文相同，31 条仅部门标记变化，20 条同厅换柜或补充柜号，13 条厅号改变，284 条标为未展出，7 条指向馆外地点。运行 `python -B research/decorativeLocations.py` 可复核两表。总表仅计入样本内的调入，其他区域或快照以后新增的藏品仍待查。数字不代表当日完整陈列。

- 605 厅原有 368 条，其中 205 条仍在同厅。另有 6 条从 623 厅调入。OA 10039 归入 4 号柜，OA 10193、OA 8246、OA 8250 1 与 OA 8250 2 归入 9 号柜，OA 11988 归入 14 号柜。本样本内可追溯到 605 厅的共 211 条，其中 209 条带图像引用。
- 622 厅 OA 6501 改列 610 厅，623 厅 OA 11899 改列 617 厅。623 厅另有五条原先只记厅名的档案补充了 3 号或 4 号柜。624 厅虽两期照片总数相同，逐条比对仍有 8 张旧图与 8 张新图不能按原地址对应。
- 623 厅的 OA 10969 与 TH 1191 记为阿让雅各宾教堂，626 厅的 OA 12540 记为凡尔赛大特里亚农宫。无图的 BF 00 15605、OA 9951 1、OA 11043 和 E 2002 13 3 均保留各自的馆藏记录。


## 607 厅卡蒙多厅的陈列复核

本次把[同厅 37 条记录](607-audit.csv)与[馆方图序](607-images.csv)交叉核对。25 条可落实到实景中的物件或同组位置，另 12 条在目录中提供照片和两种文字。两期记录中的厅名相同，只提供厅级依据。72 张本地馆图的原图地址、署名、尺寸和校验值见[照片表](607-plates.csv)，另有 121 个较新图像引用未随本版离线保存。57 张本地馆图长边为 1500 像素。OA 7339 主图为 434 × 650 像素，第九张照片为 859 × 1500 像素。

### 几何与材质

- 原点取[一层平面图](https://collections.louvre.fr/assets/svg/niveau1.svg)上 1_67 内缘附近的 (746.2,145.4)，单位按本项目一层的 0.65 米换算。向东为第一轴，向南为第二轴。南北约 14 米，壁炉一带净宽约 5.2 米，端部向东扩到约 6.4 米。西侧两道口在[通道表](601-622-passages.csv)中沿图面 Z 151.1、159.1 中线穿向 605 厅，涂色带折算宽度各约 2.73 米。东侧两段通向公共通道。通向 610 和 612 厅的视线穿过公共空间。模型没有在 608 厅共墙上另开门。
- [Tangopaso 2019 年正面照](https://commons.wikimedia.org/?curid=77271054)中，壁炉两侧分别为 RF 2002 20 和 21，上方画框高接近檐部。平面中东侧连续长墙与西侧两个门洞的分布、[Eric Sander 2021 年馆方照片](https://collections.louvre.fr/media/room_image/_ES_3790-ret%20rouge.jpg)中壁炉右侧的门洞与红帷幕，支持把壁炉侧暂定为东面，将托桌和两幅窄画板放在南面。影像没有内置方位标识。各轴线平面误差初估约 ±0.6 米，朝向还需要反向全景复核。图上各开口净宽同样有取样误差。
- 镜框 OA 12532 的登记高度 3.70 米与壁炉 SN 754 的 1.09 米叠合，镜框上端约在 4.79 米。根据画板带框高度和照片中的檐部比例，将室内顶棚暂设在 5.28 米，估计误差约 ±0.8 米。未登记尺寸的 SN 914 按炉口估为约 0.87 × 0.75 米，形体误差约 ±0.15 米，导览尺寸栏留空。拼石模数取约 0.33 米，黑色嵌石对角线约 0.14 米，参照前景桌腿间距粗估，误差约 ±25%。家具阴影按几何范围计算，镜面投影仅包括相对墙面、门洞与简化吊灯。
- OA 5976 按 2.055 × 1.015 米布置，桌高 1.03 米，桌面以上 OA 7339 高 0.79 米。另以 [Shonagon 2023 年的桌子正视图](https://commons.wikimedia.org/?curid=141567451)和[壁钟细节](https://commons.wikimedia.org/?curid=141567445)对照。OA 7339 的正片和第 2 张照片在 104 个高度提供宽深范围，深度与手臂的遮挡处仍有近似。截面重建用 `python -B research/camondo.py`，需 OpenCV 和 NumPy。炉钟、薪架和陶壁钟的轮廓来自各自或成组照片，背面、镂空和雕花简化。实景图片归属与许可见[来源表](../SOURCES.md#607-厅卡蒙多厅)。
- OA 5489 两瓶、OA 3889 与 OA 3890 壁灯、OA 12378 两薪架以及 OA 10498 四把座椅、OA 10501 两把座椅按相应组别给出入口。编号排列用于从任一组员进入该组的独立馆藏记录。照片不足以确认同型单件的左右次序，尤其两把 OA 10501 的登记尺寸并不一致。维护时请同时核对整组。不同年代的座椅数量也有变化。

### 待核项与回归

本次未在三维场景添加 RF 2002 19、22、23、26、27 这五幅画板，OA 8093、OA 5990、四件 OA 10504 和 OA 5109。[早期观察表](605-608-sightings.csv)提及边桌上的小钟。OA 5109 登记总高 159 厘米，另记一项高 110 厘米，均与照片中边桌上方的尺度不合。该候选已排除。镜中画作没有按同侧实物重复建立入口。

运行 `python -B research/checkCamondo.py` 离线校验 72 张图，`node --test tests/camondo.test.js` 验证四个通行方向、25 个视点、实景点位和正文，`node research/sullyWalk.mjs --decorative` 复走跨厅路线。浏览器中的标题和作品说明在 `src/rooms/camondo/camondoArt.json` 与 `src/rooms/camondo/camondoNotes.json`，几何推算和待核信息仅存于研究与维护资料。

## 608 厅蓝色小室的七张补充实景

[按日期整理的照片点位](608-dated-views.csv)对照[31 条厅内档案](608-audit.csv)。照片分别来自 MOSSOT、Tangopaso、Sandra Soster、BCPBruno1952。逐张列有来源页和授权。取点按原始照片左上角起算的横纵百分比，目视误差约 ±2 个百分点，暗部与边缘可达 ±4 个百分点。41 条观察共涉及 24 个编号，其中包含候选项。一个编号可在多张图中重复出现，两段式躺椅则可有两个点。用 `python -B research/cabinet608.py` 检查出处、编号、同厅和坐标范围。

- [2014 年蓝色护墙板和吊灯](https://commons.wikimedia.org/?curid=33413626)可与[同年厅照](https://collections.louvre.fr/media/room_image/OO140267.jpg)比对。壁炉镜 OA 12449 1 在白色石制炉台上方。另一面 OA 12449 2 在黑漆十抽柜 OA 11745 上方，可由[2019 年反向全景](https://commons.wikimedia.org/?curid=77270791)和[另一面镜的馆图](https://collections.louvre.fr/ark:/53355/cl010103430)交叉核对。镜内两扇带帘高窗不能当作额外房间。门框与门楣画 OA 12449 3 et 4 在同一条记录下合编。
- [2017 年躺椅实景](https://commons.wikimedia.org/?curid=60221961)中，黄色碎花的 OA 6493 分成两段。馆方登记总宽 167.5 厘米、深 68 厘米。椅背靠近壁炉，足端朝向拍摄者。炉台上白瓷鸽在钟旁，方形花箱在更外侧。镜中重复出现的瓶与瓷器不另计。2014 年可见两只蓝白香罐置于平面小桌上。2017 年和 2019 年它们出现在斜面书桌 OA 9503 顶端。
- [肾形写字桌 OA 10463](https://collections.louvre.fr/ark:/53355/cl010110098)与[小书桌 OA 6609](https://collections.louvre.fr/ark:/53355/cl010099316)深度同为 41.5 厘米，宽度分别为 65.8 与 64 厘米。OA 10463 第 3 至 6 张图片可见内凹桌沿、花篮镶嵌和鎏金腿饰。2014 年茶具下方有相似腿饰。2019 年反向图中带凹边的桌子在前景，透明罩及茶具却在右侧窗帘旁另一张带拉板的桌子上。两件书桌均有铜饰，桌面纹样和拉板仍须核对，不能凭茶具或尺寸直接认定。
- [2025 年 10 月](https://commons.wikimedia.org/?curid=176181508)和[同年 12 月](https://commons.wikimedia.org/?curid=179935856)的照片均显示两把浅绿高背扶手椅夹着斜面桌，桌上未见此前的蓝白香罐。这个视角未覆盖整间房，无法由此推断香罐已撤展。炉内薪架在暗部，暂列候选。后续建模应选择一个陈列时期，再单列其他时期的照片。

## 从 622 厅走到王后长廊和 632 厅

[新增通道表](622-632-passages.csv)按馆方一层图继续取样。12 条方向中 11 条是相邻图区的交界。620 至 623 厅一条射线经过公共通道，不能按直通门处理。表内开口宽度只表示可行走栅格的连续跨度，尚无门框净宽测量。以 `python -B research/salonPlan.py` 复核两份表，以 `node research/sullyWalk.mjs --queen` 复走以下 13 段路径，共 888 个步长，每步 13 厘米。

从 622 厅进入 623 厅。北线依次经过 624、625、626 到 627 厅，向东进入 628 后返回 627，再沿长廊前往 632 厅。出 632 后经 627 南端、631、630、629 返回 623 厅。628 与 632 各自与长廊相通，没有互相穿墙的捷径。

| 位置复核 | 2025 年 6 月记录 | 位置原文相同 | 旧照片数 | 复核照片数 | 同一网址 |
| --- | ---: | ---: | ---: | ---: | ---: |
| [627](627-audit.csv) | 117 | 114 | 322 | [327](627-images.csv) | 313 |
| [628](628-audit.csv) | 92 | 91 | 411 | [411](628-images.csv) | 411 |
| [629](629-audit.csv) | 23 | 23 | 113 | [113](629-images.csv) | 113 |
| [630](630-audit.csv) | 28 | 26 | 118 | [118](630-images.csv) | 118 |
| [631](631-audit.csv) | 39 | 38 | 147 | [147](631-images.csv) | 147 |
| [632](632-audit.csv) | 33 | 33 | 163 | [163](632-images.csv) | 163 |

2026 年 12 月 16 日按 ARK 对读这 332 条记录。7 条有位置变化。以上图数是影像引用数，同一件可以有多角度，离线状态另见 [reports/Louvre-coverage.csv](../Louvre-coverage.csv)。

- 627 厅原 8C 柜的 OA 10879 改列阿让雅各宾教堂，两只小瓶 OA 9594 12 FF 和 GG 标为未展出。样本中另有 106 条仍记 8C 柜。628 厅 OA 6510 补录了 TP1 bis 柜位。
- 630 厅土耳其风格小室的 OA 9988 和 OA 9989 改列迈松城堡。原来关联 631 厅的 OA 5223 改列 630 厅。两次记录均无单件馆图的同组座椅为 OA 9987 至 OA 9992 六件，其中两件已调出。没有用同组其他物件代替这些照片。
- [扩展汇总](600-632-summary.csv)和[变动明细](600-632-relocations.csv)覆盖 600 至 632 厅及叙利亭平台的 2,059 个 ARK。1,697 条原文相同，31 条部门标记改变，21 条同厅位置文字变动，14 条换厅，286 条标为未展出，10 条转至馆外。保留 [600 至 626 厅原统计范围](600-626-summary.csv)，两份有重叠的表不能相加。`python -B research/decorativeLocations.py` 同时核验两个范围。`python -B research/ramesside.py --room 632` 可更换厅号复核各表。
## 632 厅玛丽·安托瓦内特室的历年陈设

从六张摄于 2014 至 2019 年的[现场照片](632-dated-views.csv)提取 44 条观察，与[馆方记录](632-audit.csv)核对。表中涉及 25 个藏号，包含候选与成组记录。点位从画面左上角量起，以照片宽高的百分比表示，仅标记可辨识的细节。成组两点不代表藏号顺序。“组内一件”只表示看到了这组中的一个成员。所有观察均保留照片日期，未据此确认今天的陈列。

- [2014 年](https://commons.wikimedia.org/?curid=57506895)可同时看到两只黑漆角柜和写字台上的透明罩。[2015 年](https://commons.wikimedia.org/?curid=45943951)、[2016 年](https://commons.wikimedia.org/?curid=46473135)和[2019 年](https://commons.wikimedia.org/?curid=76112269)的卷筒桌 OA 5226 台面没有这只罩。蓝色椅子的位置也有变化。后续建模应选定陈列时期。
- 壁炉上是三盘座钟 OA 5500。相邻墙上六足边桌 OA 5519 高 85.6 厘米，台面两件黑色浴盆形器皿 OA 5295 与 OA 5295 bis 之间的蓝瓶有浅色方座与椭圆开光。形制和尺度与 49 厘米的 OA 11854 相合。另一个蓝地瓶 OA 6627 含底座总高 332 厘米，不能放在这里。镜内物件只用来复核背面。
- [2016 年的扶手椅细节](https://commons.wikimedia.org/?curid=46805417)可用于还原 OA 9452 的面料和椅框，但不能单凭此图区分 A、B。OA 5493 和 OA 5494 的细长挂件轮廓相近，盘面、附图和两张小桌的后续核对详见[照片与地毯测量](#632-厅的照片与地毯测量)。不要给绿白条纹小凳套用其他椅子的馆藏号。
- [2019 年方背椅特写](https://commons.wikimedia.org/?curid=78945272)标注了 OA 9391，左侧露出的镶嵌柜身和转角与 OA 12012 相合。这张照片只能说明当时两者相邻。
- 用 `python -B research/marie632.py` 和 `python -B research/cabinet608.py` 检查两厅的藏号、照片范围和数据表一致性。两者共用 [datedPhoto.py](datedPhoto.py)。更新标记后加 `--write` 重建对应表格。

## 608 厅维尔马雷府小室的陈列复核

[31 条馆方记录](608-audit.csv)与[旧版和复核时的图像清单](608-images.csv)按 ARK 对齐。按照片中的可见细节选出[场景内 20 件及本厅目录另外 11 件](../Louvre-608.csv)。[45 张本地图](608-plates.csv)包括每条记录的主图及 14 张附图，41 张长边 1500 像素。余下四张为 933、935、640、640 像素。按藏号分别计数，成对物件有共用一幅合照的情形。

### 房间与门洞

- 馆方一层图的 1_73 包含沿走廊延伸的碎片。取图面横坐标 755.1 至 762.3、纵坐标 153.1 至 161.9 为主体，按当前全层比例每单位 0.65 米换算，约 4.68 × 5.72 米。为复测留出每向约 ±0.5 米的余量，净高暂取 5.05 米，约 ±0.8 米。数值是模型估计。平面图、吊灯和落地家具都不能独立给出天花高度。
- 局部原点在图上西北角，横向往东，纵向往南。南侧穿行口中心在图上 (757.9,162.4)，估计净宽 1.17 米。沿通道可往 607、609 厅。保留南北走廊的通行范围，未贯通东、西侧相邻房间。
- [2014 年馆方照](https://collections.louvre.fr/media/room_image/OO140267.jpg)与[2019 年反向照片](https://commons.wikimedia.org/?curid=77270791)显示门扇和玻璃隔挡。模型允许进入室内，实际观众可走范围可能较小。以主入口偏轴和斜面长度为约束，把壁炉旁有门楣的一端放在北边，带帘一侧放在西边。此方向仍需用连续走廊影像确认。OA 12449 3 et 4 是成组登记的门饰，其 300 × 186.5 厘米外框不能据作通行净宽。
- 从 [OA 12449 1](https://collections.louvre.fr/ark:/53355/cl010491518) 的室内图可辨壁炉、两幅大护墙板与一幅窄板、漆柜上方壁镜顺次相接。取两端为约 45 度的切角，局部中心约在 (4.02,0.67) 与 (4.02,5.05) 米。各斜面约宽 1.70 米，可容纳 140 厘米宽的壁镜和 134 厘米宽的柜体。方位、切角和小件中心仍可修订。

### 选件与时间

- [七张补充实景](608-dated-views.csv)和[馆方图像标记](605-608-sightings.csv)分别记录。陈列以 [2017 年壁炉正面](https://commons.wikimedia.org/?curid=60221961)及 2019 年反向照片为主。黄地两段式躺椅 OA 6493 长 167.5 厘米，靠背与脚凳各有弧形接口。OA 9503 高 81.5 厘米。两只蓝色香罐置于桌上，壁炉面两端各一件花箱，瓷鸽居内。漆柜 OA 11745 的十屉正面和侧面分开取样。灯台依据壁镜 OA 12449 2 的近照识别。
- [2019 年门上照片](https://commons.wikimedia.org/?curid=122599633)可对照吊灯与门饰高度。OA 10512 的十枝灯架高 1 米，直径 70 厘米。木饰、门楣和镜缘分别参考 OA 12449 及其分项。镜面根据视角近似取景，不把反射中的帘幕或门窗再建成同墙开口。
- 2025 年照片中桌侧的座椅、壁炉内的构件和香罐位置不足以复原同一时点的全室。两只瓷鸽之间的钟也未在这批档案中确定藏号。没有用其他藏品代替。两件香罐、两只花箱、两只瓷鸽、四件壁灯和两件灯台分别允许组内切换，左右次序不据作单件藏号已核准的证据。
- [定位](../src/rooms/dange/dange.js)、[室内](../src/rooms/dange/dangeScene.js)、[饰面](../src/rooms/dange/dangeFinish.js)和[陈列物](../src/rooms/dange/dangeObjects.js)分开维护。`node --test tests/dange.test.js` 从入口检查全部观察点可达，并用场景射线检查每个观察点最先命中的选件。`node research/sullyWalk.mjs --decorative` 复走 15 段，含 607 至 608、608 至 609。`python -B research/checkDange.py` 核查 45 张图。位置估计、历史选择和复测说明只保留在维护资料中。

## 606 厅夏古里厅的陈列与比例

[35 条档案](606-audit.csv)中，复核时有 34 条仍在本厅。用[六张历年照片](606-dated-views.csv)整理出 58 处可见细节，涉及 27 个藏号，含成组记录与候选。另有[馆方全景图标记](605-608-sightings.csv)。这一组研究用于后续布展，尚未计作本厅三维可点选的作品。

### 分期与方向

- [2014 年正面](https://commons.wikimedia.org/?curid=33409010)可见三面镜墙。中央托桌上有骑马像。两件高柜顶部的器物带柄，形制与 OA 11959、OA 11960 不同。[同日的壁炉照](https://commons.wikimedia.org/?curid=33409050)中群像居中，两侧尚无盖罐。
- Faqscl 在 2016 年 6 月 2 日拍摄的[东北向](https://commons.wikimedia.org/?curid=49541733)和[西北向](https://commons.wikimedia.org/?curid=49542273)照片相隔 19 秒。用它们可把壁炉墙、三面镜墙、长钟转角和右侧门洞连起来。面向三面镜时，壁炉在左侧墙面，OA 6746 长钟在右角。两只盖罐位于中镜下方的小桌上，宽幅挂毯下有两把浅红扶手椅。用[同日长钟正面](https://commons.wikimedia.org/?curid=49529602)核查曲线钟身与底座。
- [2019 年东北向照片](https://commons.wikimedia.org/?curid=90173426)中，OA 9538 的钟与文件格已出现在宽幅挂毯下。右侧托灯架与左侧的圆托面可能是 OA 10451，也可能涉及后已调离的 OA 10450。两组高度均为 126.5 厘米，需靠镶嵌底色区分。只保留候选。
- [2021 年馆方资料](https://collections.louvre.fr/media/room_image/_ES_6022-Panorama.jpg)中，OA 5088 已在壁钟下，两侧壁龛上方不见带柄器物。两把浅红扶手椅移至壁炉两侧。盖罐在壁炉上，OA 12241 在两者之间。参照 [OA 12302 第二幅图](https://collections.louvre.fr/media/cache/small/0000000021/0000115479/0001113413_OG.JPG)可见左、右薪架，未见炉屏。全景则有 OA 7311 炉屏。两张图署名均为 © 2021 Musée du Louvre, Dist. GrandPalaisRmn / Eric Sander，不据此推定拍摄于同一时刻。
- 1_66 的主体是平面图横坐标 695.1 至 716.1、纵坐标 151.9 至 166.9 的区域，按每图单位 0.65 米约 13.65 × 9.75 米。东、西突出部分分别通 605 厅与 526 厅。照片只覆盖布置家具的部分。三面镜木饰全宽 4.835 米，不能据此把整条北墙缩到这一宽度。[1988 年资料](https://collections.louvre.fr/media/cache/small/0000000021/0000115806/0000198034_OG.JPG)中木饰两侧有通口，不能把今天的壁龛改作历史照片中的门洞。

### 两件高柜的左右次序

[OA 5451](https://collections.louvre.fr/ark:/53355/cl010098650)与 [OA 5452](https://collections.louvre.fr/ark:/53355/cl010115572)的中央门心不同。前者下方为浅色篮状纹，后者有成对相向涡卷。以[两张馆藏图和五张现场照](606-marquetry-sources.csv)对照，将框内区域统一采样为 24 × 40 灰度点。各自去掉平均值，除以自身向量长度后取内积。[十个局部](606-marquetry.csv)均指向相同排列。面向三面镜，左龛为 OA 5452，右龛为 OA 5451。以拍摄正面为准，不使用镜中图像。

十处取样与较接近的纹样相关系数为 0.642 至 0.913，另一件为 0.236 至 0.335。每处连同原点向八邻域平移一像素，90 次比较有 88 次结果相同。两处侧视图的小框较敏感。这些数字描述图像相似程度，不表示统计置信度。旧的馆图观察表仍保留成组记录，单件次序以本次多图比对为依据。

### 尺度与复核

- [尺度读数表](606-scale.csv)含 17 次推算。两件柜的正面图以同样的 82 厘米宽度定标。将灰度阈值在 90、100 和 110 间变动，含架高度约为 183 至 184 厘米，与 OA 5452 的登记高度 185 厘米相近。底部到柜身下缘约为 109 至 110 厘米。OA 5451 登记高 113 厘米，未注测量范围。为含架高度预留约 ±8 厘米的复测余量，研究估计不覆盖原档数据。
- 2014 年正面图中，OA 12300 木饰宽 483.5 厘米，图上跨度 711 像素。两柜门心相对于墙中轴的投影偏移约为 −1.66 米和 +1.71 米。柜体在墙前，暂留约 ±0.20 米。以高 90 厘米的托桌为基准，钟盘中心离地约 2.53 米，暂留约 ±0.15 米。
- 壁炉正面图用 OA 12302 的 357.5 × 167 厘米分别标定纵横向。两向每像素的厘米数相差约 1.3%。推得石板上缘高约 1.28 米，预留约 ±0.10 米。两只盖罐距中轴各约 41 至 42 厘米，各预留约 ±0.05 米。两罐仍按组登记。上述余量为后续测绘预留，未做现场测量。
- 运行 `python -B research/chagoury606.py` 检查观察表。取[来源清单](606-marquetry-sources.csv)中的七个文件，按首列命名放在同一目录。另存 [320 × 480 壁炉正面](https://collections.louvre.fr/media/cache/small/0000000021/0000115479/0001113413_OG.JPG)为 `0001113413_OG.JPG`。安装 Pillow 后运行 `python -B research/marquetry606.py 目录` 和 `python -B research/chagouryDimensions.py 目录`。命令会先核对原图散列，再重算纹样和比例。加 `--write` 可更新对应表格。

### 606 厅场景的取舍（2.80）

场景入口为 `?room=606`，界面中的夏古里厅即 Gilbert et Rose-Marie Chagoury。场景键 `1_66`。平面图主区西北角为坐标原点，正向取东、南，单位米。[点位和碰撞](../src/rooms/chagoury/chagoury.js)与[材质](../src/rooms/chagoury/chagouryFinish.js)分别维护。28 个点位对应 28 条记录，OA 5099 的两个炉架共用一条。V 4080 小桌在 2025 年记录中没有照片，较新的档案增加了一张，已收录。每张档案的署名、图号、像素和哈希见[本地作品图清单](606-plates.csv)。44 张图中 30 张长边 1500 像素，另 14 张长边 427 至 1200 像素。复核用 `python -B research/checkChagoury.py`。

- 三面镜居中放在模型北面，壁炉在左，带钟写字桌在右。摄影覆盖区按约 8.2 × 4.3 米拟合，墙角、整体平移与朝向受限于视野。全厅平面暂留 ±0.8 米，净高取 5.22 米，暂留 ±0.6 米。采光侧的窗帘和分格从镜内倒影推断，窗数和背向部分未实测。南侧步行区保留至两端的通道。窗帘、镜面反射和接触阴影为程序近似，铜像与钟壳结合截面和正面纹理。陈列不能视为三维扫描。
- 西侧以 2021 年厅照为主。两只盖罐和青铜群像只放在壁炉台上。炉屏在正面单件照中移开，在全景里挡住部分炉架。OA 5099 的观察点对准露出的一侧。北墙两柜中心相距 3.29 米，OA 5451 在图录保留 113 厘米，含架几何高用 1.83 米。OA 11029 钟面离地约 2.53 米。东侧 OA 9538 取 2019 年照片，未叠加同一位置早年的陈列。局部家具前后关系约 ±0.4 米，壁面小件高度通常约 ±0.15 米。上述误差均为工作范围，未做统计置信估计。
- 五组共 12 个点支持组内切换。OA 10516 1、2 和 OA 5098 1、2 两组壁灯、OA 11959、11960 盖罐、OA 11807、11808 扶手椅、OA 11945 至 11948 四件窄毯的组内先后未完全确认。OA 11943、11944 门帘在东面只看到一幅，暂未分配藏号。OA 10450 与 10451 托灯架的正反镶嵌次序也未可靠辨出。以上四项和 OA 9538 BIS 饰牌、SN 732 炉背板、OA 12307 6 立柱残件均保留在目录中。OA 10450 复核时标为未展出。

## 605 厅中央红色展柜的历史陈列

[2014 年馆方全图](https://collections.louvre.fr/media/room_image/OO140222.jpg)由 Olivier Ouadah 拍摄，© Musée du Louvre, Dist. GrandPalaisRmn。以 2200 × 1468 像素原幅的左上角为原点，向右、向下为正。[红色展柜逐件对照](605-case24.csv)记录 11 个点的像素坐标、百分比、顶底边缘、方向、藏号及新旧位置。它们共同指向 2025 年的 24 号柜。展柜编号来自[馆藏登记](605-audit.csv)，照片上没有读到柜号。

- 看顶部 [OA 6572](https://commons.wikimedia.org/?curid=141956113) 的蓝旗、马队和绿地，再沿中轴向下，可以看到长颈瓶、[方盘 OA 7791](https://commons.wikimedia.org/?curid=48408168)、带栏杆的书写具和[横盘 OA 3792](https://commons.wikimedia.org/?curid=48532530)。右上盘的放射花枝和圆形徽章可以对照 [OA 3793](https://commons.wikimedia.org/?curid=49506122)。第一图由 Tangopaso 拍摄于 2023 年，为公有领域。其余三图由 Faqscl 拍摄于 2016 年，采用 CC BY-SA 4.0。
- 左右下方的 OA 3847 A、B 只能成对确认。右下深色圆盘 OA 6582 未见单件照，依据五处人物开光的文字说明和直径归为候选，未用它计算标尺。其余十个点位估得每像素 0.682 至 0.774 厘米，中位数约 0.733 厘米。图中红色开口约 230 像素宽，暂按 1.69 ±0.18 米推算。各件距镜头的距离有别，外框和底座需另测。另两条同柜记录 OA 7792、OA 3834 在这一视角下没有确认位置。
- 图中六件在较新的档案里为未展出，包括长颈瓶、方盘、书写具、横盘及一对扁瓶。其余五件仍记在 24 号柜。暂不将整柜的 2014 年陈列作为当下位置。`python -B research/niarchos605.py` 读取本地表核对坐标与尺寸。加 `--photo OO140222.jpg` 可核对原图字节。
- 两幅 2019 年 [唐戈帕索的左侧视角](https://commons.wikimedia.org/?curid=78729346)及[反向视角](https://commons.wikimedia.org/?curid=78729394)（Tangopaso，公有领域）可对照两排独立壁龛、天顶画的方向与黄色背板长柜。文件名中的 37 为旧编号。另一张 [2019 年 2 号柜局部](https://commons.wikimedia.org/?curid=90173428)由 Cheng-en Cheng 拍摄，采用 CC BY-SA 2.0，可独立核查器物在柜中的位置。


[2019 年实景坐标](605-angles.csv)另记 11 处可见细节。两张反向照片中各有一近一远的壁龛，近处可见秋季胸像的赭色披肩与夏季胸像的麦穗冠，远处可见冬季的长须与春季的花冠。四件在较新的档案中均标为未展出。另在 2 号柜的照片中，可辨认 OA 12877 中央大盘及其左右的 OA 1288 盾徽小盘、OA 1284 人物浅碗。OA 1272 位于左下方，流口指向右侧。高处的 MR 2257、2258 两件绿彩扁壶只见一件全貌和另一件局部，暂不区分左右。六条复核位置仍在 2 号柜。运行 `python -B research/niarchos605.py --angles 目录` 核验三张 500 像素宽实景图，文件名用 Commons 编号加 `.jpg`。这些 605 厅记录用于后续建模，尚未作为新展位开放。

### 605 厅前排与中柜的独立尺度

[十三项读数与估算](605-scale.csv)分别用 OA 2611、OA 2610 以及 24 号柜器物在 OO140222 中的投影定标。两尊胸像含座分别高 219.5 与 219 厘米。前排两龛轴距约 4.87 米，暂留 ±0.25 米。照片里两组内侧竖框之间约 2.15 米，因深度差暂留 ±0.30 米。前排外沿高约 3.53 米，中央展柜外沿高约 3.68 米，两项暂留 ±0.30 米。两道上檐延伸线相交的纵坐标为 705 像素。用两处不同尺度从地面反推，取景高度分别约 2.55 和 2.60 米。这两个数值仅用于图像复核。运行时保留原有 1.65 米眼高。

蓝色展室左边[瓶花画 INV 4464 bis](https://collections.louvre.fr/ark:/53355/cl010060290)含框高 251 厘米。以图中画框右端到消失点的水平距离估计，若相机约在中线上，横向净宽约 13.05 米。厅图 1_68 的南北跨度约 13.91 米。结合右侧窗洞暂按面向西方假设，仍需对照天顶与周边门洞复核。以上尺寸不得用于确定未入镜的展柜。


### 605 厅场景取舍（2.81）

- 一号层平面图 1_68 的主矩形取图面 (719.3, 143.3) 至 (742.9, 164.7)。按每单位 0.65 米推得 15.34 × 13.91 米。将 OO140222 取景方向解释为朝西，右侧窗为北侧，左墙的花卉画配作 INV 4464 bis。从西北角量起，南侧门轴在横坐标 5.46 与 12.48 米，东侧门轴在纵坐标 5.07 与 10.27 米，西侧通道轴在 10.14 米。图上的连接带也属于步行区域。图面套合误差估计约 ±0.9 米。
- 两列壁龛中线在纵坐标 4.52、9.39 米。把秋冬一面置于东侧，春夏一面置于西侧，两对的进深、侧柜厚度和柜列间距由照片透视及步道推定。四季胸像底座的建模高度取 1.38 米，冬、秋采用同组春、夏的台座高度。Nicolas Fouquay 的胸像正面及台柱分别采用馆藏细部照和成组照。胸像背面、器物侧面及背板按轮廓补形，并非三维扫描。壁龛宽度包含边线与叠檐。
- 红柜中心取 (7.14, 6.955) 米。柜内饰物在原幅中的位置按 (1108, 1060) 为柜底中心、每像素 0.733 厘米换算，局部偏差初估 ±6 厘米。前后方向、背托、玻璃深度和高光为估计。OA 3847 A 与 B 配作左、右，顺序仍需单独的实景证实。OA 6582 的候选盘缺单件照，未投入三维陈列。2 号柜虽有局部图，整柜相对厅墙坐标仍不确定。厅照里出现的其他未核实作品、两侧柜内陈列与后期换展单件都没有补画。
- 天顶画 INV 20030 的馆方尺寸字段空白，按图像宽高比投影约 7.24 × 8.14 米，檐口约高 6.3 米、天顶约高 8.1 米，竖向误差初估 ±1 米。此处的窗数、顶棚线脚、天花饰样、木地板分缝及照明分布由实景推断。所有误差是后续复测的工作估计，没有测绘置信区间。
- 2025 年 6 月快照中的 368 个 ARK 全部保留。16 件进入场景，其中四季胸像和 6 件柜内展品在复核档案中标为未展出。其余 352 条只作目录展示。八条无单件图记录的 ARK 见 [图像校验](checkNiarchos.py)。[图片台账](605-plates.csv)包含 360 张主图和 14 张附图。馆方较小版本用于目录，详图和成组照采用实际可用的 large 或 original 版本。


## 604 厅红墙与蓝墙的陈列证据

[27 份复核档案](604-audit.csv)的较新位置均为 non exposé。[六张实景中的二十处观察](604-angles.csv)记录的是 2019、2023 和 2025 年的陈列，部分单件重复出现。不同拍摄日期不能合并视作一次现场调查。

- [2019 年 3 月 29 日全景](https://commons.wikimedia.org/?curid=78729251)由 Tangopaso 拍摄。文件题名含 604，说明中另有旧称 Room 36。红墙上可见《忒修斯与马拉松公牛》OAR 67，地面为 OA 5034，前桌的菱形贴花及鎏金弯足与 OA 6600 对应。中央青铜群像 OA 6528、蓝墙处的时钟 OA 10537 和斗柜 OA 10454 还见于 2025 年 1 月的近照。
- [2023 年蓝墙处书桌 OA 5521](https://commons.wikimedia.org/?curid=141638163)为 Shonagon 拍摄的 CC0 照片。画面里还有 OA 5522 的上部及被遮挡的下部候选。2025 年[炉前铜饰](https://commons.wikimedia.org/?curid=158454231)、[群像](https://commons.wikimedia.org/?curid=158648591)、[斗柜](https://commons.wikimedia.org/?curid=158517347)和[时钟](https://commons.wikimedia.org/?curid=158587611)均由 Tangopaso 拍摄。Tangopaso 的五张照片为公有领域作品。
- [墙面透视换算](604-wall.csv)只适用于红墙上的点。取 1280 × 960 图中挂毯的四角 (228,21)、(864,238)、(855,613)、(221,660)，由档案中 712.5 × 431 厘米和 705.5 × 420 厘米两组读数分别求投影变换。毯右缘到门框近边约 1.44 至 1.46 米，门框外缘横跨约 2.08 至 2.10 米。这一范围仅表示尺寸选取对结果的影响。门框离标定矩形较远，透视误差会在外推时放大。门框宽度不用于覆盖[馆方图上四处通道](601-622-passages.csv)的宽度。
- 斗柜、靠墙桌和椅子在红墙之前，地毯又处在不同平面。它们的取样中心只表示图中可辨认的部分。MR 3438 与 MR 3439 的左右顺序，单件照片缺失的 OA 5090，蓝墙与红墙的准确分界均待补证。早于 2014 年改陈的[2010 年照片](https://commons.wikimedia.org/?curid=11461606)仅作对照。
- 用 `python -B research/cressent604.py` 检查档案、投影变换与表格的一致性。另加 `--photos 目录` 可核对照片的字节摘要和原始像素，文件名取 Commons 页面数字编号与 .jpg。2.81 版将这些点用于核查，尚未把它们作为三维展位。

- [27 件作品的中英文导读](604-readings.csv)与馆藏号、法文题名和原始档案一一对应。条目只描述作品本身。档案中的历史与当前展位分列在核对表里。

### 604 厅的历史陈列模型与复查

2.82 版按一层图 1_69 建立陈列。图中边界约从 (719.3,169.1) 到 (745.9,179.1)。按一图单位约 0.65 米换算，长宽约 17.29 × 6.50 米，局部尺度误差暂估 ±0.9 米。南墙两端的图上纵坐标相差 0.2 单位。饰面取最靠内墙线并预留薄层，陈设相应内移 11.6 厘米。按[通道表](601-622-passages.csv)，北侧两门间的连续墙段只有约 4.29 米。南侧两门之间约 9.88 米，可容纳 7.125 米宽的挂毯，所以选南墙作为悬挂面。此朝向属于推断。

- 参考[2016 年 OAR 67 第二幅照片](https://collections.louvre.fr/media/cache/large/0000000021/0000101489/0000868729_OG.JPG)校核两柜一桌的相对顺序。柜面、抽屉、雕像和时钟以馆藏照片按轮廓映射。抽屉背面、腿足深度、黄铜反光及椅背织物为近似。靠墙桌 OA 5090 的整件照片缺失，2025 年快照保留了[石面局部照](https://collections.louvre.fr/media/cache/large/0000000021/0000113573/0000319719_OG.JPG)。桌身使用 OAR 67 第二幅照片作正面参考，单件档案展示原始石面照片。
- 地毯长宽据档案取 9.35 × 3.90 米，抬高约 0.13 米。桌柜平面中心误差暂估 ±0.5 米。西端红蓝区域分界取距西墙约 2.07 米，误差暂估 ±1.2 米。蓝墙的书桌朝向、文件架与下座的关系，以及两只仿古瓶的对应顺序仍待更完整的现场照片核实。书桌和柜体之间留出约 6 厘米供检查模型交叠，此距离不代表实测。红色椅子仅作环境陈设。
- INV 6551 以馆藏画幅 10.60 × 5.50 米投影在约 7.1 米高处，天顶高度误差暂估 ±1 米。檐口、装饰浮雕和灯位依实景推算，光照与地板反射由着色器模拟。这些偏差是复测时的工作估计。
- [33 张图片](604-plates.csv)含 27 张主图和 6 张附图。25 张长边达 1500 像素，其余保留可取得的 650 至 1248 像素版本。16 件提供观察点，11 件只可从本厅目录查看。`python -B research/checkCressent.py --registers` 可校对本地图片、图片署名、导读、展位及候选清单。

## 603 厅花神系列挂毯与家具

[2018 年 4 月 6 日全景](https://commons.wikimedia.org/?curid=68365358)、[当日的天顶画](https://commons.wikimedia.org/?curid=68365383)及[2025 年 1 月 10 日的卡拉卡拉胸像](https://commons.wikimedia.org/?curid=158386601)均为 Tangopaso 拍摄的公有领域照片。两次照片中的胸像与背景花环相符。不同年代的照片分别取样。

- [14 处实景记录](603-angles.csv)涉及 13 个候选馆藏号。面对挂毯时，从左到右为 OA 10444《秋千》、OA 11327《花神的凯旋》、OA 10443《托花篮的小爱神》。[九组投影复算](603-wall.csv)以三件作品依次标定。取中央幅 3.355 × 3.225 米时，左右幅宽分别估得 2.681 与 2.442 米，档案宽度分别为 2.685 与 2.470 米。把右幅作为基准再换算最远的左幅时，宽度偏差约 27 厘米。局部吻合不能推及整墙，更不能直接推算墙前家具。
- MR 1693 位于中央挂毯下的 OA 5049 上。两件矮书柜、两把皮面扶手椅和两张书桌仍需判定对应馆藏号，记录中保留成对的候选编号。未把窗边另一幅挂毯、地面花瓶或桌上小展罩内的摆件指认为这 19 件中的其他藏品。
- [19 份中英导读](603-readings.csv)与[档案复核](603-audit.csv)、[图像索引](603-images.csv)对应。复核位置均为未展出。复核图像数从 120 增至 122，新增两项归属天顶画 INV 4101。2.83 版在场景中设置 13 个单件入口，6 件仅收入档案。[离线图像核对表](603-plates.csv)按馆方复核图序收录全部 122 张图片。
- `python -B research/bavaria603.py` 检查导读、图片顺序、照片标记与几何换算。用 `--photos 目录` 可复核原始取样图。全景取 1280 × 960 的 main603.jpg，另两张取宽 500 像素的 68365383.jpg 和 158386601.jpg。

### 603 厅桌柜离墙距离试算

[家具平面位置试算表](603-depth.csv)单列家具的中心位置、横向范围、纵向范围和触及墙面约束的次数。原点在中央挂毯左下角，面对挂毯时向右为横向正值，离墙进入室内为纵深正值。表中坐标尚需与分层图对齐。

1. 从[全景元数据](https://commons.wikimedia.org/w/api.php?action=query&pageids=68365358&prop=imageinfo&iiprop=metadata%7Csize&format=json)读取 Canon PowerShot G15 的焦距 6.1 毫米、水平方向感光面分辨率 2816000/293 像素每英寸、原始宽度 2816 像素。换算至 1280 像素宽的取样图，焦距约为 1049.15 像素。假定主点居中、像素正方形，忽略镜头畸变。
2. 用三幅挂毯的首组实测长宽和十二个角点联合拟合相机位置、朝向和左右两幅挂毯的高度及横向位置。水平与垂直分量合计的均方根残差约为 2.30 像素。该值只描述墙面拟合。
3. 桌面和柜顶分别建水平矩形，长宽高取自馆藏。两张书桌的长轴推定垂直墙面，柜门及靠墙桌的正面推定与墙面平行。框选可见角点并令家具后沿留在墙前。中央挂毯底边到地板的距离按踢脚线下沿估计，取 1.15、1.22、1.30 米。书桌所在展台高度取 0、0.10、0.15 米。焦距在标称值上下各变动 3%。成对候选分别计算，合计 153 次拟合。
4. 靠墙桌中心距墙约 0.68 米，参数变化时为 0.38 至 1.00 米。右柜的 18 次试算中 12 次触及后墙约束。远书桌只取到两个角点，横坐标变化超过两米。上述范围只反映这些假设造成的变化，未计入取点误差、墙体偏角、家具旋转和画面裁切。不能将试算的中心直接作为核定展位。

装有 NumPy 和 SciPy 的环境执行 `python -B research/bavariaDepth603.py` 即可重算。`--write` 会更新记录。

### 603 厅历史陈列的建模边界

- 以馆方平面图横坐标 722.7、纵坐标 179.3 的位置为局部原点，沿图纸向右和向下为正。图上外接框约 15.08 × 9.36 米。墙面内缘按斜墙两端取近似值。两侧各留两处[通道](601-622-passages.csv)。照片左侧为窗，结合平面边界将挂毯放在北墙。朝向和窗口宽度都需更多照片确认。
- 主挂毯中心横坐标 7.74 米，下缘离地暂取 1.22 米。家具相对坐标参考试算区间，另留出足够的净空。靠墙桌横向对齐挂毯中轴。成对书桌、书柜、扶手椅均用组内切换保留两个馆藏号。当前左右或前后次序只便于浏览，不作为固定定位的依据。
- 天顶画档案未列尺寸。暂按照片画幅比例及檐口内缘估计为 10.94 × 5.48 米，高度约 7.1 米，标高误差按 ±1 米保留。未把估计值加入作品尺寸。天顶四边饰带取自实景的局部映射，沿未入镜一侧延展。窗帘褶皱与贴金装饰仅表现主要构造。
- OA 5432 BIS A 只在前景露出局部，中央图案在实景中被遮挡。按 8.90 × 4.90 米、蓝底卷叶边饰及历史厅号暂配，展台边界亦待复查。MR 1693 高 53.5 厘米，连底座 64.5 厘米。侧后轮廓依据正面投影，尚缺多视角扫描。
- `python -B research/checkBavaria.py --registers` 比对 19 份中英文说明、图像、厅号和定位状态。投影和尺寸分析保存在研究资料中。

### 601 和 602 厅历史墙面的初次标定

[三张实景的 21 个取样点](601-602-angles.csv)及[四组同墙比较](601-602-wall.csv)取自 Tangopaso 的 2019 年公有领域照片。`python -B research/royalWalls.py` 可校验登记表，另加 `--photos 目录` 可核对以 Commons 数字编号命名的三张 960 × 720 取样图。

- 601 厅在 OA 5703 两侧各有一幅窄挂毯。以其 4.40 × 3.61 米为参照，左右幅宽度估计为 1.568 和 1.515 米，高度估计为 3.870 和 3.621 米。左 OA 11940、右 OA 11941 是按尺寸差提出的候选，纹样相似，尚未据此确定顺序。两面墙前各有一张照片拍到 MS 159，按一件对待。
- 602 厅采用 INV 7492 的矩形外框 2.450 × 3.395 米，顶部徽饰不取点。以左 OA 5403、右 OAR 446 比较，宽度相差约 12 和 9 厘米。右幅接近画面边界，下角作小范围外推。画框厚度、透视与取点误差仍需复核。未将地毯与窗下家具直接套用墙面变换。上述点尚未作为三维展位。

[601 厅的 20 份导读](601-readings.csv)及[602 厅的 44 份导读](602-readings.csv)按馆藏编号与 ARK 对应。`python -B research/royalWalls.py` 同时检查法文题名、两种导读、原始档案地址及新旧图序。两厅的复核记录合计 381 张图，较 2025 年快照多三张，均来自 602 厅。导读在此阶段仅供资料复核。

- 601 厅的 OA 6626 和 MR 3262 后来均标在黎塞留馆 519 厅。其余 18 件的复核记录为未展出。
- 602 厅的 MR 3322《白昼》与 MR 3321《夜晚》后来均标在拿破仑大厅临展区。其余 42 件的复核记录为未展出。成对家具须结合正反镶嵌方式和相邻物件判断，不能直接按馆藏号排序。

### 602 厅肖像墙前与窗间家具

[2019 年 1 月 16 日的实景原图](https://commons.wikimedia.org/?curid=76112192)由 Tangopaso 拍摄，已进入公有领域。[局部取样表](602-details.csv)按 2816 × 2112 像素记录 15 处陈设，另附原图摘要、占画幅百分比、馆藏号和候选 ARK。[七件家具中心的试算](602-depth.csv)以 INV 7492 矩形画框左下角为原点。面对肖像，横向向右为正，纵深指中心距画框平面的前向距离。正角表示椅面朝画面右侧转动。

1. [相机元数据](https://commons.wikimedia.org/w/api.php?action=query&pageids=76112192&prop=imageinfo&iiprop=metadata%7Csize&format=json)给出 Canon PowerShot G15 的焦距 6.1 毫米及感光面分辨率 9610.92 像素每英寸。折算为 2308.13 像素，假定主点居中，忽略镜头畸变。重新取画框和两幅挂毯的十二个角点，右幅最右下角略作外推。用三组实测长宽同时解相机姿态及挂毯安装位置，坐标分量均方根差为 7.43 像素。
2. 两柜及长椅按平行墙面拟合。以 TL、TR、TRB 表示柜顶的前左、前右、后右角，C 表示靠背顶端，L、R、B 分别为左前足、右前足、右后足。座椅按靠背顶端距后缘 5 厘米、后足距后缘 10 厘米试算，前足向内偏移按 3.5、5.5、7.5 厘米取值。结合踢脚线、柜顶和柜足，将画框底边到承托面的高差取为 1.25、1.30、1.35 米。焦距再取标称值的 97%、100%、103%。每个候选编号独立计算，共 567 次。标称值采用中间一组参数，按候选结果取中位数。
3. 长椅横坐标约为 1.23 米，与肖像中心相差约 1 厘米。外侧两把椅子向内斜放，左转向约 +29°，右约 −43°。右椅的标称中心纵深约 1.84 米，试算介于 1.32 至 2.41 米。左柜的 54 次试算中有 37 次触及后墙约束，离墙距离不确定。范围只描述上述假设的敏感程度，未包含取点、遮挡、画框前凸与镜头误差。各组座椅及书柜仍待确认具体编号。
4. 窗下桌与小箱只记录像素位置。卧像及胸像高座按组保留候选。地面前景地毯的图案及轮廓与 GMT 2026 图录不吻合，暂不编号。

安装 NumPy 和 SciPy 后运行 `python -B research/royalDepth602.py` 可在本地重算。加 `--photo 原图路径` 可校验实景摘要，配合 `--write` 更新两张表。

### 602 厅两面墙的交叉复核

[墙角实景取样表](602-corner.csv)基于同一原图。使用肖像墙的相机解，设窗墙与其垂直，取墙角上、中、下三个高度分别求交。按焦距浮动 3%、家具前缘相对试算面浮动 10 厘米，共比较 27 组条件。表中每一行的坐标为该条取样线段的中点。桌前缘与箱前缘的起始偏移按桌心落在窗墙平面前约 4.5 厘米估算。可用 `python -B research/royalCorner602.py` 复核。

- 以[馆方图区](601-622-passages.csv)的 1_72 西北角为基准，602 厅外接范围约 15.08 × 14.30 米。南、北两侧各有两处通道带，中心距西缘约 1.37 和 13.91 米。面对肖像时左侧是两扇窗，左角有带出口标记的门。以窗墙在西侧为假设，将肖像墙暂配北侧。右门未入镜。照片没有可读的相邻厅号，南北朝向仍需反向视图。
- 重新提取门框内外缘，上方外宽约 1.95 米，内宽约 1.49 米，右侧内高约 2.81 米。[图区接合处](601-622-passages.csv)较宽的 2.86 米只表示平面上的连续区域。照片中门的轴心距左墙约 0.99 米，与西侧通道轴心相差约 38 厘米。
- 两扇窗的中心分别距转角约 2.06 和 8.80 米。窗间高柜的前脸中心约在 5.53 米处。OA 5441 档案提到后配底座。照片含底座的估高比档案高约 48 厘米，估宽大约 13 厘米。对应关系仍需补证。窗下桌面约宽 1.18 米，与 OA 10492 相差约 2 厘米，箱面约宽 54 厘米，比 OA 11852 窄约 5 厘米。两者中心距转角均约 8.84 米。
- 拟合相机到肖像墙的法向距离约 17.15 米，大于图区纵深。拍摄点是否落在相邻通道、画框凸出量和未校正的广角畸变都可能影响结果。取样表的上下限仅描述所选参数，不能将摄影视点直接当作展厅内的行走位置。

### 602 厅对墙、天顶和地毯

依据[复核清单](602-audit.csv)和[图像比对](602-images.csv)区分历史陈列与后续馆藏状态。模型原点是馆方一层图 291790 西北角，局部坐标 x 向东、z 向南。平面外框 15.08 × 14.30 米，套用平面图比例和墙厚的系统误差估计约 ±0.9 米。肖像墙暂置较北一侧。四个门洞采用约 1.49 × 2.81 米的净开口，四条通道轴线由[图区接缝](601-622-passages.csv)确定。室内护栏适度内缩以保留环绕通道。对面门洞、第二面窗墙和护栏的精确退距仍待实测。

- [MOSSOT 2014 年正面照片](https://commons.wikimedia.org/?curid=33528783)中，OA 5397 挂毯的左右边在 960 像素宽的工作图上约为第 86、874 列。按馆录宽 7.78 米换算，每像素约 0.987 厘米。两高足柜及中柜按该比例得到的横坐标分别为 11.193、3.976 和 7.520 米，与场景相差约 2 至 3 厘米。未修正柜身凸出和镜头畸变，这个差值只检验横向相对顺序及大致间距。挂毯下缘依照柜高估计约 0.26 米，柜身离墙位置约有 ±0.4 米不确定性。
- 2019 年 1 月 20 日 [Sandra Soster 的照片](https://commons.wikimedia.org/?curid=122599317)同时记录挂毯、天顶和两件双抽屉斗柜。2014 年的正面照片缺少这对斗柜。面对挂毯左侧一件的黄铜地、中央圆章与 OA 5478 近似，暂置于 x 9.31 米，编号信心低于高足柜。右侧无可靠编号，未复制左件。VMB 932 以侧面圆章、中门和抽屉分布复核。OA 5469 上柜为 93.7 × 42.7 厘米，底架为 101 × 51.5 厘米，碰撞占地取外侧尺寸。
- OA 5469 与 OA 5468、OA 5459 与 OA 5465、OA 12179 的四把椅子只确认组内相对位置。每件档案仍用各自的独立馆图。OA 5465 拍摄时开门，模型闭门面参照同对另一柜的轮廓并调暗，背面和台面分别取自自身第 9 和第 11 张图。另一侧高柜、钟、半身像及底座在照片中有遮挡，分件身份待核。
- 天顶画构图与 INV 2628 相符，照片中可辨八角金框、人物、云层和四角红色装饰板。馆方记录 65 × 54.5 厘米不能直接作为这个建筑构件的尺寸。保留馆藏字段，隐去游客作品页的冲突尺寸。场景采用约 7.1 米顶高、9.12 米画框内跨，按现场照片与相邻檐口估计，各约 ±1 米，旋转方向待复核。
- 现场中央地毯与 GMT 2026 的纹样和轮廓不同。地毯台约 4.84 × 6.27 米，按两边通道实际可走宽度收敛，约 ±1 米。取 [Cheng-en Cheng 的侧照](https://commons.wikimedia.org/?curid=90173429)中北半幅，以 (190,370) 为裁切原点，在 (48,52)、(440,19)、(764,91)、(98,218) 四个角之间投影。以中央团花为轴对称补足缺失部分，沿用 [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)。此环境纹理不对应虚构馆藏条目。
- [复核点和来源](602-return.csv)可用 `python -B research/royalReturn602.py` 重新验证。`python -B research/checkLouis.py --registers` 按 ARK 查验四十四条介绍、图序和三百零九张本地馆藏图。本文中的偏差、编号假设与制作记录不进入作品导读。


### 601 厅两张现场照片的联合定位

本节记录 2.85 版 601 厅的定位依据。[72 张馆图核验表](601-studio.csv)含 20 件藏品的实际取图地址、图序、署名、尺寸与 SHA-256。工作图目录按 `601-audit.csv` 从 0 起的行序和从 0 起的复核图序命名为 `行序-图序.jpg`，同名 `.link` 存馆图地址。`python -B research/royalStudio601.py 工作图目录` 逐张核对。原图中有 18 张长边 1500 像素，其他主图长边 1024 和 935 像素。

#### 标定办法

- Tangopaso 的[照片 A](https://commons.wikimedia.org/?curid=78729180)和[照片 B](https://commons.wikimedia.org/?curid=78729201)均为公有领域图片。2019 年 3 月 29 日 10 时 31 分 12 秒和 23 秒摄于同厅。两张原文件均为 2816 × 2112 像素，使用同一台 Canon PowerShot G15。依据 EXIF 焦距 6.1 毫米、焦平面分辨率 9610.9215 像素每英寸，折算到 960 × 720 工作图的初始焦距为 786.864 像素。
- 取 B 中大挂毯所在平面与两图共有窗墙在地面的交点为原点，沿 B 挂毯向右为 x，向上为 y，朝 A 挂毯为 z。各自用 OA 5703 与 GMTT 95 1 四角求出初始视角。联合优化共用焦距、两个视角、四根柱的位置、墙角、同一只 MS 159 珠宝箱的中心及其玻璃展柜的落点。B 中展柜被画幅下边切断，仅约束柜底低于下缘。柜底在 A 图的中心取 (720,635)，取样点受玻璃反射和棱线遮挡影响。
- [五组试算](601-depth.csv)中，偏向图上两墙间距且仅使用珠宝箱中心，预测柜底偏高约 35 像素。加入柜底后两幅挂毯角点的分量均方根差约 0.93 和 1.70 像素。但间距估计为 8.31 米，超过馆方图 291789 按 0.65 米每图单位换算的约 7.48 米外框。测试改变挂毯高度、柱座高度与相机焦距，结果仍为 8.10 至 8.31 米。像素拟合好并不能证明绝对尺寸准确，墙厚、焦距、畸变和挂毯下垂都会影响结果。先保留两套数据，勿据此移动 602 厅相邻门洞。
- [17 件陈设的坐标试算](601-furniture.csv)表内距墙数值以各自挂毯平面为准。A 图面向蓝地盾徽，B 图面向枫丹白露接见场景。圆桌以馆录直径 144.3 厘米拟合台面轮廓，再用 MR 3262 群像顶端交叉核对。盖瓶用底座、器底和顶端估高。三只高座瓶与右侧漆柜的离墙距离达到计算下界，真实间隙仍不明，表中的上下限只反映四种参数变化。MR 1084 试算的最小离墙值甚至小于器身半径，不能直接作为模型位置。
- [MR 1084](https://collections.louvre.fr/ark:/53355/cl010305724)和[MR 1087](https://collections.louvre.fr/ark:/53355/cl010305725)的馆照各带一部分相邻狭长挂毯，分别位于 A 图左、右。MR 1088 与 MR 1089、两只 MR 2845/2846 及两只 OA 12441 仍有顺序歧义。B 图右侧漆柜的松枝、横长锁板、铰链与 OA 5474 馆照相符，左柜局部被桌子遮挡。两张照片没有显示 OA 12111 两扇门的绘画面，不能凭尺寸把它们装到相邻通道。
- [INV 2627](https://collections.louvre.fr/ark:/53355/cl010060551)的全景上边是持秤红裙人物，下边是绿色衣裙人物，分别与 A 和 B 中长墙上方的 [INV 4685](https://collections.louvre.fr/ark:/53355/cl010061042) 画面对应。它们分属中心顶画和周边寓意人物。暂不按馆录 65 × 54.5 厘米把中心图放大铺满顶面。

在安装 NumPy、SciPy 和 OpenCV 的环境中依次运行 `python -B research/royalDepth601.py`、`python -B research/royalFurniture601.py`。前者可加 `--photos 目录`，使用 `78729180-original.jpg` 和 `78729201-original.jpg` 核对 EXIF 来源文件的哈希。加 `--write` 会刷新相应 CSV。


#### 模型坐标与复核

- [定位表](../src/rooms/histoire/histoire.js)中的场景原点取图上 (722.7,216.1)。横坐标在照片坐标基础上增加约 0.58 米，按两面挂毯相对厅宽的平均居中位置放置。B 挂毯的局部 z 取 0.679 米，A 取 7.205 米。珠宝箱以 4.835 / 8.306 的比例从 B 向 A 推算，箱心距地 1.074 米。靠墙物优先保留各自的离墙距离，柱座、瓶座和漆柜留出半径及墙面间隙。两张照片中未出现东墙全貌，东墙未安排新增展品。
- [展厅与弧面](../src/rooms/histoire/histoireScene.js)用 A、B 和馆图分别推定，弧面共同指向 INV 4685。[展品几何](../src/rooms/histoire/histoireObjects.js)中四柱的底座与柱身分别取馆录带附件和不带附件之差。盖瓶的螺旋刻槽和耳部根据正面轮廓近似。群像只有正面图像，剖面厚度及背面未经测绘。参见[逐图离线记录](601-plates.csv)。
- 在项目根目录运行 `python -B research/checkHistoire.py --registers`，核对 20 个馆藏号、72 张图片、逐图署名和双语表。`node --test tests/histoire.test.js` 在每个观赏点对准星发射射线，检查最先命中的不透明表面，并从单一网格起点检查三条通道和所有到达点。`node research/sullyWalk.mjs` 和 `node research/sullyWalk.mjs --decorative` 检查公共区及相邻展厅的连续步行。

### 609 厅尼古拉与西蒙娜·兰道厅的展柜考证

#### 1 号柜的绘图与测量仪器

用[馆藏号与展柜对照表](609-audit.csv)筛出 2025 年 6 月明确属 1 号柜的 33 件，复核位置仍相同。逐件比较[馆方图录](609-images.csv)和 Rama 于 2019 年 7 月 12 日拍摄的[整柜原图](https://commons.wikimedia.org/?curid=86222734)、两幅成组照片、22 幅局部图。部分局部图裁自同一底片，不能算作独立拍摄的第二视角。

- [逐件定位表](609-case1.csv)以 3276 × 5125 像素的整柜原图左上为起点，横向朝右、纵向朝下。按等比例缩小到 760 × 1189 的图人工选点并换算回原图。读点误差约为原图 ±15 像素，局部反光和玻璃框遮挡会增大误差。点取在器身、铰链或同套盒内的一个部件上。二维照片无法单独确定进深。
- 20 件可比对局部图和馆图。另有 5 件按右扇轮廓初判，缺少可辨馆藏号的局部照。余下 8 件不填坐标。左扇 11 至 22 号的先后顺序可在[第 3621 张](https://commons.wikimedia.org/?curid=86260106)和[第 3620 张](https://commons.wikimedia.org/?curid=86260071)看清。三件琴形分规由左至右为 OA 10819、10821、10820。
- [左上层板 8 号](https://commons.wikimedia.org/?curid=86231961)的图片标题写作 [OA 10807](https://collections.louvre.fr/ark:/53355/cl010112706)。照片上端带旋钮，脚端内弯，形态更接近 [OA 10805](https://collections.louvre.fr/ark:/53355/cl010112669)。整柜小图中两件竖笔纵向约 90 像素，馆录长 15 至 16.6 厘米。8 号纵向约 168 像素，粗估长 28 至 31 厘米，未校正前后层次和脚部张角。两件三脚规馆录分别长 16.5 和 29 厘米。保留标题冲突，不将 8 号强行分配给任一档案。
- [58 项图像索引](609-case1-sources.csv)逐项列出来源页、原署名、所查版本网址、像素与 SHA-256。Rama 的照片按 [CC BY-SA 3.0 FR](https://creativecommons.org/licenses/by-sa/3.0/fr/) 标注。馆方图像沿用各自条款。索引只记录引用资料。此批候选均未算入可交互数量。
- 在项目根目录执行 `python -B research/landau609.py`，离线核对 33 条档案、图序、照片标题与各坐标。加 `--write` 可重算 CSV。加 `--photos 目录` 校验 25 张现场图的文件指纹，整柜文件名取 `86222734-original.jpg`，其余按索引号加 `.jpg` 命名。

#### 4 号柜的光学仪器与磁石

- [逐件定位表](609-case4.csv)和[23 项图片依据](609-case4-sources.csv)对照 Rama 在 2019 年 7 月 12 日的[整柜照 3556](https://commons.wikimedia.org/?curid=86295533)及[另一视角 3555](https://commons.wikimedia.org/?curid=86295524)。照片旧名写作 Room 41。对照[卢浮宫 609 厅照片](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/MO140949.jpg)中大钟右侧的螺旋器、方格板、木箱及显微镜，结合 9 条馆方柜号复核。馆方照片署名为 © 2014 Musée du Louvre, Dist. GrandPalaisRmn / Antoine Mongodin。
- 在 3556 的 960 × 1402 图上，从左上向右、向下读取。人工取点约 ±5 像素，视角移动时不可直接照搬。右扇中层有立式棱镜与横放的包头棱镜，右端有三件磁石。下层左扇三件显微镜的观察方向和展开状态不同。右扇下层的 OA 10573 被柜框挡住，以绿色台座定位，用 3557 至 3561 的局部图比对镜筒和木箱。
- 6 件有逐件局部照及馆图。另两件小磁石 OA 10775、OA 10776 的位置按[合照中的形状](https://commons.wikimedia.org/?curid=86299687)和馆录高度推断，合照标题只给出 OA 10774，保留为候选。
- [HG 983,003,0004](https://collections.louvre.fr/ark:/53355/cl010436412) 两次馆录都没有照片。Rama 的[立式棱镜照片](https://commons.wikimedia.org/?curid=86299779)以点号分隔同一编号，777 × 817 像素，题名与陈列形式相合。该局部图来自同一幅 3556，许可为 [CC BY-SA 3.0 FR](https://creativecommons.org/licenses/by-sa/3.0/fr/)，不计入馆方图片数。
- 上述 `landau609.py` 命令同时复核两柜。加 `--photos` 时目录内还应有本柜 15 幅照片，都使用索引号加 `.jpg` 命名。合计 40 幅现场图和 41 幅馆方首图。

#### 展柜局部比例

运行 `python -B research/landauScale609.py` 重算[测段表](609-scales.csv)。同一物件的盒与器身分别取馆方尺寸。表内像素对应表头所示的缩小测图，不能与定位表的高分辨率坐标混用。

| 展柜 | 测段 | 每厘米像素中位数 | 测段范围 | 推算用途 |
| --- | ---: | ---: | ---: | --- |
| 1 | 7 | 5.602 | 5.567 至 5.776 | 左扇三件琴形分规与两支竖笔为主要依据。只取这五段中位数也是 5.602。右扇两件用作交叉核对。 |
| 4 | 5 | 5.278 | 4.896 至 5.936 | 前后排有明显尺度差异。镜筒、木盒靠后，矮台小件靠前。 |

1 号柜左扇在中部约宽 270 像素，对应约 48 厘米。4 号柜左扇同一部位约宽 236 像素，按前后排尺度约为 40 至 48 厘米。开口与仪器不在同一平面，且斜拍会使宽度缩短。这些数只用于粗查比例，不能当作柜体实测值。取点两端各差 2 像素时，54 像素的短测段仅此一项就可能相差约 7.4%。

#### 609 厅作品导读与安装记录

[中英文导读](609-readings.csv)覆盖六柜 113 件和只注明展厅的 6 件。依据为各条目所列卢浮宫馆藏页的题名、材质、器形描述、铭文及所附图片。OA 5165 与 MR 407 分别著录木雕桌座与镶石桌面。书斋木饰 OA 12446 作为一组。挂毯 OA 5117 和日晷 OA 10706 的记录不含墙面或柜号。所有条目均已接入导览的中英检索。运行 `python -B research/landau609.py` 会同时检查 119 个双语条目的馆藏号、ARK、法语题名、馆藏链接和文字重复情况。


- 平面取 1_74 区，图上横向 763.3 至 775.1，纵向 153.1 至 161.9。依项目导览图换算每格 0.65 米，外框约 7.67 × 5.72 米。北门与南门均靠图东侧。将 [2025 年 3 月的桌座照片](https://commons.wikimedia.org/?curid=162913228)所示格栅和一侧通道对齐门位，暂把格栅墙设在东侧。[2016 年的钟柜](https://commons.wikimedia.org/?curid=50508996)及馆方 291797 照片支持钟左为 3 号柜、右为 4 号柜，右转经过斜角镜后见相邻展柜。书斋护墙板 OA 12446 的两张馆图可补足柜扇与门楣。未取得带方位的测绘图，钟墙朝向、柜列延伸和各墙绝对位置需继续核实。
- [本地坐标](../src/rooms/landau/landau.js)以图上西北角为原点，x 向东、z 向南。层高 3.21 米、玻璃面距柜背约 35.5 厘米和书柜间的开间取自图像比例。外框读点按每端 ±0.2 格估计时，单边长度可有约 ±0.26 米读数误差。未计入底图比例、门洞和透视的系统误差。1、4 号柜的换算分别取每像素 1.76 和 1.83 毫米，与[尺度表](609-scales.csv)的中位估计相差约 1.4% 和 3.4%。各层深度及套匣内的零件摆法为近似。选择点优先设在铰链、器身或底座，个别点为避开窗框做过调整。
- [装饰与陈列](../src/rooms/landau/landauScene.js)以木饰原图取局部，镜面用柜室包围盒和实景照片估计反射。2、3、5、6 号柜用整柜或局部实景辅助表现，锁孔与铜牌指向历史柜号。1 号柜 20 件和 4 号柜 7 件建有[可选模型](../src/rooms/landau/landauObjects.js)。创世钟、桌座、花蝶纹桌面和整套护墙板另计 4 件。钟体和桌座以正面照片沿轮廓贴图并辅以立体件，背侧未实测。书斋木饰从北侧镜冠选取，坐标指交互点。2025 年 6 月共有 425 次图片记录，较新记录为 434 次。3 号柜的 OA 10677、OA 10149 后来改为未展出，仅按历史柜号提供目录。
- [照片与授权清单](609-plates.csv)的立式棱镜图序 1 只表示本地首图。运行 `npm run registers`、`python -B scripts/coverage.py` 和 `python -B research/checkLandau.py --registers` 可核对 119 份档案、图片与单件或柜位入口。`node --test tests/landau.test.js` 核验两门、六柜的通行和 31 个目标的首个不透明交点。`npm run test:609` 在已启动的预览站点上检查实景、开柜、参观与切换语言。
### 610 厅玛丽·莱什琴斯卡厅的正面陈列

[卢浮宫实景 OO140375](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/OO140375.jpg)为 2014 年 Olivier Ouadah 摄，© Musée du Louvre, Dist. GrandPalaisRmn。对照的[45 张图录首图](610-comparison.csv)使用[档案图序](610-images.csv)的复核版本，每张保留链接、像素、署名和 SHA-256。该表是核对索引，不是离线图像清单。

[正面比对表](610-front.csv)按 950 × 500 像素照片左上角记录中心或易认部位。中央黑漆斗柜上，表盘两侧可看到花枝，底座有两尊卧像。两边另放带金色双柄的小花瓶。墙上的四座托架向下投影，能和斜面窗玻璃上重复出现的瓷像区别开。左方约 x=55 和右方约 x=866 的淡色表盘花枝是中央钟体的反射。成对的花瓶和瓷烛台在馆方首图中同时出现，不能仅根据图录次序判断左右。表中以竖线分隔的一组 ARK 和一组坐标只描述整组关系。

[测段表](610-scale.csv)中斗柜 OA 10456 的宽度换算为每厘米 1.203 像素，高度为 1.425，差约 18.5%。墙面双臂灯约为每厘米 1.17 像素，两侧高台上的瓷烛台约为 1.26 至 1.28，前排低桌的候选约为 1.49 至 1.62。各组物件到相机距离不一，后续应先对相应平面做透视校正。上下限只包括取点每端 ±2 像素的读数误差。成对藏品的两份馆录尺寸相同，馆藏号列用于追查尺寸来源，不认定该编号在画面哪一侧。

在项目根目录运行 `python -B research/queen610.py`，校验全景摘要、逐图署名、坐标、分组和尺寸计算。用 `--photos 目录` 可核验每张以 ARK 加 `.jpg` 命名的原始下载文件，`--write` 可重算两份派生表。2014 年正面图中的位置与后来的陈列有出入，另见下文的交叉核对。


[610 厅中英文导读](610-readings.csv)按馆方题名、所附文字和逐件首图整理，覆盖 2025 年 6 月的 45 个馆藏号。两件不同编号的小烛台 OA 6497 与 OA 6498 共用一组黄衣、蓝衣人物的图像依据，未指定哪一件穿哪种颜色。另见[622 厅变更表](622-audit.csv)中的 [OA 6501](https://collections.louvre.fr/ark:/53355/cl010113122)。该瓷犬的 2026 年 8 月 11 日记录改列 610 厅，2018 年照片显示该犬坐在右侧漆斗柜右脚前方。它仍单列于 622 厅快照中。


### 610 厅斜视照片与逐件复核

[2018 年斜视照片](https://commons.wikimedia.org/?curid=67161644)可区分两件黑漆斗柜，并把壁钟 OA 9398、写字台用具 OA 10551 和两座高低不同的瓷像托架与正面照片中的反光区分开。后墙四季组像由左至右按花篮、厚衣、举臂和粉红衣纹推定。右柜的两尊人物组分别可见相对而立的人物、浅色乐器及坐像。[定位表](610-placement.csv)使用主柜背板中心的地面投影为原点，面向主柜时向右为正横轴，朝参观者为正纵轴。平面位置以米计，角度以度计，照片读点按原图宽高的百分比计，坐标精度见[来源说明](../SOURCES.md)。

`python -B research/checkQueen610.py --registers` 核对 [46 张图片](610-plates.csv)与 45 条原厅记录和一条跨厅记录，再验证导览图录、覆盖统计和待核对清单。`node research/queenPositions.mjs` 检查 28 个观赏点对应的照片。原始导读不含测量或修复备注。

### 611 厅让－弗朗索瓦·厄本厅的陈列年代

[卢浮宫照片 OO140370](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/OO140370.jpg)署名 Olivier Ouadah，标为 2014 年。墙中央挂钟下是黑漆斗柜，左侧立花卉屏风。Tangopaso 于 2018 年 2 月 28 日拍摄的[图一](https://commons.wikimedia.org/?curid=67184845)和[图二](https://commons.wikimedia.org/?curid=67184854)为公有领域照片。两图中挂钟下已经换成 OA 9994 鎏金长桌。辨认依据包括粉色石面、向内弯曲的雕花桌腿、下方天鹅和童子的组合，以及上方 TH 693《泉水女神》。2014 年的屏风和斗柜不可与这组家具叠放。

[逐件首图摘要](611-comparison.csv)记录实际读取的 28 张馆图的长宽、署名和摘要值。[中英文导读](611-readings.csv)按馆藏号和 ARK 与历史档案关联。[位置比对表](611-sightings.csv)的坐标从 960 × 720 两张工作图左上角起算。同一对物件的两个读点按图片上的左右次序记录，不能据此给两个馆藏号分配左右。两件炉具互相遮挡，仅列组中心。前排黑漆阅读架的机关桌 OA 10404 可按馆方第 3 至 7 张图辨认。左前桌与右端桌的区分见下文。小望远镜 OA 7856 在两张室内照中未辨认。

[10 个测段](611-scale.csv)按各自图像、各自平面取值。以针线桌 OA 6541 高 69.2 厘米为例，图一每厘米约 2.44 像素，图二约 1.71 像素。不能直接使用全图平均比例确定进深。上下限只计量每端 ±3 像素的读数变化，不包括透视、物件朝向或柜内落点误差。运行 `python -B research/oeben611.py` 核对原始记录、首图、说明、坐标和测段。`--photos 目录` 可进一步比对两张按页面号命名的工作图。26 件已按实景照片入场，另两件保留在本厅图录。

[双视角定位表](611-spatial.csv)列出两张 2018 年照片的 19 个共同特征点。原点在挂钟中轴线向柜内台基面的投影与背墙的交点。三轴分别向右、向上和从背墙指向玻璃，台基面高于游客地面。根据两张照片的 Canon PowerShot G15 元数据，以 6.1 毫米焦距和 0.293 英寸感光面宽度估算初值。结合长桌高 97.7、宽 154.5 厘米、烛台高 25 厘米、墙托高约 40 厘米、针线桌高 69.2 厘米等尺寸，联合估算两台相机的位置、方向和共同焦距。得到的有效焦距为 760.3 像素，各图像坐标的重投影均方根误差为 2.02 像素。挂钟盘心约高 2.42 米，墙托上沿约高 1.82 米，前排阅读架和文具盘中心分别距背墙约 1.52 和 1.18 米。

末三列列出将焦距初值改动 ±6% 或将两张图上的读点向相反方向各移 4 像素时的最大变化。它们只反映这几种扰动，未涵盖镜头畸变、反射和遮挡等系统误差，实物位置仍需现场测量。安装 NumPy 和 SciPy 后运行 `OPENBLAS_NUM_THREADS=1 python -B research/fitOeben611.py` 复核，添加 `--write` 重生成表格。

#### 611 厅两张曲边桌的区分

复查 Tangopaso 的两张 2816 × 2112 原图，图一的 SHA-256 为 `1e012dabdd2560c3e40adcf9712f1edb004fc45a7027f11c2022db4b728212c3`，图二为 `d3ab2f965e282dc508a989856f52e4420695ff94ccef5333ff8c4dea50e136a2`。以下裁看范围仍按 960 × 720 的相对坐标记录，原图两轴均乘以 44/15。[七张馆图比对表](611-desks.csv)列有图号、图源、署名和文件摘要。

- 图一左前方（49,335）到（236,509）内，瓷文具盘 OA 6502 下方的桌子有居中的菱形锁孔，两边有成对向内转的深色叶片，近桌腿处的铜饰较短。与 [OA 10461 第 11 图](https://collections.louvre.fr/media/cache/large/0000000021/0000100930/0000571486_OG.JPG)一致。图二（43,451）到（328,660）可见相邻侧板也有深色叶片和花朵，桌面较深。第 2 图的角饰和面板差异明显。照片比对支持左前桌为 OA 10461，柜内标牌仍不可读。
- 图一（727,543）到（960,720）的右端桌有交叉器物镶嵌、扇贝形叶边和拉出的浅色写字板，角饰上端向内卷起。图二右上方的挂毯可以确定桌子在柜内的方位。[OA 9335 第 9 图](https://collections.louvre.fr/media/cache/large/0000000021/0000115576/0000234952_OG.JPG)同时显示写字板与桌面。OA 9335 第 10 图和 OA 10461 第 8 图的桌面布局也几乎相同。暂将 OA 9335 记为右端候选，需核实底部标记及现场标签。


#### 611 厅模型坐标与照片读点

[模型坐标](611-placement.csv)按挂钟轴线从左到右取正值，进深从红色背板向游客取正。底标高从参观者所在的地面计，和[特征定位表](611-spatial.csv)的展台面相差 0.154 米。水平相对角度为模型绕竖轴的旋转角，零度面朝玻璃。照片读点按原图宽高百分比填写。[实景比对](611-sightings.csv)保留成组位置，模型把相邻点分开以便点选，组内编号次序仍待核实。

运行 `node research/oebenPositions.mjs` 验证每个已定位的模型和实景读点一致。运行 `python -B research/checkOeben.py --registers` 复核逐图编号、中文和英文导读、来源、登记表与覆盖统计。

### 612 厅洛可可装饰与当热府邸绿厅

[馆方一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)把 291800 标在叙利馆一层。图区 1_77 北侧实墙约宽 5.33 米，厅深约 6.63 米，南面与 609、613 厅之间的通道相接。按图库中《巴塞罗那的舞会》实测宽 5.05 米、左右两面墙互相映照的镜子和南侧通道，推测大挂毯面南。面向挂毯时，左墙有镜、挂钟和靠墙桌，右墙有壁炉。朝向和门框仍需反向照片核实。2.89 版按实景复原 26 个点位。

#### 三个时期的陈列

- Tangopaso 于 2018 年 2 月 28 日拍下[斗柜至壁炉](https://commons.wikimedia.org/?curid=67160386)、[挂钟至斗柜](https://commons.wikimedia.org/?curid=67160402)和[俄耳甫斯椅背](https://commons.wikimedia.org/?curid=67160418)，三图均属公有领域。斗柜上两把白瓷壶的金色手柄朝外，写字桌在靠墙桌和立姿人物椅前。炉屏偏在壁炉左侧。
- [Eric Sander 的 2021 年馆方照片](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/_ES_4875.jpg)能看清壁炉横梁、犀牛座钟、双尾海神和炉背板。当年的炉前没有绿色屏风，靠背椅改作相向两排。镜中的挂钟和桑丘是对面墙上的物件。BCPBruno1952 于 2025 年 10 月 3 日拍摄的[右墙照片](https://commons.wikimedia.org/?curid=176181914)（CC0）可见绿色屏风和上部的镜框、吊灯、墙面与檐口。
- [31 件展厅旧档](612-audit.csv)关联[原始和修订图号](612-images.csv)、[首图校验值](612-comparison.csv)和[31 篇中英文介绍](612-readings.csv)。在[34 项照片比对](612-sightings.csv)中有 19 项符合可见特征，4 项成对次序未定，5 项为候选，3 项未找到可靠图像位置，另有 3 项只按历史陈列记录。图一和图二按 960 × 720 像素计，图三按 950 × 500 计，原点在各自左上角。镜面反射只能辅助识别，不能作为第二件实物的依据。
- [六把直背椅](612-chairs.csv)中只有 OA 6562、6564、6565 同时列在本厅的旧档和复核记录。另三把在 2025 年 6 月快照和 2026 年 8 月 11 日修订的馆方档案里都标为未展出。它们在 2018 年照片里分别可见两棵树之间的立姿女子（OA 6561）、红衣坐姿女子（OA 6563）以及手持乐器、周围有动物的俄耳甫斯（OA 6566）。OA 6564 椅背是另一位坐着的乐师，旁边有小犬。见[旧版照片比对](612-suite.csv)。保留两个来源的时间差。

#### 尺度、误差和复核

[分物件测段](612-scale.csv)取各端点 ±3 像素的变化。2021 年照片上壁炉高和宽换算得到每厘米 1.835 和 1.819 像素，座钟为 1.831。2018 年图二中后方斗柜和前方写字桌则分别为 1.528 和 2.028。近处写字桌每厘米所占的像素约多三分之一。

[两机位共同特征](612-spatial.csv)采用大挂毯平面的地面中点为原点，向右、向上和朝参观者为正，单位是米。以 OA 10664 馆方第一张 758 × 553 像素照片的织物外边界为参照，结合斗柜、瓷壶及椅背的实测尺寸，在两张 2018 年照片上核对 23 处。柜门中缝下部被椅子遮挡，改取上沿金饰。拟合后各图像坐标的均方根误差为 2.14 像素，拟合焦距为 833.7 像素。估算斗柜门缝上沿距墙 0.67 米，立姿人物和梨树园丁椅背顶部分别距墙约 1.23 和 1.70 米。照片上读到的椅背顶点与座面中心之间有偏移。吊灯下缘约高 2.45 米，顶部和吊链没有完整进入两个画面。末三列为焦距初值变化 ±6% 和读点反向偏移 4 像素对估算的影响，未涵盖镜头畸变、透视和器物朝向等全部误差。

运行 `python -B research/rocaille612.py` 复核图号、署名、导读、陈列差异和测段。`--photos 目录` 另核对以 Commons 图号命名的四张 960 像素宽实景图。`--notices 目录` 核对六份以 ARK 命名的 .json.gz 记录。运行 `OPENBLAS_NUM_THREADS=1 python -B research/fitRocaille612.py` 复核两台相机的估计和特征坐标，需要 NumPy、SciPy。


#### 612 厅的场景核对

[26 件坐标](612-placement.csv)以通行图北墙中点为原点，面向主挂毯时向右、朝游客和向上为正，单位米。零度朝游客。实际渲染采用 5.20 米宽的栅格化墙线，和导览图轮廓的宽度相差约 0.13 米。三件器物分别放在斗柜和壁炉上，安装高度从室内地面起算。照片中被桌沿遮住的弯腿与座面按本件尺寸制成。侧翼桌椅的间隔相应调整，以使实体部件无穿插。两侧炉架借用 2021 年馆图定位。完整的[照片核对表](612-sightings.csv)保留时间差异及复原判断。

运行 `node research/greenPositions.mjs` 复算 26 个场景点及其照片标记，运行 `python -B research/checkGreen612.py --registers` 核对 31 件旧档、三件历史补充、图片序号、字节校验值、署名、导读和覆盖表。运行 `node --test tests/green612.test.js` 检查两端通行、三条真实渲染墙线与场景部件的射线遮挡、家具包围盒及三件器物的支承面。

### 613 厅中国风小室的布置年代与尺度

[叙利馆一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)的 291801 对应图区 1_78。西侧连接 612 厅，东侧有通往 614 厅的开口。按东墙门洞、右侧壁炉以及镜中的对墙挂毯，推断正对《天文学家》时面朝北。2.90 版按实景复原 26 个点位。

#### 资料与时间差异

- [旧档与复核结果](613-audit.csv)有 30 条，关联[104 个馆图编号](613-images.csv)。[中英文介绍](613-readings.csv)和[首图校验表](613-comparison.csv)另加入《天文学家》OA 12544。该作在两张 2019 年照片和一张 2021 年照片上均可辨认。馆方的[档案](https://collections.louvre.fr/ark:/53355/cl010246943)在项目的 2025 年快照中记载于卢森堡市博物馆，2026 年 8 月 11 日修订的记录标为未展出。见[位置时间表](613-timeline.csv)和 Shonagon 2023 年拍摄的[作品全幅](https://commons.wikimedia.org/?curid=130218388)（CC0）。
- Tangopaso 于 2019 年 3 月 29 日拍摄的[红漆柜与书桌](https://commons.wikimedia.org/?curid=78729467)和[壁炉与靠墙桌](https://commons.wikimedia.org/?curid=78729508)均属公有领域。[逐件判读](613-sightings.csv)按这两幅照片、[Eric Sander 2021 年馆方全景](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/_ES_4922-Panorama%20ret.jpg)排列。像素坐标以各自左上为原点，三图宽高依次为 960 × 1280、960 × 720、950 × 500。14 项可按特征辨认，10 项只能确认所在组，2 项为候选，3 项找不到画面位置，1 项为组合档案，另 1 项属历史陈列。组内序号不得作已核实的左右次序。左侧炉架在两张斜视照片中被遮挡，不单列读点。OAR 33 A、B、C 和三幅的合档不能重复陈列。
- 2019 年的双耳瓶 OA 6053、炉屏 OA 10494、浅绿软包扶手椅 OA 10931 和靠桌后的皮椅，在 2021 年照片中已有变化。2021 年壁炉上放有座钟，皮椅在桌前。[2014 年西墙](https://commons.wikimedia.org/?curid=37213320)和[斗柜侧板](https://commons.wikimedia.org/?curid=37213321)（Jean-Pierre Dalbéra，[CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)）显示不同的挂毯和深色漆柜。2014 年的柜面带有建筑和人物纹，侧板绘有展开的尾羽，区别于 2019 年红柜。两幅照片只用来核查年代。

#### 宽度复算

[参考点](613-spatial.csv)采用 552 × 736 与 778 × 584 的等比例工作图，表内坐标只适用于这两张缩图。西北角地面为原点，向东、向上、向南取正值。两机位用同款相机，镜头记录同为 6.1 毫米。投影采用共用的等效焦距及独立的相机外参。主尺度包括 OA 10665 的 296 × 360 厘米、OA 12544 的 315 × 339.5 厘米、壁炉 SN 751 的 175 × 121 厘米、舒瓦瑟尔书桌 OA 6083 的 184.5 × 100.7 × 82 厘米。以物体中心到所在墙角的水平距离为未知量，同时匹配 26 次读点。书桌按刚性矩形取两张照片共有的三个顶角，长边相对东方向向南偏约 18 度。

[三组计算](613-width.csv)中，带书桌和不带书桌的两种拟合分别得室宽 5.462、5.472 米，图像坐标均方根误差分别为 5.364、4.691 像素。按名义每图单位 0.65 米将 6.4 个图单位固定成 4.16 米，误差升至 16.078 像素。端点遮挡、镜头畸变、墙裙高度假定、柜面进深和挂毯边界均影响结果。0.01 米的两次拟合差不能当作误差上限。全馆通行图仍按原始图保留，此差异需要用建筑图或现场测量解决。

运行 `python -B research/cabinet613.py` 核查图号、馆藏号、导读和读点，传入 `--sources 目录` 可复核五幅辅助照片和 OA 12544 的馆方记录。运行 `OPENBLAS_NUM_THREADS=1 python -B research/fitCabinet613.py` 复算两张表，传入 `--photos 目录` 可核对两幅定位照片的校验值。

#### 613 厅实景复核与渲染坐标

[首轮判读](613-sightings.csv)中的 OA 5146 1、2 次序取自成对位置的假定。[复核表](613-hearth.csv)依据 2020 年 OA 10626 的全幅图像，左为女人与鹦鹉，右为男子与鹦鹉。炉背板 SN 734 仅凭边缘卷纹作候选。2019 年炉屏挡住左侧，2020 年拍摄时撤走，2021 年房间照片仍可见两架。两香炉、两烛台和四把花束纹座椅的组内编号待复查。

[场景坐标](613-placement.csv)原点为北墙中点。与[拟合坐标](613-spatial.csv)相比，东向米减去 2.731 米，南向米不变。底标高从拼花地板量起，零度朝南。炉架与炉屏之间预留间隙，物件轮廓、曲腿、前沿和支撑面的交接处按照片与碰撞测试调整。4.975 米净高和保护栏距北墙 4.62 米均为估算，无法从图像得到实测精度。按场景轮廓缩放的单张照片无法提供完整背面。现场没有读点的 OAR 33 三幅挂毯和组档、OA 12448 2-9 镶板组只收入图录。

运行 `node research/cabinetPositions.mjs` 复算标记和坐标，运行 `python -B research/checkCabinet613.py --registers` 核对离线图与两份登记表。维护页缩略图从原图独立生成，支持 WebP 与 JPEG，便于在本地检查署名和实景位置。游客版馆图不受此调整影响。

613 厅的壁炉与壁镜是照片和通行图差异较大的位置。两机位拟合的壁炉中心距北墙约 3.718 米，但按 1.75 米宽的石框，末端会超过分隔墙 0.56 米。模型将整组沿墙退到 3.158 米，保留通向 614 厅的门洞。红柜、主桌和挂毯维持拟合得到的中心位置，墙毯留有离墙的悬挂间隙。座椅与器物朝向由各图的可见部分推定。保护栏以南的饰面缺少完整反向照片。

### 614 厅路易十五长廊的展柜与端墙

[馆方一层平面图](https://collections.louvre.fr/assets/svg/niveau1.svg)中 291802 对应 1_80，位于 613 与 615 之间。按图区纵向从 143.3 到 166.9、北端墙从 794.1 到 801.1 的读数及每图单位 0.65 米，主轮廓长约 15.34 米，北端约宽 4.55 米。墙体厚度与展柜饰面会改变净宽。

- [柜号核对表](614-cases.csv)逐组列出 189 个旧 ARK。184 份有明确柜号，涉及 1 号和 3 至 19 号共 18 个编号，另外 5 份只写厅号。没有 2 号柜的档案，不足以判定其有无。4 号柜中的 OA 10358 是成套记录，OA 10358 1 至 7 是七份分件记录。不能据此摆八套礼器。17 号柜中的 OA 6829 后改为未展出。MR 2818 在 618 厅旧档内，较新记录改为 614 厅柜外。
- [Olivier Ouadah 的 2014 年照片](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/OO140293.jpg)中，斜柜之间是两幅并挂的半身像。[Tangopaso 的 2019 年 2 月 8 日照片](https://commons.wikimedia.org/?curid=77243226)中，两侧柜面分格与前图吻合，尽头是一幅全身像。王太子的红衣、绶带、地球仪、展开的书与[路易·托凯的 INV 8174](https://collections.louvre.fr/ark:/53355/cl010061955)吻合。右侧玻璃里的红衣人物是反射。2019 年摄影为公有领域。灯箱内细节过曝，尚未从柜侧小字读出可靠柜号，端墙方位也需核定。
- [摄影测量表](614-walls.csv)以画框下方地面为原点，向照片右侧、向相机方向为正。采用裸画 1.46 × 1.96 米、带框 1.86 × 2.335 米和可辨识的踢脚线。按 Canon G15 的 6.1 毫米焦距和 0.293 英寸记录宽度，960 像素图像的等效焦距约 787 像素。拟合的画心离地约 1.85 米，图像坐标均方根误差约 1.2 像素。两斜柜远端离墙约 3.13 和 2.90 米，间距约 1.89 米。将焦距取为 750、838、880 像素，间距在 1.86 至 1.96 米间。这个范围只反映焦距选择，未包括暗部读点、框饰外凸和镜头畸变造成的误差。
- [首批导读](614-readings.csv)关联[馆图与署名](614-comparison.csv)。92 份取自 614 厅旧档，另 1 份是 MR 2818。资料尚未计入 2.90 版可选作品。运行 `python -B research/galerie614.py` 与 `OPENBLAS_NUM_THREADS=1 python -B research/fitLouisXV614.py` 分别核查档案及尺度。带 `--photos 目录` 可核验留档的馆图、现场照片和 960 像素比对图。


[两侧橱窗的平面比对](614-glass.csv)用左右两块外玻璃的四角进行投影变换。用各侧另外四块亮窗的十六个角点检查，在 960 像素的图上得到左侧约 18.94、右侧约 14.30 像素的均方根误差。亮窗、玻璃和物件可能不在同一平面，反射与强光造成的边缘不确定性也会影响结果。表内尺寸由视线与估计柜面相交计算，作为窗口大小的参考。左右指从通道看向王太子肖像的画面方向。分格角点从左上起顺时针记录。运行 `OPENBLAS_NUM_THREADS=1 python -B research/fit614Cases.py` 复算。

1、4、5、6、7 号柜的导读和首图署名均按 ARK 核查。1 号柜 30 份记录中，OA 9598 是王后饮品用具的总档，28 件分件各有独立编号，另有一件路易十五骑马像。4 号柜两只礼拜小壶 OA 10358 5、6 的盖面分别有 A、V 字母。5 号柜包括 OA 6507 和 OA 6118。6 号柜有 19 份怀表档案及一件带盖杯，7 号柜也有 8 份怀表档案。因此画面右侧亮窗中的怀表并不足以辨认柜号。柜号来自 2025 年馆方旧档，不能由这些编号直接推断柜子在 2019 年画面中的左右位置。


### 614 厅的 2.91 版模型与登记

[189 张首图](614-plates.csv)保留馆方文件、署名、图序、分辨率及 SHA-256。136 张长边为 1,500 像素。`src/rooms/louis614/louis614Art.json` 收录 INV 8174，`src/rooms/louis614/louis614Notes.json` 收录其余 188 条。结合首批导读与后续补录，覆盖 2025 年 6 月此厅全部档案，前期比对用的 MR 2818 仍归入原厅。每张图的馆方版本变动见 [614-images.csv](614-images.csv)，其余视角按需加载。对照表与游客界面分开。

[场景](../src/rooms/louis614/louis614Scene.js)以平面图北端墙中点 (797.6, 143.3) 为原点，向右为东，向相机为南。端墙朝向是推定。北段净宽按图为 4.55 米，长度约 15.34 米。门的位置沿用平面轮廓，五处分侧向通行。地坪高于基础平面 0.019 米。净高暂按相邻展厅顶线取 4.76 米，未从照片读出。端墙和靠近端墙的两柜有照片，南段只按平面图做边界和通道，尚未补齐陈设。

画心位于地坪以上 1.845 米，边框以馆藏带框尺寸为准，角花、层次、墙面洗光及地面反光为近似。斜柜采用两侧位置读数的对称简化，内角为 (±0.973, 3.025) 米，外端为 (±2.25, 4.09) 米。外端接至侧墙，误差可超过 0.6 米。按照片对照得到的亮格中心与宽高取两侧平均，2014 年画面只采样亮格。栏柱取 (±0.727, 0.727) 米。未把任何一组馆藏索引强行对应到这两处柜体。八处亮格只表示柜中外观。现场照片中的小字无法逐字辨认。

`python -B research/checkLouis614.py --registers` 核对 189 张图与 189 份作品介绍。`node --test tests/louis614.test.js` 复走所有开口、碰撞和取景，按 ARK 检查 18 个编号柜组和只记录到厅的 5 条。`npm run test:614` 验证两期照片、肖像高清图、语言和 19 号柜筛选。

### 615 厅拉丰厅的阿邦当客厅比对

[32 条历史记录](615-audit.csv)和[图版目录](615-images.csv)中，2025 年 6 月快照有 96 条图片记录，复核后为 95 条。2.91 版完成[导读](615-readings.csv)、[首图比对](615-comparison.csv)和[照片来源](615-sources.csv)的准备。当时尚未安装选件。2.92 版的安装与定位见下文。首图比对中另列四把同套椅子和一架早期照片中的乐器候选，不计入本厅 32 条记录。

- [OA 11234 护墙板](https://collections.louvre.fr/ark:/53355/cl010113513)的原始描述逐项记载 3.35 米上段、0.85 米下段、宽 0.80 米的窗间板、0.90 米的壁炉侧板、1.10 米的大门侧板与 0.71 米的弧形角板。门高 3.15 米，主门宽 1.60 米，两小门各宽 1.40 米。两面镜框宽 1.74 米，壁炉镜高 2.99 米，壁炉本体高 1.205 米，合计 4.195 米，与上下护墙板的 4.20 米相差 5 毫米。墙顶凸出的檐口另计。
- 埃里克·桑德 2020 年的同号图一、二、三分别面对壁炉、两镜之间的大门和三扇窗。[墙面标尺](615-scale.csv)按各图可读的护墙板高度分别定标。用侧门、中门、下护墙板复核时，高差约 8.0、3.5、1.5 厘米。取样区间不包含完整转角，三张照片的宽度不能直接当作房间净宽。馆方图 1_79 有两段轮廓，尚需核对实际的参观走道。
- [候选位置](615-sightings.csv)记录 18 个照片读点。坐标指照片射线在墙上的投影，尚未扣除家具离墙距离和镜头畸变。以图一为例，时钟居中，两把执壶置于两侧，壁灯高于执壶。图二两张长沙发在镜前。图三窗间的两座五枝烛台有 OA 11240 图一和图三支持，大桌下横档与 OA 11243 小桌的环形足部有区别。OA 11241、11242 的首图是标签，图二是石板，不能用标签照片贴满实体桌架。
- [2018 年第一视角](https://commons.wikimedia.org/?curid=67185077)和[第二视角](https://commons.wikimedia.org/?curid=67185139)均为 Tangopaso 的公有领域摄影。壁炉一侧的红漆琴身、金边与风景内盖符合 2014 年寄存的[羽管键琴 E 774](https://collections.louvre.fr/ark:/53355/cl010211721)。旧档和 2026 年 3 月的记录均指向音乐博物馆，无展厅字段。2020 年正面照片未见这架琴。OA 11246、10500 2、10205、10209 在两版资料中都标为未展出，不能仅凭照片把它们放回客厅。
- OA 11248 的图像、题名、尺寸和来源均指向吊灯，描述段却为珐琅画内容。[该条导读](615-readings.csv)只据吊灯图版撰写。OA 10206、10207、10208、10210 的首图共用构图，OA 10500 系列为同套图样，配对时不能以图像相似度推断每一把的左右次序。

运行 `python -B research/salon615.py` 从本地馆藏和比对表复核分组，复算三面标尺与十八个照片读点。带 `--photos 目录` 可对照 17 份工作图版的像素和哈希。


### 615 厅的 2.92 版模型与登记

[位置表](../src/rooms/abondant/abondant.js)以一层图 (808.7, 143.3) 为原点，向东为 x 正方向，向南为 z 正方向，单位为米。模型把三扇窗放在北面，壁炉放在东面，双镜放在西面。依据是宫墙外沿、照片左右关系与邻厅门道。2014 年照片中的书桌、三张扶手椅、靠外窗的两把椅子与吊灯，和 2020 年照片中的护墙板、壁炉、沙发、时钟等合并呈现。成套器物属于照片中的哪一边仍是推断，尤其是 OA 10206 至 10210、OA 10500 及两桌上的 OA 5154。2018 年的屏风和乐器只在实景对照中可见。没有完整正视图的南墙沿用护墙板节距，未确认全部装饰与开口。

[平面校准](../src/rooms/abondant/abondantPlan.js)保留 614 及 616 侧的外门，从可行走区域剔除南端楼梯标记。原图北端房间轮廓的东西净宽仅约 5.07 米，放不下按照片定标的约 8 米正墙。按每图面单位 0.65 米把隔墙内边由 810.3 调到 814.9，向东约 2.99 米。外边在门口和墙中分别调整约 2.21、2.34 米。客厅内侧约 8.06 × 7.93 米，模型地面高于基础层 0.024 米，檐口以上净高取 4.68 米。此处隔墙改动的幅度显著大于照片定标误差，需要后续测绘复核。西边主门和东边小门为参观流线开放，与照片中的闭门状态有别。

[室内构件](../src/rooms/abondant/abondantScene.js)和[家具](../src/rooms/abondant/abondantObjects.js)用护墙尺寸及各件馆藏记录确定比例。[表面材质](../src/rooms/abondant/abondantFinish.js)中的织物、镜中对墙和局部装饰来自图版。镜面使用照片取样，不能反映所有室内遮挡。拼花、门楣位置、窗光和接触阴影为视觉近似。炉架与座钟正面按图像描边，侧向形体简化。实景照片中的家具夹角、离墙深度和窗帘褶皱未经实测。

[39 幅图版](615-plates.csv)覆盖全部 32 条。27 幅长边 1,500 像素，其余 12 幅保留可取得的分辨率，最短长边 539 像素。`python -B research/checkAbondant.py --registers` 逐一核对馆方图序、署名、字节和导出表。`node --test tests/abondant.test.js` 验证两处入口到 26 个观察点的连通性、准星首次命中对象及桌面承托关系。`node research/sullyWalk.mjs --rocaille` 连走 614、615、616 至 622 厅。

615 厅西南墙段在矢量底图上沿 802.7 延伸，比北侧的 802.5 多出 0.13 米，会挡住沙发上方的第二面镜子。模型只将这一段的可见饰面与北侧对齐，通行掩膜保留原有端点。[门洞筛选](../src/rooms/abondant/abondantPortals.js)按相机与两个实际开口的相对位置剔除墙后的网格。走到侧廊或离开展厅恢复常规绘制。`tests/abondant.test.js` 同时检查两面镜子、两处开口、室内物件可见性和退出本厅后的图层。

### 616 厅皮拉内西厅的分组、读点与图像核对

[2025 年 6 月档案](616-audit.csv)与[复核图版](616-images.csv)中的 164 个 ARK 分别对应 425 张旧图和 426 张较新图。已逐条取得并核对[164 条首图记录](616-comparison.csv)，记录的是接收图像的原始字节哈希。即使图像构图相同，馆藏号、原始像素和字节也可能不同。[中英文导读](616-readings.csv)每个 ARK 一条，尚未安装到展厅。三件较新记录改列外馆的作品保留在原档中，未列入候选展位。

1. [馆方一层平面图](https://collections.louvre.fr/assets/svg/niveau1.svg)中的 291804 对应 1_82。主矩形东西 819.1 到 841.7，南北 138.7 到 152.3，采用 0.65 米每单位约为 14.69 × 8.84 米。东、西门靠南，长边中间朝南另有通往 617 厅的开口。北侧中窗前是一座高 3.53 米的[皮拉内西烛台 LL 10](https://collections.louvre.fr/ark:/53355/cl010275590)。埃里克·桑德 2021 年的照片从西门望向东墙。2019 年唐戈帕索拍摄的 A 图朝西，B、C 图从西侧分看东墙和南门。[四张照片](616-sources.csv)与[67 个读点](616-sightings.csv)按像素对应。读点是图像上的位置，不等于家具的平面坐标。
2. [标尺](616-scale.csv)从 950 × 500 的 2021 年全景读取。正面宽 81 像素、高 46 像素的矮柜对应 2.06 × 1.17 米，平均约 39.32 像素每米。假设光心位于西端、镜头沿长轴水平投射，矮柜背面贴东墙，扣除柜深 0.588 米后东墙约 37.74 像素每米。两角间距 307 像素对应约 8.13 米，较平面图少 0.71 米。按 LL 10 图高 268 像素反算，离西端约 7.30 米，距中轴差约 0.04 米。宽 88 像素对应该处约 1.16 米，较馆藏宽度少 0.04 米。投影受拍摄位置、裁边、透视校正和读点影响。两项吻合不代表测量精度已达厘米级。墙面到檐口下沿约 5.83 米，不能直接当作室内净高。
3. [两件三门矮柜](616-cabinets.csv)采用四步比对。先核对[OA 10472](https://collections.louvre.fr/ark:/53355/cl010113592)和[OA 10471](https://collections.louvre.fr/ark:/53355/cl010113652)首图边缘的原始编号，辨认右向的路易十四与左向的亨利四世。再比对 2019 年全景和 2023 年近照中深红色石座分别接触哪一侧。最后检查中间的石碗、两侧小瓶以及相邻门框。靠北为 OA 10472，靠南为 OA 10471。两者的柜面小器陈设曾发生变化。两柜之间的双色立像与 MR 292 相符，与较新记录改列巴约讷的 MNE 1340 区分。
4. [坐姿战神马尔斯 RF 3054](https://collections.louvre.fr/ark:/53355/cl010094872)在西半部，面向东。南门东侧为红色双耳瓶 MR 2881，西侧为绿色卷耳瓶 MR 2882。槽纹柱 CD 428 1 和 2 的记录高度差异较大，需要复核。2019 年中间两张鎏金大桌未能对应到档案，2021 年全景中桌位又被战神遮挡。不能把它们指认为位于窗间的奥蒙公爵靠墙桌，也不能用直径很小的泰申桌代替。

运行 `python -B research/piranesi616.py` 校验编号、首图来源、介绍、柜面肖像和较新位置，再根据读数生成标尺和位置表。运行 `python -B research/piranesi616.py --photos 目录` 可另核对三张外部实景参考的哈希和分辨率。


### 616 厅东墙的交叉定位

[东墙几何校核](fitPiranesi616.py)采用唐戈帕索的[照片 B](https://commons.wikimedia.org/?curid=80288814)和[照片 C](https://commons.wikimedia.org/?curid=80288884)。两张原片的 EXIF 显示拍摄时间分别为 2019 年 5 月 10 日 11:02:18、11:02:30。相机 Canon PowerShot G15，焦距 6.1 毫米，2816 × 2112 像素，焦平面横向每英寸 9610.92 像素。换算到 1920 × 1440 读图尺寸，两张图的初始焦距均约为 1574 像素。原片 SHA-256 分别为 `6a3fed7eb6b0dd7d448b97f0c871b91a7b76b1f1180b91c8100746032abfafcf` 和 `727d92f86447896ac721ce3f9f2c4d5374c57db1d139b33a80973f93e6a94687`。

以东墙北端地面为原点，沿墙向南、向上及离墙向西为正。用两柜各 2.06 × 1.17 米的正面、0.588 米的进深和密涅瓦带附件高 1.445 米定标。门框、檐口、雕像、柜角等 [18 处观测](616-east.csv)的图像残差均方根约 3.08 像素，最大约 6.48 像素。机位距西墙的下限为软约束，另用正视图初估净宽作弱约束。未校正镜头畸变。东墙宽约 8.108 米，低于平面图轮廓宽 8.84 米。檐下约 5.925 米，和馆方照片的单视角估计相差约 0.10 米。门外框中心离北墙约 6.555 米，外宽 2.229 米，顶部离地约 3.580 米。此宽度包含边框。两个矮柜和中间立像的轴线分别距北墙约 1.378、4.250 和 2.835 米。地面被桌面遮挡的位置没有用作控制点。

[浮雕复核](616-reliefs.csv)独立于拟合。把各自的像素框按假定厚度投影至距墙固定的平面。两次读出的中心间距约 2.4 厘米、2.6 厘米、3.5 厘米，分别对应 MNE 562、552、563 候选。这个差值只反映视角之间的吻合程度。斜断口、阴影、图像框倾斜和安装厚度均影响轮廓宽高。MNE 577 候选的估算宽比档案大 14 厘米，需查明旋转方向和残片归属。北组下排横带与合长 1.55 米的 MNE 542 两段尺寸相近，两段的新记录均为尼姆，不能据此将它们列作卢浮宫现展。

西门两旁的金色柱头与北墙西桌两旁的青绿色柱头有明显区别。MR 1190 和 MR 1191 的照片和失去鎏金贴饰的记载支持后者，西门改列 MR 1158、MR 1248 为候选。北墙东桌中央的 MR 86 由两侧青瓷及雕像手臂、弯曲支架的形状交叉比对。东侧斑岩柱 MR 1077 和柱头 MR 1077 bis 分开编号。卷草与浮雕的几何核验不替代馆藏号核对。

运行 `OPENBLAS_NUM_THREADS=1 python -B research/fitPiranesi616.py` 复核观测表。加 `--write` 可在读数修订后重建。

### 616 厅西墙与纵向尺度

[西墙控制点](616-west.csv)来自[照片 A](https://commons.wikimedia.org/?curid=80288766)，相机、分辨率和焦距同上，拍摄时间 11:01:39，原片 SHA-256 为 `8c3a1011878f610d4e9bb2ea28a6f98c240b2b3bbc420e455d9913e1ccbd64be`。局部原点在西南墙脚，沿墙向北为正。以四柜的实际宽高和进深为主要标尺，门旁石柱使用候选高度，墙宽、门框和檐高以东墙结果为弱约束，不能把它们相近视作独立测量的精度。17 处观测像素残差均方根 3.14，最大 7.10。西门外框中心距南墙约 4.133 米，宽 2.247 米，框顶距地 3.582 米。四座矮柜由南向北的中轴距南墙依次约 1.045、2.191、6.119、7.202 米。西门正对厅中央，馆方平面图的西口却偏南。需分别核对墙面和穿墙通道转折。[两件人物浮雕的核验](616-west-reliefs.csv)中，MNE 575 的横向差约 3 毫米，MNE 576 的竖向差约 5 厘米。这两件仍需凭局部照片复核。

[纵深敏感性分析](616-length.csv)检验的是假设。取 A、B 两片烛台口沿的像素 (1315,412)、(572,399)，假设在 3.53 米的馆藏高度外另有 0 至 0.20 米的展示底座。从两端分别计算到 LL 10 的距离，合计约 17.50 至 18.78 米，超过平面图换算值 2.81 至 4.09 米。最高底座假设下，B 图足部纵向读数虽吻合，但柱轴投影离北墙仅约 0.37 米，小于这件器物一半的进深，可能涉及窗洞、视角误差或支座定义。2021 年的初算采用了平面图长度求焦距，不能用来独立裁定哪一个总长成立。暂不据此移动相邻展厅的门和墙。

运行 `OPENBLAS_NUM_THREADS=1 python -B research/fitWest616.py` 核验以上三张表，也可用 `--write` 重算。

### 616 厅南墙与安提诺乌斯的左右两侧

照片 C 中，烛台的高低不能只按透视解释。[南墙测算](616-south.csv)沿用两柜和东墙定出的机位，取与东墙垂直的墙面。两件白色烛台的柱轴均暂按离墙 0.46 米计。对照馆藏尺寸及各件首图，安提诺乌斯东边一件约 2.242 米，与 [MR 975](https://collections.louvre.fr/ark:/53355/cl010276575) 的 2.29 米、蹄足和柱下两层叶饰相符。西边一件约 1.841 米，分层三角底座、爪足与顶端尖饰更符合 [LL 33](https://collections.louvre.fr/ark:/53355/cl010250196) 的 1.86 米。把两柱轴线分别挪近、挪远墙体 10 厘米也无法用同为 2.29 米的 LL 34 解释较低一件。原先两件同高的猜想已撤回。仍需复核高柱顶饰以及 2019 年后的位置。两柱之间的 MR 3325 约 1.834 米，档案为 1.80 米。

南门开口上端两角分别距东墙约 7.61 米和 9.37 米，离地约 3.48 米和 3.45 米。这是内开口读数，不能当成门外框。红绿两瓶的底部读数均在 1.6 米上下，表中所列 0.53 米离墙量为推定。绿瓶局部被战神遮挡，不能据此确定两根槽纹柱的编号。花环祭坛 MNE 477 与上方 MNE 561 的候选位置均距东墙约 6.07 米。运行 `OPENBLAS_NUM_THREADS=1 python -B research/fitSouth616.py` 复核，也可加 `--write` 重算。这些测算未改变导览中的陈列。

### 616 厅场景与图版，2.93 版

[展位与障碍物](../src/rooms/piranesi/piranesi.js)采用北墙中点 (830.4, 139.55) 作为局部原点，向东为 x 正方向，向南为 z 正方向。内壁间距 14.62 × 8.22 米。保留一层图的东西向净跨，将纵深放在照片推算的 8.11 至 8.13 米和图上 8.84 米之间，给南门留出通道。净跨仍与烛台单独推算出的纵向距离有约 3 至 4 米的矛盾。南门朝 617 厅。西门按照片置中，门后借短折道衔接 615 厅的出口，转角没有现场尺寸支持。东门位置与叠合平面图的门边相差约一米。三处门的净宽约为 1.54、1.52 和 1.76 米。墙檐读数约 5.92 米，天花上表面、镜框深度、灯具间距与窗帘褶数为近似值。

东墙两柜采用馆藏宽高和进深。MR 292 的像身高 137 厘米，独立附件高 7.5 厘米，合计 144.5 厘米，另一条带附件总高取整为 145 厘米。西墙仅恢复有个体图版对应的两块人物浮雕。门旁的槽纹支座按厅照还原外形，尚不能指定藏品编号。两座大镜、石柱与成对器物的左右次序有待背签或柜签确认。未把 2019 年通道内的两张大桌认定为 2021 年常设展位。五件立体人物以分段截面拟合，面部、部分衣褶使用馆方图版，未见面仍用同材质近似。参考图中的战神像基座用于红石纹理采样。地砖的走向和深浅来自照片，逐块纹理、窗光、阴影、镜面与地面反射均为渲染近似。

[离线目录](616-plates.csv)共 164 条，按馆藏号及 ARK 去重。每件均有独立中英文介绍。可用 `python -B research/checkPiranesi.py --registers` 验证图片、署名和位置表，用 `node --test tests/piranesi.test.js` 检查视线、三门通行、底座支承及全部 43 个到达点。测算与待确认事项不出现在作品介绍中。

### 617 厅，门厅与两侧陈设室

[馆方一层导览图](https://collections.louvre.fr/assets/svg/niveau1.svg)将 343009 标在 616 和 618 之间。[2014 年馆方照片](../public/rooms/343009.jpg)正中可见与 [618 厅](../public/rooms/291805.jpg)一致的拱窗、帘幕和两根深色石柱。这一视线和 [2019 年东侧照片](https://commons.wikimedia.org/?curid=80288946)、[西侧照片](https://commons.wikimedia.org/?curid=80289223)共同支持进入南门前左侧为一号柜与马丁·卡兰室，右侧为二号柜与让-弗朗索瓦·勒勒室。图中 617 厅命中区最宽约 8.32 米，最大纵深约 2.86 米，向两侧伸出的短边不能直接当作两间陈设室的尽头。两室内有玻璃阻隔和不同地板。未证实访客可以在家具之间行走。

[65 项比对](617-comparison.csv)来自[原始位置与复核表](617-audit.csv)及[图版表](617-images.csv)，共 217 张较新图版，65 张首图已读取、核对尺寸并记录了 SHA-256。OA 6526 较新记录为未展出。[新增的杜巴里夫人斗柜 OA 11293](617-additions.csv)在全库旧档中登记于凡尔赛，[2026 年 8 月 11 日修订的馆方档案](https://collections.louvre.fr/ark:/53355/cl010104992)列入 617 厅。2014 年柜照、[2018 年特写](https://commons.wikimedia.org/?curid=67228303)及 2019 年入口照可交叉确认其位置，配套器物随年代变化。OA 10939 至 10941 在 [2017 年](https://commons.wikimedia.org/?curid=61657491)尚在卡兰室斗柜上，2018、2019 年转到一号柜。当前资料不能推定为今天的完整陈列清单。

[11 张参考图](617-sources.csv)与[85 个照片读点](617-sightings.csv)涉及 54 个候选 ARK，含只能确定成对或同组关系的器物。未将候选数计作已确认展位。[尺度交叉检查](617-scale.csv)以两座斗柜的正面宽高、气压表和壁钟高度计算，像素每米取六项中位数。南门约宽 1.85 米、高 3.54 米。左右柜玻璃宽约 2.12 和 2.10 米。上下界来自读点端部各 ±2 像素与不同标尺的离散程度，没有涵盖纵深和镜头误差。此批为定位准备，尚未计入 2.93 版三维陈列。`python -B research/rothschild617.py` 可核对表间关系与测算，附加 `--photos` 和参考图目录可检验原文件。


[66 份导读](617-readings.csv)由[历史档案](617-audit.csv)的 65 个 ARK 和补查的 OA 11293 组成，表中仅保存中英文名称和作品说明。卡兰室茶桌在画面里因透视呈椭圆，OA 10658 的实测直径为 80 厘米，圆形桌面与音乐亭椭圆厅的名称要分开。

### 勒勒室后墙与两侧写字柜

[后墙控制点](617-leleu.csv)来自 Tangopaso 的三张照片。取 [2019 年正面](https://commons.wikimedia.org/?curid=80289286)、[2018 年左侧](https://commons.wikimedia.org/?curid=67238116)和[2018 年右侧](https://commons.wikimedia.org/?curid=67238094)照片，拍摄时间分别为 11时04分22秒、12时50分02秒、12时49分54秒。Commons 原始 EXIF 均为 Canon PowerShot G15、6.1 毫米。缩放到 960 × 720 像素，以有效横宽 0.293 英寸推算像距约 787 像素。模型假定三张照片中的挂毯、两只蓝瓶与两柜位置不变。假设后墙与两侧墙垂直，取 OA 9389 挂毯中点下方墙脚为原点，面向挂毯时向右为横向正值，向镜头为离墙正值。

标尺包括挂毯宽 2.74 米、OA 4094 双瓶含盖高 47.5 厘米、OA 11177 长椅高 1.003 米、OA 5166 和 OA 5167 两座柜各自的宽高与 45 厘米进深。对蓝瓶到墙距离取 21 厘米、长椅背到墙距离取 18 厘米作为弱约束。以 29 个读点同时拟合三台相机和家具位置。后墙宽约 3.91 米，挂毯下缘离地约 86 厘米，两柜近后墙的一端分别距墙约 1.18 和 1.19 米。基准焦距下最大单轴残差约 6.35 像素。[敏感性表](617-leleu-focus.csv)给出焦距上下浮动 6% 时的结果，墙宽约为 3.89 至 3.94 米，正面机位离后墙约 3.99 至 4.46 米。机位不等于玻璃平面，此范围仅表示焦距敏感性。侧墙转角较暗，影像畸变、玻璃折射、挂毯与墙面的间隔以及两年之间的移位均会影响测算。

运行 `OPENBLAS_NUM_THREADS=1 python -B research/fitLeleu617.py` 核对两份表格，读点变化后可加 `--write` 重建。


### 卡兰室、东侧观察口与一号展柜

[107 处读点与逐轴误差](617-carlin.csv)把挂毯、小桌与过道中的一号柜放在同一组坐标中。采用 Tangopaso 的四张照片，分别为 [2019 年左侧](https://commons.wikimedia.org/?curid=80289021)、[2019 年右侧](https://commons.wikimedia.org/?curid=80288992)、[2017 年右侧](https://commons.wikimedia.org/?curid=61657491)和 [2019 年从过道斜看观察口](https://commons.wikimedia.org/?curid=80288946)。以面朝东方后墙观看 OA 9390 时挂毯中心下方墙脚为原点，横坐标向右即向南为正，离墙方向朝西。[相机表](617-carlin-poses.csv)与勒勒室使用相同的旋转定义。四张图均按 960 × 720、Canon PowerShot G15、6.1 毫米处理。

- [拟合程序](fitCarlin617.py)将同一批家具投影到各张照片，以 2.68 × 3.29 米的 OA 9390 挂毯、宽 1.125 米的 OA 11294 斗柜、直径 0.80 米的 OA 10658 圆桌等作标尺。圆桌从圆周 300 个点取投影极值。表内桌缘处的三维坐标记圆心，只有表中给出读数的那个方向参与计算。2017 年的三只浅蓝瓷瓶与后来斗柜中央摆放的大瓶分开处理。后者仅为两张图之间的定位点，身份待核。珠宝箱上盖的宽、书写柜外檐的高、小像垫板的厚度及两侧基座离墙距离等为带约束的估值。按各点的像素权重分母归一化，用柔性绝对损失降低遮挡与移动的影响。
- 后墙宽约 4.00 米，挂毯下沿高约 81 厘米。两侧柜子从距后墙约 1.14 米处起，茶桌中心距后墙约 2.36 米。过道侧观察口宽约 1.44 米、高约 3.30 米，外沿离后墙约 4.22 米，里口约 3.42 米。玻璃候选面取里口，尚须确认实际安装槽。不能把里口当成过道边线。焦距上下调整 6% 的[三次计算](617-carlin-focus.csv)给出室宽 3.98 至 4.02 米、外沿深 4.07 至 4.39 米、里口深 3.31 至 3.55 米。这些范围没有计入畸变、墙面不平行、读点和陈设调整的影响。
- 过道的南墙距观察口轴线约 1.7 米。一号柜以 OA 11293 斗柜及 OA 10545 气压表为尺，拟合到玻璃宽约 1.83 米，柜底比地面高约 13 厘米。2014 年图没有参与求解，直接按[早期标尺](617-scale.csv)会得到 2.12 米。斗柜、壁钟、玻璃分别在不同的深度。以 2014 年左柜玻璃顶边约 264 像素、下边约 274 像素、高约 436 像素交叉核对，平均宽高比 0.617。乘以斜拍拟合的玻璃高约 3.03 米，宽约 1.87 米。它依赖前述高度，不能作为第二个独立的绝对尺度。建模优先使用斜拍的玻璃面尺寸，保留早期读数。南门和二号柜也需另行校准。
- 基准像距下各轴绝对残差中位数 1.76 像素，最大约 26 像素。误差较大的是早期照片里写字桌的前脚和圆桌下缘。一号柜及其内物件的最大单轴差约 8.62 像素。开口两面只在一张图内有完整边界，依赖直角和水平地面的假设。

运行 `OPENBLAS_NUM_THREADS=1 python -B research/fitCarlin617.py` 复核，加 `--write` 重新生成三张表。


### 西侧观察口、二号柜及南门复核

用 [2019 年另一方向的照片](https://commons.wikimedia.org/?curid=80289223)独立拟合[西侧的 22 个读点](617-passage.csv)。原点和坐标方向沿用西侧勒勒室的坐标，横向正值朝北，离墙方向向东。图中二号柜的左下角被截断，只取三处可见的玻璃转角。用 OA 9389 高 3.26 米定位后墙，用 OA 9589 柜高 87.3 厘米、OA 10541 高 82 厘米和 OA 5190 高 54 厘米约束展柜侧。壁钟和灯臂的读点各自有离墙距离，斗柜大理石台面直至玻璃间留出空间。朝勒勒室的门洞宽约 1.46 米、高约 3.35 米，外沿至后墙约 3.91 米、里口约 3.25 米。二号柜玻璃宽约 1.85 米，底板距地约 14 厘米。相对于观察口轴线，过道南墙向南约 1.72 米。最大单轴残差约 6.93 像素，见[焦距敏感性](617-passage-focus.csv)。

[过道与南门估算](617-span.csv)将两侧独立求得的玻璃净宽转到 2014 年[正视图](../public/rooms/343009.jpg)。以前缘约 265、263 像素换算，每米约 145、142 像素。假定玻璃面与门套外表面接近共面，取两者平均。南门开口约 1.61 × 3.09 米。东西两柜的中线分别在南门中线以东约 2.19 米和以西约 2.22 米。两侧观察口外沿之间距离约 7.16 米，加上两间侧室的深度，得东西向总长约 15.29 米。焦距敏感范围分别约 6.99 至 7.33 米与 14.78 至 15.81 米。初期标尺估得的 7.16 米为两柜外端之间的距离，新估值量到过道两侧墙面，两者数值相近属巧合。两柜外端间重新估得约 6.25 米。门套遮挡、镜头透视、柜门上下宽度差、里口与玻璃槽的位置仍需核对。南墙玻璃未必与门洞同面。北墙的陈设不能仅据南面镜像推断。

运行 `OPENBLAS_NUM_THREADS=1 python -B research/fitPassage617.py`、`python -B research/span617.py` 核对西侧与南面。调整读点后按照卡兰室、西侧、过道的顺序加 `--write`。这里的测算仅供校准展厅和检查碰撞范围。


### 617 厅的场景与档案校验

位置表在 [rothschild.js](../src/rooms/rothschild/rothschild.js)。采用导览图 (830.3, 155.4) 为原点，+x 向东，+z 向南，每图单位 0.65 米。面对陈列室时的左右坐标相对观察者，深度由挂毯墙朝玻璃递增。两侧陈列的最外缘分别在东 7.76 米和西 7.524 米。东门洞、玻璃和后墙在同一坐标系中的横坐标为 3.54、4.342、7.76 米，西侧相应为 −3.616、−4.273、−7.524 米。玻璃作为步行终点。取景和选取要同时通过门洞两端，避免从石壁背面点选。

因馆方图上 616 与 618 之间的距离有限，两侧室内净宽暂取 3.876 米。东侧比图像拟合约窄 12 厘米，西侧约窄 3 厘米。南面两柜玻璃取 z = 1.145 米，相对东门轴线约 1.70 米的初估向北移约 56 厘米，给柜深及与 618 共用的墙留出空间。两柜近玻璃的高度分别为 3.032 和 3.084 米，底座离地 0.132 和 0.137 米。北侧墙面、柜深、吊顶及灯轨缺少独立标尺。北门及墙面连续性优先按通行图复核。所有偏差留在本页和维护资料中。

卡兰室及勒勒室的成对摆件、扶手椅、壁灯能辨认组别及左右位置，未能读出逐件编号时，左右成员仍有互换可能。单色图版的纹样与材质色分开处理。三只浅蓝地瓶共用 OA 10939 彩色图上的花饰。蓝色高耳瓶和鎏金铜饰瓶按合照分别读取左右器身截面，方瓶按四面处理。钟表侧缘、人物背面与桌椅背部缺少可量测的视图。地面拼花、纸面微起伏、反射和灯光是参考实景外观的渲染近似。

[选件及馆方图版](617-plates.csv)覆盖 65 条历史记录和一条独立补录，共 66 个馆藏编号。推定摆放顺序及分析过程不写进双语作品介绍。运行 `python -B research/checkRothschild.py --registers` 校验 66 幅馆图和 11 张室内照片的校验值、分辨率及展厅清单。另用 `node --test tests/rothschild.test.js tests/hanging.test.js` 核对走道、柜体边界、桌面接触和 51 个初始视点的第一处射线命中。


## 618 厅布勒特伊厅的陈列核对

[馆方平面图](https://collections.louvre.fr/assets/svg/niveau1.svg)的 291805 位于 617 南侧，西、东分别是 619 与 620。平面图给出门间关系；穹顶画正视图显示半圆拱及八分结构。[2014 年馆方照片](../public/rooms/291805.jpg)从北门望向南窗，窗口两侧有石柱、镜面和烛台。镜里可见门洞和陈列柜，倒影不能当作新增展位。2019 年 2 月 8 日的[另一角度](https://commons.wikimedia.org/?curid=77243334)拍到黄褐石材底座、饰线与门楣，2014 年南窗前的底座颜色偏暗。两个视角不完全重合，不用石材颜色判断逐件编号。照片的作者、使用条件和散列值见[现场及穹顶参考](618-sources.csv)。

[快照清单](618-audit.csv)有 9 件，24 个图像链接在复核时仍能匹配。[馆藏首图](618-comparison.csv)逐件登记下载尺寸、来源和 SHA-256。[斑岩盖瓶 MR 2818](https://collections.louvre.fr/ark:/53355/cl010114450)于 2026 年 2 月 13 日修订的馆方记录列于 614 厅。未能从现有照片判定它在 618 的具体旧展位。两对大型斑岩瓶同样缺少足够的陈列细部。

三份女像烛台记录的同组链接均指向 [OA 5242](https://collections.louvre.fr/ark:/53355/cl010098596)。其 2026 年 8 月 11 日记录给出 618 厅、高 144 厘米、宽 57.5 厘米、直径 30.5 厘米，图像列表为空。详见[补录表](618-additions.csv)。OA 5243、5244、5245 的馆图可以区分持杖方向，不能仅据此把四个馆藏号逐一指定到门边和窗边。保留[十份双语导读](618-readings.csv)。OA 5242 未并入 2025 年 6 月清单，展位尚未发布。

### 侧门和两座烛台的尺度

用 2019 年照片的 960 × 1280 像素版本，读取门楣、墙脚线、柱脚、铜像底座和烛枝两端。[门洞拟合](fitBreteuil618.py)以门墙底部中心为零点，向画面右侧为横向正轴，朝室内为深度正轴。Canon PowerShot G15 的 EXIF 焦距为 6.1 毫米，长边焦平面密度为每英寸 2816000/293 像素。按原图长边 2816 像素和缩略图长边 1280 像素折算，使用 1049.15 像素为基准焦距。柱心离墙 0.31 ± 0.15 米仅作拟合约束。

两种烛台的馆方高度为 1.415 和 1.44 米。取均值校准到最高烛座上缘，得到[门宽 1.47 米、高 3.16 米](618-passage.csv)，两柱中心距约 2.39 米，支柱高约 1.32 米，单轴均方根残差 4.67 像素。分别改变焦距 10% 及使用两种高度，门宽在 1.46 至 1.48 米之间。若总高包含电烛直至火焰，门宽约为 1.30 米、高 2.78 米。两种假设之间的差异超过焦距变化造成的差异。暂不把该估值套用于所有门洞。


### 放射状石材地坪

在 77243334 照片底部 175 像素内逐点记录五圈可读的黑色菱形，共 66 个中心。以门柱拟合的相机将像素射线投到地面，[连续角距拟合](618-floor.csv)显示结果对等效焦距和俯仰很敏感。先不假设展厅为正八边形，也不将地面圆心强行移到门的垂直平分线上。

[整数圈数比较](618-pitch.csv)分别检验每圈 29 至 37 块的假设。第 1、3、5 圈全部点和门柱读数参与拟合，第 2、4 圈各只取中间一点确定半径，其余 25 个点单独验算。每圈 32 块时，这 25 点的单轴均方根残差为 1.549 像素，33 块时为 1.601 像素，两者差异小于人工读数误差。32 块时等效焦距约 1067 像素，更接近 EXIF 推算的 1049 像素。仍需用覆盖整圈的照片核对。

暂取 32 块的结果供后续复原试配。地砖角距 11.25°，五圈半径从外到内约为 2.38、1.91、1.55、1.24、1.00 米。相对于所测门墙，圆心距墙约 2.87 米，向画面右侧偏约 0.31 米。该偏移可能来自镜头及墙面近似，不能直接用它移动馆方平面图。约束加入后门宽 1.47 米、高 3.15 米，两柱中心距约 2.37 米。若把火焰高度算入器高，所有半径会进一步缩小约 13%。画面最内侧的裁切区域和被柱脚遮挡的区域仍待核对。

用 `python -B research/breteuil618.py` 检查两组目录。可用 `--photos` 指定存放七张维基共享资源缩略图和 OA5242.json 的目录。先后运行 `python -B research/fitBreteuil618.py`、`python -B research/breteuilFloor618.py`、`python -B research/breteuilPitch618.py` 可重算门柱及地坪，参数 `--write` 更新对应的表。


### 穹顶图版的方向

[卡莱穹顶 MNR 572](https://collections.louvre.fr/ark:/53355/cl010074461)的[六幅图版](618-dome.csv)包括一幅仰视全景及五处细节。第一幅馆图为 584 × 650 像素。图片左侧唯一开窗的拱口正上方有两尊举臂女像，与 291805 房间照片南窗上方相合。红帷幕下的斜倚人物在其对面，作为北向标志。仰视图的右、下、左、上依次对应北、东、南、西，不能按俯视平面图直接套用。

[穹顶校准](breteuilDome618.py)读取中央天空、内外金线的三个边界框，取三者中心均值 (291.17, 324.00) 作为局部极点。[八处拱口读数](618-arches.csv)按顺时针列出拱顶和两端的像素坐标。八个拱顶接近等角排列，各拱的可见宽度并不相同。馆藏直径 3.50 米是绘画档案中的尺寸，不能单独拿来确定整个房间直径、顶高或穹顶曲率。运行 `python -B research/breteuilDome618.py` 核对方向及图版，附加 `--photos` 时读取参考目录中的 cl010074461.jpg。


### 618 厅模型与跨厅照片

以图上 (830.3, 164.9) 为原点，正东为 X 正向、正南为 Z 正向，单位为米。[建模平面](../src/rooms/breteuil/breteuilPlan.js)保留南北通道中线和 617 厅的南门。南边固定为窗。东西门取宽 1.469 米、高 3.152 米，北门取 617 厅已使用的 1.61 米和 3.09 米。四条正面内墙离中心 2.70 米，留出外层墙体并避免侵入邻室。相对拟合值 2.869 米，墙距缩短约 17 厘米。四角按斜镜切去 1.081 米。镜面只反射本室，镜中的邻厅采用简化的室内漫射光。窗旁两柱按照片做建筑构件，尚不能确认它们与列在 617 厅的石柱档案是否同一物。

[2019 年侧门照片](https://commons.wikimedia.org/?curid=77243334)中央红帷幕和卧姿人物对应馆方仰视图上缘。比对[2025 年从 620 厅回望西门的视角](618-crossing.csv)，可以看到同一门上方的白帷幕图案及门北侧灯座。按两张照片将门读为西门。现场次序可再查 620 厅照片和 2014 年 617 厅向南的馆图。前者同时拍到瓷器柜，后者拍到南窗和中央留白的拼花。西门白帷幕按图像上顶 (308,469) 和两侧 (218,575)、(394,579) 取样。其余两门的半圆壁面保留浅色底，缺少能确认细部的正面照片。

四座烛台的柱心设在 X 为正负 2.394、Z 为正负 1.1835 米处。东西两对的姿态参照杖在左手或右手的馆藏图，并按支柱位于门侧的关系排列。对称关系可由图像核对，具体到编号的安排仍属推定。同姿态的 OA 5243 和 5244 可能互换，OA 5242 和 5245 也可能互换。OA 5242 的 2026 年档案没有单件图，故[图版登记](618-plates.csv)的图序 0 记录整组照片，保留原始 MPO 文件、EXIF 方向 6 与显示尺寸 2112 × 2816。照片不作为单件识别凭据。2014 年的深色支柱与后来照片的浅黄色柱石不一致。模型用 2019 年样式，支柱高 1.294 米。像身衣褶、手臂和十二枝烛托按外轮廓建立，未经三维扫描。

[穹顶贴图配准](breteuilDetail618.py)以 584 × 650 馆图为基准，X 从左向右、Y 从上向下。SIFT 匹配后用 6 像素误差上限的 RANSAC 估计单应矩阵。71634267 图上有 1,211 个内点，101555464 图有 1,277 个。前者在馆图半径 110 至 135 像素带的中位残差约 0.92 像素，后者约 1.53 像素。采用前者对中央画面局部取样，半径 151 至 166 像素间过渡到馆图。图像边缘外不取样。起拱高 3.594 米、顶心高 6.187 米是依据门高和图像比例作出的外形估计。地面采用 32 等分对数半径近似，五个菱形环的模型半径约为 2.381、1.915、1.539、1.238、0.996 米。

运行 `python -B research/checkBreteuil.py --registers` 核对 10 个馆藏编号与 25 张图、5 个现场和细节视角、9 行快照及 5 个交互展位。`node --test tests/breteuil.test.js` 检查门洞连通性、模型遮挡、镜面和展品入口。

## 619 和 620 厅的瓷器柜

[馆方一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)内的 291806 和 291807 分列 618 厅两侧。按图面单位 0.65 米换算。两间北侧凹室的平面中线分别取 822.1 和 839.0。前者是 819.7 与 824.5 的中点，后者是 836.3 与 841.7 的中点。两条中线距 618 厅中心约 5.33 和 5.66 米。东西通道沿 618 厅横轴 164.9，北端墙线按图上 158.5 回退至内衬面，柜体背板距通道中线约 4.04 米。图线有厚度，0.13 米取样步长及门洞宽度均限制精度。

### 对照与取舍

[两张全柜照片](619-620-sources.csv)由 Tangopaso 在 2019 年 2 月 8 日拍摄，以缩略图原始像素为参照。左柜、右柜的编号从面对展柜的方向读。620 厅在[朝向 618 厅的照片](https://commons.wikimedia.org/?curid=159447503)中可同时看见西门、茶具柜和蓝瓶柜。由此及[馆方照片](../public/rooms/291807.jpg)互证北侧的柜序。619 厅按北面壁龛位置、相向窗户的倒影和右侧 1C 柜茶具来判断，方向的把握低于 620 厅。291806 的早期室内照出现大幅挂毯、书桌和座椅，没有作为瓷器架定位图。619 厅的原始照片映射保留在馆图数据中供追查。

本次只复原两座 1B 柜的陈列。619 厅照片中可见 OA 11027、OA 11028 一对壁灯，较新记录均为未展出。OA 11300、OA 11301 只登记了厅号。四只双烛杯香薰器与钟同柜，但仅从照片不能唯一判定属于路易十五还是蓬帕杜夫人的一对。620 厅 OA 10890 为一个馆藏号下的两只盖瓶，同一档案由两个几何点位打开。中层 OA 11024 至 11026 与 291807 图中的摆放有差别，统一采用 2019 年的照片。未用同套其他作品的图替代无图的 OA 11065、11066、11067 和 11078。

### 位置与尺度

- [619 厅的 18 个点位](619-bay.csv)和[620 厅的 22 个点位](620-bay.csv)记录器物的中心横坐标、上下缘、档案高度、相对中线和相对承托线距离。承托线指柜内最下层台面。柜底面离地暂取 0.53 与 0.47 米，源自照片里最下层至地砖接缝的距离与器物高度之比，误差估计约 0.10 米。
- [计算脚本](porcelainBays.py)用中位斜率估计每米在照片上占据的像素随横向位置的变化，再积分换算横向距离。619 厅中线为 232.58 像素每米，留出同一馆藏号后反推高度，绝对误差中位数 0.80 厘米，最大 3.44 厘米。620 厅为 183.77 像素每米、中位数 1.09 厘米、最大 5.40 厘米。此项只衡量同一照片内的高度拟合，不是三维绝对位置精度。底部落在基线以下的点位上调至台面。
- 玻璃与背板之间约 0.53 米，普通器物的中心暂置于背板前 0.244 米，壁灯取 0.117 米。纵深主要由侧壁透视和最大一件深度约 31 厘米约束，预留约 0.15 米的不确定性。两柜的宽度按照片拟合和壁龛净宽分别取 2.50 和 2.52 米。玻璃倒影由南窗投影近似，地面斜铺浅色石板。侧柜尚未逐件建模，部分人物、船形器和壁灯只重建了正面轮廓及侧边。对称器物以馆图剖面旋转成形，背面图案需要多视角核实。所有数值保留在研究记录及维护表中。
- 图版对应[619 厅登记](619-plates.csv)和[620 厅登记](620-plates.csv)。两厅有 174 条档案，其中 39 条可在柜内点选，另 135 条提供双语文字。共有 271 张离线馆图，包含每一件已定位器物在复核日列出的全部图片。运行 `python -B research/checkPorcelain.py` 重算高度差并按来源、图序、署名、图片摘要及中英文正文核对。运行 `node --test tests/porcelain.test.js` 验证通道、碰撞和 40 个几何点位。


## 621 厅西壁的两件陈设

两件作品已接入西壁场景。[2025 年 6 月的快照](621-audit.csv)在吕伊讷通道登记一幅[莫尼耶的肖像](https://collections.louvre.fr/ark:/53355/cl010066623)。旁边的[特申和约纪念物 OA 44](https://collections.louvre.fr/ark:/53355/cl010113966)在该快照中为未展出。2026 年 7 月 26 日修订的同一份 OA 44 档案列入 621 厅，且与[2023 年馆图](../public/rooms/291808.jpg)、[2025 年现场图](luynes/161319243.jpg)及[2023 年局部图](luynes/134740351.jpg)相符。模型按原 ARK 匹配，避免将同一件器物重复计入全馆总数。见[两份双语说明](621-readings.csv)和[两张参照图与八张馆图的来源及摘要](621-references.csv)。图片只供内部核对，署名和使用条件按各自原始链接。

[同一面墙的两次独立测算](621-wall.csv)以肖像中心为原点，横轴向画面右侧，纵轴向上。完整画框在 2023 年照片中被裁切。以画芯实测 114 × 146.5 厘米和馆图原件为准，用 SIFT 特征与 RANSAC 单应变换得到 314 个内点，中位重投影误差 0.34 像素。外推画芯四角，估得左侧双头鹰中心距肖像中心 1.490 米，低 7.4 厘米。2025 年现场图采用完整画框外缘 131 × 171 厘米，顶部徽章除外，结果为向左 1.585 米、低 7.1 厘米。器物的推算高度分别为 35.22 和 36.76 厘米，与登记的 36 厘米相差不到 1 厘米。两个装框面的进深不同，水平估值相差约 10 厘米，绝对悬挂高度和人物画像顶端徽章仍需复核。可用 `python -B research/luynesWall.py` 重算。西壁方向以一层图 616、621 和 622 厅的开口关系推定。


[墙面端点复测](621-envelope.csv)把两张图的门框、墙角和白色檐口分别投影到肖像平面。画心到地面两次结果为 1.57 与 1.83 米，檐口下缘约为 3.01 至 3.27 米。按不同高度处的门框与内角反推，西侧可见展示面约 2.78 至 3.24 米。导览图 1_86 的西缘从 (844.3, 143.3) 至 (844.3, 149.7)，按项目比例每图单位 0.65 米折合 4.16 米。墙面与画框存在前后距离，两端由不同视角拼合，地图的分区边也可能包括门套和转角。该差值不足以证明需要移动通往 616 厅的门洞。执行 `python -B research/luynesEnvelope.py` 可复算这一比较。

模型取中心间隔 1.54 米，纪念物低 7.2 厘米，画心距地面约 1.70 米。保留平面图中的两个错位门洞和西侧墙线。顶饰简化为椭圆章，檐线、石材分缝和灯位参照通道现场图，未获得建筑施工图。执行 `python -B research/checkLuynes.py` 可检查两厅共 28 条馆藏记录、现场照片和 34 张图版。

## 622 厅的床龛、挂毯与壁炉

14 件可辨作品已经接入三维场景。[逐件复查](622-audit.csv)从 37 条旧记录追到 36 条现列本厅的记录。博洛尼亚犬 OA 6501 已列于 610 厅，不在 622 厅重复陈设。[36 份中英导读](622-readings.csv)只介绍作品。[图版对照](622-images.csv)保留新旧图序和版权。BF 00 15605 地毯无单件馆图，厅照中的地毯只作环境参考。

[53 张图的出处与校验值](622-references.csv)包含 35 件作品的馆方首图、木护壁的 6 幅附图、2021 年署名的 291809 厅照及 Tangopaso 的 11 张公共领域照片。馆方图片只供内部研究。年款来自照片署名时仅指版权年。现场图日期从 Wikimedia Commons 的原始拍摄日期读取。以导览图 1_88 为平面参考。西侧通往 621 厅，东侧通往 623 厅，两侧门轴不在同一直线上，见 [621 与 622 的交界](601-622-passages.csv)及 [622 与 623 的交界](622-632-passages.csv)。不能把厅照中挂毯遮挡的双扇门直接解释为可通行的出口。

[图像定位记录](622-landmarks.csv)按原图左上角起算像素。14 条能辨认单件，16 条只能确认组别，2 条仅见于较早陈列，4 条留待核实，另有调厅 1 条。候选组无先后顺序，禁止把编号与坐标按行内顺序逐一绑定。镜中倒影不再计数。面对床榻，左方为《朱庇特》和《爱神与普赛克》，右方为《巴克斯》和《维尔图姆努斯与波莫娜》。2016 年 2 月照片中床前有平顶桌，左侧门前有长椅，床左另见黑色落地钟。2021 年署名的正面厅照中这些位置已空出。OA 6878 是挂在墙上的气压计钟，不能据早期落地钟的轮廓将二者等同。

[壁炉台的三组独立比例](622-mantel.csv)采用座钟 OA 6880 的正面底座宽度作参照，按整件馆载宽 71.5 厘米换算，排除可见侧面和镜像。以底座中心为原点，向照片右侧为正。2016 年署名的木护壁第 6 幅图推得双瓶轴距 138.30 厘米。2018 年壁炉图与 2022 年近照分别为 109.22 和 110.79 厘米，两组后期结果相差 1.57 厘米。前两幅图推得壁炉台面宽约 1.97 与 2.12 米，暂保留这一范围。按座钟全高 77 厘米独立复算，所见瓶高与实测 54 厘米相差约 −1.3 至 +4.8 厘米。图中各物前后错位、底座宽度与整件宽度的差异及斜拍透视都会影响换算。上述差值只反映照片间的离散程度。独立壁炉条目的 508 厘米包含上部构件，不能直接用作台面高度。

[床龛与家具间距](622-alcove.csv)使用 950 × 500 像素的[厅照 291809](../public/rooms/291809.jpg)。取两侧门楣各两条直线，以四个交点的纵坐标中位数 274.6 像素估计地平线。假设画面已校正竖向透视，物体高度乘以底端至地平线的像素距离，再除以物体的像素高度，即可估算拍摄高度。四把同高的扶手椅按 98 厘米、卷盖写字台两端按 110.5 厘米作六次估计，结果为 1.54 至 1.61 米。单项另列上下端各偏移两像素的变化范围。

根据落地点到地平线的距离逐点换算水平位置，床龛两侧壁柱内缘间距约 4.79 米，床座前沿约宽 1.81 米，床侧两椅中线间约 3.34 米，前景两椅中线间约 5.17 米。表中的横向低值和高值只表示更换参考高度及消失点组合后的变化。椅背和前腿的深度差、地面遮挡、镜头畸变及后期校正均可能带来额外偏差。按一层图 1_88 中部的两条侧墙换算，室内横向跨度约 6.50 米，包含壁柱以外的空间。没有用织物的展开尺寸替代床宽，也没有从横向投影直接反推房间纵深。

在 `src/rooms/chevreuse/chevreuse.js` 中，局部坐标原点取图中 (855.04,143.3)，向东为正 X，向南为正 Z。沿用平面图开口，厅照无法给出拍摄方位。模型假定床头在图面北端，朝向、吊点和纵向坐标都要等第二组有共同基准的视角复核。局部 X 轴取两壁柱中心相隔 5.19 米，扣去柱宽后约 4.73 米，床座宽 1.811 米。靠近壁炉的椅子为避开炉框与出口，中线距床轴 2.14 米，较按对称分摊的前景椅间距推算值少约 45 厘米。壁炉瓶间距取 110.2 厘米。双女像座钟按馆图外轮廓制作浅浮雕。床座的两个正面分区和上表面单独映射 63662990 的不同区域。镜面采用厅照近似反射。地毯的配色和纹样仅用于环境。相机和三维展品均不改变展签上的馆藏尺寸。`research/622-plates.csv` 是 41 张图版的路径和摘要。

在项目根目录执行 `python -B research/checkChevreuse.py` 可复查图版、署名、导读、照片坐标和壁炉比例表。执行 `python -B research/chevreuseAlcove.py` 复核床龛尺度。改动取点后加 `--write` 重新生成各自的比例表。


## 620 厅 1A 茶具柜的双图核对

[两张参考图及署名](620-1A-photos.csv)覆盖 2019 年署名的馆方厅照 291807 与 Tangopaso 于 2025 年 2 月 5 日拍摄的[现场图原件](https://commons.wikimedia.org/?curid=159447503)。26 条单一候选已按现场图投影到三维展柜，并在两张照片中分别设置作品入口。杯身以截面回转，器柄、杯盖和金线单独绘制。未获杯身直径的个别器物以图中相对尺度补足外形，保存在 `bodyWidth`，展签尺寸只读取馆方记录。原图杯身挡住碟心的 OA 11360 采用 2025 年照片中分开陈列的碟面。

[30 组影像标记](620-1A.csv)按画面从上往下分为七排，每一排内自左向右。坐标原点为各自整张图的左上角，单位为像素。杯碟分开陈列时先记碟、后记杯。两张图各标出 51 个可对照的部位，涉及全部 32 条 1A 记录。其中 26 条为单一候选。第二排两套粉地器物无法确定哪套属于 OA 6242，哪套属于 OA 7226。底层两套花果纹杯碟分属 OA 12437 与 OA 12438，每套的杯和碟各有一条馆藏记录。保留这两组共 6 条候选关系，未按编号先后分配左右顺序。

[位置与尺度复算](620-1A-checks.csv)由 `python -B research/riahiTea.py` 完成。每次拿掉一组的所有标记，用其他标记拟合两张照片间的平面投影，再反算留出的标记。现场原图的偏移中位数为 5.82 像素，最大为 18.16 像素，最大值在被左边框遮住一部分的 OA 12439。另从 15 个单一候选的直立杯碟中读取上下缘，用馆方直径估算局部比例，中位数为每米 562.96 像素。每次留出一个碟，按另外 14 个反算直径，绝对差中位数 0.26 厘米，最大 0.82 厘米。这个检验只约束图中尺度，悬架前后错位和碟面倾斜仍会影响实际深度。


## 623 厅 8 号柜的罗昂餐具

[罗昂枢机主教餐具](623-rohan.csv)按馆方[套组记录 OA 9951](https://collections.louvre.fr/ark:/53355/cl010100696)的九条关联档案核对。套组共一件方形果盘和八只餐盘。2025 年 6 月快照中有八条单件记录，较新的馆方位置仍为 623 厅 8 号柜。套组总目和[第 5 号餐盘](https://collections.louvre.fr/ark:/53355/cl010117475)由关联链接补入研究清单，两者在 2026 年 8 月 11 日修订的记录中均标注未展出。总目不重复计算实物，5 号盘保留两张图版链接及署名，不设展位。馆方厅照 291810 裁去了上部，现有材料不足以把同纹的各件盘子定位到各自的挂点。原始快照保持不变。


## 623 厅的调陈与展柜辨识

[位置核对表](623-locations.csv)保留[馆方记录](623-audit.csv)中的原柜号和修订后的地点。原有的 140 条藏品记录中，125 条仍列在本厅，其中 123 条可查到柜号。其余 15 条分别记入 605 厅 6 条、617 厅 1 条、阿让雅各宾教堂 2 条和未展出 6 条。例如 OA 10039 的位置从 623 厅 9 号柜变成了 605 厅 4 号柜。检索时必须同时限定厅和柜。[中英导读](623-readings.csv)与原有 140 条一一对应。位置复核留在研究目录。140 条导读已接入档案，单件交互限于下文确认的 8 件。

[照片目录](623-references.csv)收录 44 张原有记录的馆图、2 张第 5 号餐盘的对照图、馆方厅照和两张现场照。图像来源、权利人和摘要逐张登记。[照片取点](623-landmarks.csv)以各自文件左上角为原点，单位为像素。4 号柜和 8 号柜共 39 条，按能否独立辨认分别标记为可辨、候选、组内待分和待核。

- **4 号柜**。2019 年现场图的题名用的是 Room 56。根据漆柜、金框、圆桌、座钟和带盖器的组合，与现行 4 号柜的藏品对照，不能从旧厅号直接换算。27 条中 5 条可辨、5 条候选、10 条只辨到组、7 条尚待核实。左后立柜的锁孔位置和两只卧犬柴架的前爪方向有区分作用，但仍缺其他角度。
- **8 号柜**。馆方厅照中，横板左端的 OA 11000、中央的 OA 8051 和下排左侧的 OA 7195 可辨。方果盘和水禽纹盘暂列候选。七只罗昂餐盘按一组保留，厅照中只能读出四处完整盘心。横板右端另有一座未能关联馆藏号的白色人像。
- [局部比例](623-8-scale.csv)分别用左右两列盘子的馆藏直径和画面高度估算。上下缘各留 2 像素读数余量。按背墙比例，左端人像约 19.7 至 26.9 厘米，涵盖 OA 11000 的记录高度 22.4 厘米。右端人像约 21.0 至 27.4 厘米。层板和背墙的深度仍不确定，不据此指认为 610 厅一对约 12 厘米的园丁像。
- [罗昂餐盘对比](623-rohan-comparison.csv)将 2016 年近照与八只盘子的馆图比较。OA 9951 2 的两张图分别有 127 和 322 个符合平面投影的匹配点，合看能覆盖三处鸟纹开光。其他盘子的匹配点为 13 至 28 个。近照能帮助辨认单件，照片里却看不到整柜，不能由此推断它在厅照中的挂点。

用 `python -B research/checkSchlichting.py` 核对档案、读稿、照片摘要、分组和尺度。用 `OPENBLAS_NUM_THREADS=1 python -B research/rohanPlate.py` 复算近照与各件图版的特征匹配。

### 623 厅 8 号柜的相对位置

[水平投影与高度](623-8-projection.csv)在同一张 950 × 500 厅照上量出六个盘面轮廓的横向宽度，并用上文的直径和纵向读数分别估计水平方向与垂直方向的局部比例。程序先对每列计算三个值的中位数。平面透视投影下，水平像素比例的平方根近似随横坐标线性变化，纵向比例则直接作线性插值。各边和中心取点均允许上下或左右偏移 2 像素。表中范围表示改变读数的敏感性，未包含盘面倾角和展柜纵深引起的系统偏差。

两列盘心间距估计为 52.52 厘米，范围 46.42 至 59.76 厘米。以横板中央 OA 8051 的投影为横坐标原点，左侧 OA 11000 约在左方 36.85 厘米，右侧未具名人像约在右方 32.48 厘米。这些数值投影在背墙平面上。按该平面估出的两件已辨人像高度为 24.13 和 23.95 厘米，分别比档案所列高出 1.73 和 0.95 厘米。横板向前伸出会改变实际比例。高处的罗昂餐盘不按编号分配位置。执行 `python -B research/schlichtingShelf.py` 可复核本表。

## 624 厅沿桌方向与挂毯位置

`624-references.csv` 收录馆方 291811 厅照、OA 11930 挂毯与 OA 12371 1-12 餐盘的馆藏图，以及 Tangopaso 拍摄的桌上加热器 OA 12878 和 Shonagon 拍摄的两件油醋瓶架 OA 10602 与 OA 10603。图像在 `auguste/` 和 `public/rooms/`，出处、日期字段、署名和文件摘要见表。首图日期取档案修订日，厅照年代取署名年，两者均不表示拍摄日。档案复核时 38 条均在本厅。[38 篇中英文导读草稿](624-readings.csv)逐条对照馆藏号，包含挂毯、餐桌织物、边桌和乔治三世餐具。OA 12371 1-12 按一条档案处理。2014 年署名的厅照不能证明后来入藏的桌上加热器在此图中的位置。餐盘是一条包含十二件的记录。桌尾镜框前方的实际器物与镜中成排的重复影像必须分开。照片中的一对四枝烛台归在 OA 10609、OA 10610 这组，不指定单件前后次序。

馆方挂毯图宽 1500、高 938 像素，在 950 × 500 的厅照中只取横坐标超过 320 的右墙作对应。`624-matched.csv` 保存以左上角为原点、向右向下为正的 738 对 SIFT 特征点。用近邻距离比 0.84 和 RANSAC 3 像素筛选，再以通过筛选的点拟合平面单应矩阵。重投影中位距离 1.06 像素，左下角约为 (325, 294)，右下角约为 (891, 380)，右上角在画幅外。沿挂毯长边的消失点约为 (40, 250)。这与桌尾镜子里的收束方向相符。右上角属于外推，图像边缘和毯边也未必重合。

以镜头接近水平、墙面竖直、挂毯平展为条件，已知物高乘以底端到消失点的纵向像素差，再除以投影高度，得到底端相对镜头的落差。挂毯为 479 × 285 厘米，左右两边的估值分别为 51.6 与 50.4 厘米。两座烛台高 55.5 厘米，近处取横坐标 503、顶底纵坐标 272 与 403，远处取横坐标 264、纵坐标 259 与 332。由此估算桌面比镜头低 64.8 与 62.3 厘米。挂毯底边可能高出桌面约十余厘米。各取点及消失点纵向浮动 3 像素，近烛台估值在 62.0 至 67.9 厘米之间，远烛台在 57.6 至 67.9 厘米之间。摄影校正、台座曲面、镜头俯仰与挂毯起伏的系统影响未计入。绝对标高、桌长和盘距仍待核对。桌布 OA 12523 的 550 × 220 厘米包括垂边。

运行 `python -B research/checkAuguste.py` 复核来源和投影，附加 `--match` 可从原图以 0.76、0.84、0.92 三个距离比重新配准。统计依赖 NumPy 和支持 SIFT 的 OpenCV 4，游览无需安装。

## 625 厅吉马尔府邸护壁与室内陈设

`625-audit.csv` 中原有 14 条档案。复核仍在本厅的 12 条与已改列未展出的两件模型分开处理。Tangopaso 于 2018 年 2 月 14 日拍摄的 66771644、66771674、66771695 号照片可辨认 V 6159 与 OA 12209 的旧展陈。`625-readings.csv` 保存独立的中英文导读草稿。`625-references.csv` 列出 13 张馆方首图、8 张 Tangopaso 现场图及馆方 291812 厅照的署名、链接与摘要。馆方图片日期口径同上，Commons 取原始拍摄日。原图存于 `guerrand/` 和 `public/rooms/`。这些材料供研究，尚未给 624 和 625 厅增加可交互展位。

`625-landmarks.csv` 的 49 个识别点以表中图像原有像素为单位，原点在左上角。点位用于辨识局部，不能当作物体几何中心。以面向浅蓝色双扇门为观察方向，左侧分格窗前有两座黑漆矮柜 OA 10477 与 OA 10478，右侧为镜框、斗柜 OA 10480 和柜上转盘座钟 OA 8937。正前方有踏板竖琴，右侧有一对蓝色扶手椅。镜框两边的壁灯与矮柜上的人像烛台分开，镜中座钟及灯臂不重复登记。两椅、两矮柜与两壁灯各自只保留成组候选。八枝吊灯 OA 9940 位于门前上方。门前小圆桌 OA 7624 的花卉瓷板、镂空围栏、三腿及搁板可对照 50509371、68365741 和 135166670。2018 年 4 月及 2023 年 7 月的现场照均见此桌，馆方护壁首图和厅照未见，不据此认定永久固定位置。

座钟 OA 8937 的馆方图与题名相符，快照文字描述的珐琅板却与之冲突，导读据图叙述。Commons 50509348 的题名标 OA 10543，图中海豚、浅色座与深色圆章很接近 OA 8937，但与 623 厅 OA 10543 的馆方图不符。该照仅作造型比对，不改馆藏号。

`625-harp.csv` 在 Tangopaso 2023 年 7 月 7 日所摄 E 2002 13 3 的 960 × 1280 图上记录 53 个导向点。以顶点纵坐标 8 和琴脚 1256 对应高 174 厘米，其余各点换算为相对琴脚的纵向投影，取点上下浮动 5 像素。只用于轮廓，未校正景深与镜头倾斜。档案中的厚度 46 厘米不可当作侧视图宽度。

`625-door.csv` 在按比例缩至 920 像素宽的 OA 12375 馆方首图上记录中央墙的门扇、外框和墙面横向读数。馆方未明确各组尺寸和部件的对应关系。若门楣上沿至地脚为 315 厘米，净宽投影约 118.59 厘米，与登记的 120 厘米接近。若为 300 厘米，净宽投影约为 112.94 厘米。表中每条边允许 3 像素读数变化，未覆盖透视和构件间进深造成的偏差。两种假设均留存，不作为建筑实测。执行 `python -B research/checkGuerrand.py` 可离线复核，附加 `--write` 可重算竖琴和门的数据。


### 623 厅三维陈列及误差范围

将 `src/core/levels.json` 中 291810 的局部原点选在 (865.1, 145.5)，沿用一图上单位 0.65 米。南北长约 13.91 米。北侧横向过道对应 622 与 624 厅的门洞，南侧东向开口连到 629 厅。以纵向延伸的两列玻璃展柜、尽头窗扇和门套为主要约束。采用向南看时 8 号柜在右、4 号柜在左的解释。照片没有同时给出方位标和沿墙柜号，柜位落在走廊哪一侧仍可修订。玻璃之间约 2.61 米，柜内纵深约 0.83 米，顶棚高约 4.17 米。以上布置为场景参数。走廊只复原有证据的两处柜内陈列，其余使用素色护壁过渡。墙漆、石材、反光和灯光按照片近似，窗扇外的景物未复原。

8 号柜以层板顶 1.498 米为基准。两座素瓷像使用正面馆图轮廓浅浮雕。OA 7195 按直径 24.4 厘米生成盘底、凹面与盘沿，纹样取馆图。四个上层盘面使用厅照对应区域，中心高度各参照 `623-8-projection.csv`。该组按同一套号 OA 9951 的七只餐盘检索，排除方果盘和已撤展的第 5 号盘。四个盘面不增加单件展位统计。没有辨出馆藏号的第三个人像、另外两个候选盘和被照片裁去的挂点暂不布置。

4 号柜的 OA 5472、OA 11296、OA 11308 和 OA 10554 采用档案中的高度 96.3、77、53.5 和 20 厘米。照片中柜顶左侧的座钟保留原图轮廓，杯盏放在其右。画框 OA 6511 无可用登记尺寸。模型暂取宽 69.5、高 78.9 厘米，画框内孔留空。木桌使用登记的 42.2 厘米宽度和 38 厘米桌面直径，围栏和桌腿细节按馆图模拟。柜脚、贴面与柜顶器物的水平坐标为目测，未作多机位三角测量。

在项目根目录运行 `python -B research/checkSchlichtingDisplay.py` 可核对实际接入的照片、文字和八件单品，`node --test tests/schlichting.test.js` 复核通行、遮挡和四个组内入口，`node research/sullyWalk.mjs --queen` 覆盖跨厅步行。

### 624 厅餐桌投影与盘距

`624-table.csv` 为后续布展提供 17 处候选点。原始画幅 950 × 500 像素，左上角为像素原点。桌面原点设在左侧近处第一只完整盘子的中心。横向朝挂毯，纵向沿挂毯向桌尾镜子，单位厘米。第 1 至 7 行只选盘沿完整且处于镜框前的银盘，镜面在盘列左侧约纵坐标 326 像素处与桌边相交。其他器物只记录可能的形制和候选组。带盖器的托盘中心是估计值，不能把每一行直接分配给馆藏号。

`table624.py` 从挂毯的 738 对对应点重新拟合单应矩阵。假设像素方正、相机近似水平，挂毯的 479 与 285 厘米为平面两轴长度，取变换至相机坐标后两轴单位长度相等作为焦距估计条件。利用两座高 55.5 厘米的烛台分别估计镜头高出桌面的距离。近端读数不变。复看放大图后，远端烛台在纵坐标 324 像素附近有一条可见底边，之前的 332 像素读数接近前方带盖器的托盘。两种读数都纳入扰动范围。采用 324 像素时，两座烛台分别给出 64.47、62.48 厘米。远端底座的遮挡仍会显著改变沿桌方向的定位结果。

若把光心固定在图像中心，并把 25 厘米盘子的轮廓放在桌面上，七个投影宽度全部偏窄，绝对误差中位数 7.5 像素。将七个盘位分成奇、偶两组，轮流用其中一组在 440 至 510 像素内拟合光心横坐标，再用另一组计算预测误差。盘沿高出桌面 0、1.5、3 厘米时，25 厘米盘的留出均方根误差分别为 2.62、2.77、2.77 像素，30.7 厘米盘则为 4.22、5.93、7.91 像素。前一组更符合图中轮廓，但盘面细节不足以认定它们就是 OA 12371 1-12 中的指定七件。

假设盘沿高 1.5 厘米、直径 25 厘米，用全部读数拟合得光心横坐标 501 像素、有效焦距 382.3 像素。此处只提供一种可能的拍摄参数。反投影计入了透视椭圆中心和实物盘心的差别。七个盘位首尾约 276.5 厘米，平均间距 46.08 厘米。用 600 次分区抽样、光心扰动、取点扰动和盘沿高度变化进行复核，平均盘距的第 5 至 95 百分位为 43.84 至 48.39 厘米。两烛台间距约 269 厘米，沿桌位置的不确定性较大。表中区间是所选假设下的敏感性范围，未计入镜头畸变、器皿倾斜、物体识别错误或馆方调陈。

在项目目录运行 `python -B research/table624.py` 可复核。程序只依赖 NumPy 和上文的对应点文件，附加 `--write` 可重新生成表格。

## 626 厅中央陈列与成对器物

2025 年 6 月的 25 条原始记录中，24 条在复核时仍列本厅，OA 12540 改列凡尔赛。`626-seen.csv` 记录逐一查阅的 25 张馆方首图的摘要、链接、尺寸和署名，便于复看时甄别是否换图。原图仍由馆方提供。[厅照 291813](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/_ES_3820.jpg) © 2021 Musée du Louvre, Dist. GrandPalaisRmn / Eric Sander，原幅 950 × 500。馆方厅照和单品图可能摄于不同年代。本节记录建模前的核对过程。交互范围见下文。

旧快照的 [OA 5497 1](https://collections.louvre.fr/ark:/53355/cl010113548) 只在关联字段中给出 OA 5213。2026 年 8 月 11 日修订的记录另列 [OA 5497 2](https://collections.louvre.fr/ark:/53355/cl010114787)。双方题名与关联字段相互指认，均在 626 厅，尺寸均为高 57、宽 26.6 厘米。第二只无独立馆图。另一个组内关联 [OA 5213](https://collections.louvre.fr/ark:/53355/cl010114296) 显示未展出。`626-related.json` 保留了 2026 年 12 月 16 日查阅的相关字段。`626-readings.csv` 中的补查项与原始快照分开，合计 26 条双语导读草稿。其他可能未被旧快照收录的藏品尚待进一步查找。

[中央墙定位表](626-landmarks.csv)以左上角为原点。油画 INV 4114、三门柜 OA 5498、柜面中央的三美神座钟 OA 6525 可独立辨认。画框的实宽 135.5 厘米对应 176 像素，正对镜头的柜面宽 152.5 厘米对应 222 像素。两者横向比例分别为每厘米 1.30 与 1.46 像素，画框与柜面明显不在同一纵深。柜面左右两瓶各宽约 38 像素，高约 80 像素。每条边允许 2 像素读数变化，宽高比范围分别约 0.40 至 0.55 和 0.40 至 0.55，均涵盖青瓷瓶 OA 5497 的 0.47，与蛇形双耳石瓶 OA 5270 的 0.65 有别。浅青色釉面及金色女像把手也与前者吻合。以柜面中线为原点估计两瓶分别位于左方 46.0 厘米与右方 45.3 厘米，未分配左右编号。横向范围只反映取点变化，柜上器物后退量不同还会引入比例变化。

结合后续查阅的[两张斜视厅照与分角度照片](626-angles.csv)，推定左为《秋》、右为《冬》，依据见下文。台座和两边只见少部分的角柜保留为配对候选，不推算画面外角柜的中心。执行 `python -B research/checkDavidWeill.py` 可离线复核 25 条原始档案的图片目录、关联器物、26 条导读和照片取点，附加 `--write` 可重算表格。


## 624 厅的餐桌与镜面

2.100 版接入 38 条[双语导读](624-readings.csv)和[馆方首图](624-plates.csv)。除 OA 11930 有独立展位外，19 个银器及瓶架模型与桌布对应 7 组 17 条相关记录。器形能辨识到组，无法单凭照片确定一组中各件的位置。桌布上的纹理取自 OA 12523 局部图，花纹大小和重复次数为示意。照片不能证实这块布在拍摄时已经铺在桌上。两件边桌及其他缺少定位依据的藏品保留在目录里。镜中形象不响应准星，也不增加库存或展位统计。

以一层图 291811 的 (874.3, 145.5) 为原点，图上每单位采用 0.65 米。将两端有镜面的餐桌置于南侧凹间，沿墙向东看时挂毯在右手。选这个方向是因为东西向通道连接 623 和 625 厅，凹间里沿南墙可以容纳完整挂毯。馆方厅照没有标出朝向，反向或其他布置仍需核实。桌面暂取高 83 厘米，长 512、宽 152 厘米。按 OA 12523 的总长宽计算两端下垂各 19 厘米，长边下垂各 34 厘米。桌面绝对高度、天花高约 4.17 米、门洞、轨道灯、地板纹理、两侧墙面和光色均为推算。可见的镜面按照视点实时投影一重倒影，未模拟照片里无限次的相互反射。

[前景与挂毯补充投影](624-extensions.csv)沿用前节的盘心原点和校准结果。挂毯下沿若高出桌面 12.5 厘米，反投影得到挂毯距盘列 200.8 厘米，沿桌面从第一只盘心朝桌尾约 57.7 厘米为挂毯中心线。模型分别取 201 厘米、57.7 厘米，底边取高出桌面 13 厘米，布面有轻微起伏。首个盘心对应局部坐标 (−0.655, 5.08) 米。`624-table.csv` 的前 17 个坐标按相同单位变换，尺寸与点位保留原始不确定性。

近端的油醋瓶架与汤器底足在画幅之外。取两只瓶塞顶部的中点 (347, 402) 和松果形盖钮顶端 (875, 401)，分别按器高 28 和 35 厘米推得第 18、19 处组内位置。若汤器高为 40 或 43 厘米，推算结果会向盘列靠近约 18 或 28 厘米。这两处仅用作陈列候选。器身以旋转曲线、分瓣和局部几何造型表现，人物装饰、徽记、镂空和玻璃内部折射均有简化。按 **P** 可对照馆方照片、Tangopaso 和 Shonagon 的细节照。

在项目根目录执行 `OPENBLAS_NUM_THREADS=1 python -B research/checkAugusteDisplay.py` 检查署名、导读、照片和补充投影。`node --test tests/auguste.test.js` 比较坐标、碰撞和准星首个命中目标，`npm run test:auguste` 依次打开挂毯及七组记录。

### 625 厅吉马尔护壁前的纵深校验

[投影点表](625-projection.csv)与[校验表](625-geometry-checks.csv)只用于比对照片和排查误差。图像、原址、拍摄者和校验码见 [625-references.csv](625-references.csv)，尺寸见 [625-audit.csv](625-audit.csv)。取馆方 OA 12375 首图 cl010115975 的门中线为横向零点，面向门时向右为正。后墙为纵向零点，向相机为正。测点包括柜面角、座钟底面、竖琴顶、三只可见椅脚和护壁转折，均为局部坐标。两个矮柜及两椅各自只归入同款组合。未确定每件的识别次序，也未将相机位置当作展厅入口。

- 1500 × 1310 的首图中，取 8 条沿进深方向的建筑线向门中轴延伸，交点纵坐标的中位数约 653 像素。假定已经校正竖直方向、镜头水平、方形像素及主点接近门轴，分别以 315、300 厘米换算 832 像素高的后墙。以 315 厘米计，视点高约 135 厘米。两种纵深模型给出相同的座钟高 44.45 厘米，接近 OA 8937 登记的 44 厘米。钟高取决于垂直比例，不能据此判定纵深正确。
- 第一种模型用 OA 10480 的 84 厘米总宽约束柜面可见长边，估得视点至后墙 489 厘米，柜面侧边 36.46 厘米，远椅两前足中心距 82.01 厘米。OA 11164、OA 11165 的总宽均为 71 厘米，前足间距应小于等于该值。第二种模型单独用门前拼花交叉处的两组各 4 条边线。若两组正交，消失点到主点的横向距离乘积的平方根给出像距约 913 像素。视点至后墙相应为 346 厘米，前足间距约 66.21 厘米，右侧前后足间距约 48.23 厘米，柜面可见长边约 59.42 厘米，侧边约 36.07 厘米。柜面的可见边段有切角，登记的 84 × 40 厘米为整体尺寸。照片中量取的边段能否代表整体仍有疑问。
- 在 Eric Sander 拍摄的 950 × 500 厅照 291812 中另取 8 条线。上檐超出画框，以门扇开口 179 像素对首图 316 像素传递后墙比例。取 315 厘米时，座钟高约 42.97 厘米。用 84 厘米拟合柜面可见长边会得出 76.83 厘米的前足间距。反过来，以 71 厘米限制椅脚间距，在中心读数下柜面可见长边至多约 74 厘米。两幅图都不支持把这段直边直接当成 84 厘米。厅照为全景图，拼接和裁切也可能改变投影。
- 每组条件各扰动 1,200 次，首图测点取正负 4 像素，拼花与厅照测点取正负 2 像素。取景线重抽样，门宽和地平线另作小幅扰动。P05 和 P95 只反映读数变化，不含相机模型、地板角度和实物端点识别上的系统偏差。暂不把任一套纵深作为实测坐标发布。运行 `python -B research/guerrandProjection.py` 可离线重算并比对两表，附加 `--write` 可重写两表。


### 625 厅的场景与交互

场景见 `src/rooms/guerrand/guerrand.js`、`src/rooms/guerrand/guerrandScene.js` 及 `src/rooms/guerrand/guerrandFinish.js`。用一层图 291812 的 (884.2, 156.585) 作后墙原点，沿用平面图单位 0.65 米。面对双扇门，局部右方为图上西，局部前后距离从后墙往北量取。南侧为无通行开口的凹间，横向过道连接 624 和 626 厅。这一方位是结合通道选择的布置方案，尚无带北向标志的室内测绘图。地面高出通道基准约 3 厘米。场景中的低挡板参照 68365741 的下缘，参观者在挡板外侧移动。

按前一节的 315 厘米条件和正交拼花一组，取两道后折角的横距约 1.47 米，斜壁尽端横跨约 2.40 米，护壁内侧净宽约 2.56 米，凹间深约 3.1 米。展室天花、横向过道和端墙颜色参照邻厅。座钟底座置于距后墙 1.41 米的漆柜中央附近。柜体保留 84 × 40 厘米登记足迹，未按图上可见边段缩短。竖琴按高 174 厘米换算琴颈和琴柱各点，琴颈横向按每像素约 1.88 毫米拉开后侧转约 47 度，取 40 根弦，弦轴及踏板造型简化。小桌保留两次现场照所见的门前布置。桌高 73 厘米，以两个直径记录和轮廓估算桌板与围栏，整体宽度受抽屉、突出件和测点影响。吊灯铜胎本体与上部悬挂件分别处理，外轮廓约 50 厘米宽。灯臂、细小金属件、家具雕花及未见的背面按同件可见部位概括。窗扇用分格玻璃近似，右面镜子按视点投影一次，不复制可点击物。

[625-plates.csv](625-plates.csv) 记录 13 张馆藏首图与竖琴的现场照片。门扇人物画取自 68366071，护壁下部及花叶纹取自 OA 12375，椅面用同组 OA 11165 照片中的织物区域。矮柜借同组 OA 10478 的正面照片表现漆板，同组纹理不证明库存编号。竖琴琴颈和桌面分别按 135166670 和 50509371 的局部映射。[图像来源及署名](625-references.csv)保留原始图号。

六处单件展位为护壁、吊灯、竖琴、座钟、镜下的漆板柜及小圆桌。另六处交互对象按三组打开，每组列出两条档案。其余两条蜡制模型记录保留图录和现场照片，尚不确定它们与护壁的相对位置。左侧部分人像烛台缺少足够的编号证据，暂未安放。`node --test tests/guerrand.test.js` 覆盖前后通行、观察位置、射线遮挡和档案完整性。`npm run test:guerrand` 用浏览器核查取景、打开作品、两种语言、图片尺寸、成组选择和返回。


### 626 厅两侧陈列与中央墙尺度

[照片清单](625-626-photos.csv) 收录本次查阅的两幅馆方大图、2018 年两幅斜视全景及三幅器物近照的链接、尺寸、署名和文件摘要。原始图像在相应网站。馆方大图中 625 厅的 EXIF 拍摄日期字段为 2020 年 8 月 27 日，626 厅为 2023 年 4 月 3 日，两图的楼层索引署名都带有 2021 年。各字段按来源分别保留。下文年次按照片元数据区分，尚不能据此推定具体换陈日期。

[甲图](https://commons.wikimedia.org/?curid=67238521)和[乙图](https://commons.wikimedia.org/?curid=67238549)均由 Tangopaso 于 2018 年 2 月 28 日拍摄。[30 个取点](626-sightings.csv)以各自 1280 × 960 的照片左上角为原点，选在可辨识的局部，并非轮廓中心。下文左右方向均指面向中央双童像时的左右。

- 甲图左侧的约瑟夫二世像 OA 9542 可见绿色外套和红色绶带。乙图右侧的路易十五像 OA 9541 可见银甲、红衣与蓝色绶带。写字台 OA 10419 斜放在右门前，右后方是[花卉瓷面小圆桌 OA 10468](https://commons.wikimedia.org/?curid=68366291)。左侧的六角桌 OA 12540 只在历史布置中引用。甲图六角桌后面约 (245, 483) 处露出一把斜举的金色伞，伞下有人物，与 [OA 5499 1](https://collections.louvre.fr/ark:/53355/cl010103895) 的漆板相合。[OA 5499 2](https://collections.louvre.fr/ark:/53355/cl010118030) 的图样为一组散开的人物。乙图的右角柜漆板被圆桌和写字台遮挡，馆方正面照又只拍到角柜边缘，因此仅给甲图左角柜指定编号。两侧深色瓶只与 OA 5270 1 作形制对照，两处标记不代表同一件展品。左门楣画的局部与 RF 2013 1 方向相合，右门上方被吊灯遮挡。
- 柜面中央是[三美神座钟](https://commons.wikimedia.org/?curid=68366515)。[2024 年三门柜近照](https://commons.wikimedia.org/?curid=145051360)可核对三扇门的漆板纹样、足部和两侧台座的局部。2018 年台座呈红白石纹，馆方大图为深色镶嵌饰面。左门在甲图开启，在馆方图上闭合，不能单凭门缝光线推断通往哪一厅。
- 结合四季烛台的馆方首图、[另 16 张图版](626-angles.csv)和两次陈列的照片，推定左为 OA 8173《秋》，右为 OA 5314《冬》。乙图左侧人像抬起右手，前探的膝部和向髋部收束的斜褶可辨，区别于《夏》膝上平齐的短衣下摆。右侧举左手，披巾厚重并包住肩肘，衣摆斜向下垂，《春》则露出弯曲的手肘。此判断只适用于双童像两边，不能据排除法给侧墙烛台或台座分配编号。

[中央墙读数](626-wall.csv)采用 INV 4114 含框宽 135.5、高 164.5 厘米横纵分别换算。在 1482 × 750 版本，画框横向取 605 至 870，纵向取 17 至 340。画面中心的墙地交界估为第 649 行，框底高约 157 厘米。两组门扇内缘间约 297 厘米，最外缘跨度约 579 厘米，读点区间 568 至 590 厘米。在 950 × 500 版本，外缘跨度约 580 厘米。两幅为同一视角的不同裁幅，只能检验取点的一致性。每个端点的读数允许移动 2 像素，区间未涵盖门扇凹入、画框厚度、拍摄倾角和镜头校正带来的误差。

按一层图 291813 每单位 65 厘米的暂定比例，短边约 455 和 520 厘米，纵向跨度约 728 厘米。两组门扇连同中央墙面的跨度超过两条短边的估值。应优先核对长墙及邻厅通道，暂不把照片坐标直接套到上一厅的墙面朝向。

运行 `python -B research/checkDavidWeillViews.py` 校验清单关联、点位、图号与比例。附加 `--write` 可重算尺度表，附加 `--photos 目录` 可对照原图字节。资料与推算留在本目录。


### 626 厅的场景与交互

这里复原了有多组照片可对读的陈列。门扇、两侧肖像、写字台和圆桌取自 2018 年斜视图，中央墙的台座参照馆方正面照片，柜面另参照 2024 年细节。照片有年代差异，模型不能作为同一天的布展记录。

- 在一层图 1_91 内选择东侧长墙作为正面，使 625 厅入口与东侧左门分别通往西邻与 627 厅。这个选择同时考虑了读得的门组跨度、两头的角柜和相邻厅的通行空间。照片没有提供绝对方位，东西朝向还要用跨门照片验证。图上单位暂按 0.65 米。东墙中心取图上 (896.625, 151.1)，局部坐标 u 向观者右、v 向厅内，米制点位为 (896.625 × 0.65 − v, y, 151.1 × 0.65 + u)。
- 局部跨度约 7.28 米，纵深约 4.55 至 5.20 米。中央双童像按外框 1.355 × 1.645 米、画面 0.975 × 1.295 米分别建模。画框底部离完成地面约 1.56 米。门中心各距中轴约 2.16 米。层顶取 y = 4.59 米。纵深、吊顶和家具角度主要来自平面边界与遮挡关系，精度低于中央墙正视图。前文的 568 至 590 厘米区间只描述门组跨度的读数变化。
- 9 个独立位置对应 [作品记录](../src/rooms/weill/weillArt.json)及[点位](../src/rooms/weill/weill.js)。三门柜按立面拆分柜门和边饰，烛台采用人物截面与枝架组合。青瓷瓶、台座、角柜各有两个可触发点，每组打开两份记录，不按左右额外计入单件定位数。雕塑背面、细部厚度、吊灯与墙面反光为近似。门楣画、侧墙烛台和深色瓶等未在证据不足的地方补摆。
- [25 条原始记录的首图](626-plates.csv)均已校验，9 条独立定位，5 条随成对器物查阅，其余 11 条可在本厅图录查阅。另保存 [OA 5497 2 的馆藏资料](../src/rooms/weill/weillVase.json)，修订于 2026 年 8 月 11 日，单列在快照之外。现场合照展示两只瓶，不从其中裁出一只当作指定藏品。
- `node --test tests/weill.test.js` 复查位置、通行、图片及成对索引。运行本地服务后可用 `node tests/weill.cjs` 检查逐件选取、双语导览及照片切换。空间依据与误差仅存于研究和维护资料。

### 627 厅的挂盘与旅行箱

这里记录建模前的辨识依据。下节另列场景使用的厅内方位和坐标。

[台账](627-audit.csv)中 117 条历史记录已有[中英导读](627-readings.csv)。[首图清单](627-seen.csv)按复核时的图序逐一记录链接、署名、像素和摘要，可与[两版图号对照表](627-images.csv)联查。照片有时展示整套器物，例如 R 761 的首图有多件瓷器。旅行箱 OA 9594 有一条整箱记录和 94 条部件记录。部分条目包含成套器物，几只同型瓶的图文也很相似，不能将记录数当成不同实物的总数。复核时有 114 条仍列 627 厅，其中 8A、8B、8C 柜分别有 2、4、106 条，还有 2 条未注柜号。两只后配小瓶 OA 9594 12 FF 和 GG 已改列未展出，OA 10879 改列阿让。

[8 幅照片](627-photos.csv)仅留参考链接和来源字段。[馆方图 291814](https://collections.louvre.fr/media/room_image/_MG_8759.jpg) 的文件拍摄时间为 2016 年 7 月 29 日，楼层索引署名年份为 2019 年。该图从左前方望向临窗长凳，可见石地面的深色菱形嵌块和相邻两座嵌墙玻璃柜。[Tangopaso 的照片](https://commons.wikimedia.org/?curid=77270471)拍于 2019 年 2 月 8 日，从右前方拍到旅行箱和另一侧的挂盘。8B、8C 的判读依靠各柜可辨器物与原始柜号的组合，不能从视角推断窗户的朝向。

[挂盘读数](627-plates.csv)分别使用两幅原图左上角作为像素原点。在两幅照片的上半部共读到 7 只挂盘，左边两只只在 Tangopaso 的图上可见，右端一只只在馆方图上可见。中间 4 只按六段花枝、蓝黄辐射纹、双层矢车菊花环和六枚花卉圆章对齐。最左和最右一对以盘心花束的外圈、尖齿纹和内侧的叶枝区别，仍需正面近照复核。左二盘以栖鸟和涡卷边暂配 R 761。

[投影计算](checkGallery627.py)以 OA 7193 的盘心为原点，向右、向上为正。各图独立拟合。假设挂盘同面、竖边近似平行，按馆方直径分别拟合水平像素比例的平方根和垂直比例随横坐标的线性变化。上搁板的前沿提供一条水平方向，扣除倾斜投影给轮廓高度带来的影响。馆方图中 R 763 左边缘被挡，使用右缘和局部比例回推中心，不参与比例拟合。

[坐标表](627-projection.csv)给出每张照片分别算得的结果。除原点外，三只共同挂盘的坐标差依次为 1.02、2.00 和 2.92 厘米。两端盘心间的横向跨度合计约 183 厘米。每图另以固定种子在正负 2 像素内随机扰动读点 300 次，记录相对原推算值的最大位移，右端达 6.45 厘米。这只能说明读点敏感程度，镜头变形、盘形偏离圆形、支架深度不同和近似竖直的假设都会增加误差。

[33 个局部取点](627-sightings.csv)另记 8B 柜汤锅与托盘、8C 柜两层瓷器和旅行箱内外的小件。下层右侧带字母的冰桶与 OA 10879 形制相合，仅列作历史线索。箱内长柄及容易混淆的银制容器等有单独注明的待核项。各点标在便于辨识的局部，不能替代物件中心。`python -B research/checkGallery627.py` 可核验关联并重算尺度。加 `--photos 目录` 可校验全部 125 个图像文件，馆方厅照文件名为 MG8759.jpg，其余为照片编号或 ARK 加 .jpg。


### 627 厅的场景与交互

按 1_92 图形，南北长约 13.91 米，中段净宽约 4.55 米。图上单位取 0.65 米，局部原点取北端中心 (901.6, 145.5)，向东为 x 正向，向南为 z 正向。626 厅现有门中心落在 z 约 1.48 米。南侧两间厅的通行交集约在 11.8 至 13.4 米之间，取 z = 12.31 米。南北两条通道都进行了逐点通行测试。

- 选择北端为照片中的长凳窗位，理由是北端的第一段空间比南端长，能在窗、门和相邻展柜之间留出照片中可见的窄墙面。面向北窗，左侧在西，面向展柜时右端靠北。此朝向仍需过门照片验证。窗帘、格栅吊灯和石地嵌块参照 291814。另一端的窗洞和柜对面的墙面按边界简化。柜高和灯位为比例估值。
- 三座柜的中心线分别取 z 约 5.37、7.36 和 9.46 米。8C 和 8B 依照带有盘组、旅行箱、汤锅的同一幅照片排定。8A 两件有柜号与近照，缺乏可辨先后的全景。暂将 8A 接在 8B 另一侧，两件共用柜级入口，无单件定位。雕塑用正面照片的轮廓与厚度表示。
- 8C 上排以 OA 7193 的中心离模型地面约 2.37 米为基准，双视图共有的盘位使用两次读数的平均值。向右为正的局部横坐标要从 z 中减去。上、下搁板面取 y = 1.824、1.140 米。三维位置见[点位表](../src/rooms/antoinette/antoinette.js)。托盘与盖锅分别使用自身尺寸与成套尺寸，避免把总高作为托盘厚度。盘心纹样、弧形口沿、旅行箱槽位、金属反射及玻璃均有简化，器物背面未经逐面测量。
- [图版索引](627-covers.csv)和[导读](627-readings.csv)对应 117 条原始记录。独立位置有 22 处，其中 8C 有 18 处，8B 有 4 处。旅行箱、执壶、双鸽盖碗及两面镜子同时可从整套 95 条历史记录进入。其余只凭柜号归组的小件不分配单件位置。MR 2653 只有本厅记录。[OAR 24](https://collections.louvre.fr/ark:/53355/cl010101454) 的位置栏与收藏史中提到的库房信息不同，缺少展墙照片，两件只入图录。
- `node --test tests/antoinette.test.js` 验证展柜、点位、碰撞和来源，`npm run test:antoinette` 用本地浏览器依次打开图片及两种语言，核对旅行箱和素瓷分组。拍摄时刻与现状不能直接等同。

### 628 厅王后内室的展柜与器物

[馆方一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)的 291815 区是近方形，图中从 (905.7, 145.5) 到 (912.5, 152.5)。按相邻长廊的比例推得内部约 4.42 × 4.55 米，西侧接 627 厅。图中没有标明各柜的正面朝向。以下记录单幅照片内的关系，暂不指定各柜所在墙面。

- 复核了[旧快照 92 条](628-audit.csv)的[全部首图](628-seen.csv)。每张图可用原始地址、像素尺寸和 SHA-256 核对。其余图的序号与署名见[411 个图像地址](628-images.csv)。[93 条双语导读](628-readings.csv)包含下述补充记录，单独标出收录范围，保留旧快照原数。
- [文具盒 MR 380 76](https://collections.louvre.fr/ark:/53355/cl010103113)在 2025 年 6 月快照列吉美博物馆。2026 年 8 月 11 日修订的馆方条目列在 628 厅 3 号柜。2014 年照片中开盖匣子出现在左边一柜两把漆壶下方，按同柜器物对应今天的 7 号柜。2016 年特写里，盖内的围棋盘与菊花、四足和悬饰都符合馆方文字。该特写文件名用了 OA，馆方正式号为 MR。照片不提供现时的层位。见[补充项及首图](628-related.csv)。
- [6 幅参照图](628-photos.csv)含 2014 年 11 月 4 日 Olivier Ouadah 的[三柜合照](https://collections.louvre.fr/media/room_image/OO140369.jpg)及 2015 年末至 2016 年初 Tangopaso 拍摄的五幅场景和特写。[38 处辨认点](628-sightings.csv)按原图左上为原点，向右、向下为正。涉及 34 个候选馆藏号，竖线分隔的同组号码不指定左右。柜号来自对照同组器物的复核位置，特写只用来确认局部形制。底部三块硅化木板依柜号列出，木纹仍待核查。
- 面向合照，从左到右对应 7、1、3 号柜。小亭内的香盒与亭架分属两条档案。中央柜下层的水晶壶与承接它的水盆也应分别选取。右柜上层为香炉与长盆，下层为玛瑙匣及红碧玉瓶座。2022 年入藏的另一瓶座 RFML.OA.2022.42.1 不借用红碧玉瓶座的位置。
- 根据[合照里的 12 个高度参照](cabinet628Scale.py)分别为三个柜求像素与厘米比值的中位数，以底层器物的承托面为局部零点。[7 块层板](628-heights.csv)采用所读层板与承托面的纵向像素差换算。两端读数各放宽 4 像素，再取各柜实测比值的极值估计敏感范围。例如 1 号柜中层约高 40 厘米，范围约 35 至 47 厘米。相机透视、柜内前后错层及底托厚度仍会引入系统误差，表中区间不代表实测公差。
- [杜伊勒里宫寝室家具合照](https://commons.wikimedia.org/?curid=46440769)里，后墙油画右侧红衣人牵犬、左侧背向观者的人物与 MI 269 吻合。左侧菱格床头桌摆两件蓝釉瓶，前方鹦鹉分列喷泉两旁。右侧斗柜只能辨认出一件红石高足杯，无法由此补画第二件。右下方小椅靠背及扶手与 OA 6555 图版不符，未指认为该脚凳。正中金椅和前方桌子同样没有可靠编号。
- 执行 `python -B research/checkCabinet628.py` 核对编号、图源、双语条目和点位。提供原图后可加 `--photos 目录` 检查 OO140369.jpg、五幅用 Commons 页面号命名的图和 cl010103113.jpg，另可加 `--covers 目录` 核对以 ARK 命名的 92 张 JPEG。执行 `python -B research/cabinet628Scale.py` 复算层板估计。


### 628 厅的场景与交互

[馆方平面](https://collections.louvre.fr/assets/svg/niveau1.svg)的 1_93 区以北墙中点 (909.1, 145.5) 为局部原点，向东为 x 正向，向南为 z 正向。按每单位 0.65 米估算约 4.42 × 4.55 米。西侧门洞与 627 厅共用，中心 z 约 1.48 米。两张主照片没有共同的墙角，三柜取北向，寝室家具置于对面，写字桌靠东。该组合符合入口和过道的空间约束，绝对方位还需全景或馆方内装图确认。

- 以 OO140369 中央柜的净开口为单位，按三扇玻璃上下四角复算。[投影脚本](cabinet628Angles.py)直接读取馆方完整原片，执行 `python -B research/cabinet628Angles.py 照片目录/OO140369.jpg`。左右开口宽约为中央的 0.98 和 1.00 倍，侧柜向内转约 31.8° 和 30.8°，在脚本的读点和裁边扰动下约为 26°–38°、25°–37°。中央开口按 0.73 米换算，玻璃中心取 (0, 0.622) 米。另两柜中心取 (−1.075, 0.934)、(1.089, 0.916) 米。承托面高取 1.034 米，层板按[局部标尺](628-heights.csv)定位。净宽、柜深、绝对安装高和顶棚高度都没有施工尺寸，材质与灯光取自照片观感。
- 21 件各有固定展位和可达视角，保留小亭与香盒、水壶与盆的嵌套关系。选择承托物时瞄准外露部分，模型中心保持不动。6 组相似器物对应 11 个可点位置，按组关联各自两份记录，不把其中一个编号强行绑定到一侧。双鹦鹉之间喷泉的承托桌按照片表现，未指定馆藏号。无可靠辨识的椅子暂缺。2A 和 2B 各有 23 和 25 条柜内档案，尚无逐件点位。
- [漆器文具盒](628-related.csv)在 2025 年快照的位置字段是吉美博物馆。2014 年合照中的开盖盒位于左柜下层，内盖参照 2016 年特写。场景取此历史位置，2026 年 8 月 11 日修订的馆方条目则列为 3 号柜，柜号检索据此收录。两处指向同一条 ARK。628 厅的 92 条快照统计保持不变。93 幅本地首图及 6 幅现场图可按文件散列核查。
- `node --test tests/boudoir.test.js tests/archive.test.js` 复查进门通道、视线、首先命中的物件和柜内记录。启动本地预览后运行 `npm run test:boudoir`，可逐件检查高清图打开、两种语言切换、退出后原地再次选中和按组查阅。

### 629 厅格罗格夫妇收藏的挂毯与家具

馆方[一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)中的 291816 为 1_94 区。按全馆比例，图中包围框约 6.37 × 5.85 米，西侧有折角，东边略斜。这里只把照片里的左右顺序和前后距离记入资料，照片前方的墙尚未确定绝对朝向。

- [4 张现场照片](629-photos.csv)包括 [2019 年馆方原片](https://collections.louvre.fr/media/room_image/_MG_6236.jpg)、Tangopaso 于 2018 年拍摄的[左侧](https://commons.wikimedia.org/?curid=67267857)和[右侧](https://commons.wikimedia.org/?curid=67267877)以及 xiquinhosilva 的 [2017 年前方家具](https://commons.wikimedia.org/?curid=67416333)（[CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)）。[35 处取点](629-sightings.csv)均按对应文件的左上角为原点，向右、向下为正，竖线连接同组候选号码。馆方 2019 年照片的桌上有 MR 3279，2017 年照片里的桌面没有这件作品。
- 三面挂毯由左至右为 OA 5198、OA 5201、OA 5199。左侧普赛克抬头望着飞离的爱神，中间是阿尔米德昏倒和里纳尔多回望，右侧爱神在帐中睡着。两件迪蒙的寓意画 INV 4283 与 INV 4284 有本厅位置记录，未见能确认其具体悬挂处的照片。OA 6112 第一张只显示标签，整件外形参看馆方图序 4 和 5。其余图版见[核过的 44 张照片](629-seen.csv)。
- 正对 OA 10374 三门柜，左角柜上的密涅瓦戴盔，右边胜利女神有翼。座钟左手边的双枝烛台左低右高，右侧则相反。角柜、卵形瓶与沙发各按组记录。对照[同套八把椅子的记录](629-chairs.csv)，中柜左边椅背有羽饰，图案与 OA 10506 3 相近，右边两人抬物的织毯见于第 7、8 把的图版，左前方帐幔图案可与第 9、10 把比对。第 4、5 把共用照片。不同档案所示织物图案有重复，纹样不是单件编号的充分依据。第 7 至 10 把只供比对，不计入本厅 [23 份导读](629-readings.csv)。
- [净距计算](grogScale.py)按馆方原片 _MG_6236.jpg 的 2200 × 1467 画幅、EOS 6D 记录的 24 毫米镜头和约 36 毫米传感器宽度，取三门柜和书桌靠近观者的前沿。以焦距像素值乘各自实宽与像宽的比，求出距离差，再减 0.98 米桌深，得到约 1.15 米净距。柜背若贴墙，桌心离后墙约 2.33 米。若两侧读数各扰动 6 像素、整幅横向裁切量在 0 至 15% 之间，净距约在 0.98 至 1.72 米之间。此为情景估算，透视校正、曲边与两件家具不完全平行都会引入额外误差。
- 运行 `python -B research/checkGrog.py` 核查表格和尺寸。按照片清单准备 _MG_6236.jpg 和三张以 Commons 页面号命名的 JPEG 后，可运行 `python -B research/checkGrog.py --photos 照片目录 --output Louvre-629-study.html` 核对图片字节并生成独立研究页。页面可离线看照片与中英文导读，原始馆藏链接需联网。本页独立于漫游，供维护时核对。


### 629 厅的场景与交互

以平面图 1_94 区北侧直墙的中点 (874.3, 158.1) 为局部原点，向东为 x 正向，向南为 z 正向。三面挂毯与后墙、左右短墙对应，向南留出贯通 623 至 630 厅的走廊。这个方向是依据三面围合和横廊开口推断的，仍待带门洞的反向照片确认。

- 按全馆估算比例，中央直墙宽约 5.46 米，侧墙伸出约 3.12 米。根据挂毯高度和照片上的檐线，顶面取 5.38 米。前两把椅子放在 z 约 3.25 米处。玻璃隔断暂取 z 约 3.73 米，侧面用约 0.61 米的玻璃收口。隔断和顶面均为模型取值，缺少实测数据。正面通道仍可向左右走动，朝挂毯直行会在玻璃前停下。
- 桌心和吊灯中心取 z 约 2.40 米，包含按实物尺寸反推的 2.33 米及柜后护墙、装饰线脚预留的约 0.08 米。面向三门柜时，密涅瓦烛台立在左侧的角柜上，座钟居中，小烛台左右相对，桌面右边按 2019 年照片放 MR 3279。吊灯中心的纵深与桌心对齐是估计值。镶木地板、鎏金构件和墙脚阴影使用局部材质与程序光照，人物铜饰采用带厚度的图像轮廓，椅面织物按照片近似取样。
- [首图清单](629-covers.csv)包含 23 件，写字桌取第 5 幅。12 件按单件取点。角柜、瓶、沙发各两处，扶手椅四处，通向 4 组共 9 份档案。照片未确定左右编号的同款同组查看。两件寓意画仅列入本厅档案。造型重复、尚未核实的编号及画的位置不计入单件定位数。
- 运行 `node --test tests/grog.test.js tests/archive.test.js` 复核通道、可用视点、射线与档案范围。启动本地预览后用 `npm run test:grog` 验证 12 件作品及 4 组入口、双语详情、关闭后原地返回和本厅档案。


### 630 厅的镜面、门板与历年陈设

[一层平面](https://collections.louvre.fr/assets/svg/niveau1.svg)中的 291817 为 1_95 区。左侧为 629 厅，右侧为 631 厅。下文的左右方向均以面对镜前台桌时为准。拍摄角度不同，镜内还会出现重复物件，取点限于镜前的实体。

- [7 张实景资料](630-photos.csv)包括 [Eric Sander 的镜前全景](https://collections.louvre.fr/media/room_image/_ES_5127-Panorama%20ret.jpg)（文件拍摄时间 2019 年 5 月 21 日，馆方署名年份 2021）和 [OA 11309 的正面照片](https://collections.louvre.fr/ark:/53355/cl010101226)（署名年份 2019）。另有 Tangopaso 的 [2016 年拱顶](https://commons.wikimedia.org/?curid=47725847)、[边椅](https://commons.wikimedia.org/?curid=47725890)、[2019 年 2 月壁炉和台桌](https://commons.wikimedia.org/?curid=77243468)，均为公有领域标记。mickaelschauli 的 [吊灯](https://commons.wikimedia.org/?curid=129249562)和[瓷香炉](https://commons.wikimedia.org/?curid=129249569)拍于 2023 年，许可为 [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)。Commons 取点对应清单中所列宽度 960 像素的文件。
- [45 处取点](630-sightings.csv)和[49 条馆方图版记录](630-seen.csv)分别对应现场照片和馆藏图片。横坐标向右，纵坐标向下，以各文件的左上角为原点。2019 年 2 月的照片同时拍到左侧壁炉、壁炉前的屏风、右侧镜前台桌和台桌前的写字桌。在 5 月的全景里，写字桌的位置露出地毯。2023 年香炉近照可辨认左瓶与座钟的相对位置。炉挡 OA 5260 1、2 暂时只收入名录。
- OA 5234 宽 140 厘米，台面前沿在镜前全景的横坐标约为 547 至 931。两侧门板宽 66 厘米，横坐标约为 264 至 417 和 1058 至 1211。按端点各扰动 4 像素，局部比例分别为每米 269 至 280 像素和 220 至 244 像素。两者所在平面深度不同，且全景可能经拼接或校正，不能直接从单一比例求整间屋的深度。
- [墙宽复算](turkishScale.py)使用镜前全景 y 约 280 像素处的两道转角线脚中线，x 取 86、1388。按门板宽 66 厘米换算，镜墙宽约 5.62 米。转角各扰动 14 像素、门板两边各扰动 4 像素，范围约 5.22 至 6.05 米。这不包含图像拼接和框条遮边的系统误差。平面图北端直边长 8.6 个单位，按每单位约 0.65 米折算为 5.59 米。以此为尺度，两扇门的装饰板中心分别在墙中线左约 1.70 米、右约 1.71 米处。照片与平面图尺寸相符，绝对朝向仍是推断。运行 `python -B research/turkishScale.py` 查看计算值。
- 按照[馆方图版](630-images.csv)纹样，台桌左侧门上方是 SSN 350，下方蓝瓶与 SSN 352 相合。右侧上方红色垂饰对应 SSN 355，下方人物和高瓶对应 SSN 351。壁炉右侧为 SSN 354 的圆章图与 SSN 353 的鸟笼图。SSN 351、352、354、355 的馆方题名所列上下部与这些照片存在交叉，仍需按底板编号复核。保留[档案原文](630-audit.csv)。OA 9987 至 OA 9992 没有馆方单件图，暂按扶手椅和无扶手椅两组。2026 年位置变动另见[调展明细](600-632-relocations.csv)。
- [28 份作品导读](630-readings.csv)对应 2025 年 6 月快照。`python -B research/checkTurkish.py` 可核查索引、分组、取点和图版。将馆方两图分别保存为 `_ES_5127-Panorama ret.jpg` 与 `mantel.jpg`，五幅 Commons 缩略图以页面号和 `.jpg` 命名。执行 `python -B research/checkTurkish.py --photos 照片目录 --output Louvre-630-study.html` 可核对图像散列，生成独立研究页。与 629 厅的页面放在同一目录后，运行 `node tests/photoStudies.cjs` 复查离线操作。对照页独立于游客界面，可用于核对同一陈列的不同角度。

### 630 厅的场景与交互

[630 厅](../Louvre-630-preview.jpg)按 2019 年 2 月照片 77243468 的陈列组合建模。台桌前有写字桌，壁炉前摆着炉屏。5 月正面照用于校准门轴与台桌，2016 年侧照用于辨认蓝色弧顶和座椅。与 629 厅相同，横廊在南侧，按 1_95 的三面围合推定镜墙朝南，尚缺有罗盘方向的实景。局部原点为图上北边中点 (884.2, 158.1)，向东为 x 正向，向南为 z 正向。

- 按图库尺寸，镜墙宽取 5.59 米，左、右门板中心取 x 约 −1.70、1.71 米。镜前台桌 OA 5234 取 1.40 × 0.627 米，高 0.866 米。其上依次为仙女烛台、瓷香炉、座钟、瓷香炉和仙女烛台。按照片轮廓和器物宽度，五处中心分别在 x 约 −0.519、−0.278、0、0.278、0.519 米处，属桌面内的近似位置。台桌、写字桌中心 z 取 0.425、1.438 米，因斜视和透视差异，写字桌的角度与纵深仍需实测。
- 左墙壁炉中心 z 取 2.185 米。OA 11309 实宽 1.40 米，横梁上是 OA 6620 盖瓶和两件 OA 6896。屏风遮挡部分铸铁背板，背板单独的图版由档案打开。卧驼炉挡未能确认是否在相关照片中。两件炉挡和背板均不计入单件入口。蓝色弧顶起点高取 3.60 米，顶面 4.59 米，吊灯底部 2.33 米。临通道玻璃距后墙 3.65 米。高度和玻璃位置依照片比例推算，缺少馆方剖面，暂不能给出测绘精度。
- 模型按厅内实景绘制六个座位，右侧两把扶手椅的位置参考 2016 年侧照的可见部分和家具尺寸。相同样式和门板题名有疑义的物件使用 7 组共 16 个入口。9 件独立定位。参看[图版清单](630-covers.csv)与[展厅登记](../Louvre-630.csv)。两组烛台的主体、铜像、屏面和部分桌饰用有厚度的轮廓和照片近似，扶手椅织物沿用边椅的纹样。
- 镜墙、炉上镜和右墙镜分别用一个反射相机，门楣玻璃与共面镜片共享视点。反射仅包含本厅及照片中能看到的蓝色回墙，不做多重反射。运动时更新镜面，单纯转头时复用。三面镜子不承接展品点击。运行 `node --test tests/turkish.test.js tests/palace.test.js` 复核投影、实体选择和相邻厅之间的步行路线。在本地预览运行时用 `npm run test:turkish` 检查双语说明、档案返回、高清图尺寸和按组选择。

### 631 厅路易十六

[陈列对照页](../Louvre-631-study.html)采用 2020 年 8 月 26 日拍摄的馆方全景作为首图，保留原始的 1261 × 750 像素和全部左右边缘。图中点位使用[六张照片](631-photos.csv)各自的原始像素坐标，原点位于左上角。用于导览的 950 × 500 预览图裁过上下边缘，不能直接套用这些坐标。

- [39 份中英文导读](631-readings.csv)对应[馆藏快照和复核日](631-audit.csv)列出的作品。[图版表](631-images.csv)列出 147 幅图，已查看[39 张首图](631-seen.csv)。[65 处取点](631-sightings.csv)涉及 36 条候选档案。按比例、轮廓和纹样辨认，同款或遮挡严重时保留成组编号。照片取点可重复出现，不等于独立展品数。
- 2014 年 7 月 16 日，OA 6865 卷盖柜上居中的是雄鸡钟 OA 5285，左侧白瓷像旁有向外展开的图纸，右像倚着台柱。2020 年全景里，图纸与台柱分别出现在壁炉座钟的右侧和左侧，钟本身也换成了金字塔形的 OA 5308。使用实物轮廓辨认，镜中影像不取点。大写字桌 OA 5329 上的玻璃罩和午炮只在早期照片中记录。
- 对面墙的边柜 OA 5504 和挂毯 OA 8130 由 2016 年 7 月 8 日照片定位。2020 年全景只拍到边柜的一角，不能据此判断柜前小桌是否与 2016 年相同。边柜上的蓝瓷瓶与 2019 年 3 月 29 日近照相符。柜边同款斜纹椅不按位置分配 OA 9981 至 OA 9984。
- OA 5223 在 2025 年 6 月列于 631 厅，复核时已列于 630 厅。另两件未取点的是 OA 8132 和 OA 9366，前者缺少窗间墙面的可靠视角，后者的弧形椅背只露出局部。不能把彩色花卉椅套、桌上托板和视野中每件小件都分配给本厅档案。
- `python -B research/checkLouisXVI.py` 核对档案、署名、取点和图版索引。将六张照片按“照片编号.jpg”存放后，加 `--photos 目录 --output 文件名.html` 可核对图像摘要和尺寸，并新建一份对照页。已有文件可执行 `python -B research/checkLouisXVI.py --verify Louvre-631-study.html` 离线验证。

#### 卷盖柜上方挂毯右缘到墙角的留白

以 OA 8131 的四个可见角作平面透视校正，单独量取它与花瓶挂毯所在墙面交界线之间的距离。对两次拍摄各做一次变换，避免在整个全景上套用统一的像素比例。馆方横向实测值为 245、245 和 243.5 厘米。以 245 厘米作中心读数，同时将两个宽度、四角坐标各 ±2 像素、墙角坐标各 ±4 像素代入，得到以下读数。

| 来源 | 挂毯四角，左上起顺时针 | 墙角 | 留白 | 读点变化范围 |
| --- | --- | --- | --- | --- |
| 2020 年全景 291818 | (31,12) (319,56) (318,359) (29,369) | (386,359) | 0.709 米 | 0.612–0.812 米 |
| 2014 年照片 37213318 | (6,187) (327,247) (328,595) (8,598) | (412,595) | 0.797 米 | 0.704–0.894 米 |

两组读数相差约 9 厘米，重叠范围约 0.70–0.81 米。全景拼接、织物未完全铺平、框线覆盖宽度和照片畸变仍可能引入系统误差。范围仅适用于挂毯所在墙面，不能直接换算前方卷盖柜的位置。运行 `python -B research/louisXVIScale.py` 可复算。

### 631 厅的场景与交互

[场景](../Louvre-631-preview.jpg)取 2020 年 8 月 26 日全景所见的主陈列。按图 1_96 北边中点 (893.2, 158.1) 为原点，东为 x 正向，南为 z 正向。按图估得两侧墙净距 4.55 米，直墙到横廊折角 3.12 米。玻璃前沿取 z = 3.65 米，保留通向 630 厅和 627 厅的横廊。参照照片朝向推定壁炉在北边。照片中右侧露出蓝色房间，按平面图此处没有穿墙通道，只画进深有限的门洞和返墙。贴墙花瓶挂毯以斜面衔接两墙。吊顶取高 4.50 米，吊灯下沿 2.40 米。门洞、玻璃、吊顶和壁炉进深缺少测绘资料，不能给出实测误差。

- 按实测宽 2.45 米的 OA 8131 与前述两次留白测算，挂毯中心取 z = 1.965 米，后缘取 0.740 米。OA 6865 柜顶在地面以上 1.278 米，纪念碑 OA 6889 置于中央。右墙 OA 8130 宽 2.805 米，边柜 OA 5504 宽 1.655 米，中心在 z 约 2.04 米。右墙陈设由 2016 年正面与 2019 年局部照片补足。左右墙的光照及叠压关系按局部尺寸近似。
- 壁炉台面高取 1.213 米。绿釉瓷烛台、蒂雷纳、金字塔形座钟、沃邦、绿釉瓷烛台从左至右约位于 x = −0.70、−0.35、0、0.36、0.70 米。2014 年的小型午炮、不同时期的炉屏不叠放。OA 10282 可从 2014 年地毯纹样比对，铺设方向和保留到 2020 年的范围有疑问。壁镜按视点反射模型，通道对侧采用浅色护壁近似，不重复计入镜内的作品。
- 16 件单独定位。烛台、座椅、花瓶和花束挂毯、炉架共设 8 组、16 个点击区域，组内照片不能证明单件左右次序。只画出两把可见的斜纹边椅，入口列出四条同套记录。瓷像和雄鸡座钟用有厚度的照片轮廓，纪念碑以模型柱身配人物轮廓，座椅面料沿用相近纹样。另见[本厅记录](../Louvre-631.csv)及[图版来源](631-covers.csv)。在数据表中，以同厅独立单件计入定位总数。
- 复测可用 `node --test tests/louisXVI.test.js tests/turkish.test.js` 核对相邻展厅的镜面投影、通行和可见性，再用 `npm run test:louisXVI` 检查作品图像、成组入口和语言切换。

### 632 厅的照片与地毯测量

[对照页](../Louvre-632-study.html)另存 [9 幅实景](632-photos.csv)、[4 张仪表图版](632-dials.csv)和 [33 条双语导读](632-readings.csv)。以 [33 份档案](632-audit.csv)和其中 [163 幅图](632-images.csv)的[首图](632-seen.csv)为依据，将原来六张照片的 44 行观察展开为 51 个位置，再加入 21 个取点。[72 条坐标](632-sightings.csv)以各张原图左上角为原点，含同一件物品在不同年份的重复取点和成组候选。涉及 31 个可能编号，不能计为 31 件独立定位。未单独标记 OA 9392 与 OA 6627。照片中绿色条纹矮凳另见 [OA 6554](https://commons.wikimedia.org/?curid=77273592)，未用 632 厅的座椅记录代替。

- 2015 年 12 月 16 日的 45943951 中，在靠右墙镜框的左侧，仪表下方圆盘有两个黑色上弦孔。2014 年 7 月 16 日的 37213315、2016 年 1 月 6 日的 46473135 中，壁炉右侧仪表有一根贯穿盘心的直针。馆方 [OA 5493](https://collections.louvre.fr/ark:/53355/cl010098662) 题名为挂钟，但首图可见 28 等气压刻度。[OA 5494](https://collections.louvre.fr/ark:/53355/cl010098663) 题名为气压计，首图却有罗马数字与上弦孔。后者附图二的手写编号从左至右是 5494、5493，附图三能看到长针。对照页并列四图。单件索引使用附图二、三，不篡改馆方编号和图序。2014 年 12 月的 57506895 保留成组候选。
- 在 46473135 上，壁炉镜两侧是贴墙灯臂与镜内倒影。另两根三脚架从黑漆角柜台面升起，与 2023 年照片 129249579 中的七枝烛台相合。两件同款角柜及两件七枝烛台均未区分左右编号。针线桌 OA 5233 正面有两名小天使环抱的锁孔，46805571 中可读到铭文和 1781 年。以此识别带镂空铜栏和下层搁板的小桌，半月桌前另有一张方桌。
- 图区 1_97 的北边从 (906.5, 153.9) 到 (912.5, 153.9)，图上折算约 3.90 米。西侧折角前直段约 5.85 米。南侧横廊经 627 厅进入，详见[通道表](622-632-passages.csv)。半月桌 OA 5519 宽 1.787 米，写字台 OA 5226 宽 1.14 米、进深 0.645 米，地毯 OA 10283 为 3.20 × 2.86 米。照片可以判断半月桌两侧有角柜，壁炉与五屉边柜相对。没有罗盘方向，尚不能凭照片确定地毯在平面图上的绝对位置。

#### 卷盖写字台相对地毯的位置

[测量脚本](marie632Floor.py)以馆方 [OA 10283](https://collections.louvre.fr/ark:/53355/cl010115656) 首图为基准。去除扫描边缘，取 679 × 594 图版内的四角 (11,13)、(666,3)、(675,581)、(1,592)。坐标原点为左上角，长边向右、短边向下，单位米。先粗略展开照片中的地毯，再在花环及边带上寻找 SIFT 对应点。近邻比值取 0.825，USAC_MAGSAC 阈值 6 像素。回到原片坐标，剔除完全相同的重复匹配，按各照片单独估计单应矩阵。

| 照片 | 匹配数与去重后数量 | 桌脚在照片上的像素 | 换算到地毯上的位置（米） | 扰动后的最大变化（米） |
| --- | --- | --- | --- | --- |
| 57506895，2014 年 12 月 | 406 / 375 | 左后 (269,547)，左前 (403,596)，右前 (546,456) | (0.125,1.333)，(0.392,1.820)，(1.312,1.341) | 0.017，0.012，0.022 |
| 46473135，2016 年 1 月 | 185 / 171 | 左后 (362,530)，左前 (324,558) | (0.249,1.205)，(0.504,1.662) | 0.045，0.037 |

两次测得左侧两脚中心距分别为 0.556 米和 0.523 米。2014 年前腿中心距为 1.037 米，符合桌脚收在桌面轮廓以内的结构。2016 年右前脚被前景遮挡，未作读数。左后脚相对地毯移动约 0.178 米，左前脚约 0.193 米。不能从相对变化判断是桌子还是地毯移动。

测量扰动按每次剔除一个 150 像素见方的区域，并将桌脚坐标沿两个方向各改变 ±2 像素计算。匹配点在地毯平面上的拟合残差中位数分别为 4.5 和 4.4 毫米。该数值只反映图像配准，不包含地毯伸缩、镜头畸变、桌脚阴影或馆方尺寸舍入带来的系统误差，不能视为展厅测绘精度。

- `python -B research/marie632Floor.py` 读取[对应点](632-floor.csv)。复算特征点时，安装 NumPy 和 OpenCV，使用 `--match 本地图版.jpg` 和 `--study Louvre-632-study.html`，脚本会核对图像 SHA-256。
- `python -B research/checkMarie632.py --verify Louvre-632-study.html` 验证嵌入照片、图版、取点和文字。若要重建，现场照片命名为照片编号加 `.jpg`，仪表图以 `ARK-图序.jpg` 命名，使用 `--photos 目录 --output 新文件.html`。

### 632 厅的场景与交互

以北墙中点为原点，沿图向右、向下为正方向。按上图尺度，后部净宽约 3.90 米。玻璃内沿暂置于纵向 5.59 米，位于平面图转角以内。玻璃两侧的实际进深和墙厚仍需测绘。参观者从 627 厅横廊进入，隔玻璃观看，镜面不产生重复的交互目标。

- [布局](../src/rooms/marie632/marie632.js)主要采用 2016 年 1 月的 46473135 和 2015 年 12 月的 45943951。以 3.20 米为地毯横向边，后沿暂设在 1.48 米处。利用 2016 年两只左脚的坐标定出桌身角度，约为 0.509 弧度。沿桌面宽度方向的脚距借用 2014 年照片。地毯的假定偏移会等量传递给桌子。白漆方背椅 OA 9391 另据 2019 年 78945272 补入。场景综合了不同年份的证据。
- 地毯、写字台、吊灯、靠墙桌、瓷瓶、座钟、气压计、挂钟、五屉边柜、白漆椅和针线桌可逐件选择。按盘面识别将左侧 OA 5494 对应到 OA 5493 的首图，右侧 OA 5493 对应到 OA 5494 的首图。[图版对应表](632-covers.csv)分别列出显示对象和拍摄资料所属档案。馆方原始档案和图序见[图片清单](632-images.csv)。
- 另设 19 个可选陈设，关联 9 组共 20 条档案。壁烛台的四份档案共用照片中可见的三处入口。炉架两侧的位置根据构件用途推定。成对家具和相似饰件没有强行区分左右编号。OA 9392、OA 6627 未能定点，保留在本厅目录。这 22 条仍列入单件待核对表。
- `python -B research/checkMarie632.py --tour --verify Louvre-632-study.html` 可对照 163 份离线图版、署名和现场照片。`node --test tests/marie632.test.js` 检查通行边界、视线、选件与介绍。

### 633 厅的展柜和照片尺度

[厅照 CD201287](633-photos.csv)原图为 2200 × 1428 像素。按通往 634 厅的门洞判断，视线向南，画面向右对应图上横坐标减小。馆方 1_100 图区的主要横段约从 (915.3,169.7) 到 (931.9,177.9)，按每图上单位 0.65 米折算约 10.79 × 5.33 米。北侧入口偏向一侧，在横坐标 923.1 至 927.5 间延伸至纵坐标 163.5 左右。西北还有折入的一段，不能按一个整矩形布置。

[75 条记录](633-audit.csv)中有 3 条仅写厅号。1 至 7 号展柜依次有 1、3、18、17、12、12、9 条。将[馆方首图](633-seen.csv)与厅照按轮廓、同柜作品尺寸和排列顺序比较。[取点表](633-sightings.csv)使用左上原点，记录 12 个可逐件辨认的点位，另留 9 个候选点供复查。仅前者用于[对照页](../Louvre-633-study.html)。左柜上排七块鱼形调色板只标出第三至第五块。仅有柜号的作品尚不能据此确定层板和顺序。

| 藏品 | 图像跨度 | 馆藏尺寸 | 局部比例（像素/米） |
| --- | --- | --- | --- |
| E 11052 | 高 83 像素 | 32 厘米 | 259.4 |
| E 11255 | 高 67 像素 | 26.5 厘米 | 252.8 |
| E 11254 | 宽 104 像素 | 40.5 厘米 | 256.8 |
| E 27457 | 高 62 像素 | 24 厘米 | 258.3 |
| E 11517 | 高 47 像素 | 25.5 厘米 | 184.3 |

按照片元数据的 35 毫米等效焦距 17 毫米，取像素焦距 17 × 2200 / 36 ≈ 1039。前四项中位数为 257.6 像素/米。正中 1 号柜的刀相对两侧参考物所在平面向后约 1.60 米。仅把刀的读数扰动 ±2 像素，结果就在 1.37 至 1.85 米之间。镜头畸变、裁切、展品朝向、玻璃折射和各层板的前后位置还会带来额外误差。这些值仅作局部约束。

复核用 `python -B research/naqada633.py --verify Louvre-633-study.html`。重建时将 75 幅按 ARK 命名的 JPEG 和 `CD201287.jpg` 放在同一目录，使用 `--photos 目录 --output 新文件.html`。`node tests/naqada633.cjs` 测试离线搜索、切换语言、点位、放大和图版解码。

#### 三只独立展柜的地面关系

[地面反算](naqada633Floor.py)利用 CD201287 中两侧柜顶灯条、玻璃、柜底边、门框进深边等 16 条线段。两线斜率差小于 0.45 时不取交点，余下 69 个交点的坐标中位数为 (1108.0, 689.7)。每次删除一条线重新求解，横、纵向最大变化分别为 2.7、0.92 像素。按 [634 厅照片 CD201291](https://collections.louvre.fr/media/room_image/CD201291.jpg)可核对门后左侧立石和右侧嵌柜。

假设外侧参考物靠近薄柜的纵向中面。两柜内侧前后脚在图上的纵坐标平均值与地平线相差约 417 像素，据局部比例估计相机高 1.62 米。对柜脚像素 (u,v)，相对相机的向东距离为 1.62 × (1108 − u) / (v − 689.7)，向南距离为 1.62 × 1039 / (v − 689.7)。暂按地板平整、镜头水平处理。

| 可见部位 | 距中轴向东（米） | 距相机向南（米） |
| --- | --- | --- |
| 3 号柜前缘外角、内角 | 4.10、2.07 | 3.89 |
| 3 号柜后缘内角 | 2.06 | 4.28 |
| 2 号柜前缘内角、后缘内角 | −2.21、−2.21 | 3.82、4.17 |
| 1 号柜前缘两角 | 0.48、−0.60 | 5.51 |
| 634 厅门洞两侧 | 1.25、−1.40 | 7.57 |

中央独柜前缘相对两侧柜前缘平均退后约 1.66 米。改变地平线 ±10 像素，并取 250 至 265 像素/米，结果在 1.56 至 1.76 米之间。此方法没有使用刀的图上高度，但与按刀估算的方法共用焦距和外柜尺度。门洞净宽约 2.65 米，平面图两端间距约 3.12 米，相差约 0.47 米。两者可能包含不同的门套范围，也受投影和图上取整影响。保留这处差异，未以单一系数缩放整个展厅。执行 `python -B research/naqada633Floor.py` 复算。

### 633 厅的场景与交互

[投影表](633-display.csv)使用 633 和 634 之间门洞内侧的中点作为原点，平面图坐标为 (923.5, 178.1)，每图上单位暂按 0.65 米。向东为正 x，向南为正 z，照片左侧是东边。表内 12 行保留交会计算的原始估计。模型的柜体中心、作品底边和支架修正保存在 [naqada.js](../src/rooms/naqada/naqada.js)。两侧柜采用 257.6 像素/米的比例，中柜和后排用各自平面上的藏品高度重算。

| 柜 | 中心 x、z（米） | 宽、深、顶高（米） | 位置依据 |
| --- | --- | --- | --- |
| 1 | 0.012、−1.535 | 1.078、1.048、2.075 | 独柜前脚、后沿、灯条和刀柄 |
| 2 | −3.149、−3.565 | 2.028、0.370、2.068 | 右侧三件浮雕板与底座内角 |
| 3 | 3.150、−3.490 | 2.032、0.386、2.068 | 左侧鱼形板行列、白台和柜脚 |
| 6 | −2.234、−0.394 | 1.184、0.466、2.385 | 右侧嵌柜边框、两层陶器和 E 24732 |
| 7 | 2.226、−0.394 | 1.184、0.466、2.385 | 左侧嵌柜，与 6 号柜按边框对应 |

- 柜 1 的刀按实高 25.5 厘米建模。照片估计 z 为 −1.936 米，按白色展座的支撑面移至 −1.712 米。刀身斜曲，宽 4.5 厘米是馆录值，轮廓外接框按照片取样。以第 11 图朝入口，第 6 图朝后，第 14 图辅助刻画侧面与带穿孔的突钮。
- 柜 2、3 顶层作品的位置按轮廓下缘对齐支架。左柜下排的三块板移至背板表面，z 从 −3.54 调为 −3.491 米。E 32283 以长为横向、宽为竖向，E 24724 依 2020 年照片把尾部朝右，早期展照的方向相反。人首板 E 24727 用第 2 图头部朝上。鸭形板保留颈后与翼下孔。没有厚度记录的薄板暂按 8 至 19 毫米做侧边，不写回馆录尺寸。
- 柜 6 的 E 24732 下部被遮挡，以 39 像素和 29.3 厘米反推，z 落在门后 0.233 米。按嵌柜玻璃和墙面范围约束到 −0.455 米，相差 0.688 米，横向修正 0.087 米。这里只能确定下层偏右，前后深度仍需侧照。柜 6、7 玻璃搁板约高 1.34 米。其余可辨轮廓按照片投影做近似体块，点击查阅整柜档案。柜 3、6、7 的 18、12、9 份档案含其中的单独展品，不重复计数。柜 4、5 缺少可靠位置，连同 3 条无柜号记录仅从本厅目录访问。
- [图版对应表](633-covers.csv)内 `old` 表示只见于旧档的图序。[26 组图版轮廓](../src/rooms/naqada/naqadaProfiles.json)的坐标单位为原图像素。`python -B research/naqada633.py --tour --verify Louvre-633-study.html` 检查 246 张图版的 SHA-256、署名、顺序、导读、轮廓和独立页面。`node --test tests/naqada.test.js` 核对视线、展位与通行，`node tests/naqada.cjs` 在本地预览中检查中英切换和交互。

厅内净高暂取 4.90 米。现有照片未完整显示天花，墙面、木地板、玻璃反射和光照均按照片近似。门洞前移时需保留北侧通道偏向东侧的布局。入口的浏览视角比步行视角宽，进入鼠标锁定后使用全馆一致的 68° 垂直视场。


### 634 厅的选件与陈列尺度

[早王朝时期对照页](../Louvre-634-study.html)包括 [42 份中英文导读](634-readings.csv)、[馆藏资料](634-selections.csv)、[104 张图版](634-seen.csv)与[现场照 CD201291](634-photos.csv)。每张图版保留独立图序、像素、馆方原链接、摄影署名和 SHA-256。检索 `AF 9149` 可看五个角度。作品下方的小图可以切换，点大图再按原像素查看。两处单件位置、左侧 2 号柜的标题和原图像素范围见[取点表](634-sightings.csv)。选件范围与历史快照中未标为 `Vitrine ge 1` 或 `Vitrine ge 2` 的 42 条相同。2 号柜 15 条，3 号柜 23 条，5 号柜 1 条，独立陈列 1 条，其余 2 条只标注研究陈列区。未把 3 号柜的石器套用到远墙右侧的小玻璃柜。

[厅照](https://collections.louvre.fr/media/room_image/CD201291.jpg)拍摄于 2020 年 10 月 26 日，原图 2200 × 1462。左侧隔断位于展厅东侧，右侧窗朝西，视线经 635 厅门洞向南。以图纸上 635 厅北门的中线为横向基准。平面图 1_102 中主空间从 x=915.3 至 931.9、z=179.3 至 190.3，按全馆比例暂约 10.79 × 7.15 米。东侧隔断不能直接套用厅的外墙位置。

[投影复算](thinite634Floor.py)按 EXIF 17 毫米等效焦距及全画幅宽 36 毫米估计焦距约 1,039 像素。从隔断顶、踢脚线、2 号柜和窗框取 14 条线，取斜率差大于 0.55 的两两交点中位数，估得纵深方向消失点 (1133.6, 721.0)。未对广角边缘和相机偏航另行标定。

- **E 11007 杰特王石碑**的馆录高度是 143 厘米，宽 65.5 厘米，厚 25 厘米。第 3 图显示带弧顶的碑身，下承一块薄底板，第 1 图下方延长了大段素面。以两图中雕刻下沿相对碑顶的高度、下部接缝、正面宽度分别估算，连支承的总高依次为 2.465、2.521、2.460 米。按中位数，素面延长段约 1.04 米。这个推算只用于陈列。
- **E 27157 双人供品碑**在墙上占 58 × 38 像素，馆录尺寸 48 × 31 厘米。用地面边缘纵坐标 923 反推相机高约 1.66 米。用杰特王石碑近端的 521 至 1141 像素重算，约为 1.67 米。
- 取 635 厅入口在图上的左右落点 (893, 923) 与 (1215, 923)，门洞净宽约 2.66 米。按门洞中点为原点，杰特王石碑临过道一侧的两角约在向东 1.09、1.08 米，向北 4.46、3.80 米处。两角相距约 66 厘米，可与馆录宽度对照。将消失点水平扰动 ±12 像素、垂直扰动 ±10 像素，同时取三种高度估计，近角落在向东 1.02 至 1.19 米、向北 4.24 至 4.80 米之间。供品碑所在墙面约在中轴以西 2.57 米。各位置仍需由侧向照片检查。

复算用 `python -B research/thinite634Floor.py`。独立页核验用 `python -B research/thinite634.py --verify Louvre-634-study.html` 与 `node tests/thinite634.cjs`。重建时将完整厅照命名为 `CD201291.jpg`，每件首图以 ARK 命名，其余为 `ARK-图序.jpg`，放在同一目录。执行 `python -B research/thinite634.py --photos 目录 --output Louvre-634-study.html`。仅当目标文件尚不存在时写入。


[完整档案对照](634-audit.csv)以 2025 年 6 月归入 634 厅的 691 个 ARK 为范围。6 个柜号变更，E 10887 7、E 16660 4、AF 13749 和 AF 13737 在复核时标为未展出。另有 9 处主编号修订，见 [ramesside.py](ramesside.py) 中的 `THINITE_NUMBERS`。包括 N 1076 的四个字母后缀。两版之间以 ARK、题名、尺寸和共有的图版网址核实，未按同号合并。新旧图版逐张对应见[634-images.csv](634-images.csv)。可用 `python -B research/ramesside.py --room 634` 与 `python -B research/thinite634.py --audit` 检查。

### 634 厅的场景与交互

以 635 厅北门中心为原点，单位为米，向东为 x 正向，向南为 z 正向。参考上节的地面投影，[场景定位](../src/rooms/thinite/thinite.js)把杰特王石碑正面中心放在 (1.085, −4.127)，面朝西，供品碑放在 (−2.571, −0.345)，面朝北。后者的 z 包含嵌柜和挂件相对门槛的进深，不能从正面图单独测出。统一采用馆方公布的高、宽、厚。正面轮廓用图版边缘确定。背面、石材侧面、顶部细节和支承结构仍是近似。杰特王石碑的独立支承从地板表面至碑底约 1.03 米，未把这一段算入馆藏尺寸。

- [室内陈设](../src/rooms/thinite/thiniteScene.js)用北侧照片确定前后顺序。近端嵌柜标题可辨为 2 号，四个完整石碑轮廓来自原图，整柜通向 15 份档案，未给轮廓逐个指定 ARK。另一处嵌柜的内容无法从这个角度读出。南墙 5 号柜旁约 1.2 米宽的小柜只通向本厅图录，没有据此分配 3 号柜。研究陈列区开放共用入口。尚缺隔墙背面各层实景、转角和进深测量，未分配两个研究柜的左右顺序。
- [光照与表面](../src/rooms/thinite/thiniteFinish.js)按照片所示的西窗、卷帘、柜内条灯计算照明、地面阴影和玻璃反光。木板表面取自 CD201291 下部没有器物的区域。柜体外沿、约 2.95 米高的隔墙、窗洞和通往 635 厅的过梁按照片比例与相邻厅现有顶面衔接，属视觉估计。窗口和研究柜的相对高低、灯具和墙面色值均未做现场测绘。
- 2025 年 6 月快照中的 649 条研究柜记录与另 42 条逐条用 ARK 关联，分别保留[研究柜导读](634-study-readings.csv)和[原选件导读](634-readings.csv)。6 件从 ge 1 调到 ge 2，ge 1 另有 1 件、ge 2 另有 3 件改为未展出。复核版有 ge 1 共 352 件，ge 2 共 293 件，另两件只记研究陈列区。档案中旧柜位单列 2025 年，现柜位和带字母后缀的新号用于查阅。E 16660 4 的新版首图补上了历史快照中的空缺。只凭柜号的条目未计入同厅单件统计。
- [753 张馆方图](634-covers.csv)由 691 张首图和 62 张补充视角组成。复核版另外 55 张未见于旧图表的补充视角，按需从馆方取得。导览只在选择联网图时请求相应网址。离线包里还包含两张三维贴图别名和 CD201291 一份。

核验可运行 `python -B research/checkThinite.py`、`node --test tests/thinite.test.js tests/archive.test.js` 和 `node tests/thinite.cjs`。检查项目包括图片摘要、档案号和馆方修订、旧柜位、两个入口之间通行、隔断遮挡、两种语言和单件高清图。开发记录只见于这里及维护册。

### 635 厅的照片位置与尺度

[三维导览以外的实景对照页](../Louvre-635-study.html)收录[研究柜以外的 63 件作品](635-selections.csv)、[106 张图版与署名](635-seen.csv)和[中英文导读](635-readings.csv)。7 件按实景定位的作品共 50 张馆图，其他 56 件各取第一张。馆方复核版中这 63 件作品合计 388 张。可按 18 个柜号或柜外陈列筛选。[厅照 CD100846](635-photos.csv)原图为 2200 × 1461，右侧玻璃里的书记员是反射。点击点取自[可见范围](635-sightings.csv)，有相互遮挡的雕像按头部、身形和裸露的底座比对。

- [档案对照表](635-audit.csv)保留 2025 年 6 月归入本厅的全部 250 条。244 条可取得后续独立记录，位置相同。旧版与复核版分别有 702 和 774 个图片网址，650 个共有。[图版表](635-images.csv)共 826 行，包含旧署名和新署名。旧号 AF 14081 至 AF 14086 原本均无图片，复核时旧 ARK 单独查询返回 404。六个号分别作为 AF 13777、AF 13784、AF 13782、AF 13783、AF 13776、AF 13781 的副号出现，均在研究柜 ge 1。历史记录仍保留，不能重复计算为六个新实物。见 [KINGDOM_PARTS](ramesside.py)。
- 有 10 条记录的主编号修订。5 条可用共有图像、登记尺寸和旧号核对。其余 5 条另列 T. 280、T. 290、T. 289、T. 286、T. 285，馆图已全部替换。其中 3 条测量也有修订，沿用 ARK 仅说明档案的连续性。复核比对保留当前号，未将这五条用作场景标尺。原始编号对见 [KINGDOM_NUMBERS](ramesside.py)。
- [视距复算](oldKingdom635Floor.py)使用照片 EXIF 中的 Nikon D300 和 20 毫米镜头，按[尼康规格](https://www.nikonusa.com/p/d300/25432/overview)中传感器横宽 23.6 毫米，得到横向等效焦距约 1,864 像素。由两侧玻璃框、顶面、窗侧、展台等 10 条边线两两相交，筛去斜率相近的线，得到纵深消失点约 (1029, 779)。不假定照片经过测量标定。按像高与馆录高度之比估计相对深度，再单独改变焦距 ±5% 和像高 ±4 像素，形成灵敏度区间。
- 左侧奈费尔提亚贝特公主供品碑 E 15591 以高、宽推得距镜头 1.99、1.92 米。8 号柜从近至远是卡内费尔与伊内费蕾特立像 E 6854、家庭像 N 45、琴提坐像 E 10776、佩赫尔内费尔坐像 E 3027。四者估算深度分别为 3.32、3.85、4.39、4.82 米，横向偏距约 1.69 至 1.78 米。两尊单人坐像分别高 60.7 和 88.5 厘米，且假发、腿部存色不同。
- 书记员 E 3023 估得视距 12.51 米，灵敏度区间 11.32 至 13.83 米。远端双人像 E 15592 在原图中只高 43 像素，估得视距 22.89 米，灵敏度区间 19.90 至 26.50 米。两座独柜推得支承面约 1.02 和 1.04 米，估得摄影机高度分别为 1.24 和 1.14 米。以上是相机相对尺度。尚无足够控制点把相机在馆方图纸上的绝对位置与镜头偏转角分别解出，独立图册阶段只记录相对距离。下节列出三维导览采用的绝对位置估计和假设。

档案用 `python -B research/ramesside.py --room 635` 核验。对照页用 `python -B research/thinite634.py --room 635 --audit --verify Louvre-635-study.html` 检查，可用 `--photos 原图目录 --output 文件名` 生成。原图名为 CD100846.jpg 和 ARK.jpg，其余角度用 ARK-2.jpg 起的馆方序号。另运行 `python -B research/oldKingdom635Floor.py` 和 `node tests/oldKingdom635.cjs`。

### 635 厅的三维陈列

- 以[馆方平面图](https://collections.louvre.fr/assets/svg/niveau1.svg)中 291822 主体轮廓为准，按每图单位 0.65 米换算。主厅包围范围约 10.79 × 26.13 米。以南北门轴线上的图坐标 (923.5, 212) 为原点，局部坐标向东、向南为正。北接 634 厅，南接 636 厅。[场景定位](../src/rooms/oldKingdom/oldKingdom.js)取 CD100846 的摄影点在南墙北侧约 1.1 米，向东偏 2.34 米。此处借用门洞与端墙约束平移，按视线指向北、右侧为东窗估计，未做镜头畸变校正。
- 取北端墙距镜头 25 米，墙面右上角 (1248, 303)，按上节消失点和像素焦距计算，东墙与相机横距约 2.94 米，摄影机高取 1.19 米，顶面高约 7.57 米。按有效焦距 ±5% 扰动，仅此一项就会使顶面估计在 7.27 至 7.91 米间变化。[室内结构](../src/rooms/oldKingdom/kingdomScene.js)的窗面距原点 5.30 米，顶面取 7.45 米，过梁下净高约 5.32 米。相机初始眼高按漫游系统统一为 1.65 米，与照片视点不同。
- 5 号柜的公主供品碑高出地面 1.043 米。8 号柜的四件依前述次序放在同一台面上，中心距镜头轴线取 1.73 米，支承面高 0.486 米。10 号柜书记员仍用选件 117，调整至局部坐标 (1.21, −0.54)，14 号柜双人像取 (1.99, −10.92)。另两处远景展柜仅用原图局部表示轮廓，通向整厅图录。研究区按隔墙分流，未指定看不到的柜内层架或单件位置。
- [雕塑轮廓](../src/rooms/oldKingdom/kingdomSculpture.js)参照馆图各角度与登记尺寸，侧面、背面、凹部与支架细节均有近似。[材质和照明](../src/rooms/oldKingdom/kingdomFinish.js)模拟东窗漫射、柜灯、玻璃反光、接触阴影和木地板反射。照片不能确定色温、窗洞进深或光照强度。
- [250 条档案](../Louvre-635.csv)包括[187 条研究柜导读](635-study-readings.csv)，原 ge 1 柜 169 条、ge 2 柜 18 条。244 条有独立离线馆图，六条旧档以链接指向复核后的相关记录。[本地馆图表](635-covers.csv)共 287 条，含 43 张补充视角。书记员的 15 张馆图和原 CC0 高清照片均可查阅。另有 85 个快照中未收录的补充视角按需联网读取。

核验可运行 `python -B research/checkKingdom.py`、`node --test tests/oldKingdom.test.js tests/archive.test.js` 与 `node tests/oldKingdom.cjs`。测试包括七件展位的点击遮挡、同柜分选、两端通行、按键与鼠标、柜号筛选、历史档案关联和中英文导读。

### 636 厅的照片位置与尺度

[展厅照片 CD201308](636-photos.csv)的 EXIF 记录为 2020 年 10 月 26 日 16:41:31，Nikon D750，35 毫米等效焦距 17 毫米，图幅 2200 × 1469。[独立图册](../Louvre-636-study.html)收录 1、2、3、4、8、9、13 号柜与柜外陈列的 [20 件作品](636-selections.csv)，[126 条图版记录](636-seen.csv)和[中英文导读](636-readings.csv)。E 25687 与 E 25688 等记录可能共用同一幅馆图。不能用图版数代替不同底片数。

- [历史与复核位置](636-audit.csv)按 ARK 对照 288 条记录，主编号均一致。285 条保留原位置。E 3142、E 3120、E 3145 从 636 厅研究柜 ge 2 改列 337 厅 1 号柜。复核后 636 厅 112 条为普通展柜与柜外陈列，173 条属研究区，其中 ge 1、ge 2、ge 3 分别为 81、53、38 条，另 1 条未细分。[图版对照](636-images.csv)按档案与图片网址配对，旧版 888 条，复核版 940 条，共有 877 条，合计 951 组。
- [可辨范围](636-sightings.csv)标出 13 件。[相对尺度复算](middleKingdom636Floor.py)取两侧天花板、窗框、隔断和柜体共 13 条边推得纵向消失点约 (891, 715)。像素焦距约 1039，考虑纵深方向相对画面偏转，以投影距离和横向偏距换算朝窗方向、沿厅方向的距离。灵敏度区间以焦距 ±5%、像高或像宽 ±4 像素取端点。图幅裁切、相机姿态及底座厚度不在区间内，结果不能作为固定展位的实测坐标。
- 右侧 8 号柜纳赫提、9 号柜哈皮杰法伊两尊木像的登记高度分别为 178.5、228 厘米。按像高估算朝窗方向横距分别约 5.87、6.07 米，沿厅方向距相机约 4.16、6.01 米。左侧 4 号柜阿布卡乌石碑可见范围的中点偏左 1.82 米，石碑左边被挡住，中点不能直接用来摆放整碑。
- 2 号柜的调色板长 39.6 厘米、铜火盆直径 16 厘米、献礼女子浮雕高 26 厘米。三者给出的比例分别为每像素 6.00、6.40、6.34 毫米。石盒长 9.8 厘米，对应约 15.5 像素，图中可辨区连同透明支承更宽，未据此反推柜深。三个滚筒印不可逐个分辨。中央举篮人像未能以本批档案核定，不指定身份。
- 取 E 10299、E 11937、E 26915、E 12961 展台在照片中的落地纵坐标为 1125、1044、959、861，估算摄影点高 1.62 至 1.76 米，中位 1.66 米。后排黑色坐像落地纵坐标约 867，像高 68 像素，推算实物高 74.5 厘米。按落地点 ±5 像素、像高 ±4 像素和消失点纵坐标 ±10 像素并考虑四个视点高度估计，结果为 62.2 至 92.8 厘米。三尊柜外坐像中只有韦蕾特王后 E 32564 高 77 厘米落在此范围，另外两件高 119.5、124 厘米。王后衣裙、底座与铭文档案相符。旁边白冠头像在另一座支架上，分别点选。

核验命令为 `python -B research/ramesside.py --room 636`、`python -B research/middleKingdom636Floor.py`、`python -B research/thinite634.py --room 636 --audit --verify Louvre-636-study.html` 和 `node tests/middleKingdom636.cjs`。重建图册时改用 `--photos 原图目录 --output 目标文件`，展厅图命名为 CD201308.jpg，其余采用与 635 厅相同的命名规则。

### 636 厅的三维陈列

[馆方一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)的 291823 是 1_103 区。在 SVG (921.9, 251.1) 处取局部原点，每图单位沿用 0.65 米，东、南为正。主体约 13.00 × 14.69 米。南墙两条通路的中心横坐标约为 −2.68、4.68 米，通向 637 厅。北侧通往 635 厅的门道中心偏东约 1.04 米。入口观察点靠南，距原点向西约 1.05 米、向南约 6.13 米。

- [空间陈设](../src/rooms/middleKingdom/middleScene.js)和[材质](../src/rooms/middleKingdom/middleFinish.js)依据 CD201308 的淡色墙体、拱窗、窗帘、嵌柜、玻璃展柜与地板组织。天顶高度取约 6.32 米，连同隔墙厚度、木饰面的接缝、底座和玻璃厚度均为照片比对值。窗侧亮度和倒影随观察方向近似计算，未取得现场照度测量。
- [物件坐标和方向](../src/rooms/middleKingdom/middleKingdom.js)与[实景标记](636-sightings.csv)一一对应。8、9 号柜中心横向约 4.82、5.02 米，纵向约 1.97、0.12 米。由原照推算的纵深对尺寸与像素误差的灵敏度，木像约 ±0.45 米、后排约 ±2.1 米、2 号柜小件约 ±1.7 米。没有标定的照片畸变、朝向、支座宽度和遮挡会进一步影响结果。
- [雕像和小件](../src/rooms/middleKingdom/middleSculpture.js)采用馆图的外轮廓、正侧面截线与分面贴图。E 25685 以馆方总长 9.8 厘米为约束，分别校正侧面和滑盖的纹理。柜脚、盖板、盒足及缺少尺寸的横截面按照片比例估计。后排举篮像未指向某个未经确认的馆藏号。
- [288 条双语档案](../Louvre-636.csv)合并 20 条精选与[268 条补充导读](636-additional-readings.csv)。[441 张离线图片记录](636-covers.csv)保留每张的地址、像素、版权和 SHA-256。13 个实景点位配有 93 张图片。调至 337 厅 1 号柜的三条档案保留历史检索并提供到达新展厅的链接。研究柜与普通柜分开检索。

核验命令为 `python -B research/checkMiddle.py`、`node --test tests/middleKingdom.test.js tests/archive.test.js` 与 `node tests/middleKingdom.cjs`。覆盖两个南侧门洞和北侧门道、展台阻挡、柜前可达位置、首个可见交点、13 件作品的图版与语言切换，以及普通柜和研究陈列区筛选。

### 637 厅的照片位置与尺度

[一层图区 291824](https://collections.louvre.fr/assets/svg/niveau1.svg)的主边界为 x 915.3 至 931.9、y 266.5 至 287.1，每图单位按 0.65 米计，约 10.79 × 13.39 米。两端均有两处通道，横向中心约为 917.8 和 929.2。北端通向 636 厅，南端通向 638 厅。单张照片暂不能判定摄影者所处门洞。

- [馆方展厅图 CD201316](637-photos.csv)为 Nikon D750 于 2020 年 10 月 27 日 16:03:11 拍摄，2200 × 1453 像素，EXIF 记录等效焦距 25 毫米。现场红色隔墙上开有双面嵌柜。左侧独柜后是圆顶碑，右侧白冠头像后方另有一柜。[实景点位](637-sightings.csv)仅标记能通过形制、相对大小和馆方柜号辨认的 19 件。E 27712、E 3176、E 10443 和 N 54 未各自定位。
- [复算脚本](earlyNewKingdom637Floor.py)按两组水平线各 10 条推得纵横消失点约 (1809, 688)、(−1474, 707)。假定正交和主点居中得到约 1351 像素焦距，由 25 毫米等效焦距直接换算则约 1528 像素。保留两种估计，并让可见高度浮动 ±4 像素，以区间标记由此引起的光轴深度变化。差异可能来自裁切、透视调整和取点误差。玻璃反射、斜面和台座高度还会带来其他误差。
- 5 号柜 N 56 高 72.3 厘米，N 1127 高 26.4 厘米，影像尺度为每像素约 3.67 和 3.62 毫米。E 5416 背板与 N 5404 坐像相互遮挡，按馆方高度分别得 3.47 与 3.09 毫米。由此估算后者距镜头约 4.18 米光轴深度，前者约 4.69 米。4 号柜的 E 10969 和 E 10897 分别得 2.41 和 2.36 毫米。远端绿釉残像只占约 32 像素高，其光轴深度的敏感范围约 10.88 至 15.82 米。
- [330 条位置记录](637-audit.csv)中 327 条位置未变，普通展柜与柜外共 92 条，研究区 235 条。E 4877 和 E 1069 改为未展出，E 13988 改列都灵埃及博物馆。原 N 1147 现为 N 1147 A，共用 Drovetti n°223。E 7659 与 E 7166 在同一份档案中改换主次。两组均只计一个 ARK。[图片比对](637-images.csv)旧版 1,205 条、复核版 1,239 条，共有 1,162 条。
- [独立图册](../Louvre-637-study.html)收入柜外和 4、5、6、7、8、14 号柜的[23 条馆藏资料](637-selections.csv)、[双语解说](637-readings.csv)和每件前六张以内的[125 幅馆图与署名](637-seen.csv)。可点选现场照片，按柜号或馆藏号检索并放大细看。图册点位是照片内的坐标。

可运行 `python -B research/ramesside.py --room 637`、`python -B research/earlyNewKingdom637Floor.py`、`python -B research/thinite634.py --room 637 --audit --verify Louvre-637-study.html` 和 `node tests/earlyNewKingdom637.cjs`。重建时用 `--photos 原图目录 --output 目标文件` 代替 `--verify`，展厅照片命名为 CD201316.jpg，藏品原图按 ARK.jpg、ARK-2.jpg 等命名。

#### 637 厅的三维陈列与复核

- [展位](../src/rooms/earlyNewKingdom/earlyNewKingdom.js)采用局部原点 (923.6, 276.8)，向东、向南为正，单位为米。5 号柜约 2.50 × 0.80 米，台面约高 1.025 米，4 号与 7 号柜沿另一侧排开。8 号柜嵌入约 0.81 米厚的隔墙。照相机位置取北端偏西入口附近，向南偏东望向 638 厅。依据是柜号递增的方向和远处门洞内的深色木饰。照片无法单独排除对角门洞，整组展位的朝向仍需第二张独立现场照核对。墙高、灯具间距、隔墙背面及被遮挡区域仅按可见边缘延伸。
- [室内](../src/rooms/earlyNewKingdom/earlyNewScene.js)以实景下部地板局部作为木纹色源，按展柜底面估算接触阴影。柜内[模型](../src/rooms/earlyNewKingdom/earlyNewSculpture.js)以高 225 像素的等比缩略图记录截面，按馆录尺寸缩放。两只碗的支架与倾斜角另算。E 5351 有两条高度记录 10.7、6.3 厘米，取前者为整像高度，未公布的宽度暂取约 7.6 厘米。N 2312 + E 25493 本体高 29 厘米，连座 38.5 厘米。远处两组展柜只有合照，可打开全厅图录，不给模糊影像指定单件身份。
- [330 条中英档案](../Louvre-637.csv)由精选 23 条和[补充 307 条](637-additional-readings.csv)组成。[533 张离线图](637-covers.csv)包含 330 幅首图、203 幅追加图，其中 171 幅属于 19 件独立展品。更正后的馆藏号与旧号共用 ARK。撤展两件和调往都灵的一件只保留历史位置，不生成到达按钮。
- `python -B research/checkEarlyNew.py` 核对图序、署名、准确图幅、摘要、双语文字及位置变更。`node --test tests/earlyNewKingdom.test.js` 检查射线第一交点、门洞、走道和几何尺寸。`npm run test:earlyNew` 逐件打开图版、切换语言并验证筛选计数。

### 638 厅的照片位置与尺度

[一层图区 291825](https://collections.louvre.fr/assets/svg/niveau1.svg)对应 1_105 区。主体边界 x 915.3 至 931.9、y 288.7 至 302.1，按每图单位 0.65 米估得 10.79 × 8.71 米。北端两条通道连接 637 厅，南端通向 639 厅。相机朝向尚待更多照片核查。

- [馆方照片 AD100321](638-photos.csv)宽 2200、高 1485 像素。EXIF 记录 Canon EOS 5D Mark II 于 2009 年 4 月 7 日 14:09:52 拍摄，焦距 28 毫米。2021 年的文件修改时间与拍摄日期不同。展柜后方可见深色木护墙、门楣浮雕和橙褐色壁面，右侧局部为窗户反光。只把能由馆图对照的实物计入[七处点位](638-sightings.csv)，玻璃上的倒影不计。
- [测量脚本](amarna638Floor.py)以展柜、台座和墙边的两组直线估计消失点为 (2393, 791)、(−1556, 771)。假设正交、主点居中，对应焦距约 1852 像素。按 36 毫米画幅与 EXIF 则约 1711 像素。用这两种焦距和像高 ±5 像素计算，E 11076 距拍摄点的光轴深度约 3.89 至 4.37 米，N 831 约 7.24 至 8.40 米，E 27112 约 8.59 至 9.66 米。E 25409 用本体高度 28.9 厘米，光轴深度约 6.68 至 8.36 米。前柜脚与柜内作品在不同深度，不能直接互换。透视校正、参考面、支座及门洞朝向的系统偏差未含在区间内。
- [2025 年 6 月快照与较新馆录](638-audit.csv)共 22 条。柜外及 1、4、5 号柜各一件，2 号柜 11 件，3 号柜 7 件。位置字段未变。cl010012850 主号由 E 14322 改为 E 14322 + E 14323。两份记录仍列有 E 14323。核对后按同一 ARK 计一次。原有[153 个图像链接](638-images.csv)中 144 个仍见于新记录。
- [独立图册](../Louvre-638-study.html)含[22 件作品](638-selections.csv)的[中英文介绍](638-readings.csv)与每件前六张以内的[74 张馆图](638-seen.csv)。照片点位与三维展位共用 ARK，计数时去重。复核命令为 `python -B research/ramesside.py --room 638`、`python -B research/amarna638Floor.py`、`python -B research/thinite634.py --room 638 --audit --verify Louvre-638-study.html` 和 `node tests/amarna638.cjs`。

### 638 厅的三维陈列

- [展位与通行边界](../src/rooms/amarna/amarna.js)采用主体中心 (923.6, 295.4) 为原点，东、南向为正，单位为米。四个门洞的中心横坐标为 ±3.705 米，宽约 1.69 米。按照片中门侧木饰、开口与对面亮窗的关系，暂把左侧门洞判作南侧通往 639 厅的门，拍摄点取东 4.42、北 3.73 米，镜头朝西偏南。单视角不能排除旋转 180° 的另一种布局。
- [室内模型](../src/rooms/amarna/amarnaScene.js)将近柜设在 (1.86, 0.06)，两个长柜中心分别为 (−1.77, 2.36) 和 (−1.95, −2.16)，高台放在 (−4.52, 0)。柜脚与照片缩放得出的器物位置并不完全重合。3 号柜靠相机的一端以柜脚为准，E 25409 本体的像高受遮挡，沿长边可能相差约两米。后墙两柜按大像两侧可见边缘布置。柜高、被挡区域、门楣重复处及天花线脚是估算。[材质与光影](../src/rooms/amarna/amarnaFinish.js)采样 AD100321 的地板、墙面及雕花，按台面灯条与门洞方向估计玻璃反光和接触阴影。
- [器物截面](../src/rooms/amarna/amarnaSculpture.js)以等比缩至高 225 像素的馆图为坐标。E 16672 仅给出一组 47 × 36 厘米，暂按右侧最大一片的外框缩放，其余三片依原图相对位置排布，厚度暂取 6.7 厘米。E 25409 本体高 28.9 厘米，连座高 37.5 厘米，底座高度由两者相减。另列 10 × 11 × 10.5 厘米，馆录未明确对应部位，原值单独保存。
- [展厅图录](../Louvre-638.csv)含 22 条双语记录及[144 幅经核验的本地图片](638-covers.csv)。七件可定位作品有 89 张馆图。2 号柜九件和 3 号柜六件只列柜号。用 `python -B research/checkAmarna.py` 核对 22 项登记、编号和图片来源，`node --test tests/amarna.test.js` 检查轮廓尺寸、通道和视线，`npm run test:amarna` 验证七处到达点、图片、中英文、返回原地、档案检索和柜号筛选。

### 639 厅的三维陈列

- [展位与通行](../src/rooms/salt/salt.js)取馆方 1_108 主体中心 (923.6, 310.6) 为原点，横向东、纵向南为正，单位为米。主体约 10.79 × 8.97 米。根据两侧通道和中间突出的台座判断照片朝北，入口视点在原点以南 4.11 米。北侧两处门洞接 638 厅，南侧三个门洞接 640 厅。朝向、窗宽和柜距仍需第二角度核实。
- [建筑](../src/rooms/salt/saltScene.js)以馆方照片 _MG_9949 为雕饰纹理来源。按图中下缘起伏制作华盖的帷幔网格，将勋章、柱饰、木质护墙板与门楣分别映射到室内。顶部未拍全，格间和徽饰对称延展。天花高度暂取 5.12 米。华盖前沿与墙面的间距参考平面图北端的凸起。南墙门框沿用北侧细部。[光影](../src/rooms/salt/saltFinish.js)按西侧亮窗和灯带方向估算玻璃反光，用展柜边界计算木地板遮蔽，按各石块宽高计算背板上的投影。
- 独柜中心约 (−2.24, −1.93)，三号柜四件石块中心的纵坐标约为 −2.11、−1.15、−0.55 和 0.08 米。玻璃边缘和石块共面约束用于修正相对坐标。实际相机位置未公开。下文的区间为照片换算的敏感性范围，不能视作房间绝对坐标的误差上限。N 125 缺下缘，按照片中的上沿与相邻展品间距估算。前景两组只用实景局部提供本厅图录入口，不据此分派馆藏号。
- [实物建模](../src/rooms/salt/saltSculpture.js)用萨尔特头像第 7、9、11 张照片拟合正面、侧面与背面，按馆方 33.3 × 26.5 × 20 厘米缩放。E 3028 的两个侧面用第 2 和第 4 幅馆图分别投影。237 的馆录有 38.5 和 23 厘米两个宽度，均保留。外廓按 38.5 厘米缩放，厚度未公布，暂取 5.4 厘米。
- [展厅图录](../Louvre-639.csv)与[本地图片表](639-covers.csv)包含 61 条双语记录及 102 幅本地馆图，五项展位合计 42 幅。用 `python -B research/checkSalt.py` 核对来源、标题、图序、记录与署名，用 `node --test tests/salt.test.js` 检查通道、作品尺寸和视线，用 `npm run test:salt` 验证五件作品的交互、高清图、语言切换和按柜检索。

### 639 和 640 厅的陈列分区

- [639 厅的馆照](639-photos.csv)为 _MG_9949，2200 × 1466，Canon EOS 6D 于 2020 年 1 月 21 日 10:16:53 拍摄，焦距 24 毫米。厅号对应 296347，模型图区 1_108。[61 条记录](639-audit.csv)中，萨尔特头像在 1 号柜，5 件在 3 号柜，55 件在研究区 ge 1 柜。[原有 232 张图](639-images.csv)仍在较新记录中，另增 3 张。相同的展柜字段不能证明柜中顺序没有变化。
- [独立图册](../Louvre-639-study.html)收录[61 条记录](639-selections.csv)、[中英文介绍](639-readings.csv)和[102 张图片](639-seen.csv)。1 号柜和 3 号柜六件作品的 47 张照片全部收录，研究陈列区 ge 1 柜每件收录首幅。E 11043 羚羊化妆匙的原记录写长 163、宽 63 厘米，单位需另查，导读没有据此推断大小。E 14734 原有的眼眉镶嵌已失。[5 处实景证据](639-sightings.csv)中，N 2289 可与第 9 幅侧面像交叉比对，肩部断口与耳、颅顶轮廓吻合。其年代有不同意见，不能只按展厅年代标注。E 16351 未在照片中确认，保留在 3 号柜图录。3 号柜的四件浮雕按照片从远至近为 E 3028、N 123、237、N 125。末件下缘超出画幅。前面三件按展品高度与像高估得约 4.27、3.46、3.22 毫米每像素。边线取点误差按 ±5 像素计，三档尺度分别约 4.17 至 4.39、3.35 至 3.57、3.10 至 3.35 毫米每像素，未含拍摄倾斜和遮挡误差。
- [639 厅透视校正](salt639Floor.py)根据天花格间、窗框与玻璃柜边缘估得纵深消失点 (1081, 1132)，竖直消失点 (1043, −5423)。假设主点居中，焦距约 1566 像素，按 24 毫米和全画幅则约 1467 像素。向上仰角约 14.3 至 15.2 度。分开求上下边缘的视线斜率，用馆录高度除以斜率差，得到相机水平前向距离。以两种焦距及像高 ±5 像素估计，N 2289 约 5.74 至 6.75 米，E 3028 约 6.70 至 7.44 米，N 123 约 5.45 至 6.11 米，237 约 4.95 至 5.65 米。按估计焦距，后三块浮雕距相机右侧约 2.16、2.21、2.31 米，与同列展柜相符。237 底沿比前两块高约 0.26 至 0.32 米。N 125 缺下缘，未纳入标尺计算。尚未计入镜头校正、浮雕厚度、遮挡和不规则断口的影响，结果是相机相对坐标。
- [640 厅的馆照 CD201327](640-photos.csv)为 2200 × 1469，Nikon D750 于 2020 年 10 月 27 日 16:29:58 拍摄，等效焦距 19 毫米。厅号对应 296348，模型图区 1_107。[108 条馆藏登记](640-audit.csv)中 105 条位置相同，N 2700 和 E 25983 改为 644 厅 7 号柜，N 2272 改为 317 厅 1 号柜。[新旧图片对照](640-images.csv)共 435 行，旧版 433 张与较新记录 428 张的交集为 426 张。6 条天花板记录与玻璃展柜分列。
- 两件浮雕现在共用 E 3028 号。[639 厅 cl010013444](https://collections.louvre.fr/ark:/53355/cl010013444)另有 N 151、IM 2614 和 B 48，尺寸 82.5 × 37.5 × 22 厘米。[640 厅 cl010030295](https://collections.louvre.fr/ark:/53355/cl010030295)原主号 N 152，另有 N 5414、IM 3696 和 B 50，尺寸 95 × 51 × 17 厘米，位于研究区 ge 2 柜。两份 ARK 各自保留。640 厅的 cl010032601 由 N 882 改为 N 882 5，新旧记录同列 Salt n°771 ?。
- 复核命令为 `python -B research/ramesside.py --room 639`、`python -B research/ramesside.py --room 640`、`python -B research/thinite634.py --room 639 --audit --verify Louvre-639-study.html` 和 `node tests/salt639.cjs`。639 厅现有五个单件展位，640 厅已有独立实景图册，尚未将这些照片点位计入三维场景。


### 坎帕纳长廊的历史展位

采用[馆方一层分区图](https://collections.louvre.fr/assets/svg/niveau1.svg)的 291836 与 291837，即 1_119（651 厅）和 1_120（652 厅）。两张现场照片均由 Tangopaso 于 2019 年 3 月 13 日拍摄，宽 2816、高 2112 像素。原文件均保留摄影元数据和缩略图。两张图的时间早于 2025 年 6 月馆藏快照，柜号不作当天在展的依据。

- [中央展柜](651-photos.csv)右侧双耳调酒缸与 651 厅 26 号柜相合。左前的 MR 2 高 96 厘米，颈部白色马队和较高垫座清晰可见。右后的 MR 3 高 107.5 厘米，透视回纹和较低垫座可辨。取点时绕开中间黑色立柱。照片近处的 21 号柜在快照中没有对应柜号，未把相似器物放入。23、25 号柜的藏品可在图录中查阅。MNE 1316.1 与 MNE 1316.2 分属器身与高座。
- [壁柜照片](652-photos.csv)的文件名为旧 44 厅，图片说明却写着 45 厅。柜框上依次可见 6、7 号。对照原图与馆藏照片，长颈的 CA 453、腹部绘三名赛跑者的 Cp 190 以及下层的 LP 69 同属 652 厅 7 号柜，左边一排可与 6 号柜的 MN 1532、MN 143、Cp 723、Cp 709 对应。以物件、组合及相邻关系为据。玻璃分格不一定等同于档案的分柜边界。
- [651 厅档案](651-audit.csv)中的 222 条记录有 219 条较新位置为未展出，两条 ED 667 指向阿尔勒，CA 925 指向那不勒斯。CC 271 的首列编号调整为 CC 298，旧编号仍在别名中。[652 厅档案](652-audit.csv)中的 216 条记录有 215 条为未展出，MNB 1698 指向马赛。Cp 568、CA 6682 bis、Cp 674 在新版中分别以 Cp 12174、CA 6682、Cp 10799 为首列编号。按 ARK 核对每条记录，保留快照日期、修订日期和图序。上述状态不用于推断整个展厅的开闭时间。
- 其余三厅使用同日同作者照片和馆方分区。653 厅对应 291838 与 1_122，654 厅对应 291839 与 1_121，655 厅对应 291840 与 1_123。按馆方分区关联，原图文件名写的是旧厅号 42、41 和 40。标记只表示历史照片上的可见部分。取点框和图像裁切使用原始像素，无法由单张照片确定深度或实际陈列的毫米位置。
- [653 厅](653-photos.csv)在右侧前景辨认出 5 件器物。以[轮廓与支架位置](653-sightings.csv)为据，包括伸长的燕尾、羊角、立杆上的牛首和框后蛇绕石榴形瓶。左柜标牌 16 与新旧档案的双耳罐分组不一致，因此未放置左柜标记。LP 2873 和 MNC 495 的盖子有单独的 ARK。178 条旧记录中，174 件未展出，其余在马赛、那不勒斯、阿尔勒和巴约讷。旧首号 Cp FR 147 和 Cp 12437 的主号次序有调整。
- [另一幅 653 厅照片](https://commons.wikimedia.org/?curid=78589776)文件名写着旧 39 厅。用 2025 年 6 月 16 号柜的器物组合辨认。上层斜放的 S 1166 杯沿花蕾和内圈人物清晰。下层的 Cp 170 与 MNE 938 分别由高筒足、战车纹和两道舞者画带及粗耳识别。三个相邻点与前一张旧照的正面标牌分开处理。未把另一只黑杯仅凭耳形定位为 Cp 918。两组[切换逻辑](campana-cases.js)使用不同的照片、取点和取景框。相机视角推定不表示展柜的精确三维坐标。
- [654 厅](654-photos.csv)左柜可读到 14。以陶板的横竖比例、持镐人物与窑口、杯后的男子造型及远处两件狮纹罐识别[八处位置](654-sightings.csv)。167 件未展出，2 件在那不勒斯。CA 2990 bis 现首号为 CA 2990，沿用同一 ARK 并保留新旧尺寸差异。
- [655 厅](655-photos.csv)以中间展柜上层的单柄酒壶、宽颈调酒缸及下层两件红白条纹双耳罐为据。Myrina 576 与 Myrina 700 登记高度分别为 35 和 43.5 厘米。立柱遮挡下层两件之间的边缘，[取点](655-sightings.csv)避开立柱。228 条较新位置均为未展出。左侧刻有 12 的展柜不作定位。
- 以 `python research/ramesside.py --room 653` 检查馆藏与图片序号对照，厅号也可换成 654、655。追加 ARK.json.gz 所在目录可核对本次原始响应。653 至 655 三厅分别有 835、854、1024 个新旧档案与图片网址的组合。图册只收录其中选定的图像。
- [五册生成与校验](campana.py)复用 [634 厅版式](thinite634.html.in)。用 `python research/campana.py --room 651` 至 `python research/campana.py --room 655` 逐张校验并复算成品。重建时另传 `--photos 目录 --output 文件名`，房间实景按 Commons 图片编号命名，作品按 ARK 命名，副图在 ARK 后附连字符与馆方图序，从 2 开始。全部使用原始 JPEG，扩展名为 `.jpg`。以 `node tests/campana.cjs` 测试五本离线图册、署名、双语、图片缩放及触屏宽度的点位。

- 653 至 655 厅附带[展柜近景](campana-detail.js)和[样式](campana-detail.css)，取景框记录在 campana.py。全景和局部都取自同一幅照片。用 `python research/campanaIndex.py --create` 从五册生成[索引](campana-index.html.in)，去掉 `--create` 可比对成品。索引参数只在 URL 的片段中传递。[图册链接](campana-links.js)按 ARK 区分同号器身和盖。用 `node tests/campanaIndex.cjs` 做断网导航测试，设 `CAMPANA_SERVER=http://127.0.0.1:3000/` 可检验五个三维入口。

### 640 厅三维模型校核

- 以[一层馆图](https://collections.louvre.fr/assets/svg/niveau1.svg)中 296348 区的 (923.6, 327.0) 为局部坐标原点，横轴向东，纵轴向南。按现有每单位 0.65 米的标尺，主体约 10.79 × 10.27 米，南侧通道另深约 2.60 米。北面三处通向 639 厅，南面侧门按 [CD201327](https://collections.louvre.fr/media/room_image/CD201327.jpg) 关闭，中央连通南楼梯平台。照片的右半扇门掩住通道的一部分，模型按图纸保留通行净宽。
- 摄影位置暂定在中心以西 1.40 米、以北 4.20 米，朝南偏东约 21°。以柜脚、石座与门洞交叉对齐。下节所列视距范围只反映像高和焦距的变化，未包含相机定位及平面图标尺的系统误差。柱头、门楣、护墙与天顶边饰用原片可见的局部做透视校正和重复取样。窗扇、踢脚线、拼花地板、灯带和展柜高度取目测比例。天顶中央缺少可辨认的画面，六幅画保留在图录中。
- [十件作品的坐标](../src/rooms/amun/amun.js)与[轮廓](../src/rooms/amun/amunSculpture.js)由馆图及[藏品尺寸](640-selections.csv)约束。雕像沿正面、侧面轮廓截取多层，背部按后视照片对齐。截面之间的曲率、相互遮挡处和底座几何均属估计。INV 6694 的尺寸由米换算，N 135 横向采用长度。未给出厚度的 INV 6694、E 11274、N 209 分别暂用 8、6、14 厘米。
- [主图录](../Louvre-640.csv)使用[原有 21 篇](640-readings.csv)与[新增 87 篇](640-additional-readings.csv)双语介绍。105 条较新位置仍指向 640 厅，其中 84 条分属 ge 2 和 ge 3。旧号 N 152 与 N 882 保留检索别名。3 条已调离，历史分组不抹去原始记录。其余未定位的 98 条不放置虚构展位。
- 用 `python -B research/checkAmun.py` 校验 108 条记录和[图版表](640-covers.csv)的来源、尺寸、署名及校验值。用 `node --test tests/amun.test.js` 检查各门与观察点之间的通行、中心视线遮挡及实物尺度。启动导览后运行 `npm run test:amun` 测试照片选点、语言切换、高清图、柜号检索及退出后的位置。

### 640 厅实景图册与成像尺度

- [640 厅实景图册](../Louvre-640-study.html)取 108 条快照中较新档案仍属主展区的 21 件。排除 84 件研究陈列区作品及调往 644 厅和 317 厅的三件。柜外三件、4 至 8 号柜分别一、三、一、三、三件，另有六幅天顶画和一幅在展墙上可辨的《福乐》。按馆方图序收录[每件的首幅图](640-seen.csv)，[双语文字](640-readings.csv)与[记录摘编](640-selections.csv)共用同一 ARK。21 条档案对应 124 张馆图，首批图册只嵌入其中 21 张。
- [照片标记](640-sightings.csv)依据 CD201327。5 号柜中，N 1594 仅见背部，馆方第 5 和第 15 幅照片可比对两人头顶和矩形椅背。N 863 的另一侧坐者被遮挡。8 号柜的三件石刻按顶端形状、宽高及相邻关系判断。未据照片给其余 11 件分配位置，特别是天花饰带未露出完整绘画，不能据画名确认具体格间。
- [摄影测量脚本](amun640Floor.py)从窗扇及门框边缘估计纵深与横向消失点。用两个消失方向正交得焦距约 1260 像素，19 毫米等效焦距对应约 1161 像素。两方向的消失点纵坐标相差约 58 像素，镜头校正、取点和边线是否平行都会影响结果。按两种焦距及物体像高 ±5 像素，E 11609 的相机前向距离约 5.21 至 5.79 米，横向在相机左方约 1.32 至 1.36 米。N 135、N 209、E 11344 各自的横向范围在左侧约 3.43 至 3.57 米处有交集。相机前向距离按物体上、下缘处于同一垂面估算，未含冠顶、肩部、底座等突出造成的误差。
- 用 `python -B research/thinite634.py --room 640 --audit --verify Louvre-640-study.html` 对照每幅图像和原档。`python -B research/amun640Floor.py` 可重算相机相对位置，`node tests/amun640.cjs` 可在浏览器离线验证中英介绍、十个点位、八个筛选项和图片放大。
