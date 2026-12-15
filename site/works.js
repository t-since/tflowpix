// tflowpix works list. To add a new set: make previews with tools/make-previews.mjs,
// then add one entry to `works`. Leave url "" until the store page is live ("Coming soon").
window.TFLOW_WORKS = {
  platforms: [
    { id: 'ogq', name: 'OGQ Market', kind: 'STICKER', url: '' },
    { id: 'line', name: 'LINE Stickers', kind: 'STICKER', url: '' },
    { id: 'adobe', name: 'Adobe Stock', kind: 'STOCK', url: '' },
  ],
  works: [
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
};
