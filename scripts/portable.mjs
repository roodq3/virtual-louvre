// Keep the large offline edition streamable. Each inert script contains
// one file, with HTML delimiters escaped before the HTML parser sees it.
// Use --base64 to write the older, larger offline format.
import { existsSync, readFileSync, readdirSync, renameSync, openSync, closeSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'

// Only the application needs decompression at startup. Keep the photographs
// and catalogue shards independently addressable for random-access reading.
export function bundleModule(data) {
  return gzipSync(data, { level: 9 }).toString('base64')
}

export async function moduleSource(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Response(stream).text()
}

// 124 ASCII characters remain after NUL, CR, LF and "<" are reserved.
// Seven base-124 digits fit six bytes (48 bits), exactly representable
// without BigInt. The final block is zero-padded only for arithmetic.
export const digits = Uint8Array.from({ length: 128 }, (_, i) => i).filter(
  (i) => ![0, 10, 13, 60].includes(i),
)
export function pack(data) {
  const out = Buffer.allocUnsafe(7 * Math.ceil(data.length / 6))
  for (let i = 0, j = 0; i < data.length; i += 6, j += 7) {
    let n = 0
    for (let k = 0; k < 6; k++) n = n * 256 + (data[i + k] || 0)
    for (let k = 6; k >= 0; k--) {
      out[j + k] = digits[n % 124]
      n = Math.floor(n / 124)
    }
  }
  return out
}
export function unpack(text, size, table) {
  const data = new Uint8Array(size)
  if (text.length !== 7 * Math.ceil(size / 6)) throw Error('Invalid embedded image length')
  for (let i = 0, j = 0; i < text.length; i += 7, j += 6) {
    let n = 0
    for (let k = 0; k < 7; k++) n = n * 124 + table[text.charCodeAt(i + k)]
    if (n >= 281474976710656) throw Error('Invalid embedded image data')
    const hi = Math.floor(n / 4294967296)
    data[j] = hi >>> 8
    data[j + 1] = hi
    data[j + 2] = n >>> 24
    data[j + 3] = n >>> 16
    data[j + 4] = n >>> 8
    data[j + 5] = n
  }
  return data
}
// A local HTML document can use a legacy single-byte encoding. Quote all
// HTML script delimiters, line breaks, the marker and unmapped CP1252
// codes. Each encoded byte is exactly one DOM code unit and one file byte.
const quoteCodes = [127, 0, 10, 13, 60, 129, 141, 143, 144, 157]
const escapes = new Uint8Array(256)
quoteCodes.forEach((d, i) => (escapes[d] = 48 + i))
export function densePack(data) {
  const out = Buffer.allocUnsafe(data.length * 2)
  let j = 0
  for (let i = 0; i < data.length; i++) {
    const code = data[i],
      escaped = escapes[code]
    if (escaped) {
      out[j++] = 127
      out[j++] = escaped
    } else out[j++] = code
  }
  return out.subarray(0, j)
}
export function unquote(text, size) {
  if (!Number.isSafeInteger(size) || size < 0 || text.length < size || text.length > size * 2)
    throw Error('Invalid encoded size')
  const data = new Uint8Array(size)
  const quoted = [127, 0, 10, 13, 60, 129, 141, 143, 144, 157]
  const glyphs = [
    8364, -1, 8218, 402, 8222, 8230, 8224, 8225, 710, 8240, 352, 8249, 338, -1, 381, -1, -1, 8216, 8217, 8220,
    8221, 8226, 8211, 8212, 732, 8482, 353, 8250, 339, -1, 382, 376,
  ]
  let j = 0
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i)
    if (c === 127) {
      const value = quoted[text.charCodeAt(++i) - 48]
      if (value === undefined) throw Error('Invalid escaped byte')
      data[j++] = value
    } else if (c > 255) {
      const id = glyphs.indexOf(c)
      if (id < 0) throw Error('Invalid byte')
      data[j++] = id + 128
    } else {
      if (c === 0 || c === 10 || c === 13 || c === 60 || (c >= 128 && c <= 159))
        throw Error('Invalid raw byte')
      data[j++] = c
    }
  }
  if (j !== size) throw Error('Mismatched decoded length')
  return data
}

