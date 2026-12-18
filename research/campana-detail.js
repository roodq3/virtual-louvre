// Keep photograph coordinates in the original pixel space, even when the
// visitor alternates between a detail of the cabinet and the full gallery.
let detailed = true
function frameGallery() {
  const zoomButton = $('#scale')
  const photo = $('#photo')
  const crop = detailed ? data.detail : { x: 0, y: 0, width: data.room.width, height: data.room.height }
  const x = (value) => ((value - crop.x) / crop.width) * 100 + '%'
  const y = (value) => ((value - crop.y) / crop.height) * 100 + '%'
  room.style.aspectRatio = crop.width + ' / ' + crop.height
  photo.style.width = (100 * data.room.width) / crop.width + '%'
  photo.style.left = x(0)
  photo.style.top = y(0)
  set('#scale', detailed ? t('查看全厅', 'Whole gallery') : t('展柜近景', 'Case detail'))
  zoomButton.setAttribute('aria-controls', 'room')
  for (const node of room.querySelectorAll('.pin')) {
    const point = data.points.find((p) => p.ark === node.dataset.ark)
    node.style.left = x(point.x)
    node.style.top = y(point.y)
    node.hidden = !detailed
  }
  let box = room.querySelector('.focus-area')
  if (!box) {
    box = document.createElement('button')
    box.className = 'focus-area'
    box.onclick = () => zoomButton.click()
    room.append(box)
  }
  box.setAttribute('aria-label', t('查看标出的展柜', 'View the highlighted cases'))
  box.hidden = detailed
  box.style.left = x(data.detail.x)
  box.style.top = y(data.detail.y)
  box.style.width = (100 * data.detail.width) / crop.width + '%'
  box.style.height = (100 * data.detail.height) / crop.height + '%'
}
$('#scale').onclick = () => {
  detailed = !detailed
  frameGallery()
  $('#scale').focus({ preventScroll: true })
}
