// tflowpix works list. To add a new set: make previews with tools/make-previews.mjs,
// then add one entry to `works`. Leave url "" until the store page is live ("Coming soon").
window.TFLOW_WORKS = {
  platforms: [
    { id: 'ogq', name: 'OGQ Market', kind: 'STICKER', url: '' },
    { id: 'line', name: 'LINE Stickers', kind: 'STICKER', url: 'https://line.me/S/shop/sticker/author/6906245' },
    { id: 'adobe', name: 'Adobe Stock', kind: 'STOCK', url: 'https://stock.adobe.com/contributor/213811547/tflowpix' },
  ],
  works: [
    {
      id: 'line-daily-puppy',
      title: 'K-Puppy Daily Life',
      note: '8 stickers · a hanbok bow, iced coffee, tteokbokki, a big heart and cozy naps',
      platform: 'line',
      kind: 'STICKER',
      cover: 'img/line-daily-puppy/cover.png',
      previews: ['01', '02', '03', '04', '05', '06'].map((n) => `img/line-daily-puppy/${n}.png`),
      url: 'https://line.me/S/sticker/38804529',
    },
    {
      id: 'kfood-puppy',
      title: 'K-Food Fluffy Puppy',
      note: '24 stickers · bungeoppang, tteokbokki, ramen and more',
      platform: 'ogq',
      kind: 'STICKER',
      cover: 'img/kfood-puppy/cover.png',
      previews: ['01', '02', '03', '04', '05', '06'].map((n) => `img/kfood-puppy/${n}.png`),
      url: '',
    },
    {
      id: 'newyear-puppy',
      title: "Fluffy Puppy's New Year",
      note: '24 stickers · Seollal greetings, tteokguk, winter days',
      platform: 'ogq',
      kind: 'STICKER',
      cover: 'img/newyear-puppy/cover.png',
      previews: ['01', '02', '03', '04', '05', '06'].map((n) => `img/newyear-puppy/${n}.png`),
      url: '',
    },
  ],
  // YouTube channels. lang: shown as a small tag ("EN" / "KR").
  channels: [
    {
      id: 'tflowpix',
      name: 'tflowpix',
      handle: '@tflowpix',
      lang: 'EN',
      avatar: 'img/channels/tflowpix.jpg',
      what: 'Long lo-fi loops for studying, working and winding down. Made for a global audience.',
      url: 'https://www.youtube.com/@tflowpix',
    },
    {
      id: 'senior-ai',
      name: '시니어 AI 백과',
      nameEn: 'Senior AI Guide',
      handle: '@senior-ai-baekgwa',
      lang: 'KR',
      avatar: 'img/channels/senior-ai.jpg',
      what: 'Short, friendly videos that explain AI tools to older adults in Korea, one small step at a time.',
      url: 'https://www.youtube.com/@senior-ai-baekgwa',
    },
  ],
  // Latest videos (newest first). id = the YouTube video id; thumbnails load from YouTube.
  videos: [
    { id: 'dmLhepfS-1k', title: 'Snowy Brooklyn Loft', note: '35 min brick-loft lo-fi jazzhop', channel: 'tflowpix' },
    { id: '9cywECuE_8g', title: 'Starlit Winter Camping', note: '35 min campfire lo-fi jazz', channel: 'tflowpix' },
    { id: 'ha4PjjBI9P0', title: 'Paris Bookshop at Dusk', note: 'cozy bookshop lo-fi jazz', channel: 'tflowpix' },
    { id: 'YLL-LJLiMAk', title: 'Snowy Christmas Tree Window', note: '34 min Christmas jazz lo-fi', channel: 'tflowpix' },
    { id: 'oEH5w7FQkIs', title: 'Midnight Night Train Window', note: '34 min lo-fi loop', channel: 'tflowpix' },
    { id: 'zOfUQ1hjCfM', title: 'Rainy Hanok Study', note: '30 min lo-fi loop', channel: 'tflowpix' },
    { id: 'mdQMhZn2TvQ', title: 'Tokyo Midnight Cafe', note: '30 min lo-fi loop', channel: 'tflowpix' },
    { id: 'SgQIY4IJn0w', title: 'Cozy Winter Cabin', note: '30 min lo-fi loop', channel: 'tflowpix' },
  ],
};
