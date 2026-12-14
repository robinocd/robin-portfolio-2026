import { useEffect, useRef } from 'react'
import * as THREE from 'three'

type Axis = 'x' | 'y' | 'z'

type TileGlyph =
  | 'star'
  | 'smiley'
  | 'knob'
  | 'crosshair'
  | 'pips4'
  | 'pips5'
  | 'pips3'
  | 'arrow'
  | 'bullseye'
  | 'eq'
  | 'plus'
  | 'xMark'
  | 'slider'
  | 'toggle'
  | 'diamond'
  | 'wave'
  | 'halfMoon'
  | 'play'
  | 'stripes'
  | 'ring'
  | 'spark'

interface CubeMove {
  axis: Axis
  layer: -1 | 0 | 1
  dir: 1 | -1
}

interface CubieRecord {
  group: THREE.Group
  grid: [number, number, number]
}

interface FrostedFaceSpec {
  tintTop: string
  tintBottom: string
  sheenAlpha: number
  rimColor: string
  innerStroke: string
  inkPrimary: string
  inkAccent: string
  opacity: number
  roughness: number
  // 3x3 row-major grid of playful studio glyphs (every tile has character)
  glyphs: readonly [
    TileGlyph, TileGlyph, TileGlyph,
    TileGlyph, TileGlyph, TileGlyph,
    TileGlyph, TileGlyph, TileGlyph,
  ]
}

// Restrained frosted translucent glass tints + playful tactile studio glyphs matched to the #E84133 console
const FROSTED_FACES: Record<'front' | 'back' | 'right' | 'left' | 'top' | 'bottom', FrostedFaceSpec> = {
  // +Z Front — Clear Warm-White Frosted Glass with playful charcoal & Signal Red marks
  front: {
    tintTop: '#FFFDF9',
    tintBottom: '#EDE8DF',
    sheenAlpha: 0.28,
    rimColor: 'rgba(255, 255, 255, 0.78)',
    innerStroke: 'rgba(20, 20, 18, 0.08)',
    inkPrimary: 'rgba(24, 23, 21, 0.84)',
    inkAccent: '#E84133',
    opacity: 0.82,
    roughness: 0.34,
    glyphs: [
      'star', 'slider', 'crosshair',
      'pips4', 'smiley', 'arrow',
      'bullseye', 'eq', 'plus',
    ],
  },
  // +X Right — Smoked Obsidian Frosted Glass with warm-white & Signal Red hardware marks
  right: {
    tintTop: '#342927',
    tintBottom: '#1C1716',
    sheenAlpha: 0.14,
    rimColor: 'rgba(255, 255, 255, 0.28)',
    innerStroke: 'rgba(0, 0, 0, 0.28)',
    inkPrimary: 'rgba(250, 248, 242, 0.84)',
    inkAccent: '#E84133',
    opacity: 0.82,
    roughness: 0.38,
    glyphs: [
      'knob', 'diamond', 'stripes',
      'halfMoon', 'star', 'toggle',
      'plus', 'wave', 'pips3',
    ],
  },
  // +Y Top — Soft Tonal Rose / Signal Frosted Glass with crisp bone-white playful marks
  top: {
    tintTop: '#F9B8B0',
    tintBottom: '#E6685C',
    sheenAlpha: 0.24,
    rimColor: 'rgba(255, 245, 242, 0.60)',
    innerStroke: 'rgba(130, 28, 20, 0.14)',
    inkPrimary: 'rgba(255, 253, 249, 0.90)',
    inkAccent: '#FFFDF9',
    opacity: 0.78,
    roughness: 0.34,
    glyphs: [
      'ring', 'eq', 'star',
      'xMark', 'pips5', 'play',
      'spark', 'wave', 'pips3',
    ],
  },
  // -X Left — Frosted Warm Mist Glass
  left: {
    tintTop: '#F7F1E8',
    tintBottom: '#DDD5C9',
    sheenAlpha: 0.22,
    rimColor: 'rgba(255, 255, 255, 0.62)',
    innerStroke: 'rgba(20, 20, 18, 0.10)',
    inkPrimary: 'rgba(24, 23, 21, 0.78)',
    inkAccent: '#E84133',
    opacity: 0.76,
    roughness: 0.36,
    glyphs: [
      'xMark', 'bullseye', 'spark',
      'wave', 'knob', 'arrow',
      'pips4', 'halfMoon', 'diamond',
    ],
  },
  // -Z Back — Deep Smoked Quartz Frosted Glass
  back: {
    tintTop: '#453533',
    tintBottom: '#2A201F',
    sheenAlpha: 0.14,
    rimColor: 'rgba(255, 245, 242, 0.26)',
    innerStroke: 'rgba(0, 0, 0, 0.24)',
    inkPrimary: 'rgba(250, 248, 242, 0.82)',
    inkAccent: '#E84133',
    opacity: 0.8,
    roughness: 0.4,
    glyphs: [
      'diamond', 'eq', 'star',
      'slider', 'bullseye', 'play',
      'plus', 'wave', 'ring',
    ],
  },
  // -Y Bottom — Frosted Ruby / Oxblood Glass
  bottom: {
    tintTop: '#D4564A',
    tintBottom: '#9E2B22',
    sheenAlpha: 0.18,
    rimColor: 'rgba(255, 232, 226, 0.42)',
    innerStroke: 'rgba(72, 12, 8, 0.20)',
    inkPrimary: 'rgba(255, 252, 248, 0.86)',
    inkAccent: '#FFFDF9',
    opacity: 0.78,
    roughness: 0.36,
    glyphs: [
      'star', 'ring', 'xMark',
      'pips4', 'spark', 'halfMoon',
      'diamond', 'wave', 'plus',
    ],
  },
}

