const firstView = {room: data.room, points: data.points, detail: data.detail}
const drinking = data.alternate
function selectView(obj, force = false) {
  const view = (obj?.case === 16 || (!obj && data.room === drinking.room)) ? drinking : firstView
  if (!force && view.room === data.room) return
  if (view.room !== data.room) detailed = true
  Object.assign(data, view)
  $('#photo').src = view.room.data
  $('#owner').href = 'https://commons.wikimedia.org/?curid=' + (view === drinking ? '78589776' : '78590251')
  set('#other', view === drinking ? t('看造型瓶', 'Figure vessels') : t('看饮酒器', 'Drinking vessels'))
  drawPins()
}
$('#other').onclick = () => {
  const view = data.room === drinking.room ? firstView : drinking
  search.value = ''
  menu.value = ''
  current = data.items.find((w) => w.ark === view.points[0].ark)
  index = 0
  refresh()
}
