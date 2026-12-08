export type PaperPattern = 'grid' | 'dots' | 'plain'

export const PAPER_PATTERNS: { id: PaperPattern; label: string }[] = [
  { id: 'dots', label: 'Dots' },
  { id: 'grid', label: 'Grid' },
  { id: 'plain', label: 'Plain' },
]

let cachedGrainDataUrl: string | null = null

/**
 * Generates ONE tiny 128x128 monochrome cotton paper fiber grain PNG data-URI
 * on an offscreen canvas (alpha ~0.035 baked in) so the browser caches it as a
 * static repeating bitmap with zero SVG filter or mix-blend-mode GPU repaints.
 */
export function getPaperGrainDataUrl(): string {
  if (cachedGrainDataUrl) return cachedGrainDataUrl
  if (typeof document === 'undefined') return ''

  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  const img = ctx.createImageData(size, size)
  const d = img.data

  // Deterministic PRNG for clean, repeatable archival paper texture
  let seed = 4219
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  for (let i = 0; i < d.length; i += 4) {
    const v = rand()
    // Subtle dark/light cotton speckles at ~0.035 max opacity
    const isLight = v > 0.52
    const shade = isLight ? 255 : 22
    const alpha = Math.floor((Math.abs(v - 0.5) * 2) * 255 * 0.035)
    d[i] = shade
    d[i + 1] = shade - (isLight ? 2 : 2)
    d[i + 2] = shade - (isLight ? 6 : 4)
    d[i + 3] = alpha
  }

  ctx.putImageData(img, 0, 0)
  cachedGrainDataUrl = canvas.toDataURL('image/png')
  return cachedGrainDataUrl
}

export function getPaperBackgroundStyle(pattern: PaperPattern, grainUrl: string): React.CSSProperties {
  const layers: string[] = []
  const sizes: string[] = []

  if (grainUrl) {
    layers.push(`url(${grainUrl})`)
    sizes.push('128px 128px')
  }

  if (pattern === 'grid') {
    layers.push(
      'linear-gradient(to right, rgba(20, 20, 18, 0.055) 1px, transparent 1px)',
      'linear-gradient(to bottom, rgba(20, 20, 18, 0.055) 1px, transparent 1px)'
    )
    sizes.push('24px 24px', '24px 24px')
  } else if (pattern === 'dots') {
    layers.push('radial-gradient(circle, rgba(20, 20, 18, 0.14) 1px, transparent 1px)')
    sizes.push('24px 24px')
  }

  return {
    backgroundColor: '#F5F3EC',
    backgroundImage: layers.length ? layers.join(', ') : 'none',
    backgroundSize: sizes.length ? sizes.join(', ') : undefined,
    backgroundRepeat: 'repeat',
  }
}
