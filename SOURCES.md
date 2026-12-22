# 卢浮宫全馆模型资料与陈列依据

[展厅登记表](reports/Louvre-rooms.csv) 可按图区编号回查楼层、馆翼、原文厅名、馆方实景照片、署名和原始链接。[藏品位置表](reports/Louvre-art.csv) 给出 2,208 件选件的馆藏档案、图像授权、尺寸、模型中心坐标及陈列参考。表内的档案修订日期指数据源版本。这两张表和[展位待核对表](reports/Louvre-pending.csv)可用 `npm run registers` 重新导出。资料核对日期为 2026-12-13 至 2026-12-17。

## 地面层视线与墙体

2.127 版沿用现有地面层平面图及实景核对过的门洞，见 [231 厅](reports/Louvre-231.csv)和 [232 厅](reports/Louvre-232.csv)。程序从实际绘制的墙面提取线段，排除楼梯缺口。仅当展品的水平包围圆在所有方向上均被较近的墙面遮住，且竖向范围完全落在墙高以内时，才暂停绘制。展柜玻璃、展品和栏杆均不作为挡墙。预取照片的 12 米是加载距离，与展厅尺寸测量无关。复核脚本见 [墙面视线测试](tests/wallVisibility.test.js)。

## 231 厅 · 苏萨随葬器物 3 号柜

[展柜目录](reports/Louvre-231.csv)中 3 号柜共 63 条。新增的 54 组双语说明依据卢浮宫藏品记录中的器名、描述、尺寸和材质字段，按 ARK 对照。例如[羊首杯 SB 4098](https://collections.louvre.fr/ark:/53355/cl010178008)按圆雕材质和长高比例描述，[陶滤器 SB 13831](https://collections.louvre.fr/ark:/53355/cl010186395)区分侧壁开口与足部的两个开口，[三齿铜饰件 SB 14340](https://collections.louvre.fr/ark:/53355/cl010186918)保留发饰和箭头两种解释。2.128 版将原来的 9 个照片点位和新增的 51 个点位合为 60 个单件模型。北面 29 件，南面 31 件。两端的大罐在两个方向都能看见，各只计一次。SB 41、2858、10221 仍未能核实具体位置，仅在目录中关联到 3 号柜。

**双尖矛头**　[2016 年展签和台面](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_3_(1201).jpg)明确提到矛杆与投矛器。展签按材质分成两组。比对[五件器物的近照](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_3_(1205).jpg)与各自馆图，按茎端、肩部、开叉及长度推断左至右依次为 SB 14353、14319、14355、14347、14373。照片由 Darafsh 于 2016 年 7 月 1 日拍摄，CC BY-SA 3.0。详见[单件位置、尺寸与照片登记](reports/Louvre-SusaBurial.csv)。

**照片与年代**　柜内以 Darafsh 2016 年 7 月 1 日的陈列为主，照片按 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) 标注。南面使用[全景 1168](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_3_(1168).jpg)、[三层陈列架 1207](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_3_(1207).jpg)、[工具台 1201](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_3_(1201).jpg)及[铜轴钉 1210](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_3_(1210).jpg)。北面使用[上层 1223](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_3_(1223).jpg)、[中层双罐 1224](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_3_(1224).jpg)、[饰针 1225](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_3_(1225).jpg)、[铜器 1246](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_3_(1246).jpg)。另对照 Rama 于 2017 年 5 月 28 日拍摄的[北面 P5280659](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre%2C_room_231%2C_display_case_3_%28P5280659%29.jpg)，CC BY-SA 3.0 FR。两次拍摄之间，针、斧和大罐旁小件的陈设有变。北面饰针平放，沿用 2016 年照片，四件罐的图上标记取 2017 年照片。大罐正面采用馆藏图，背部彩绘取 1168 可见段。照片的旋转和缩放信息与署名见 public/THIRD-PARTY.txt。