// Curated reversible 7-move scramble choreographies (no back-to-back canceling axes)
const SCRAMBLE_SEQUENCES: readonly (readonly CubeMove[])[] = [
  [
    { axis: 'x', layer: 1, dir: -1 },
    { axis: 'y', layer: 1, dir: 1 },
    { axis: 'z', layer: 1, dir: -1 },
    { axis: 'x', layer: -1, dir: 1 },
    { axis: 'y', layer: -1, dir: -1 },
    { axis: 'z', layer: 1, dir: 1 },
    { axis: 'x', layer: 1, dir: 1 },
  ],
  [
    { axis: 'y', layer: 1, dir: -1 },
    { axis: 'z', layer: 1, dir: 1 },
    { axis: 'x', layer: -1, dir: -1 },
    { axis: 'y', layer: -1, dir: 1 },
    { axis: 'x', layer: 1, dir: -1 },
    { axis: 'z', layer: -1, dir: 1 },
    { axis: 'y', layer: 1, dir: 1 },
  ],
  [
    { axis: 'z', layer: 1, dir: 1 },
    { axis: 'x', layer: 1, dir: -1 },
    { axis: 'y', layer: -1, dir: 1 },
    { axis: 'z', layer: -1, dir: -1 },
    { axis: 'x', layer: -1, dir: 1 },
    { axis: 'y', layer: 1, dir: -1 },
    { axis: 'z', layer: 1, dir: -1 },
  ],
]

const AXIS_INDEX: Record<Axis, 0 | 1 | 2> = { x: 0, y: 1, z: 2 }

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

/**
 * Draws a crisp, legible, playful geometric/tactile studio glyph centered inside a tile cell.
 */
