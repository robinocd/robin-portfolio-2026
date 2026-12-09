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
  brandLogo?: BrandLogoId
  /** Organic high-craft editorial artwork fallback for realistic color bleed through frosted glass */
  artworkPreset: EditorialArtworkPreset
  /** Drop matching Behance cover screenshots into /public/works/ (e.g. /works/orderflow.jpg) */
  previewImage: string
  /** Direct Behance case study link */
  behanceUrl?: string
  /** Upcoming placeholder slot: draggable but non-navigating */
  comingSoon?: boolean
}

export const BEHANCE_PROFILE_URL = 'https://www.behance.net/robinranau2b4d'

export const works: WorkItem[] = [
  {
    id: 'calm-ledger',
    index: '01',
    title: 'Calm Ledger',
    scope: 'Personal Finance Web App',
    discipline: 'Personal Finance Web App',
    shortLabel: 'Personal Finance Web App',
    year: '2026',
    variant: 'light',
    brandLogo: 'figma',
    artworkPreset: 'oxide-alabaster',
    previewImage: '/works/calm-ledger.jpg',
    behanceUrl: 'https://www.behance.net/gallery/253383869/Calm-Ledger-Personal-Finance-Web-App',
  },
  {
    id: 'tarunsoft',
    index: '02',
    title: 'TarunSoft',
    scope: 'Fintech Landing Page',
    discipline: 'Fintech Landing Page',
    shortLabel: 'Fintech Landing',
    year: '2026',
    variant: 'dark',
    brandLogo: 'tesla',
    artworkPreset: 'vermilion-mist',
    previewImage: '/works/tarunsoft.jpg',
    behanceUrl: 'https://www.behance.net/gallery/251226923/Tarunsoft-Minimalist-Fintech-Landing-Page-UIUX',
  },
  {
    id: 'ryanair-app-revamp',
    index: '03',
    title: 'Ryanair App Revamp',
    scope: 'Mobile App Revamp',
    discipline: 'Mobile App Revamp',
    shortLabel: 'Mobile App Revamp',
    year: '2026',
    variant: 'light',
    brandLogo: 'webflow',
    artworkPreset: 'graphite-coral',
    previewImage: '/works/ryanair-app-revamp.jpg',
    behanceUrl: 'https://www.behance.net/gallery/254063025/Ryanair-App-Revamp',
  },
  {
    id: 'coming-soon-1',
    index: '04',
    title: 'Coming soon',
    scope: 'Upcoming project slot.',
    discipline: 'Upcoming',
    shortLabel: 'Upcoming',
    year: '2026',
    variant: 'light',
    artworkPreset: 'oxide-alabaster',
    previewImage: '/works/coming-soon.jpg',
    comingSoon: true,
  },
  {
    id: 'coming-soon-2',
    index: '05',
    title: 'Coming soon',
    scope: 'Upcoming project slot.',
    discipline: 'Upcoming',
    shortLabel: 'Upcoming',
    year: '2026',
    variant: 'dark',
    artworkPreset: 'graphite-coral',
    previewImage: '/works/coming-soon.jpg',
    comingSoon: true,
  },
]
