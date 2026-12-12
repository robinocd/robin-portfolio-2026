let audioCtx: AudioContext | null = null
let sfxEnabled = true
let unlockBound = false
let userHasInteracted = false
let pinkNoiseBuffer: AudioBuffer | null = null

interface ActiveWhoosh {
  source: AudioBufferSourceNode
  filter: BiquadFilterNode
  gain: GainNode
  idleTimer: number | null
}

interface ActiveBowDraw {
  noiseSource: AudioBufferSourceNode
  stringFilter: BiquadFilterNode
  stringGain: GainNode
  woodOsc: OscillatorNode
  woodFilter: BiquadFilterNode
  woodGain: GainNode
  creakLfo: OscillatorNode
  creakDepth: GainNode
  masterGain: GainNode
  lastStretchPx: number
  idleTimer: number | null
}

let activeWhoosh: ActiveWhoosh | null = null
let activeBowDraw: ActiveBowDraw | null = null

function ensureContextRunning(ctx: AudioContext): Promise<void> | void {
  const state = ctx.state as AudioContextState | 'interrupted'
  if ((state === 'suspended' || state === 'interrupted') && typeof ctx.resume === 'function') {
    try {
      return Promise.resolve(ctx.resume()).catch(() => undefined)
    } catch {
      return undefined
    }
  }
  return undefined
}

function getOrCreateContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const navWithActivation = navigator as Navigator & {
    userActivation?: { hasBeenActive?: boolean }
  }
  if (!userHasInteracted && !navWithActivation.userActivation?.hasBeenActive) {
    return null
  }
  const AudioContextCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  if (!AudioContextCtor) return null
  if (!audioCtx) audioCtx = new AudioContextCtor()
  void ensureContextRunning(audioCtx)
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
    userHasInteracted = true
    if (sfxEnabled) {
      const ctx = getOrCreateContext()
      if (ctx) {
        void ensureContextRunning(ctx)
        getPinkNoiseBuffer(ctx)
      }
    }
    window.removeEventListener('pointerdown', onFirstGesture, true)
    window.removeEventListener('keydown', onFirstGesture, true)
    window.removeEventListener('touchstart', onFirstGesture, true)
  }
  window.addEventListener('pointerdown', onFirstGesture, { capture: true, passive: true, once: true })
  window.addEventListener('keydown', onFirstGesture, { capture: true, passive: true, once: true })
  window.addEventListener('touchstart', onFirstGesture, { capture: true, passive: true, once: true })
}

export function isSfxEnabled() {
  return sfxEnabled
}

