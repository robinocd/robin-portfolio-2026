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
    "id": "pg-21",
    "index": "01",
    "title": "21",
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
    "id": "pg-22",
    "index": "02",
    "title": "22",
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
    "id": "pg-23",
    "index": "03",
    "title": "23",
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
    "id": "pg-24",
    "index": "04",
    "title": "24",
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
    "id": "pg-25",
    "index": "05",
    "title": "25",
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
    "id": "pg-26",
    "index": "06",
    "title": "26",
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
    "id": "pg-27",
    "index": "07",
    "title": "27",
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
    "id": "pg-28",
    "index": "08",
    "title": "28",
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
    "id": "pg-29",
    "index": "09",
    "title": "29",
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
    "id": "pg-30",
    "index": "10",
    "title": "30",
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
    "id": "pg-31",
    "index": "11",
    "title": "31",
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
    "id": "pg-32",
    "index": "12",
    "title": "32",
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
    "id": "pg-33",
    "index": "13",
    "title": "33",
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
    "id": "pg-34",
    "index": "14",
    "title": "34",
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
    "id": "pg-01",
    "index": "15",
    "title": "1",
    "src": "/playground-gallery/01-1.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "ui",
      "interaction"
    ],
    "credit": "@marciforrest"
  },
  {
    "id": "pg-02",
    "index": "16",
    "title": "2",
    "src": "/playground-gallery/02-2.webp",
    "mediaType": "image",
    "category": "stills",
    "tags": [
      "saved",
      "3d",
      "web",
      "product"
    ],
    "credit": "@studiobakers"
  },
  {
    "id": "pg-03",
    "index": "17",
    "title": "3",
    "src": "/playground-gallery/03-3.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "ui",
      "product"
    ],
    "credit": "@neilcdiv"
  },
  {
    "id": "pg-04",
    "index": "18",
    "title": "4",
    "src": "/playground-gallery/04-4.jpg",
    "mediaType": "image",
    "category": "stills",
    "tags": [
      "saved",
      "ui",
      "web",
      "interaction"
    ],
    "credit": "@ux.amanda"
  },
  {
    "id": "pg-05",
    "index": "19",
    "title": "5",
    "src": "/playground-gallery/05-5.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "interaction",
      "ui"
    ],
    "credit": "@madisgue"
  },
  {
    "id": "pg-06",
    "index": "20",
    "title": "6",
    "src": "/playground-gallery/06-6.webp",
    "mediaType": "image",
    "category": "stills",
    "tags": [
      "saved",
      "3d",
      "product"
    ],
    "credit": "@suriadesign"
  },
  {
    "id": "pg-07",
    "index": "21",
    "title": "7",
    "src": "/playground-gallery/07-7.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "ui",
      "web"
    ],
    "credit": "@_haylca"
  },
  {
    "id": "pg-08",
    "index": "22",
    "title": "8",
    "src": "/playground-gallery/08-8.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "3d",
      "ai"
    ],
    "credit": "@elias_"
  },
  {
    "id": "pg-09",
    "index": "23",
    "title": "9",
    "src": "/playground-gallery/09-9.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "interaction",
      "product"
    ],
    "credit": "@cheungta"
  },
  {
    "id": "pg-10",
    "index": "24",
    "title": "10",
    "src": "/playground-gallery/10-10.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "ui",
      "ai"
    ],
    "credit": "@studiobakers"
  },
  {
    "id": "pg-11",
    "index": "25",
    "title": "11",
    "src": "/playground-gallery/11-11.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "3d",
      "interaction"
    ],
    "credit": "@marciforrest"
  },
  {
    "id": "pg-12",
    "index": "26",
    "title": "12",
    "src": "/playground-gallery/12-12.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "web",
      "ui"
    ],
    "credit": "@neilcdiv"
  },
  {
    "id": "pg-13",
    "index": "27",
    "title": "13",
    "src": "/playground-gallery/13-13.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "product",
      "interaction"
    ],
    "credit": "@ux.amanda"
  },
  {
    "id": "pg-14",
    "index": "28",
    "title": "14",
    "src": "/playground-gallery/14-14.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "web",
      "ai"
    ],
    "credit": "@madisgue"
  },
  {
    "id": "pg-15",
    "index": "29",
    "title": "15",
    "src": "/playground-gallery/15-15.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "ui",
      "interaction"
    ],
    "credit": "@_haylca"
  },
  {
    "id": "pg-16",
    "index": "30",
    "title": "16",
    "src": "/playground-gallery/16-16.webp",
    "mediaType": "image",
    "category": "stills",
    "tags": [
      "saved",
      "product",
      "ui"
    ],
    "credit": "@suriadesign"
  },
  {
    "id": "pg-17",
    "index": "31",
    "title": "17",
    "src": "/playground-gallery/17-17.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "3d",
      "ai"
    ],
    "credit": "@elias_"
  },
  {
    "id": "pg-18",
    "index": "32",
    "title": "18",
    "src": "/playground-gallery/18-18.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "web",
      "product"
    ],
    "credit": "@cheungta"
  },
  {
    "id": "pg-19",
    "index": "33",
    "title": "19",
    "src": "/playground-gallery/19-19.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "interaction",
      "ui"
    ],
    "credit": "@studiobakers"
  },
  {
    "id": "pg-20",
    "index": "34",
    "title": "20",
    "src": "/playground-gallery/20-20.mp4",
    "mediaType": "video",
    "category": "motion",
    "tags": [
      "saved",
      "motion",
      "3d",
      "product"
    ],
    "credit": "@marciforrest"
  }
]