function drawPlayfulGlyph(
  ctx: CanvasRenderingContext2D,
  glyph: TileGlyph,
  cx: number,
  cy: number,
  r: number,
  primary: string,
  accent: string
): void {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  switch (glyph) {
    case 'star': {
      // Crisp 4-point sparkle star
      ctx.fillStyle = accent
      ctx.beginPath()
      const outer = r * 0.88
      const inner = r * 0.28
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 - Math.PI / 2
        const rad = i % 2 === 0 ? outer : inner
        const x = Math.cos(a) * rad
        const y = Math.sin(a) * rad
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()
      ctx.fill()
      break
    }

    case 'smiley': {
      // Playful Swiss studio smiley face inside a soft ring
      ctx.strokeStyle = primary
      ctx.lineWidth = r * 0.14
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2)
      ctx.stroke()

      // Eyes
      ctx.fillStyle = primary
      ctx.beginPath()
      ctx.arc(-r * 0.28, -r * 0.18, r * 0.11, 0, Math.PI * 2)
      ctx.arc(r * 0.28, -r * 0.18, r * 0.11, 0, Math.PI * 2)
      ctx.fill()

      // Warm smile arc
      ctx.strokeStyle = accent
      ctx.lineWidth = r * 0.15
      ctx.beginPath()
      ctx.arc(0, r * 0.04, r * 0.42, 0.22 * Math.PI, 0.78 * Math.PI)
      ctx.stroke()
      break
    }

    case 'knob': {
      // Mini Braun rotary dial glyph
      ctx.strokeStyle = primary
      ctx.lineWidth = r * 0.14
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2)
      ctx.stroke()

      ctx.strokeStyle = accent
      ctx.lineWidth = r * 0.18
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(r * 0.36, -r * 0.36)
      ctx.stroke()

      ctx.fillStyle = primary
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.14, 0, Math.PI * 2)
      ctx.fill()
      break
    }

    case 'crosshair': {
      ctx.strokeStyle = primary
      ctx.lineWidth = r * 0.12
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.54, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(-r * 0.82, 0)
      ctx.lineTo(-r * 0.34, 0)
      ctx.moveTo(r * 0.34, 0)
      ctx.lineTo(r * 0.82, 0)
      ctx.moveTo(0, -r * 0.82)
      ctx.lineTo(0, -r * 0.34)
      ctx.moveTo(0, r * 0.34)
      ctx.lineTo(0, r * 0.82)
      ctx.stroke()
      ctx.fillStyle = accent
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.13, 0, Math.PI * 2)
      ctx.fill()
      break
    }

    case 'pips4': {
      const o = r * 0.42
      const dotR = r * 0.16
      ctx.fillStyle = primary
      for (const [x, y] of [[-o, -o], [o, -o], [-o, o], [o, o]]) {
        ctx.beginPath()
        ctx.arc(x, y, dotR, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.fillStyle = accent
      ctx.beginPath()
      ctx.arc(o, -o, dotR, 0, Math.PI * 2)
      ctx.fill()
      break
    }

    case 'pips5': {
      const o = r * 0.48
      const dotR = r * 0.16
      ctx.fillStyle = primary
      for (const [x, y] of [[-o, -o], [o, -o], [0, 0], [-o, o], [o, o]]) {
        ctx.beginPath()
        ctx.arc(x, y, dotR, 0, Math.PI * 2)
        ctx.fill()
      }
      break
    }

    case 'pips3': {
      const o = r * 0.46
      const dotR = r * 0.16
      ctx.fillStyle = accent
      for (const [x, y] of [[-o, -o], [0, 0], [o, o]]) {
        ctx.beginPath()
        ctx.arc(x, y, dotR, 0, Math.PI * 2)
        ctx.fill()
      }
      break
    }

    case 'arrow': {
      ctx.strokeStyle = primary
      ctx.lineWidth = r * 0.16
      ctx.beginPath()
      ctx.moveTo(-r * 0.48, r * 0.48)
      ctx.lineTo(r * 0.48, -r * 0.48)
      ctx.moveTo(-r * 0.06, -r * 0.48)
      ctx.lineTo(r * 0.48, -r * 0.48)
      ctx.lineTo(r * 0.48, r * 0.06)
      ctx.stroke()
      break
    }

    case 'bullseye': {
      ctx.strokeStyle = primary
      ctx.lineWidth = r * 0.13
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = accent
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2)
      ctx.fill()
      break
    }

    case 'eq': {
      // 3 tactile equalizer bars with accented peak bar
      const bw = r * 0.22
      const gap = r * 0.42
      const bars = [
        { x: -gap, h: r * 0.62, fill: primary },
        { x: 0, h: r * 1.12, fill: accent },
        { x: gap, h: r * 0.82, fill: primary },
      ]
      bars.forEach(({ x, h, fill }) => {
        ctx.fillStyle = fill
        ctx.beginPath()
        ctx.roundRect(x - bw / 2, r * 0.56 - h, bw, h, bw / 2)
        ctx.fill()
      })
      break
    }

    case 'plus': {
      ctx.strokeStyle = primary
      ctx.lineWidth = r * 0.18
      ctx.beginPath()
      ctx.moveTo(-r * 0.54, 0)
      ctx.lineTo(r * 0.54, 0)
      ctx.moveTo(0, -r * 0.54)
      ctx.lineTo(0, r * 0.54)
      ctx.stroke()
      break
    }

    case 'xMark': {
      ctx.strokeStyle = primary
      ctx.lineWidth = r * 0.17
      const o = r * 0.44
      ctx.beginPath()
      ctx.moveTo(-o, -o)
      ctx.lineTo(o, o)
      ctx.moveTo(o, -o)
      ctx.lineTo(-o, o)
      ctx.stroke()
      break
    }

    case 'slider': {
      ctx.strokeStyle = primary
      ctx.lineWidth = r * 0.14
      ctx.beginPath()
      ctx.moveTo(-r * 0.72, 0)
      ctx.lineTo(r * 0.72, 0)
      ctx.stroke()
      ctx.fillStyle = accent
      ctx.beginPath()
      ctx.arc(r * 0.26, 0, r * 0.24, 0, Math.PI * 2)
      ctx.fill()
      break
    }

    case 'toggle': {
      ctx.strokeStyle = primary
      ctx.lineWidth = r * 0.13
      ctx.beginPath()
      ctx.roundRect(-r * 0.72, -r * 0.36, r * 1.44, r * 0.72, r * 0.36)
      ctx.stroke()
      ctx.fillStyle = accent
      ctx.beginPath()
      ctx.arc(r * 0.32, 0, r * 0.22, 0, Math.PI * 2)
      ctx.fill()
      break
    }

    case 'diamond': {
      ctx.strokeStyle = primary
      ctx.lineWidth = r * 0.15
      ctx.beginPath()
      ctx.moveTo(0, -r * 0.66)
      ctx.lineTo(r * 0.66, 0)
      ctx.lineTo(0, r * 0.66)
      ctx.lineTo(-r * 0.66, 0)
      ctx.closePath()
      ctx.stroke()
      break
    }

    case 'wave': {
      ctx.strokeStyle = primary
      ctx.lineWidth = r * 0.16
      ctx.beginPath()
      ctx.moveTo(-r * 0.72, 0)
      ctx.bezierCurveTo(-r * 0.36, -r * 0.65, -r * 0.12, -r * 0.65, 0, 0)
      ctx.bezierCurveTo(r * 0.12, r * 0.65, r * 0.36, r * 0.65, r * 0.72, 0)
      ctx.stroke()
      break
    }

    case 'halfMoon': {
      ctx.strokeStyle = primary
      ctx.lineWidth = r * 0.14
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.64, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = primary
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.64, -Math.PI / 2, Math.PI / 2)
      ctx.closePath()
      ctx.fill()
      break
    }

    case 'play': {
      ctx.fillStyle = primary
      ctx.beginPath()
      ctx.moveTo(-r * 0.38, -r * 0.56)
      ctx.lineTo(r * 0.58, 0)
      ctx.lineTo(-r * 0.38, r * 0.56)
      ctx.closePath()
      ctx.fill()
      break
    }

    case 'stripes': {
      ctx.strokeStyle = primary
      ctx.lineWidth = r * 0.15
      for (const offset of [-r * 0.42, 0, r * 0.42]) {
        ctx.beginPath()
        ctx.moveTo(offset - r * 0.24, r * 0.42)
        ctx.lineTo(offset + r * 0.24, -r * 0.42)
        ctx.stroke()
      }
      break
    }

    case 'ring': {
      ctx.strokeStyle = primary
      ctx.lineWidth = r * 0.16
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.58, 0, Math.PI * 2)
      ctx.stroke()
      break
    }

    case 'spark': {
      ctx.strokeStyle = primary
      ctx.lineWidth = r * 0.14
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3
        ctx.beginPath()
        ctx.moveTo(Math.cos(a) * r * 0.24, Math.sin(a) * r * 0.24)
        ctx.lineTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72)
        ctx.stroke()
      }
      ctx.fillStyle = accent
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.15, 0, Math.PI * 2)
      ctx.fill()
      break
    }
  }

  ctx.restore()
}