// Encode base-256 input with the 246 HTML-safe symbols used by densePack.
// At every byte boundary state is in [2^15, 246*2^15). Shifting it
// by eight bits never sets the sign bit. The decoder walks forward,
// consuming one or two digits until it can recover the next byte.
// Three leading digits hold the final state, including for empty files.
const symbols = Uint8Array.from({ length: 256 }, (_, i) => i).filter((i) => !escapes[i])
export function radixPack(data) {
  const out = Buffer.allocUnsafe(3 + data.length + Math.ceil(data.length / 100))
  let j = out.length,
    state = 32768
  for (let i = data.length - 1; i >= 0; i--) {
    state = (state << 8) | data[i]
    while (state >= 32768 * 246) {
      out[--j] = symbols[state % 246]
      state = Math.floor(state / 246)
    }
  }
  for (let k = 0; k < 3; k++) {
    out[--j] = symbols[state % 246]
    state = Math.floor(state / 246)
  }
  if (state || j < 0) throw Error('Radix overflow')
  return out.subarray(j)
}

// Embedded as source in the standalone page and in the range reader.
// Build the two inverse tables once, mapping CP1252 glyphs in DOM text
// back to the same digits as in the original file.
export function unradix(text, size) {
  if (
    !Number.isSafeInteger(size) ||
    size < 0 ||
    text.length < 3 + size ||
    text.length > 3 + size + Math.ceil(size / 100)
  )
    throw Error('Invalid radix size')
  if (!unradix.bytes) {
    const glyphs = [
      8364, -1, 8218, 402, 8222, 8230, 8224, 8225, 710, 8240, 352, 8249, 338, -1, 381, -1, -1, 8216, 8217,
      8220, 8221, 8226, 8211, 8212, 732, 8482, 353, 8250, 339, -1, 382, 376,
    ]
    const blocked = [127, 0, 10, 13, 60, 129, 141, 143, 144, 157]
    const bytes = new Int16Array(256).fill(-1)
    const chars = new Int16Array(8483).fill(-1)
    for (let code = 0, d = 0; code < 256; code++) {
      if (blocked.includes(code)) continue
      const c = code >= 128 && code < 160 ? glyphs[code - 128] : code
      bytes[code] = chars[c] = d++
    }
    unradix.bytes = bytes
    unradix.chars = chars
  }
  const dom = typeof text === 'string'
  const table = dom ? unradix.chars : unradix.bytes
  let j = 0,
    state = 0
  for (; j < 3; j++) {
    const digit = table[dom ? text.charCodeAt(j) : text[j]]
    if (!(digit >= 0)) throw Error('Invalid radix digit')
    state = state * 246 + digit
  }
  if (state < 32768 || state >= 32768 * 246) throw Error('Invalid radix header')
  const data = new Uint8Array(size)
  for (let i = 0; i < size; i++) {
    while (state < 256 * 32768) {
      const digit = table[dom ? text.charCodeAt(j) : text[j]]
      j++
      if (!(digit >= 0)) throw Error('Invalid radix digit')
      state = state * 246 + digit
    }
    data[i] = state & 255
    state >>>= 8
  }
  if (state !== 32768 || j !== text.length) throw Error('Invalid radix end')
  return data
}

