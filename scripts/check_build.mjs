// Validate the emitted script, including name collisions introduced by
// minification, before packaging the web entry point into the offline tour.
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const html = readFileSync('dist/index.html', 'utf8')
const entries = [...html.matchAll(/<script\b[^>]*\bsrc="(\/assets\/[\w.-]+\.js)"/g)]
if (!entries.length) throw new Error('Missing JavaScript entry point in dist/index.html')
for (const [, path] of entries) {
  execFileSync(process.execPath, ['--check', 'dist' + path], { stdio: 'inherit' })
}

