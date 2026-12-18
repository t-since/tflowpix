(function () {
  const data = window.TFLOW_WORKS;
  const $ = (s) => document.querySelector(s);
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v; else n.setAttribute(k, v);
    }
    for (const k of kids) if (k) n.append(k);
    return n;
  };
  const platformOf = (id) => data.platforms.find((p) => p.id === id);

  // Link if live, otherwise plain "Coming soon" text (never a dead link).
  function storeLink(url, label) {
    return url ? el('a', { href: url, target: '_blank', rel: 'noopener', text: label }) : null;
  }

  function renderVideos(root, d) {
    for (const v of d.videos || []) {
      const url = `https://youtu.be/${v.id}`;
      root.append(el('a', { class: 'video', href: url, target: '_blank', rel: 'noopener' },
        el('div', { class: 'thumb' },
          el('img', { src: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`, alt: `${v.title} — video thumbnail`, loading: 'lazy' }),
          el('span', { class: 'play', 'aria-hidden': 'true' })),
        el('h3', { text: v.title }),
        el('p', { text: v.note })));
    }
  }

  function renderChannels(root, d) {
    (d.channels || []).forEach((c, i) => {
      const avatar = el('div', { class: 'avatar' });
      if (c.avatar) avatar.append(el('img', { src: c.avatar, alt: '' }));
      else avatar.append(el('span', { text: c.name.slice(0, 1).toUpperCase() }));
      const title = el('h3', { text: c.name });
      const sub = c.nameEn ? el('span', { class: 'sub-name', text: `${c.nameEn} · ${c.handle}` })
        : el('span', { class: 'sub-name', text: c.handle });
      root.append(el('a', { class: i === 0 ? 'channel main' : 'channel', href: c.url, target: '_blank', rel: 'noopener', lang: c.lang === 'KR' ? 'ko' : 'en' },
        el('span', { class: 'tag', text: c.lang === 'KR' ? 'IN KOREAN' : 'IN ENGLISH' }),
        avatar,
        el('div', {}, title, sub, el('p', { lang: 'en', text: c.what }), el('span', { class: 'go', lang: 'en', text: 'Watch on YouTube →' }))));
    });
  }

  function renderWork(root, d) {
    const kinds = [
      { kind: 'STICKER', title: 'Emoji stickers', lead: 'Sticker sets for chats and posts.' },
      // STOCK stays listed so the Adobe Stock "coming soon" note shows until work is added.
      { kind: 'STOCK', title: 'Stock images', lead: 'Calm interiors, soft textures and AI-assisted visuals, licensed for your own projects.' },
    ];
    for (const k of kinds) {
      const g = el('div', { class: 'group' }, el('h3', { text: k.title }), el('p', { class: 'lead', text: k.lead }));
      const works = d.works.filter((w) => w.kind === k.kind);
      if (!works.length) {
        const plats = d.platforms.filter((p) => p.kind === k.kind);
        const live = plats.filter((p) => p.url);
        if (live.length) {
          // Work is on sale but not previewed here yet: send people to the store.
          const box = el('div', { class: 'empty live' }, el('strong', { text: 'Now on sale. ' }),
            document.createTextNode('Browse the full portfolio on '));
          live.forEach((p, i) => {
            if (i) box.append(document.createTextNode(' and '));
            box.append(storeLink(p.url, p.name));
          });
          box.append(document.createTextNode('.'));
          g.append(box);
        } else {
          const box = el('div', { class: 'empty' }, el('strong', { text: 'Coming soon. ' }),
            document.createTextNode(`The first set is in review on ${plats.map((p) => p.name).join(' and ')}.`));
          g.append(box);
        }
      }
      for (const w of works) {
        const p = platformOf(w.platform);
        const status = el('div', { class: 'status' });
        const link = storeLink(w.url, `Get it on ${p.name}`);
        if (link) status.append(link); else status.textContent = `Coming soon to ${p.name}`;
        const thumbs = el('div', { class: 'thumbs' });
        w.previews.forEach((src, i) => {
          const b = el('button', { type: 'button', 'aria-label': `${w.title}, sticker ${i + 1}` },
            el('img', { src, alt: `${w.title}, sticker ${i + 1}`, loading: 'lazy' }));
          b.addEventListener('click', () => openViewer(w, i));
          thumbs.append(b);
        });
        g.append(el('article', { class: 'set' },
          el('div', { class: 'set-info' }, el('h4', { text: w.title }), el('p', { text: w.note }), status),
          thumbs));
      }
      root.append(g);
    }
  }

  function renderShop(root, d) {
    for (const p of d.platforms) {
      const count = d.works.filter((w) => w.platform === p.id).length;
      const what = count ? `${count} sticker set${count > 1 ? 's' : ''}` :
        p.kind === 'STOCK' ? 'Stock images' : 'Sticker sets';
      const right = storeLink(p.url, `Visit ${p.name}`) || el('span', { class: 'soon', text: 'Coming soon' });
      if (right.tagName === 'A') right.className = 'btn';
      root.append(el('li', {},
        el('div', {}, el('div', { class: 'name', text: p.name }), el('div', { class: 'what', text: what })),
        right));
    }
  }

  // viewer
  const dlg = $('#viewer');
  let cur = null, idx = 0;
  function show() {
    const img = $('#viewer-img');
    img.src = cur.previews[idx];
    img.alt = `${cur.title}, sticker ${idx + 1}`;
    $('#viewer-cap').textContent = `${cur.title} · ${idx + 1} / ${cur.previews.length}`;
  }
  function openViewer(w, i) { cur = w; idx = i; show(); dlg.showModal(); }
  const step = (n) => { idx = (idx + n + cur.previews.length) % cur.previews.length; show(); };
  $('#prev').addEventListener('click', () => step(-1));
  $('#next').addEventListener('click', () => step(1));
  dlg.querySelector('.close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });

  renderVideos($('#video-list'), data);
  renderWork($('#work-list'), data);
  renderShop($('#shop-list'), data);
  renderChannels($('#channel-list'), data);
  $('#year').textContent = new Date().getFullYear();
})();