export function setSfxEnabled(next: boolean) {
  sfxEnabled = next
  if (!next) {
    stopDragWhoosh(false)
    stopBowDraw(false)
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

/** Brief, dry ~22ms tactile bowstring nock/grip pinch when grabbing the Studio Pass. */
function playBowNock(ctx: AudioContext) {
  const now = ctx.currentTime
  const dur = 0.024

  const source = ctx.createBufferSource()
  source.buffer = getPinkNoiseBuffer(ctx)

  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(920, now)
  filter.frequency.exponentialRampToValueAtTime(520, now + dur)
  filter.Q.value = 3.2

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0005, now)
  gain.gain.linearRampToValueAtTime(0.048, now + 0.005)
  gain.gain.exponentialRampToValueAtTime(0.0005, now + dur)

  source.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  source.start(now, Math.random() * 1.1, dur + 0.01)
}

/** Crisp elastic bowstring release twang scaled by how far the cord was drawn. */
function playBowReleaseTwang(ctx: AudioContext, stretchPx: number) {
  const now = ctx.currentTime
  const tension = Math.min(1, Math.max(0, stretchPx / 210))

  if (stretchPx < 8) {
    playStickerSettle(ctx)
    return
  }

  const dur = 0.24 + tension * 0.14

  // Primary plucked bowstring pitch drop (taut thwup-twang)
  const strOsc = ctx.createOscillator()
  strOsc.type = 'triangle'
  const startFreq = 168 + tension * 112
  const restFreq = 86 + tension * 34
  strOsc.frequency.setValueAtTime(startFreq, now)
  strOsc.frequency.exponentialRampToValueAtTime(restFreq, now + 0.075)
  strOsc.frequency.exponentialRampToValueAtTime(restFreq * 0.88, now + dur)

  // Subtle metallic/sinew overtone harmonic for crisp string character
  const overtone = ctx.createOscillator()
  overtone.type = 'sawtooth'
  overtone.frequency.setValueAtTime(startFreq * 2.02, now)
  overtone.frequency.exponentialRampToValueAtTime(restFreq * 1.98, now + 0.07)

  const strFilter = ctx.createBiquadFilter()
  strFilter.type = 'lowpass'
  strFilter.Q.value = 2.4
  strFilter.frequency.setValueAtTime(980 + tension * 1150, now)
  strFilter.frequency.exponentialRampToValueAtTime(290, now + dur)

  const overtoneGain = ctx.createGain()
  overtoneGain.gain.setValueAtTime(0.28, now)
  overtoneGain.gain.exponentialRampToValueAtTime(0.01, now + 0.09)

  const strGain = ctx.createGain()
  const peak = 0.055 + tension * 0.075
  strGain.gain.setValueAtTime(0.0008, now)
  strGain.gain.linearRampToValueAtTime(peak, now + 0.006)
  strGain.gain.exponentialRampToValueAtTime(0.0008, now + dur)

  strOsc.connect(strFilter)
  overtone.connect(overtoneGain)
  overtoneGain.connect(strFilter)
  strFilter.connect(strGain)
  strGain.connect(ctx.destination)

  strOsc.start(now)
  overtone.start(now)
  strOsc.stop(now + dur + 0.01)
  overtone.stop(now + 0.11)

  // Short crisp leather/string snap transient
  const snapDur = 0.032
  const snapSource = ctx.createBufferSource()
  snapSource.buffer = getPinkNoiseBuffer(ctx)

  const snapFilter = ctx.createBiquadFilter()
  snapFilter.type = 'bandpass'
  snapFilter.frequency.setValueAtTime(1450 + tension * 750, now)
  snapFilter.frequency.exponentialRampToValueAtTime(540, now + snapDur)
  snapFilter.Q.value = 2.2

  const snapGain = ctx.createGain()
  snapGain.gain.setValueAtTime(0.0005, now)
  snapGain.gain.linearRampToValueAtTime(0.035 + tension * 0.045, now + 0.004)
  snapGain.gain.exponentialRampToValueAtTime(0.0005, now + snapDur)

  snapSource.connect(snapFilter)
  snapFilter.connect(snapGain)
  snapGain.connect(ctx.destination)
  snapSource.start(now, Math.random() * 1.1, snapDur + 0.01)
}

/**
 * Arms the archer bow-draw ("তীর টানার") tension voice when grabbing the
 * spring-tethered Studio Pass. Combines taut string friction with woody bow-limb creak.
 */
export function startBowDraw() {
  if (!sfxEnabled) return
  try {
    stopBowDraw(false)
    const ctx = getOrCreateContext()
    if (!ctx) return

    const now = ctx.currentTime
    playBowNock(ctx)

    const masterGain = ctx.createGain()
    masterGain.gain.setValueAtTime(1, now)
    masterGain.connect(ctx.destination)

    // Layer 1: Taut bowstring/sinew draw friction (narrow resonant bandpass noise)
    const noiseSource = ctx.createBufferSource()
    noiseSource.buffer = getPinkNoiseBuffer(ctx)
    noiseSource.loop = true

    const stringFilter = ctx.createBiquadFilter()
    stringFilter.type = 'bandpass'
    stringFilter.Q.value = 4.6
    stringFilter.frequency.setValueAtTime(420, now)

    const stringGain = ctx.createGain()
    stringGain.gain.setValueAtTime(0, now)

    noiseSource.connect(stringFilter)
    stringFilter.connect(stringGain)
    stringGain.connect(masterGain)
    noiseSource.start(now, Math.random() * 1.1)

    // Layer 2: Wooden bow-limb tension creak (filtered sawtooth with subtle stick-slip AM)
    const woodOsc = ctx.createOscillator()
    woodOsc.type = 'sawtooth'
    woodOsc.frequency.setValueAtTime(86, now)

    const woodFilter = ctx.createBiquadFilter()
    woodFilter.type = 'bandpass'
    woodFilter.Q.value = 3.6
    woodFilter.frequency.setValueAtTime(240, now)

    const woodGain = ctx.createGain()
    woodGain.gain.setValueAtTime(0, now)

    const creakLfo = ctx.createOscillator()
    creakLfo.type = 'sine'
    creakLfo.frequency.setValueAtTime(9, now)

    const creakDepth = ctx.createGain()
    creakDepth.gain.setValueAtTime(0, now)

    creakLfo.connect(creakDepth)
    creakDepth.connect(woodGain.gain)

    woodOsc.connect(woodFilter)
    woodFilter.connect(woodGain)
    woodGain.connect(masterGain)

    woodOsc.start(now)
    creakLfo.start(now)

    activeBowDraw = {
      noiseSource,
      stringFilter,
      stringGain,
      woodOsc,
      woodFilter,
      woodGain,
      creakLfo,
      creakDepth,
      masterGain,
      lastStretchPx: 0,
      idleTimer: null,
    }
  } catch {
    // Ignore audio context restrictions gracefully
  }
}

/**
 * Modulates archer bowstring pitch, tension creak, and fiber draw friction in real time
 * based on elastic cord stretch distance (`stretchPx`) and pointer speed (`speedPx`).
 */
export function updateBowDraw(stretchPx: number, speedPx: number) {
  if (!sfxEnabled || !activeBowDraw || !audioCtx) return
  try {
    const now = audioCtx.currentTime
    const voice = activeBowDraw

    const tension = Math.min(1, Math.max(0, stretchPx / 210))
    const speedNorm = Math.min(1, Math.max(0, speedPx / 24))
    const isDrawingOutward = stretchPx >= voice.lastStretchPx - 0.25
    voice.lastStretchPx = stretchPx

    // Pulling outward produces fuller wooden limb tension; easing inward softens slightly
    const directionWeight = isDrawingOutward ? 1 : 0.58

    // Taut string friction rises in frequency as the bowstring tightens
    const targetStringFreq = 400 + tension * 1180 + speedNorm * 160
    const targetStringGain =
      speedPx < 0.45
        ? 0
        : Math.min(0.115, (0.022 + Math.pow(speedNorm, 0.78) * 0.082) * (0.65 + tension * 0.55) * directionWeight)

    // Woody bow-limb flex & stick-slip creak scales with tension & active draw movement
    const targetWoodFreq = 82 + tension * 116
    const targetWoodFilter = 230 + tension * 460
    const targetWoodGain =
      speedPx < 0.5 || stretchPx < 6
        ? 0
        : Math.min(0.052, (0.012 + speedNorm * 0.034) * (0.45 + tension * 0.75) * directionWeight)
    const targetCreakRate = 7.5 + speedNorm * 13 + tension * 4.5
    const targetCreakDepth = targetWoodGain * 0.42

    voice.stringFilter.frequency.setTargetAtTime(targetStringFreq, now, 0.025)
    voice.stringGain.gain.setTargetAtTime(targetStringGain, now, speedPx < 0.45 ? 0.055 : 0.022)

    voice.woodOsc.frequency.setTargetAtTime(targetWoodFreq, now, 0.03)
    voice.woodFilter.frequency.setTargetAtTime(targetWoodFilter, now, 0.03)
    voice.woodGain.gain.setTargetAtTime(targetWoodGain, now, speedPx < 0.5 ? 0.055 : 0.025)
    voice.creakLfo.frequency.setTargetAtTime(targetCreakRate, now, 0.04)
    voice.creakDepth.gain.setTargetAtTime(targetCreakDepth, now, 0.03)

    // Fade smoothly to silence when held steady at full draw
    if (voice.idleTimer !== null) {
      window.clearTimeout(voice.idleTimer)
    }
    voice.idleTimer = window.setTimeout(() => {
      if (activeBowDraw === voice && audioCtx) {
        const t = audioCtx.currentTime
        voice.stringGain.gain.setTargetAtTime(0, t, 0.055)
        voice.woodGain.gain.setTargetAtTime(0, t, 0.055)
        voice.creakDepth.gain.setTargetAtTime(0, t, 0.045)
      }
    }, 65)
  } catch {
    // Ignore gracefully
  }
}

/** Stops the bow-draw voice cleanly and optionally fires the elastic bowstring release twang. */
export function stopBowDraw(playReleaseTwang = true, stretchPx?: number) {
  const voice = activeBowDraw
  activeBowDraw = null
  const finalStretch = stretchPx ?? voice?.lastStretchPx ?? 0

  if (voice) {
    if (voice.idleTimer !== null) {
      window.clearTimeout(voice.idleTimer)
      voice.idleTimer = null
    }
    try {
      if (audioCtx) {
        const now = audioCtx.currentTime
        voice.masterGain.gain.cancelScheduledValues(now)
        voice.masterGain.gain.setValueAtTime(voice.masterGain.gain.value, now)
        voice.masterGain.gain.linearRampToValueAtTime(0, now + 0.05)
        voice.noiseSource.stop(now + 0.06)
        voice.woodOsc.stop(now + 0.06)
        voice.creakLfo.stop(now + 0.06)
        window.setTimeout(() => {
          try {
            voice.noiseSource.disconnect()
            voice.stringFilter.disconnect()
            voice.stringGain.disconnect()
            voice.woodOsc.disconnect()
            voice.woodFilter.disconnect()
            voice.woodGain.disconnect()
            voice.creakLfo.disconnect()
            voice.creakDepth.disconnect()
            voice.masterGain.disconnect()
          } catch {
            // Already disconnected
          }
        }, 90)
      } else {
        voice.noiseSource.stop()
        voice.woodOsc.stop()
        voice.creakLfo.stop()
        voice.masterGain.disconnect()
      }
    } catch {
      // Ignore cleanup race
    }
  }

  if (playReleaseTwang && sfxEnabled && audioCtx) {
    try {
      playBowReleaseTwang(audioCtx, finalStretch)
    } catch {
      // Ignore gracefully
    }
  }
}

/**
 * Warm, expressive character chirps & formant-filtered pops for Companion Puck moods.
 */
export function playPuckExpressionSound(
  mood: 'happy' | 'wink' | 'sparkle',
  comboIndex = 0
) {
  if (!sfxEnabled) return
  try {
    const ctx = getOrCreateContext()
    if (!ctx) return

    const now = ctx.currentTime
    const pitchScale = 1 + ((comboIndex % 4) * 0.04)

    const chirpVoice = (
      fStart: number,
      fEnd: number,
      delay: number,
      dur: number,
      formantHz: number,
      peakGain: number
    ) => {
      const t0 = now + delay
      const osc = ctx.createOscillator()
      // Triangle with soft lowpass gives a warm tactile pocket-toy timbre (no harsh buzz)
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(fStart * pitchScale, t0)
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(55, fEnd * pitchScale),
        t0 + dur
      )

      const formant = ctx.createBiquadFilter()
      formant.type = 'bandpass'
      formant.frequency.setValueAtTime(formantHz * pitchScale, t0)
      formant.Q.value = 2.6

      const warmShelf = ctx.createBiquadFilter()
      warmShelf.type = 'lowpass'
      warmShelf.frequency.setValueAtTime(2400, t0)

      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0.0004, t0)
      gain.gain.linearRampToValueAtTime(peakGain, t0 + Math.min(0.016, dur * 0.28))
      gain.gain.exponentialRampToValueAtTime(0.0004, t0 + dur)

      osc.connect(formant)
      formant.connect(warmShelf)
      warmShelf.connect(gain)
      gain.connect(ctx.destination)

      osc.start(t0)
      osc.stop(t0 + dur + 0.012)
    }

    if (mood === 'happy') {
      // Playful two-step happy squeak-chirp ("bweep-woo!")
      chirpVoice(390, 560, 0.0, 0.062, 1180, 0.095)
      chirpVoice(540, 820, 0.055, 0.088, 1460, 0.105)
    } else if (mood === 'wink') {
      // Cheeky quick double-wink ("whip-blip")
      chirpVoice(460, 680, 0.0, 0.045, 1320, 0.088)
      chirpVoice(640, 410, 0.048, 0.058, 1050, 0.078)
    } else {
      // Bubbly star-sparkle trill
      chirpVoice(440, 620, 0.0, 0.052, 1250, 0.082)
      chirpVoice(620, 880, 0.045, 0.058, 1520, 0.088)
      chirpVoice(840, 1120, 0.092, 0.082, 1780, 0.092)
    }
  } catch {
    // Ignore audio context restrictions gracefully
  }
}

