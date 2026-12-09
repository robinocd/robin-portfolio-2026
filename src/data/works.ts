export type FolderGlassVariant = 'light' | 'dark'

export type BrandLogoId =
  | 'nike'
  | 'tesla'
  | 'webflow'
  | 'figma'
  | 'netflix'
  | 'apple'

export type EditorialArtworkPreset =
  | 'crimson-slate'
  | 'vermilion-mist'
  | 'obsidian-ember'
  | 'graphite-coral'
  | 'noir-carmine'
  | 'oxide-alabaster'

export interface WorkItem {
  id: string
  index: string
  title: string
  scope: string
  discipline: string
  shortLabel: string
  year: string
  /** 4 light frosted acrylic folders + 2 smoked obsidian dark glass folders */
  variant: FolderGlassVariant
  /** Monochrome brand mark displayed inside the bottom-right folder squircle badge */
  brandLogo: BrandLogoId
  /** Organic high-craft editorial artwork fallback for realistic color bleed through frosted glass */
  artworkPreset: EditorialArtworkPreset
  /** Drop matching Behance cover screenshots into /public/works/ (e.g. /works/orderflow.jpg) */
  previewImage: string
  /** Direct Behance case study link */
  behanceUrl: string
}

export const BEHANCE_PROFILE_URL = 'https://www.behance.net/'

export const works: WorkItem[] = [
  {
    id: 'orderflow',
    index: '01',
    title: 'OrderFlow',
    scope: 'Desktop order management dashboard crafted for high-volume social-commerce teams.',
    discipline: 'Web App · UX/UI',
    shortLabel: 'Web App',
    year: '2026',
    variant: 'light',
    brandLogo: 'nike',
    artworkPreset: 'crimson-slate',
    previewImage: '/works/orderflow.jpg',
    behanceUrl: 'https://www.behance.net/',
  },
  {
    id: 'tarunsoft',
    index: '02',
    title: 'TarunSoft',
    scope: 'Modular Figma variable system and company web revamp built for product scale.',
    discipline: 'Design System · Website',
    shortLabel: 'Design System',
    year: '2026',
    variant: 'light',
    brandLogo: 'tesla',
    artworkPreset: 'vermilion-mist',
    previewImage: '/works/tarunsoft.jpg',
    behanceUrl: 'https://www.behance.net/',
  },
  {
    id: 'dispensary',
    index: '03',
    title: 'Dispensary 01',
    scope: 'Tactile spatial pharmacy counter with tray packing and receipt print flow.',
    discipline: 'Spatial Web · Interactive',
    shortLabel: 'Spatial Web',
    year: '2026',
    variant: 'dark',
    brandLogo: 'webflow',
    artworkPreset: 'obsidian-ember',
    previewImage: '/works/dispensary.jpg',
    behanceUrl: 'https://www.behance.net/',
  },
  {
    id: 'avoltix',
    index: '04',
    title: 'Avoltix',
    scope: 'End-to-end digital redesign for an industrial power rental platform in France.',
    discipline: 'Website · Redesign',
    shortLabel: 'Redesign',
    year: '2025',
    variant: 'light',
    brandLogo: 'figma',
    artworkPreset: 'graphite-coral',
    previewImage: '/works/avoltix.jpg',
    behanceUrl: 'https://www.behance.net/',
  },
  {
    id: 'kraymer-art',
    index: '05',
    title: 'Kraymer Art',
    scope: 'Conversion-focused UX audit and Shopify product experience redesign.',
    discipline: 'UX Audit · E-Commerce',
    shortLabel: 'UX Audit',
    year: '2025',
    variant: 'dark',
    brandLogo: 'netflix',
    artworkPreset: 'noir-carmine',
    previewImage: '/works/kraymer.jpg',
    behanceUrl: 'https://www.behance.net/',
  },
  {
    id: 'token-visualizer',
    index: '06',
    title: 'Token Visualizer',
    scope: 'Interactive browser utility for inspecting and validating design tokens.',
    discipline: 'Design Tool · Product',
    shortLabel: 'Design Tool',
    year: '2026',
    variant: 'light',
    brandLogo: 'apple',
    artworkPreset: 'oxide-alabaster',
    previewImage: '/works/token-visualizer.jpg',
    behanceUrl: 'https://www.behance.net/',
  },
]
