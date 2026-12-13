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
  }
]
