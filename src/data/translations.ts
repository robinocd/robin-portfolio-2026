export type Language = 'en' | 'ja'

export interface WorkTranslation {
  title: string
  scope: string
  shortLabel: string
}

export interface TranslationSchema {
  nav: {
    work: string
    about: string
    playground: string
    contact: string
    dots: string
    sfx: string
    downloadCv: string
  }
  console: {
    craftDescriptor: string
    role: string
    summary: string
    location: string
  }
  hero: {
    line1: string
    line2Italic: string
    line2Rest: string
    line3: string
    anchorWord: string
    summary: string
    primaryCta: string
    secondaryCta: string
  }
  work: {
    headingMain: string
    headingItalic: string
    subtitle: string
    behanceLabel: string
    comingSoonTitle: string
    comingSoonSub: string
    items: Record<string, WorkTranslation>
  }
  about: {
    headingMain: string
    headingItalic: string
    resetPass: string
    flipPass: string
    hookStart: string
    hookItalic: string
    hookEnd: string
    chapters: {
      index: string
      headline: string
      body: string
    }[]
    pass: {
      title: string
      role: string
      flip: string
      frontBtn: string
      backTitle: string
      notes: { label: string; value: string }[]
    }
    meta: {
      focusLabel: string
      focusValue: string
      toolsLabel: string
      toolsValue: string
      availabilityLabel: string
      availabilityValue: string
    }
  }
  playground: {
    headingMain: string
    headingItalic: string
    subtitle: string
    resetLabel: string
    clickerCount: string
    clickerHint: string
    tagRole: string
    tagOrigin: string
    tagNote: string
    stampText: string
    stampHint: string
    cardFrontSub: string
    cardBackTitle: string
    cardBackBody: string
    dialLabel: string
    switchLabel: string
    switchOn: string
    switchOff: string
    discLabel: string
    pouchLabel: string
    pouchOpen: string
    pouchClosed: string
  }
  contact: {
    label: string
    headline: string
    availability: string
    copyEmail: string
    copied: string
    sendEmail: string
    downloadCv: string
    footer: string
  }
}