const read = (file) => readFileSync('dist/' + file)
const ascii = (text) => text.replace(/[^\x00-\x7f]/gu, (c) => '&#' + c.codePointAt(0) + ';')
export function build(output, compact = true, share = false, dense = false, radix = false) {
  const index = '.progress/packed-views.json'
  if (existsSync(index))
    for (const key of Object.keys(JSON.parse(readFileSync(index))))
      if (!existsSync('dist' + key)) throw Error('Run npm run build first to include all studio photos')
  if (radix) dense = true
  if (dense && !compact) throw Error('Incompatible encoding flags')
  const html = read('index.html')
    .toString('utf8')
    .replace(
      'href="/pyramid.svg"',
      () => 'href="data:image/svg+xml;base64,' + read('pyramid.svg').toString('base64') + '"',
    )
    .replace(
      /<link rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/g,
      (_, path) =>
        '<style>' +
        read(path)
          .toString('utf8')
          .replace(/[^\x00-\x7f]/gu, (c) => '\\' + c.codePointAt(0).toString(16) + ' ') +
        '</style>',
    )
  const match = html.match(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/)
  if (!match) throw Error('Missing entry module')
  const out = openSync(output + '.tmp', 'w')
  const append = (data) => writeFileSync(out, data)
  try {
    let header = html.slice(0, match.index)
    if (dense) {
      const charset = /<meta charset="utf-8"\s*\/?>/i
      if (!charset.test(header)) throw Error('Missing UTF-8 declaration')
      header = header.replace(charset, '<meta charset="windows-1252">')
    }
    append(ascii(header) + '\n')
    append(`<script>
  window.louvreMedia=new Map();
  window.louvreBytes=function(text){
    if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(text);
    const binary=atob(text),out=new Uint8Array(binary.length);
    for(let j=0;j<binary.length;j++)out[j]=binary.charCodeAt(j);
    return out;
  }
  </script>\n`)
    if (dense) {
      append(`<script>\n${radix ? unradix.toString() : unquote.toString()}\n</script>\n`)
    } else if (compact) {
      append(`<script>
      const table=new Uint8Array(128)
      ;${JSON.stringify(Array.from(digits))}.forEach((d,i)=>table[d]=i)
      ${unpack.toString()}
    </script>\n`)
    }
    let batchSize = 0
    // A single photograph can be both a walk-up texture and a catalogue
    // plate. Keep all of its paths, even when they share the same bytes.
    const originals = new Map()
    const decoder = radix
      ? 'unradix(node.textContent,+node.dataset.radix)'
      : dense
        ? 'unquote(node.textContent,+node.dataset.raw)'
        : compact
          ? 'unpack(node.textContent,+node.dataset.length,table)'
          : 'window.louvreBytes(node.textContent)'
    const value = share
      ? 'node.dataset.copy ? window.louvreMedia.get(node.dataset.copy) : ' + decoder
      : decoder
    const flush = () => {
      if (!batchSize) return
      append(`<script>
      for(const node of document.querySelectorAll('script[data-resource]')){
        window.louvreMedia.set(node.dataset.resource,${value})
        node.remove()
      }
    </script>\n`)
      batchSize = 0
    }
    for (const file of readdirSync('dist', { recursive: true }).sort()) {
      if (!/\.(jpg|png|svg|json\.gz)$/.test(file)) continue
      const key = JSON.stringify('/' + file.replaceAll('\\', '/'))
      if (!/^"\/[a-zA-Z0-9_./-]+"$/.test(key)) throw Error('Unsupported media filename ' + key)
      const data = read(file)
      if (share) {
        const fingerprint = createHash('sha256').update(data).digest('hex')
        const first = originals.get(fingerprint)
        if (first) {
          if (!read(first.file).equals(data)) throw Error('Conflicting media digests')
          append(
            '<script type="application/octet-stream" data-resource=' +
              key +
              ' data-copy=' +
              first.key +
              '></script>\n',
          )
          batchSize += 1
          continue
        }
        originals.set(fingerprint, { key, file })
      }
      batchSize += data.length
      append(
        '<script type="application/octet-stream" data-resource=' +
          key +
          (dense
            ? (radix ? ' data-radix="' : ' data-raw="') + data.length + '"'
            : compact
              ? ' data-length="' + data.length + '"'
              : '') +
          '>',
      )
      append(
        radix ? radixPack(data) : dense ? densePack(data) : compact ? pack(data) : data.toString('base64'),
      )
      append('</script>\n')
      if (batchSize >= 4 * 1024 * 1024) flush()
    }
    flush()
    append(
      ascii(
        html.slice(match.index + match[0].length).replace(
          '</body>',
          () => `<script type="module">
   const entry=document.createElement('script')
   entry.type="module"
   entry.textContent=await (${moduleSource.toString()})(window.louvreBytes("${bundleModule(read(match[1]))}"))
   delete window.louvreBytes
   document.head.appendChild(entry)
  </script></body>`,
        ),
      ),
    )
    append('\n<!--\n' + ascii(read('THIRD-PARTY.txt').toString('utf8')) + '\n-->')
  } finally {
    closeSync(out)
  }
  renameSync(output + '.tmp', output)
}
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]))
  build(
    process.env.LOUVRE_OUTPUT || 'Louvre.html',
    !process.argv.includes('--base64'),
    process.argv.includes('--shared'),
    process.argv.includes('--dense'),
    process.argv.includes('--radix'),
  )
