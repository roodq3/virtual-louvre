// Sizes in the catalogue are independent of scene geometry. In particular
// a cutout has a thickness and a round vessel has a bounding box, even
// when the record only specifies a silhouette or a diameter.
function recordedSize(part, t) {
  if (!part) return ''
  if (part.diameter) {
    const height = part.height ? t('高 ' + part.height + ' 厘米，', 'Height ' + part.height + ' cm, ') : ''
    return (
      height +
      t('直径 ' + part.diameter + ' 厘米', (height ? 'diameter ' : 'Diameter ') + part.diameter + ' cm')
    )
  }
  const values = [
    part.height,
    part.length ?? part.width,
    part.thickness ?? part.depth ?? (part.length ? part.width : null),
  ].filter((x) => x != null && x !== '')
  return values.length ? values.join(' × ') + ' cm' : ''
}

export function dimensionsLabel(w, t) {
  if (w.riahiTea && w.measuredCm.length === 2) {
    const [cup, dish] = w.measuredCm
    return t(
      '杯高 ' + cup.height + ' 厘米，碟径 ' + dish.diameter + ' 厘米',
      'Cup height ' + cup.height + ' cm, saucer diameter ' + dish.diameter + ' cm',
    )
  }

  if (
    w.lunette ||
    ((w.kingdom ||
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
      w.louis) &&
      w.ceiling)
  )
    return ''
  if (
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
    w.vernet ||
    w.joseph ||
    w.picot ||
    w.columns ||
    w.myrina ||
    w.meynier ||
    w.heim ||
    w.clarac ||
    w.etruria ||
    w.henri ||
    w.seances
  ) {
    const measured = w.measuredCm[0]
    return [
      ['height', '高', 'Height'],
      ['heightMounted', '连座高', 'Height including mount'],
      ['depthMounted', '连座纵深', 'Depth including mount'],
      ['length', '长', 'Length'],
      ['width', '宽', 'Width'],
      ['diameter', '直径', 'Diameter'],
      ['depth', '纵深', 'Depth'],
      ['thickness', '厚', 'Thickness'],
    ]
      .filter(([key]) => measured[key] != null)
      .map(([key, cn, en]) => t(cn + ' ' + measured[key] + ' 厘米', en + ' ' + measured[key] + ' cm'))
      .join(t('，', ', '))
  }
  if (w.measuredCm)
    return w.measuredCm
      .map((part) => recordedSize(part, t))
      .filter(Boolean)
      .join(' / ')
  if (w.leaves)
    return t('两扇各高 25.5 厘米，宽 7.5 与 7.7 厘米', 'Each leaf is 25.5 cm high. Widths 7.5 and 7.7 cm')
  const cm = (value) => +(value * 100).toFixed(1)
  if ((w.n === '661' || w.greek) && w.width === w.diameter && w.diameter)
    return recordedSize({ height: cm(w.height), diameter: cm(w.diameter) }, t)
  if (w.length) return t('长 ', 'Length ') + cm(w.length) + ' × ' + cm(w.width) + ' cm'
  if (!w.height) {
    if ((w.michel || w.lower) && w.diameter) return t('直径 ', 'Diameter ') + cm(w.diameter) + ' cm'
    if ((w.greek || w.michel) && w.width) return t('宽 ', 'Width ') + cm(w.width) + ' cm'
    return ''
  }
  if (!w.width) return t('高 ', 'Height ') + cm(w.height) + ' cm'
  return recordedSize(
    {
      height: cm(w.height),
      width: cm(w.width),
      depth: w.depth ? cm(w.depth) : undefined,
    },
    t,
  )
}
