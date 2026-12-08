let audioCtx: AudioContext | null = null
let sfxEnabled = true
let unlockBound = false
let pinkNoiseBuffer: AudioBuffer | null = null

interface ActiveWhoosh {
  source: AudioBufferSourceNode
  filter: BiquadFilterNode
  gain: GainNode
  idleTimer: number | null
}

let activeWhoosh: ActiveWhoosh | null = null

function getOrCreateContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AudioContextCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  if (!AudioContextCtor) return null
  if (!audioCtx) audioCtx = new AudioContextCtor()
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume()
  }
  return audioCtx
}

/**
 * Pre-builds ONE seamless ~1.5s soft pink-noise loop buffer so dragging stickers
 * never allocates audio memory mid-frame.
 */
function getPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (pinkNoiseBuffer && pinkNoiseBuffer.sampleRate === ctx.sampleRate) {
    return pinkNoiseBuffer
  }
  const length = Math.floor(ctx.sampleRate * 1.5)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)

  // Paul Kellet warm pink-noise filter
  let b0 = 0
  let b1 = 0
  let b2 = 0
  let b3 = 0
  let b4 = 0
  let b5 = 0
  let b6 = 0
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1
    b0 = 0.99886 * b0 + white * 0.0555179
    b1 = 0.99332 * b1 + white * 0.0750759
    b2 = 0.969 * b2 + white * 0.153852
    b3 = 0.8665 * b3 + white * 0.3104856
    b4 = 0.55 * b4 + white * 0.5329522
    b5 = -0.7616 * b5 - white * 0.016898
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11
    b6 = white * 0.115926
  }

  // Crossfade 40ms loop seam for zero clicks on buffer wrap
  const fadeSamples = Math.floor(ctx.sampleRate * 0.04)
  for (let i = 0; i < fadeSamples; i++) {
    const t = i / fadeSamples
    const tailIdx = length - fadeSamples + i
    data[tailIdx] = data[tailIdx] * (1 - t) + data[i] * t
  }

  pinkNoiseBuffer = buffer
  return buffer
}

if (typeof window !== 'undefined' && !unlockBound) {
  unlockBound = true
  const onFirstGesture = () => {
    if (sfxEnabled) {
      const ctx = getOrCreateContext()
      if (ctx) getPinkNoiseBuffer(ctx)
    }
    window.removeEventListener('pointerdown', onFirstGesture)
    window.removeEventListener('keydown', onFirstGesture)
  }
  window.addEventListener('pointerdown', onFirstGesture, { passive: true, once: true })
  window.addEventListener('keydown', onFirstGesture, { passive: true, once: true })
}

export function isSfxEnabled() {
  return sfxEnabled
}

export function setSfxEnabled(next: boolean) {
  sfxEnabled = next
  if (!next) {
    stopDragWhoosh(false)
    return
  }
  playClick('toggle')
}

/**
 * Synthesizes an ultra-subtle ~15ms analog mechanical click via native Web Audio API.
 */
export function playClick(kind: 'tick' | 'detent' | 'stamp' | 'toggle' = 'tick') {
  if (!sfxEnabled) return
  try {
    const ctx = getOrCreateContext()
    if (!ctx) return

    const now = ctx.currentTime
    const duration = kind === 'stamp' ? 0.026 : 0.015

    const sampleCount = Math.floor(ctx.sampleRate * duration)
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < sampleCount; i++) {
      const env = Math.pow(1 - i / sampleCount, kind === 'stamp' ? 2.4 : 3.2)
      data[i] = (Math.random() * 2 - 1) * env
    }

    const noise = ctx.createBufferSource()
    noise.buffer = buffer

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value =
      kind === 'detent' ? 1650 : kind === 'stamp' ? 780 : kind === 'toggle' ? 2100 : 1400
    filter.Q.value = 1.8

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(kind === 'stamp' ? 0.09 : 0.065, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)

    noise.start(now)
    noise.stop(now + duration)
  } catch {
    // Ignore audio context restrictions gracefully
  }
}

/** Soft, airy ~35ms tactile pickup rise when grabbing a sticker. */
function playStickerPickup(ctx: AudioContext) {
  const now = ctx.currentTime
  const dur = 0.036

  const osc = ctx.createOscillator()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(195, now)
  osc.frequency.exponentialRampToValueAtTime(340, now + dur)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0008, now)
  gain.gain.linearRampToValueAtTime(0.038, now + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0008, now + dur)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + dur + 0.004)
}

