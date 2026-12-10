export type FolderGlassVariant = 'light' | 'dark'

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
  variant: FolderGlassVariant
  artworkPreset: EditorialArtworkPreset
  previewImage: string
  behanceUrl?: string
  comingSoon?: boolean
}

export const BEHANCE_PROFILE_URL = 'https://www.behance.net/robinranau2b4d'

export const PUBLISHED_WORKS_COUNT = 3

export const works: WorkItem[] = [
  {
    id: 'calm-ledger',
    index: '01',
    title: 'Calm Ledger',
    scope: 'Personal Finance Web App',
    discipline: 'Personal Finance Web App',
    shortLabel: 'Personal Finance · Web',
    year: '2026',
    variant: 'light',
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
    shortLabel: 'Airline Redesign · Mobile',
    year: '2026',
    variant: 'light',
    artworkPreset: 'graphite-coral',
    previewImage: '/works/ryanair-app-revamp.jpg',
    behanceUrl: 'https://www.behance.net/gallery/254063025/Ryanair-App-Revamp',
  },
  {
    id: 'coming-soon-1',
    index: '',
    title: 'Coming soon',
    scope: 'In progress',
    discipline: 'In progress',
    shortLabel: 'In progress',
    year: '',
    variant: 'light',
    artworkPreset: 'oxide-alabaster',
    previewImage: '/works/coming-soon.jpg',
    comingSoon: true,
  },
  {
    id: 'coming-soon-2',
    index: '',
    title: 'Coming soon',
    scope: 'In progress',
    discipline: 'In progress',
    shortLabel: 'In progress',
    year: '',
    variant: 'dark',
    artworkPreset: 'graphite-coral',
    previewImage: '/works/coming-soon.jpg',
    comingSoon: true,
  },
]
