import { useRef, useState } from 'react'
import gsap from 'gsap'
import { playClick } from '../lib/sfx'

function getDhakaTimeNote() {
  try {
    const formatted = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Dhaka',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date())
    return `Dhaka · ${formatted} BDT`
  } catch {
    return 'Dhaka · Local Time'
  }
}

const NOTE_COUNT = 3

/**
 * Tactile rotated red archival rubber stamp ("R · 26 / DAC").
 * Clicking triggers a spring squash-and-stretch stamp bounce and cycles studio micro-notes.
 */
export function ArchivalStamp() {
  const stampRef = useRef<HTMLButtonElement>(null)
  const noteRef = useRef<HTMLSpanElement>(null)
  const [noteIdx, setNoteIdx] = useState(0)

  const getNote = (idx: number) => {
    if (idx === 0) return getDhakaTimeNote()
    if (idx === 1) return 'Crafted in 8pt Grid'
    return '60fps Paper Canvas'
  }

  const handleStamp = () => {
    playClick('stamp')
    setNoteIdx((prev) => (prev + 1) % NOTE_COUNT)

    if (stampRef.current) {
      const tl = gsap.timeline({ overwrite: true })
      tl.to(stampRef.current, {
        scale: 0.88,
        rotation: -5,
        duration: 0.08,
        ease: 'power2.in',
        force3D: true,
      })
        .to(stampRef.current, {
          scale: 1.06,
          rotation: -1.5,
          duration: 0.16,
          ease: 'back.out(2.2)',
          force3D: true,
        })
        .to(stampRef.current, {
          scale: 1,
          rotation: -3,
          duration: 0.18,
          ease: 'power2.out',
          force3D: true,
        })
    }

    if (noteRef.current) {
      gsap.fromTo(
        noteRef.current,
        { y: 5, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.24, ease: 'power2.out', overwrite: true }
      )
    }
  }

  return (
    <div className="flex items-center gap-3">
      <button
        ref={stampRef}
        type="button"
        onClick={handleStamp}
        title="Click studio archival stamp"
        className="inline-flex items-center rounded-[4px] bg-[#E84133]/[0.09] px-2 py-0.5 text-[10.5px] font-semibold tracking-[0.04em] text-[#E84133] transition-colors duration-200 hover:bg-[#E84133] hover:text-white tnum"
        style={{ transform: 'rotate(-3deg)', willChange: 'transform' }}
      >
        R · 26 / DAC
      </button>
      <span
        ref={noteRef}
        className="hidden text-[12px] font-medium tracking-[-0.01em] text-[#141412]/50 sm:inline tnum"
      >
        {getNote(noteIdx)}
      </span>
    </div>
  )
}