/**
 * Generates a soft, restrained studio softbox environment texture for subtle frosted glass sheen.
 */
function createSoftStudioEnvMap(renderer: THREE.WebGLRenderer): THREE.Texture {
  const envCanvas = document.createElement('canvas')
  envCanvas.width = 256
  envCanvas.height = 128
  const ctx = envCanvas.getContext('2d')

  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, 128)
    bg.addColorStop(0, '#FFF8F2')
    bg.addColorStop(0.45, '#F0DDD5')
    bg.addColorStop(0.75, '#C45348')
    bg.addColorStop(1, '#5A211C')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 256, 128)

    const box1 = ctx.createRadialGradient(72, 34, 4, 72, 34, 48)
    box1.addColorStop(0, 'rgba(255, 255, 255, 0.85)')
    box1.addColorStop(1, 'rgba(255, 255, 255, 0)')
    ctx.fillStyle = box1
    ctx.fillRect(0, 0, 256, 128)

    const box2 = ctx.createRadialGradient(196, 46, 4, 196, 46, 40)
    box2.addColorStop(0, 'rgba(255, 248, 240, 0.55)')
    box2.addColorStop(1, 'rgba(255, 248, 240, 0)')
    ctx.fillStyle = box2
    ctx.fillRect(0, 0, 256, 128)
  }

  const rawTex = new THREE.CanvasTexture(envCanvas)
  rawTex.mapping = THREE.EquirectangularReflectionMapping
  rawTex.colorSpace = THREE.SRGBColorSpace

  const pmrem = new THREE.PMREMGenerator(renderer)
  const envRT = pmrem.fromEquirectangular(rawTex)
  rawTex.dispose()
  pmrem.dispose()

  return envRT.texture
}

