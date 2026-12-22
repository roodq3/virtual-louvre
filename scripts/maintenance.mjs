import { visitorLevel } from '../src/rooms/visconti/visconti.js'
import { bundleModule, moduleSource, densePack, unquote } from './portable.mjs'
// A separate, locally opened review tool. It is intentionally outside public/ and dist/.
import { readFileSync, writeFileSync, existsSync, openSync, closeSync, renameSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { gunzipSync } from 'node:zlib'
import { works } from '../src/catalog/gallery.js'
import { pins, wallViews } from '../src/ui/guide.js'
import { label, wings, states, code } from '../src/core/palace.js'
import catalogue from '../src/catalog/catalogue.json' with { type: 'json' }
import { panels as cabinets } from '../src/shared/cabinets.js'
import images from '../src/catalog/caseImages.json' with { type: 'json' }
import latest from './caseLocations.json' with { type: 'json' }
import { caseSource, sameCase, caseEvidence } from './caseEvidence.mjs'
import { evidence, placement } from './evidence.mjs'

const archive = JSON.parse(gunzipSync(readFileSync('public/archive.json.gz')))
const lookup = new Map(archive.rows.map((x) => [x.ark, x]))
const records = [],
  photos = {}
const zh = (a) => a
const temple = {
  2736: '阿蒙与图坦卡蒙',
  2737: '福乐',
  2738: '霍伦海布墓中的送葬队伍',
  2739: '墓前的葬礼仪式',
  2740: '纳赫特敏的圆顶石碑',
  2741: '帕塞尔的四层石碑',
  2742: '戴假发的男子头像',
  2743: '查伊立像',
  2744: '塞门塔维与鲁伊艾坐像',
  2745: '伊梅内米佩特与塔梅鲁特坐像',
  2731: '萨尔特头像',
  2732: '手执生命符和权杖的国王',
  2733: '佩戴假发的男子与手持花束的女子',
  2734: '丧葬祭礼中的夫妇',
  2735: '手持权杖与莴苣的男子',
  2724: '戴蓝冠的国王',
  2725: '坐在软垫上的阿玛尔纳国王',
  2726: '阿肯那顿与娜芙蒂蒂',
  2727: '阿肯那顿的界碑',
  2728: '阿肯那顿胸像',
  2729: '身穿褶裙的女子立像',
  2730: '向阿顿焚香的国王',
  2705: '杰胡提内费尔与本布夫妇坐像',
  2706: '杰胡提的金碗',
  2707: '杰胡提的银碗',
  2708: '杰胡提的双耳罐',
  2709: '敬献哈托尔女神徽记的杰胡提内费尔',
  2710: '手持莲花的男子坐像',
  2711: '手捧测绳的森穆特',
  2712: '因特夫的圆顶石碑',
  2713: '马纳赫特夫的方块像',
  2714: '手持叉铃的赫努提德赫',
  2715: '闻莲花的女子',
  2716: '塞尼内费尔与一位女子',
  2717: '泰伊王后与阿蒙霍特普三世',
  2718: '戴王巾的国王胸像',
  2719: '图特摩斯三世的狮身人面锁饰',
  2720: '红碧玉人首鸟身王像',
  2721: '戴白冠的国王头像',
  2722: '红色石英砂岩狮身人面像头像',
  2723: '戴蓝冠的国王头像',
  2692: '戴王巾的国王头像',
  2693: '纳赫提立像',
  2694: '哈皮杰法伊立像',
  2695: '阿布卡乌石碑',
  2696: '向孟图霍特普二世献礼的石碑',
  2697: '手持器皿的献礼女子',
  2698: '带滑盖的石盒',
  2699: '赫提王的铜火盆',
  2700: '镶银书吏调色板',
  2701: '奥西里斯式王柱像的头部',
  2702: '塞索斯特里斯三世上身像',
  2703: '塞索斯特里斯三世的门楣',
  2704: '王后韦蕾特坐像',
  2686: '奈费尔提亚贝特公主的供品碑',
  2687: '卡内费尔与伊内费蕾特立像',
  2688: '夫妇与孩子',
  2689: '琴提坐像',
  2690: '佩赫尔内费尔坐像',
  2691: '拉赫尔卡与梅蕾桑赫',
  2684: '杰特王石碑',
  2685: '两位女性的供品碑',
  2672: '杰贝勒·阿拉克刀',
  2673: '四犬调色板',
  2674: '公牛调色板',
  2675: '狩猎调色板残片',
  2676: '宽身鱼形调色板',
  2677: '宽尾鱼形调色板',
  2678: '小尾鱼形调色板',
  2679: '鸟首椭圆调色板',
  2680: '人首调色板',
  2681: '鸭形调色板',
  2682: '河马牙雕男子立像',
  2683: '三层锯齿纹陶瓶',
  2661: '玛丽·安托瓦内特的卷盖写字台',
  2662: '十五枝水晶吊灯',
  2663: '玫瑰花环地毯，通称玛丽·路易丝地毯',
  2664: '红色大理石面靠墙桌',
  2665: '深蓝地双海豚耳瓷瓶',
  2666: '白色大理石三盘座钟',
  2667: '塞夫尔瓷章气压计',
  2668: '塞夫尔瓷章挂钟',
  2669: '玛丽·安托瓦内特的五屉边柜',
  2670: '白漆花卉方背椅',
  2671: '带脚轮的针线小桌',
  2645: '枫丹白露图书室写字桌',
  2646: '卷盖写字柜',
  2647: '堂吉诃德遣人求见公爵夫人',
  2648: '颂扬俄国叶卡捷琳娜二世的小型纪念碑',
  2649: '十二枝水晶吊灯',
  2650: '花环饰壁镜',
  2651: '贴金木框炉屏',
  2652: '金字塔形座钟',
  2653: '沃邦元帅',
  2654: '蒂雷纳子爵',
  2655: '雄鸡与铠甲座钟',
  2656: '翻板写字柜',
  2657: '女像柱饰边柜',
  2658: '堂吉诃德与木马',
  2659: '美第奇式瓷瓶',
  2660: '凡尔赛王后卧室地毯残段',
  2636: '贴金木雕大理石台桌',
  2637: '有翼斯芬克斯座钟',
  2638: '菱格镶嵌写字桌',
  2639: '孩童取暖浮雕壁炉',
  2640: '吹笛女像盖瓶',
  2641: '花环升降炉屏',
  2642: '十五枝水晶吊灯',
  2643: '帐幔下的人物彩绘门板',
  2644: '鸟笼纹彩绘门板',
  2624: '阿尔米德的昏厥',
  2625: '爱神离弃普赛克',
  2626: '普赛克凝望熟睡的爱神',
  2627: '八枝鎏金铜吊灯',
  2628: '花篮圆章三门柜',
  2629: '爱神与雄鸡转盘座钟',
  2630: '少女双枝烛台',
  2631: '小萨堤尔双枝烛台',
  2632: '密涅瓦四枝烛台',
  2633: '胜利女神四枝烛台',
  2634: '格纹平头写字桌',
  2635: '古代祭仪',
  2603: '小亭',
  2604: '四层香盒',
  2605: '水晶盖杯',
  2606: '放射纹水晶托盘',
  2607: '血石高足杯',
  2608: '金柄水晶水壶',
  2609: '水晶花口盆',
  2610: '小贩',
  2611: '金镶玛瑙香炉',
  2612: '双鸡纹长盆',
  2613: '树枝纹玛瑙匣',
  2614: '红碧玉瓶座',
  2615: '意大利花园·隐居处',
  2616: '菱格镶嵌床头桌',
  2617: '蓝瓷双狮香水喷泉',
  2618: '圆章镶嵌五屉柜',
  2619: '瓷足浴桶',
  2620: '带斜面的小写字桌',
  2621: '硅化木桌面',
  2622: '硅化木桌面',
  2623: '硅化木桌面',
  2581: '珍珠与花卉纹盘',
  2582: '栖枝鹦鹉纹盘',
  2583: '玫瑰与矢车菊纹盘',
  2584: '浅蓝地卷草纹盘',
  2585: '矢车菊花环纹盘',
  2586: '六枚花卉圆章纹盘',
  2587: '彩带花卉纹盘',
  2588: '矢车菊花环纹糖罐',
  2589: '卷耳矢车菊纹酒瓶冰桶',
  2590: '矢车菊纹酒杯冰桶',
  2591: '矢车菊与月桂纹碗',
  2592: '阿斯图里亚斯餐具中的汤盆',
  2593: '阿斯图里亚斯王储夫妇花字烤肉盘',
  2594: '斐迪南大公的天蓝地汤盘',
  2595: '珍珠与矢车菊纹冰品杯托盘',
  2596: '彩绘花饰带汤锅',
  2597: '彩绘花饰带汤锅托盘',
  2598: '玛丽·安托瓦内特旅行箱',
  2599: '银水壶',
  2600: '双鸽钮银盖碗',
  2601: '双面圆镜',
  2602: '带活动支架的方镜',
  2572: '阿图瓦伯爵与妹妹克洛蒂尔德',
  2573: '三门日本漆板柜',
  2574: '三美神转盘座钟',
  2575: '《秋》三枝烛台',
  2576: '《冬》三枝烛台',
  2577: '约瑟夫二世椭圆像章',
  2578: '路易十五椭圆像章',
  2579: '日本漆板平面写字台',
  2580: '塞夫尔花卉瓷面圆桌',
  2566: '吉马尔府邸护壁构件',
  2567: '蓝珐琅八枝吊灯',
  2568: '纳德曼踏板竖琴',
  2569: '转盘座钟',
  2570: '山景漆板柜',
  2571: '塞夫尔瓷板小圆桌',
  2565: '新客栈前的斗殴',
  2557: '挤奶女工',
  2558: '短笛课',
  2559: '花束与禽鸟纹盘',
  2560: '枝叶纹金色画框',
  2561: '圆形小抽屉桌',
  2562: '弧角漆面抽屉柜',
  2563: '人物座钟',
  2564: '蓝色螺纹盖杯',
  2543: '波旁公爵夫人的床头挂毯',
  2544: '爱神与普赛克',
  2545: '维尔图姆努斯与波莫娜',
  2546: '《众神门帘》之朱庇特',
  2547: '《众神门帘》之巴克斯',
  2548: '舍夫勒斯公爵卧室木护壁',
  2549: '“撒丁国王”卷盖写字台',
  2550: '公羊首双耳盖瓶',
  2551: '八枝鎏金铜吊灯',
  2552: '阿图瓦伯爵的抽屉柜',
  2553: '彩绘蛋形盖瓶',
  2554: '舍夫勒斯公爵卧室壁炉',
  2555: '双女像座钟',
  2556: '赫拉克勒斯与翁法勒壁炉背板',
  2515: '布勒特伊男爵肖像',
  2516: '特申和约纪念物',
  2517: '蓝地描金瓣纹杯碟',
  2518: '青金蓝地垂花纹杯碟',
  2519: '绿白描金瓣纹杯碟',
  2520: '绿波带纹杯碟',
  2521: '蓝绿描金埃贝尔式杯碟',
  2522: '花钮带盖牛奶杯与杯托',
  2523: '黄地花鸟纹直筒杯碟',
  2524: '天蓝地卡拉布尔式杯碟',
  2525: '浅绿地鹧鸪眼纹杯碟',
  2526: '吹泡泡的女孩杯碟',
  2527: '蓝带玫瑰纹杯碟',
  2528: '黄地蓝彩儿童杯碟',
  2529: '粉地鹧鸪眼纹直筒杯碟',
  2530: '青金蓝地直筒杯碟',
  2531: '深蓝地叶柄杯碟',
  2532: '蓝地双柄防颤杯碟',
  2533: '蓝彩缠枝防颤杯碟',
  2534: '果钮带盖防颤杯碟',
  2535: '天蓝地双柄牛奶杯与杯托',
  2536: '深蓝地缎带式托盘',
  2537: '菱形茶盘',
  2538: '花果纹三足奶壶',
  2539: '花果纹布雷式糖罐',
  2540: '花钮带盖糖罐',
  2541: '茶具中的杯与杯托',
  2542: '花钮茶壶',
  2476: '四蹄足座钟',
  2477: '博瓦洛式绿地盖瓶',
  2478: '库尔泰耶式小花槽之一',
  2479: '库尔泰耶式小花槽之二',
  2480: '粉红格纹分隔花槽',
  2481: '帆船形香薰器',
  2482: '库尔泰耶式大花槽',
  2483: '天蓝地海豚耳杯形瓶',
  2484: '马翁式花槽与乡村节庆图',
  2485: '马翁式花槽与婚约图',
  2486: '海豚纹香薰器之一',
  2487: '海豚纹香薰器之二',
  2488: '路易十五的双烛杯香薰器之一',
  2489: '路易十五的双烛杯香薰器之二',
  2490: '蓬帕杜夫人的双烛杯香薰器之一',
  2491: '蓬帕杜夫人的双烛杯香薰器之二',
  2492: '迪普莱西式三枝壁灯之一',
  2493: '迪普莱西式三枝壁灯之二',
  2494: '深蓝地花束纹对瓶',
  2495: '斑鸠纹王室瓶',
  2496: '伊特鲁里亚式开光瓶之一',
  2497: '折线纹瓶',
  2498: '伊特鲁里亚式开光瓶之二',
  2499: '米歇尔·德·洛皮塔尔',
  2500: '勒内·笛卡尔',
  2501: '喷泉瓶之一',
  2502: '天鹅纹瓶',
  2503: '喷泉瓶之二',
  2504: '蒙托西耶公爵',
  2505: '让·德·拉封丹',
  2506: '月桂花彩薰瓶之一',
  2507: '希腊回纹瓶',
  2508: '月桂花彩薰瓶之二',
  2509: '蜥蜴纹瓶',
  2510: '星纹瓶',
  2511: '蓝地棱纹长颈瓶之一',
  2512: '马蒂厄·莫莱',
  2513: '夏尔·罗兰',
  2514: '蓝地棱纹长颈瓶之二',
  2471: '波旁宫小套间会客厅穹顶画',
  2472: '十二枝女像烛台之一',
  2473: '十二枝女像烛台之二',
  2474: '十二枝女像烛台之三',
  2475: '十二枝女像烛台之四',
  2420: '杜巴里夫人的瓷板斗柜',
  2421: '气压表与温度计',
  2422: '马扎然公爵夫人的罂粟花壁灯',
  2423: '罂粟花五枝壁灯之一',
  2424: '天蓝地丰塔尼厄小瓶之一',
  2425: '双耳丰塔尼厄瓶',
  2426: '天蓝地丰塔尼厄小瓶之二',
  2427: '椭圆纹三屉斗柜',
  2428: '海豚与童子壁钟',
  2429: '三枝鎏金铜壁灯之一',
  2430: '三枝鎏金铜壁灯之二',
  2431: '小特里同烛台瓶之一',
  2432: '小特里同烛台瓶之二',
  2433: '高乃依的《罗多居娜》',
  2434: '三门瓷板斗柜',
  2435: '童头像三枝烛台之一',
  2436: '童头像三枝烛台之二',
  2437: '带双抽屉的小写字桌',
  2438: '罗马皇帝装束的路易十五',
  2439: '马扎然公爵夫人的珠宝箱',
  2440: '杜巴里夫人音乐亭的茶桌',
  2441: '卷盖写字桌',
  2442: '蓝地洒金埃贝尔式香罐',
  2443: '吹号童子壁钟',
  2444: '带座钟的翻板写字柜',
  2445: '四烛臂座钟',
  2446: '巴舍利耶式高耳瓶之一',
  2447: '巴舍利耶式高耳瓶之二',
  2448: '乌木高座之一',
  2449: '乌木高座之二',
  2450: '鎏金铜三枝壁灯之一',
  2451: '鎏金铜三枝壁灯之二',
  2452: '弧背扶手椅之四',
  2453: '弧背扶手椅之一',
  2454: '弧背扶手椅之二',
  2455: '弧背扶手椅之三',
  2456: '基诺的《阿尔刻提斯》',
  2457: '彩绘花环长椅',
  2458: '蓝瓷鎏金铜饰瓶之一',
  2459: '蓝瓷鎏金铜饰瓶之二',
  2460: '翻板写字柜',
  2461: '大理石顶多屉柜',
  2462: '古典瓶饰气压表',
  2463: '古典瓶饰壁钟',
  2464: '康熙孔雀蓝方瓶之一',
  2465: '康熙孔雀蓝方瓶之二',
  2466: '路易十五胸像',
  2467: '绿松石色瓷瓶之一',
  2468: '绿松石色瓷瓶之二',
  2469: '三枝烛台式壁灯之一',
  2470: '三枝烛台式壁灯之二',
  2377: '坐姿战神马尔斯',
  2378: '皮拉内西烛台',
  2379: '奥赛的密涅瓦',
  2380: '路易十四肖像矮柜',
  2381: '亨利四世肖像矮柜',
  2382: '美第奇式斑岩瓶之一',
  2383: '美第奇式斑岩瓶之二',
  2384: '斑岩碗',
  2385: '四足鎏金座',
  2386: '茛苕卷叶饰带残片',
  2387: '胜利女神与花环饰板',
  2388: '花朵卷涡饰带残片',
  2389: '狮鹫与烛台饰板之二',
  2390: '狮鹫与烛台饰板之一',
  2391: '安提诺乌斯',
  2392: '受伤的亚马孙',
  2393: '牛蹄足烛台',
  2394: '三面座烛台',
  2395: '带肖像和戏剧面具的墓坛',
  2396: '坐姿狮鹫额枋',
  2397: '红色双耳盖瓶',
  2398: '绿色卷耳盖瓶',
  2399: '玳瑁镶嵌矮柜之一',
  2400: '玳瑁镶嵌矮柜之二',
  2401: '黄铜与锡镶嵌小柜',
  2402: '锡与玳瑁镶嵌小柜',
  2403: '灰花岗岩柱',
  2404: '非洲大理石柱',
  2405: '厄洛斯与普绪克',
  2406: '岩石上沉睡的爱神',
  2407: '鎏金铜座石柱之一',
  2408: '鎏金铜座石柱之二',
  2409: '科林斯式柱头石柱',
  2410: '斑岩柱',
  2411: '奥蒙公爵白大理石面靠墙桌',
  2412: '奥蒙公爵靠墙桌',
  2413: '花环大镜之一',
  2414: '花环大镜之二',
  2415: '青瓷蛇耳瓶之一',
  2416: '青瓷蛇耳瓶之二',
  2417: '阿波罗小像',
  2418: '羊首双耳瓮',
  2419: '海妖与女牧神双耳香炉',
  2351: '阿邦当城堡大客厅木饰',
  2352: '阿邦当城堡枝形吊灯',
  2353: '阿邦当城堡大客厅壁炉',
  2354: '祭祀与火蜥蜴炉背板',
  2355: '单峰驼座钟',
  2356: '青瓷鎏金铜执壶之一',
  2357: '青瓷鎏金铜执壶之二',
  2358: '玫瑰枝双烛壁灯之一',
  2359: '玫瑰枝双烛壁灯之二',
  2360: '海神尼普顿壁炉柴架',
  2361: '海后安菲特里忒壁炉柴架',
  2362: '大客厅靠墙桌之一',
  2363: '大客厅靠墙桌之二',
  2364: '水晶五枝烛台之一',
  2365: '水晶五枝烛台之二',
  2366: '阿邦当城堡北京厅扶手椅',
  2367: '阿邦当城堡长沙发之一',
  2368: '阿邦当城堡长沙发之二',
  2369: '浅色雕花平背扶手椅之一',
  2370: '浅色雕花平背扶手椅之二',
  2371: '浅色雕花平背扶手椅之三',
  2372: '浅色雕花平背扶手椅之四',
  2373: '花卉镶嵌斜面写字桌',
  2374: '弧背扶手椅之一',
  2375: '弧背扶手椅之三',
  2376: '弧背扶手椅之四',
  2350: '书房中的法国王太子路易',
  2324: '宫殿大厅天顶画',
  2325: '天文学家',
  2326: '魔头像',
  2327: '红漆斗柜',
  2328: '黑漆金花香炉之一',
  2329: '黑漆金花香炉之二',
  2330: '卷叶双足靠墙桌',
  2331: '黑地金花套盆',
  2332: '康庞彩色大理石壁炉',
  2333: '雕花镀金壁镜',
  2334: '翼龙三枝烛台之一',
  2335: '开片瓷双耳瓶',
  2336: '翼龙三枝烛台之二',
  2337: '饮茶图炉背板',
  2338: '簪花女子与鹦鹉炉架',
  2339: '戴帽男子与鹦鹉炉架',
  2340: '中国人物纹炉屏',
  2341: '金漆山水写字桌',
  2342: '舒瓦瑟尔写字桌',
  2343: '黑漆鎏金铜文具盘',
  2344: '棕皮书桌椅',
  2345: '雕花镀金软包扶手椅',
  2346: '花束纹高背扶手椅之一',
  2347: '花束纹高背扶手椅之二',
  2348: '花束纹高背扶手椅之三',
  2349: '花束纹高背扶手椅之四',
  2298: '巴塞罗那的舞会',
  2299: '桑丘·潘沙',
  2300: '堂吉诃德',
  2301: '科罗曼德尔漆斗柜',
  2302: '开片瓷执壶之一',
  2303: '开片瓷执壶之二',
  2304: '龙饰双足靠墙桌',
  2305: '玫瑰枝与童子挂钟',
  2306: '当热府邸壁炉',
  2307: '犀牛座钟',
  2308: '右转的海神炉架',
  2309: '吹海螺的海神炉架',
  2310: '绿地花纹炉屏',
  2311: '十二枝吊灯',
  2312: '曲边镶木写字桌',
  2313: '少女与小鸟纹扶手椅',
  2314: '采花人纹扶手椅',
  2315: '树下人物纹扶手椅',
  2316: '斜倚人物纹扶手椅',
  2317: '高台旁的人物纹扶手椅',
  2318: '树间女子纹靠背椅',
  2319: '梨树下的园丁纹靠背椅',
  2320: '手持火焰的女子纹靠背椅',
  2321: '乐师与小犬纹靠背椅',
  2322: '花树间的人物纹靠背椅',
  2323: '俄耳甫斯与群兽纹靠背椅',
  2272: '天鹅与有翼童子长桌',
  2273: '泉水女神',
  2274: '童子纹烛台',
  2275: '旋卷柱童子烛台',
  2276: '花枝贝壳纹挂钟',
  2277: '双海妖壁托',
  2278: '贝壳与海妖壁托',
  2279: '花钮带盖香炉',
  2280: '带盖香炉',
  2281: '花束五枝壁灯',
  2282: '枝叶五枝壁灯',
  2283: '花篮镶嵌针线桌',
  2284: '白瓷碗与坐像',
  2285: '花卉镶嵌机关桌',
  2286: '四盂书写用具',
  2287: '花篮与动物纹机关桌',
  2288: '卷叶香炉形壁炉陈设',
  2289: '香炉形壁炉陈设',
  2290: '遗迹图小写字桌',
  2291: '黎凡特商人图花插',
  2292: '中国风镶嵌立式写字柜',
  2293: '花果纹双耳瓶',
  2294: '草叶双耳花鸟纹瓶',
  2295: '勃艮第式多用桌',
  2296: '狮形双枝烛台',
  2297: '《公鸡与珍珠》门帘',
  2271: '博洛尼亚犬',
  2244: '狩猎图中国漆面斗柜',
  2245: '双河神花卉座钟',
  2246: '彩花环山水人物纹瓶',
  2247: '繁花地人物纹双耳瓶',
  2248: '萨克森与波兰纹章五枝烛台',
  2249: '丰饶角与女像五枝烛台',
  2250: '海神尼普顿双臂壁灯',
  2251: '特里同双臂壁灯',
  2252: '四季之春',
  2253: '四季之冬',
  2254: '四季之秋',
  2255: '四季之夏',
  2256: '蓝地金格纹瓷面小桌',
  2257: '白色大理石面小桌',
  2258: '蓝白花鸟纹转角柜',
  2259: '浅蓝色藤面椅',
  2260: '日本漆板山水纹斗柜',
  2261: '狄安娜与小爱神挂钟',
  2262: '卷叶三臂壁灯',
  2263: '三枝卷草纹壁灯',
  2264: '执扇女子',
  2265: '小羽管键琴旁的两人',
  2266: '黄衣骑手',
  2267: '采樱桃',
  2268: '红漆双墨水瓶书写具',
  2269: '萨克森瓷像小烛台',
  2270: '鎏金铜枝瓷像烛台',
  2213: '创世钟',
  2214: '双海妖贴金木雕桌座',
  2215: '花蝶纹镶石桌面',
  2216: '维尔马雷－当热府邸书斋护墙板',
  2217: '镂空臂弧形规',
  2218: '乌木平行尺',
  2219: '长式琴形分规',
  2220: '素面琴形分规',
  2221: '短式琴形分规',
  2222: '瓶形柄划针',
  2223: '钥匙印记墨线笔',
  2224: '巴特菲尔德的分规笔夹',
  2225: '双头银笔夹',
  2226: '勒梅尔的比例尺笔夹',
  2227: '银制折叠角尺',
  2228: '舒瓦西的银制比例规',
  2229: '四分之一王尺',
  2230: '银制半王尺',
  2231: '莫里斯的数学仪器套匣',
  2232: '红皮盒数学仪器',
  2233: '棕漆匣数学仪器',
  2234: '比翁的袖珍数学仪器',
  2235: '巴特菲尔德的袖珍绘图仪器',
  2236: '折叠式水平角尺',
  2237: '支架上的玻璃棱镜',
  2238: '银包头蓝玻璃棱镜',
  2239: '银饰磁石',
  2240: '林赛的袖珍单式显微镜',
  2241: '维莱特的袖珍复合显微镜',
  2242: '卡尔佩珀式复合显微镜',
  2243: '马尼的复合显微镜',
  2194: '饰布什拉大法官纹章的挂毯',
  2195: '饰太阳与战利品的窗间毯',
  2196: '卷叶花边战利品窗间毯',
  2197: '红斑岩柱·MR 1084',
  2198: '红斑岩柱·MR 1087',
  2199: '双角耳斑岩盖瓶之二',
  2200: '大型斑岩盖瓶',
  2201: '双角耳斑岩盖瓶之一',
  2202: '路易十四的珠宝箱',
  2203: '路易十四在枫丹白露接见基吉枢机',
  2204: '红斑岩柱·MR 1088',
  2205: '红斑岩柱·MR 1089',
  2206: '埃及红斑岩双耳盖瓶之一',
  2207: '埃及红斑岩双耳盖瓶之二',
  2208: '斑岩圆面桌',
  2209: '朱庇特击败泰坦',
  2210: '日本漆双门柜',
  2211: '法兰西在布汶取得胜利',
  2212: '和平、正义、力量与法律',
  2175: '战神马尔斯门帘挂毯',
  2176: '路易十四肖像',
  2177: '凯旋车门帘挂毯',
  2178: '黄铜地三门矮书柜',
  2179: '玳瑁地三门矮书柜',
  2180: '六足鎏金胡桃木长沙发',
  2181: '饰贝壳纹的平背扶手椅',
  2182: '雕花贴金平背椅',
  2183: '原配皮面的鎏金木扶手椅',
  2184: '绣皮靠背扶手椅',
  2185: '双色金属镶嵌双门柜',
  2186: '饰人像柱的双面厅桌',
  2187: '王室徽记奖章柜',
  2188: '法兰西从路易十八手中接过宪章',
  2189: '帕尔纳索斯山',
  2190: '饰罗马装束路易十四立像的高足柜',
  2191: '饰路易十四立像的黄铜镶嵌高足柜',
  2192: '饰彩木圆章的镶嵌柜',
  2193: '布尔双抽屉斗柜',
  2162: '法律降临人间',
  2163: '秋千',
  2164: '花神的凯旋',
  2165: '托花篮的小爱神',
  2166: '饰法兰西与纳瓦拉纹章和地球仪的大画廊地毯',
  2167: '饰波莫娜浮雕的矮书柜',
  2168: '康庞大理石顶矮书柜',
  2169: '黑金大理石面鎏金靠墙桌',
  2170: '卡拉卡拉胸像',
  2171: '鎏金木雕平背扶手椅',
  2172: '绣皮平背扶手椅',
  2173: '铜纹玳瑁地书桌',
  2174: '玳瑁纹黄铜地书桌',
  2146: '神圣智慧向君王和立法者颁授律法',
  2147: '《忒修斯的故事》之《忒修斯与马拉松公牛》',
  2148: '阿波罗长廊地毯',
  2149: '鎏金铜饰双屉斗柜',
  2150: '猴戏纹斗柜',
  2151: '仿古双耳瓶之一',
  2152: '仿古双耳瓶之二',
  2153: '赫拉克勒斯制服勒耳那水蛇',
  2154: '韦尔热讷书桌',
  2155: '泰雷神父书桌',
  2156: '云上爱神挂钟',
  2157: '玫瑰木贴面斗柜',
  2158: '四角女像书桌',
  2159: '带钟文件架上部',
  2160: '文件柜下座',
  2161: '四足靠墙桌',
  2130: '玛丽·德·美第奇的凯旋',
  2131: '金瓶、鲜花与水果',
  2132: '寒冬',
  2133: '化身酒神的秋季',
  2134: '化身谷物女神的夏季',
  2135: '化身花神的春季',
  2136: '鞑靼骑士盘',
  2137: '瓶花与垂幔纹圆盘',
  2138: '卢森堡公爵纹章花卉盘',
  2139: '花鸟纹梨形瓶',
  2140: '中国风园林图方形果盘',
  2141: '八角壁饰牌',
  2142: '花口高背书写具',
  2143: '曲边盘',
  2144: '中国风人物扁瓶之一',
  2145: '中国风人物扁瓶之二',
  2102: '勒巴·德·蒙塔日宅邸书斋木饰',
  2103: '勒巴·德·蒙塔日宅邸壁炉镜',
  2104: '双涡卷纹镶嵌高脚柜',
  2105: '花篮纹镶嵌高脚柜',
  2106: '戈德龙壁钟',
  2107: '贝尔西贴金靠墙桌',
  2108: '枝叶纹双枝壁灯之一',
  2109: '枝叶纹双枝壁灯之二',
  2110: '持烛童子双枝壁灯之一',
  2111: '持烛童子双枝壁灯之二',
  2112: '吹号的声誉女神八枝吊灯',
  2113: '镶鎏金铜伊万里盖罐之一',
  2114: '镶鎏金铜伊万里盖罐之二',
  2115: '普鲁托劫走普罗塞耳皮娜',
  2116: '意大利喜剧人物炉架一对',
  2117: '蓝地贴金胡桃木炉屏',
  2118: '花纹软包扶手椅之二',
  2119: '花纹软包扶手椅之一',
  2120: '红皮面写字桌',
  2121: '玳瑁镶嵌书写匣',
  2122: '红花天鹅绒扶手椅',
  2123: '青金石嵌饰小桌',
  2124: '蓝角镶钢摆锤落地钟',
  2125: '巴伐利亚选帝侯的带钟写字桌',
  2126: '海豚宝座上的爱神窗间毯之一',
  2127: '海豚宝座上的爱神窗间毯之二',
  2128: '海豚宝座上的爱神窗间毯之三',
  2129: '海豚宝座上的爱神窗间毯之四',
  2082: '维尔马雷－当热宅邸的蓝色护墙板',
  2083: '维尔马雷－当热宅邸的门框与门楣',
  2084: '壁炉上方的乐器纹镜饰',
  2085: '乐器纹壁镜',
  2086: '十枝水晶吊灯',
  2087: '日本漆器十屉柜',
  2088: '两段式躺椅',
  2089: '斜面翻板写字桌',
  2090: '松石蓝镂空香罐',
  2091: '带彩绘小景的香罐',
  2092: '彩鸟纹方形花箱',
  2093: '蓝花边彩鸟纹花箱',
  2094: '左顾的鸽子',
  2095: '右顾的鸽子',
  2096: '双枝壁灯与卷叶',
  2097: '双枝壁灯与花叶',
  2098: '双枝花饰壁灯',
  2099: '双枝贝壳纹壁灯',
  2100: '花鸟五枝烛台',
  2101: '带迈森瓷鸟的五枝烛台',
  2057: '狩猎',
  2058: '垂钓',
  2059: '点心时间',
  2060: '游戏',
  2061: '红褐色大理石壁炉',
  2062: '彩绘木框壁炉镜',
  2063: '铸铁炉背板',
  2064: '花瓶与战利品纹座钟',
  2065: '六方中国瓷瓶',
  2066: '六方中国瓷瓶',
  2067: '三枝鎏金铜壁灯',
  2068: '三枝鎏金铜壁灯',
  2069: '花枝纹壁炉薪架',
  2070: '花枝纹壁炉薪架',
  2071: '十二灯水晶吊灯',
  2072: '大理石面雕花中央桌',
  2073: '劫夺瑞亚·西尔维娅',
  2074: '鎏金木雕托桌',
  2075: '斯特拉斯堡彩陶壁钟',
  2076: '涡卷纹扶手椅',
  2077: '涡卷纹扶手椅',
  2078: '涡卷纹扶手椅',
  2079: '涡卷纹扶手椅',
  2080: '贝壳纹平背扶手椅',
  2081: '贝壳纹平背扶手椅',
  2052: '迈松城堡双扇铁门',
  2053: '粉红花岗岩柱',
  2054: '粉红花岗岩柱',
  2055: '粉红花岗岩柱',
  2056: '粉红花岗岩柱',
  2035: '天顶',
  2036: '带翼狮',
  2037: '咆哮的狮子',
  2038: '坐姿斯芬克斯',
  2039: '卷发石雕头像',
  2040: '夫妻石棺 · 陶床',
  2041: '夫妻石棺 · 双人像',
  2042: '人形骨灰瓮 · 双臂瓮身',
  2043: '人形骨灰瓮 · 女性头像盖',
  2044: '女性头像瓮盖',
  2045: '男性头像瓮盖',
  2046: '仰面女性头像瓮盖',
  2047: '舞蹈图石棺浮雕',
  2048: '房屋形骨灰瓮 · 瓮身',
  2049: '房屋形骨灰瓮 · 屋顶盖',
  2050: '卧榻形骨灰瓮 · 瓮身',
  2051: '卧榻形骨灰瓮 · 女性卧像盖',
  2029: '鸟 · 中央画',
  2030: '鸟 · 黑翼与叶片',
  2031: '鸟 · 蓝翼与白色剪影',
  2032: '青铜宝座',
  2033: '鸟纹青铜扁壶',
  2034: '凸点纹高足铜桶',
  2017: '希波墨涅斯与阿塔兰忒的赛跑',
  2018: '末底改的凯旋',
  2019: '末底改拒拜哈曼',
  2020: '以斯帖昏厥',
  2021: '阿里阿德涅像残件',
  2022: '饰月桂与萨堤尔的调酒器',
  2023: '狮首圆饰双耳罐',
  2024: '狮首流带盖提梁罐',
  2025: '女子半身像檐饰',
  2026: '棕榈叶卷涡纹檐饰',
  2027: '戈耳工面具檐饰',
  2028: '莲花上方的女子头像檐饰',
  2014: '荷马的神化',
  2015: '荷马的故乡与缪斯',
  2016: '荷马史诗八景',
  2007: '朱庇特将烈火交给维苏威',
  2008: '古代日常生活十一景',
  2009: '钟形裙彩绘女俑',
  2010: '双牛犁田陶塑',
  2011: '揉面的女子与乐师',
  2012: '双手抱头的哀悼女子',
  2013: '裹披衣的塔纳格拉女子',
  1999: '帕耳忒诺佩的宁芙前往塞纳河畔',
  2000: '古代生活八景',
  2001: '饰斯库拉形象的陶壶',
  2002: '饰戈耳工面具的陶壶',
  2003: '女子头像形酒壶',
  2004: '带环柄的亚马孙女子',
  2005: '花瓣纹陶蛋',
  2006: '梭形陶器，可能用来盛放游戏用的距骨',
  1978: '西布莉庇护维苏威火山下的四座城镇',
  1979: '科学与美术向守护神致敬',
  1980: '蹲姿阿佛洛狄忒',
  1981: '提起披风的阿佛洛狄忒',
  1982: '高座上的阿佛洛狄忒',
  1983: '女子形酒壶',
  1984: '裹披风的女子',
  1985: '戴城墙冠的堤喀',
  1986: '岩石上的厄洛斯',
  1987: '阿佛洛狄忒躯干',
  1988: '双耳罐旁的阿佛洛狄忒',
  1989: '医神阿斯克勒庇俄斯',
  1990: '倒立的杂技艺人',
  1991: '手持响板的舞者',
  1992: '击鼓的舞者',
  1993: '披巾舞者',
  1994: '弹奏潘杜拉琴的乐师',
  1995: '三脚桌上的小爱神',
  1996: '提篮者与舞蹈队列',
  1997: '弹竖琴的猴子',
  1998: '陶制管风琴模型',
  1974: '格罗天顶画',
  1975: '女神与丰饶角',
  1976: '厄洛斯与普绪刻',
  1977: '贝内文托头像',
  1960: '皮科天顶画',
  1961: '古代艺术八景',
  ...Object.fromEntries(Array.from({ length: 12 }, (_, i) => [1962 + i, '藏品尺寸与馆藏图像截面'])),
  1929: '约瑟天顶画',
  1930: '檐口十一幅灰调画',
  ...Object.fromEntries(Array.from({ length: 29 }, (_, i) => [1931 + i, '实测尺寸与馆藏图像截面'])),
  ...Object.fromEntries(Array.from({ length: 11 }, (_, i) => [1918 + i, '3 号柜 · 实测尺寸与边缘轮廓'])),
  1902: '韦尔内天顶画',
  1903: '檐口八幅灰调画',
  ...Object.fromEntries(Array.from({ length: 14 }, (_, i) => [1904 + i, '实测尺寸与多视图截面'])),
  1885: '花岗岩胸像与背柱',
  1886: '天顶画',
  1887: '檐口六幅灰调画',
  ...Object.fromEntries(
    Array.from({ length: 14 }, (_, i) => [
      1888 + i,
      i >= 4 && i <= 7 ? '釉砂陶器旋转曲面' : '柜内石雕轮廓与曲面',
    ]),
  ),
  1874: '悬挂柱头',
  1875: '玻璃柜内石碑',
  1876: '三面石壁与铭文',
  1877: '玻璃展台内神庙模型',
  1878: '头像轮廓与曲面',
  1879: '花岗岩群像与基座',
  1880: '双门柱与内外刻面',
  1881: '卧狮与台座截面',
  1882: '花岗岩狮身人面像与棱台',
  1883: '大理石胸像曲面',
  1884: '悬挂装置 · 128 根铝管',
}
function asset(id, path) {
  if (!photos[id] && existsSync(path)) photos[id] = path
  return id
}
for (const w of works) {
  const z = w.zone || states
  const v = lookup.get(w.ark)
  const old = v && archive.places[v.ref]
  const info = catalogue[w.ark]
  const scenes = []
  for (const [file, title, credit, source, points = []] of [
    [z.id, ['展厅实景'], z.credit, z.img, pins[z.id]],
    ...(wallViews[z.id] || wallViews[code(z)] || []),
  ]) {
    const pin = points.find((p) => p[0] === w.id)
    if (
      !pin &&
      file !== z.id &&
      !(w.grille && file === 'chapelle600') &&
      !(w.columnSet && file === 'horloge600')
    )
      continue
    asset(file, 'public/rooms/' + file + '.jpg')
    if (photos[file])
      scenes.push({
        file,
        title: title[0],
        credit,
        source,
        pin: pin?.slice(1),
      })
  }
  for (const view of w.other || [])
    scenes.push({
      file: asset(view.file, 'public/art/' + view.file + 's.jpg'),
      title: view.label[0],
      credit: view.credit,
      source: view.source,
    })
  if ([654, 655].includes(w.id))
    scenes.push({
      file: asset('lion' + w.id, 'public/art/' + w.id + '-fronts.jpg'),
      title: '石狮正面 · 2016',
      credit: 'Darafsh · CC BY-SA 3.0',
      source:
        'https://commons.wikimedia.org/wiki/File:Statue_de_lion-gardien%2C_SB_' +
        (w.id === 654 ? '98_%281144' : '99_%281103') +
        '%29.jpg',
    })
  const [link, note] = evidence(w, zh) || []
  const vector = (a) => a.map((x) => Number(x.toFixed(3))).join('，')
  records.push({
    id: w.id,
    ark: w.ark,
    title: w.title,
    artist: w.artist,
    inv: w.inv,
    preview: asset('w' + w.id, 'public/art/' + w.id + 's.jpg'),
    reverse: w.reverse && {
      file: asset('w' + w.id + 'r', 'public/art/' + w.id + 'rs.jpg'),
      title: '作品背面',
      credit: w.reverse.credit + ' · ' + w.lic,
      source: w.reverse.source,
    },
    source: w.source,
    credit: w.credit + ' · ' + w.lic,
    scenes: scenes.sort((a, b) => Number(!!b.pin) - Number(!!a.pin)),
    zone: w.columnSet || w.midi ? label(z)[0] : code(z),
    label: wings[z.wing][0] + ' · ' + visitorLevel(z) + ' 层 · ' + code(z) + ' · ' + label(z)[0],
    info,
    former: old?.location,
    previousDate: v?.modified,
    oldDims: v?.dims.map(([key, value]) => key + ' ' + value).join(' · '),
    changed: old && info.room !== old.room,
    description: placement(w, zh),
    link,
    note,
    installed: !!w.wall,
    kind: !w.wall
      ? '仅有图录'
      : temple[w.id] ||
        (w.lower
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
                ? '双柱共用展位'
                : w.id === 1428
                  ? '斑岩浴盆'
                  : '实景与馆图截面'
              : w.sculpture
                ? '实景定位与馆图截面'
                : w.atelier
                  ? '石器与圆雕柜'
                  : w.wood
                    ? '木工柜实景图内定位'
                    : w.craft
                      ? '材料与工艺'
                      : w.scribe
                        ? '文字与书吏'
                        : w.field
                          ? '农事展厅与墓祭室'
                          : w.nile
                            ? '尼罗河船模与壁柜'
                            : w.crypt
                              ? '狮身像、吉萨浮雕和石碑'
                              : w.melos
                                ? '中央基座、端墙壁龛与侧展台'
                                : w.athena
                                  ? '第一展台与北墙雕像'
                                  : w.lagide
                                    ? '实景定位与祭坛环带'
                                    : w.pergamon
                                      ? '双向实景与器腹环带'
                                      : w.aigai
                                        ? '双向实景与石构件测量'
                                        : w.apulia
                                          ? '实景层位与器物剖面'
                                          : w.monument
                                            ? '馆图截面与双向厅照'
                                            : w.attic
                                              ? '馆图轮廓与立体展柜'
                                              : w.caryatid
                                                ? w.diameter
                                                  ? '器物与圆座剖面'
                                                  : '馆图与雕像截面'
                                                : w.greek
                                                  ? w.lunette
                                                    ? '拱框半圆画'
                                                    : w.ceiling
                                                      ? '弧面天顶画'
                                                      : w.mount === 'head'
                                                        ? '多视角头像'
                                                        : w.mount === 'cup'
                                                          ? '旋转体陶器'
                                                          : '石雕残片截面'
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
                                                            ? [402, 414, 416, 459, 460].includes(w.id)
                                                              ? '翼牛截面'
                                                              : w.id === 450
                                                                ? '祭坛'
                                                                : '墙面浮雕'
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
                                                                  : w.apollo && !w.ceiling
                                                                    ? w.gate
                                                                      ? '锻铁门'
                                                                      : '挂毯'
                                                                    : w.ceiling
                                                                      ? '天顶画'
                                                                      : w.radius
                                                                        ? w.susa || w.bust
                                                                          ? '多面照片截面近似'
                                                                          : '雕塑轮廓'
                                                                        : w.slab
                                                                          ? '浮雕正面'
                                                                          : w.fresco
                                                                            ? '壁画'
                                                                            : '挂画'),
    origin: z === states ? '711 厅局部原点' : '分层图左上角',
    coordinates: w.wall ? vector([w.x, w.y, w.z]) : '',
    angle: w.wall ? w.angle.toFixed(4) : '',
    pose: w.view ? vector(w.view) : '',
    dimensions: temple[w.id]
      ? [
          ['高', w.height],
          ['长', w.length],
          ['宽', w.width],
          ['深', w.depth],
          ['厚', w.thickness],
          ['直径', w.diameter],
        ]
          .filter(([, value]) => value)
          .map(([name, value]) => name + ' ' + value)
          .join(' × ')
      : [w.height || w.length, w.width, w.depth].filter(Boolean).join(' × '),
    file: w.amun
      ? 'src/rooms/amun/amun.js · src/rooms/amun/amunScene.js · src/rooms/amun/amunSculpture.js'
      : w.salt
        ? 'src/rooms/salt/salt.js · src/rooms/salt/saltScene.js · src/rooms/salt/saltSculpture.js'
        : w.amarna
          ? 'src/rooms/amarna/amarna.js · src/rooms/amarna/amarnaScene.js · src/rooms/amarna/amarnaSculpture.js'
          : w.earlyNew
            ? 'src/rooms/earlyNewKingdom/earlyNewKingdom.js · src/rooms/earlyNewKingdom/earlyNewScene.js · src/rooms/earlyNewKingdom/earlyNewSculpture.js'
            : w.middle
              ? 'src/rooms/middleKingdom/middleKingdom.js · src/rooms/middleKingdom/middleScene.js · src/rooms/middleKingdom/middleSculpture.js'
              : w.kingdom
                ? 'src/rooms/oldKingdom/oldKingdom.js · src/rooms/oldKingdom/kingdomScene.js · src/rooms/oldKingdom/kingdomSculpture.js'
                : w.thinite
                  ? 'src/rooms/thinite/thinite.js · src/rooms/thinite/thiniteScene.js'
                  : w.naqada
                    ? 'src/rooms/naqada/naqada.js · src/rooms/naqada/naqadaScene.js'
                    : w.marie632
                      ? 'src/rooms/marie632/marie632.js · src/rooms/marie632/marie632Scene.js'
                      : w.louisXVI
                        ? 'src/rooms/louis/louisXVI.js · src/rooms/louis/louisXVIScene.js'
                        : w.turkish
                          ? 'src/rooms/turkish/turkish.js · src/rooms/turkish/turkishScene.js'
                          : w.grog
                            ? 'src/rooms/grog/grog.js · src/rooms/grog/grogScene.js'
                            : w.boudoir
                              ? 'src/rooms/boudoir/boudoir.js · src/rooms/boudoir/boudoirScene.js'
                              : w.antoinette
                                ? 'src/rooms/antoinette/antoinette.js · src/rooms/antoinette/antoinetteScene.js'
                                : w.weill
                                  ? 'src/rooms/weill/weill.js · src/rooms/weill/weillScene.js'
                                  : w.guerrand
                                    ? 'src/rooms/guerrand/guerrand.js · src/rooms/guerrand/guerrandScene.js'
                                    : w.auguste
                                      ? 'src/rooms/auguste/auguste.js · src/rooms/auguste/augusteScene.js'
                                      : w.schlichting
                                        ? 'src/rooms/schlichting/schlichting.js · src/rooms/schlichting/schlichtingScene.js'
                                        : w.chevreuse
                                          ? 'src/rooms/chevreuse/chevreuse.js · src/rooms/chevreuse/chevreuseScene.js'
                                          : w.luynes
                                            ? 'src/rooms/luynes/luynes.js · src/rooms/luynes/luynesScene.js'
                                            : w.riahiTea
                                              ? 'src/rooms/tea/tea.js · src/rooms/tea/teaScene.js'
                                              : w.porcelain
                                                ? 'src/rooms/porcelain/porcelain.js · src/rooms/porcelain/porcelainScene.js · src/rooms/porcelain/porcelainObjects.js'
                                                : w.breteuil
                                                  ? 'src/rooms/breteuil/breteuil.js · src/rooms/breteuil/breteuilScene.js · src/rooms/breteuil/breteuilObjects.js · src/rooms/breteuil/breteuilPlan.js'
                                                  : w.rothschild
                                                    ? 'src/rooms/rothschild/rothschild.js · src/rooms/rothschild/rothschildScene.js · src/rooms/rothschild/rothschildObjects.js · src/rooms/rothschild/rothschildPlan.js'
                                                    : w.piranesi
                                                      ? 'src/rooms/piranesi/piranesi.js · src/rooms/piranesi/piranesiScene.js · src/rooms/piranesi/piranesiObjects.js · src/rooms/piranesi/piranesiPlan.js'
                                                      : w.abondant
                                                        ? 'src/rooms/abondant/abondant.js · src/rooms/abondant/abondantScene.js · src/rooms/abondant/abondantObjects.js · src/rooms/abondant/abondantPlan.js'
                                                        : w.louis614
                                                          ? 'src/rooms/louis614/louis614.js · src/rooms/louis614/louis614Scene.js · src/rooms/louis614/louis614Finish.js'
                                                          : w.cabinet613
                                                            ? 'src/rooms/cabinet613/cabinet613.js · src/rooms/cabinet613/cabinet613Scene.js · src/rooms/cabinet613/cabinet613Objects.js'
                                                            : w.green612
                                                              ? 'src/rooms/green612/green612.js · src/rooms/green612/green612Scene.js · src/rooms/green612/green612Objects.js'
                                                              : w.oeben
                                                                ? 'src/rooms/oeben/oeben.js · src/rooms/oeben/oebenScene.js · src/rooms/oeben/oebenObjects.js'
                                                                : w.queen610
                                                                  ? 'src/rooms/queen610/queen610.js · src/rooms/queen610/queen610Scene.js · src/rooms/queen610/queen610Objects.js'
                                                                  : w.landau
                                                                    ? 'src/rooms/landau/landau.js · src/rooms/landau/landauScene.js · src/rooms/landau/landauObjects.js'
                                                                    : w.histoire
                                                                      ? 'src/rooms/histoire/histoire.js · src/rooms/histoire/histoireScene.js · src/rooms/histoire/histoireObjects.js'
                                                                      : w.louis
                                                                        ? 'src/rooms/louis/louis.js · src/rooms/louis/louisScene.js · src/rooms/louis/louisObjects.js'
                                                                        : w.bavaria
                                                                          ? 'src/rooms/bavaria/bavaria.js · src/rooms/bavaria/bavariaScene.js · src/rooms/bavaria/bavariaObjects.js'
                                                                          : w.cressent
                                                                            ? 'src/rooms/cressent/cressent.js · src/rooms/cressent/cressentScene.js · src/rooms/cressent/cressentObjects.js'
                                                                            : w.niarchos
                                                                              ? 'src/rooms/niarchos/niarchos.js · src/rooms/niarchos/niarchosScene.js · src/rooms/niarchos/niarchosObjects.js'
                                                                              : w.chagoury
                                                                                ? 'src/rooms/chagoury/chagoury.js · src/rooms/chagoury/chagouryScene.js · src/rooms/chagoury/chagouryObjects.js'
                                                                                : w.dange
                                                                                  ? 'src/rooms/dange/dange.js · src/rooms/dange/dangeScene.js · src/rooms/dange/dangeObjects.js'
                                                                                  : w.camondo
                                                                                    ? 'src/rooms/camondo/camondo.js · src/rooms/camondo/camondoScene.js · src/rooms/camondo/camondoObjects.js'
                                                                                    : w.pavillon
                                                                                      ? 'src/rooms/pavillon/pavillon.js · src/rooms/pavillon/pavillonScene.js · src/rooms/pavillon/pavillonObjects.js'
                                                                                      : w.seances
                                                                                        ? 'src/rooms/seances/seances.js · src/rooms/seances/seancesScene.js · src/rooms/seances/seancesObjects.js'
                                                                                        : w.henri
                                                                                          ? 'src/rooms/henri/henri.js · src/rooms/henri/henriScene.js · src/rooms/henri/henriObjects.js'
                                                                                          : w.etruria
                                                                                            ? 'src/rooms/etruria/etruria.js · src/rooms/etruria/etruriaScene.js · src/rooms/etruria/etruriaObjects.js'
                                                                                            : w.clarac
                                                                                              ? 'src/rooms/clarac/clarac.js · src/rooms/clarac/claracScene.js · src/rooms/clarac/claracObjects.js'
                                                                                              : w.heim
                                                                                                ? 'src/rooms/heim/heim.js · src/rooms/heim/heimScene.js · src/rooms/heim/heimObjects.js'
                                                                                                : w.meynier
                                                                                                  ? 'src/rooms/meynier/meynier.js · src/rooms/meynier/meynierScene.js · src/rooms/meynier/meynierObjects.js'
                                                                                                  : w.myrina
                                                                                                    ? 'src/rooms/myrina/myrina.js · src/rooms/myrina/myrinaScene.js · src/rooms/myrina/myrinaObjects.js'
                                                                                                    : w.columns
                                                                                                      ? 'src/rooms/columns/columns.js · src/rooms/columns/columnsScene.js · src/rooms/columns/columnsObjects.js'
                                                                                                      : w.picot
                                                                                                        ? 'src/rooms/picot/picot.js · src/rooms/picot/picotScene.js · src/rooms/picot/picotObjects.js'
                                                                                                        : w.joseph
                                                                                                          ? 'src/rooms/joseph/joseph.js · src/rooms/joseph/josephScene.js · src/rooms/joseph/josephObjects.js'
                                                                                                          : w.vernet
                                                                                                            ? 'src/rooms/vernet/vernet.js · src/rooms/vernet/vernetScene.js · src/rooms/vernet/vernetObjects.js'
                                                                                                            : w.ramesside
                                                                                                              ? 'src/rooms/ramesside/ramesside.js · src/rooms/ramesside/ramessideScene.js · src/rooms/ramesside/ramessideObjects.js'
                                                                                                              : w.midi
                                                                                                                ? 'src/rooms/midi/midi.js · src/rooms/midi/midiScene.js · src/rooms/midi/midiObjects.js'
                                                                                                                : w.northCourt
                                                                                                                  ? 'src/rooms/northCourt/northCourt.js · src/rooms/northCourt/northCourtScene.js · src/rooms/northCourt/northCourtObjects.js'
                                                                                                                  : w.chapel
                                                                                                                    ? 'src/rooms/chapels/chapels.js · src/rooms/chapels/chapelScene.js'
                                                                                                                    : w.italian ||
                                                                                                                        w.n ===
                                                                                                                          '717' ||
                                                                                                                        (w.n ===
                                                                                                                          '718' &&
                                                                                                                          w.id >=
                                                                                                                            1595)
                                                                                                                      ? 'src/rooms/italian/italian.js · src/rooms/italian/italianScene.js'
                                                                                                                      : w.n ===
                                                                                                                          '719'
                                                                                                                        ? 'src/rooms/goya/goya.js · src/rooms/goya/goyaScene.js'
                                                                                                                        : w.lower
                                                                                                                          ? 'src/rooms/lower/lower.js · src/rooms/lower/lowerScene.js · src/rooms/lower/lowerProfiles.json'
                                                                                                                          : w.michel
                                                                                                                            ? 'src/rooms/michel/michel.js · src/rooms/michel/michelScene.js · src/rooms/michel/michelProfiles.json'
                                                                                                                            : w.manege
                                                                                                                              ? 'src/rooms/manege/manege.js · src/rooms/manege/manegeScene.js · src/rooms/manege/manegeProfiles.json'
                                                                                                                              : w.sculpture
                                                                                                                                ? 'src/rooms/thorvaldsen/thorvaldsen.js · src/shared/sculptureMesh.js · src/shared/sculptureRooms.js'
                                                                                                                                : w.atelier
                                                                                                                                  ? 'src/rooms/crafts/atelier.js · src/rooms/crafts/atelierArt.json · src/rooms/crafts/atelierObjects.js · src/rooms/crafts/craftScene.js'
                                                                                                                                  : w.wood
                                                                                                                                    ? 'src/rooms/crafts/wood.js · src/rooms/crafts/woodArt.json · src/rooms/crafts/craftScene.js'
                                                                                                                                    : w.craft
                                                                                                                                      ? 'src/rooms/crafts/crafts.js · src/rooms/crafts/craftScene.js · src/rooms/crafts/craftObjects.js'
                                                                                                                                      : w.scribe
                                                                                                                                        ? 'src/rooms/scribes/scribes.js · src/rooms/scribes/scribeScene.js · src/rooms/scribes/scribeObjects.js'
                                                                                                                                        : w.field
                                                                                                                                          ? 'src/rooms/fields/fields.js · src/rooms/fields/fieldsScene.js · src/rooms/fields/fieldsObjects.js'
                                                                                                                                          : w.nile
                                                                                                                                            ? 'src/rooms/nile/nile.js · src/rooms/nile/nileScene.js · src/rooms/nile/nileObjects.js'
                                                                                                                                            : w.crypt
                                                                                                                                              ? 'src/rooms/crypt/crypt.js · src/rooms/crypt/cryptScene.js · src/rooms/crypt/cryptObjects.js'
                                                                                                                                              : w.melos
                                                                                                                                                ? 'src/rooms/melos/melos.js · src/rooms/melos/melosScene.js · src/rooms/melos/melosProfiles.json'
                                                                                                                                                : w.athena
                                                                                                                                                  ? 'src/rooms/athena/athena.js · src/rooms/athena/athenaScene.js · src/rooms/athena/athenaProfiles.json'
                                                                                                                                                  : w.lagide
                                                                                                                                                    ? 'src/rooms/lagide/lagide.js · src/rooms/lagide/lagideScene.js · src/rooms/lagide/lagideObjects.js'
                                                                                                                                                    : w.pergamon
                                                                                                                                                      ? 'src/rooms/pergamon/pergamon.js · src/rooms/pergamon/pergamonScene.js · src/rooms/pergamon/pergamonObjects.js'
                                                                                                                                                      : w.aigai
                                                                                                                                                        ? 'src/rooms/aigai/aigai.js · src/rooms/aigai/aigaiScene.js · src/rooms/aigai/aigaiObjects.js'
                                                                                                                                                        : w.apulia
                                                                                                                                                          ? 'src/rooms/apulia/apulia.js · src/rooms/apulia/apuliaScene.js · src/rooms/apulia/apuliaProfiles.json'
                                                                                                                                                          : w.monument
                                                                                                                                                            ? 'src/rooms/monuments/monuments.js · src/rooms/monuments/monumentScene.js · src/rooms/monuments/monumentProfiles.json · src/rooms/graveRelief/graveRelief.js'
                                                                                                                                                            : w.attic
                                                                                                                                                              ? 'src/rooms/attic/attic.js · src/rooms/attic/atticScene.js'
                                                                                                                                                              : w.caryatid
                                                                                                                                                                ? 'src/rooms/caryatids/caryatids.js · src/rooms/caryatids/caryatidsScene.js · src/shared/sculptureMesh.js'
                                                                                                                                                                : w.greek
                                                                                                                                                                  ? 'src/rooms/greek/greek.js · src/rooms/greek/greekObjects.js · src/rooms/greek/greekScene.js'
                                                                                                                                                                  : w.mars
                                                                                                                                                                    ? 'src/rooms/mars/mars.js · src/rooms/mars/marsScene.js'
                                                                                                                                                                    : w.glass
                                                                                                                                                                      ? 'src/rooms/glass/glass.js · src/rooms/glass/glassScene.js'
                                                                                                                                                                      : w.sept
                                                                                                                                                                        ? 'src/rooms/sept/sept.js · src/rooms/sept/septScene.js'
                                                                                                                                                                        : w.east
                                                                                                                                                                          ? 'src/rooms/east/east.js · src/rooms/east/eastScene.js'
                                                                                                                                                                          : w.west
                                                                                                                                                                            ? 'src/rooms/west/west.js · src/rooms/west/westScene.js'
                                                                                                                                                                            : w.grande
                                                                                                                                                                              ? 'src/rooms/grande/grande.js · src/rooms/grande/grandeScene.js'
                                                                                                                                                                              : w.portraitBay
                                                                                                                                                                                ? 'src/rooms/cabinet/cabinetGallery.js · src/rooms/cabinet/cabinetScene.js'
                                                                                                                                                                                : w.redWall
                                                                                                                                                                                  ? 'src/rooms/redGallery/redGallery.js · src/rooms/redGallery/redScene.js'
                                                                                                                                                                                  : w.carre
                                                                                                                                                                                    ? 'src/rooms/carre/carre.js · src/rooms/carre/carreScene.js'
                                                                                                                                                                                    : w.rotunda
                                                                                                                                                                                      ? 'src/rooms/rotunda/rotunda.js · src/rooms/rotunda/rotundaScene.js'
                                                                                                                                                                                      : w.babylon
                                                                                                                                                                                        ? 'src/rooms/babylon/babylon.js · src/rooms/babylon/babylonScene.js'
                                                                                                                                                                                        : w.akkad
                                                                                                                                                                                          ? 'src/rooms/akkad/akkad.js · src/rooms/akkad/akkadScene.js'
                                                                                                                                                                                          : w.court
                                                                                                                                                                                            ? 'src/rooms/khorsabad/khorsabad.js · src/rooms/khorsabad/khorsabadScene.js'
                                                                                                                                                                                            : w.assyria
                                                                                                                                                                                              ? 'src/rooms/assyria/assyria.js · src/rooms/assyria/assyriaScene.js'
                                                                                                                                                                                              : w.stele
                                                                                                                                                                                                ? 'src/rooms/girsu/girsu.js · src/rooms/girsu/girsuScene.js'
                                                                                                                                                                                                : w.susa
                                                                                                                                                                                                  ? 'src/rooms/susa/susa.js · src/rooms/susa/susaScene.js'
                                                                                                                                                                                                  : w.apollo
                                                                                                                                                                                                    ? 'src/rooms/apollo/apollo.js'
                                                                                                                                                                                                    : z ===
                                                                                                                                                                                                        states
                                                                                                                                                                                                      ? 'src/catalog/gallery.js'
                                                                                                                                                                                                      : z.n ===
                                                                                                                                                                                                          '801'
                                                                                                                                                                                                        ? 'src/rooms/medici/medici.js'
                                                                                                                                                                                                        : 'src/catalog/collection.js',
  })
}
const ebih = records.find((w) => w.id === 304)
ebih.kind = '正面、侧面与背面截面近似'
ebih.file = 'src/rooms/mari/mari.js'
ebih.scenes.push({
  file: asset('mari-side', 'public/art/304side.jpg'),
  title: '馆方侧面',
  credit: '© 2011 Musée du Louvre, Dist. GrandPalaisRmn / Raphaël Chipault',
  source: 'https://collections.louvre.fr/media/cache/large/0000000021/0000120528/0000215625_OG.JPG',
})
ebih.scenes.push({
  file: asset('mari-back', 'public/views/cl010120528-14.jpg'),
  title: '馆方背面',
  credit: '© 2009 Musée du Louvre, Dist. GrandPalaisRmn / Raphaël Chipault',
  source: 'https://collections.louvre.fr/media/cache/large/0000000021/0000120528/0000215621_OG.JPG',
})
for (const c of cabinets)
  for (const w of c.items) {
    const z = c.zone,
      shot = w.detail || c,
      o = lookup.get(w.ark),
      p = archive.places[o.ref]
    const [url, credit] = o.images[images[w.ark][2] || 0]
    const vector = (a) => a.map((x) => x.toFixed(3)).join('，')
    records.push({
      id: c.id + '-' + (1 + c.items.indexOf(w)),
      ark: w.ark,
      title: w.title,
      artist: [],
      inv: o.inv,
      preview: asset(w.ark, 'public/objects/' + w.ark + '.jpg'),
      source: 'https://collections.louvre.fr/media/cache/' + url,
      credit,
      scenes: [
        {
          file: asset(shot.photo, 'public' + shot.photo),
          title: '展柜实景',
          credit: shot.credit,
          source: caseSource(shot, w),
          pin: [w.mark[0] / 11, (w.mark[1] * 100) / shot.imageHeight],
        },
        ...(c.ref === 1298 && !c.back
          ? [{
              file: asset('/rooms/susa-2.jpg', 'public/rooms/susa-2.jpg'),
              title: '2017 年全柜对照',
              credit: 'Rama · CC BY-SA 3.0 FR',
              source: 'https://commons.wikimedia.org/wiki/File:Display_2_room_231-P5280650.jpg',
            }]
          : []),
      ],
      zone: code(z),
      label: wings[z.wing][0] + ' · 0 层 · ' + code(z) + ' · ' + c.title[0],
      info: latest[w.ark],
      changed: !sameCase(c, latest[w.ark]),
      former: p.location,
      previousDate: o.modified,
      description:
        '厅照上的点位（像素） ' +
        vector(w.mark.slice(0, 2).map((v) => (v * (shot.imageWidth || 2200)) / 1100)),
      oldDims: o.dims.map((pair) => pair.join(' ')).join(' · '),
      link:
        shot.secondSource && (c.number === 5 ? w.mark[1] > c.imageHeight / 2 : w.mark[0] > 675)
          ? shot.secondSource
          : caseSource(shot, w),
      note: caseEvidence(c, w),
      installed: true,
      kind: w.shape ? '柜内单件轮廓模型' : '展柜内图像',
      origin: [1297,1394,1444,1327,1296,1367,1298,1272].includes(c.ref) ? '分层图左上角，单件瞄准中心' : w.shape ? '分层图左上角，单件正面' : '分层图左上角，表面投影',
      coordinates: vector([w.x, w.y, w.z]),
      angle: c.angle.toFixed(4),
      pose: vector(w.view),
      file:
        c.zone.n === '227'
          ? 'src/rooms/babylon/babylon.js · src/catalog/caseReadings.json'
          : c.zone.n === '228'
            ? 'src/rooms/akkad/akkad.js · src/catalog/caseReadings.json'
            : c.zone.n === '230'
              ? 'src/rooms/assyria/assyria.js · src/catalog/caseReadings.json'
              : c.ref === 1272
                ? 'src/rooms/susa/susaBurial.js · src/rooms/susa/burialVessels.js · src/rooms/susa/burialFinds.js · src/rooms/susa/burialDisplay.js · src/catalog/caseReadings.json'
              : c.ref === 1298
                ? 'src/rooms/susa/susaHoard.js · src/rooms/susa/hoardSolids.js · src/rooms/susa/hoardDisplay.js · src/catalog/caseReadings.json'
              : c.ref === 1367
                ? 'src/rooms/susa/susaTemple.js · src/rooms/susa-region/templeSolids.js · src/rooms/susa-region/templeDisplay.js · src/catalog/caseReadings.json'
              : c.ref === 1296
                ? 'src/rooms/susa/susaDaily.js · src/rooms/susa-region/dailySolids.js · src/rooms/susa-region/dailyOrnaments.js · src/catalog/caseReadings.json'
              : c.ref === 1327
                ? 'src/rooms/susa/susaAccounts.js · src/rooms/susa-region/accountSolids.js · src/rooms/susa-region/accountGroups.js · src/catalog/caseReadings.json'
              : c.ref === 1444
                ? 'src/rooms/susa-region/susianaPlain.js · src/rooms/susa-region/plainSolids.js · src/rooms/susa/susaObjects.js · src/catalog/caseReadings.json'
              : c.ref === 1394
                ? 'src/rooms/susa-region/sialk.js · src/rooms/susa/susaObjects.js · src/catalog/caseReadings.json'
              : c.ref === 1297
                ? 'src/rooms/susa/susaIsland.js · src/rooms/susa/susaObjects.js · src/catalog/caseReadings.json'
                : c.ref === 1292
                ? 'src/rooms/girsu/girsu.js · src/rooms/girsu/girsuScene.js'
                : w.shape
                  ? 'src/rooms/carthage/carthage.js · src/catalog/caseReadings.json'
                  : 'src/shared/cabinets.js · src/catalog/caseReadings.json',
    })
  }
const page = readFileSync('scripts/maintenance.html', 'utf8')
// As in the main offline guide, the binary parts use a one-byte encoding.
// Use character references in markup and UTF-16 escapes in JS. Keep the
// repeated catalogue fields together in a single UTF-8 gzip stream.
const markup = (text) => text.replace(/[^\x00-\x7f]/gu, (c) => '&#' + c.codePointAt(0) + ';')
const script = (text) =>
  text.replace(/[^\x00-\x7f]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))
