"""Create the bilingual case catalogue from the 161 published object notices.
Pass a directory containing the same ARK.json files used by checkNorthCourt.py.
Image addresses are matched at the record level, independent of plate order.
"""
import csv
import json
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
study = root/'research'
catalogue = Path(sys.argv[1])
def captions(table):
    return {r[0]: r[1:] for r in (s.split('|') for s in table.strip().splitlines())}

names = captions("""
assiette|盘|Plate
coupe|敞口杯|Cup
bol|碗|Bowl
traîneau ; simulacre|橇的模型|Model sledge
plaquette de dépôt de fondation|奠基牌|Foundation plaque
plaquette ; plaquette de dépôt de fondation|奠基牌|Foundation plaque
herminette ; simulacre|锛形模型|Model adze
vase|容器|Vessel
pot|罐|Pot
gobelet|杯|Beaker
coupelle|小碟|Small dish
couvercle de vase|器盖|Vessel lid
houe ; simulacre|锄形模型|Model hoe
simulacre|祭仪模型|Ritual model
indéterminé|小件器物|Small object
outil ; simulacre|工具模型|Model tool
meule ; simulacre|磨石模型|Model grinding stone
plaquette|小牌|Plaque
moule à brique ; simulacre|砖模模型|Model brick mould
vase ; lampe ; simulacre|灯形模型|Model lamp
passoire ; tamis ; simulacre|筛形模型|Model sieve
ciseau|凿|Chisel
ciseau ; lame|凿片|Chisel blade
broyeur|研磨器|Grinder
bouteille|瓶|Bottle
plat|大盘|Dish
pot ; jarre|陶罐|Jar
herminette ; houe ; simulacre|农具模型|Model implement
pot ; jarre ovoïde|卵形罐|Ovoid jar
meule ; broyeur ; simulacre|研磨器模型|Model grinder
herminette|锛|Adze
plaquette ; brique ; plaquette de dépôt de fondation|砖形奠基牌|Brick-shaped foundation plaque
meule|磨石|Grinding stone
clou|钉|Nail
modèle|模型|Model
mortier à oreilles|带耳臼|Mortar with lugs
bol ; coupe|敞口碗|Open bowl
""")
substances = captions("""
or|黄金|gold
terre cuite|陶土|fired clay
terre cuite (rouge clair)|浅红陶土|light red terracotta
plâtre (?)|可能是石膏|possibly plaster
grès|砂岩|sandstone
verre bleu|蓝玻璃|blue glass
lapis-lazuli|青金石|lapis lazuli
obsidienne|黑曜石|obsidian
terre cuite (rouge orangé)|橙红陶土|orange-red terracotta
grès silicifié|硅化砂岩|silicified sandstone
terre cuite (morceau de cornaline pris dans la terre)|含有一块红玉髓的陶土|terracotta enclosing a piece of carnelian
bronze|青铜|bronze
cuivre|铜|copper
fer (?)|可能是铁|possibly iron
cornaline|红玉髓|carnelian
faïence siliceuse|埃及釉陶|Egyptian faience
verre rouge|红玻璃|red glass
bois|木材|wood
alliage cuivreux|铜合金|copper alloy
granite rose|粉红花岗岩|pink granite
lapis-lazuli (?)|可能是青金石|possibly lapis lazuli
fer|铁|iron
plomb|铅|lead
bitume (?)|可能是沥青|possibly bitumen
argent|银|silver
grès silicifié (?)|可能是硅化砂岩|possibly silicified sandstone
bois, cuivre|木材和铜|wood and copper
albâtre égyptien|埃及雪花石膏|Egyptian alabaster
bois (manche), cuivre (lame)|木材和铜|wood and copper
""")
colours = captions("""
noir|黑色|black
vert|绿色|green
vert-brun|绿褐色|greenish brown
vert jaune-brun foncé|黄绿色至深褐色|yellowish green to dark brown
bleu|蓝色|blue
bleu vif|亮蓝色|bright blue
rouge-crème|红色与乳白色|red and cream
bleu violet|蓝紫色|violet blue
beige rose-rouge|粉米色至红色|pinkish beige and red
bleu turquoise|绿松石色|turquoise
vert clair|浅绿色|pale green
rouge|红色|red
beige rose|粉米色|pinkish beige
bleu vert déglacé ; texte rempli de couleur noire|蓝绿色|blue-green
beige rose-enduit rouge au bord|粉米色|pinkish beige
""")
periods = captions("""
Thoutmosis III|图特摩斯三世时期|the reign of Thutmose III
Ptolémée IV Philopator|托勒密四世时期|the reign of Ptolemy IV Philopator
Hatchepsout|哈特谢普苏特时期|the reign of Hatshepsut
Ptolémée III Evergète I|托勒密三世时期|the reign of Ptolemy III Euergetes
Ptolémée III Evergète I ; époque ptolémaïque|托勒密时期|the Ptolemaic period
""")
sizes=captions("""
Hauteur|高|in height
Largeur|宽|in width
Longueur|长|in length
Epaisseur|厚|in thickness
Diamètre|直径|in diameter
""")
def text(d):
    name = ' '.join(d['title'].split())
    cn,en=names[name]
    material=d['materialsAndTechniques']
    m,em=substances[material.splitlines()[0].split(' : ')[-1]]
    era,eera=periods[d['displayDateCreated'].split(' : ')[-1].split(' (')[0]]
    loc=d['placeOfDiscovery']
    origin=loc.split(' (')[0]
    title=[cn,en]
    sentences=[]
    def add(a,b):
        sentences.append((a+'。',b+'.'))
    first=next(iter(d['dimension']),None)
    size=''
    esize=''
    if first:
        assert first['unit']=='cm'
        dim,edim=sizes[first['type']]
        num=first['value'].replace(',','.')
        size=f'，{dim} {num} 厘米'
        esize=f', measuring {num} cm {edim}'
    if origin=='Saï':
        title=['赛岛出土的'+cn,en+' from Sai Island']
        add(f'这件{cn}出自上努比亚赛岛 A 神庙的第 2 组奠基埋藏',f'This {en.lower()} comes from the second foundation deposit of Temple A on Sai Island in Upper Nubia')
        add(f'它属于{era}{size}',f'It dates to {eera}{esize}')
    else:
        add(f'这件{cn}制作于{era}{size}',f'This {en.lower()} dates to {eera}{esize}')
        if origin=='temple de Mout':
            title=['穆特神庙的'+cn,en+' from the temple of Mut']
            if 'sud-est' in loc:
                add('它出自塔尼斯穆特神庙东南部的奠基埋藏','It was found in the south-eastern foundation deposit of the temple of Mut at Tanis')
            else:add('它出土于尼罗河三角洲东部塔尼斯的穆特神庙','It was found at the temple of Mut at Tanis in the eastern Nile Delta')
        if origin=='Médamoud':
            add('它出自上埃及梅达穆德的西南部奠基埋藏','It comes from the south-western foundation deposit at Medamud in Upper Egypt')
        if 'Deir el-Bahari' in loc:
            title=['代尔巴哈里出土的'+cn,en+' from Deir el-Bahari']
            if "temple d'Hatchepsout" in loc and '?' not in loc:
                add('它出自代尔巴哈里的哈特谢普苏特神庙','It comes from the temple of Hatshepsut at Deir el-Bahari')
            elif 'Thoutmosis III' in loc:
                add('它出自代尔巴哈里图特摩斯三世神庙的奠基埋藏','It was recovered from a foundation deposit at the temple of Thutmose III at Deir el-Bahari')
            else:add('它出土于底比斯西岸的代尔巴哈里','It was found at Deir el-Bahari on the west bank at Thebes')
    if m.startswith('可能'):
        add(f'所用材料{m}',f'The material is {em}')
    else:
        col = material.partition('Couleur : ')[2]
        if col:
            h,eh=colours[col]
            if m=='陶土':
                add(f'烧成的陶胎呈{h}',f'The fired clay is {eh}')
            else:add(f'材质为{m}，表面可见{h}',f'The piece is made of {em}, with traces of {eh} on the surface')
            if 'enduit' in col:add('口沿另涂了一圈红色','A red coating follows the rim')
            if 'texte rempli' in col:add('刻出的字里填有黑色颜料','The incised signs are filled with black pigment')
        else:add(f'材质为{m}',f'It is made of {em}')
    if d['description']=='plusieurs fragments recollés':
        add('如今的器形由多块残片拼合而成','Several fragments have been joined to recover the form of the vessel')
    if d['description']=='deux fragments recollés':
        add('器身由两块残片拼接而成','Two fragments have been joined to form the vessel')
    if d['description']=='à pied cylindrique':
        add('器底有一个圆柱形的足','The base rests on a cylindrical foot')
    if d['description']=='section carrée':
        add('器身的横截面呈正方形','The cross-section is square')
    figures=d['namesAndTitles']
    if 'Khonsou' in figures:
        add('铭文中有托勒密四世、穆特和孔苏的名字','The inscription names Ptolemy IV, Mut and Khonsu')
    elif figures:
        if 'Amon' in figures:
            add('铭文还提到阿蒙神','The inscription also invokes Amun')
        elif 'nom de couronnement' in d['inscriptions']:
            add('象形文字中可以辨认出王的登基名','The hieroglyphs include a royal throne name')
        elif 'nom de naissance' in d['inscriptions']:
            add('铭文记录了王的本名','The inscription records the royal birth name')
    if 'hiératique' in d['inscriptions']:
        add('表面留有古埃及僧侣体文字','The surface bears a hieratic inscription')
    return dict(title=title,description=[''.join(c[0] for c in sentences),' '.join(c[1] for c in sentences)])

def rows(path):
    with (study/path).open(encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))
data={}
for r in rows('327-landing-audit.csv'):
    if 'Vitrine 1' not in r['2025年6月位置']:continue
    ark=r['ARK']
    d=json.loads((catalogue/(ark+'.json')).read_bytes())
    assert r['馆方修订日']==d['modified ']
    data[ark]=text(d)
assert len(data)==161
(root/'src/rooms/northCourt/northCourtNotes.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')

