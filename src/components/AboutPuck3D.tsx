import { useEffect, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { playClick, playPuckExpressionSound } from '../lib/sfx'

export type AboutPuckMood = 'normal' | 'happy' | 'wink' | 'sparkle'

export interface AboutPuckChoreography {
  progress: number
  act: number
  inView: boolean
}

const CLICK_MOOD_CYCLE: ('happy' | 'wink' | 'sparkle')[] = ['happy', 'wink', 'sparkle']

function drawDotMatrixFace(
  ctx: CanvasRenderingContext2D,
  eyeOffsetX: number,
  eyeOffsetY: number,
  blinkAmount: number,
  mood: AboutPuckMood,
  portraitImg: HTMLImageElement | null,
  portraitBlend: number
) {
  const size = ctx.canvas.width
  ctx.clearRect(0, 0, size, size)

  // Deep OLED black base
  ctx.fillStyle = '#060605'
  ctx.fillRect(0, 0, size, size)

  const gridCols = 23
  const gridRows = 23
  const cell = size / (gridCols + 3.2)
  const startX = (size - (gridCols - 1) * cell) / 2
  const startY = (size - (gridRows - 1) * cell) / 2
  const screenRadius = size * 0.438

  // 1. Portrait Layer inside Circular OLED Screen (when portraitBlend > 0)
  const clampedBlend = Math.min(1, Math.max(0, portraitBlend))
  if (clampedBlend > 0.01 && portraitImg && portraitImg.complete && portraitImg.naturalWidth > 0) {
    ctx.save()
    ctx.beginPath()
    ctx.arc(size / 2, size / 2, screenRadius, 0, Math.PI * 2)
    ctx.clip()

    // Subtle iris zoom-in & cursor depth parallax
    const zoom = 0.94 + clampedBlend * 0.06
    const drawSize = screenRadius * 2.06 * zoom
    const panX = eyeOffsetX * (size * 0.022)
    const panY = -eyeOffsetY * (size * 0.018)
    const dx = (size - drawSize) / 2 + panX
    const dy = (size - drawSize) / 2 + panY

    ctx.globalAlpha = clampedBlend
    ctx.drawImage(portraitImg, dx, dy, drawSize, drawSize)

    // Seamless radial edge vignette so portrait melts naturally into the black OLED bezel
    const vignette = ctx.createRadialGradient(
      size / 2,
      size / 2,
      screenRadius * 0.56,
      size / 2,
      size / 2,
      screenRadius * 0.99
    )
    vignette.addColorStop(0, 'rgba(6, 6, 5, 0)')
    vignette.addColorStop(0.62, 'rgba(6, 6, 5, 0.34)')
    vignette.addColorStop(1, 'rgba(6, 6, 5, 0.98)')
    ctx.fillStyle = vignette
    ctx.fillRect(0, 0, size, size)

    // Subtle hardware OLED micro-grid texture over portrait so it feels displayed on the screen
    ctx.fillStyle = `rgba(6, 6, 5, ${(0.22 * clampedBlend).toFixed(3)})`
    const pitch = Math.max(4, Math.round(size / 96))
    for (let y = 0; y < size; y += pitch) {
      ctx.fillRect(0, y, size, 1)
    }
    for (let x = 0; x < size; x += pitch) {
      ctx.fillRect(x, 0, 1, size)
    }

    ctx.restore()
  }

  // 2. Dot-Matrix Eyes Layer (fades out cleanly as portrait fades in)
  const eyesAlpha = 1 - clampedBlend
  if (eyesAlpha > 0.01) {
    ctx.save()
    ctx.globalAlpha = eyesAlpha

    ctx.fillStyle = 'rgba(255, 255, 255, 0.032)'
    for (let r = 0; r < gridRows; r++) {
      for (let c = 0; c < gridCols; c++) {
        const cx = startX + c * cell
        const cy = startY + r * cell
        if (Math.hypot(cx - size / 2, cy - size / 2) < size * 0.435) {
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
      ctx.shadowBlur = 10 * eyesAlpha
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

    const drawHappyEye = (centerCol: number) => {
      const pts: [number, number][] = [
        [-1, -1], [0, -1], [1, -1],
        [-2, 0], [-1, 0], [1, 0], [2, 0],
        [-2, 1], [2, 1],
      ]
      for (const [c, r] of pts) {
        drawPixel(centerCol + c, r - 0.35)
      }
    }

    const drawSparkleEye = (centerCol: number) => {
      const pts: [number, number][] = [
        [0, -2], [0, -1], [0, 0], [0, 1], [0, 2],
        [-2, 0], [-1, 0], [1, 0], [2, 0],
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

    ctx.restore()
  }

  // 3. Curved Glass Corner Specular Reflection (always on top of the OLED lens)
  const cornerSheen = ctx.createLinearGradient(size * 0.1, size * 0.08, size * 0.56, size * 0.52)
  cornerSheen.addColorStop(0, 'rgba(255, 255, 255, 0.065)')
  cornerSheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.015)')
  cornerSheen.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = cornerSheen
  ctx.fillRect(0, 0, size, size)
}

function createSoftShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 120)
  grad.addColorStop(0, 'rgba(20, 18, 14, 0.32)')
  grad.addColorStop(0.45, 'rgba(20, 18, 14, 0.13)')
  grad.addColorStop(1, 'rgba(20, 18, 14, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)
  const tex = new THREE.CanvasTexture(canvas)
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

function smoothstep(t: number): number {
  const x = Math.min(1, Math.max(0, t))
  return x * x * (3 - 2 * x)
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function AboutPuck3D({
  choreographyRef,
}: {
  choreographyRef: MutableRefObject<AboutPuckChoreography>
}) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const scene = new THREE.Scene()
    let width = container.clientWidth || 390
    let height = container.clientHeight || 640

    const camera = new THREE.PerspectiveCamera(28, width / height, 0.1, 50)
    camera.position.set(0, 0.04, width < 1024 ? 10.2 : 9.4)

    const isMobileViewport = window.innerWidth < 1024
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      premultipliedAlpha: !isMobileViewport,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileViewport ? 2.5 : 1.25))
    renderer.setSize(width, height)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.02
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    container.appendChild(renderer.domElement)

    const pmremGenerator = new THREE.PMREMGenerator(renderer)
    const roomEnv = new RoomEnvironment()
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04)
    scene.environment = envTarget.texture

    scene.add(new THREE.HemisphereLight(0xfffaf2, 0xb5ada0, 0.72))

    const keyLight = new THREE.DirectionalLight(0xfffdf8, 1.8)
    keyLight.position.set(-4.8, 6.2, 6.4)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xf6eee4, 0.84)
    rimLight.position.set(5.4, 3.0, -3.8)
    scene.add(rimLight)

    const fillLight = new THREE.DirectionalLight(0xeef3fa, 0.36)
    fillLight.position.set(3.4, -3.6, 3.8)
    scene.add(fillLight)

    const disposables: { dispose: () => void }[] = []
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item)
      return item
    }

    const puckRoot = new THREE.Group()
    scene.add(puckRoot)

    const puckBodyGroup = new THREE.Group()
    puckRoot.add(puckBodyGroup)

    const puckShell = new THREE.Mesh(
      track(createPuckLatheGeometry()),
      track(
        new THREE.MeshStandardMaterial({
          color: 0xe6e0d4,
          roughness: 0.48,
          metalness: 0.04,
          envMapIntensity: 0.58,
        })
      )
    )
    puckShell.userData.interactive = 'puck'
    puckBodyGroup.add(puckShell)

    const seamMesh = new THREE.Mesh(
      track(new THREE.TorusGeometry(1.059, 0.006, 8, 72)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0xb2aba0,
          roughness: 0.72,
          metalness: 0.1,
        })
      )
    )
    puckBodyGroup.add(seamMesh)

    const backBadgeTex = track(createBackBadgeTexture())
    const backBadgeMesh = new THREE.Mesh(
      track(new THREE.CircleGeometry(0.37, 48)),
      track(
        new THREE.MeshStandardMaterial({
          map: backBadgeTex,
          roughness: 0.54,
          metalness: 0.08,
          envMapIntensity: 0.5,
        })
      )
    )
    backBadgeMesh.rotation.y = Math.PI
    backBadgeMesh.position.z = -0.583
    backBadgeMesh.userData.interactive = 'puck'
    puckBodyGroup.add(backBadgeMesh)

    const backRingMesh = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.37, 0.012, 12, 48)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0x9c9589,
          roughness: 0.55,
          metalness: 0.15,
        })
      )
    )
    backRingMesh.position.z = -0.582
    puckBodyGroup.add(backRingMesh)

    const portGeo = track(new THREE.CapsuleGeometry(0.03, 0.115, 8, 12))
    portGeo.rotateZ(Math.PI / 2)
    const portMesh = new THREE.Mesh(
      portGeo,
      track(
        new THREE.MeshStandardMaterial({
          color: 0x1a1a18,
          roughness: 0.5,
          metalness: 0.4,
        })
      )
    )
    portMesh.position.set(0, -1.045, 0)
    puckBodyGroup.add(portMesh)

    const bezelMesh = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.715, 0.022, 16, 64)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0x121210,
          roughness: 0.34,
          metalness: 0.22,
          envMapIntensity: 0.55,
        })
      )
    )
    bezelMesh.position.z = 0.442
    bezelMesh.userData.interactive = 'puck'
    puckBodyGroup.add(bezelMesh)

    // High-DPI OLED Screen Canvas (1024px on mobile Retina for crisp portrait clarity)
    const faceCanvas = document.createElement('canvas')
    const canvasDim = isMobileViewport ? 1024 : 768
    faceCanvas.width = canvasDim
    faceCanvas.height = canvasDim
    const faceCtx = faceCanvas.getContext('2d')!
    faceCtx.imageSmoothingEnabled = true
    faceCtx.imageSmoothingQuality = 'high'

    let portraitReady = false
    const portraitImg = new Image()
    portraitImg.decoding = 'async'
    portraitImg.src = '/robin-puck.jpg'
    portraitImg.onload = () => {
      portraitReady = true
    }

    drawDotMatrixFace(faceCtx, 0, 0, 0, 'normal', null, 0)
    const faceTex = track(new THREE.CanvasTexture(faceCanvas))
    faceTex.colorSpace = THREE.SRGBColorSpace
    faceTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())

    const screenMesh = new THREE.Mesh(
      track(new THREE.CircleGeometry(0.71, 64)),
      track(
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
    )
    screenMesh.position.z = 0.436
    screenMesh.userData.interactive = 'puck'
    puckBodyGroup.add(screenMesh)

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

    const shadowTex = track(createSoftShadowTexture())
    const puckShadowMat = track(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.78,
      })
    )
    const puckShadow = new THREE.Mesh(
      track(new THREE.PlaneGeometry(2.3, 0.68)),
      puckShadowMat
    )
    puckShadow.position.set(0, -1.24, -0.3)
    puckRoot.add(puckShadow)

    const raycaster = new THREE.Raycaster()
    const pointerNdc = new THREE.Vector2(99, 99)
    let pointerNormX = 0
    let pointerNormY = 0
    let isVisible = true
    let moodCycleIdx = 0
    let overrideMood: AboutPuckMood | null = null
    let overrideMoodUntil = 0
    let manualPortraitOverride: boolean | null = null
    let lastScrollZone: 'intro' | 'story' | 'outro' = 'intro'
    let clickSpinBoost = 0
    let clickPopVel = 0
    let clickPopScale = 0
    let nextBlinkAt = performance.now() + 2200

    let curX = 0
    let curY = 0.02
    let curScale = width < 1024 ? 0.76 : 0.86
    let curRotX = 0
    let curRotY = 0
    let curRotZ = 0
    let curEyeX = 0
    let curEyeY = 0
    let curPortraitBlend = 0
    let curShadowOpacity = 0.78
    let lastDrawKey = ''

    const hitTestPuck = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect()
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        return false
      }
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointerNdc, camera)
      return raycaster.intersectObjects(puckBodyGroup.children, true).length > 0
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1
      pointerNormX = THREE.MathUtils.clamp(nx, -1, 1)
      pointerNormY = THREE.MathUtils.clamp(ny, -1, 1)
    }

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null
      if (target && target.closest('a, button, [role="button"], [role="tab"]')) return
      if (!hitTestPuck(e.clientX, e.clientY)) return

      const currentlyShowingPortrait = curPortraitBlend >= 0.5
      if (!currentlyShowingPortrait && portraitReady) {
        manualPortraitOverride = true
        overrideMood = null
        clickPopVel = 0.22
        try {
          playClick('detent')
        } catch {
          // Ignore audio restrictions
        }
      } else {
        manualPortraitOverride = false
        const nextMood = CLICK_MOOD_CYCLE[moodCycleIdx % CLICK_MOOD_CYCLE.length]
        moodCycleIdx++
        overrideMood = nextMood
        overrideMoodUntil = performance.now() + 1850
        clickPopVel = 0.24
        clickSpinBoost += Math.PI * 2
        try {
          playPuckExpressionSound(nextMood)
        } catch {
          // Ignore if audio is muted or unavailable
        }
      }
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown)

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return
      width = container.clientWidth || width
      height = container.clientHeight || height
      const mobileNow = window.innerWidth < 1024
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileNow ? 2.5 : 1.25))
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
    })
    resizeObserver.observe(container)

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
      },
      { rootMargin: '180px 0px' }
    )
    intersectionObserver.observe(container)

    let rafId = 0
    const startTime = performance.now()

    const renderLoop = (now: number) => {
      rafId = window.requestAnimationFrame(renderLoop)
      if (!isVisible) return

      const elapsed = (now - startTime) * 0.001
      const isMobile = window.innerWidth < 1024

      const desiredCamZ = isMobile
        ? Math.max(9.6, 5.1 / Math.max(0.45, camera.aspect))
        : 9.4
      if (Math.abs(camera.position.z - desiredCamZ) > 0.01) {
        camera.position.z = lerp(camera.position.z, desiredCamZ, 0.2)
      }

      const vFovRad = THREE.MathUtils.degToRad(camera.fov)
      const visHeight = 2 * Math.tan(vFovRad / 2) * camera.position.z
      const visWidth = visHeight * camera.aspect

      let targetX = 0
      let targetY = 0.04
      let targetScale = isMobile ? 0.76 : 0.86
      let targetRotY = 0
      let targetRotX = 0
      let targetRotZ = 0
      let gazeBiasX = 0
      let gazeBiasY = 0
      let targetShadowOpacity = 0.78
      let stageMood: AboutPuckMood = 'normal'

      const p = choreographyRef.current.progress

      // Reset manual click override if user scrolls into a different choreography zone
      const scrollZone: 'intro' | 'story' | 'outro' =
        p < 0.2 ? 'intro' : p > 0.8 ? 'outro' : 'story'
      if (scrollZone !== lastScrollZone) {
        lastScrollZone = scrollZone
        manualPortraitOverride = null
      }

      if (isMobile) {
        const mobileTopY = visHeight * 0.285
        const mobileCloseY = visHeight * 0.11

        if (p < 0.14) {
          targetX = 0
          targetY = 0.02
          targetScale = 0.76
          targetRotY = 0
          targetRotX = -0.04
          stageMood = 'normal'
        } else if (p < 0.26) {
          const t = smoothstep((p - 0.14) / 0.12)
          targetX = 0
          targetY = lerp(0.02, mobileTopY, t)
          targetScale = lerp(0.76, 0.62, t)
          targetRotY = lerp(0, -0.18, t)
          targetRotX = lerp(-0.04, 0.14, t)
          targetRotZ = Math.sin(t * Math.PI) * -0.06
          gazeBiasY = lerp(0, 0.42, t)
          targetShadowOpacity = lerp(0.78, 0.46, t)
        } else if (p < 0.44) {
          targetX = 0
          targetY = mobileTopY
          targetScale = 0.62
          targetRotY = -0.18
          targetRotX = 0.14
          gazeBiasY = 0.42
          targetShadowOpacity = 0.46
          stageMood = p > 0.36 ? 'happy' : 'normal'
        } else if (p < 0.56) {
          const t = smoothstep((p - 0.44) / 0.12)
          targetX = Math.sin(t * Math.PI) * 0.14
          targetY = mobileTopY - Math.sin(t * Math.PI) * 0.12
          targetScale = 0.62 + Math.sin(t * Math.PI) * 0.06
          targetRotY = lerp(-0.18, Math.PI * 2 + 0.18, t)
          targetRotX = 0.14
          targetRotZ = Math.sin(t * Math.PI) * 0.08
          gazeBiasY = 0.42
          targetShadowOpacity = 0.46
        } else if (p < 0.74) {
          targetX = 0
          targetY = mobileTopY
          targetScale = 0.62
          targetRotY = Math.PI * 2 + 0.18
          targetRotX = 0.14
          gazeBiasY = 0.42
          targetShadowOpacity = 0.46
          stageMood = p > 0.66 ? 'wink' : 'normal'
        } else if (p < 0.85) {
          const t = smoothstep((p - 0.74) / 0.11)
          targetX = 0
          targetY = lerp(mobileTopY, mobileCloseY, t)
          targetScale = lerp(0.62, 0.78, t)
          targetRotY = lerp(Math.PI * 2 + 0.18, Math.PI * 2, t)
          targetRotX = lerp(0.14, 0.04, t)
          gazeBiasY = lerp(0.42, 0.2, t)
          targetShadowOpacity = lerp(0.46, 0.78, t)
        } else {
          targetX = 0
          targetY = mobileCloseY
          targetScale = 0.78
          targetRotY = Math.PI * 2
          targetRotX = 0.04
          gazeBiasY = 0.2
          targetShadowOpacity = 0.78
          stageMood = p > 0.91 ? 'sparkle' : 'happy'
        }
      } else {
        const sideOffset = Math.min(2.05, visWidth * 0.245)

        if (p < 0.14) {
          targetX = 0
          targetY = 0.04
          targetScale = 0.86
          targetRotY = 0
          targetRotX = -0.04
          stageMood = 'normal'
        } else if (p < 0.26) {
          const t = smoothstep((p - 0.14) / 0.12)
          targetX = lerp(0, sideOffset, t)
          targetY = lerp(0.04, 0.06, t) + Math.sin(t * Math.PI) * 0.12
          targetScale = lerp(0.86, 1.02, t)
          targetRotY = lerp(0, -0.34, t)
          targetRotZ = Math.sin(t * Math.PI) * -0.08
          gazeBiasX = lerp(0, -0.65, t)
        } else if (p < 0.44) {
          targetX = sideOffset
          targetY = 0.06
          targetScale = 1.02
          targetRotY = -0.34
          targetRotX = -0.02
          gazeBiasX = -0.65
          stageMood = p > 0.37 ? 'happy' : 'normal'
        } else if (p < 0.56) {
          const t = smoothstep((p - 0.44) / 0.12)
          targetX = lerp(sideOffset, -sideOffset, t)
          targetY = 0.06 - Math.sin(t * Math.PI) * 0.14
          targetScale = 1.02 - Math.sin(t * Math.PI) * 0.08
          targetRotY = lerp(-0.34, Math.PI * 2 + 0.34, t)
          targetRotZ = Math.sin(t * Math.PI) * 0.09
          gazeBiasX = lerp(-0.65, 0.65, t)
        } else if (p < 0.74) {
          targetX = -sideOffset
          targetY = 0.06
          targetScale = 1.02
          targetRotY = Math.PI * 2 + 0.34
          targetRotX = -0.02
          gazeBiasX = 0.65
          stageMood = p > 0.68 ? 'wink' : 'normal'
        } else if (p < 0.85) {
          const t = smoothstep((p - 0.74) / 0.11)
          targetX = lerp(-sideOffset, 0, t)
          targetY = lerp(0.06, 0.54, t)
          targetScale = lerp(1.02, 0.9, t)
          targetRotY = lerp(Math.PI * 2 + 0.34, Math.PI * 2, t)
          targetRotX = lerp(-0.02, 0.04, t)
          gazeBiasX = lerp(0.65, 0, t)
          gazeBiasY = lerp(0, 0.25, t)
        } else {
          targetX = 0
          targetY = 0.54
          targetScale = 0.9
          targetRotY = Math.PI * 2
          targetRotX = 0.04
          gazeBiasY = 0.25
          stageMood = p > 0.91 ? 'sparkle' : 'happy'
        }
      }

      clickPopScale += clickPopVel
      clickPopVel = (clickPopVel - clickPopScale * 0.22) * 0.72
      if (Math.abs(clickPopScale) < 0.0005 && Math.abs(clickPopVel) < 0.0005) {
        clickPopScale = 0
        clickPopVel = 0
      }

      const floatAmp = isMobile ? 0.036 : 0.055
      const floatY = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.9) * floatAmp
      const idleTiltZ = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.25) * 0.022
      const ptrRotY = prefersReducedMotion || isMobile ? 0 : pointerNormX * 0.18
      const ptrRotX = prefersReducedMotion || isMobile ? 0 : -pointerNormY * 0.12

      const damp = 0.11
      curX = lerp(curX, targetX, damp)
      curY = lerp(curY, targetY + floatY, damp)
      curScale = lerp(curScale, targetScale + clickPopScale, 0.16)
      curRotY = lerp(curRotY, targetRotY + clickSpinBoost + ptrRotY, damp)
      curRotX = lerp(curRotX, targetRotX + ptrRotX, damp)
      curRotZ = lerp(curRotZ, targetRotZ + idleTiltZ, damp)
      curShadowOpacity = lerp(curShadowOpacity, targetShadowOpacity, damp)

      puckRoot.position.set(curX, curY, 0)
      puckRoot.scale.setScalar(curScale)
      puckBodyGroup.rotation.set(curRotX, curRotY, curRotZ)

      const shadowScale = 1 - floatY * 0.65
      puckShadow.scale.set(shadowScale, shadowScale, 1)
      puckShadow.position.y = -1.24 - floatY * 0.55
      puckShadowMat.opacity = curShadowOpacity

      let blinkAmount = 0
      if (!prefersReducedMotion && now >= nextBlinkAt) {
        const dt = now - nextBlinkAt
        if (dt < 140) {
          blinkAmount = Math.sin((dt / 140) * Math.PI)
        } else {
          nextBlinkAt = now + 2600 + Math.random() * 2400
        }
      }

      const activeMood: AboutPuckMood =
        overrideMood && now < overrideMoodUntil ? overrideMood : stageMood

      // Determine target portrait blend:
      // Show portrait during Acts 2 & 3 (when bio/story text is active) or when toggled by clicking Puck
      const autoPortraitTarget =
        portraitReady && p >= 0.21 && p <= 0.79 ? 1 : 0
      const targetPortraitBlend =
        manualPortraitOverride !== null
          ? manualPortraitOverride && portraitReady
            ? 1
            : 0
          : autoPortraitTarget

      curPortraitBlend = lerp(curPortraitBlend, targetPortraitBlend, 0.14)
      if (Math.abs(curPortraitBlend - targetPortraitBlend) < 0.004) {
        curPortraitBlend = targetPortraitBlend
      }

      const ptrEyeX = isMobile ? 0 : pointerNormX * 0.35
      const ptrEyeY = isMobile ? 0 : -pointerNormY * 0.25
      const desiredEyeX = THREE.MathUtils.clamp(gazeBiasX + ptrEyeX, -0.95, 0.95)
      const desiredEyeY = THREE.MathUtils.clamp(gazeBiasY + ptrEyeY, -0.7, 0.7)
      curEyeX = lerp(curEyeX, desiredEyeX, 0.14)
      curEyeY = lerp(curEyeY, desiredEyeY, 0.14)

      const drawKey = `${Math.round(curEyeX * 14)}|${Math.round(curEyeY * 14)}|${Math.round(blinkAmount * 6)}|${activeMood}|${Math.round(curPortraitBlend * 48)}|${portraitReady ? 1 : 0}`
      if (drawKey !== lastDrawKey) {
        lastDrawKey = drawKey
        drawDotMatrixFace(
          faceCtx,
          curEyeX,
          curEyeY,
          blinkAmount,
          activeMood,
          portraitReady ? portraitImg : null,
          curPortraitBlend
        )
        faceTex.needsUpdate = true
      }

      renderer.render(scene, camera)
    }

    rafId = window.requestAnimationFrame(renderLoop)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      envTarget.dispose()
      pmremGenerator.dispose()
      roomEnv.dispose()
      disposables.forEach((d) => d.dispose())
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [choreographyRef])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 select-none"
    />
  )
}