const encoded = bundleModule(Buffer.from(JSON.stringify({ records })))
const [head, tail] = page.split('<!--__PHOTOS__-->')
if (!head.includes('charset="utf-8"') || !head.includes('/*__RECORDS__*/') || !tail)
  throw Error('Missing review template markers')
const before = markup(head.replace('charset="utf-8"', 'charset="windows-1252"')).replace(
  '/*__RECORDS__*/',
  () => encoded,
)
const after = script(tail)
// Bound the images embedded in the standalone reviewer, retaining the
// originals for the tour, evidence links and photographic comparisons.
// Percent-based pins are independent of the preview resolution.
function reviewerImage(path) {
  const room = path.startsWith('public/rooms/')
  const original = readFileSync(path)
  // Keep the source if it is smaller. Builds without a WebP delegate
  // can still generate bounded previews with the JPEG delegate.
  for (const codec of ['webp', 'jpg']) {
    const thumb = spawnSync(
      'convert',
      [
        path,
        '-auto-orient',
        '-thumbnail',
        room ? '1500x1500>' : '480x480>',
        '-strip',
        '-quality',
        codec === 'webp' ? (room ? '82' : '78') : room ? '86' : '84',
        codec + ':-',
      ],
      { maxBuffer: 4 * 1024 * 1024 },
    )
    if (thumb.status !== 0 || !(thumb.stdout?.length > 1024)) continue
    return thumb.stdout.length < original.length ? thumb.stdout : original
  }
  return original
}
// Optional compact edition. Only the review page uses these thumbnails.
function avifPreviews(compact) {
  const paths = Object.values(photos)
  const args = ['scripts/review_previews.py']
  if (compact) args.push('--compact')
  const result = spawnSync('python3', args, {
    input: JSON.stringify(paths),
    stdio: ['pipe', 'pipe', 'inherit'],
    maxBuffer: 192 * 1024 * 1024,
  })
  if (result.status !== 0) throw result.error || Error('Failed to build AVIF previews')
  const data = result.stdout
  const map = new Map()
  let i = 0
  for (const path of paths) {
    const n = data.readUInt32LE(i)
    i += 4
    if (n > 0) {
      const bytes = data.subarray(i, i + n)
      if (bytes.toString('ascii', 4, 12) !== 'ftypavif') throw Error('Bad AVIF preview for ' + path)
      map.set(path, bytes)
      i += n
    }
  }
  if (i !== data.length) throw Error('Invalid preview table')
  return map
}
const compact = process.argv.includes('--compact')
const previews = compact || process.argv.includes('--avif') ? avifPreviews(compact) : new Map()
const tmp = 'Louvre-maintenance.html.tmp'
const out = openSync(tmp, 'w')
try {
  writeFileSync(out, before)
  for (const [id, path] of Object.entries(photos)) {
    if (!/^[a-zA-Z0-9_./-]+$/.test(id)) throw Error('Bad image key ' + id)
    const image = previews.get(path) || reviewerImage(path)
    writeFileSync(
      out,
      '<script type="application/octet-stream" data-media="' + id + '" data-length="' + image.length + '">',
    )
    writeFileSync(out, densePack(image))
    writeFileSync(out, '</script>\n')
  }
  writeFileSync(
    out,
    `<script>
  ${unquote.toString()}
  ${moduleSource.toString()}
  </script>`,
  )
  writeFileSync(out, after + '\n<!--\n' + markup(readFileSync('public/THIRD-PARTY.txt', 'utf8')) + '\n-->')
} finally {
  closeSync(out)
}
renameSync(tmp, 'Louvre-maintenance.html')
console.log(
  records.length + ' records and ' + Object.keys(photos).length + ' illustrations in Louvre-maintenance.html',
)
