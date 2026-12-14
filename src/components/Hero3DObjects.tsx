import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { playKeycapSpringSound, playPuckExpressionSound } from '../lib/sfx'

type PuckMood = 'normal' | 'happy' | 'wink' | 'sparkle'

const MOOD_CYCLE: ('happy' | 'wink' | 'sparkle')[] = ['happy', 'wink', 'sparkle']

function drawDotMatrixFace(
  ctx: CanvasRenderingContext2D,
  eyeOffsetX: number,
  eyeOffsetY: number,
  blinkAmount: number,
  mood: PuckMood
) {
  const size = ctx.canvas.width
  ctx.clearRect(0, 0, size, size)

  // Deep matte obsidian OLED backing
  ctx.fillStyle = '#060605'
  ctx.fillRect(0, 0, size, size)

  // Crisp subtle corner glass sheen (top-left only, zero center haze)
  const cornerSheen = ctx.createLinearGradient(size * 0.1, size * 0.08, size * 0.56, size * 0.52)
  cornerSheen.addColorStop(0, 'rgba(255, 255, 255, 0.055)')
  cornerSheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.012)')
  cornerSheen.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = cornerSheen
  ctx.fillRect(0, 0, size, size)

  // Faint unlit LED matrix grid for hardware authenticity
  const gridCols = 23
  const gridRows = 23
  const cell = size / (gridCols + 3.2)
  const startX = (size - (gridCols - 1) * cell) / 2
  const startY = (size - (gridRows - 1) * cell) / 2

  ctx.fillStyle = 'rgba(255, 255, 255, 0.032)'
  for (let r = 0; r < gridRows; r++) {
    for (let c = 0; c < gridCols; c++) {
      const cx = startX + c * cell
      const cy = startY + r * cell
      const dist = Math.hypot(cx - size / 2, cy - size / 2)
      if (dist < size * 0.435) {
        ctx.fillRect(cx - cell * 0.24, cy - cell * 0.24, cell * 0.48, cell * 0.48)
      }
    }
  }

  const shiftX = Math.round(eyeOffsetX * 2.2) * cell
  const shiftY = Math.round(eyeOffsetY * 1.9) * cell

  const drawPixel = (
    gx: number,
    gy: number,
    color = '#FBFBF8',
    glow = 'rgba(255,255,255,0.62)'
  ) => {
    const px = size / 2 + gx * cell + shiftX
    const py = size / 2 + gy * cell + shiftY
    const dotSize = cell * 0.68
    ctx.save()
    ctx.shadowColor = glow
    ctx.shadowBlur = 10
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(px - dotSize / 2, py - dotSize / 2, dotSize, dotSize, dotSize * 0.22)
    ctx.fill()
    ctx.restore()
  }

  const drawNormalEye = (centerCol: number) => {
    const cols = [-2, -1, 0, 1, 2]
    const rows =
      blinkAmount > 0.62 ? [0] : blinkAmount > 0.24 ? [-1, 0, 1] : [-2, -1, 0, 1, 2]
    for (const r of rows) {
      for (const c of cols) {
        if (rows.length === 5 && Math.abs(r) === 2 && Math.abs(c) === 2) continue
        drawPixel(centerCol + c, r - 0.35)
      }
    }
  }

  // Smooth symmetric rounded arch smiling eyes
  const drawHappyEye = (centerCol: number) => {
    const pts: [number, number][] = [
      [-1, -1],
      [0, -1],
      [1, -1],
      [-2, 0],
      [-1, 0],
      [1, 0],
      [2, 0],
      [-2, 1],
      [2, 1],
    ]
    for (const [c, r] of pts) {
      drawPixel(centerCol + c, r - 0.35)
    }
  }

  const drawSparkleEye = (centerCol: number) => {
    const pts: [number, number][] = [
      [0, -2],
      [0, -1],
      [0, 0],
      [0, 1],
      [0, 2],
      [-2, 0],
      [-1, 0],
      [1, 0],
      [2, 0],
    ]
    for (const [c, r] of pts) {
      drawPixel(centerCol + c, r - 0.35, '#FF5C4D', 'rgba(232,65,51,0.85)')
    }
  }

  if (mood === 'normal') {
    drawNormalEye(-4.5)
    drawNormalEye(4.5)
  } else if (mood === 'happy') {
    drawHappyEye(-4.5)
    drawHappyEye(4.5)
  } else if (mood === 'wink') {
    drawNormalEye(-4.5)
    for (const c of [-2, -1, 0, 1, 2]) {
      drawPixel(4.5 + c, -0.35)
    }
  } else {
    drawSparkleEye(-4.5)
    drawSparkleEye(4.5)
  }
}

function createSoftShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 120)
  grad.addColorStop(0, 'rgba(20, 18, 14, 0.34)')
  grad.addColorStop(0.45, 'rgba(20, 18, 14, 0.14)')
  grad.addColorStop(1, 'rgba(20, 18, 14, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function createRedLedHaloTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(128, 128, 22, 128, 128, 122)
  grad.addColorStop(0, 'rgba(255, 76, 58, 0.95)')
  grad.addColorStop(0.45, 'rgba(232, 65, 51, 0.45)')
  grad.addColorStop(1, 'rgba(232, 65, 51, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function createKeycapLabelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, 256, 128)

  // Small Signal Red status dot
  ctx.fillStyle = '#E84133'
  ctx.beginPath()
  ctx.arc(38, 62, 10, 0, Math.PI * 2)
  ctx.fill()

  // Crisp Swiss technical marking: R-01
  ctx.fillStyle = 'rgba(244, 240, 232, 0.9)'
  ctx.font = '600 44px -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif'
  ctx.textBaseline = 'middle'
  ctx.fillText('R-01', 62, 65)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

function createBackBadgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#CEC7B8'
  ctx.fillRect(0, 0, 256, 256)

  ctx.strokeStyle = 'rgba(20, 20, 18, 0.36)'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.arc(128, 128, 108, 0, Math.PI * 2)
  ctx.stroke()

  ctx.fillStyle = 'rgba(20, 20, 18, 0.78)'
  ctx.font = '600 32px "IBM Plex Mono", monospace, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('R·01', 128, 112)

  ctx.fillStyle = 'rgba(20, 20, 18, 0.52)'
  ctx.font = '600 14px -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.fillText('TACTILE UNIT', 128, 148)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

function createPuckLatheGeometry(): THREE.LatheGeometry {
  const R = 1.06
  const D = 0.58
  const points: THREE.Vector2[] = []

  const steps = 42
  const tStart = -Math.PI / 2
  const tEnd = 0.805

  for (let i = 0; i <= steps; i++) {
    const t = tStart + (tEnd - tStart) * (i / steps)
    const r = Math.max(0, R * Math.cos(t))
    const sinT = Math.sin(t)
    const y = Math.sign(sinT) * Math.pow(Math.abs(sinT), 0.82) * D
    points.push(new THREE.Vector2(r, y))
  }

  const lipY = Math.pow(Math.sin(tEnd), 0.82) * D
  points.push(new THREE.Vector2(0.726, lipY + 0.008))
  points.push(new THREE.Vector2(0.715, lipY + 0.002))
  points.push(new THREE.Vector2(0.708, lipY - 0.015))
  points.push(new THREE.Vector2(0.706, lipY - 0.058))
  points.push(new THREE.Vector2(0.0, lipY - 0.058))

  const geo = new THREE.LatheGeometry(points, 64)
  geo.rotateX(Math.PI / 2)
  geo.computeVertexNormals()
  return geo
}

function createFlushShoulderPad(
  torusRadius: number,
  tubeRadius: number,
  arcLength: number,
  material: THREE.Material,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.Group {
  const group = new THREE.Group()

  const arcGeo = track(new THREE.TorusGeometry(torusRadius, tubeRadius, 20, 28, arcLength))
  const arcMesh = new THREE.Mesh(arcGeo, material)
  arcMesh.userData.interactive = 'puck'
  group.add(arcMesh)

  const capGeo = track(new THREE.SphereGeometry(tubeRadius, 18, 18))
  const capStart = new THREE.Mesh(capGeo, material)
  capStart.position.set(torusRadius, 0, 0)
  capStart.userData.interactive = 'puck'
  group.add(capStart)

  const capEnd = new THREE.Mesh(capGeo, material)
  capEnd.position.set(
    torusRadius * Math.cos(arcLength),
    torusRadius * Math.sin(arcLength),
    0
  )
  capEnd.userData.interactive = 'puck'
  group.add(capEnd)

  group.scale.set(1, 1, 1.32)
  return group
}

export function Hero3DObjects() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const scene = new THREE.Scene()

    const width = container.clientWidth || 404
    const height = container.clientHeight || 420

    const camera = new THREE.PerspectiveCamera(29, width / height, 0.1, 50)
    camera.position.set(0, 0.06, 9.0)

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    })
    const isMobileViewport = window.innerWidth < 1024
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileViewport ? 2.5 : 1.25))
    renderer.setSize(width, height)
    renderer.toneMapping = isMobileViewport ? THREE.AgXToneMapping : THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = isMobileViewport ? 0.95 : 1.02
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.touchAction = 'pan-y'
    container.appendChild(renderer.domElement)

    // Studio IBL environment for crisp acrylic highlights without washing out matte surfaces
    const pmremGenerator = new THREE.PMREMGenerator(renderer)
    const roomEnv = new RoomEnvironment()
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04)
    scene.environment = envTarget.texture

    // Sculpted studio lighting for clear 3D volume and accurate Signal Red saturation
    const hemiLight = new THREE.HemisphereLight(0xfffaf2, 0xb5ada0, 0.72)
    scene.add(hemiLight)

    const keyLight = new THREE.DirectionalLight(0xfffdf8, 1.8)
    keyLight.position.set(-4.8, 6.2, 6.4)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xf6eee4, 0.82)
    rimLight.position.set(5.4, 3.0, -3.8)
    scene.add(rimLight)

    const fillLight = new THREE.DirectionalLight(0xeef3fa, 0.35)
    fillLight.position.set(3.4, -3.6, 3.8)
    scene.add(fillLight)

    const disposables: { dispose: () => void }[] = []
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item)
      return item
    }

    const shadowTex = track(createSoftShadowTexture())
    const redHaloTex = track(createRedLedHaloTexture())

    // =========================================================================
    // OBJECT 1: DOT-MATRIX COMPANION PUCK
    // =========================================================================
    const puckRoot = new THREE.Group()
    scene.add(puckRoot)

    const puckBodyGroup = new THREE.Group()
    puckRoot.add(puckBodyGroup)

    // Sculpted warm matte ceramic housing with genuine recessed screen cavity
    const puckShellGeo = track(createPuckLatheGeometry())
    const puckShellMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xe6e0d4,
        roughness: 0.48,
        metalness: 0.04,
        envMapIntensity: 0.58,
      })
    )
    const puckShell = new THREE.Mesh(puckShellGeo, puckShellMat)
    puckShell.userData.interactive = 'puck'
    puckBodyGroup.add(puckShell)

    // Precision equator parting seam
    const seamGeo = track(new THREE.TorusGeometry(1.059, 0.006, 8, 72))
    const seamMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xb2aba0,
        roughness: 0.72,
        metalness: 0.1,
      })
    )
    const seamMesh = new THREE.Mesh(seamGeo, seamMat)
    puckBodyGroup.add(seamMesh)

    // High-contrast recessed back badge plate for 360-degree drag detail
    const backBadgeTex = track(createBackBadgeTexture())
    const backBadgeGeo = track(new THREE.CircleGeometry(0.37, 48))
    const backBadgeMat = track(
      new THREE.MeshStandardMaterial({
        map: backBadgeTex,
        roughness: 0.54,
        metalness: 0.08,
        envMapIntensity: 0.5,
      })
    )
    const backBadgeMesh = new THREE.Mesh(backBadgeGeo, backBadgeMat)
    backBadgeMesh.rotation.y = Math.PI
    backBadgeMesh.position.z = -0.583
    backBadgeMesh.userData.interactive = 'puck'
    puckBodyGroup.add(backBadgeMesh)

    const backRingGeo = track(new THREE.TorusGeometry(0.37, 0.012, 12, 48))
    const backRingMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x9c9589,
        roughness: 0.55,
        metalness: 0.15,
      })
    )
    const backRingMesh = new THREE.Mesh(backRingGeo, backRingMat)
    backRingMesh.position.z = -0.582
    puckBodyGroup.add(backRingMesh)

    // Micro USB-C port detail on bottom rim
    const portGeo = track(new THREE.CapsuleGeometry(0.03, 0.115, 8, 12))
    portGeo.rotateZ(Math.PI / 2)
    const portMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x1a1a18,
        roughness: 0.5,
        metalness: 0.4,
      })
    )
    const portMesh = new THREE.Mesh(portGeo, portMat)
    portMesh.position.set(0, -1.045, 0)
    puckBodyGroup.add(portMesh)

    // Precision matte charcoal inner bezel ring hugging the recessed cavity
    const bezelGeo = track(new THREE.TorusGeometry(0.715, 0.022, 16, 64))
    const bezelMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x121210,
        roughness: 0.34,
        metalness: 0.22,
        envMapIntensity: 0.55,
      })
    )
    const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat)
    bezelMesh.position.z = 0.442
    bezelMesh.userData.interactive = 'puck'
    puckBodyGroup.add(bezelMesh)

    // Deep pitch-black OLED face with integrated clearcoat (zero floating smudge)
    const faceCanvas = document.createElement('canvas')
    faceCanvas.width = 512
    faceCanvas.height = 512
    const faceCtx = faceCanvas.getContext('2d')!
    drawDotMatrixFace(faceCtx, 0, 0, 0, 'normal')
    const faceTex = track(new THREE.CanvasTexture(faceCanvas))
    faceTex.colorSpace = THREE.SRGBColorSpace
    faceTex.anisotropy = 4

    const screenGeo = track(new THREE.CircleGeometry(0.71, 64))
    const screenMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x050504,
        emissive: 0xffffff,
        emissiveMap: faceTex,
        emissiveIntensity: 1.0,
        roughness: 0.12,
        metalness: 0.0,
        clearcoat: 0.9,
        clearcoatRoughness: 0.08,
        envMapIntensity: 0.22,
      })
    )
    const screenMesh = new THREE.Mesh(screenGeo, screenMat)
    screenMesh.position.z = 0.436
    screenMesh.userData.interactive = 'puck'
    puckBodyGroup.add(screenMesh)

    // True Signal Red contoured flush-fitting shoulder trigger pads
    const earMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xcf2419,
        roughness: 0.38,
        metalness: 0.04,
        envMapIntensity: 0.52,
      })
    )
    const earArc = 0.44
    const rightShoulderAngle = 0.79
    const leftShoulderAngle = Math.PI - rightShoulderAngle

    const rightEar = createFlushShoulderPad(1.012, 0.088, earArc, earMat, track)
    rightEar.rotation.z = rightShoulderAngle - earArc / 2
    puckBodyGroup.add(rightEar)

    const leftEar = createFlushShoulderPad(1.012, 0.088, earArc, earMat, track)
    leftEar.rotation.z = leftShoulderAngle - earArc / 2
    puckBodyGroup.add(leftEar)

    // Delicate micro CNC speaker pinholes seated flush on shell contour
    const pinholeGeo = track(new THREE.SphereGeometry(0.0135, 10, 10))
    const pinholeMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x5c5851,
        roughness: 0.9,
      })
    )
    const surfaceZ = (px: number, py: number) => {
      const r = Math.min(1.05, Math.hypot(px, py))
      const t = Math.acos(r / 1.06)
      return Math.pow(Math.sin(t), 0.82) * 0.58
    }

    const topPinholes: [number, number][] = [
      [0, 0.925],
      [-0.068, 0.896],
      [0.068, 0.896],
      [-0.036, 0.85],
      [0.036, 0.85],
    ]
    for (const [px, py] of topPinholes) {
      const dot = new THREE.Mesh(pinholeGeo, pinholeMat)
      dot.position.set(px, py, surfaceZ(px, py) - 0.005)
      puckBodyGroup.add(dot)
    }
    for (let i = -2; i <= 2; i++) {
      const angle = -Math.PI / 2 + i * 0.135
      const px = Math.cos(angle) * 0.892
      const py = Math.sin(angle) * 0.892
      const dot = new THREE.Mesh(pinholeGeo, pinholeMat)
      dot.position.set(px, py, surfaceZ(px, py) - 0.005)
      puckBodyGroup.add(dot)
    }

    // Grounded contact shadow beneath Companion Puck
    const puckShadowGeo = track(new THREE.PlaneGeometry(2.35, 0.72))
    const puckShadowMat = track(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.84,
      })
    )
    const puckShadow = new THREE.Mesh(puckShadowGeo, puckShadowMat)
    puckShadow.position.set(0, -1.24, -0.3)
    puckRoot.add(puckShadow)

    // =========================================================================
    // OBJECT 2: CLEAR-CAP MECHANICAL KEYCAP (Crystal acrylic + visible red LED)
    // =========================================================================
    const keycapRoot = new THREE.Group()
    scene.add(keycapRoot)

    const keycapPivot = new THREE.Group()
    keycapRoot.add(keycapPivot)

    // Sleeker Matte Charcoal mechanical housing base
    const baseGeo = track(new RoundedBoxGeometry(1.44, 0.56, 1.44, 6, 0.22))
    const baseMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x1d1d1b,
        roughness: 0.46,
        metalness: 0.1,
        envMapIntensity: 0.65,
      })
    )
    const baseMesh = new THREE.Mesh(baseGeo, baseMat)
    baseMesh.position.y = -0.14
    baseMesh.userData.interactive = 'keycap'
    keycapPivot.add(baseMesh)

    // Swiss technical front print decal (R-01) on base housing
    const labelTex = track(createKeycapLabelTexture())
    const labelGeo = track(new THREE.PlaneGeometry(0.44, 0.22))
    const labelMat = track(
      new THREE.MeshBasicMaterial({
        map: labelTex,
        transparent: true,
        depthWrite: false,
      })
    )
    const labelMesh = new THREE.Mesh(labelGeo, labelMat)
    labelMesh.position.set(0.34, -0.15, 0.724)
    keycapPivot.add(labelMesh)

    // Recessed switch well
    const wellGeo = track(new RoundedBoxGeometry(1.18, 0.12, 1.18, 4, 0.18))
    const wellMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0d0d0c,
        roughness: 0.7,
        metalness: 0.1,
      })
    )
    const wellMesh = new THREE.Mesh(wellGeo, wellMat)
    wellMesh.position.y = 0.105
    keycapPivot.add(wellMesh)

    // Visible Signal Red LED collar seated right around the clear acrylic base
    const ledGeo = track(new RoundedBoxGeometry(1.14, 0.065, 1.14, 4, 0.2))
    const ledMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xe84133,
        emissive: 0xff3b2b,
        emissiveIntensity: 0.28,
        roughness: 0.25,
      })
    )
    const ledMesh = new THREE.Mesh(ledGeo, ledMat)
    ledMesh.position.y = 0.145
    keycapPivot.add(ledMesh)

    // Soft additive red LED light-bleed halo inside the switch well (flashes on press)
    const ledHaloGeo = track(new THREE.PlaneGeometry(1.38, 1.38))
    const ledHaloMat = track(
      new THREE.MeshBasicMaterial({
        map: redHaloTex,
        transparent: true,
        opacity: 0.1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
    const ledHaloMesh = new THREE.Mesh(ledHaloGeo, ledHaloMat)
    ledHaloMesh.rotation.x = -Math.PI / 2
    ledHaloMesh.position.y = 0.182
    keycapPivot.add(ledHaloMesh)

    // Moving plunger group (depresses cleanly into switch well on press)
    const keycapPlunger = new THREE.Group()
    keycapPivot.add(keycapPlunger)

    // Inner satin warm-white keycap core (generous clearance inside acrylic wall)
    const innerCapGeo = track(new RoundedBoxGeometry(0.88, 0.58, 0.88, 6, 0.21))
    const innerCapMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xfbf9f4,
        roughness: 0.26,
        metalness: 0.02,
        envMapIntensity: 0.62,
      })
    )
    const innerCapMesh = new THREE.Mesh(innerCapGeo, innerCapMat)
    innerCapMesh.position.y = 0.34
    innerCapMesh.userData.interactive = 'keycap'
    keycapPlunger.add(innerCapMesh)

    // Crisp raised charcoal smiley face on top of inner cap
    const faceFeatureMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x16181c,
        roughness: 0.34,
        metalness: 0.14,
      })
    )
    const eyeGeo = track(new THREE.CylinderGeometry(0.068, 0.068, 0.038, 24))
    const leftKeyEye = new THREE.Mesh(eyeGeo, faceFeatureMat)
    leftKeyEye.position.set(-0.135, 0.635, 0.095)
    keycapPlunger.add(leftKeyEye)

    const rightKeyEye = new THREE.Mesh(eyeGeo, faceFeatureMat)
    rightKeyEye.position.set(0.135, 0.635, 0.095)
    keycapPlunger.add(rightKeyEye)

    const smileGeo = track(new THREE.TorusGeometry(0.148, 0.036, 14, 28, Math.PI * 0.78))
    const smileMesh = new THREE.Mesh(smileGeo, faceFeatureMat)
    smileMesh.position.set(0, 0.635, 0.138)
    smileMesh.rotation.x = Math.PI / 2
    smileMesh.rotation.z = Math.PI * 0.11
    keycapPlunger.add(smileMesh)

    // Crystal-clear outer polycarbonate shell (zero milky center, crisp glass walls)
    const clearCapGeo = track(new RoundedBoxGeometry(1.1, 0.74, 1.1, 8, 0.25))
    const clearCapMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.055,
        roughness: 0.02,
        metalness: 0.02,
        clearcoat: 1.0,
        clearcoatRoughness: 0.015,
        ior: 1.52,
        reflectivity: 1.0,
        envMapIntensity: 1.45,
        depthWrite: false,
      })
    )
    const clearCapMesh = new THREE.Mesh(clearCapGeo, clearCapMat)
    clearCapMesh.position.y = 0.395
    clearCapMesh.userData.interactive = 'keycap'
    keycapPlunger.add(clearCapMesh)

    // Precision Fresnel + specular edge highlight shader (100% transparent center)
    const fresnelGlassGeo = track(new RoundedBoxGeometry(1.106, 0.746, 1.106, 8, 0.252))
    const fresnelUniforms = {
      uGlow: { value: 0.0 },
    }
    const fresnelGlassMat = track(
      new THREE.ShaderMaterial({
        uniforms: fresnelUniforms,
        transparent: true,
        depthWrite: false,
        vertexShader: `
          varying vec3 vNormalView;
          varying vec3 vViewPos;
          varying float vLocalY;
          void main() {
            vLocalY = position.y;
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            vViewPos = -mvPosition.xyz;
            vNormalView = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: `
          uniform float uGlow;
          varying vec3 vNormalView;
          varying vec3 vViewPos;
          varying float vLocalY;
          void main() {
            vec3 n = normalize(vNormalView);
            vec3 v = normalize(vViewPos);
            float ndotv = clamp(abs(dot(n, v)), 0.0, 1.0);

            // Strictly transparent center so the smiley face stays crystal clear
            float edge = smoothstep(0.18, 0.94, pow(1.0 - ndotv, 2.5));

            vec3 l1 = normalize(vec3(-0.52, 0.78, 0.62));
            vec3 h1 = normalize(l1 + v);
            float spec1 = pow(max(dot(n, h1), 0.0), 110.0);

            vec3 l2 = normalize(vec3(0.68, 0.38, 0.54));
            vec3 h2 = normalize(l2 + v);
            float spec2 = pow(max(dot(n, h2), 0.0), 56.0);

            // Red internal LED scatter rising from the lower acrylic skirt on press
            float lowerBand = 1.0 - smoothstep(-0.34, 0.22, vLocalY);
            float redBleed = uGlow * (0.35 + lowerBand * 0.65);

            vec3 coolGlass = mix(vec3(0.76, 0.81, 0.88), vec3(1.0, 0.99, 0.97), smoothstep(-0.2, 0.6, n.y));
            vec3 rimCol = mix(coolGlass, vec3(1.0, 0.29, 0.22), clamp(redBleed * 0.85, 0.0, 0.92));

            vec3 finalCol = rimCol * (edge * 0.92) + vec3(1.0) * (spec1 * 1.05 + spec2 * 0.42);
            float alpha = clamp(edge * (0.58 + redBleed * 0.28) + spec1 * 0.9 + spec2 * 0.3, 0.0, 0.94);
            gl_FragColor = vec4(finalCol, alpha);
          }
        `,
      })
    )
    const fresnelGlassMesh = new THREE.Mesh(fresnelGlassGeo, fresnelGlassMat)
    fresnelGlassMesh.position.y = 0.395
    keycapPlunger.add(fresnelGlassMesh)

    // Grounded contact shadow beneath Mechanical Keycap
    const keyShadowGeo = track(new THREE.PlaneGeometry(1.9, 0.62))
    const keyShadowMat = track(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.78,
      })
    )
    const keyShadow = new THREE.Mesh(keyShadowGeo, keyShadowMat)
    keyShadow.position.set(0, -0.78, -0.25)
    keycapRoot.add(keyShadow)

    // =========================================================================
    // RESPONSIVE LAYOUT FRAMING (Balanced diagonal breathing room)
    // =========================================================================
    const updateLayout = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1)
      camera.aspect = aspect
      const vw = typeof window !== 'undefined' ? window.innerWidth : w

      // Compute exact visible frustum bounds at z = 0 so objects stay large with zero clipping
      const camZ = 12.0
      camera.position.set(0, 0, camZ)
      const halfH = camZ * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5))
      const fullH = halfH * 2
      const halfW = halfH * aspect
      const fullW = halfW * 2

      const PUCK_BASE = 2.085
      const KEYCAP_BASE = 1.55

      if (vw < 640) {
        // Mobile: large diagonal stagger matching Figma proportions (~52% puck, ~38% keycap)
        const stageRef = Math.min(fullW, fullH * 0.96)
        const puckDiam = stageRef * 0.52
        const keycapSize = stageRef * 0.38
        const puckR = puckDiam * 0.5
        const keycapR = keycapSize * 0.5

        puckRoot.scale.setScalar(puckDiam / PUCK_BASE)
        puckRoot.position.set(
          -halfW + puckR + stageRef * 0.03,
          halfH - puckR - fullH * 0.055,
          0.05
        )

        keycapRoot.scale.setScalar(keycapSize / KEYCAP_BASE)
        keycapRoot.position.set(
          halfW - keycapR - stageRef * 0.045,
          -halfH + keycapR + fullH * 0.13,
          0.22
        )
      } else if (vw < 1024) {
        // Tablet: large side-by-side layout
        const puckDiam = Math.min(fullH * 0.62, fullW * 0.42)
        const keycapSize = Math.min(fullH * 0.48, fullW * 0.34)
        puckRoot.scale.setScalar(puckDiam / PUCK_BASE)
        keycapRoot.scale.setScalar(keycapSize / KEYCAP_BASE)
        puckRoot.position.set(-fullW * 0.22, fullH * 0.03, 0.05)
        keycapRoot.position.set(fullW * 0.22, -fullH * 0.05, 0.22)
      } else {
        // Desktop (lg/xl): bold staggered framing with safe margins for hop & shadow
        const stageRef = Math.min(fullW, fullH * 0.96)
        const puckDiam = stageRef * 0.52
        const keycapSize = stageRef * 0.38
        const puckR = puckDiam * 0.5
        const keycapR = keycapSize * 0.5

        puckRoot.scale.setScalar(puckDiam / PUCK_BASE)
        puckRoot.position.set(
          -halfW + puckR + stageRef * 0.035,
          halfH - puckR - fullH * 0.05,
          0.05
        )

        keycapRoot.scale.setScalar(keycapSize / KEYCAP_BASE)
        keycapRoot.position.set(
          halfW - keycapR - stageRef * 0.045,
          -halfH + keycapR + fullH * 0.125,
          0.22
        )
      }
      camera.updateProjectionMatrix()
    }
    updateLayout(width, height)

    // =========================================================================
    // INTERACTION STATE (CURSOR TRACKING, CLICK, PRESS, DRAG-SPIN)
    // =========================================================================
    const raycaster = new THREE.Raycaster()
    const pointerNdc = new THREE.Vector2()

    let globalMouseX = 0
    let globalMouseY = 0
    let hoveredTarget: 'puck' | 'keycap' | null = null
    let dragTarget: 'puck' | 'keycap' | null = null
    let pointerDownPos = { x: 0, y: 0 }
    let lastPointerPos = { x: 0, y: 0 }
    let dragMoved = false

    // Puck state
    const puckRestRot = { x: 0.04, y: 0.14, z: 0.03 }
    const puckDragOffset = { x: 0, y: 0 }
    let puckEyeCurX = 0
    let puckEyeCurY = 0
    let puckMood: PuckMood = 'normal'
    let puckMoodIdx = 0
    let puckMoodUntil = 0
    let puckEarPress = 0
    let puckHopVel = 0
    let puckHopY = 0
    let nextBlinkTime = performance.now() + 2600
    let blinkProgress = 0
    let lastFaceRedraw = 0

    // Keycap state (crisp 3/4 hero angle)
    const keyRestRot = { x: 0.72, y: -0.34, z: 0.13 }
    const keyDragOffset = { x: 0, y: 0 }
    let keyPressed = false
    let keyTravel = 0
    let keyTravelVel = 0
    let keyLedFlash = 0

    const hitTest = (clientX: number, clientY: number): 'puck' | 'keycap' | null => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointerNdc, camera)
      const hits = raycaster.intersectObjects([puckBodyGroup, keycapPivot], true)
      for (const hit of hits) {
        const tag = hit.object.userData.interactive as 'puck' | 'keycap' | undefined
        if (tag) return tag
      }
      return null
    }

    const onWindowPointerMove = (e: PointerEvent) => {
      const vw = Math.max(window.innerWidth, 1)
      const vh = Math.max(window.innerHeight, 1)
      globalMouseX = (e.clientX / vw) * 2 - 1
      globalMouseY = (e.clientY / vh) * 2 - 1

      if (dragTarget) {
        const dx = e.clientX - lastPointerPos.x
        const dy = e.clientY - lastPointerPos.y
        lastPointerPos = { x: e.clientX, y: e.clientY }
        if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 6) {
          dragMoved = true
          if (dragTarget === 'keycap' && keyPressed) {
            keyPressed = false
          }
        }
        if (dragMoved) {
          if (dragTarget === 'puck') {
            puckDragOffset.y += dx * 0.013
            puckDragOffset.x = THREE.MathUtils.clamp(puckDragOffset.x + dy * 0.013, -1.0, 1.0)
          } else {
            keyDragOffset.y += dx * 0.013
            keyDragOffset.x = THREE.MathUtils.clamp(keyDragOffset.x + dy * 0.013, -1.0, 1.0)
          }
        }
      }
    }

    const onCanvasPointerMove = (e: PointerEvent) => {
      if (dragTarget) {
        renderer.domElement.style.cursor = 'grabbing'
        return
      }
      const hit = hitTest(e.clientX, e.clientY)
      hoveredTarget = hit
      renderer.domElement.style.cursor = hit ? 'pointer' : 'default'
    }

    const onCanvasPointerLeave = () => {
      if (!dragTarget) {
        hoveredTarget = null
        renderer.domElement.style.cursor = 'default'
      }
    }

    const onCanvasPointerDown = (e: PointerEvent) => {
      const hit = hitTest(e.clientX, e.clientY)
      if (!hit) return
      dragTarget = hit
      dragMoved = false
      pointerDownPos = { x: e.clientX, y: e.clientY }
      lastPointerPos = { x: e.clientX, y: e.clientY }
      renderer.domElement.setPointerCapture(e.pointerId)
      renderer.domElement.style.cursor = 'grabbing'

      if (hit === 'keycap') {
        keyPressed = true
        keyLedFlash = 1.0
        playKeycapSpringSound('press')
      }
    }

    const onWindowPointerUp = (e: PointerEvent) => {
      if (!dragTarget) return
      const target = dragTarget
      dragTarget = null
      if (renderer.domElement.hasPointerCapture(e.pointerId)) {
        renderer.domElement.releasePointerCapture(e.pointerId)
      }

      if (target === 'keycap') {
        if (keyPressed) {
          playKeycapSpringSound('release')
        }
        keyPressed = false
      } else if (target === 'puck' && !dragMoved) {
        const nextMood = MOOD_CYCLE[puckMoodIdx % MOOD_CYCLE.length]
        playPuckExpressionSound(nextMood, puckMoodIdx)
        puckMood = nextMood
        puckMoodIdx += 1
        puckMoodUntil = performance.now() + 1200
        puckEarPress = 1.0
        puckHopVel = 0.068
        drawDotMatrixFace(faceCtx, puckEyeCurX, puckEyeCurY, 0, puckMood)
        faceTex.needsUpdate = true
      }

      hoveredTarget = hitTest(e.clientX, e.clientY)
      renderer.domElement.style.cursor = hoveredTarget ? 'pointer' : 'default'
    }

    window.addEventListener('pointermove', onWindowPointerMove, { passive: true })
    window.addEventListener('pointerup', onWindowPointerUp)
    renderer.domElement.addEventListener('pointermove', onCanvasPointerMove)
    renderer.domElement.addEventListener('pointerleave', onCanvasPointerLeave)
    renderer.domElement.addEventListener('pointerdown', onCanvasPointerDown)

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return
      const w = Math.max(Math.round(entry.contentRect.width), 1)
      const h = Math.max(Math.round(entry.contentRect.height), 1)
      const mobileNow = window.innerWidth < 1024
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileNow ? 2.5 : 1.25))
      renderer.toneMapping = mobileNow ? THREE.AgXToneMapping : THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = mobileNow ? 0.95 : 1.02
      renderer.setSize(w, h)
      updateLayout(w, h)
    })
    resizeObserver.observe(container)

    let isVisible = true
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.01 }
    )
    intersectionObserver.observe(container)

    // =========================================================================
    // FRAME-RATE INDEPENDENT ANIMATION LOOP
    // =========================================================================
    let rafId = 0
    const clock = new THREE.Clock()

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      if (!isVisible) return

      const now = performance.now()
      const dt = Math.min(clock.getDelta(), 0.05)
      const elapsed = clock.elapsedTime
      const damp = (speed: number) => 1 - Math.exp(-speed * dt)

      // --- 1. Companion Puck physics & dot-matrix eyes ---
      if (puckMood !== 'normal' && now > puckMoodUntil) {
        puckMood = 'normal'
      }

      if (puckMood === 'normal' && now >= nextBlinkTime) {
        const blinkAge = now - nextBlinkTime
        if (blinkAge < 150) {
          blinkProgress = Math.sin((blinkAge / 150) * Math.PI)
        } else {
          blinkProgress = 0
          nextBlinkTime = now + 2800 + Math.random() * 2600
        }
      } else {
        blinkProgress = 0
      }

      const targetEyeX = THREE.MathUtils.clamp(globalMouseX * 1.15, -1, 1)
      const targetEyeY = THREE.MathUtils.clamp(globalMouseY * 0.95, -1, 1)
      puckEyeCurX = THREE.MathUtils.lerp(puckEyeCurX, targetEyeX, damp(9))
      puckEyeCurY = THREE.MathUtils.lerp(puckEyeCurY, targetEyeY, damp(9))

      if (now - lastFaceRedraw > 32) {
        drawDotMatrixFace(faceCtx, puckEyeCurX, puckEyeCurY, blinkProgress, puckMood)
        faceTex.needsUpdate = true
        lastFaceRedraw = now
      }

      if (dragTarget !== 'puck') {
        puckDragOffset.x = THREE.MathUtils.lerp(puckDragOffset.x, 0, damp(5.2))
        puckDragOffset.y = THREE.MathUtils.lerp(puckDragOffset.y, 0, damp(5.2))
      }

      const stepScale = dt * 60
      puckHopVel += -puckHopY * 0.24 * stepScale
      puckHopVel *= Math.pow(0.78, stepScale)
      puckHopY += puckHopVel * stepScale

      const puckFloatY = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.45) * 0.065
      puckBodyGroup.position.y = puckFloatY + puckHopY

      const puckHoverBoost = hoveredTarget === 'puck' ? 1.04 : 1.0
      puckBodyGroup.scale.setScalar(
        THREE.MathUtils.lerp(puckBodyGroup.scale.x, puckHoverBoost, damp(8))
      )

      puckBodyGroup.rotation.x = THREE.MathUtils.lerp(
        puckBodyGroup.rotation.x,
        puckRestRot.x + globalMouseY * 0.14 + puckDragOffset.x,
        damp(7)
      )
      puckBodyGroup.rotation.y = THREE.MathUtils.lerp(
        puckBodyGroup.rotation.y,
        puckRestRot.y + globalMouseX * 0.22 + puckDragOffset.y,
        damp(7)
      )
      puckBodyGroup.rotation.z =
        puckRestRot.z + (prefersReducedMotion ? 0 : Math.cos(elapsed * 1.1) * 0.022)

      // Flush shoulder pads depress radially inward on click
      puckEarPress = THREE.MathUtils.lerp(puckEarPress, 0, damp(9))
      const radialInset = puckEarPress * 0.042
      rightEar.position.set(
        -Math.cos(rightShoulderAngle) * radialInset,
        -Math.sin(rightShoulderAngle) * radialInset,
        0
      )
      leftEar.position.set(
        -Math.cos(leftShoulderAngle) * radialInset,
        -Math.sin(leftShoulderAngle) * radialInset,
        0
      )

      puckShadow.scale.setScalar(1 - (puckFloatY + puckHopY) * 0.4)

      // --- 2. Mechanical Keycap physics & tactile switch press ---
      if (dragTarget !== 'keycap') {
        keyDragOffset.x = THREE.MathUtils.lerp(keyDragOffset.x, 0, damp(5.2))
        keyDragOffset.y = THREE.MathUtils.lerp(keyDragOffset.y, 0, damp(5.2))
      }

      const targetTravel = keyPressed ? -0.2 : 0
      const stiffness = keyPressed ? 0.42 : 0.28
      const damping = keyPressed ? 0.62 : 0.68
      keyTravelVel =
        (keyTravelVel + (targetTravel - keyTravel) * stiffness * stepScale) *
        Math.pow(damping, stepScale)
      keyTravel += keyTravelVel * stepScale
      keycapPlunger.position.y = keyTravel

      // Unmistakable Signal Red LED & acrylic edge scatter pulse on press
      keyLedFlash = THREE.MathUtils.lerp(keyLedFlash, keyPressed ? 1.0 : 0.0, damp(10))
      ledMat.emissiveIntensity = 0.24 + keyLedFlash * 3.6
      ledHaloMat.opacity = 0.08 + keyLedFlash * 0.85
      fresnelUniforms.uGlow.value = keyLedFlash

      const keyFloatY = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.65 + 1.4) * 0.058
      keycapPivot.position.y = keyFloatY

      const keyHoverBoost = hoveredTarget === 'keycap' ? 1.05 : 1.0
      keycapPivot.scale.setScalar(
        THREE.MathUtils.lerp(keycapPivot.scale.x, keyHoverBoost, damp(8))
      )

      keycapPivot.rotation.x = THREE.MathUtils.lerp(
        keycapPivot.rotation.x,
        keyRestRot.x + globalMouseY * 0.12 + keyDragOffset.x,
        damp(7)
      )
      keycapPivot.rotation.y = THREE.MathUtils.lerp(
        keycapPivot.rotation.y,
        keyRestRot.y + globalMouseX * 0.2 + keyDragOffset.y,
        damp(7)
      )
      keycapPivot.rotation.z =
        keyRestRot.z + (prefersReducedMotion ? 0 : Math.sin(elapsed * 1.15) * 0.028)

      keyShadow.scale.setScalar(1 - keyFloatY * 0.4)

      renderer.render(scene, camera)
    }

    rafId = window.requestAnimationFrame(animate)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onWindowPointerMove)
      window.removeEventListener('pointerup', onWindowPointerUp)
      renderer.domElement.removeEventListener('pointermove', onCanvasPointerMove)
      renderer.domElement.removeEventListener('pointerleave', onCanvasPointerLeave)
      renderer.domElement.removeEventListener('pointerdown', onCanvasPointerDown)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()

      disposables.forEach((d) => d.dispose())
      envTarget.dispose()
      roomEnv.dispose()
      pmremGenerator.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div
      ref={containerRef}
      style={{ touchAction: 'pan-y' }}
      role="img" aria-label="Interactive 3D tactile companion puck and mechanical keycap"
      className="relative mt-[12px] h-[396px] w-full shrink-0 select-none overflow-visible sm:h-[308px] lg:mt-[-24px] lg:h-[440px] lg:w-[440px] xl:h-[460px] xl:w-[480px]"
    />
  )
}
