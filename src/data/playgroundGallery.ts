export type PlaygroundGalleryCategory =
  | 'all'
  | 'saved'
  | 'motion'
  | 'ui'
  | 'interaction'
  | 'web'
  | 'product'
  | '3d'
  | 'ai'

export interface PlaygroundGalleryItem {
  id: string
  index: string
  title: string
  src: string
  mediaType: 'image' | 'video'
  category: 'motion' | 'stills'
  tags: Exclude<PlaygroundGalleryCategory, 'all'>[]
  credit: string
}

export const playgroundGalleryItems: PlaygroundGalleryItem[] = [
  {
    "id": "pg-01",
    "index": "01",
    "title": "1",
    "src": "/playground-gallery/21-postiaux-charles.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "ui",
      "interaction"
    ],
    "credit": "@PostiauxCharles"
  },
  {
    "id": "pg-02",
    "index": "02",
    "title": "2",
    "src": "/playground-gallery/22-maksimux.jpg",
    "mediaType": "image",
    "category": "stills",
    "tags": [
      "saved",
      "ui",
      "3d"
    ],
    "credit": "@maksimux"
  },
  {
    "id": "pg-03",
    "index": "03",
    "title": "3",
    "src": "/playground-gallery/23-threejs.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "3d",
      "interaction"
    ],
    "credit": "@threejs"
  },
  {
    "id": "pg-04",
    "index": "04",
    "title": "4",
    "src": "/playground-gallery/24-slavikbushko.jpg",
    "mediaType": "image",
    "category": "stills",
    "tags": [
      "saved",
      "ui",
      "interaction",
      "product"
    ],
    "credit": "@slavikbushko"
  },
  {
    "id": "pg-05",
    "index": "05",
    "title": "5",
    "src": "/playground-gallery/25-mrblackstudio.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "product",
      "interaction"
    ],
    "credit": "@mrblackstudio"
  },
  {
    "id": "pg-06",
    "index": "06",
    "title": "6",
    "src": "/playground-gallery/26-marina-ulux.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "ui",
      "interaction"
    ],
    "credit": "@marina_ulux"
  },
  {
    "id": "pg-07",
    "index": "07",
    "title": "7",
    "src": "/playground-gallery/27-newpo.jpg",
    "mediaType": "image",
    "category": "stills",
    "tags": [
      "saved",
      "ui",
      "interaction"
    ],
    "credit": "@newpo"
  },
  {
    "id": "pg-08",
    "index": "08",
    "title": "8",
    "src": "/playground-gallery/28-heydarylll.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "interaction"
    ],
    "credit": "@heydarylll"
  },
  {
    "id": "pg-09",
    "index": "09",
    "title": "9",
    "src": "/playground-gallery/29-rondesignlab.jpg",
    "mediaType": "image",
    "category": "stills",
    "tags": [
      "saved",
      "ui",
      "product"
    ],
    "credit": "@rondesignlab"
  },
  {
    "id": "pg-10",
    "index": "10",
    "title": "10",
    "src": "/playground-gallery/30-artntek.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "ui",
      "interaction"
    ],
    "credit": "@artntek"
  },
  {
    "id": "pg-11",
    "index": "11",
    "title": "11",
    "src": "/playground-gallery/31-uix-vikram.jpg",
    "mediaType": "image",
    "category": "stills",
    "tags": [
      "saved",
      "ui",
      "interaction"
    ],
    "credit": "@uix.vikram"
  },
  {
    "id": "pg-12",
    "index": "12",
    "title": "12",
    "src": "/playground-gallery/32-oppo-chenxi.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "ui",
      "interaction"
    ],
    "credit": "@oppo_chenxi"
  },
  {
    "id": "pg-13",
    "index": "13",
    "title": "13",
    "src": "/playground-gallery/33-ttchocolates.jpg",
    "mediaType": "image",
    "category": "stills",
    "tags": [
      "saved",
      "ui",
      "interaction"
    ],
    "credit": "@ttchocolates"
  },
  {
    "id": "pg-14",
    "index": "14",
    "title": "14",
    "src": "/playground-gallery/34-tanakatomiko.jpg",
    "mediaType": "image",
    "category": "stills",
    "tags": [
      "saved",
      "product",
      "ui"
    ],
    "credit": "@tanakatomiko"
  },
  {
    "id": "pg-15",
    "index": "15",
    "title": "15",
    "src": "/playground-gallery/15-sandro-zito.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "ui",
      "interaction"
    ],
    "credit": "@sandrozito"
  },
  {
    "id": "pg-16",
    "index": "16",
    "title": "16",
    "src": "/playground-gallery/16-vortex-thanhbean.jpg",
    "mediaType": "image",
    "category": "stills",
    "tags": [
      "saved",
      "product",
      "ui"
    ],
    "credit": "@thanhbean"
  },
  {
    "id": "pg-17",
    "index": "17",
    "title": "17",
    "src": "/playground-gallery/17-illia-holubka.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "ui",
      "interaction"
    ],
    "credit": "@illiaholubka"
  },
  {
    "id": "pg-18",
    "index": "18",
    "title": "18",
    "src": "/playground-gallery/18-yeongseo-yu.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "ui",
      "3d"
    ],
    "credit": "@yeongseo"
  },
  {
    "id": "pg-19",
    "index": "19",
    "title": "19",
    "src": "/playground-gallery/19-julio-caggiano.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "interaction",
      "ui"
    ],
    "credit": "@juliocaggiano"
  },
  {
    "id": "pg-20",
    "index": "20",
    "title": "20",
    "src": "/playground-gallery/20-studio-baseline.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "ui",
      "interaction"
    ],
    "credit": "@studiobaseline"
  },
  {
    "id": "pg-21",
    "index": "21",
    "title": "21",
    "src": "/playground-gallery/21-relate-studio.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "product",
      "3d"
    ],
    "credit": "@relatestudio"
  },
  {
    "id": "pg-22",
    "index": "22",
    "title": "22",
    "src": "/playground-gallery/22-pixlpin.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "interaction",
      "ui"
    ],
    "credit": "@withanimation"
  },
  {
    "id": "pg-23",
    "index": "23",
    "title": "23",
    "src": "/playground-gallery/23-earnedits.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "product"
    ],
    "credit": "@earnedits"
  }
]