export const translations: Record<Language, TranslationSchema> = {
  en: {
    nav: {
      work: 'Work',
      about: 'About',
      playground: 'Playground',
      contact: 'Contact',
      dots: 'Dots',
      sfx: 'SFX',
      downloadCv: 'Download CV',
    },
    console: {
      craftDescriptor: 'UI & Visual Systems',
      role: 'Product Designer',
      summary: 'Web applications, design systems, and tactile product interfaces.',
      location: 'Based in Bangladesh.',
    },
    hero: {
      line1: 'Turning complex flows',
      line2Italic: 'into clear',
      line2Rest: ', thoughtful',
      line3: 'digital',
      anchorWord: 'interfaces',
      summary:
        'I design thoughtful web interfaces, responsive applications, and scalable design systems with a focus on clarity, usability, and detail.',
      primaryCta: 'Explore selected work',
      secondaryCta: 'Get in touch',
    },
    work: {
      headingMain: 'Selected',
      headingItalic: 'work',
      subtitle:
        'Selected product and interface case studies. Open a folder on Behance, or drag to arrange.',
      behanceLabel: 'Behance',
      comingSoonTitle: 'Coming soon',
      comingSoonSub: 'In progress',
      items: {
        'calm-ledger': {
          title: 'Calm Ledger',
          scope: 'Personal Finance Web App',
          shortLabel: 'Personal Finance · Web',
        },
        tarunsoft: {
          title: 'TarunSoft',
          scope: 'Fintech Landing Page',
          shortLabel: 'Fintech Landing',
        },
        'dispensary': { title: 'Dispensary', scope: 'Interactive 3D Spatial Web App', shortLabel: 'Spatial 3D · Web App' },
        'ryanair-app-revamp': {
          title: 'Ryanair App Revamp',
          scope: 'Mobile App Revamp',
          shortLabel: 'Airline Redesign · Mobile',
        },
      },
    },
    about: {
      headingMain: 'About',
      headingItalic: 'me',
      resetPass: 'Reset pass',
      flipPass: 'Flip pass',
      hookStart: 'I learned UI design by building, breaking, and refining interfaces until they ',
      hookItalic: 'felt right',
      hookEnd: ' to use.',
      chapters: [
        {
          index: '01',
          headline: 'How I started',
          body: 'Self-taught through hands-on practice—studying real web products, rebuilding layouts in Figma, and paying close attention to grids, spacing, and typography.',
        },
        {
          index: '02',
          headline: 'Experience & capabilities',
          body: 'At TarunSoft Pvt. Limited (UI Designer, Oct 2025 – Sep 2026), I designed web application interfaces, dashboards, and landing pages, built reusable Figma components and design systems, and supported clean developer handoff. Core capabilities span product and interface design, visual hierarchy, responsive UI, and interactive prototyping.',
        },
        {
          index: '03',
          headline: 'Outside Figma',
          body: 'Away from client work, I spend time on monochrome photography, learning Japanese, drinking black coffee, and experimenting with tactile web interfaces.',
        },
      ],
      pass: {
        title: 'Studio Pass',
        role: 'Product Designer · Web & Systems',
        flip: 'Flip',
        frontBtn: 'Front',
        backTitle: 'Field Notes · Robin',
        notes: [
          { label: 'Location', value: 'Bangladesh · UTC+6' },
          { label: 'Experience', value: 'TarunSoft · UI Designer (Oct 2025 – Sep 2026)' },
          { label: 'Core Craft', value: 'Web Apps, Dashboards & Figma Systems' },
          { label: 'Off-Duty', value: 'Monochrome Photo, Japanese & Black Coffee' },
        ],
      },
      meta: {
        focusLabel: 'Focus',
        focusValue: 'Web Apps & Landing Pages',
        toolsLabel: 'Tools',
        toolsValue: 'Figma',
        availabilityLabel: 'Availability',
        availabilityValue: 'Open to Product & UI Roles',
      },
    },
    playground: {
      headingMain: 'Playground',
      headingItalic: '',
      subtitle: 'Tactile micro-interactions, mechanical controls, and interface studies.',
      resetLabel: 'Reset',
      clickerCount: 'Tally',
      clickerHint: 'Press plunger',
      tagRole: 'UI & Systems',
      tagOrigin: 'Bangladesh',
      tagNote: 'Tethered pass · Drag or click',
      stampText: 'APPROVED',
      stampHint: 'Click to stamp',
      cardFrontSub: 'SF Pro · Specimen 04',
      cardBackTitle: 'Motion & Hierarchy',
      cardBackBody: 'Calm spacing, crisp contrast, and tactile feedback without visual noise.',
      dialLabel: 'Detent Dial',
      switchLabel: 'Toggle',
      switchOn: 'Active',
      switchOff: 'Standby',
      discLabel: 'Index 01',
      pouchLabel: 'Robin Leather Pouch',
      pouchOpen: 'Tuck items in',
      pouchClosed: 'Open pouch',
    },
    contact: {
      label: 'Contact',
      headline: 'Have a product role or project in mind?',
      availability:
        'Open to Product Design and UI opportunities in Bangladesh, including remote, hybrid, and on-site roles, and select web design collaborations.',
      copyEmail: 'Copy email',
      copied: 'Copied',
      sendEmail: 'Send email ↗',
      downloadCv: 'Download CV',
      footer: '© 2026 Robin · Bangladesh · UTC+6',
    },
  },
  ja: {
        nav: {
      work: '実績',
      about: '概要',
      playground: '実験室',
      contact: '連絡先',
      dots: 'Dots',
      sfx: 'SFX',
      downloadCv: '履歴書 (CV)',
    },
    console: {
      craftDescriptor: 'UI・ビジュアルシステム',
      role: 'プロダクトデザイナー',
      summary: 'Webアプリ、デザインシステム、触覚的なプロダクトUIを設計。',
      location: 'バングラデシュ拠点',
    },
    hero: {
      line1: '複雑なフローを、',
      line2Italic: '明快で',
      line2Rest: '心地よい',
      line3: 'デジタル',
      anchorWord: 'インターフェースへ',
      summary:
        '明快さ・使いやすさ・細部の精度を大切にしながら、Webインターフェースやレスポンシブアプリ、拡張性のあるデザインシステムを設計しています。',
      primaryCta: '制作実績を見る',
      secondaryCta: 'お問い合わせ',
    },
    work: {
      headingMain: '制作',
      headingItalic: '実績',
      subtitle:
        '公開中のプロダクト・UIケーススタディ。クリックでBehanceを開き、ドラッグで自由に配置できます。',
      behanceLabel: 'Behance',
      comingSoonTitle: 'Coming soon',
      comingSoonSub: '制作中',
      items: {
        'calm-ledger': {
          title: 'Calm Ledger',
          scope: '個人向け家計・資産管理Webアプリ',
          shortLabel: '家計管理 · Web',
        },
        tarunsoft: {
          title: 'TarunSoft',
          scope: 'フィンテック・ランディングページ',
          shortLabel: 'フィンテックLP',
        },
        dispensary: {
          title: 'Dispensary',
          scope: 'インタラクティブ3D Webアプリ',
          shortLabel: '空間3D · Webアプリ',
        },
        'ryanair-app-revamp': {
          title: 'Ryanair App Revamp',
          scope: '航空モバイルアプリ刷新',
          shortLabel: '航空アプリ刷新 · Mobile',
        },
      },
    },
    about: {
      headingMain: '私に',
      headingItalic: 'ついて',
      resetPass: 'パスを戻す',
      flipPass: 'パスを裏返す',
      hookStart: '実際のプロダクトを作り、壊し、細部まで磨き上げることで、',
      hookItalic: '自然に馴染む',
      hookEnd: 'UIデザインを身につけました。',
      chapters: [
        {
          index: '01',
          headline: 'デザインの始まり',
          body: '実在のWebプロダクトを分析し、Figmaでレイアウトを再構築しながら、グリッド・余白・タイポグラフィを独学で徹底的に実践してきました。',
        },
        {
          index: '02',
          headline: '実務経験と専門領域',
          body: 'TarunSoft Pvt. Limited（UI Designer、2025年10月〜2026年9月）にて、Webアプリ画面・ダッシュボード・ランディングページの設計やFigmaデザインシステム構築、開発ハンドオフを担当。UI設計、視覚階層、レスポンシブ設計、プロトタイピングに対応します。',
        },
        {
          index: '03',
          headline: 'Figmaの外で',
          body: 'クライアントワークの合間には、モノクロ写真、日本語の学習、ブラックコーヒー、そして触覚的なWebインタラクションの実験を楽しんでいます。',
        },
      ],
      pass: {
        title: 'スタジオパス',
        role: 'プロダクトデザイナー · Web & システム',
        flip: '裏返す',
        frontBtn: '表面へ',
        backTitle: 'フィールドノート · Robin',
        notes: [
          { label: '拠点', value: 'バングラデシュ · UTC+6' },
          { label: '実務経験', value: 'TarunSoft · UI Designer（2025年10月〜2026年9月）' },
          { label: '得意領域', value: 'Webアプリ、ダッシュボード、Figma設計' },
          { label: 'オフの時間', value: 'モノクロ写真、日本語学習、ブラックコーヒー' },
        ],
      },
      meta: {
        focusLabel: '専門領域',
        focusValue: 'Webアプリ & ランディングページ',
        toolsLabel: 'ツール',
        toolsValue: 'Figma',
        availabilityLabel: '稼働状況',
        availabilityValue: 'Product / UIポジション募集中',
      },
    },
    playground: {
      headingMain: 'スタジオ',
      headingItalic: 'playground',
      subtitle: '触覚的なマイクロインタラクションやメカニカルUIの実験コレクション。',
      resetLabel: 'リセット',
      clickerCount: 'カウント',
      clickerHint: 'ボタンを押す',
      tagRole: 'UI & システム',
      tagOrigin: 'バングラデシュ',
      tagNote: 'ストラップパス · ドラッグ／クリック',
      stampText: '承認済',
      stampHint: 'クリックでスタンプ',
      cardFrontSub: 'SF Pro · 見本 04',
      cardBackTitle: 'モーションと階層',
      cardBackBody: 'ノイズを抑えた余白、明快なコントラスト、心地よい手触りを追求。',
      dialLabel: 'ロータリー',
      switchLabel: 'スイッチ',
      switchOn: '稼働中',
      switchOff: '待機中',
      discLabel: 'インデックス 01',
      pouchLabel: 'Robin レザーポーチ',
      pouchOpen: 'しまう',
      pouchClosed: 'ポーチを開く',
    },
    contact: {
      label: 'お問い合わせ',
      headline: 'プロダクトデザインの採用やご相談がありますか？',
      availability:
        'バングラデシュ国内でのリモート・ハイブリッド・オンサイトのProduct / UIデザイナー職、および厳選したWebデザイン案件のご相談を受け付けています。',
      copyEmail: 'メールをコピー',
      copied: 'コピー完了',
      sendEmail: 'メールを送る ↗',
      downloadCv: '履歴書をダウンロード',
      footer: '© 2026 Robin · Bangladesh · UTC+6',
    },
  },
}