/**
 * Crisp tactile switch press with subtle spring hum & playful double-pop release.
 */
export function playKeycapSpringSound(phase: 'press' | 'release') {
  if (!sfxEnabled) return
  try {
    const ctx = getOrCreateContext()
    if (!ctx) return

    const now = ctx.currentTime

    if (phase === 'press') {
      playClick('tick')

      // Warm damped switch housing thock
      const thock = ctx.createOscillator()
      thock.type = 'sine'
      thock.frequency.setValueAtTime(165, now)
      thock.frequency.exponentialRampToValueAtTime(62, now + 0.042)

      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.setValueAtTime(520, now)

      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0.0005, now)
      gain.gain.linearRampToValueAtTime(0.085, now + 0.004)
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.045)

      thock.connect(lp)
      lp.connect(gain)
      gain.connect(ctx.destination)

      thock.start(now)
      thock.stop(now + 0.05)
    } else {
      // Playful two-stage spring-pop when the clear keycap snaps back
      const pop1 = ctx.createOscillator()
      pop1.type = 'triangle'
      pop1.frequency.setValueAtTime(220, now)
      pop1.frequency.exponentialRampToValueAtTime(490, now + 0.055)

      const f1 = ctx.createBiquadFilter()
      f1.type = 'bandpass'
      f1.frequency.setValueAtTime(980, now)
      f1.Q.value = 2.0

      const g1 = ctx.createGain()
      g1.gain.setValueAtTime(0.0005, now)
      g1.gain.linearRampToValueAtTime(0.075, now + 0.008)
      g1.gain.exponentialRampToValueAtTime(0.0005, now + 0.062)

      pop1.connect(f1)
      f1.connect(g1)
      g1.connect(ctx.destination)
      pop1.start(now)
      pop1.stop(now + 0.068)

      // Tiny rebound pop right after
      const pop2 = ctx.createOscillator()
      pop2.type = 'sine'
      pop2.frequency.setValueAtTime(340, now + 0.055)
      pop2.frequency.exponentialRampToValueAtTime(580, now + 0.105)

      const g2 = ctx.createGain()
      g2.gain.setValueAtTime(0.0004, now + 0.055)
      g2.gain.linearRampToValueAtTime(0.052, now + 0.065)
      g2.gain.exponentialRampToValueAtTime(0.0004, now + 0.115)

      pop2.connect(g2)
      g2.connect(ctx.destination)
      pop2.start(now + 0.055)
      pop2.stop(now + 0.12)
    }
  } catch {
    // Ignore audio context restrictions gracefully
  }
}
