"""Approximate distance between the front glazing of room 334 cases 7 and 8.
The values below are sight lines through the centre and left field of case 8.
All measurements refer to EXIF-corrected 750 x 1125 raster versions of Rama's
photographs on 16 July 2020. Camera is an E-M10 Mark II with 14 mm lens.
"""
import csv
from pathlib import Path
from statistics import median
import sys

photos=Path(sys.argv[1]) if len(sys.argv)>1 else None
ref=Path(__file__).resolve().parent
focal=14*1125/17.3
entries={}
for group in ['334','334-7']:
    for row in csv.DictReader((ref/(group+'-audit.csv')).open(encoding='utf-8-sig')):
        entries[row['馆藏号'].split(' | ')[0]]=row

# photo, reference number, upper and lower y in pixels, signed correction in metres.
# On the direct side subtract the 8 case inset from the existing model.
# On the reflected side the distance still includes the shelf setback in 7.
samples=[
    (92459481,'E 13989',609,1002,-.545),
    (92459486,'E 22768',425,496,-.595),
    (92459486,'E 22770',424,511,-.602),
    (92459486,'E 15590',516,658,-.597),
    (92459481,'E 10923',415,505,0),
    (92459481,'E 8069',413,512,0),
    (92459486,'N 1073 3 ?',399,468,0),
]
def estimate():
    through,reflection=[],[]
    for file,number,y0,y1,correction in samples:
        if photos:
            from PIL import Image
            with Image.open(photos/(str(file)+'.jpg')) as im:
                assert im.size == (4608, 3072) and im.getexif().get_ifd(34665).get(37386) == 14
        h=float(entries[number]['高度cm'])/100
        d=focal*h/(y1-y0)+correction
        (through if correction else reflection).append(d)
        print(file,number,h,y1-y0,round(d,3))
    # photogrammetric approximation only. Unknown depth in case 7,
    # unrectified obliquity, lens distortion and uncertain top/bottom marks.
    for setback in [.15,.30,.45]:
        gap=median(reflection)-median(through)-setback
        print('Case 7 setback',setback,'approx aisle',round(gap,2),'glass X',round(5.27-gap,2))
if __name__=='__main__':
    estimate()
