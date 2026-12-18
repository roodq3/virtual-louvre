// Create a portable object URL only when the image or archive is requested.
const local = new Map()
export function asset(path) {
  if (!local.has(path)) {
    const array = globalThis.louvreMedia?.get(path)
    if (!array) return path
    const type = path.endsWith('.gz')
      ? 'application/gzip'
      : path.endsWith('.png')
        ? 'image/png'
        : path.endsWith('.svg')
          ? 'image/svg+xml'
          : 'image/jpeg'
    globalThis.louvreMedia.delete(path)
    local.set(path, URL.createObjectURL(new Blob([array], { type })) + '#' + path)
  }
  return local.get(path)
}
