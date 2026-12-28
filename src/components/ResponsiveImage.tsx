import manifest from '../../public/images/optimized/manifest.json'

type ResponsiveImageProps = {
  src: string
  alt: string
  sizes?: string
  className?: string
  loading?: 'lazy' | 'eager'
  onLoad?: () => void
  onError?: () => void
}

type ManifestEntry = {
  width: number
  height: number
  widths: number[]
}

const entries = manifest as Record<string, ManifestEntry>

function basenameOf(src: string): string {
  const file = src.split('/').pop() ?? ''
  const dot = file.lastIndexOf('.')
  return dot === -1 ? file : file.slice(0, dot)
}

export default function ResponsiveImage({
  src,
  alt,
  sizes,
  className,
  loading = 'lazy',
  onLoad,
  onError,
}: ResponsiveImageProps) {
  const basename = basenameOf(src)
  const entry = entries[basename]

  if (!entry) {
    return (
      <img
        src={src}
        alt={alt}
        sizes={sizes}
        className={className}
        loading={loading}
        decoding="async"
        onLoad={onLoad}
        onError={onError}
      />
    )
  }

  const buildSrcSet = (ext: 'avif' | 'webp') =>
    entry.widths
      .map((width) => `/images/optimized/${basename}-${width}.${ext} ${width}w`)
      .join(', ')

  const srcSetAvif = buildSrcSet('avif')
  const srcSetWebp = buildSrcSet('webp')

  return (
    <picture>
      <source type="image/avif" srcSet={srcSetAvif} sizes={sizes} />
      <source type="image/webp" srcSet={srcSetWebp} sizes={sizes} />
      <img
        src={src}
        alt={alt}
        width={entry.width}
        height={entry.height}
        loading={loading}
        decoding="async"
        className={className}
        onLoad={onLoad}
        onError={onError}
      />
    </picture>
  )
}