/**
 * Bakes a crisp 3x3 frosted glass face atlas (768x768) where every single cell has
 * a soft glassy bevel, subtle micro-frost grain, and its own playful studio glyph.
 */
function createPlayfulFrostedAtlas(
  spec: FrostedFaceSpec,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const atlasSize = 768
  const cell = atlasSize / 3 // 256px per tile
  const canvas = document.createElement('canvas')
  canvas.width = atlasSize
  canvas.height = atlasSize
  const ctx = canvas.getContext('2d')

  if (ctx) {
    let seed = 4219
    const rand = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }

    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const ox = col * cell
        const oy = row * cell

        ctx.save()
        ctx.beginPath()
        ctx.rect(ox, oy, cell, cell)
        ctx.clip()

        // Base translucent frosted glass gradient
        const baseGrad = ctx.createLinearGradient(ox, oy, ox + cell, oy + cell)
        baseGrad.addColorStop(0, spec.tintTop)
        baseGrad.addColorStop(1, spec.tintBottom)
        ctx.fillStyle = baseGrad
        ctx.fillRect(ox, oy, cell, cell)

        // Soft diagonal studio glass sheen
        const sheenGrad = ctx.createLinearGradient(ox, oy, ox + cell, oy + cell)
        sheenGrad.addColorStop(0, `rgba(255, 255, 255, ${spec.sheenAlpha})`)
        sheenGrad.addColorStop(0.42, `rgba(255, 255, 255, ${(spec.sheenAlpha * 0.25).toFixed(3)})`)
        sheenGrad.addColorStop(0.54, 'rgba(255, 255, 255, 0)')
        sheenGrad.addColorStop(1, `rgba(255, 255, 255, ${(spec.sheenAlpha * 0.32).toFixed(3)})`)
        ctx.fillStyle = sheenGrad
        ctx.fillRect(ox, oy, cell, cell)

        // Fine sandblasted micro-frost grain
        for (let i = 0; i < 240; i++) {
          const gx = ox + rand() * cell
          const gy = oy + rand() * cell
          ctx.fillStyle = rand() > 0.45 ? 'rgba(255, 255, 255, 0.055)' : 'rgba(20, 16, 14, 0.032)'
          ctx.fillRect(gx, gy, 1.5, 1.5)
        }

        // Crisp rounded inner glass bevel frame
        const inset = 11
        ctx.beginPath()
        ctx.roundRect(ox + inset, oy + inset, cell - inset * 2, cell - inset * 2, 24)
        ctx.strokeStyle = spec.rimColor
        ctx.lineWidth = 2.5
        ctx.stroke()

        ctx.strokeStyle = spec.innerStroke
        ctx.lineWidth = 2
        ctx.strokeRect(ox + 2, oy + 2, cell - 4, cell - 4)

        // Playful, characterful glyph centered in every tile
        const glyph = spec.glyphs[row * 3 + col]
        drawPlayfulGlyph(
          ctx,
          glyph,
          ox + cell / 2,
          oy + cell / 2,
          cell * 0.255,
          spec.inkPrimary,
          spec.inkAccent
        )

        ctx.restore()
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = Math.min(4, maxAnisotropy)
  texture.needsUpdate = true
  return texture
}

/**
 * Remaps one BoxGeometry face (4 sequential vertices) to the exact (col, row) slice of a 3x3 atlas.
 */
function remapFaceUV(
  geo: THREE.BoxGeometry,
  faceIdx: number,
  col: number,
  row: number
): void {
  const uv = geo.attributes.uv
  const u0 = col / 3
  const u1 = (col + 1) / 3
  const v0 = 1 - (row + 1) / 3
  const v1 = 1 - row / 3
  const base = faceIdx * 4

  for (let i = 0; i < 4; i++) {
    const idx = base + i
    const u = uv.getX(idx)
    const v = uv.getY(idx)
    uv.setXY(idx, u0 + u * (u1 - u0), v0 + v * (v1 - v0))
  }
}

