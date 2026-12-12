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
  eyebrow: string
  tags: string[]
  headline: string
  description: string
  metricValue: string
  metricCaption: string
  ctaLabel: string
  scope: string
  discipline: string
  shortLabel: string
  year: string
  variant: FolderGlassVariant
  artworkPreset: EditorialArtworkPreset
  previewImage: string
  behanceUrl?: string
  comingSoon?: boolean
  ja?: {
    tags?: string[]
    headline?: string
    description?: string
    metricCaption?: string
    ctaLabel?: string
  }
}

export const BEHANCE_PROFILE_URL = 'https://www.behance.net/robinranau2b4d'

export const PUBLISHED_WORKS_COUNT = 4

export const works: WorkItem[] = [
  {
    id: 'calm-ledger',
    index: '01',
    title: 'Calm Ledger',
    eyebrow: 'CALM LEDGER',
    tags: ['WEB APP', 'FINTECH', 'UI SYSTEM'],
    headline: 'Personal finance workspace built for calm clarity',
    description:
      'Designed an uncluttered ledger and cash-flow dashboard that turns daily expense tracking into a quiet, scannable routine without visual noise.',
    metricValue: '24+',
    metricCaption: 'Core screens crafted on a unified token grid',
    ctaLabel: 'View Case Study',
    scope: 'Personal Finance Web App',
    discipline: 'Personal Finance Web App',
    shortLabel: 'Personal Finance · Web',
    year: '2026',
    variant: 'light',
    artworkPreset: 'oxide-alabaster',
    previewImage: '/works/calm-ledger.png',
    behanceUrl:
      'https://www.behance.net/gallery/253383869/Calm-Ledger-Personal-Finance-Web-App',
    ja: {
      headline: '穏やかな視認性を重視した家計管理Webアプリ',
      description:
        '日々の収支やキャッシュフローを視覚的なノイズなく把握できるよう、余白と階層を整えたダッシュボード体験を設計。',
      metricCaption: '統一トークン設計による主要画面群',
      ctaLabel: 'ケーススタディを見る',
    },
  },
  {
    id: 'tarunsoft',
    index: '02',
    title: 'TarunSoft',
    eyebrow: 'TARUNSOFT',
    tags: ['FINTECH', 'LANDING PAGE', 'B2B'],
    headline: 'Minimalist marketing site for a modern fintech suite',
    description:
      'Crafted a structured, conversion-focused landing system that frames complex financial software with crisp hierarchy, clear product previews, and editorial pacing.',
    metricValue: '14d',
    metricCaption: 'From architecture to final responsive handoff',
    ctaLabel: 'View Case Study',
    scope: 'Fintech Landing Page',
    discipline: 'Fintech Landing Page',
    shortLabel: 'Fintech Landing',
    year: '2026',
    variant: 'dark',
    artworkPreset: 'vermilion-mist',
    previewImage: '/works/tarunsoft.png',
    behanceUrl:
      'https://www.behance.net/gallery/251226923/Tarunsoft-Minimalist-Fintech-Landing-Page-UIUX',
    ja: {
      headline: 'フィンテック製品のためのミニマルLP設計',
      description:
        '複雑な金融ソフトウェアの価値を直感的に伝えるため、明確な情報階層と製品プレビューを軸にランディングページを構築。',
      metricCaption: '構成設計からレスポンシブ納品まで',
      ctaLabel: 'ケーススタディを見る',
    },
  },
  {
    id: 'ryanair-app-revamp',
    index: '03',
    title: 'Ryanair App Revamp',
    eyebrow: 'RYANAIR',
    tags: ['MOBILE APP', 'TRAVEL', 'REDESIGN'],
    headline: 'Streamlining flight booking and boarding flows on mobile',
    description:
      'Reimagined high-friction airline booking, fare selection, and boarding pass surfaces into a faster, more transparent mobile experience.',
    metricValue: '04',
    metricCaption: 'High-friction booking journeys simplified end-to-end',
    ctaLabel: 'View Case Study',
    scope: 'Mobile App Revamp',
    discipline: 'Mobile App Revamp',
    shortLabel: 'Airline Redesign · Mobile',
    year: '2026',
    variant: 'light',
    artworkPreset: 'graphite-coral',
    previewImage: '/works/ryanair-app-revamp.png',
    behanceUrl:
      'https://www.behance.net/gallery/254063025/Ryanair-App-Revamp',
    ja: {
      headline: '航空予約と搭乗体験を簡潔にするモバイル刷新',
      description:
        '煩雑になりがちな運賃選択や搭乗券表示のフローを見直し、迷わず操作できるモバイル体験へ再設計。',
      metricCaption: '主要予約フローの摩擦を解消',
      ctaLabel: 'ケーススタディを見る',
    },
  },
  {
    id: 'dispensary',
    index: '04',
    title: 'Dispensary',
    eyebrow: 'DISPENSARY 01',
    tags: ['SPATIAL 3D', 'WEB APP', 'INTERACTIVE'],
    headline: 'Interactive 3D apothecary counter experience on the web',
    description:
      'Built a tactile spatial web prototype where visitors step up to a counter, pass note slips, inspect shelves, and pack items directly into a paper bag cart.',
    metricValue: '3D',
    metricCaption: 'Live spatial counter built & deployed to Vercel',
    ctaLabel: 'Open Live App',
    scope: 'Interactive 3D Spatial Web App',
    discipline: 'Interactive 3D Web App',
    shortLabel: 'Spatial 3D · Web App',
    year: '2026',
    variant: 'dark',
    artworkPreset: 'crimson-slate',
    previewImage: '/works/dispensary.png',
    behanceUrl: 'https://dispensary01.vercel.app',
    ja: {
      headline: 'カウンター越しに体験する3D空間Webプロトタイプ',
      description:
        '棚の探索からメモの受け渡し、紙袋へのパッキングまでを直感的に操作できるインタラクティブな3D薬局Web体験を実装。',
      metricCaption: 'Vercel上に公開済みのライブ3D体験',
      ctaLabel: 'ライブを見る',
    },
  },
  {
    id: 'coming-soon-2',
    index: '05',
    title: 'Coming soon',
    eyebrow: 'IN PROGRESS',
    tags: ['PRODUCT UI', 'SYSTEM', '2026'],
    headline: 'Next product case study currently in production',
    description:
      'Documenting architecture decisions, interactive prototypes, and visual system breakdowns for an upcoming desktop-first web application.',
    metricValue: 'WIP',
    metricCaption: 'Case study & visuals being finalized',
    ctaLabel: 'Coming Soon',
    scope: 'In progress',
    discipline: 'In progress',
    shortLabel: 'In progress',
    year: '2026',
    variant: 'dark',
    artworkPreset: 'graphite-coral',
    previewImage: '/works/coming-soon.jpg',
    comingSoon: true,
    ja: {
      headline: '次期プロダクトのケーススタディを制作中',
      description:
        'デスクトップ中心のWebアプリケーションにおける設計プロセスとコンポーネント体系をまとめています。',
      metricCaption: 'ケーススタディとビジュアルを仕上げ中',
      ctaLabel: '公開準備中',
    },
  },
]
