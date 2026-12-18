// Companion for the one-file edition. Index the encoded file in a single scan,
// keeping only its offsets. The user's file supplies data, never executable code.
import { openSync, closeSync, readSync, readFileSync, writeFileSync, statSync } from 'node:fs'
import { bundleModule, digits, moduleSource, unpack, unquote, unradix } from './portable.mjs'
const file = process.env.LOUVRE_OUTPUT || 'Louvre.html'
const size = statSync(file).size,
  index = {}
const fd = openSync(file, 'r')
const buffer = Buffer.alloc(4 * 1024 * 1024)
let header = '',
  pos = 0,
  start = 0
try {
  for (;;) {
    const n = readSync(fd, buffer, 0, buffer.length)
    if (!n) break
    for (let i = 0; i < n;) {
      const nl = buffer.subarray(0, n).indexOf(10, i)
      const end = nl < 0 ? n : nl
      if (header.length < 384) header += buffer.toString('latin1', i, Math.min(i + 384 - header.length, end))
      if (nl < 0) break
      const match = header.match(
        /^<script type="application\/octet-stream" data-resource="(\/[a-zA-Z0-9_./-]+)" data-(length|raw|radix)="([0-9]+)">/,
      )
      if (match) {
        const [, path, format, len] = match
        const from = start + match[0].length
        const bytes = Number(len)
        const count = pos + end - from - 9
        const radix = format === 'radix'
        const raw = format === 'raw'
        if (
          index[path] ||
          !Number.isSafeInteger(bytes) ||
          (radix
            ? count < 3 + bytes || count > 3 + bytes + Math.ceil(bytes / 100)
            : raw
              ? count < bytes || count > 2 * bytes
              : count !== 7 * Math.ceil(bytes / 6))
        )
          throw Error('Invalid archive entry ' + path)
        index[path] = radix ? [from, bytes, count, 1] : raw ? [from, bytes, count] : [from, bytes]
      } else if (header.startsWith('<script type="application/octet-stream"')) {
        const copy = header.match(
          /^<script type="application\/octet-stream" data-resource="(\/[a-zA-Z0-9_./-]+)" data-copy="(\/[a-zA-Z0-9_./-]+)"><\/script>$/,
        )
        if (!copy || pos + end - start !== header.length) throw Error('Use the compact edition')
        const [, path, source] = copy
        if (index[path] || !index[source]) throw Error('Invalid archive reference ' + path)
        index[path] = index[source]
      }
      start = pos + end + 1
      header = ''
      i = end + 1
    }
    pos += n
  }
} finally {
  closeSync(fd)
}
if (!index['/archive.json.gz'] || !index['/art/0.jpg']) throw Error('Incomplete guide')
const read = (name) => readFileSync('dist/' + name)
const base = read('index.html').toString('utf8')
const js = base.match(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/)[1]
const opening = read('rooms/291846.jpg').toString('base64')
const logo = read('pyramid.svg').toString('utf8')
const script = bundleModule(read(js))
const [first, last] = [0, size - 96].map((off) => {
  const fd = openSync(file, 'r'),
    b = Buffer.alloc(96)
  try {
    readSync(fd, b, 0, b.length, off)
    return b.toString('base64')
  } finally {
    closeSync(fd)
  }
})
function loader(index, size, first, last, js, alphabet) {
  const table = new Uint8Array(128)
  alphabet.forEach((d, i) => (table[d] = i))
  const picker = document.querySelector('#choose-guide'),
    box = document.querySelector('#open-guide'),
    error = document.querySelector('#guide-error')
  // A temporary blob URL addresses just one range of the local File. This
  // preserves the synchronous contract shared by image tags and Three.js.
  const slice = (file, from, to, raw = false) => {
    const url = URL.createObjectURL(file.slice(from, to))
    try {
      const request = new XMLHttpRequest()
      request.open('GET', url, false)
      request.overrideMimeType('text/plain;charset=' + (raw ? 'windows-1252' : 'utf-8'))
      request.send(null)
      if (request.status !== 200 || request.responseText.length !== to - from)
        throw Error('Missing local bytes')
      return request.responseText
    } finally {
      URL.revokeObjectURL(url)
    }
  }
  picker.onchange = async () => {
    const file = picker.files[0]
    if (!file || picker.disabled) return
    picker.disabled = true
    // Clear an earlier mismatch before the asynchronous bundle decode.
    error.hidden = true
    try {
      if (
        file.size !== size ||
        slice(file, 0, 96) !== atob(first) ||
        slice(file, size - 96, size) !== atob(last)
      )
        throw Error('Edition mismatch')
      const media = {
        get(key) {
          if (!Object.hasOwn(index, key)) return
          const [from, length, count, radix] = index[key]
          if (radix) return unradix(slice(file, from, from + count, true), length)
          if (count !== undefined) return unquote(slice(file, from, from + count, true), length)
          return unpack(slice(file, from, from + 7 * Math.ceil(length / 6)), length, table)
        },
        delete(key) {
          return delete index[key]
        },
      }
      if (media.get('/archive.json.gz')[0] !== 31) throw Error('Invalid archive')
      const entry = document.createElement('script')
      entry.type = 'module'
      const binary = atob(js)
      const data = new Uint8Array(binary.length)
      for (let i = 0; i < data.length; i++) data[i] = binary.charCodeAt(i)
      entry.textContent = await moduleSource(data)
      window.louvreMedia = media
      box.remove()
      document.head.appendChild(entry)
    } catch (err) {
      error.hidden = false
      picker.value = ''
      picker.disabled = false
    }
  }
}
const cover = `<section id="open-guide">
<style>
#open-guide{position:fixed;inset:0;z-index:9999;background:linear-gradient(85deg,rgba(9,12,15,.92),rgba(9,12,15,.57) 45%,rgba(9,12,15,.07) 92%),url(data:image/jpeg;base64,${opening}) center/cover;color:#fff8ec;padding:5vh 6vw;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;font:16px/1.7 system-ui,sans-serif;overflow:auto}
#open-guide .brand{display:flex;align-items:center;gap:16px;letter-spacing:.23em;font:17px Georgia,serif}
#open-guide h1{font:normal clamp(34px,5vw,66px)/1.3 Georgia,'Noto Serif CJK SC',serif;letter-spacing:.08em;margin:6vh 0 12px}
#open-guide p{max-width:32em;margin:0 0 1.4em;line-height:1.8}
#open-guide small{color:#efdebf;font-size:14px}
#open-guide label{position:relative;display:inline-flex;align-items:center;background:#f3dfb8;padding:14px 24px;border-radius:7px;color:#211b12;cursor:pointer;font-weight:600}
#open-guide input{position:absolute;inset:0;width:100%;opacity:0;cursor:pointer}
#open-guide label:focus-within{outline:3px solid white;outline-offset:6px}
#open-guide #guide-error{margin-top:16px;background:#401d1a;padding:10px 16px}
#open-guide footer{position:absolute;bottom:3vh;font-size:13px;opacity:.84}
@media(max-height:560px){#open-guide{justify-content:flex-start}#open-guide footer{position:static;margin-top:12px}}
</style>
<div class="brand">${logo} MUSÉE DU LOUVRE</div>
<h1>卢浮宫离线导览</h1>
<p>选择同一版本的 <b>Louvre.html</b> 开始参观。<br>图片和档案会从电脑中按需读取。<br><small lang="en">Choose the matching Louvre.html to start the tour.<br>Images and records are read locally as you explore.</small></p>
<label>选择导览文件　·　Open guide<input id="choose-guide" type="file" accept=".html" aria-label="选择 Louvre.html / Choose Louvre.html"></label>
<p id="guide-error" role="alert" hidden>请确认选择的是同一版本的 Louvre.html。<br>Choose Louvre.html from the same edition.</p>
<footer>玻璃器厅　·　Salle des verres　 © 2024 Musée du Louvre, Dist. GrandPalaisRmn / Audrey Viger</footer></section>`
const out = base
  .replace(
    'href="/pyramid.svg"',
    () => 'href="data:image/svg+xml;base64,' + read('pyramid.svg').toString('base64') + '"',
  )
  .replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/, '')
  .replace(
    /<link rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/g,
    (_, path) => '<style>' + read(path).toString('utf8') + '</style>',
  )
  .replace(
    '</body>',
    () =>
      cover +
      '<script type="module">' +
      moduleSource.toString() +
      '\n' +
      unradix.toString() +
      '\n' +
      unquote.toString() +
      '\n' +
      unpack.toString() +
      '\n;(' +
      loader.toString() +
      ')(' +
      [index, size, first, last, script, Array.from(digits)].map((e) => JSON.stringify(e)).join(',') +
      ')</script></body>',
  )
writeFileSync('Louvre-reader.html', out + '\n<!--\n' + read('THIRD-PARTY.txt').toString('utf8') + '\n-->')
console.log('Indexed', Object.keys(index).length, 'resources in', size, 'bytes')
