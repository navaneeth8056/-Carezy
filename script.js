(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- grainy landscapes ----------
     Each [data-land] gets a soft gradient, blurred "hills" and film grain. */
  const hills = {
    sea:      [['#7fb1bb', .55, 'M0 62 C18 50 30 70 48 60 S78 40 100 52 V100 H0Z'], ['#2f6f8c', .85, 'M0 78 C22 64 40 86 62 74 S88 62 100 70 V100 H0Z'], ['#163f66', .9, 'M0 92 C30 84 55 96 100 86 V100 H0Z']],
    dusk:     [['#9aa0d6', .55, 'M0 60 C20 46 38 66 58 54 S86 44 100 50 V100 H0Z'], ['#5d6db1', .8, 'M0 76 C26 64 44 84 66 72 S90 64 100 70 V100 H0Z'], ['#243f80', .9, 'M0 90 C28 82 60 96 100 84 V100 H0Z']],
    mist:     [['#ffffff', .7, 'M0 70 C25 55 45 78 70 62 S92 55 100 60 V100 H0Z'], ['#dbe6f2', .6, 'M0 86 C30 76 60 92 100 80 V100 H0Z']],
    dawn:     [['#ffffff', .6, 'M0 66 C25 52 45 74 70 60 S92 52 100 58 V100 H0Z'], ['#f2dcd3', .55, 'M0 84 C30 74 60 90 100 78 V100 H0Z']],
    night:    [['#2c5590', .35, 'M0 70 C25 58 45 78 70 64 S92 58 100 62 V100 H0Z'], ['#0d2142', .6, 'M0 88 C30 80 60 94 100 84 V100 H0Z']],
    haze:     [['#ffffff', .6, 'M0 80 C30 70 60 88 100 76 V100 H0Z']],
    dawnDeep: [['#c98f86', .45, 'M0 58 C22 46 40 64 60 54 S86 44 100 50 V100 H0Z'], ['#3c568a', .75, 'M0 74 C24 62 46 82 68 70 S90 62 100 68 V100 H0Z'], ['#10274f', .9, 'M0 88 C30 80 60 94 100 84 V100 H0Z']]
  };
  let uid = 0;
  $$('[data-land]').forEach(el => {
    const kind = el.dataset.land;
    const id = 'b' + (uid++);
    const land = document.createElement('div');
    land.className = 'land land--' + kind;
    land.setAttribute('aria-hidden', 'true');
    const paths = (hills[kind] || []).map(([c, o, d]) => `<path d="${d}" fill="${c}" fill-opacity="${o}"/>`).join('');
    land.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><defs><filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6"/></filter></defs><g filter="url(#${id})">${paths}</g></svg>`;
    el.prepend(land);
  });

  /* ---------- nav ---------- */
  const toggle = $('#navToggle'), links = $('#navLinks');
  const setMenu = open => {
    links.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setMenu(!links.classList.contains('is-open')));
  $$('a', links).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

  const navMap = new Map($$(':scope > a', links).map(a => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { navMap.forEach(a => a.classList.remove('is-current')); navMap.get(en.target.id)?.classList.add('is-current'); }
  }), { rootMargin: '-45% 0px -50% 0px' });
  navMap.forEach((_, id) => { const s = document.getElementById(id); s && spy.observe(s); });

  /* ---------- reveal ---------- */
  const targets = $$('.display, .hero__sub, .hero__cta, .hero__proof, .h-lg, .h-xl, .sec__aside, .bento > *, .grid4 > *, .grid3 > *, .layer, .landcard, .programme, .stat, .banner, .story > *, .founder > *, .contact > *, .mock, .panel');
  if (!reduced && 'IntersectionObserver' in window) {
    targets.forEach(el => {
      el.classList.add('rv');
      const p = el.parentElement;
      if (p.matches('.bento, .grid4, .grid3, .stats')) el.style.setProperty('--d', `${([...p.children].indexOf(el) % 4) * 0.07}s`);
    });
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    targets.forEach(el => io.observe(el));
  }

  /* ---------- how it works tabs ---------- */
  const steps = [
    { t: 'Tell us your story', p: 'Call or WhatsApp us. Tell us about your parent and the support they need.', tags: ['Call', 'WhatsApp', "Your parent's needs"] },
    { t: 'We understand the care requirements', p: 'Our team discusses the situation and arranges an appropriate assessment when required.', tags: ['Care discussion', 'Assessment if needed'] },
    { t: 'We recommend a care plan', p: 'We help identify the right combination of nursing, caregiving, rehabilitation and other services.', tags: ['Nursing', 'Caregiving', 'Rehabilitation', 'Other services'] },
    { t: 'Care begins at home', p: 'We coordinate the agreed services and stay connected with the family for feedback and support.', tags: ['Coordinated services', 'Family feedback', 'Ongoing support'] }
  ];
  const stepBtns = $$('.step'), panel = $('#stepPanel'), bar = $('#stepsBar');
  let cur = 0, timer;
  const show = i => {
    cur = i;
    stepBtns.forEach((b, j) => {
      b.classList.toggle('is-active', j === i);
      b.classList.toggle('is-done', j < i);
      b.setAttribute('aria-selected', j === i);
    });
    bar.style.width = `${((i + 1) / steps.length) * 100}%`;
    $('#pStep').textContent = `Step 0${i + 1} of ${steps.length}`;
    $('#pTitle').textContent = steps[i].t;
    $('#pText').textContent = steps[i].p;
    $('#pTags').innerHTML = '';
    steps[i].tags.forEach(t => { const s = document.createElement('span'); s.textContent = t; $('#pTags').appendChild(s); });
    panel.classList.remove('is-swap'); void panel.offsetWidth; panel.classList.add('is-swap');
  };
  stepBtns.forEach((b, i) => b.addEventListener('click', () => { clearInterval(timer); show(i); }));
  if (!reduced) {
    new IntersectionObserver((es, o) => {
      if (es[0].isIntersecting) { timer = setInterval(() => show((cur + 1) % steps.length), 4200); o.disconnect(); }
    }, { threshold: .4 }).observe(panel);
  }

  /* ---------- CTAs preselect form ---------- */
  const need = $('#fNeed'), fCity = $('#fCity');
  $$('.js-topic').forEach(a => a.addEventListener('click', () => {
    const opt = [...need.options].find(o => o.text === a.dataset.topic);
    if (opt) need.value = opt.value;
    if (a.dataset.from) fCity.value = a.dataset.from;
  }));

  /* ---------- form → WhatsApp ---------- */
  const form = $('#careForm'), err = $('#formErr');
  const fName = $('#fName'), fPhone = $('#fPhone'), fMsg = $('#fMsg');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = fName.value.trim(), phone = fPhone.value.trim();
    const okPhone = phone.replace(/\D/g, '').length >= 7;
    fName.classList.toggle('is-invalid', !name);
    fPhone.classList.toggle('is-invalid', !okPhone);
    if (!name || !okPhone) { err.textContent = 'Please share your name and a phone number we can reach you on.'; return; }
    err.textContent = '';
    const msg = [
      'Hello Carezy,',
      `I'm ${name} and I'd like help with: ${need.value}.`,
      `Contacting from: ${fCity.value}.`,
      `My phone/WhatsApp: ${phone}.`,
      fMsg.value.trim() && `About my parent: ${fMsg.value.trim()}`
    ].filter(Boolean).join('\n');
    window.open(`https://wa.me/919003029191?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });

  $('#year').textContent = new Date().getFullYear();
})();
