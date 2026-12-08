export type PlaygroundCategory = 'All' | 'UI' | 'Visuals' | '3D'

export interface PlaygroundEntry {
  id: string
  index: string
  title: string
  summary: string
  detail: string
  medium: string
  category: Exclude<PlaygroundCategory, 'All'>
  year: string
  /** Optional real image under `public/playground/` — shown inside the expanded row only if present. */
  image?: string
}

export const PLAYGROUND_CATEGORIES: PlaygroundCategory[] = [
  'All',
  'UI',
  'Visuals',
  '3D',
]

export const PLAYGROUND_ENTRIES: PlaygroundEntry[] = [
  {
    id: 'console-navigation',
    index: '01',
    title: 'Split-Press Console Navigation',
    summary: 'Rotary scroll dial, VU velocity meter, and borderless segmented track.',
    detail:
      'Explored hardware-inspired topbar instrumentation where scroll velocity drives a damped analog needle and scroll depth fills a 17-dot Signal Red perimeter arc.',
    medium: 'Figma · GSAP · Lenis',
    category: 'UI',
    year: '2026',
    image: '/playground/shot-01.jpg',
  },
  {
    id: 'frosted-folder-physics',
    index: '02',
    title: 'Frosted Acrylic Folder Physics',
    summary: 'Three-layer glass folders with 3D cover peek and viewport-docked dragging.',
    detail:
      'Tested physical depth on frosted clear acrylic and smoked obsidian folders, separating drag coordinates from 3D perspective layers for zero-drift free dragging.',
    medium: 'Figma · CSS 3D · GSAP Draggable',
    category: 'UI',
    year: '2026',
    image: '/playground/shot-02.jpg',
  },
  {
    id: 'monochrome-contact-sheets',
    index: '03',
    title: 'Monochrome Contact Sheet Studies',
    summary: '35mm street light, tonal contrast, and quiet editorial framing.',
    detail:
      'Personal black-and-white visual studies focused on architectural shadows, negative space, and subtle grain calibration for dark and warm-paper interfaces.',
    medium: '35mm · Photoshop · Color Grading',
    category: 'Visuals',
    year: '2025',
    image: '/playground/shot-03.jpg',
  },
  {
    id: 'tactile-studio-pass',
    index: '04',
    title: 'Frosted Glass Studio Pass',
    summary: 'Flippable two-sided studio credential with cursor tilt and specular sheen.',
    detail:
      'Built a four-layer card architecture isolating drag translation, hover tilt, and 180-degree flip so glass highlights stay crisp at 60fps without visual drift.',
    medium: 'CSS 3D · GSAP · Optical Glass',
    category: '3D',
    year: '2026',
    image: '/playground/shot-04.jpg',
  },
  {
    id: 'drafting-paper-rulers',
    index: '05',
    title: 'Drafting Paper & Coordinate Rulers',
    summary: 'Live 20px canvas rulers paired with switchable dot, grid, and plain paper.',
    detail:
      'Dialed in high-DPI canvas tick rendering and tactile paper grain overlays calibrated to stay quiet behind typography while tracking live cursor coordinates.',
    medium: 'Canvas 2D · Typography · 8px Grid',
    category: 'Visuals',
    year: '2025',
    image: '/playground/shot-05.jpg',
  },
]
