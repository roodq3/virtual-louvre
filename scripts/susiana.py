"""Rebuild the bilingual short titles for the records in room 232 without a photo locator."""
from pathlib import Path
import re
import json
import gzip

def terms(rows):
    return {key: (cn, en) for key, cn, en in (line.split('|') for line in rows.strip().splitlines())}

kinds = terms("""
amulette|护符|Amulet
bijou|饰件|Ornament
bloc|块状器|Block
bouchon de vase|容器封口|Vessel stopper
bouchon de vase scellement|带印记的封口|Impressed stopper
bulle de scellement|封泥球|Clay bulla
bulle-enveloppe|装有筹码的泥球|Clay envelope with tokens
cachet|印章|Stamp seal
ciseau|凿|Chisel
collier|项链|Necklace
faucille|镰|Sickle
figurine|小像|Figurine
fusaïole|纺轮|Spindle whorl
hache|斧|Axe
hache miniature|微型斧|Miniature axe
houe|锄|Hoe
jeton de comptabilité|记账筹码|Counting token
labret|唇饰|Lip ornament
lame|薄片|Blade
maquette|模型|Model
masse d'armes|权杖头|Mace head
miroir|镜|Mirror
mortier|臼|Mortar
objet indéterminé|用途不明的器物|Object of uncertain function
outil|工具|Tool
pendeloque|垂饰|Pendant
pendentif|挂饰|Pendant
perle|珠饰|Bead
plaquette|小饰板|Plaque
poids|砝码|Weight
poinçon|锥|Awl
pommeau décoratif|装饰圆头|Ornamental knob
racloir|刮削器|Scraper
rondelle|圆片|Disc
sceau cylindre|滚印|Cylinder seal
scellement|封泥|Sealing
scie|锯|Saw
statue|雕像|Sculpture
table à jeu objet indéterminé|疑似棋盘|Possible gaming board
tablette|泥板|Tablet
ustensile domestique|生活用具|Household implement
vase|容器|Vessel
vase miniature|微型容器|Miniature vessel
élément du décor architectural|建筑饰件|Architectural ornament
épingle|饰针|Pin
étui|小匣|Case
boisseau|量杯|Beaker
gobelet|杯|Cup
coupe|钵|Bowl
bol|碗|Bowl
écuelle|浅碗|Shallow bowl
pot|小罐|Pot
flacon|小瓶|Flask
calice|高足杯|Goblet
jarre|大罐|Jar
plat|盘|Dish
bouteille|瓶|Bottle
""")
materials = terms("""
terre cuite|陶|Terracotta
terre crue|生土|Unfired clay
argile|泥质|Clay
albâtre|雪花石膏|Alabaster
albâtre gypseux|雪花石膏|Gypsum alabaster
calcaire|石灰岩|Limestone
cuivre|铜|Copper
pierre|石|Stone
stéatite|滑石|Steatite
silex|燧石|Flint
marbre|大理石|Marble
bitume|沥青|Bitumen
argent|银|Silver
or|金|Gold
nacre|珍珠母|Mother-of-pearl
os|骨|Bone
schiste|片岩|Schist
chlorite|绿泥石|Chlorite
obsidienne|黑曜石|Obsidian
lapis lazuli|青金石|Lapis lazuli
grès|砂岩|Sandstone
pierre bitumineuse|沥青石|Bituminous stone
plomb|铅|Lead
quartz|石英|Quartz
faïence|釉陶|Faience
coquillage = coquille|贝壳|Shell
cornaline|红玉髓|Carnelian
heulandite|片沸石|Heulandite
""")
motifs = terms("""
bouquetin|野山羊|ibex
sloughi|猎犬|hound
échassier|涉禽|wading bird
taureau|公牛|bull
mouflon|盘羊|wild sheep
oiseau|鸟|bird
léopard|豹|leopard
serpent|蛇|serpent
bélier|公羊|ram
sanglier|野猪|wild boar
scorpion|蝎|scorpion
chien|犬|dog
tortue|龟|tortoise
poisson|鱼|fish
chèvre|山羊|goat
félin|猫科动物|feline
lion|狮|lion
canard|鸭|duck
ours|熊|bear
personnage|人物|human figure
arbre|树|tree
damier|棋盘格|chequerboard
chevron|人字|chevron
triangle|三角|triangle
losange|菱形|lozenge
cercle|圆圈|circle
quadrillage|网格|lattice
croix|十字|cross
géométrique|几何|geometric
""")
def name(o):
    pendants=[
      ['粉红石灰岩鸟形垂饰','Bird pendant in pink limestone'],
      ['长尾鸟形珍珠母垂饰','Long-tailed bird pendant in mother-of-pearl'],
      ['有孔动物形珍珠母垂饰','Pierced animal pendant in mother-of-pearl'],
      ['鱼形珍珠母垂饰','Fish pendant in mother-of-pearl'],
      ['圆点鸟形珍珠母垂饰','Spotted bird pendant in mother-of-pearl'],
      ['翘尾鸟形珍珠母垂饰','Mother-of-pearl bird pendant with upturned tail']
    ]
    if re.fullmatch(r'cl01018198[3-8]', o['ark']):
        return pendants[int(o['ark'][-1])-3]
    kind = o['title'].split(' ;')[0]
    note = o['note'].lower()
    if kind == 'vase':
        lead = note.split("l'objet : ")[-1]
        for part in (lead, note):
            m = re.match(r'(?:(?:petit|grand)e? )?(boisseau|gobelet|coupe|bol|écuelle|pot|flacon|calice|jarre|plat|bouteille)\b',part)
            if m:
                kind = m[1]
                break
    cn, en = kinds[kind]
    if kind=='tablette' and 'proto-élamite' in note:
        cn,en = '原始埃兰文泥板','Proto-Elamite tablet'
    elif kind == 'tablette' and 'empreinte' in note:
        cn,en = '带印记的泥板','Tablet with a seal impression'
    elif kind == 'tablette' and any(s in note for s in ('comptabilité','économique')):
        cn,en = '记账泥板','Accounting tablet'
    elif kind not in ('bulle de scellement','scellement','tablette','bulle-enveloppe'):
        mat = o['material'].partition('Matériau : ')[2].split(' (')[0].split(' Technique')[0].split(' Matériau')[0]
        if mat in materials:
            a,b=materials[mat]
            cn,en=a+cn,b+' '+en.lower()
    for key,(a,b) in motifs.items():
        if re.search(r'\b'+key+r's?\b',note) and '?' not in note and kind not in ['tablette','jeton de comptabilité','épingle']:
            if kind in ('figurine','statue','pendeloque','pendentif','vase') and ('en forme' in note or 'zoomorphe' in note or (kind in ('figurine','statue') and 'animal' in note)):
                cn,en=a+'形'+cn,en+' in the shape of '+('an ' if b[0] in 'aeiou' else 'a ')+b
            elif 'décor' in note or 'empreinte' in note:
                cn,en=a+'纹'+cn,en+' with '+b+(' patterns' if b=='geometric' else ' motif')
            break
    if 'fragment' in o['kind'] or re.search(r"l'objet : (fragment|tesson)",note):
        cn+='残片'
        en='Fragment of '+en[0].lower()+en[1:]
    return [cn.replace('陶疑似棋盘','陶质器物（可能为棋盘）').replace('陶容器','陶器').replace('雪花石膏用途不明的器物','雪花石膏制品').replace('蛇纹装有筹码的泥球','内含筹码的蛇纹泥球'),en]

if __name__ == '__main__':
    index = json.load(gzip.open('public/archive.json.gz'))
    direct = {w['ark'] for w in json.load(open('src/catalog/caseReadings.json'))}
    path = Path('src/catalog/caseTitles.json')
    titles = json.loads(path.read_text())
    for o in index['rows']:
        if index['places'][o['ref']]['key'] != '0_60':
            continue
        if o['ark'] in direct:
            titles.pop(o['ark'],None)
        else:
            titles[o['ark']] = ['涉禽折线纹陶杯', 'Beaker with wading birds and zigzags'] if o['ark']=='cl010122790' else name(o)
    path.write_text(json.dumps(dict(sorted(titles.items())),indent=2,ensure_ascii=False)+'\n')
