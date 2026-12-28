// Materializa public/pool-images/<id>.jpg a partir de public/pool-images-src/<id>.b64.txt
// (fotos novas 2026-12-28; ver docs/fotos-creditos.md). Idempotente.
const fs = require('fs')
const path = require('path')
const SRC = path.join(__dirname, '..', 'public', 'pool-images-src')
const OUT = path.join(__dirname, '..', 'public', 'pool-images')
if (fs.existsSync(SRC)) {
  fs.mkdirSync(OUT, { recursive: true })
  let n = 0
  for (const f of fs.readdirSync(SRC)) {
    if (!f.endsWith('.b64.txt')) continue
    const id = f.replace(/\.b64\.txt$/, '')
    const dest = path.join(OUT, id + '.jpg')
    if (fs.existsSync(dest)) continue
    const b64 = fs.readFileSync(path.join(SRC, f), 'utf8').replace(/\s/g, '')
    fs.writeFileSync(dest, Buffer.from(b64, 'base64'))
    n++
  }
  console.log(`fotos-pool: ${n} JPG materializados`)
}
