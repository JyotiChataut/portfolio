import { mkdir, readdir, writeFile } from 'node:fs/promises'
import { dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const inputDir = join(root, 'public', 'images')
const outputDir = join(inputDir, 'optimized')
const candidateWidths = [640, 1280, 1920]
const excluded = new Set(['og-image.jpg'])

const files = (await readdir(inputDir))
  .filter((file) => /\.(jpe?g|png)$/i.test(file))
  .filter((file) => !excluded.has(file))
  .sort()

await mkdir(outputDir, { recursive: true })

const manifest = {}

for (const file of files) {
  const inputPath = join(inputDir, file)
  const basename = file.slice(0, -extname(file).length)
  const metadata = await sharp(inputPath).metadata()
  const { width: originalWidth, height: originalHeight } = metadata
  if (!originalWidth || !originalHeight) continue

  const widths = candidateWidths
    .filter((width) => width < originalWidth)
    .concat(originalWidth)
    .sort((a, b) => a - b)

  for (const width of widths) {
    const source = () => {
      const image = sharp(inputPath)
      return width === originalWidth ? image : image.resize({ width })
    }
    await source()
      .avif({ quality: 55 })
      .toFile(join(outputDir, `${basename}-${width}.avif`))
    await source()
      .webp({ quality: 72 })
      .toFile(join(outputDir, `${basename}-${width}.webp`))
  }

  manifest[basename] = {
    width: originalWidth,
    height: originalHeight,
    widths,
  }
}

await writeFile(join(outputDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)
console.log(`Optimized ${files.length} images`)
