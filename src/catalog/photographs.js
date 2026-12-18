// The Code has one high-resolution photograph plus 105 museum images.
// Keep labelled views within one click even when reading a distant detail.
export function photoChooser(views, index, command, button, tr, t, icon) {
  const total = views.length
  const jump = (i, label) => button(command + ':' + i, label, index === i ? 'active' : '')
  const quick = views
    .map((view, i) => (view.label && !/^View \d+$/.test(view.label[1]) ? jump(i, tr(view.label)) : ''))
    .join('')
  const options = views
    .map(
      (im, i) =>
        '<option value="' +
        i +
        '" ' +
        (i === index ? 'selected' : '') +
        '>' +
        (i + 1) +
        ' / ' +
        total +
        ' · ' +
        (im.label ? tr(im.label) : i === 0 ? t('高清图', 'High resolution') : t('馆图', 'Photograph')) +
        '</option>',
    )
    .join('')
  return (
    '<div class="photo-chooser"><div class="photo-shortcuts">' +
    jump(0, t('高清图', 'High resolution')) +
    quick +
    '</div><div class="photo-select">' +
    button(
      command + ':' + ((index + total - 1) % total),
      icon('prev', 16),
      '',
      t('上一张', 'Previous image'),
    ) +
    '<select aria-label="' +
    t('选择图片', 'Choose a photograph') +
    '">' +
    options +
    '</select>' +
    button(command + ':' + ((index + 1) % total), icon('next', 16), '', t('下一张', 'Next image')) +
    '</div></div>'
  )
}
export function bindChooser(container, select) {
  const menu = container.querySelector('.photo-select select')
  if (menu)
    menu.addEventListener('change', () => {
      select(menu.value)
      container.querySelector('.photo-select select')?.focus({ preventScroll: true })
    })
}
