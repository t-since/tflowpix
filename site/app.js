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

  function renderSheet(root) {
    const spots = [
      { x: '6%', y: '8%', r: '-8deg' }, { x: '52%', y: '4%', r: '7deg' },
      { x: '28%', y: '32%', r: '-2deg' }, { x: '4%', y: '56%', r: '6deg' },
      { x: '54%', y: '54%', r: '-6deg' },
    ];
    const pics = data.works.flatMap((w) => w.previews.slice(0, 3)).slice(0, spots.length);
    pics.forEach((src, i) => {
      const s = spots[i];
      const img = el('img', { class: 'stk', src, alt: '' });
      img.style.left = s.x; img.style.top = s.y;
      img.style.setProperty('--r', s.r); img.style.setProperty('--d', `${i * 90}ms`);
      root.append(img);
    });
  }

  function renderWork(root, d) {
    const kinds = [
      { kind: 'STICKER', title: 'Emoji stickers', lead: 'Sticker sets for chats and posts.' },
      { kind: 'STOCK', title: 'Stock illustration', lead: 'Illustrations licensed for your own projects.' },
    ];
    for (const k of kinds) {
      const g = el('div', { class: 'group' }, el('h3', { text: k.title }), el('p', { class: 'lead', text: k.lead }));
      const works = d.works.filter((w) => w.kind === k.kind);
      if (!works.length) {
        const names = d.platforms.filter((p) => p.kind === k.kind).map((p) => p.name).join(' and ');
        const box = el('div', { class: 'empty' }, el('strong', { text: 'Coming soon. ' }),
          document.createTextNode(`The first set is in review on ${names}.`));
        g.append(box);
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
        p.kind === 'STOCK' ? 'Stock illustration' : 'Sticker sets';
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

  renderSheet($('#sheet'));
  renderWork($('#work-list'), data);
  renderShop($('#shop-list'), data);
  $('#year').textContent = new Date().getFullYear();
})();