/** Delicate ~25ms warm damped matte-paper settle tap when releasing a sticker. */
function playStickerSettle(ctx: AudioContext) {
  const now = ctx.currentTime
  const dur = 0.028

  const osc = ctx.createOscillator()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(165, now)
  osc.frequency.exponentialRampToValueAtTime(64, now + dur)

  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 420

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.055, now)
  gain.gain.exponentialRampToValueAtTime(0.0008, now + dur)

  osc.connect(lp)
  lp.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + dur + 0.004)
}

/** Arms the velocity-reactive paper/air whoosh voice on sticker drag start. */
export function startDragWhoosh() {
  if (!sfxEnabled) return
  try {
    stopDragWhoosh(false)
    const ctx = getOrCreateContext()
    if (!ctx) return

    playStickerPickup(ctx)

    const source = ctx.createBufferSource()
    source.buffer = getPinkNoiseBuffer(ctx)
    source.loop = true

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = 1.3
    filter.frequency.setValueAtTime(260, ctx.currentTime)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0, ctx.currentTime)

    source.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    source.start(ctx.currentTime, Math.random() * 1.1)

    activeWhoosh = { source, filter, gain, idleTimer: null }
  } catch {
    // Ignore audio context restrictions gracefully
  }
}

/** Smoothly modulates whoosh bandpass frequency (260Hz–1350Hz) & gain (0–0.11) by drag speed. */
export function updateDragWhoosh(speedPx: number) {
  if (!sfxEnabled || !activeWhoosh || !audioCtx) return
  try {
    const now = audioCtx.currentTime
    const norm = Math.min(1, Math.max(0, speedPx / 32))
    const targetFreq = 260 + norm * (1350 - 260)
    const targetGain = speedPx < 0.75 ? 0 : Math.min(0.11, Math.pow(norm, 0.85) * 0.11)

    activeWhoosh.filter.frequency.setTargetAtTime(targetFreq, now, 0.03)
    activeWhoosh.gain.gain.setTargetAtTime(targetGain, now, speedPx < 0.75 ? 0.06 : 0.03)

    // Decay gracefully to silence if pointer pauses mid-drag
    if (activeWhoosh.idleTimer !== null) {
      window.clearTimeout(activeWhoosh.idleTimer)
    }
    const voice = activeWhoosh
    voice.idleTimer = window.setTimeout(() => {
      if (activeWhoosh === voice && audioCtx) {
        voice.gain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.06)
      }
    }, 55)
  } catch {
    // Ignore gracefully
  }
}

/** Delicate ~68ms filtered cardstock paper-slide rustle when fanning archival folders. */
export function playPaperSlide() {
  if (!sfxEnabled) return
  try {
    const ctx = getOrCreateContext()
    if (!ctx) return

    const now = ctx.currentTime
    const dur = 0.068

    const source = ctx.createBufferSource()
    source.buffer = getPinkNoiseBuffer(ctx)

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = 0.85
    filter.frequency.setValueAtTime(680, now)
    filter.frequency.exponentialRampToValueAtTime(380, now + dur)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0005, now)
    gain.gain.linearRampToValueAtTime(0.052, now + 0.014)
    gain.gain.exponentialRampToValueAtTime(0.0005, now + dur)

    source.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)

    source.start(now, Math.random() * 1.1, dur + 0.01)
  } catch {
    // Ignore audio context restrictions gracefully
  }
}

/** Smoothly fades out whoosh over 80ms, cleans up nodes, and optionally plays settle tap. */
export function stopDragWhoosh(playSettle = true) {
  const voice = activeWhoosh
  activeWhoosh = null

  if (voice) {
    if (voice.idleTimer !== null) {
      window.clearTimeout(voice.idleTimer)
      voice.idleTimer = null
    }
    try {
      if (audioCtx) {
        const now = audioCtx.currentTime
        voice.gain.gain.cancelScheduledValues(now)
        voice.gain.gain.setValueAtTime(voice.gain.gain.value, now)
        voice.gain.gain.linearRampToValueAtTime(0, now + 0.08)
        voice.source.stop(now + 0.09)
        window.setTimeout(() => {
          try {
            voice.source.disconnect()
            voice.filter.disconnect()
            voice.gain.disconnect()
          } catch {
            // Already disconnected
          }
        }, 120)
      } else {
        voice.source.stop()
        voice.source.disconnect()
      }
    } catch {
      // Ignore cleanup race
    }
  }

  if (playSettle && sfxEnabled && audioCtx) {
    try {
      playStickerSettle(audioCtx)
    } catch {
      // Ignore gracefully
    }
  }
}