/**
 * Quantizes a cubie's local position and rotation matrix to exact integer coordinates
 * and exact 90-degree orthogonal basis vectors — guarantees zero drift across infinite loops.
 */
function snapCubieTransform(cubie: CubieRecord): void {
  const gx = Math.max(-1, Math.min(1, Math.round(cubie.group.position.x)))
  const gy = Math.max(-1, Math.min(1, Math.round(cubie.group.position.y)))
  const gz = Math.max(-1, Math.min(1, Math.round(cubie.group.position.z)))

  cubie.group.position.set(gx, gy, gz)
  cubie.grid = [gx, gy, gz]

  const mat = new THREE.Matrix4().makeRotationFromQuaternion(cubie.group.quaternion)
  const e = mat.elements
  for (const idx of [0, 1, 2, 4, 5, 6, 8, 9, 10]) {
    e[idx] = Math.round(e[idx])
  }
  cubie.group.quaternion.setFromRotationMatrix(mat)
  cubie.group.scale.set(1, 1, 1)
}

/**
 * Playful, tactile frosted translucent glass 3D auto-solving Rubik's Cube rendered via
 * lightweight Three.js WebGL in the lower slot of the left red console panel.
 * - Every 3x3 tile carries a crisp playful studio glyph (smiley, stars, dials, dice pips,
 *   waves, toggles, crosshairs, equalizers) over frosted warm-white, smoked obsidian, and
 *   tonal rose-red translucent glass faces.
 * - Scrambles with a deterministic 7-move sequence, then plays the exact reverse sequence
 *   step-by-step back into alignment on a smooth 60fps continuous loop.
 * - `pointer-events-none` guarantees wheel/drag scroll over the left panel is never trapped.
 */
