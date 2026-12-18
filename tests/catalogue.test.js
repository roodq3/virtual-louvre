import { visitorLevel } from '../src/rooms/visconti/visconti.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { works } from '../src/catalog/gallery.js'
import { states, zones, label } from '../src/core/palace.js'
import { evidence } from '../scripts/evidence.mjs'
import catalogue from '../src/catalog/catalogue.json' with { type: 'json' }

test('Dimensions, inventory, room, wing and level agree with Louvre snapshots or a documented past location', () => {
  const past = []
  for (const w of works) {
    const z = w.zone || states
    const r = catalogue[w.ark]
    assert.ok(r && r.date, w.ark)
    assert.ok(
      r.inventory.some((n) => n.includes(w.inv)),
      w.ark + ' ' + w.inv,
    )
    // Stone panels and the tapestry OA 11930 can use the recorded length.
    // For the bulls, both are present; length follows the decorated flank.
    const lengthwise =
      ([2298, 2299, 2300, 2325, 2326].includes(w.id) ||
        w.id === 2297 ||
        w.kingdom ||
        w.amun ||
        w.salt ||
        w.amarna ||
        w.earlyNew ||
        w.middle ||
        w.thinite ||
        w.naqada ||
        w.marie632 ||
        w.louisXVI ||
        w.turkish ||
        w.grog ||
        w.boudoir ||
        w.antoinette ||
        w.weill ||
        w.guerrand ||
        w.auguste ||
        w.assyria ||
        w.court ||
        w.id === 765 ||
        w.mars ||
        w.craft ||
        w.scribe ||
        w.field ||
        w.nile ||
        (w.crypt && w.id !== 118)) &&
      r.dimensions.some(([k]) => k === 'Longueur')
    // Only the length of the sliding box was published. Check every recorded
    // measurement instead of treating inferred shelf heights as measurements.
    const dimensions636 = {
      height: 'Hauteur',
      secondHeight: 'Hauteur',
      heightMounted: 'Hauteur avec accessoire',
      depthMounted: 'Profondeur avec accessoire',
      width: 'Largeur',
      length: 'Longueur',
      depth: 'Profondeur',
      thickness: 'Epaisseur',
      diameter: 'Diamètre',
    }
    if (w.amun || w.salt || w.amarna)
      assert.deepEqual(
        w.measuredCm.flatMap((part) => Object.entries(part).map(([k, v]) => [dimensions636[k], v, 'cm'])),
        r.dimensions.map(([k, v, u]) => {
          // The canvas INV 6694 is catalogued in metres, unlike the stone and wood objects.
          const value = Number(v.replace(',', '.'))
          return u === 'm' ? [k, Number((100 * value).toFixed(6)), 'cm'] : [k, value, u]
        }),
      )
    if (w.middle || w.earlyNew) assert.equal(Object.keys(w.measuredCm[0]).length, r.dimensions.length)
    for (const [name, value] of w.amun || w.salt || w.amarna || w.middle || w.earlyNew
      ? Object.entries(w.measuredCm[0]).map(([k, v]) => [dimensions636[k], v / 100])
      : [
          [w.id === 2676 ? 'Largeur' : 'Hauteur', w.height],
          ['Longueur', w.id === 118 ? w.depth : w.length],
          ...(w.kingdom ||
          w.amun ||
          w.salt ||
          w.amarna ||
          w.earlyNew ||
          w.middle ||
          w.thinite ||
          w.naqada ||
          w.marie632 ||
          w.louisXVI ||
          w.turkish ||
          w.grog ||
          w.boudoir ||
          w.antoinette ||
          w.weill ||
          w.guerrand ||
          w.auguste ||
          w.schlichting ||
          w.chevreuse ||
          w.luynes ||
          w.riahiTea ||
          w.porcelain ||
          w.breteuil ||
          w.rothschild ||
          w.piranesi ||
          w.abondant ||
          w.louis614 ||
          w.cabinet613 ||
          w.green612 ||
          w.oeben ||
          w.queen610 ||
          w.landau ||
          w.histoire ||
          w.louis ||
          w.bavaria ||
          w.cressent ||
          w.niarchos ||
          w.chagoury ||
          w.dange ||
          w.camondo ||
          w.pavillon ||
          w.midi ||
          w.columns ||
          w.myrina ||
          w.meynier ||
          w.heim ||
          w.clarac ||
          w.etruria ||
          w.henri ||
          w.seances
            ? [
                ['Profondeur', w.depth],
                ['Diamètre', w.diameter],
              ]
            : []),
          [lengthwise ? 'Longueur' : 'Largeur', w.width],
          ...((w.assyria ||
            w.akkad ||
            w.babylon ||
            w.id === 304 ||
            w.craft ||
            w.scribe ||
            w.field ||
            w.nile ||
            (w.crypt && w.id !== 118)) &&
          w.depth
            ? [
                [
                  r.dimensions.some(([k]) => k === 'Epaisseur')
                    ? 'Epaisseur'
                    : r.dimensions.some(([k]) => k === 'Profondeur') && (w.id === 1753 || w.scribe || w.craft)
                      ? 'Profondeur'
                      : w.akkad
                        ? 'Longueur'
                        : 'Largeur',
                  w.depth,
                ],
              ]
            : []),
        ]) {
      if (value == null) continue
      assert.ok(
        r.dimensions.some(
          ([field, v, u]) =>
            (field.startsWith(name) || (field === 'Diamètre' && w.diameter === value)) &&
            Math.abs(Number(v.replace(',', '.')) * { cm: 0.01, m: 1, mm: 0.001 }[u] - value) < 0.001,
        ),
        w.ark + ' ' + name,
      )
    }
    // The table and the bronze on it moved together. Check both the dated
    // installation used in the walk and the catalogue's new room and wing.
    const effiat = { cl010112499: 2208, cl010114232: 2209 }[w.ark]
    if (effiat) {
      assert.equal(w.id, effiat)
      assert.deepEqual([z.key, z.n, z.wing, visitorLevel(z)], ['1_71', '601', 'Sully', 1])
      const [photo, note] = evidence(w, (cn) => cn)
      assert.equal(photo, 'https://commons.wikimedia.org/?curid=78729201')
      assert.match(note, /2019 年 3 月 29 日.*黎塞留馆 519 厅/)
      assert.equal(r.date, '2026-07-26')
      assert.equal(r.location, 'Richelieu, [OArt] Salle 519 - Effiat')
      assert.match(r.room, /^Salle 519, .*Richelieu, Niveau 1$/)
      past.push(w.id)
    } else if (r.room) {
      const currentRoom = r.room.match(/Salle (\d+)/)?.[1]
      const transfers = {
        cl010062901: '701',
        cl010064747: '702',
        cl010063931: '712',
      }
      if (w.columnSet) {
        assert.equal(z.id, '232197')
        assert.equal(z.key, '1_167')
        assert.ok(r.room.startsWith(z.title + ','))
      } else if (w.midi) {
        assert.equal(z.id, '165624')
        assert.equal(z.key, '1_106')
        assert.equal(z.title, 'Palier du Midi')
        assert.ok(r.room.startsWith(z.title + ','))
      } else if (transfers[w.ark]) {
        assert.equal(z.n, w.ark === 'cl010063931' ? '716' : '700')
        assert.ok(!w.wall)
        assert.equal(currentRoom, transfers[w.ark])
      } else assert.equal(currentRoom, z.n, w.ark)
      assert.ok(r.room.includes(z.wing), w.ark + ' ' + r.room)
      assert.equal(+r.room.match(/Niveau (-?\d+)/)?.[1], visitorLevel(z), w.ark + ' ' + r.room)
    } else {
      past.push(w.id)
      assert.ok(
        r.location === 'non exposé' ||
          (w.id === 1556 &&
            w.ark === 'cl010094268' &&
            z.n === '169' &&
            r.location.includes('Galerie des Cinq Continents') &&
            evidence(w, (cn) => cn)[1].includes('2019')) ||
          (w.id === 1579 &&
            w.ark === 'cl010067553' &&
            z.n === '719' &&
            r.location === 'Louvre-Lens, Galerie du Temps' &&
            evidence(w, (cn) => cn)[1].includes('2023')) ||
          (w.id === 2002 &&
            w.ark === 'cl010266714' &&
            z.n === '647' &&
            r.location === 'non exposé' &&
            evidence(w, (t) => t)[1].includes('2017')) ||
          (w.id === 2325 &&
            w.ark === 'cl010246943' &&
            z.n === '613' &&
            r.location === 'non exposé' &&
            evidence(w, (t) => t)[1].includes('2019')) ||
          ([2318, 2320, 2323].includes(w.id) &&
            z.n === '612' &&
            r.location === 'non exposé' &&
            evidence(w, (t) => t)[1].includes('2018')) ||
          (w.id === 1980 &&
            w.ark === 'cl010283402' &&
            z.n === '646' &&
            r.location.startsWith('Arles (France)') &&
            evidence(w, (t) => t)[1].includes('2012')) ||
          (w.id === 1977 &&
            w.ark === 'cl010258128' &&
            z.n === '645' &&
            r.location === 'Nîmes (France), Musée de la Romanité' &&
            evidence(w, (cn) => cn)[0].endsWith('/AE240817.jpg') &&
            evidence(w, (cn) => cn)[1].includes('2024')) ||
          (w.id === 1474 && r.location.startsWith('Cracovie (Pologne)')) ||
          ([1095, 1139, 1433].includes(w.id) && r.location.startsWith('Bayonne (France)')) ||
          ([989, 1193, 1364].includes(w.id) && r.location.startsWith('Nîmes (France)')) ||
          (w.id === 903 && r.location.startsWith('Versailles (France)')) ||
          (w.id === 916 && r.location.includes('Royal Academy of Arts')) ||
          (w.id === 6 && r.location.includes('Abu Dhabi')),
      )
    }
    if (w.wall) assert.ok(evidence(w, (cn) => cn)?.every(Boolean), 'No display reference for ' + w.id)
  }
  assert.deepEqual(
    past.sort((a, b) => a - b),
    [
      2, 6, 21, 23, 35, 49, 58, 60, 316, 346, 347, 357, 767, 826, 832, 835, 848, 851, 864, 866, 868, 903, 904,
      913, 916, 942, 945, 946, 952, 963, 974, 989, 1004, 1046, 1048, 1069, 1090, 1092, 1095, 1109, 1128, 1137,
      1139, 1193, 1223, 1237, 1238, 1255, 1257, 1261, 1263, 1264, 1273, 1274, 1287, 1333, 1334, 1336, 1337,
      1338, 1339, 1340, 1341, 1342, 1364, 1406, 1409, 1410, 1412, 1413, 1414, 1415, 1416, 1417, 1420, 1421,
      1425, 1426, 1433, 1436, 1474, 1484, 1485, 1486, 1556, 1563, 1576, 1577, 1579, 1977, 1980, 2002, 2132,
      2133, 2134, 2135, 2139, 2140, 2142, 2143, 2144, 2145, 2146, 2147, 2148, 2149, 2150, 2151, 2152, 2153,
      2154, 2155, 2156, 2157, 2158, 2159, 2160, 2161, 2162, 2163, 2164, 2165, 2166, 2167, 2168, 2169, 2170,
      2171, 2172, 2173, 2174, 2175, 2176, 2177, 2178, 2179, 2180, 2181, 2182, 2183, 2184, 2185, 2186, 2187,
      2188, 2189, 2190, 2191, 2192, 2193, 2194, 2195, 2196, 2197, 2198, 2199, 2200, 2201, 2202, 2203, 2204,
      2205, 2206, 2207, 2208, 2209, 2210, 2211, 2212, 2318, 2320, 2323, 2325, 2345, 2492, 2493,
    ],
  )
})
test('Room labels are bilingual and the Grande Galerie group is on its recorded wall in picture order', () => {
  for (const z of zones) assert.ok(label(z).length === 2 && label(z).every(Boolean), z.id)
  const paintings = [105, 127, 104, 1103, 1110].map((id) => works.find((w) => w.id === id))
  for (const [i, w] of paintings.entries()) {
    assert.ok(catalogue[w.ark].location.includes('2e travée'))
    assert.ok(w.nz < -0.99 && w.zone.n === '710')
    if (i) assert.ok(paintings[i - 1].x - w.x > (paintings[i - 1].fw + w.fw) / 2)
  }
})
