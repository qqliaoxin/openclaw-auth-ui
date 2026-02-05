import { promises as fs } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const root = path.join(__dirname, '..')
const srcDir = path.join(root, 'public')
const outDir = path.join(root, 'dist')

async function ensureDir(p) {
  try {
    await fs.mkdir(p, { recursive: true })
  } catch {}
}

async function copyDir(src, dest) {
  await ensureDir(dest)
  const entries = await fs.readdir(src, { withFileTypes: true })
  for (const e of entries) {
    const s = path.join(src, e.name)
    const d = path.join(dest, e.name)
    if (e.isDirectory()) {
      await copyDir(s, d)
    } else {
      const buf = await fs.readFile(s)
      await fs.writeFile(d, buf)
    }
  }
}

async function main() {
  await ensureDir(outDir)
  await copyDir(srcDir, outDir)
  console.log('Build output:', outDir)
}

main()