**尺寸复核**　参照[馆方地面层图](https://collections.louvre.fr/en/plan?niveau=0)的 291729 图区、厅内门窗与柜间遮挡。以 SB 13827 高 51 厘米、SB 5885 高 59.7 厘米、SB 2839 高 38 厘米及其他馆藏尺寸作比例尺，对齐 1168、1207 和 P5280659 的玻璃边框、层板、柜底和罐口。柜宽估计约 2.04 米，柜体高约 1.98 米，底座高约 0.16 米。透视拟合的深度约 0.66 米，为容纳 SB 2840 的估算腹径、隔板和托架，场景取 0.728 米。两侧底层与台面高约 0.382 和 0.622 米，北面玻璃层约 1.135 米，南面三层约 0.865、1.123、1.382 米。器壁厚度、不可见面、滤器孔位、饰物悬挂长度和支架按轮廓估算。柜位平面按 ±1.8 米、柜内横向 ±0.12 米、高度 ±0.10 米、纵深 ±0.14 米留作复核范围。这些数值是复查建议，缺少现场测量，不能作为测绘精度或当前展陈的证明。

## 231 厅 · 4 号柜的远方来物

[78 条馆藏记录](reports/Louvre-231.csv)按 ARK 对照馆方名称、器物描述、材质和尺寸，各自编写中英文介绍。原先归为印章的 [SB 9144](https://collections.louvre.fr/ark:/53355/cl010181900)依据馆方器类 vase (fragment) 及蝎纹弧形器壁改为滑石器残片。只有 27 件提供图像点位，余下 51 条保留柜号。历史位置见[展柜登记表](reports/Louvre-cases.csv)。

定位使用 Rama 的[北面照片 P5280649](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre%2C_room_231%2C_display_case_4_%28P5280649%29.jpg)，2017 年 5 月 28 日，CC BY-SA 3.0 FR。以原图 2200 × 1467 为基准，分为八个放大区。右下层原图 (1240, 976) 的浅色瓶与 [SB 11949](https://collections.louvre.fr/ark:/53355/cl010128459) 的细长瓶身、缺口及高径比例相符。SB 87 残像只保留柜级关联。五颗 SB 17751 白纹珠在斜架顶端约 (1050, 664)，下方长珠没有分配到单件。右下杯前有两枚镂空印章，左为六辐轮，右为展翅鹰。用 Darafsh 的[局部照 1308](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre%2C_room_231%2C_display_case_4_%281308%29.jpg)，2016 年，CC BY-SA 3.0，核对双牛滚印、头像、手镯、砝码、蹲猴和五颗白纹珠的展签。两次拍摄的陈列次序有变化。柜内按图像投影，建议位置复核范围 ±0.15 米。没有据此推定背面陈列。

**图像分辨率**　3 号柜 60 件模型对应的独立主图长边均为 1500 像素。4 号柜的 27 个点位中有 25 幅主图长边为 1500 像素。[SB 14473](https://collections.louvre.fr/ark:/53355/cl010187029) 与 [SB 17774](https://collections.louvre.fr/ark:/53355/cl010188675) 的馆方原图分别为 447 × 557 与 558 × 480。两者可另看 4928 × 3264 的 1308 展架照，手镯还有侧面与俯视图。

## 231 厅 · 苏萨藏宝罐 2 号柜

**现场依据**　同一玻璃柜的[北面 1303](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_2_(1303).jpg)、[工具近照 1304](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_2_(1304).jpg)、[南面 1305](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_2_(1305).jpg)由 Darafsh 摄于 2016 年 7 月 1 日，[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)。两面展照等比缩至 1760 × 1166，工具近照缩至 1450 × 960。另对照 Rama 于 2017 年 5 月 28 日拍摄的 [P5280650](https://commons.wikimedia.org/wiki/File:Display_2_room_231-P5280650.jpg)，CC BY-SA 3.0 FR。柄、刃朝向及小件前后关系优先参照同一天的三张照片。没有近期现场测量可验证当前展陈。

**柜体和比例**　沿用本厅分层图和两侧门洞推算的平面位置，按玻璃柜边框、背板接缝和层板前缘对齐两面。柜宽约 2.04 米，深约 0.64 米，柜体高约 1.98 米，底部离地约 0.16 米。北面铜锭、铜锛、饰件、罐身和石杯的支承高度分别约为 0.607、0.745、0.887、1.026 和 1.362 米。南面下板、右板和印章搁板约高 0.594、0.791 和 1.008 米。柜位建议按 ±1.8 米复查，单件横向、高度和进深分别按 ±0.12、±0.10 和 ±0.14 米复查。这些是估算的复核范围。

**器物尺度**　[SB 2723](https://collections.louvre.fr/en/ark:/53355/cl010120874) 登记高 51、直径 26 厘米，[SB 2723 BIS](https://collections.louvre.fr/en/ark:/53355/cl010176827) 登记高 15、直径 25.5 厘米。照片中罐腹明显宽于碗口。以碗口和台座交叉推算，罐身高约 40.5、腹径约 31.8 厘米，陶碗覆住罐颈约 4.6 厘米，总高约 50.9 厘米。馆方直径的测量部位和高度是否含盖有待确认。南面直径 14 厘米的 SB 2723 32 浅碗套在直径 16 厘米的 SB 2723 31 托盘上。滤器孔数、细小珠饰、未拍到的背面、支架形状和部分小件次序按照片近似。

**逐件核对**　[核对表](reports/Louvre-SusaHoard.csv)由 `node scripts/hoardRegister.mjs` 生成。照片坐标对应各行的展示副本。北面 46 件、南面 22 件，共 68 件，其中 5 件沿用原匹配。每枚滚印和印纹共用一条记录，十三枚石筹按一组记录。蛙形坠与金珠共用一条项链弧线。交狮纹滚印、蛙形坠、金珠另有 Gérard Blot 拍摄的馆方局部照，保留长边 1500 像素的原组照供切换。两件小碟 [SB 2723 36](https://collections.louvre.fr/en/ark:/53355/cl010176786) 与 [SB 2723 39](https://collections.louvre.fr/en/ark:/53355/cl010176789) 无法从一组器皿中可靠区分，只关联到柜。本厅共 266 条记录，8 件柜外石雕、112 件立体柜内选件、19 处可选图像和 127 条仅到柜的记录。

## 231 厅 · 苏萨神庙的供物 1 号柜

**现场依据**　北面采用 Rama 于 2017 年 5 月 28 日拍摄的 [P5280658](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_1_(P5280658).jpg)，CC BY-SA 3.0 FR。南面采用 Darafsh 于 2016 年 7 月 1 日拍摄的 [1271](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_1_(1271).jpg)，[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)，原图 4928 × 3264，展示副本缩至 1430 × 947。另比对[同柜局部](https://commons.wikimedia.org/wiki/Category:Room_231,_display_case_1) 1253、1278、1288、1295、1297、1298、1301 和 1302。柜体沿用本厅分层图和东西门洞推定的位置，见 2.7 版。两面的历史陈列时间不同，未确认今天仍按此布局展出。

**比例**　将北面照片等比缩至 950 像素宽拟合柜角、层板前缘、背板竖边及相机位置。以[祈祷者 SB 83](https://collections.louvre.fr/en/ark:/53355/cl010174507)高 50 厘米、[门枢座 SB 104](https://collections.louvre.fr/en/ark:/53355/cl010192663)长 56 厘米核对。柜宽约 1.958 米、深约 0.58 米、柜体高约 1.955 米，下沿距地约 0.16 米。底板及上层高约 0.273、1.365 米。北面阶梯形玻璃板高 0.699、0.766、1.044 米，左侧高台约 1.024 米。南面参考背板分隔和上层高度，推定其余层板高约 0.691、1.028、1.162 米。厅内柜位按 ±1.8 米复核。单件柜内横向、高度及进深分别按 ±0.12、±0.10、±0.14 米复核。这些是复查时的建议范围，缺少现场测量。

**档案和变化**　47 条档案中北面对应 27 条，南面 17 条。其中 13 件旧照片点位改为模型，新增 31 件。SB 77 按 2017 年上层摆法。SB 78 在北面受 SB 398 遮挡，改用南面的标记。照片 [1298](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_1_(1298).jpg)中上方左、右分别是 SB 40 和 SB 35，下方圆孔浮雕 [SB 41](https://collections.louvre.fr/en/ark:/53355/cl010174470) 的档案对应 3 号柜，未在 1 号柜重复放置。SB 75、SB 2724、SB 5691 暂只确认到柜。2.125 版全厅 266 条档案包括 8 件独立石雕和 258 件柜内藏品，柜内藏品中 68 件确认到单件。

**造型和图像**　[逐件核对表](reports/Louvre-SusaTemple.csv)由 `node scripts/templeRegister.mjs` 生成。器物采用旋转截面或馆图轮廓和厚度推算，五件镂空饰件保留通孔。青金石卷饰 SB 15711 的九枚构件共用一条档案。两枚滚印各与自己的印纹共用一条档案。未拍到的背面、支架和部分较小器物的形状、朝向及前后顺序有简化，模型缺少三维扫描数据。

## 232 厅 · 乌鲁克与原始埃兰时期的生活 3 号柜

**位置和比例**　Rama 于 2020 年 7 月 16 日拍摄的[正面 P7160403](https://commons.wikimedia.org/wiki/File:Room_232_of_the_Louvre_display_case_3-P7160403.JPG)及[斜面 P7160415](https://commons.wikimedia.org/wiki/File:Room_232_of_the_Louvre_display_case_3-P7160415.JPG)，CC BY-SA 3.0 FR。两幅原图均为 4608 × 3072。参照 [SB 20904 大盆](https://collections.louvre.fr/en/ark:/53355/cl010191275)直径 78 厘米、[SB 19314 高瓶](https://collections.louvre.fr/en/ark:/53355/cl010189973)高 80 厘米、[SB 504 角形杯](https://collections.louvre.fr/en/ark:/53355/cl010122970)高 31.2 厘米，联合拟合两台相机位姿、照片中的展柜角点、背板竖缝和层板前缘。估宽 2.78 米、深 1.04 米，底座及层板高度分别为 0.584、1.004、1.358 米。右侧背板宽约 1.72 米，距正面约 0.66 米。展柜在厅内的位置预留约 ±1 米，单件横向及高度约 ±0.2 米，进深约 ±0.25 米。照片视角接近，前后位置参考重叠处和支架推断，误差是复核范围。

**辨识**　[展柜资料](https://commons.wikimedia.org/wiki/Category:Room_232_of_the_Louvre,_display_case_3)内的局部照用于辨认展签和器形。对照[饰针和犬饰的展签](https://commons.wikimedia.org/wiki/File:Le_petit_chien_%C3%A0_b%C3%A9li%C3%A8re_perdu_dans_sa_vitrine.jpg)核辨 12 枚针、两只犬饰和一组十字垂饰。不同年份的部分顺序、朝向不同，按 2020 年照片放置。左侧犬饰 [SB 5692](https://collections.louvre.fr/en/ark:/53355/cl010122992) 在 2025 年 12 月 10 日修订记录中改为未展出。上层带红色狼牙纹的双口瓶为 SB 2988，底座上 SB 2987、SB 6600、SB 394 从前向后排列。前排小像与针饰的次序、零散垂饰身份仍有误认可能。未能与馆号对应的物件不另设展位。

**器物与维护**　[逐件核对表](reports/Louvre-SusaDaily.csv)由 `node scripts/dailyRegister.mjs` 生成，列出两幅现场照和相应局部照、档案原始字段、估算及较新位置。大盆、杯和高瓶采用内外旋转截面。其余多为单面照片提取轮廓后按厚度生成曲面，未见的部分以素色补足，支架和姿态简化。SB 2988 档案的宽度与正面外形不符，另行记录推算厚度。SB 3015 的全长为 9.7 厘米、高 5.7 厘米，已同步修订中英文介绍。两件项链平放，珠粒数、坠饰形状和间距为近似，附属饰件未能逐枚对应。七枚十字垂饰 SB 4884 共用一条档案。3 号柜 161 条记录中 65 条有单件模型，含 54 个新增位置和 11 个原有照片点位。本厅 526 条记录有 252 件已定位，另外 274 条只确认到柜。

## 232 厅 · 从筹码到文字 5 号柜

**陈列日期**　[正面 P7160402](https://commons.wikimedia.org/wiki/File:Room_232_of_the_Louvre_display_case_5-P7160402.JPG) 由 Rama 于 2020 年 7 月 16 日拍摄，CC BY-SA 3.0 FR。原图 4608 × 3072 像素，馆内版本 2200 × 1467 像素。用 [Darafsh 拍摄的正面照 1025](https://commons.wikimedia.org/wiki/File:Room_232_of_the_Louvre,_display_case_5_(1025).jpg)（2016 年 7 月 1 日，CC BY-SA 3.0）检查分层、支架与横向间距。另查[同柜分区照片](https://commons.wikimedia.org/wiki/Category:Room_232_of_the_Louvre,_display_case_5)中苏萨三期、二期、一期分区照，1027、1036、1037、1038、1042、1045、1069、1070、1071、1077、1089、1090 局部照。不同年份有换位，采用 2020 年的顺序。编号相近的照片索引只供复核，不能据其连续编号单独认定展位。馆方 2026 年 8 月 11 日修订的 [SB 2801](https://collections.louvre.fr/en/ark:/53355/cl010176885) 已记在巴约讷博纳－埃勒博物馆展出，本项目按历史照片陈列。

**比例与位置**　参照 232 厅平面和南面窗间距，柜宽约 2.85 米，深约 0.57 米，柜体平面位置预留 ±1 米。以通长玻璃边、隔板竖缝与底座前沿校正透视，取底座和玻璃面约 0.631、0.943、1.219、1.497 米。横向从正面中点向右，深度从玻璃向内。用宽 26.8 厘米的 SB 2801、高 11.1 厘米的 SB 6353、直径 12.8 厘米的罐塞 SB 1965 BIS 检查比例。单件横向与高度复查范围各约 ±0.2 米，深度约 ±0.25 米。相似的球体、同类泥板、两枚白色滚印及底座上小件的次序仍有不确定性。

**器物**　[逐件核对表](reports/Louvre-SusaAccounts.csv)由 `node scripts/accountsRegister.mjs` 导出。对比实物与馆藏图，采用馆图可见面作正面，展示面可能与旧照不同。圆角、断边、凹凸、背面、金属支架和灯光均为近似。SB 1973 BIS、SB 1975 BIS 馆方长高与正视图比例不符，保留原字段并按照片估算外轮廓。SB 3048 的 67 毫米换算为 6.7 厘米。五块印纹板按对应印面圆周展开，印纹和滚印共用一个 ARK。SB 2125 的小碎片、三组封泥球前的筹码依各自整体档案查看，形状和朝向按馆图及文字记录概括。65 件立体选件中 59 个位置为新增，6 件从旧照片标记改为立体选件。2.123 版本厅 526 条档案中 198 件有位置，其余 328 件只确定到柜。

**更正**　局部照 1089 和 1027 中的三孔浅色泥板有突出的左下角，对应 SB 6369，位于左端。原定位的两个凹点属于右侧局部照 1037 中第 10 号 SB 4851，紧邻 SB 2148。按 1036 中持物俯身和攀梯的姿态分别定位 SB 2141 与 SB 2027。SB 2141 馆图同时拍到两件，仅采用左半的俯身者。下层按照 1089、1069、1070 和 1071 的局部展签及断口确定第 23 至 29 号泥板，AS 7008 的高 55、宽 72 均为毫米。

## 232 厅 · 苏西亚纳平原 1 号柜

[正面 P7160409](https://commons.wikimedia.org/wiki/File:Room_232_of_the_Louvre_display_case_1-P7160409.JPG) 由 Rama 于 2020 年 7 月 16 日拍摄，CC BY-SA 3.0 FR。参照[馆方 MO171719](https://collections.louvre.fr/media/room_image/MO171719.jpg)和 [Tangopaso 拍摄的东侧实景](https://commons.wikimedia.org/wiki/File:Salle_232_des_Antiquit%C3%A9s_Orientales_du_Louvre.jpg)核对南墙两柜之间的亮窗。前版的窗框构件穿入 1 号柜，挡住两枚燧石刃片。保持柜位及南窗中轴近似不变，将窗框外沿收在两柜之间约 1.77 米的空隙内。窗格间距和窗台高度为估计。

**层位与比例**　展柜宽约 2.85 米、深约 0.57 米，柜体平面位置预留 ±1 米。先把柜面照片四角投影到前玻璃，再按底座、两片短搁板、通长搁板和上层短搁板的边沿确定高度，依次约为 0.631、1.065、1.36、1.651 米。三枚燧石刃片竖向固定于背板。用[深陶钵 SB 3214](https://collections.louvre.fr/en/ark:/53355/cl010177186)直径 37 厘米、[陶碗 SB 2902](https://collections.louvre.fr/en/ark:/53355/cl010176980)直径 21 厘米、[平行带纹碗 SB 19349](https://collections.louvre.fr/en/ark:/53355/cl010190007)高 7.6 厘米及[量杯 SB 6440](https://collections.louvre.fr/en/ark:/53355/cl010180222)高 14.4 厘米核对照片比例。未列尺寸按照片和同层参照物推算。器厚、托架、纺轮背面、透明玻璃反射和灯光强度均为近似。对宽浅流口盘，柜照与单件照的流口分居两侧，模型将流口置于观看者右侧。

**位置记录**　[核对表](reports/Louvre-SusianaPlain.csv)由 `node scripts/plainRegister.mjs` 生成，列明馆方实测字段、图像依据、模型外接尺寸、支承面、局部坐标和待复查项。原图 2200 × 1467 像素。以正面中心向右、从玻璃向内为正。横向及高度的复查范围约 ±0.2 米，纵深约 ±0.25 米。器形和纹样清楚的物件优先。小型器物尤其是三枚刃片的顺序、上层饰物和两枚侧放的纺轮按比例、外形和毗邻关系暂定。其余五枚浅色纺轮 SB 12578、SB 12584、SB 12590、SB 19328、SB 19330 无法在照片中逐个区分，仍只记柜号。共 39 件立体件，其中 27 个新位置、12 个沿用照片标记，全部对应同柜档案。2.122 版全厅 526 条记录有 139 个单件位置，387 条保留柜级入口。

## 232 厅 · 锡亚勒克遗址 4 号柜

[正面照 P7160410](https://commons.wikimedia.org/wiki/File:Room_232_of_the_Louvre_display_case_4-P7160410.JPG) 为 Rama 于 2020 年 7 月 16 日拍摄，CC BY-SA 3.0 FR。对照馆方 [232 厅](https://collections.louvre.fr/media/room_image/MO171719.jpg) 的 MO171719 房间照，右端透过玻璃可见大罐。沿用 2.8 版平面定位的柜宽约 2.78 米、进深约 1.04 米，位置预留 ±1 米。背板止于右端陶罐以左。玻璃搁板高度估计为 0.645、1.017、1.433 米，底座上表面高约 0.273 米。下层搁板较短，给巴内什式陶罐留出空间。用 [AO 19447](https://collections.louvre.fr/en/ark:/53355/cl010144214) 的碗高 30 厘米、口径 36.7 厘米和 [AO 17797](https://collections.louvre.fr/en/ark:/53355/cl010142545) 的高 27.8 厘米、口径 29.2 厘米约束层间距。

**单件核对**　[位置表](reports/Louvre-Sialk.csv)按 `node scripts/sialkRegister.mjs` 生成，附原始馆方尺寸、取样位置、特征和较新记录。坐标对应本地 2200 × 1817 像素照片，横向从正面中点向右为正，纵深向内为正，支承高度含托架。柜内横向及高度的复查范围各约 ±0.2 米，纵深约 ±0.25 米。按轮廓、比例和前后关系推定的 AO 30056、AO 30060 和 AO 30061 优先复查。定位到 41 件，新增 27 件。另 87 件保留柜级入口。2.121 版全厅 526 件有 112 个单件位置，414 件仅到柜。

**图像及尺寸**　[AO 19455](https://collections.louvre.fr/en/ark:/53355/cl010144223) 的馆方字段为高 78、宽 27.5 厘米。照片所见最宽处约为器高的 0.91 倍，模型取约 71 厘米。27.5 厘米仅用于参照口沿，馆方未指明测量处。用馆图外形拟合陶器截面，陶片按断边加厚。AO 18172 相对馆图顺时针转约 90°，AO 18170 转约 180°。AO 19530、AO 19460 采用单件馆图映射外壁、P7160410 的可见碗心映射内壁。背板说明条和底边取原照局部。未拍到的背面不延续正面图案。项链按串形近似，单珠数与色序未逐颗确认。未列的外径、厚度、倾角、托架、层板和照明均为估计。以下历史版表格保留原版本的数量。

## 232 厅 · 苏萨一期墓地的中央柜

[南面](https://commons.wikimedia.org/wiki/File:Room_232_of_the_Louvre_display_case_2_%28782%29.jpg)取 Darafsh 2016 年 7 月 1 日的照片，CC BY-SA 3.0。[北面](https://commons.wikimedia.org/wiki/File:Room_232_of_the_Louvre_display_case_2-P7160406.JPG)取 Rama 2020 年 7 月 16 日的照片，CC BY-SA 3.0 FR。用 [P7160405 西端](https://commons.wikimedia.org/wiki/File:Room_232_of_the_Louvre_display_case_2-P7160405.JPG)和 [Tangopaso 2023 年的东端](https://commons.wikimedia.org/wiki/File:Salle_232_des_Antiquit%C3%A9s_Orientales_du_Louvre.jpg)核查前后关系。外框沿用馆方平面 291730、MO171719 和侧照给出的先前估算。原第 2.8 版表格保留旧版数量，以下数据取代其中 2 号柜两面的定位。

**位置与时段**　[逐件核对表](reports/Louvre-Susa-I.csv)记录原图点位、器物尺寸、支承面、角度、来源和复查状态，按 `node scripts/susaRegister.mjs` 生成。南 23 件、北 19 件来自两次陈列，不代表同一年的完整摆放。新增 20 个匹配，保留 22 个旧匹配。南面原点位 [SB 3190](https://collections.louvre.fr/en/ark:/53355/cl010122790) 的四条并行竖向折线与照片中的宽幅 V 形纹不符，照片中该器与 34.5 厘米高的 SB 3181 的高度比也明显大于 14/34.5。已退回柜级，保留原导读。原来右前方的 V 形杯与北面偏紫的 [SB 3198](https://collections.louvre.fr/en/ark:/53355/cl010122777) 分居大杯两侧，不将二者合并。南面左上 [SB 3168](https://collections.louvre.fr/en/ark:/53355/cl010122774) 以双蛇纹和比例判断，仅复原 2016 年位置。较新馆方记录写 V4 MET。其余 51 件保留展柜级检索。2.120 版全厅 85 个单件位置，441 件只知柜号。增加位置不增加档案总数。

**几何与误差**　柜宽 2.8 米、深 1.29 米，底台及两层玻璃支承面高约 0.592、0.939、1.282 米。以 34.5 厘米高的 SB 3181、28.9 厘米高的 SB 3174、直径 22.2 厘米的 SB 3179 校对。横向从各面中心向右为正，纵深从该面玻璃向内为正。柜体平面位置约 ±1 米，柜高约 ±0.25 米，单件横向及高度各约 ±0.2 米，单件纵深约 ±0.25 米。北侧偏斜透视下的 SB 3198 另预留横向 ±0.35 米。此为复查范围。姿态、搁板、托架、背面和未注明的厚度均为照片推算。SB 3157 用非圆形口沿，SB 19354 和 SB 6800 按外轮廓加厚，SB 5883 以分体曲面近似，铜镜 SB 3121 厚 1 毫米。未见纹样的背面保留素色。柜面标签取自原照窄条。导览图上的年份说明照片时间。位置推算记录独立保存。

## 653 至 655 厅 · 五座独立展柜与 20 件三维选件

四张图均为 Tangopaso 于 2019 年 3 月 13 日拍摄并以公有领域发布的实景。以下表格区分档案中的展柜号、图中可辨的层次和推算的几何位置。坐标采用[一层底图](public/maps/1.png)的图面单位，换算系数为每单位 0.65 米。

| 厅与柜 | 原图 | 照片匹配与层次 | 柜中心 (x, z) | 柜宽 × 深，米 |
| --- | --- | --- | --- | --- |
| 653 · 15 | [78590251](https://commons.wikimedia.org/?curid=78590251) | 窄柜下层左边羊头、前方燕子、后排牛头及右侧女子头像，中层右侧石榴 | 870.12, 359.48 | 0.89 × 0.65 |
| 653 · 16 | [78589776](https://commons.wikimedia.org/?curid=78589776) | 下层左侧高足冷酒器、中间垫高的调酒缸与上层斜放浅杯 | 865.78, 358.78 | 1.51 × 0.77 |
| 654 · 14 | [78590081](https://commons.wikimedia.org/?curid=78590081) | 前柜背板的四件陶板分三行，上层捧杯形瓶与右前的双耳杯 | 851.59, 361.53 | 1.56 × 0.74 |
| 654 · 15 | [78590081](https://commons.wikimedia.org/?curid=78590081) | 后柜下层左 Cp 72，右 CA 3327 | 855.83, 360.86 | 1.44 × 0.73 |
| 655 · 19 | [78589935](https://commons.wikimedia.org/?curid=78589935) | 下层左 Myrina 576、右 Myrina 700，上层左 AM 1007、右后 Cp 21 | 834.74, 361.66 | 1.47 × 0.80 |

[2019 年三维选件对照表](reports/Louvre-Campana-2019.csv)列出 29 件作品的原图标记、模型中心和模型在展厅坐标轴上的外接尺寸。斜放和垫高都会影响模型所在的高度。表中数字用于回查模型，精度不代表实测精度。执行 `node scripts/campanaRegister.mjs --check` 即可检查。

**核对路径**　原片中的像素框、遮挡和比对特征分别见 [653](research/653-sightings.csv)、[654](research/654-sightings.csv)、[655](research/655-sightings.csv)。用 ARK 连接同厅的 `-seen.csv`、`-audit.csv` 和 [2025 年馆藏分片](public/catalog)，分别取得正面照的来源与校验值、展柜号和实测尺寸。五柜在两批影像之间的陈列可能有变化，保留各自的日期。馆方复核记录中有 19 件未展出。蛇绕石榴形瓶 [Cp 3659](https://collections.louvre.fr/ark:/53355/cl010273955) 登记于法国阿尔勒古代博物馆。20 件均不计入卢浮宫当前展位。

**尺度和误差**　655 厅两个下层瓶的可见高度约 98 与 115 像素，分别除以馆藏高度 0.35 和 0.435 米，得到约 280 与 264 像素每米。同图上下层器物的底线相差约 180 像素，扣除垫座并参照两侧立柱，层距约 0.65 米。653 厅 16 号柜以 36.6 厘米高的 MNE 938 和 22.5 厘米口径的 S 1166 交叉核对。Cp 170 的馆方尺寸为高 21、直径 24 厘米，馆图的长宽比例与之不符，模型优先采用馆方数值。654 厅陶板位置按图中相对行列及背板边缘估算。统一台面暂取高 0.894 米。按不同物件的比例差、遮挡和透视，估计柜体长宽偏差约 0.15 至 0.35 米，台面与层高约 0.08 至 0.15 米，柜内相对摆位约 0.03 至 0.12 米。现场照片没有标示镜头在平面图上的位置，绝对中心和柜面朝向仍待测量，平移可能相差一至数米。各数值为建模估计，未作统计测量。

**形体**　[器形](src/rooms/campana/campanaForms.js)采用 432 × 480 等比居中参考框。回转器按口、肩、腹和足的轮廓取样，另作器耳和三叶口。塑形器用分段截面、曲管及椭球体近似。小陶板按轮廓和可见穿孔挤出至实测厚度。S 1166 使用内底视图，倾角约 64°。正面和内底只使用相应馆图，其他方向的形状、支架和缺损边缘为近似。图像未覆盖处不补画纹饰。[柜体和照明](src/rooms/campana/campanaFurniture.js)与[陈列参数](src/rooms/campana/campanaCases.js)分开保存。按 `node --test tests/campana.test.js`、`npm run test:campanaIslands` 核对站位与交互。


## 651 和 652 厅 · 三维陶器和展位依据

两组展柜取自 Tangopaso 2019 年 3 月 13 日的公有领域照片 [78590667](https://commons.wikimedia.org/?curid=78590667) 和 [78663686](https://commons.wikimedia.org/?curid=78663686)。[651 厅识别表](research/651-sightings.csv)和 [652 厅识别表](research/652-sightings.csv)记录整幅原片中的像素范围和鉴别依据。馆图的授权、摄影署名与分辨率见 [651 厅](research/651-seen.csv)和 [652 厅](research/652-seen.csv)。模型沿用本地馆图。逐件高度、直径和宽度分别对照 [651 厅复核表](research/651-audit.csv)和 [652 厅复核表](research/652-audit.csv)。所有陶器均只表示有实景依据的历史陈列，未计入当前可确认展位。

[器形代码](src/rooms/attic652/attic652.js)把单件馆图等比置于 432 × 480 的参考框，按口沿、颈、肩、腹、足描出剖面，绕竖轴旋转，另按器耳的中线加曲管、断耳或涡卷盘。局部半径和器耳形状会受拍摄角度影响，轮廓估读约 2 至 5 参考像素，细小破口与器壁厚度无法据此测定。正向映射保留馆图可辨的图案，MR 2 采用馆方黑白照。器背不复制正面场景。全高和已知总宽由程序校准。作品资料页保留馆方完整照片。

651 厅 26 号中央柜仅两件。MR 2 高 96 厘米、宽 58.8 厘米，MR 3 高 107.5 厘米。现场照片左近右远，涡卷耳上端接近齐平。按两者的高度差估算垫座相差约 11 厘米。柜宽约 1.68 米、深约 0.83 米，受透视影响预计各有约 0.2 米误差。东侧摆位和朝向取自前景玻璃罩、后排柜和墙角的相对关系，绝对中心在图面 (903.4, 358.84)，单视角不能确定现场坐标，可能相差 1 至 2 米。为保证通行已与侧墙阅读区留出间隔。

652 厅 6、7 号壁柜共 11 条历史记录，模型只纳入 7 件具备现场匹配的器物。以 78663686 原图左上 (0, 585) 起截取 2350 × 953 区域，等比缩至宽 1500 像素，七件器身中心横坐标约为 155、185、509、536、679、851 和 974。以可见像高除以馆藏实高得到局部比例，对横坐标拟合约为 449 − 0.161x 像素每米。结合照片 EXIF 焦距 6.1 毫米与焦平面分辨率，校正约 38 度的斜视。按下层前三件器物足底与柜底的关系标定上层。两层间高约 0.64 至 0.66 米，CA 453 托板比柜底高约 0.42 米，Cp 190 的垫座约 0.20 米。水平相对间距约有 0.1 至 0.25 米误差，前后错位约有 0.15 米误差。窗倒影支持与窗相对的柜面，暂将柜段放在北墙中段，沿墙绝对偏移可能达数米。两边的实景和图录是导览设施。

[641 厅](https://collections.louvre.fr/media/room_image/_MG_6553.jpg)、[645 厅](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/AE240817.jpg)和 [649 厅](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/AE240777.jpg)的相邻墙面与门扇参照各厅照片。可在一层图中核对边界。各厅影像记录的是不同日期，平面相邻不代表门已开放。程序保留三处实体边界，切换点为虚拟导览功能，背面门板和标牌保留估算。可用 `node --test tests/campana.test.js` 和 `npm run test:attic652` 检查站位、模型尺寸、点击与图录。


## 651 至 659 厅 · 坎帕纳长廊三维导览

[馆方一层矢量平面图](https://collections.louvre.fr/assets/svg/niveau1.svg)使用 291836 至 291844 九个图区。各厅北段宽度按占用栅格依次为 9.49、11.05、8.71、8.19、14.56、8.19、8.06、11.83 和 12.61 米。653 厅和 654 厅在数据里的次序倒置，连接关系按坐标确定。南侧连续通道在纵坐标 363.4 至 368.8 之间，约宽 3.51 米。651、655、659 厅北侧通过标明的虚拟切换点连接相邻展厅。换算沿用每图面单位 0.65 米，栅格间距约 0.13 米。矢量边界和栅格分界在门边有约 0.07 至 0.20 米出入。全馆换算比例的不确定性另计。

六张公有领域照片见各厅的 photos 与 sightings 记录。按 651 厅玻璃罩中的大型双耳器、652 厅连续展柜和 653 厅两侧视角估计木作顶部约 3.4 米。按 655 厅照片中的顶角与门洞估计檐口高度约 4.6 米。模型顶面高 5.1 米，垂直方向可能有 0.5 至 1 米偏差。玻璃、向上照明、拼木地面、窗影和金色波纹饰边据照片复原，窗格、光斑、檐口与风口的数量及间距只表现场景尺度。656 至 659 厅暂借用相邻厅的材料。展墙上的图版和目录用于虚拟翻阅，展位标签保留档案中的分柜，不能由图版位置推断实物的空间坐标。651 至 655 厅八柜共 29 件历史三维选件另见本节之前的复原说明。

[馆图与复核表](research/campana-plates.csv)列出新增的 25 项资料。659 厅 [INV 2232 A](https://collections.louvre.fr/ark:/53355/cl010060469) 中央格按 6 米 × 3.7 米还原。[十二功绩](https://collections.louvre.fr/ark:/53355/cl010246876)的局部照片单独作为图版。655 厅 [INV 5308](https://collections.louvre.fr/ark:/53355/cl010060299) 的中央画幅宽 5.86 米，以画幅在整体照片内的占比估计图中装饰总宽约 9.05 米，并参照实景为两侧拱面设置约 0.41 米高差。其余顶部画格按厅宽和原图长宽比估计，保留馆图原色与完整边框。各厅中心、朝向、装饰外框角度及比例尚需正射影像校准，部分清单仅列局部画幅尺寸。除 659 中央格外，宽高可有数十厘米至数米偏差。

资料核验用 `python -B research/campanaGallery.py` 和 `node --test tests/campana.test.js`。实景和馆图按原始图像和署名核对，来源另见各厅 seen、photos 文件。对照 2025 年 6 月及复核版本，651 至 659 厅的 2,796 条记录已逐一核对，2,784 条标记未展出，12 条指向外馆。三维主馆不提供前往其旧位置的作品导航。档案的历史分组保留原始年月。参观者界面不显示推算误差与维护记录。


[656 厅复核表](research/656-audit.csv)记录 442 件的旧位置、馆方修订日期和后续位置。[656 厅图像对照](research/656-images.csv)逐条比对旧版 915 项图像与后续 966 项，908 项沿用相同链接。441 件标注未展出，[NIII 1617](https://collections.louvre.fr/ark:/53355/cl010283731)在拉特亨利·普拉德考古博物馆。CA 4722 的新记录沿用相同 ARK、题名和部门，未给出旧编号、尺寸和图像。CA 3363 与 CA 3401、Cp 3616 bis 与 Cp 3620 分别沿用相同的 ARK 与次编号。图录保留旧号查询。执行 `python -B research/ramesside.py --room 656` 可用本地快照重核两张表。

[657 厅复核表](research/657-audit.csv)保留 452 条编号与历史位置。复核时 452 条均标为未展出。比对[馆图链接](research/657-images.csv)后，2025 年的 1,274 项与复核的 1,347 项中有 1,238 项相同。五件主编号顺序调整的作品保留相同的题名、尺寸和整组馆藏号，且均有沿用的照片。执行 `python -B research/ramesside.py --room 657` 可复核。

[658 厅复核表](research/658-audit.csv)与[馆图表](research/658-images.csv)包括 563 条记录，均标记未展出。旧版 1,885 项和复核版 1,964 项图片链接中有 1,858 项相同。Cp 12298 改作 Cp 12293.1，复核时沿用旧主号作次编号，题名、尺寸和 3 张照片相同。另两件主号次序调整。详见 [cl010252445](https://collections.louvre.fr/ark:/53355/cl010252445)。

[659 厅复核表](research/659-audit.csv)及[馆图表](research/659-images.csv)包括 326 条记录，325 条标记未展出，[Cp 108](https://collections.louvre.fr/ark:/53355/cl010267972)的位置为那不勒斯国家考古博物馆。Cp FR 47 和 Cp FR 49 在同一组编号中互换次序。旧版 1,155 项与复核版 1,253 项图片链接中有 1,145 项相同。

在工作目录用 `python -B research/ramesside.py --room 658` 或 `--room 659` 核验。用 `python -B research/campanaViews.py` 比对新增图像。按 ARK 和底片编号排除同一图像的其他分辨率后，九厅新增 562 个按需加载的链接。保留新档案的摄影署名，旧图与旧图号不改。图片清单可本地查询，原图能否下载取决于馆方服务。

## 651 至 655 厅 · 坎帕纳长廊历史陈列

[Tangopaso 于 2019 年 3 月 13 日拍摄的中央展柜](https://commons.wikimedia.org/?curid=78590667)与[同日的壁柜](https://commons.wikimedia.org/?curid=78663686)均为公有领域照片。文件名与旧厅号不能直接作为现行位置依据。用陶器形状、侧面、题材和成组柜号交叉定位，见[图册复核记录](research/README.md#坎帕纳长廊的历史展位)。

- [651 厅图册](Louvre-651-study.html)收录 23、25 和 26 号柜。馆藏日期位置对照见[222 条档案](research/651-audit.csv)、[图像新旧序号](research/651-images.csv)、[首图](research/651-seen.csv)、[导读](research/651-readings.csv)与[现场识别](research/651-sightings.csv)。
- [652 厅图册](Louvre-652-study.html)收录 6 和 7 号柜。见[216 条档案](research/652-audit.csv)、[图像新旧序号](research/652-images.csv)、[首图](research/652-seen.csv)、[导读](research/652-readings.csv)与[现场识别](research/652-sightings.csv)。
- [653 厅图册](Louvre-653-study.html)收录 15 至 18 号柜。对照 Tangopaso 于 2019 年 3 月 13 日拍摄的[公有领域照片](https://commons.wikimedia.org/?curid=78590251)、[同日的饮酒器展柜](https://commons.wikimedia.org/?curid=78589776)、[178 条馆藏记录](research/653-audit.csv)、[图像序号及权利说明](research/653-images.csv)、[首图](research/653-seen.csv)、[双语导读](research/653-readings.csv)及[取点依据](research/653-sightings.csv)。
- [654 厅图册](Louvre-654-study.html)收录 13 至 15 号柜。对照 Tangopaso 于 2019 年 3 月 13 日拍摄的[公有领域照片](https://commons.wikimedia.org/?curid=78590081)、[169 条馆藏记录](research/654-audit.csv)、[图像序号及权利说明](research/654-images.csv)、[首图](research/654-seen.csv)、[双语导读](research/654-readings.csv)及[取点依据](research/654-sightings.csv)。
- [655 厅图册](Louvre-655-study.html)收录 19 和 20 号柜。对照 Tangopaso 于 2019 年 3 月 13 日拍摄的[公有领域照片](https://commons.wikimedia.org/?curid=78589935)、[228 条馆藏记录](research/655-audit.csv)、[图像序号及权利说明](research/655-images.csv)、[首图](research/655-seen.csv)、[双语导读](research/655-readings.csv)及[取点依据](research/655-sightings.csv)。
- [五厅索引](Louvre-Campana.html)的封面各取自相应图册内的一张原始馆图，署名和原图链接置于页末。前三册[另 41 个角度](research/campana-views.csv)按复核时的馆方图序排列。每张均保留版权署名、原始尺寸、网址与 SHA-256。图册不计入主导览中的离线图片或三维展位统计。

## 634 厅 · 早王朝时期

[一层平面图](https://collections.louvre.fr/assets/svg/niveau1.svg)的 291821 对应 1_102 区。[馆方展厅页](https://collections.louvre.fr/en/recherche?location%5B0%5D=291821)和[照片 CD201291](https://collections.louvre.fr/media/room_image/CD201291.jpg)列入[参考记录](research/634-photos.csv)。© 2020 Musée du Louvre, Dist. GrandPalaisRmn / Christian Décamps。

[691 条档案](research/634-audit.csv)中，681 条的位置与 2025 年 6 月记录相同，6 条从研究陈列区 ge 1 转到 ge 2，4 条复核时未展出。[图版表](research/634-images.csv)包含旧档的 1,257 个网址和复核时的 1,313 个网址，其中 1,233 个相同。[实景对照页](Louvre-634-study.html)收录 42 件作品共 [104 张本地图版](research/634-seen.csv)，照片保留原图与署名，供内部学习。另见[选件与测量](research/README.md#634-厅的选件与陈列尺度)。


三维导览采用[原始 42 篇](research/634-readings.csv)和[研究陈列区 649 篇](research/634-study-readings.csv)中英文导读。[离线图版](research/634-covers.csv)逐张列出原图、署名、尺寸和 SHA-256。CD201291 用于比对石碑位置和木地板色泽，2 号柜中的轮廓取自该照片。见[陈列和交互记录](research/README.md#634-厅的场景与交互)。

## 635 厅 · 古王国时期

[一层平面图](https://collections.louvre.fr/assets/svg/niveau1.svg)中的 291822 对应 1_101 区。[馆方展厅页](https://collections.louvre.fr/en/recherche?location%5B0%5D=291822)和[照片 CD100846](https://collections.louvre.fr/media/room_image/CD100846.jpg)列入[参考记录](research/635-photos.csv)。© 2020 Musée du Louvre, Dist. GrandPalaisRmn / Christian Décamps。

[250 条记录对照](research/635-audit.csv)以 ARK 为依据，另有[新旧图版与署名](research/635-images.csv)。[独立对照页](Louvre-635-study.html)选用[63 件作品](research/635-selections.csv)和[106 张照片](research/635-seen.csv)。选件的位置和尺度复核见[635 厅研究记录](research/README.md#635-厅的照片位置与尺度)。这些照片只供内部学习。

[三维导览和图录](reports/Louvre-635.csv)采用[63 件作品导读](research/635-readings.csv)与[研究陈列区 187 条导读](research/635-study-readings.csv)。[287 张离线图版的署名、链接和校验值](research/635-covers.csv)逐张列出。书记员保留[原有 CC0 照片](https://commons.wikimedia.org/wiki/File:Le_Scribe_accroupi_-_Mus%C3%A9e_du_Louvre_Antiquit%C3%A9s_%C3%A9gyptiennes_E_3023.jpg)，它不计入 287 张卢浮宫照片。补充的展柜尺寸与照片测量依据见[三维陈列记录](research/README.md#635-厅的三维陈列)。

## 636 厅 · 中王国时期

[一层平面图](https://collections.louvre.fr/assets/svg/niveau1.svg)中的 291823 对应 1_103 区。[展厅页](https://collections.louvre.fr/en/recherche?location%5B0%5D=291823)与[原照 CD201308](https://collections.louvre.fr/media/room_image/CD201308.jpg)见[照片登记](research/636-photos.csv)。© 2020 Musée du Louvre, Dist. GrandPalaisRmn / Christian Décamps。

[独立图册](Louvre-636-study.html)采用[选件资料](research/636-selections.csv)、[中英文导读](research/636-readings.csv)和[126 条图版与署名](research/636-seen.csv)，仅供内部学习。详细来源另见 [288 条位置对照](research/636-audit.csv)、[新旧图版对照](research/636-images.csv)及[实景辨认与尺度复算](research/README.md#636-厅的照片位置与尺度)。

[三维导览和图录](reports/Louvre-636.csv)另收录[268 条中英导读](research/636-additional-readings.csv)。[441 张离线馆图的来源](research/636-covers.csv)列出馆藏号、图序、署名、链接、像素和校验值。[三维复原记录](research/README.md#636-厅的三维陈列)说明位置、材料及误差。可用 [checkMiddle.py](research/checkMiddle.py) 复核图文和馆藏号。

## 637 厅 · 新王国的开端

[馆方平面图](https://collections.louvre.fr/assets/svg/niveau1.svg)的 291824 对应 1_104 区。[展厅页](https://collections.louvre.fr/en/recherche?location%5B0%5D=291824)与[厅照 CD201316](https://collections.louvre.fr/media/room_image/CD201316.jpg)见[照片登记](research/637-photos.csv)。© 2020 Musée du Louvre, Dist. GrandPalaisRmn / Christian Décamps。可查阅[330 条档案的位置对照](research/637-audit.csv)与[图像、署名及图序对照](research/637-images.csv)。

[离线实景图册](Louvre-637-study.html)使用[23 条馆藏资料](research/637-selections.csv)、[中英导读](research/637-readings.csv)、[125 张馆图与署名](research/637-seen.csv)和[19 处实景细节](research/637-sightings.csv)。相对位置估算与复核命令见[照片测量记录](research/README.md#637-厅的照片位置与尺度)。

[三维导览与图录](reports/Louvre-637.csv)另含[307 条补充导读](research/637-additional-readings.csv)。[533 张馆图登记](research/637-covers.csv)逐张列出来源、图序、尺寸、图像署名和 SHA-256。19 件展品采用馆方藏品照和 CD201316 的相对位置。单张厅照无法确定所有柜内位置和观察方向。

## 638 厅 · 阿肯那顿和娜芙蒂蒂时代

[一层平面图](https://collections.louvre.fr/assets/svg/niveau1.svg)的 291825 对应 1_105 区。[馆方展厅](https://collections.louvre.fr/en/recherche?location%5B0%5D=291825)提供[展厅照片 AD100321](https://collections.louvre.fr/media/room_image/AD100321.jpg)，© 2010 Musée du Louvre, Dist. GrandPalaisRmn / Angèle Dequier。拍摄日期、尺寸和深度估计见[测量记录](research/README.md#638-厅的照片位置与尺度)。

[独立图册](Louvre-638-study.html)采用[22 条馆藏资料](research/638-selections.csv)、[双语解说](research/638-readings.csv)、[74 张馆图和署名](research/638-seen.csv)及[7 处实景细节](research/638-sightings.csv)。全厅的[位置登记](research/638-audit.csv)和[图像对照](research/638-images.csv)保留 2025 年 6 月快照中的 153 条图像记录。较新的馆方条目载有其中 144 张。E 14322 和 E 14323 在同一 ARK 下以合并号显示。

[638 厅导览图录](reports/Louvre-638.csv)的 22 条中英解说覆盖 2025 年 6 月快照中的全厅记录。[144 张离线馆图](research/638-covers.csv)逐幅列出原始网址、图序、署名、图幅和 SHA-256。七项三维陈列对应 AD100321 的七处照片标记，其他十五件仅关联展柜。见[三维建模与误差记录](research/README.md#638-厅的三维陈列)。

## 639 厅 · 图坦卡蒙及其继承者

- [639 厅](https://collections.louvre.fr/en/recherche?location%5B0%5D=296347)的[馆方照片](https://collections.louvre.fr/media/room_image/_MG_9949.jpg)由 Antoine Mongodin 拍摄，© 2020 Musée du Louvre, Dist. GrandPalaisRmn。参见[照片登记](research/639-photos.csv)、[61 条档案](research/639-audit.csv)和[235 条图像对照](research/639-images.csv)。[离线实景图册](Louvre-639-study.html)收录[61 件作品](research/639-selections.csv)、[双语介绍](research/639-readings.csv)、[102 张馆图及署名](research/639-seen.csv)和[5 处实景点位](research/639-sightings.csv)。

[主导览图录](reports/Louvre-639.csv)中 61 件作品均配有离线图像。[102 幅本地图片](research/639-covers.csv)逐张记录馆方网址、署名、图序、像素及 SHA-256。照片可辨认的五件作品在场景中各有独立位置。另有 56 件仅确认所在展柜。对照[馆方一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)的 296347 区及现场照片，复核过程见[639 厅的三维陈列](research/README.md#639-厅的三维陈列)。

## 640 厅 · 阿蒙与图坦卡蒙

- [640 厅](https://collections.louvre.fr/en/recherche?location%5B0%5D=296348)的[馆方照片](https://collections.louvre.fr/media/room_image/CD201327.jpg)由 Christian Décamps 拍摄，© 2020 Musée du Louvre, Dist. GrandPalaisRmn。参见[照片登记](research/640-photos.csv)、[108 条档案](research/640-audit.csv)和[435 条图像对照](research/640-images.csv)。复核日期和新旧位置均保留在研究文件中。

[实景图册](Louvre-640-study.html)选自上述档案中较新位置仍为 640 厅、且位于主展区的[21 条记录](research/640-selections.csv)。[中文和英文导读](research/640-readings.csv)依据作品材质、铭文、图像和题材编写。[21 张馆图](research/640-seen.csv)列有署名、原始网址、图幅和 SHA-256。[10 处实景标记](research/640-sightings.csv)使用原照片的像素坐标。照片之外的作品可按柜号、天顶画或馆藏号查阅。见[展柜及相机标尺](research/README.md#640-厅实景图册与成像尺度)。

[三维导览图录](reports/Louvre-640.csv)补入[另 87 条中英导读](research/640-additional-readings.csv)，覆盖该厅 108 条历史记录。[171 幅离线图版](research/640-covers.csv)包括十件已定位作品的 73 个视角。档案 cl010008345 与 cl010008997 的首图取自复核时的馆方记录。柜内定位、材质取样和尺度误差见[模型校核](research/README.md#640-厅三维模型校核)。

## 633 厅 · 涅伽达文化

[一层平面图](https://collections.louvre.fr/assets/svg/niveau1.svg)的 291820 对应 1_100 区。[馆方厅照 CD201287](https://collections.louvre.fr/media/room_image/CD201287.jpg)为 © 2020 Musée du Louvre, Dist. GrandPalaisRmn / Christian Décamps。[馆方位置检索](https://collections.louvre.fr/en/recherche?location%5B0%5D=291820)与[逐条复核](research/633-audit.csv)分开保存。75 条档案的厅号与展柜字段和 2025 年 6 月快照一致。

[图版表](research/633-images.csv)保留旧记录中的 243 张和复核时的 240 张，其中 237 个网址相同。[独立对照页](Louvre-633-study.html)只收录复核版中的[75 张首图](research/633-seen.csv)，逐图保留署名、原链接与文件摘要，仅供内部学习。主导览另收录[全部 246 张图版](research/633-covers.csv)，包括 240 张复核图和 6 张仅见于历史档案的照片。每张图记录本地文件、来源、序号、署名和 SHA-256。展品表面采用馆方图版的局部纹理，3、6、7 号柜内尚未分辨的器物参考 CD201287 的轮廓和色彩。另见[厅照取点和尺度](research/README.md#633-厅的展柜和照片尺度)。

## 632 厅 · 玛丽·安托瓦内特室

[一层平面图](https://collections.louvre.fr/assets/svg/niveau1.svg)的 291819 对应 1_97 区。[现场照片表](research/632-photos.csv)中的九张照片保留原有图像与署名，含 Tangopaso 的六张公有领域照片、Jean-Pierre Dalbéra 的 [2014 年 7 月拍摄](https://commons.wikimedia.org/?curid=37213315)（[CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)）、KimonBerlin 的 [2014 年 12 月拍摄](https://commons.wikimedia.org/?curid=57506895)和 mickaelschauli 的 [2023 年近照](https://commons.wikimedia.org/?curid=129249579)（均为 [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)）。

[馆方图版索引](research/632-images.csv)列出 163 张图片，已逐一核对 [33 张首图](research/632-seen.csv)。[离线图版表](research/632-covers.csv)列出全部 163 张的实际显示档案、来源档案、图序、署名与 SHA-256。[仪表图片](research/632-dials.csv)保留来源编号。挂钟、气压计的首图与档案题名相反。导览按图中实物使用这两张首图。墙面花卉纹样取自 Jean-Pierre Dalbéra 的 37213315 号照片（CC BY 2.0，裁取局部并校正透视），椅面参考 Tangopaso 的 46805417 号照片。详见[依据和测量](research/README.md#632-厅的照片与地毯测量)。图版限内部学习使用。

## 631 厅 · 路易十六时期的家具和装饰艺术

[一层平面图](https://collections.louvre.fr/assets/svg/niveau1.svg)的 291818 对应 1_96 区。[Eric Sander 的馆方全景](https://collections.louvre.fr/media/room_image/_ES_4861-Panorama-Ret.jpg)拍摄于 2020 年 8 月 26 日。对照页还收录 Jean-Pierre Dalbéra 的 [2014 年照片](https://commons.wikimedia.org/?curid=37213318)（[CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)）和 Tangopaso 的四幅公有领域照片。[现场照片表](research/631-photos.csv)记录拍摄时间、作者、来源和文件摘要。

[馆方图版清单](research/631-images.csv)记录 147 幅图版，其中 39 份首图已逐一核查。[取点表](research/631-sightings.csv)分开记录每次拍摄的可见物件，取点及候选号仅用于陈列研究。单件、成组和年份判别见[核对说明](research/README.md#631-厅路易十六)。[39 张本地图版](research/631-covers.csv)附原始链接、署名、尺寸和校验值，供内部学习。另见[场景取值与测量限制](research/README.md#631-厅的场景与交互)。

## 630 厅 · 土耳其风格小室

[卢浮宫一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)上的 291817 对应图区 1_95。[镜面全景](https://collections.louvre.fr/media/room_image/_ES_5127-Panorama%20ret.jpg) © 2021 Musée du Louvre, Dist. GrandPalaisRmn / Eric Sander。[壁炉正面](https://collections.louvre.fr/ark:/53355/cl010101226) © 2019 Musée du Louvre, Dist. GrandPalaisRmn / Eric Sander。另据 Tangopaso 的 [2019 年 2 月陈列](https://commons.wikimedia.org/?curid=77243468)、[蓝色弧顶](https://commons.wikimedia.org/?curid=47725847)、[边椅](https://commons.wikimedia.org/?curid=47725890)，三图均标为公有领域。mickaelschauli 的[吊灯](https://commons.wikimedia.org/?curid=129249562)与[香炉](https://commons.wikimedia.org/?curid=129249569)采用 [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) 许可，保留照片原貌与署名。

[现场照片清单](research/630-photos.csv)和[馆藏图版](research/630-covers.csv)给出作者、网址、图像像素及 SHA-256。馆藏照片供内部学习。[场景资料](research/README.md#630-厅的场景与交互)另记不同年份的陈设及无法确定编号的组合。

## 629 厅 · 格罗格夫妇收藏

[卢浮宫一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)的 291816 对应 1_94 区。[馆方正面照片](https://collections.louvre.fr/media/room_image/_MG_6236.jpg) © 2019 Musée du Louvre, Dist. GrandPalaisRmn / Antoine Mongodin。侧面细节来自 Tangopaso 于 2018 年拍摄的[左侧](https://commons.wikimedia.org/?curid=67267857)与[右侧](https://commons.wikimedia.org/?curid=67267877)照片，均标为公有领域。[2017 年拍摄的中柜](https://commons.wikimedia.org/?curid=67416333)由 xiquinhosilva 以 [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) 许可发布。参见[现场图清单](research/629-photos.csv)。

[23 份馆藏图版](research/629-covers.csv)逐幅记录图序、来源、摄影署名、分辨率与 SHA-256，供内部学习。桌面、挂毯和座椅的纹样参考实物照片。[建模依据](research/README.md#629-厅的场景与交互)说明通道方向、距离估算和档案分组。

## 628 厅 · 王后小室

[馆方一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)中 291815 对应图区 1_93，厅名 Cabinet de Marie-Antoinette。[展柜正面照片](https://collections.louvre.fr/media/room_image/OO140369.jpg) © 2014 Musée du Louvre, Dist. GrandPalaisRmn / Olivier Ouadah。另参照 Tangopaso 拍摄的[寝室家具](https://commons.wikimedia.org/?curid=46440769)、[文具盒](https://commons.wikimedia.org/?curid=46469662)、[香盒与小亭](https://commons.wikimedia.org/?curid=46470776)、[水壶及盆](https://commons.wikimedia.org/?curid=46472983)和[写字桌](https://commons.wikimedia.org/?curid=45743865)，均标为公有领域。[照片清单](research/628-photos.csv)列出文件来源和校验值。

[图版目录](research/628-covers.csv)列出 92 件快照藏品及另查的 [MR 380 76](https://collections.louvre.fr/ark:/53355/cl010103113)，逐幅记录来源、署名、尺寸和 SHA-256，限内部研习。[陈列依据](research/README.md#628-厅的场景与交互)列出不同时期的柜号与展品组合。

## 627 厅 · 王后长廊

[一层图](https://collections.louvre.fr/assets/svg/niveau1.svg) 291814 对应图区 1_92。[馆方长廊照片](https://collections.louvre.fr/media/room_image/_MG_8759.jpg) © 2019 Musée du Louvre, Dist. GrandPalaisRmn / Antoine Mongodin。另参照 Tangopaso 的 [8C 展柜](https://commons.wikimedia.org/?curid=77270471)和[王后胸像](https://commons.wikimedia.org/?curid=45743748)，两图标为公有领域。Shonagon 拍摄的[《忧思》](https://commons.wikimedia.org/?curid=144852636)、[带盖汤锅](https://commons.wikimedia.org/?curid=145051365)及[酒瓶冰桶](https://commons.wikimedia.org/?curid=145051367)均为 CC0。[照片索引](research/627-photos.csv)另列两张仅供比对的照片。

[117 张图版](research/627-covers.csv)按复核时的馆方图序逐件记录文件名、来源、署名和 SHA-256，仅供内部研习。R 761 首图为合照，挂盘纹样取后排左侧有栖枝鹦鹉的一只。详见[挂盘比例](research/627-projection.csv)和[场景与交互](research/README.md#627-厅的场景与交互)。

## 626 厅 · 大卫-韦尔家族厅

[一层图](https://collections.louvre.fr/assets/svg/niveau1.svg) 291813 对应图区 1_91。[馆方厅照](https://collections.louvre.fr/media/room_image/_ES_3820.jpg) 采用楼层索引署名 © 2021 Musée du Louvre, Dist. GrandPalaisRmn / Eric Sander。参照 Tangopaso 的两幅[左侧](https://commons.wikimedia.org/?curid=67238521)及[右侧](https://commons.wikimedia.org/?curid=67238549)厅景、[座钟](https://commons.wikimedia.org/?curid=68366515)和[圆桌](https://commons.wikimedia.org/?curid=68366291)近照，四图均标为公有领域。[漆板柜细节](https://commons.wikimedia.org/?curid=145051360)由 Shonagon 提供，CC0。[照片记录](research/625-626-photos.csv)保存各幅的标注日期与原始链接。

[馆藏图版](research/626-plates.csv)共 25 张，逐张列署名、大小及摘要，仅供内部研习。圆桌和座钟以现场照作主图，另附桌底编号与座钟馆藏图。与 [OA 5497 1](https://collections.louvre.fr/ark:/53355/cl010113548) 成对的 [OA 5497 2](https://collections.louvre.fr/ark:/53355/cl010114787) 从馆藏记录单独补入，使用成对陈列照。详见[比例和陈列依据](research/README.md#626-厅的场景与交互)。

## 625 厅 · 盖朗-爱马仕厅

[一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)中的 291812 对应图区 1_90。[馆方厅照](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/_ES_4897-Panorama%20ret-2.jpg) © 2021 Musée du Louvre, Dist. GrandPalaisRmn / Eric Sander，另参照[吉马尔府邸护壁](https://collections.louvre.fr/ark:/53355/cl010115975)及 Tangopaso 的[2018 年厅照](https://commons.wikimedia.org/?curid=68365741)、[门板](https://commons.wikimedia.org/?curid=68366071)、[竖琴](https://commons.wikimedia.org/?curid=135166670)、[小桌](https://commons.wikimedia.org/?curid=50509371)、[座钟](https://commons.wikimedia.org/?curid=50509348)和三张蜡制家具模型照片。八张现场图均标为公有领域。13 张馆藏首图按[图像清单](research/625-plates.csv)逐张署名，仅用于内部研习。竖琴档案采用公有领域的现场照片。见[现场读数](research/625-landmarks.csv)、[两套纵深推算](research/625-geometry-checks.csv)及[场景与交互](research/README.md#625-厅的场景与交互)。

## 624 厅 · 罗贝尔-约瑟夫·奥古斯特厅

[一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)的 291811 对应图区 1_89。[馆方厅照](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/OO140331.jpg) © 2014 Musée du Louvre, Dist. GrandPalaisRmn / Olivier Ouadah。[挂毯 OA 11930](https://collections.louvre.fr/ark:/53355/cl010111210)与厅照的 738 处对应点用于核对相对比例与方向。银器与桌布按类别查阅，镜面用同一批几何体生成反射。[38 幅首图与逐图署名](research/624-plates.csv)和[现场照片清单](research/624-references.csv)分别列出尺寸、链接与摘要。Tangopaso 的两张桌上加热器照片为公有领域，Shonagon 的两张油醋瓶架照片为 CC0。卢浮宫与 GrandPalaisRmn 的图片沿用原有署名和使用限制。

## 623 厅 · 施利希廷长廊

[一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)中的 291810 对应模型图区 1_87。馆方厅照 © 2019 Musée du Louvre, Dist. GrandPalaisRmn / Antoine Mongodin。根据[较新位置](research/623-locations.csv)核对历史档案。8 号柜的三件根据馆方厅照和[柜面取点](research/623-landmarks.csv)定位。4 号柜的五件比对 [Tangopaso 的现场图](https://commons.wikimedia.org/?curid=78757368)与馆藏记录。罗昂餐盘可对照[盘面近照](https://commons.wikimedia.org/?curid=46427437)。两张 Commons 图片为公有领域。其他馆图署名、尺寸及摘要见[离线图版](research/623-plates.csv)。数据复核见 `python -B research/checkSchlichtingDisplay.py`，浏览器交互见 `npm run test:schlichting`。

## 622 厅 · 舍夫勒斯府仪典卧室

[卢浮宫一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)中 291809 对应模型图区 1_88。固定装饰可查[木护壁 OA 10198](https://collections.louvre.fr/ark:/53355/cl010115582)与[大理石壁炉 OA 10198 bis](https://collections.louvre.fr/ark:/53355/cl010492041)。[安装照片与权利记录](research/622-references.csv)列有 11 张 Tangopaso 在 Wikimedia Commons 公开为公有领域的照片、馆方厅照和馆藏图片。[41 张本地馆图](research/622-plates.csv)包含 35 件的首图和 6 张木护壁附图。图片署名按馆方逐张记录。床座取景用[2017 年床榻近照](https://commons.wikimedia.org/?curid=63662990)。另见[分件识别和坐标](research/622-landmarks.csv)、[壁炉比例](research/622-mantel.csv)及[床龛尺度](research/622-alcove.csv)。

## 621 厅与 620 厅 1A 柜

[一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)中，621 厅位于 616 与 622 之间。西壁陈列依据[肖像 RF 1963 4](https://collections.louvre.fr/ark:/53355/cl010066623)、[纪念物 OA 44](https://collections.louvre.fr/ark:/53355/cl010113966)、[馆方厅照](public/rooms/291808.jpg)及 Tangopaso 拍摄的[通道](https://commons.wikimedia.org/?curid=161319243)和[展框](https://commons.wikimedia.org/?curid=134740351)。两张现场照均为公有领域。馆藏图的权利、链接与摘要见[621 图版表](research/621-plates.csv)，位置与尺寸依据见[悬挂关系](research/621-wall.csv)和[墙面取点](research/621-envelope.csv)。不同年份的展出状态保留在[复核表](research/621-audit.csv)。

620 厅 1A 柜的[照片取点](research/620-1A.csv)来自 2019 年署名的[厅照](public/rooms/291807.jpg)及 Tangopaso 的[2025 年照片](https://commons.wikimedia.org/?curid=159447503)，后者为公有领域。杯碟、茶壶及托盘的贴图取自[馆藏图](research/620-tea-plates.csv)，其中 OA 11360 单独竖放的碟面取自 2025 年现场照。26 张图与原本厅档案中的首图内容一致。`scripts/coverage.py` 按 ARK 去重，校验旧图与交互展项中的图片逐字节相同。

## 619 和 620 厅瓷器柜

[一层馆图](https://collections.louvre.fr/assets/svg/niveau1.svg)的 291806 和 291807 分列布勒特伊厅西、东。两座 1B 柜的器物取自 Tangopaso 于 2019 年 2 月 8 日拍摄的[格罗格夫妇小室](https://commons.wikimedia.org/?curid=77270619)和[里亚希厅](https://commons.wikimedia.org/?curid=77270700)照片，均为公有领域。比对[2025 年的门洞与展柜](https://commons.wikimedia.org/?curid=159447503)及[620 厅馆图](public/rooms/291807.jpg)。古董瓷器、座钟和塑像的[619 厅图源表](research/619-plates.csv)和[620 厅图源表](research/620-plates.csv)逐图列出馆方链接、署名、尺寸和摘要。保留每幅图的原有权利说明。

资料链见 [619 厅](research/619-bay.csv)、[620 厅](research/620-bay.csv)与[复核程序](research/checkPorcelain.py)。同类成对器物的编号先后、柜内纵深与历史调动，按研究记录中的范围理解。

## 618 厅布勒特伊

[一层平面图](https://collections.louvre.fr/assets/svg/niveau1.svg)和[馆方房间照片](public/rooms/291805.jpg)确定 618 厅的位置、南窗和镜面。门柱和铺地采用[侧门照片](https://commons.wikimedia.org/?curid=77243334)及[对面展厅的反向照片](https://commons.wikimedia.org/?curid=159447503)。[拱口](research/618-arches.csv)、[地面与门柱](research/618-pitch.csv)和[拟合说明](research/README.md)记录如何由局部推定尺寸。

[原有 9 条档案](research/618-audit.csv)中，MNR 572 和 OA 5243、5244、5245 有单件展位，另有四件斑岩瓶及一件有调厅记录的器物仅收进图录。[新增一条](research/618-additions.csv)来自馆方 2026 年 8 月修订的 OA 5242 档案，馆方未附单件照片。[图片登记](research/618-plates.csv)中序号 0 表示唐戈帕索拍摄的现场陈设，序号 1 起为 24 张馆图，均保留原文件。组内同姿态的单件排位仍需实物标签核对。

## 617 厅路易十四至十六

[一层导览图](https://collections.louvre.fr/assets/svg/niveau1.svg)中的 343009 位于 616 与 618 之间。[馆方正面照片](public/rooms/343009.jpg)给出 2014 年南侧门框和展柜关系。另用 10 张[现场照片](research/617-sources.csv)核对东西观察口、两间陈列室和柜内实物。[陈列读数](research/617-sightings.csv)、[玻璃开口及跨度](research/617-span.csv)和[分区拟合过程](research/README.md)保留测算和盲区。

[原有 65 份记录](research/617-audit.csv)中 50 件进入三维场景。另有 15 件仅提供本地阅读。较新记录将 [OA 11293](https://collections.louvre.fr/ark:/53355/cl010104992) 从凡尔赛改列于 617，展柜照片也显示这件瓷板斗柜。[补录表](research/617-additions.csv)单列该作，避免覆盖旧快照。共 66 幅[馆藏图](research/617-plates.csv)，45 幅长边为 1500 像素，21 幅长边为 640 至 1024 像素。署名及来源逐图登记。

## 616 厅皮拉内西厅

[一层平面图](https://collections.louvre.fr/assets/svg/niveau1.svg)的 291804 对应 1_82。将[2021 年馆方全景](public/rooms/291804.jpg)与 2019 年 Tangopaso 拍摄的[西墙](https://commons.wikimedia.org/?curid=80288766)、[北窗和东墙](https://commons.wikimedia.org/?curid=80288814)、[南门](https://commons.wikimedia.org/?curid=80288884)交叉比对。西门轴线和长宽的测算、不同年代的移位、成对器物顺序以及照片盲区见[测算说明](research/README.md)和[现场读数](research/616-sightings.csv)。

[164 份馆藏记录](research/616-audit.csv)关联[426 幅馆方图像](research/616-images.csv)。[本地文件表](research/616-plates.csv)逐条列出所用首图、尺寸、署名和 SHA-256。43 个展位使用馆方提供的首图，包含 31 张长边 1500 像素的图像。其余 121 件仅用于馆藏目录，离线图长边 480 像素。馆方原图按需打开。三件较新记录已不在本厅的藏品也保留在历史目录中。

## 615 厅拉丰厅的阿邦当城堡大客厅

[馆方一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)中的 291803 对应 1_79。[护墙板 OA 11234](https://collections.louvre.fr/ark:/53355/cl010113513)的尺寸、门窗次序和 2020 年埃里克·桑德拍摄的三面正视图，与[2014 年馆方全景](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/OO140302.jpg)交叉核对。Tangopaso 的两张公有领域照片记录了 2018 年 2 月 28 日的[壁炉一侧](https://commons.wikimedia.org/?curid=67185077)与[屏风和乐器](https://commons.wikimedia.org/?curid=67185139)。

[32 条档案](research/615-audit.csv)含 95 条复核图像。[39 幅本地图版](research/615-plates.csv)按 ARK、馆方图序及哈希核对。相同照片对应多个馆藏号时逐号登记。[照片读点](research/615-sightings.csv)对应的投影尺度与[墙面标尺](research/615-scale.csv)一起使用。模型的室内尺寸、东西向判断、成组家具的编号次序与不同年份的组合详见[复核说明](research/README.md)。

## 614 厅路易十五长廊

[馆方一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)中的 291802 对应 1_80。2019 年 2 月 8 日 Tangopaso 的[公有领域照片](https://commons.wikimedia.org/?curid=77243226)可辨出红衣王太子、斜跨的蓝绶带、桌面和地球仪。以[托凯 1739 年的肖像 INV 8174](https://collections.louvre.fr/ark:/53355/cl010061955)裸画与带框实测值标定。两侧玻璃反射同一件作品。两边各四个亮格从[奥利维耶·乌阿达 2014 年馆照](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/OO140293.jpg)取样。两年的端墙画作不同。

[189 条记录](research/614-audit.csv)和[图版来源](research/614-plates.csv)按 ARK 核对。18 个历史柜号涵盖 184 条，有 5 条只记到展厅。尚无依据把柜号指派到照片中的两块玻璃。17 号柜的 OA 6829 在复核稿中标为未展出。MR 2818 在旧档位于 618 厅，不重复计入 614 厅。

## 613 厅中国风小室

[馆方一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)中 291801 对应 1_78。布置以 Tangopaso 于 2019 年 3 月 29 日拍下的[西侧](https://commons.wikimedia.org/?curid=78729467)及[东侧](https://commons.wikimedia.org/?curid=78729508)为主。两张照片均为公有领域作品。2020 年[壁镜 OA 10626](https://collections.louvre.fr/ark:/53355/cl010107208)的正面照补充炉架朝向和炉膛内饰。Eric Sander 的 2021 年馆方照片可交叉核对炉架。后两张照片里的座钟没有放进 2019 年双耳瓶所在的点位。

- [两机位拟合](research/613-width.csv)估计净宽 5.462 米，挂毯、桌面边缘和壁炉共同约束室宽。投影误差约 5.36 像素。按此调整墙面内侧，馆方原图、相邻房间和通道栅格不变。天花与护墙的过渡、回廊侧墙和柱脚按照片比例延伸。接触阴影、镜中挂毯和高光为实时近似。
- [首图表](research/613-plates.csv)逐条列出馆图、尺寸、出处、署名与校验值。[逐件位置](research/613-placement.csv)另记载观测依据。OA 12544 与 OA 10931 有历史照片支持，复核时标为未展出。OA 10499 四把扶手椅、成对的香炉和烛台只确定了成组位置。炉架依[后续比对](research/613-hearth.csv)更新左右顺序。炉背板卷纹符合照片，饮茶人物在阴影中无法辨清。
- 壁镜全景还提供墙上织物、石纹和炉膛的局部纹理。两张写字桌和漆柜的立面取自各自馆图。香炉、套盆与瓷瓶按器身外缘旋转成形，器腹环绕纹样来自正面图。炉架、炉屏、文具盘采用照片轮廓与有厚度的侧面。馆藏图版保留原图。五份只列图录的档案包括 OAR 33 三幅挂毯及组合档案、OA 12448 2-9 镶板组。

## 612 厅洛可可装饰与当热府邸绿厅

[一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)中 291800 对应 1_77。按图面轮廓，北侧约宽 5.33 米，纵深约 6.63 米。应用的通行图栅格化后，正墙从 (776.3, 156.7) 延伸至 (784.3, 156.7)，折算宽 5.20 米。内衬净宽 5.18 米。依据[《巴塞罗那的舞会》OA 10664](https://collections.louvre.fr/ark:/53355/cl010113607)宽 5.05 米、高 3.60 米及两侧镜中反射，推定这面墙朝南。通往 609、613 厅的横向通道保持开放。墙线受图栅格影响约 0.13 至 0.3 米，南侧墙面、4.94 米顶高、3.91 米处的低栏和不可见区域的装饰均为估算。

- 布置以 Tangopaso 于 2018 年 2 月 28 日拍下的[右侧](https://commons.wikimedia.org/?curid=67160386)、[左侧](https://commons.wikimedia.org/?curid=67160402)和[椅背特写](https://commons.wikimedia.org/?curid=67160418)为主，均属公有领域。Eric Sander 的[2021 年馆图](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/_ES_4875.jpg)显示壁炉和两只海神炉架，当时的屏风和椅子位置有变化。另用 BCPBruno1952 的[2025 年照片](https://commons.wikimedia.org/?curid=176181914)（CC0）比对镜框上沿和吊灯。
- 以斗柜高 93.6 厘米、两把壶高 51.5 厘米、靠背椅约高 95 厘米等实测值校准[两张照片共有的 23 个点](research/612-spatial.csv)。图像坐标均方根误差 2.14 像素。照片中可见的椅背顶端与模型中心有进深差。模型中斗柜前沿距墙约 0.74 米，金饰读点约 0.67 米。吊灯下沿高约 2.45 米。建议中央区域复查时留出 0.1 至 0.25 米，靠墙家具及单一角度推定位置留出 0.3 至 0.6 米。这些范围供维护复核，未经现场测量。
- [六把直背椅](research/612-chairs.csv)中 OA 6561、6563、6566 按历史照片重现，馆方记录为未展出。瓷壶和炉架可核实成组位置，成员次序待核。两幅镜中只绘制模拟反射。镜框、壁灯与炉背板的画面不足以确认单件身份。连同三项尚未辨认的门上画及木作，八条仅进图录。参见[逐件判读](research/612-sightings.csv)。
- 三幅挂毯采用轻微起伏的织物表面。六件器物按馆图轮廓制作浅浮雕，右壶在场景中水平翻转以符合两侧外向的把手。座椅靠背和坐面分别使用本件照片。家具侧面、枝灯水滴切面与链条、面板、反光和阴影为模拟。见[模型坐标](research/612-placement.csv)和[馆图清单](research/612-plates.csv)。

## 611 厅让－弗朗索瓦·厄本厅

[一层导览图](https://collections.louvre.fr/assets/svg/niveau1.svg)中 291799 对应 1_76，左右分别通向 610 与 614 厅。模型将红色展柜放进南侧约 4.16 米宽的凹间。柜体内宽 4.05 米，正面玻璃离背墙 2.077 米，靠挂毯的一段向前延伸至 2.88 米，展台面距地 0.154 米。朝向由墙线、单侧短折角和实景推断。门洞按约 0.13 米的图栅格估算，墙线偏差可能超过 0.3 米。

- [2014 年 Olivier Ouadah 的馆方照片](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/OO140370.jpg)与后来的家具陈列有差异。主景采用 Tangopaso 于 2018 年 2 月 28 日拍摄的[左视图](https://commons.wikimedia.org/?curid=67184845)和[右视图](https://commons.wikimedia.org/?curid=67184854)。[桌面](https://commons.wikimedia.org/?curid=67184975)、[信件架](https://commons.wikimedia.org/?curid=67185024)和[文具盘](https://commons.wikimedia.org/?curid=67185011)的近照帮助区分前后两排家具。五张照片均属公有领域。另用 Shonagon 于 2023 年 10 月 12 日拍摄的[勃艮第式桌](https://commons.wikimedia.org/?curid=139312036)（CC0）比对上层柜门和瓷狮。
- [中央长桌 OA 9994](https://collections.louvre.fr/ark:/53355/cl010115581)宽 154.5、深 62.5、高 97.7 厘米。结合挂钟、墙托与针线桌等尺寸估算[两张照片共有的 19 个特征点](research/611-spatial.csv)。图像重投影均方根误差为 2.02 像素。前后排存在遮挡，照片中的观测点可能偏离物体中心。中央相对位置复核时建议预留约 0.1 至 0.25 米，侧翼约 0.3 至 0.6 米。右侧瓷狮的模型中心相对钟轴为 1.516 米，照片读点推算为约 1.86 米。为使桌面和墙体不穿插，模型取更靠内的位置。以上均未经现场测量。
- [28 件作品的照片判读](research/611-sightings.csv)中六组配对物件的成员次序仍待核实。左前方写字桌采用 OA 10461 的第 11 张馆图，右前方阅读架采用 OA 10404 的第 5 张。柜内最右侧的写字板与 OA 9335 相似，尚无清晰的标签。另未能辨认小型望远镜 OA 7856。这两条只进图录。
- 场景采用七件分构件建模的桌柜、一幅带微小褶皱的门帘和十八件按照片轮廓制作的浮雕。OA 10001 合起时高 91.9 厘米，上层柜升起后总高 143 厘米。挂毯的 166 厘米横向尺寸对应馆方的 Longueur。展柜反射、侧面、背面及阴影为模拟。见[馆图署名与原图编号](research/611-plates.csv)、[各件模型坐标](research/611-placement.csv)以及[两张前排桌的判读](research/611-desks.csv)。

## 610 厅玛丽·莱什琴斯卡厅

[一层导览图](https://collections.louvre.fr/assets/svg/niveau1.svg)的 291798 区对应 1_75。图上展厅最大范围约 5.98 × 6.37 米，南部凹间约 5.2 米宽。模型将主柜背板放在凹间内，保留东西向通路。这一朝向依据平面形状和玻璃转角推断。地图栅格步长约 0.13 米，门洞和墙面位置的误差可能超过 0.3 米。没有馆方建筑测绘数据。

- [Olivier Ouadah 的正面照片](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/OO140375.jpg)由卢浮宫标注为 2014 年。中央柜是[狩猎图 OA 10456](https://collections.louvre.fr/ark:/53355/cl010100927)，148.8 × 87.7 × 64.5 厘米。更早的判读错把右侧[山水图 OA 11193](https://collections.louvre.fr/ark:/53355/cl010104579)作为正面柜。[2018 年 2 月 28 日斜视照](https://commons.wikimedia.org/?curid=67161644)能同时看清两件，猎人上方有两处把手，山水画外围的椭圆金饰连续。已重算[正面测段](research/610-scale.csv)。
- 阁架高度以各排独立换算。后墙壁灯约 1.17 像素每厘米，座钟约 1.29，前排桌约 1.49 到 1.62。按柜宽换算的纵横差约 18.5%，无法共用同一比例。背墙高 3.14 米，台高 0.165 米，中央玻璃离背墙 1.48 米，侧翼延伸 3.20 米。这些值是布景推算。估计中间陈列水平、垂直偏差约 0.10 到 0.25 米，侧翼深度约 0.25 到 0.6 米。该范围供复核使用，未经现场测量。
- 两角度的照片中，黄衣骑手与浅色低桌的位置有变，场景采用 2018 年相对位置。左角参考 2014 年照片。另附 Tangopaso 的[写字柜近景](https://commons.wikimedia.org/?curid=68365711)和[座钟近景](https://commons.wikimedia.org/?curid=162994056)，分别摄于 2018 年 4 月 6 日和 2025 年 3 月 27 日。三张补充照片均由拍摄者释入公有领域。写字柜 OA 12013 与小座钟仅在照片可见，尚无本厅逐件档案对应。
- [博洛尼亚犬 OA 6501](https://collections.louvre.fr/ark:/53355/cl010113122)高 44.5 厘米。2018 年照片中右柜前的小狗有明显翘起的头毛和卷尾。馆方 2026 年 8 月 11 日记录列于 610 厅。保留 2025 年 6 月的 622 厅归属，统计只计为一条馆藏。参阅[位置变化](research/622-audit.csv)。
- [28 个模型的照片锚点](research/610-placement.csv)由 `node research/queenPositions.mjs --write` 生成。成对编号的左右顺序和四季组像的排序为推断。两座漆柜、低桌、藤椅按构件分开建模，瓷器与壁灯以馆藏原图描出的有厚度轮廓近似。柔光、玻璃反光与投影为模拟，侧后细节和柜外通道尚待多角度资料。全部作品图署名见[逐图清单](research/610-plates.csv)。

## 601 厅国王史厅

- 以[卢浮宫一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)的 291789 区和[2025 年 6 月展厅快照与后续修订对照](research/601-audit.csv)确定展厅范围。图上外框约 15.08 × 7.48 米，南北纵深随墙线略变。北面两个通道与 602 厅对齐，南面东端与公共区相接。西墙窗边小门只按照片呈现门面。窗帘与大理石座的局部纹理分别来自下列 B、A 两图。
- Tangopaso 的[现场照 A](https://commons.wikimedia.org/?curid=78729180)与[现场照 B](https://commons.wikimedia.org/?curid=78729201)来自 Wikimedia Commons，公有领域，均摄于 2019 年 3 月 29 日。[照片联合定位与误差试算](research/601-depth.csv)给出的挂毯间距为 8.10 至 8.31 米，比参考图外框更长。保留图上的门与墙。17 件陈设按[各自墙面和家具落点](research/601-furniture.csv)排列，珠宝箱按两面挂毯间的相对位置折算。三组左右顺序存疑，分别是 MR 1088 与 MR 1089、MR 2845 与 MR 2846、OA 12441 的两件。各自保留馆藏号及切换入口。B 图右柜与 OA 5474 匹配，左柜受遮挡，未复制右柜冒充第二件。
- [圆桌 OA 6626](https://collections.louvre.fr/ark:/53355/cl010112499)直径 144.3 厘米、桌面高 91.2 厘米，上为[群像 MR 3262](https://collections.louvre.fr/ark:/53355/cl010114232)。桌架依据正面图和轮廓近似建模，群像只有一幅馆图，底座和人物以分层截面估计体积，侧背面缺乏独立照片。这两件 2026 年 7 月 26 日的修订记录均为黎塞留馆 519 厅。其余 18 件的复核记录为未展出。没有照片能把 OA 12111 的两扇彩绘门可靠地对应到通道，因此保留在目录里。
- 天顶中央为 [INV 2627](https://collections.louvre.fr/ark:/53355/cl010060551)，四壁上方的弧面共同对应 [INV 4685](https://collections.louvre.fr/ark:/53355/cl010061042)。红裙正义在盾徽一侧，绿裙和平在接见一侧。画面和建筑界线分别估计，顶面高度约 7.2 米，预留约 1 米误差。部分角隅、灰调人物和花环使用馆图局部反向铺设，西侧人物使用 A 图可见部分。无法从现有视角逐一辨认全部十二位托花环人物。馆方著录的画幅不能代替现场净尺寸。
- [全部馆图来源及署名](research/601-plates.csv)按 ARK 和图序记录文件尺寸和 SHA-256。现场照不计入馆藏图数。查看[定位说明](research/README.md)及[展品导读](research/601-readings.csv)。馆图版权保留，限个人或团队内部学习。


## 602 厅路易十四厅

[卢浮宫一层平面图](https://collections.louvre.fr/assets/svg/niveau1.svg)中的图区 291790 对应模型 1_72。厅名及历史归属见[馆藏档案复核](research/602-audit.csv)。[逐图台账](research/602-plates.csv)列出 309 张馆藏图的来源、版权、像素及校验值。2025 年 6 月的快照含 306 张图，较新记录为 INV 2628 增补两张，INV 7492 增补一张。

- Tangopaso 拍摄于 2019 年 1 月 16 日的[路易十四肖像墙](https://commons.wikimedia.org/?curid=76112192)为公有领域照片。模型从中取样檐口和窗帘，并用画框标定门洞与家具。
- Sandra Soster 拍摄于 2019 年 1 月 20 日的[天顶与对墙](https://commons.wikimedia.org/?curid=122599317)按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 缩小。MOSSOT 拍摄于 2014 年 6 月 21 日的[对墙正面](https://commons.wikimedia.org/?curid=33528783)按 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) 缩小。两张照片中都可以辨认挂毯和三座柜子。
- Cheng-en Cheng 拍摄于 2019 年 9 月 25 日的[侧窗与地毯](https://commons.wikimedia.org/?curid=90173429)按 [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) 缩小。中央地毯贴图取自该照片，经局部透视校正、镜像与调色，贴图沿用相同许可。四张实景均来自 Wikimedia Commons。
- [同墙尺度](research/601-602-wall.csv)、[椅柜投影](research/602-depth.csv)、[侧窗测量](research/602-corner.csv)和[对墙复核](research/602-return.csv)记录推算依据。方向、次序与误差见[展厅研究](research/README.md#602-厅对墙天顶和地毯)。画廊采用历史陈列，无法证明巴黎当天的展品状态。

## 603 厅巴伐利亚选侯书房

[馆方一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)中的 1_70 对应馆方图区 291791。厅名取自[2025 年 6 月的馆藏记录](research/603-audit.csv)。[全部 122 幅馆藏图](research/603-plates.csv)逐幅登记原链接、馆方图序、署名、像素和 SHA-256。使用 `python -B research/checkBavaria.py --registers` 校验。

- Tangopaso 的 [2018 年展厅照片](https://commons.wikimedia.org/?curid=68365358)和[同日天顶画](https://commons.wikimedia.org/?curid=68365383)记录组毯、家具、墙色、窗帘和檐口。胸像的着色参照[2025 年局部照片](https://commons.wikimedia.org/?curid=158386601)。三张照片均为公有领域。家具表面的纹样取自各自的馆藏照片。
- 详见[照片定位](research/603-angles.csv)、[挂毯换算](research/603-wall.csv)、[桌柜位置试算](research/603-depth.csv)和[展厅复核](research/README.md)。组内的相对次序、地毯编号、天顶标高以及未入镜的墙面仍须核实。

## 604 厅夏尔·克雷桑厅

[馆方一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)的 1_69 对应馆方图区 291792。名称取自[馆藏位置记录](research/604-audit.csv)。[33 张作品图片](research/604-plates.csv)保留原始页面、像素尺寸、摄影署名与数字摘要。`python -B research/checkCressent.py --registers` 可检查图像、语言和位置。

- 红色墙面的挂毯、地毯、桌柜和青铜器参考 Tangopaso 的[2019 年全景](https://commons.wikimedia.org/?curid=78729251)及[2025 年群像](https://commons.wikimedia.org/?curid=158648591)、[挂钟](https://commons.wikimedia.org/?curid=158587611)和[斗柜](https://commons.wikimedia.org/?curid=158517347)，均为公有领域。织物纹样采自全景中的扶手椅。[2016 年挂毯正面照片](https://collections.louvre.fr/media/cache/large/0000000021/0000101489/0000868729_OG.JPG)为 © 2016 GrandPalaisRmn (musée du Louvre) / Stéphane Maréchalle。靠墙桌 OA 5090 的台面参考[2025 年快照收录的局部图](https://collections.louvre.fr/media/cache/large/0000000021/0000113573/0000319719_OG.JPG)，© Musée du Louvre / Département des Objets d'art du Moyen Age, de la Renaissance et des temps modernes。
- 蓝色侧间的[书桌与文件架](https://commons.wikimedia.org/?curid=141638163)由 Shonagon 拍于 2023 年，CC0。[天顶画实景](https://commons.wikimedia.org/?curid=11461577)为 Chatsam 2010 年的照片，按 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) 使用。场景中的天顶绘画采用馆藏 INV 6551 的照片。
- 详见[同墙换算](research/604-wall.csv)、[实景标记](research/604-angles.csv)、[四处通道](research/601-622-passages.csv)和[位置判断](research/README.md)。档案原文、测量误差与待核项保存在维护资料中。

## 605 厅尼亚尔科斯厅

叙利馆一层 Stavros S. Niarchos 对应[馆方一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)的 1_68。[368 条复核记录](research/605-audit.csv)与[馆藏图像索引](research/605-images.csv)由 ARK 对应。[374 张本地作品图片](research/605-plates.csv)保留馆方链接、尺寸、署名及 SHA-256。用 `python -B research/checkNiarchos.py --registers` 可逐一校验。

- [2014 年厅照](https://collections.louvre.fr/media/room_image/OO140222.jpg)由 Olivier Ouadah 拍摄，© 2014 Musée du Louvre, Dist. GrandPalaisRmn。参考[24 号柜图像细节](research/605-case24.csv)和[两组尺度](research/605-scale.csv)确定十件器物的位置。
- [秋冬一侧](https://commons.wikimedia.org/?curid=78729346)和[春夏一侧](https://commons.wikimedia.org/?curid=78729394)为 Tangopaso 在 2019 年拍摄的公有领域照片。参见[现场坐标](research/605-angles.csv)与[通道](research/601-622-passages.csv)。
- 作品形体使用馆方照片做正面投影，四座台柱另取成组全身照。场景材质和灯光为程序模拟。几何估计、历史陈列与修订档案之间的差别单列于[研究记录](research/README.md)。

## 606 厅夏古里厅

叙利馆一层 Gilbert et Rose-Marie Chagoury 对应[馆方一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)的 1_66。[35 条原始记录与复核](research/606-audit.csv)、[44 张作品图及署名](research/606-plates.csv)、[实景辨认](research/606-dated-views.csv)、[尺度读数](research/606-scale.csv)可以按馆藏号及 ARK 对照。

- [Eric Sander 的 2021 年厅照](https://collections.louvre.fr/media/room_image/_ES_6022-Panorama.jpg)与[壁炉正面](https://collections.louvre.fr/media/cache/original/0000000021/0000115479/0001113413_OG.JPG)来自卢浮宫。壁炉石面、镜框和墙布取样自后者。镜墙木雕和檐部取样自 [OA 12300](https://collections.louvre.fr/ark:/53355/cl010115806)。
- MOSSOT 的[三面镜](https://commons.wikimedia.org/?curid=33409010)依据 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) 使用。Faqscl 的[两座钟](https://commons.wikimedia.org/?curid=49541733)依据 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 使用。Cheng-en Cheng 的[带钟写字桌](https://commons.wikimedia.org/?curid=90173426)依据 [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) 使用。小桌台面取自最后一图的前景，作了透视校正，改编纹理沿用相同许可。
- 复原尺寸、朝向和不同年份之间的取舍见[研究记录](research/README.md)。使用 Pillow 和 `python -B research/checkChagoury.py` 可核对各件馆藏及本地作品图。

## 608 厅维尔马雷府小室

[馆方一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)的 1_73 为 Cabinet de l’hôtel Villemaré-Dangé。根据[31 条馆藏记录](research/608-audit.csv)和[历年照片](research/608-dated-views.csv)核对室内位置，另附[45 张本地图的出处、署名和文件校验值](research/608-plates.csv)。[陈列复核](research/README.md#608-厅维尔马雷府小室的陈列复核)记录门窗方向、倒角、同组藏号和年代差异。

- [Olivier Ouadah 2014 年实景](https://collections.louvre.fr/media/room_image/OO140267.jpg)，© Musée du Louvre, Dist. GrandPalaisRmn。可对照木饰、吊灯、壁炉及门楣。
- Tangopaso 的[壁炉与躺椅](https://commons.wikimedia.org/?curid=60221961)和[漆柜与壁镜](https://commons.wikimedia.org/?curid=77270791)为公有领域照片。[门楣与水晶吊灯](https://commons.wikimedia.org/?curid=122599633)为 Sandra Soster 摄于 2019 年的照片，按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 使用，保留维基共享资源所给缩略图，交互标记单独叠加。
- 运行 `python -B research/checkDange.py` 可离线核对本地图片、尺寸、来源与校验值，需先安装 Pillow。

## 606 厅的陈列比对

[35 份档案](research/606-audit.csv)、[六张实景的观察表](research/606-dated-views.csv)及[展厅资料](research/README.md#606-厅沙古里厅的陈列与比例)保留了 2014 至 2021 年的陈列差异。另列[纹样比较用图及署名](research/606-marquetry-sources.csv)、[柜门比对](research/606-marquetry.csv)和[尺度推算](research/606-scale.csv)。OA 12302 第二幅[壁炉正面图](https://collections.louvre.fr/media/cache/small/0000000021/0000115479/0001113413_OG.JPG)署名为 © 2021 Musée du Louvre, Dist. GrandPalaisRmn / Eric Sander。

## 607 厅卡蒙多厅

[馆方一层图](https://collections.louvre.fr/assets/svg/niveau1.svg)的 1_67 对应 Isaac de Camondo（图像编号 291795）。作品信息来自[37 条馆藏记录](research/607-audit.csv)。[本地 72 张照片](research/607-plates.csv)列出图序、原网址、像素、摄影署名和 SHA-256。[场景与实景的对应关系](research/README.md#607-厅卡蒙多厅的陈列复核)包含估计尺度及成组物件的定位限制。

- 护墙、拼花地面、帷幕、端墙和中央陈列参考 [Eric Sander 2021 年实景](https://collections.louvre.fr/media/room_image/_ES_3790-ret%20rouge.jpg)，© Musée du Louvre, Dist. GrandPalaisRmn。
- 壁炉左右两幅乌德里画作及座椅组参考 [Tangopaso 2019 年正视图](https://commons.wikimedia.org/?curid=77271054)，公有领域。另两张实景为 Shonagon 2023 年 [OA 5976](https://commons.wikimedia.org/?curid=141567451) 与 [OA 6568](https://commons.wikimedia.org/?curid=141567445)，均为 CC0。
- 维护资料与导览分开。使用 `python -B research/checkCamondo.py` 对比馆藏记录和 72 个本机文件。安装 Pillow 后可离线运行。

## 600 厅礼拜堂与叙利亭一层平台

[馆方一层平面图](https://collections.louvre.fr/assets/svg/niveau1.svg)中，1_166 为礼拜堂，1_167 为叙利亭平台。平台北门、石材镶边、墙柱与长凳参考 [Raphaël Chipault 摄，2023 年](https://collections.louvre.fr/media/room_image/Pavillon%20Sully_%20palier%20du%201er%20%C3%A9tage.jpg)，礼拜堂墙面与拼花木地板参考 [Antoine Mongodin 摄，2016 年](https://collections.louvre.fr/media/room_image/MO160864.jpg)。两图均 © Musée du Louvre, Dist. GrandPalaisRmn。旧照中的临展没有作为在展作品添加。

[SN 729](https://collections.louvre.fr/ark:/53355/cl010117422) 开扇方向参照 [Sandra Soster，2019 年](https://commons.wikimedia.org/?curid=122599625)，[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。上部门饰从 [jimmyweee，2011 年](https://commons.wikimedia.org/?curid=26286419) 的照片取样，裁去背景并在着色器中调整明暗，授权为 [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)。两张实景原图来自 Wikimedia Commons。[逐图表](research/pavillon-plates.csv)列出铁门和花岗岩柱图版的尺寸、原始署名及来源。四个 MR 编号均对应同一柱组的交互入口，所列共同坐标不表示每根柱的具体位置。详见[比例与差异记录](research/README.md#600-厅礼拜堂与叙利亭一层平台调查)。

[600 至 626 厅和叙利亭平台的跨厅复核](research/600-626-summary.csv)按 ARK 去重。[355 条变动](research/600-626-relocations.csv)保留原位置和较新位置。[605 至 608 厅的照片线索](research/605-608-sightings.csv)及[门洞剖面](research/601-622-passages.csv)用于后续场景复原。表内图像链接、识别线索与走廊剖面均未计入新增场景选件。较新位置原文只用于研究和复核。游客的全馆档案仍保留 2025 年 6 月快照。

## 663 厅会议厅

[叙利馆一层平面图](https://collections.louvre.fr/en/plan?niveau=1)的 1_130 图区对应 Salle des Séances。柜位、门向与装饰按[馆方厅照 AE240147](https://collections.louvre.fr/media/room_image/AE240147.jpg)复核，© 2024 Musée du Louvre, Dist. GrandPalaisRmn / Audrey Viger。塞·托姆布雷的[《天顶》](https://collections.louvre.fr/ark:/53355/cl010203380)使用馆方图像，作品权利标注 © ADAGP Paris, 2024。图像及作品的完整署名见[逐图记录](research/663-images.csv)。仅供内部学习，公开展示、再分发前须另行核查各项权利。

[陶床](https://collections.louvre.fr/ark:/53355/cl010298046)与[双人像](https://collections.louvre.fr/ark:/53355/cl010298047)的组合方向和局部形状参考馆方图版，以及 Shonagon 的[斜视](https://commons.wikimedia.org/?curid=142544067)、[正面](https://commons.wikimedia.org/?curid=143183091)和[另一正面](https://commons.wikimedia.org/?curid=189017607)，三张均为 CC0。核对[快照位置与后续位置](research/663-audit.csv)、[照片点位](research/663-sightings.csv)和[本地文件与署名](research/663-plates.csv)时以 ARK 为准。图版序号及馆藏号在两版记录中可能不同。

## 662 厅亨利二世厅

[叙利馆一层平面图](https://collections.louvre.fr/en/plan?niveau=1)中的 1_129 连接 660 与 663 厅。天顶与饰带取自馆方 [OO120677](https://collections.louvre.fr/media/room_image/OO120677.jpg)，摄影 © 2012 Musée du Louvre, Dist. GrandPalaisRmn / Olivier Ouadah，作品 © ADAGP, Paris, 2024 pour Georges Braque。青铜器展柜的[实景](https://commons.wikimedia.org/?curid=51421718)由 Darafsh 摄于 2016 年，按 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) 调整尺寸并保留同一许可。馆方图片供内部学习使用。

[本厅档案](reports/Louvre-662.csv)、[两次位置](research/662-audit.csv)、[各角度的馆方署名](research/662-images.csv)与[本地图片校验值](research/662-plates.csv)按 ARK 对应。参看[天顶画与展柜的照片坐标](research/662-sightings.csv)和[模型尺寸与未确定方位](research/README.md#662-厅亨利二世厅调查)。

## 650 厅克拉拉克前厅与 660 厅七壁炉厅

[卢浮宫一层平面图](https://collections.louvre.fr/en/plan?niveau=1)的 1_118 和 1_117 分别对应两厅。前厅使用馆方的 [Salle-650-01](https://collections.louvre.fr/media/room_image/Salle-650-01.jpg) 和 Tangopaso 的[西向照片](https://commons.wikimedia.org/?curid=161319734)。七壁炉厅入口使用馆方 [AE240023](https://collections.louvre.fr/media/room_image/AE240023.jpg)，柜内局部和导览牌取自同图与 Tangopaso 的[西墙实景](https://commons.wikimedia.org/?curid=163148593)。[天窗和浮雕](https://commons.wikimedia.org/?curid=163148761)也由 Tangopaso 拍摄。其三张照片均属公有领域。Gary Todd 的四幅转角细部 [1](https://commons.wikimedia.org/?curid=101240798)、[2](https://commons.wikimedia.org/?curid=101240791)、[3](https://commons.wikimedia.org/?curid=101240786)、[4](https://commons.wikimedia.org/?curid=101240806)采用 CC0。MOSSOT 的[西北角双画](https://commons.wikimedia.org/?curid=19011207)按 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) 缩放并保留同一许可。上述个人摄影均来自 Wikimedia Commons。

馆方照片与藏品图供内部对照，参看[分厅档案](reports/Louvre-660.csv)、[位置与修订日](research/660-audit.csv)、[馆图与权利人](research/660-images.csv)、[本地图片和校验值](research/660-plates.csv)。[尺寸、推算和未确认位置](research/README.md#660-厅七壁炉厅调查)与访客导读分别保存。

## 649 厅克拉拉克厅

本厅参照 1_116 图区、[馆方 2024 年西向照](https://collections.louvre.fr/media/room_image/AE240777.jpg)、[Tangopaso 的 2019 年东向照](https://commons.wikimedia.org/?curid=78589438)和[2023 年题记照片](https://commons.wikimedia.org/?curid=129166539)。两张 Wikimedia Commons 照片均为公有领域，按需缩小，东向照的弧顶转角用于场景纹饰。馆方照片署名 © 2024 Musée du Louvre, Dist. GrandPalaisRmn / Audrey Viger。馆藏图像保留[原始图址及署名](research/649-images.csv)，供内部查阅。详见[展厅调查](research/README.md#649-厅克拉拉克厅调查)、[在厅档案](research/649-audit.csv)、[逐幅方位](research/649-panels.csv)及[图版核对表](research/649-plates.csv)。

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

`scripts/audit.mjs` 按 ARK 和模型图区编号同时匹配。只匹配到柜号、厅号或仅收入图录的作品保留在待核对表。其中 1,180 行可关联已建模展柜，1,117 条标为“已定位展柜，待核柜内位置”，63 条标为“已定位历史展柜，复查展陈变更”。另有 491 件可确认历史柜号但无法确定柜位。462 个柜内图像点位和 457 件立体展柜选件列入单件匹配数。表内共 28,499 条，含暂时无法对应模型图区的 311 条。分层图上 28,188 条待核对记录中，22,174 条可辨认展柜或分区，28,063 条有本地图片或馆方图片链接（含 21 条较新图片记录）。不同字段可能重叠。410 条已列入精选双语图录，其中 52 条在较新记录里的位置有变。列出这些数据是为了核实图像、位置及陈列年份，不能将整组展柜集中摆放在厅中心，也不能据此断定展品今天还在原处。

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

**展柜**　Rama 于 2017 年 5 月 28 日拍摄的 [1 号柜](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_1_(P5280658).jpg)、[2 号柜](https://commons.wikimedia.org/wiki/File:Display_2_room_231-P5280650.jpg)、[3 号柜](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_3_(P5280659).jpg)、[4 号柜](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_4_(P5280649).jpg) 沿用 [CC BY-SA 3.0 FR](https://creativecommons.org/licenses/by-sa/3.0/fr/)，旋转至正向、缩至 2200 像素宽，在浏览器中作透视校正。照片中 1 号柜后方有 3 号柜，2 号柜后方有 4 号柜。依东西门洞、南窗与 2016 年侧照推定两排位置，预留 ±1.8 米。柜体外形以高 51 厘米的藏宝罐、近 60 厘米的大陶罐、柜底和门框为尺度参照。2.7 版的 37 个单件位置来自相应柜照，个别小件需近照复核。其余 221 条只到柜。SB 14473、SB 17774 仅各有一张 447 × 557、558 × 480 像素的照片，保留原尺寸。没有放大替代原图。SB 14473 另附 Zunkir 的[侧面](https://commons.wikimedia.org/wiki/File:Bracelet_Sb_14473_coupe.jpg)（4678 × 1656，CC BY-SA 4.0）与 ALFGRN 的[俯视](https://commons.wikimedia.org/wiki/File:Indus_bracelet_made_of_Fasciolaria_Trapezium_or_Xandus_Pyrum_imported_to_Susa_in_2600-1700_BCE_LOUVRE_Sb14473.jpg)（1201 × 864，CC BY-SA 2.0）。[Darafsh 2016 年拍摄的展架局部](https://commons.wikimedia.org/wiki/File:Near_Eastern_Antiquities_in_the_Louvre,_room_231,_display_case_4_(1308).jpg)（4928 × 3264，CC BY-SA 3.0）可放大查看 SB 17774 砝码以及 SB 80 B、SB 2425、SB 5884、SB 14473、SB 17751。展架上的 SB 13099 与较新记录不一致，未按该照片新增点位。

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


## 叙利馆 609 厅 · 兰道厅

[卢浮宫藏品图录](https://collections.louvre.fr/ark:/53355/cl010490418)中 OA 12446 的两张书斋木饰照片可与[馆方实景 MO140949](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/MO140949.jpg)、Tangopaso 的[创世钟一侧](https://commons.wikimedia.org/?curid=50508996)及[双海妖桌座一侧](https://commons.wikimedia.org/?curid=162913228)对读。[作品表](reports/Louvre-609.csv)同时记下快照位置、较新位置和入口，柜内局部证据见[1 号柜](research/609-case1-sources.csv)和[4 号柜](research/609-case4-sources.csv)。

[立式棱镜 HG 983,003,0004](https://collections.louvre.fr/ark:/53355/cl010436412)的两次馆方记录均无图。这里使用 Rama 于 2019 年 7 月 12 日拍摄的[照片](https://commons.wikimedia.org/?curid=86299779)，按 [CC BY-SA 3.0 FR](https://creativecommons.org/licenses/by-sa/3.0/fr/) 署名。Rama 的六张展柜照片按同一许可使用，导览内展示局部取景，原图索引、许可与署名亦见 [THIRD-PARTY](public/THIRD-PARTY.txt)。[作品图清单](research/609-plates.csv)逐条列出像素、来源、署名和文件摘要。

## 叙利馆 623 厅 · 施利希廷陈列室

[展柜研究记录](research/README.md#623-厅的调陈与展柜辨识)以[馆方厅照](https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/89240__MG_8754.jpg)（© 2019 Musée du Louvre, Dist. GrandPalaisRmn / Antoine Mongodin）和 Tangopaso 公开为公有领域的[罗昂餐盘近照](https://commons.wikimedia.org/?curid=46427437)、[家具陈列照](https://commons.wikimedia.org/?curid=78757368)为参照。[逐件位置](research/623-locations.csv)和[逐图署名](research/623-references.csv)另列。[OA 9951 5](https://collections.louvre.fr/ark:/53355/cl010117475)仅用于比对同组图案，馆方标为未展出。本组研究资料没有加入游览画面。