export function PortraitRubiksCube() {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    let disposed = false
    let rafId = 0
    let isVisible = true
    const disposables: { dispose: () => void }[] = []

    const width = Math.max(150, host.clientWidth || 184)
    const height = Math.max(150, host.clientHeight || 184)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }

    const isMobileViewport = window.innerWidth < 1024
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileViewport ? 2.5 : 1.25))
    renderer.setSize(width, height, false)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = isMobileViewport ? THREE.AgXToneMapping : THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = isMobileViewport ? 0.94 : 1.05
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.pointerEvents = 'none'
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const envMap = createSoftStudioEnvMap(renderer)
    scene.environment = envMap
    disposables.push(envMap)

    const camera = new THREE.PerspectiveCamera(31, width / height, 0.1, 40)
    camera.position.set(0, 0.25, 9.6)
    camera.lookAt(0, 0, 0)

    const ambient = new THREE.AmbientLight(0xfffaf6, 1.48)
    scene.add(ambient)

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.1)
    keyLight.position.set(4.5, 6.4, 7.2)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xffdfd8, 0.55)
    rimLight.position.set(-5.0, -3.5, 4.5)
    scene.add(rimLight)

    const floatRig = new THREE.Group()
    floatRig.rotation.set(0.32, -0.48, 0)
    scene.add(floatRig)

    const cubeRoot = new THREE.Group()
    floatRig.add(cubeRoot)

    const pivotGroup = new THREE.Group()
    cubeRoot.add(pivotGroup)

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy()

    const edgeSampleGeo = new THREE.BoxGeometry(0.915, 0.915, 0.915)
    const edgeGeo = new THREE.EdgesGeometry(edgeSampleGeo)
    edgeSampleGeo.dispose()
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.24,
    })
    disposables.push(edgeGeo, edgeMat)

    const coreMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x5c231e,
      transparent: true,
      opacity: 0.42,
      roughness: 0.52,
      metalness: 0.02,
      clearcoat: 0.25,
      clearcoatRoughness: 0.45,
      envMapIntensity: 0.5,
      depthWrite: true,
    })
    disposables.push(coreMaterial)

    const makeFaceMaterial = (spec: FrostedFaceSpec) => {
      const tex = createPlayfulFrostedAtlas(spec, maxAnisotropy)
      const mat = new THREE.MeshPhysicalMaterial({
        map: tex,
        transparent: true,
        opacity: spec.opacity,
        roughness: spec.roughness,
        metalness: 0.02,
        clearcoat: 0.5,
        clearcoatRoughness: 0.34,
        reflectivity: 0.45,
        envMapIntensity: 0.72,
        depthWrite: true,
      })
      disposables.push(tex, mat)
      return mat
    }

    const faceMats = {
      right: makeFaceMaterial(FROSTED_FACES.right),
      left: makeFaceMaterial(FROSTED_FACES.left),
      top: makeFaceMaterial(FROSTED_FACES.top),
      bottom: makeFaceMaterial(FROSTED_FACES.bottom),
      front: makeFaceMaterial(FROSTED_FACES.front),
      back: makeFaceMaterial(FROSTED_FACES.back),
    }

    const cubies: CubieRecord[] = []

    for (let gx = -1; gx <= 1; gx++) {
      for (let gy = -1; gy <= 1; gy++) {
        for (let gz = -1; gz <= 1; gz++) {
          const geo = new THREE.BoxGeometry(0.915, 0.915, 0.915)
          disposables.push(geo)

          // Three.js BoxGeometry face order: 0:+X, 1:-X, 2:+Y, 3:-Y, 4:+Z, 5:-Z
          if (gx === 1) remapFaceUV(geo, 0, 1 - gz, 1 - gy)
          if (gx === -1) remapFaceUV(geo, 1, gz + 1, 1 - gy)
          if (gy === 1) remapFaceUV(geo, 2, gx + 1, gz + 1)
          if (gy === -1) remapFaceUV(geo, 3, gx + 1, 1 - gz)
          if (gz === 1) remapFaceUV(geo, 4, gx + 1, 1 - gy)
          if (gz === -1) remapFaceUV(geo, 5, 1 - gx, 1 - gy)
          geo.attributes.uv.needsUpdate = true

          const materials: THREE.Material[] = [
            gx === 1 ? faceMats.right : coreMaterial,
            gx === -1 ? faceMats.left : coreMaterial,
            gy === 1 ? faceMats.top : coreMaterial,
            gy === -1 ? faceMats.bottom : coreMaterial,
            gz === 1 ? faceMats.front : coreMaterial,
            gz === -1 ? faceMats.back : coreMaterial,
          ]

          const mesh = new THREE.Mesh(geo, materials)
          const rimEdges = new THREE.LineSegments(edgeGeo, edgeMat)
          const group = new THREE.Group()
          group.position.set(gx, gy, gz)
          group.add(mesh)
          group.add(rimEdges)
          cubeRoot.add(group)

          cubies.push({ group, grid: [gx, gy, gz] })
        }
      }
    }

    // Continuous state machine: hold_solved -> scramble -> hold_scrambled -> solve -> hold_solved
    type Phase = 'hold_solved' | 'scramble' | 'hold_scrambled' | 'solve'

    let seqIdx = 0
    let phase: Phase = 'hold_solved'
    let phaseWait = 1.45
    let moveQueue: CubeMove[] = []
    let activeMove: {
      move: CubeMove
      cubies: CubieRecord[]
      elapsed: number
      duration: number
    } | null = null
    let betweenMovePause = 0

    const beginMove = (move: CubeMove, duration: number) => {
      const axisIdx = AXIS_INDEX[move.axis]
      const slice = cubies.filter((c) => c.grid[axisIdx] === move.layer)
      pivotGroup.rotation.set(0, 0, 0)
      floatRig.updateMatrixWorld(true)
      slice.forEach((c) => {
        pivotGroup.attach(c.group)
      })
      activeMove = { move, cubies: slice, elapsed: 0, duration }
    }

    const finishMove = () => {
      if (!activeMove) return
      const { move, cubies: slice } = activeMove
      pivotGroup.rotation[move.axis] = move.dir * (Math.PI / 2)
      floatRig.updateMatrixWorld(true)
      slice.forEach((c) => {
        cubeRoot.attach(c.group)
        snapCubieTransform(c)
      })
      pivotGroup.rotation.set(0, 0, 0)
      pivotGroup.updateMatrixWorld(true)
      activeMove = null
    }

    let lastTime = performance.now()
    let totalTime = 0

    const tick = (now: number) => {
      rafId = 0
      if (disposed || !isVisible || document.hidden) return

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now
      totalTime += dt

      // Calm isometric 3D floating orbit showcasing all 3 playful frosted faces cleanly
      const targetRotX =
        phase === 'hold_solved'
          ? 0.34 + Math.sin(totalTime * 0.85) * 0.045
          : 0.4 + Math.sin(totalTime * 0.85) * 0.06
      const targetRotY =
        phase === 'hold_solved'
          ? -0.5 + Math.sin(totalTime * 0.6) * 0.1
          : -0.6 + Math.sin(totalTime * 0.6) * 0.14
      const targetBobY = Math.sin(totalTime * 1.45) * 0.085

      const lerpFactor = 1 - Math.exp(-3.4 * dt)
      floatRig.rotation.x += (targetRotX - floatRig.rotation.x) * lerpFactor
      floatRig.rotation.y += (targetRotY - floatRig.rotation.y) * lerpFactor
      floatRig.position.y += (targetBobY - floatRig.position.y) * lerpFactor

      // Advance scramble / reverse-solve state machine
      if (activeMove) {
        activeMove.elapsed += dt
        const progress = Math.min(1, activeMove.elapsed / activeMove.duration)
        const eased = easeInOutCubic(progress)
        pivotGroup.rotation[activeMove.move.axis] =
          activeMove.move.dir * (Math.PI / 2) * eased

        if (progress >= 1) {
          finishMove()
          betweenMovePause = phase === 'solve' ? 0.11 : 0.065
        }
      } else if (betweenMovePause > 0) {
        betweenMovePause -= dt
      } else if (phase === 'hold_solved') {
        phaseWait -= dt
        if (phaseWait <= 0) {
          phase = 'scramble'
          moveQueue = [...SCRAMBLE_SEQUENCES[seqIdx % SCRAMBLE_SEQUENCES.length]]
        }
      } else if (phase === 'scramble') {
        const next = moveQueue.shift()
        if (next) {
          beginMove(next, 0.36)
        } else {
          phase = 'hold_scrambled'
          phaseWait = 0.65
        }
      } else if (phase === 'hold_scrambled') {
        phaseWait -= dt
        if (phaseWait <= 0) {
          phase = 'solve'
          const currentSeq = SCRAMBLE_SEQUENCES[seqIdx % SCRAMBLE_SEQUENCES.length]
          moveQueue = [...currentSeq]
            .reverse()
            .map((m) => ({ axis: m.axis, layer: m.layer, dir: (m.dir * -1) as 1 | -1 }))
        }
      } else if (phase === 'solve') {
        const next = moveQueue.shift()
        if (next) {
          beginMove(next, 0.46)
        } else {
          seqIdx = (seqIdx + 1) % SCRAMBLE_SEQUENCES.length
          phase = 'hold_solved'
          phaseWait = 2.65
        }
      }

      renderer.render(scene, camera)
      rafId = window.requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (disposed || !isVisible || document.hidden || rafId) return
      lastTime = performance.now()
      rafId = window.requestAnimationFrame(tick)
    }

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop()
      } else {
        startLoop()
      }
    }

    const ro = new ResizeObserver(() => {
      const nextW = Math.max(120, host.clientWidth)
      const nextH = Math.max(120, host.clientHeight)
      const mobileNow = window.innerWidth < 1024
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileNow ? 2.5 : 1.25))
      renderer.toneMapping = mobileNow ? THREE.AgXToneMapping : THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = mobileNow ? 0.94 : 1.05
      camera.aspect = nextW / nextH
      camera.updateProjectionMatrix()
      renderer.setSize(nextW, nextH, false)
    })
    ro.observe(host)

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0]
              isVisible = Boolean(entry?.isIntersecting)
              if (isVisible) {
                startLoop()
              } else {
                stopLoop()
              }
            },
            { threshold: 0.05 }
          )
        : null
    io?.observe(host)

    document.addEventListener('visibilitychange', onVisibilityChange)
    startLoop()

    return () => {
      disposed = true
      stopLoop()
      document.removeEventListener('visibilitychange', onVisibilityChange)
      ro.disconnect()
      io?.disconnect()
      disposables.forEach((d) => d.dispose())
      renderer.dispose()
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative flex flex-col items-center justify-center select-none"
    >
      <div
        ref={hostRef}
        className="pointer-events-none h-[184px] w-[184px] xl:h-[208px] xl:w-[208px]"
      />
      {/* Soft diffused shadow directly beneath the floating frosted glass cube */}
      <span
        className="pointer-events-none -mt-[12px] block h-[14px] w-[112px] rounded-full xl:w-[126px]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(68, 12, 6, 0.24) 0%, rgba(68, 12, 6, 0) 72%)',
        }}
      />
    </div>
  )
}
