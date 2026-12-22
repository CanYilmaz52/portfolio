(() => {
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const keep = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

  // language and theme
  const setLang = l => {
    root.lang = l;
    document.title = document.body.dataset[l === 'tr' ? 'titleTr' : 'titleEn'];
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.set === l));
    $$('.tile').forEach(x => { const c = cap(x); if (c) x.setAttribute('aria-label', c); });
  };
  const cap = x => (root.lang === 'en' ? x.dataset.capEn : x.dataset.capTr) || '';
  $$('.lang button').forEach(b => b.onclick = () => { setLang(b.dataset.set); keep('lang', b.dataset.set); });
  setLang(root.lang);
  $('.theme-btn').onclick = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    keep('theme', root.dataset.theme);
  };

  // menu
  const nav = $('#nav'), menu = $('.menu-btn');
  const toggle = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
  menu.onclick = () => toggle(!nav.classList.contains('open'));
  nav.onclick = e => { if (e.target.closest('a')) toggle(false); };
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) $$('a', nav).forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id));
  }), { rootMargin: '-30% 0px -65%' });
  $$('.sec').forEach(s => spy.observe(s));

  // the horizon banks with the pointer
  const hero = $('.hero');
  if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
    let now = -4, goal = -4, on = false;
    const step = () => {
      now += (goal - now) * .08;
      hero.style.setProperty('--bank', now.toFixed(2) + 'deg');
      on = Math.abs(goal - now) > .02;
      if (on) requestAnimationFrame(step);
    };
    hero.addEventListener('pointermove', e => {
      goal = (e.clientX / innerWidth - .5) * -11;
      if (!on) { on = true; requestAnimationFrame(step); }
    });
  }

  // filters
  const grid = $('.grid');
  const layout = () => {           // every tenth tile is large
    if (!grid) return;
    const seen = $$('.tile', grid).filter(x => !x.hidden);
    seen.forEach((x, i) => x.classList.toggle('big', seen.length > 4 && i % 10 === 0 && seen.length - i > 4));
  };
  $$('.filters').forEach(f => f.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    $$('button', f).forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('.project, .grid .tile', f.closest('.sec')).forEach(x => { x.hidden = !!b.dataset.filter && x.dataset.cat !== b.dataset.filter; });
    layout();
  });
  layout();

  // viewer: images, Drive, YouTube and local video
  const lb = $('.lb'), stage = $('.lb-stage');
  let list = [], at = 0;
  const show = i => {
    at = (i + list.length) % list.length;
    const x = list[at], kind = x.dataset.kind;
    const el = document.createElement(kind === 'image' ? 'img' : kind === 'video' ? 'video' : 'iframe');
    if (kind === 'image') { el.alt = cap(x); el.referrerPolicy = 'no-referrer'; }
    if (kind === 'video') { el.controls = el.autoplay = el.playsInline = true; }
    if (kind === 'embed') { el.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture'; el.allowFullscreen = true; el.title = cap(x) || 'Video'; }
    el.src = x.dataset.full;
    stage.replaceChildren(el);
    $('.lb-cap').textContent = cap(x);
    $('.lb-p').hidden = $('.lb-n').hidden = list.length < 2;
  };
  document.addEventListener('click', e => {
    const x = e.target.closest('button.tile');
    if (!x) return;
    list = $$('button.tile', x.closest('.p-media, .grid')).filter(y => !y.hidden);
    show(list.indexOf(x));
    lb.showModal();
  });
  $('.lb-x').onclick = () => lb.close();
  $('.lb-p').onclick = () => show(at - 1);
  $('.lb-n').onclick = () => show(at + 1);
  stage.onclick = e => { if (e.target === stage) lb.close(); };
  lb.addEventListener('close', () => stage.replaceChildren());
  lb.addEventListener('keydown', e => {
    if (e.target.tagName === 'VIDEO' || list.length < 2) return;
    if (e.key === 'ArrowRight') show(at + 1);
    if (e.key === 'ArrowLeft') show(at - 1);
  });
  $$('.tile img').forEach(i => {
    const bad = () => i.remove();
    if (i.complete && !i.naturalWidth && i.loading !== 'lazy') bad(); else i.addEventListener('error', bad);
  });
})();
