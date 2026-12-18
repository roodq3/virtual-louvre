// A room file also opens on its own, without a network connection or its siblings.
const route = new URLSearchParams(location.hash.slice(1))
const directory = $('#directory')
function updateLinks() {
  const archive = $('#archive')
  const online = /^https?:$/.test(location.protocol)
  directory.hidden = !online && !route.has('from')
  directory.textContent = t('← 五厅索引', '← Gallery index')
  const back = new URLSearchParams({ lang: lang ? 'en' : 'zh' })
  if (route.has('q')) back.set('q', route.get('q'))
  directory.href = 'Louvre-Campana.html#' + back
  archive.hidden = !online
  archive.textContent = t('在三维馆内查看本厅图录 ↗', 'Room catalogue in the 3D museum ↗')
}
function enterRoom() {
  const object = data.items.find((item) => item.ark === route.get('ark'))
  if (object) current = object
  if (route.get('lang') === 'en') lang = 1
  render()
  if (object) focusDetail()
}
enterRoom()
