export type NavTab = 'work' | 'about' | 'playground' | 'contact'

export const NAV_TABS: { id: NavTab; label: string }[] = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'playground', label: 'Playground' },
  { id: 'contact', label: 'Contact' },
]

export type ProjectFilter = 'ALL' | 'WEB APPS' | 'SYSTEMS' | 'SPATIAL'

export interface Project {
  id: string
  index: string
  title: string
  year: string
  discipline: string
  categories: Exclude<ProjectFilter, 'ALL'>[]
  /**
   * Drop a real screenshot into /public/work/ (e.g. '/work/orderflow.webp')
   * and wire it here to render full-bleed inside the 16:10 showcase frame.
   */
  coverImage?: string
  summary: string
  overview: string
  role: string
  deliverables: string[]
  focusPoints: { title: string; body: string }[]
}

export interface ArchiveEntry {
  id: string
  title: string
  discipline: string
  year: string
}

export const FILTERS: ProjectFilter[] = ['ALL', 'WEB APPS', 'SYSTEMS', 'SPATIAL']

export const FILTER_LABELS: Record<ProjectFilter, string> = {
  ALL: 'All',
  'WEB APPS': 'Web Apps',
  SYSTEMS: 'Systems',
  SPATIAL: 'Spatial',
}

export const projects: Project[] = [
  {
    id: 'orderflow',
    index: '01',
    title: 'OrderFlow',
    year: '2026',
    discipline: 'Web App',
    categories: ['WEB APPS'],
    coverImage: undefined,
    summary: 'Multi-channel merchant console unifying orders, revenue, and fulfilment.',
    overview:
      'OrderFlow consolidates daily storefront orders, channel performance, and fulfilment tracking into one focused web application. The interface prioritizes scannable hierarchy, crisp status clarity, and calm information density across desktop and companion mobile workflows.',
    role: 'UI Designer',
    deliverables: ['Web Application UI', 'Dashboard Architecture', 'Data Visualization', 'Mobile Companion'],
    focusPoints: [
      {
        title: 'Decision-first layout',
        body: 'Grouped revenue trends, channel breakdown, and active order queues around the merchant’s daily triage sequence.',
      },
      {
        title: 'Consistent status grammar',
        body: 'Established a clear four-state pill system (Paid, Pending, Shipped, Refunded) so exceptions stand out immediately.',
      },
      {
        title: 'High-density legibility',
        body: 'Paired a strict spacing grid with tabular numerals to keep dense tables calm and effortless to scan.',
      },
    ],
  },
  {
    id: 'tarunsoft',
    index: '02',
    title: 'TarunSoft',
    year: '2026',
    discipline: 'Design System',
    categories: ['SYSTEMS'],
    coverImage: undefined,
    summary: 'Token-driven design system and platform UI built for product teams.',
    overview:
      'A unified design system and core web platform language created to bring visual consistency across multiple software products. Built around semantic design tokens, accessible light and dark mode parity, and documented interactive component states.',
    role: 'UI Designer',
    deliverables: ['Design Tokens', 'Component Library', 'Light & Dark Theming', 'UI Guidelines'],
    focusPoints: [
      {
        title: 'Semantic token layers',
        body: 'Structured primitive, semantic, and component tokens so themes stay aligned between Figma and production code.',
      },
      {
        title: 'Complete state coverage',
        body: 'Defined default, hover, pressed, focus, and disabled specs for every core control with verified contrast.',
      },
      {
        title: 'Composable patterns',
        body: 'Standardized navigation headers, filters, cards, and modals so product teams assemble new views predictably.',
      },
    ],
  },
  {
    id: 'dispensary',
    index: '03',
    title: 'Dispensary 01',
    year: '2026',
    discipline: 'Spatial Web',
    categories: ['SPATIAL'],
    coverImage: undefined,
    summary: 'Editorial apothecary commerce balancing tactile presentation with clear checkout.',
    overview:
      'An editorial commerce experience designed for a modern apothecary. Balances calm visual storytelling and layered spatial pacing on desktop with a fast, transparent product specification and bag flow across mobile viewports.',
    role: 'UI Designer',
    deliverables: ['Visual Direction', 'Commerce UI', 'Product Pages', 'Responsive System'],
    focusPoints: [
      {
        title: 'Editorial pacing',
        body: 'Balanced generous negative space with crisp typographic hierarchy so products remain the unmistakable focal point.',
      },
      {
        title: 'Transparent product specs',
        body: 'Surfaced formulation notes, key actives, and sizing directly alongside purchase actions without hidden tabs.',
      },
      {
        title: 'Frictionless mobile flow',
        body: 'Designed thumb-reachable variant selectors and a clear summary bar to keep checkout straightforward.',
      },
    ],
  },
  {
    id: 'avoltix',
    index: '04',
    title: 'Avoltix',
    year: '2025',
    discipline: 'Industrial UI',
    categories: ['WEB APPS', 'SYSTEMS'],
    coverImage: undefined,
    summary: 'Precision telemetry and guarded controls for power infrastructure.',
    overview:
      'A high-contrast monitoring and equipment control interface designed for industrial operators. Focuses on rapid anomaly recognition, disciplined color semantics, and deliberate multi-step safety confirmations for critical actions.',
    role: 'UI Designer',
    deliverables: ['Telemetry Interface', 'Data Tables', 'Safety Control Patterns', 'Dark Mode UI'],
    focusPoints: [
      {
        title: 'Disciplined color semantics',
        body: 'Reserved saturated hues strictly for live states and warnings so critical faults cut through dense readouts.',
      },
      {
        title: 'Guarded action patterns',
        body: 'Designed two-step arm-and-confirm controls to prevent accidental switching during high-focus operations.',
      },
      {
        title: 'Extended-shift clarity',
        body: 'Tuned surface contrast, hairline separation, and tabular telemetry figures for low-glare readability.',
      },
    ],
  },
]

export const archiveWorks: ArchiveEntry[] = [
  { id: 'kraymer-art', title: 'Kraymer Art', discipline: 'Commerce UX', year: '2025' },
  { id: 'token-visualizer', title: 'Token Visualizer', discipline: 'Design Tool', year: '2026' },
  { id: 'monolith-m01', title: 'Monolith M-01', discipline: 'Visual Direction', year: '2026' },
]

export const site = {
  name: 'Robin',
  label: 'UI & Visual Systems',
  email: 'robinwebux@gmail.com',
  behance: 'https://www.behance.net/robinranau2b4d',
  github: 'https://github.com/robinocd',
  linkedin: 'https://www.linkedin.com/in/ranahosen-work/',
  resume: '/resume.pdf',
}
