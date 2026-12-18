"""Recheck the opposite wall, room photography and floor projection for 602.

All pixel coordinates refer to the bundled photographs. The back wall estimate
uses a front view with small perspective residuals. The horizontal ruler is a
first-order check. Freestanding furniture lies closer to the lens than the cloth.
Run with --write to refresh the CSV after changing any anchor.
"""
import csv
import hashlib
import io
import json
from pathlib import Path
import sys
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
PHOTOS = {
    'royal602': (76112192, '2019-01-16', 'Tangopaso', 'Public domain', (2816, 2112),
                 'ca3eb625819c99e86610f1440a1ecb32e8ef8bc187a1cfb4f387b7d7278d36cf'),
    'ceiling602': (122599317, '2019-01-20', 'Sandra Soster', 'CC BY-SA 4.0', (960, 1707),
                   '2361f93ad4ca206bee2b341cea414ee148b4481ce3c6be24672350d3aa065387'),
    'parnassus602': (33528783, '2014-06-21', 'MOSSOT', 'CC BY-SA 3.0', (960, 1399),
                     '893dada6eda3817853419146d00dd943e3bb5466e34ccb0e9eea8daf14539e0f'),
    'east602': (90173429, '2019-09-25', 'Cheng-en Cheng', 'CC BY-SA 2.0', (960, 640),
                'f973f74d7b130e8d57861c0e63f9df158d5a4b2a77d77387c139ff3aed976b6d'),
}
art = {w['id']: w for w in json.loads((ROOT / 'src/rooms/louis/louisArt.json').read_bytes())}
for name, (_, _, _, _, size, expected) in PHOTOS.items():
    path = ROOT / 'public/rooms' / (name + '.jpg')
    assert hashlib.sha256(path.read_bytes()).hexdigest() == expected, name
    with Image.open(path) as photo:
        assert photo.size == size, (name, photo.size)
        photo.verify()
assert art[2189]['inv'] == 'OA 5397'
width = art[2189]['width']
assert width == 7.78
assert art[2188]['measuredCm'] == [{'height': 65, 'width': 54.5}]
# MOSSOT. The room axis is at the mid-point of the woven border.
left, right, axis = 86, 874, 7.54
rate = width / (right-left)


def metre(px):
    return axis + ((right+left)/2-px)*rate


# West-positive pixels in the south-facing photograph. X in the model
# increases eastwards. The two mounted cabinet numbers may be interchanged.
points = [
    ('parnassus602', 2189, 480, 190, 7.54, '人物群、山石及中央乐器，与馆藏整幅比较'),
    ('parnassus602', 2190, 110, 326, 11.163, '画面左侧，中央立像及高足，组内未定序'),
    ('parnassus602', 2191, 841, 326, 3.948, '画面右侧，中央立像及高足，组内未定序'),
    ('parnassus602', 2192, 482, 407, 7.54, '正中矮柜，两翼抽屉及木镶嵌中门'),
    ('ceiling602', 2188, 390, 549, None, '比对八角构图及云中群像，不据馆录小幅尺寸外推'),
    ('ceiling602', 2193, 543, 1403, 9.31, '新增两件双抽屉斗柜中画面左侧一件，亮色地及圆章，编号暂定'),
    ('east602', 2176, 360, 195, None, '从另一侧复核肖像、左右门帘挂毯与窗帘位置'),
    ('east602', None, 688, 508, None, '中央地毯圆心附近，仅作环境纹理，不赋予馆藏号'),
]
buf = io.StringIO(newline='')
out = csv.writer(buf)
out.writerow(['本地照片', '来源', '拍摄日', '摄影者', '许可', '原图SHA256', '馆藏号', 'ARK', '横像素',
              '纵像素', '按挂毯比例横坐标米', '模型横坐标米', '模型减估算厘米', '复核依据'])
for name, key, x, y, target, evidence in points:
    number, date, author, licence, (w, h), checksum = PHOTOS[name]
    assert 0 <= x < w and 0 <= y < h
    scaled = name == 'parnassus602'
    delta = target-metre(x) if scaled else None
    if scaled:
        assert abs(delta) < .16
    obj = art.get(key, {})
    out.writerow([name+'.jpg', 'https://commons.wikimedia.org/?curid='+str(number),
                  date, author, licence, checksum, obj.get('inv'), obj.get('ark'), x, y,
                  f'{metre(x):.3f}' if scaled else '', target,
                  f'{delta*100:.1f}' if scaled else '', evidence])
# Inverse homography of the northern half of the carpet on a contact crop.
# Four points suffice for rectification. The other half is reflected across
# the centre, not an independent measurement or inventory identification.
for u, v, x, y in [(0, 0, 48, 52), (1, 0, 440, 19), (1, 1, 764, 91), (0, 1, 98, 218)]:
    f = 1+.312076319*u-.563232323*v
    assert abs((48+529.31358*u-5.196768*v)/f-x) < .001
    assert abs((52-27.07055*u+43.215354*v)/f-y) < .001
    assert 0 <= 190+x < 960 and 0 <= 370+y < 640
dest = HERE / '602-return.csv'
result = buf.getvalue().encode('utf-8-sig')
if '--write' in sys.argv:
    dest.write_bytes(result)
assert dest.read_bytes() == result
print(f'{len(PHOTOS)} views, {len(points)} anchors. Approximate wall scale {rate*100:.3f} cm per pixel.')

