"""Historical wall placement in 601 and 602. All coordinates use the
960 × 720 Commons survey prints. Never project the furniture onto the wall.
"""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
from cressent604 import project, export, table

# The framed portrait is measured over its rectangular outer moulding,
# excluding the crest. The two narrow trophies are probable assignments.
scales = [
    (601,78729180,'OA 5703',4.4,3.61,[(296,156),(553,233),(554,487),(289,502)],[
        ('OA 11940',1.55,3.87,[(108,84),(268,131),(250,515),(96,525)]),
        ('OA 11941',1.53,3.72,[(570,240),(627,256),(629,486),(571,487)])]),
    (602,76112192,'INV 7492',2.45,3.395,[(664,229),(775,220),(775,380),(662,378)],[
        ('OA 5403',2.66,3.47,[(544,237),(642,228),(640,381),(542,379)]),
        ('OAR 446',2.72,3.50,[(814,214),(956,199),(962,391),(810,387)])]),
]
days = {601:'2019-03-29',602:'2019-01-16'}
urns = 'MR 2845 | MR 2846'
lacquer = 'OA 12441 1 | OA 12441 2'
bookcase = 'OA 5459 | OA 5465'
views = [
    (601,78729180,[
        ('OA 5703',427,345,'同图比对','蓝地百合花与中央盾徽'),
        ('OA 11940 | OA 11941',181,318,'左幅候选','黑底与金色垂饰，底端左角被柱身遮挡'),
        ('OA 11940 | OA 11941',598,373,'右幅候选','黑底与金色垂饰，右下部与盖瓶重叠'),
        (urns,290,463,'同对待分','左侧高座上的扭棱盖瓶，双耳向外翻卷'),
        ('OA 9213',462,476,'同图比对','中央较扁的盖瓶，两侧水平卷耳'),
        (urns,588,461,'同对待分','右侧高座上的扭棱盖瓶'),
        ('MS 159',718,518,'同图比对','独立玻璃罩内的矩形金色宝石箱'),
    ]),
    (601,78729201,[
        ('GMTT 95 1',574,387,'同图比对','右侧华盖，中央红白礼服人物和左侧观礼者'),
        ('OA 6626',421,586,'同图比对','圆形石面与鎏金弯足，位于群像下方'),
        ('MR 3262',425,508,'同图比对','朱庇特与提坦群像，在圆桌中央'),
        ('OA 5474',630,575,'局部比对','右侧黑漆柜，金色山水与矮座'),
        (lacquer,220,583,'同对待分','门边的扭棱盖瓶置于矮座'),
        (lacquer,735,644,'同对待分','右下前景的扭棱盖瓶置于矮座'),
        ('MS 159',72,580,'反面复核','画面左缘玻璃罩内的宝石箱，与另一视图同件'),
    ]),
    (602,76112192,[
        ('INV 7492',719,301,'同图比对','带顶部徽饰的画框，白色礼服的全身肖像'),
        ('OA 5403',590,305,'同图比对','左幅上部暗色拱顶，下方两侧站立人物'),
        ('OAR 446',886,294,'局部比对','右幅的圆顶、双盾徽及上方弧形花环'),
        (bookcase,585,401,'同对待分','肖像左侧矮柜，两边玻璃门后有绿色帘布'),
        (bookcase,882,421,'同对待分','右柜局部被扶手椅遮挡'),
        ('OA 12180',712,407,'同图比对','肖像下的褐色皮面长椅，靠背中心刻有花饰'),
        ('OA 5441',319,360,'局部比对','两窗间带拱顶的双门高柜，右门有曲线镶饰'),
    ]),
]


def check(photos, write):
    records = {n:{a['馆藏号']:a for a in table(f'{n}-audit.csv')} for n in days}
    for room, count, pictures in [(601,20,72),(602,44,309)]:
        readings = table(f'{room}-readings.csv')
        images = table(f'{room}-images.csv')
        assert len(records[room]) == len(readings) == count
        assert len({a['ARK'] for a in readings}) == count
        assert len(images) == pictures
        for entry in readings:
            row = records[room][entry['馆藏号']]
            assert entry['ARK'] == row['ARK'] and entry['馆方题名'] == row['题名']
            assert entry['馆方档案'] == row['馆方档案']
            assert entry['中文名称'] and entry['英文名称']
            assert len(entry['中文导读']) > 36 and len(entry['英文导读']) > 60
            for old, total in [('旧图序','旧图数'),('复核图序','复核图数')]:
                numbers = [int(a[old]) for a in images if a['ARK'] == entry['ARK'] and a[old]]
                assert sorted(numbers) == list(range(1,int(row[total])+1))
    lines = [['厅号','拍摄日期','实景','摄影','许可','像素','中心像素','百分比','馆藏号','ARK','判断','图像特征','取样图SHA256']]
    stored = {} if write else {r['实景']:r['取样图SHA256'] for r in table('601-602-angles.csv')}
    for room, key, points in views:
        url = f'https://commons.wikimedia.org/?curid={key}'
        if photos:
            from PIL import Image
            path = photos / f'{key}.jpg'
            with Image.open(path) as im:
                assert im.size == (960,720)
                im.verify()
            digest = sha256(path.read_bytes()).hexdigest()
        else:
            digest = stored[url]
        assert len(digest)==64
        for name,x,y,level,note in points:
            assert 0 < x < 960 and 0 < y < 720
            ark = ' | '.join(records[room][k]['ARK'] for k in name.split(' | '))
            lines.append([room,days[room],url,'Tangopaso','Public domain','960 × 720',
                          f'{x},{y}',f'{x/9.6:.2f},{y/7.2:.2f}',name,ark,level,note,digest])
    wall = [['厅号','实景编号','基准','基准像素','候选','候选像素','估宽米','估高米','档案宽米','档案高米','宽差厘米','高差厘米']]
    for room,key,source,w,h,corners,targets in scales:
        fn = project(corners,w,h)
        for number,width,height,pixels in targets:
            for inv,a0,b0 in [(source,w,h),(number,width,height)]:
                dims = records[room][inv]['尺寸']
                for value in [a0,b0]:
                    value = value if inv == 'INV 7492' else 100*value
                    assert f'{value:g}'.replace('.',',') in dims
            a,b,c,d = [fn(x,y) for x,y in pixels]
            ex,ey = (b[0]+c[0]-a[0]-d[0])/2,(a[1]+b[1]-c[1]-d[1])/2
            assert abs(width-ex)<.16 and abs(height-ey)<.16
            wall.append([room,key,source,str(corners),number,str(pixels),
                         *(f'{t:.3f}' for t in (ex,ey,width,height)),
                         f'{100*(ex-width):.2f}',f'{100*(ey-height):.2f}'])
    export('601-602-angles.csv',lines,write)
    export('601-602-wall.csv',wall,write)
    print(len(lines)-1,'marks and',len(wall)-1,'wall estimates in 601 and 602')


if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('--photos',type=Path)
    parser.add_argument('--write',action='store_true')
    args=parser.parse_args()
    if args.write and not args.photos:
        parser.error('provide all three Commons images')
    check(args.photos,args.write)
