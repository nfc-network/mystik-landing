/* =============================================================
   MYSTIK GROVE: main.js
   Sections:
     CONFIG      : the settings you will most likely change
     1. Intro    : logo spin, sparkle pop, continue, fade
     2. Navbar   : fade-up on scroll down, burger menu
     3. Theme    : light / dark toggle
     4. Reveal   : fade-in of sections as they enter the screen
     5. Back to top
     6. Focus carousel : the blur-the-sides effect + background color
     7. Product filter
     8. Element pop-up with particle effects (dust, fire, wind, water)
     9. Booking form
   ============================================================= */
(() => {
  'use strict';

  /* ---------- CONFIG: edit these first ---------- */
  const CONFIG = {
    SHOW_INTRO: true,                  // CUSTOMIZE: false = skip the intro splash
    CONTACT_EMAIL: 'your@email.com',   // CUSTOMIZE: where booking requests are sent
    BOOKING_DAYS: 14,                  // CUSTOMIZE: how many days ahead clients can book
    TIME_SLOTS: ['09:00', '10:30', '13:00', '14:30', '16:00'] // CUSTOMIZE: 24-hour times
  };

  /* ---------- CUSTOMIZE: pop-up content for each element ----------
     key   : must match data-open="key" on the buttons in index.html
     fx    : particle effect: 'dust' | 'fire' | 'wind' | 'water'
     colors: particle colors (hex)
     cta / href: the button at the bottom of the pop-up
     ---------------------------------------------------------------- */
  const ELEMENTS = {
    earth: {
      tag: 'Earth', title: 'Mystik Grove',
      text: 'Aesthetics, training and care rooted in nature. Explore our products and training.',
      fx: 'dust', colors: ['#8B6B4A', '#C2A27A', '#92B4B7'],
      cta: 'Explore Mystik Grove', href: '#grove'
    },
    fire: {
      tag: 'Fire', title: 'Mystik Energy',
      text: 'Warmth, vitality and spark. Energy-driven solutions for those who want to glow.',
      fx: 'fire', colors: ['#FF9A3C', '#FFD166', '#FF5E3A'],
      cta: 'Contact us', href: '#contact'
    },
    wind: {
      tag: 'Wind', title: 'Mystik Industries',
      text: 'Movement, innovation and fresh direction forward.',
      fx: 'wind', colors: ['#FBFEFE', '#C9E0E4', '#92B4B7'],
      cta: 'Contact us', href: '#contact'
    },
    water: {
      tag: 'Water', title: 'Mystik Tides',
      text: 'Flow, hydration and renewal, wave by wave.',
      fx: 'water', colors: ['#7FC4CC', '#C9E0E4', '#FBFEFE'],
      cta: 'Contact us', href: '#contact'
    }
  };

  /* ---------- helpers ---------- */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pad = n => String(n).padStart(2, '0');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =========================================================
     1. INTRO
     ========================================================= */
  function burstSparkles(wrap) {
    const count = reduceMotion ? 6 : 26;   // fewer sparkles if the user prefers less motion
    for (let i = 0; i < count; i++) {
      const s = document.createElement('i');
      s.className = 'spark';
      const angle = Math.random() * Math.PI * 2;
      const dist = 90 + Math.random() * 160;
      s.style.setProperty('--x', `${Math.cos(angle) * dist}px`);
      s.style.setProperty('--y', `${Math.sin(angle) * dist}px`);
      s.style.setProperty('--s', `${8 + Math.random() * 14}px`);
      s.style.animationDelay = `${Math.random() * 120}ms`;
      wrap.appendChild(s);
      s.addEventListener('animationend', () => s.remove());
    }
  }

  function initIntro() {
    const intro = $('#intro');
    if (!intro) return;
    if (!CONFIG.SHOW_INTRO) { intro.remove(); return; }

    const wrap = $('.intro-logo-wrap', intro);
    const veil = $('#fadeVeil');
    const btn = $('#introContinue', intro);

    // The logo lands at about 1.7s. Then it "pops" and sparkles burst out.
    setTimeout(() => {
      wrap.classList.add('pop');
      burstSparkles(wrap);
    }, 1500);

    btn.addEventListener('click', () => {
      intro.classList.add('is-leaving');  // intro fades out
      veil.classList.add('show');         // light veil fades in
      setTimeout(() => intro.remove(), 900);
      setTimeout(() => veil.classList.remove('show'), 1000); // veil fades out to reveal the site
    });
  }

  /* =========================================================
     2. NAVBAR: fade up on scroll down, back on scroll up
     ========================================================= */
  function initNav() {
    const nav = $('#navbar');
    const burger = $('#burger');
    let lastY = window.scrollY;
    let ticking = false;

    const onScroll = () => {
      const y = window.scrollY;
      const goingDown = y > lastY;
      if (y > 140 && goingDown && !nav.classList.contains('nav-open')) {
        nav.classList.add('nav-hidden');
      } else if (!goingDown || y <= 140) {
        nav.classList.remove('nav-hidden');
      }
      lastY = y;
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });

    // Burger menu (phones)
    burger.addEventListener('click', () => {
      const open = nav.classList.toggle('nav-open');
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      nav.classList.remove('nav-hidden');
    });
    // Close the menu after picking a link
    $$('#navLinks a').forEach(a => a.addEventListener('click', () => {
      nav.classList.remove('nav-open');
      burger.setAttribute('aria-expanded', 'false');
    }));
  }

  /* =========================================================
     3. THEME: light (default) / dark
     REMOVE DARK MODE: delete this function and its call at the bottom.
     ========================================================= */
  function initTheme() {
    const root = document.documentElement;
    const btn = $('#themeToggle');
    if (!btn) return;
    try {
      const saved = localStorage.getItem('mg-theme');
      if (saved) root.dataset.theme = saved;
    } catch (e) { /* storage blocked: fall back to default */ }

    btn.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('mg-theme', next); } catch (e) {}
    });
  }

  /* =========================================================
     4. REVEAL on scroll
     ========================================================= */
  function initReveal() {
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('in')); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    els.forEach(el => io.observe(el));
  }

  /* =========================================================
     5. BACK TO TOP (right side, appears after scrolling)
     ========================================================= */
  function initBackToTop() {
    const btn = $('#backToTop');
    let ticking = false;
    const update = () => { btn.classList.toggle('show', window.scrollY > 500); ticking = false; };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* =========================================================
     6. FOCUS CAROUSEL
     - Measures each card's distance from the center of the track
     - Sets --focus (0 = far, 1 = centered) which CSS uses for blur,
       size and opacity
     - Changes the blurred background to the centered card's
       data-ambient color
     ========================================================= */
  function setAmbient(color) {
    const b1 = $('.b1');
    const b3 = $('.b3');
    if (b1) b1.style.backgroundColor = color;
    if (b3) b3.style.backgroundColor = color;
  }

  function initFocusTrack(track) {
    const wrap = track.parentElement;
    const counter = $('[data-counter]', wrap);
    const prevBtn = $('[data-prev]', wrap);
    const nextBtn = $('[data-next]', wrap);
    const cards = () => $$('.focus-card', track).filter(c => !c.hidden);
    let active = -1;
    let raf = 0;
    let firstRun = true;   // skip the background change on page load

    function update() {
      raf = 0;
      const list = cards();
      if (!list.length) return;

      const tr = track.getBoundingClientRect();
      const center = tr.left + tr.width / 2;
      const range = tr.width * 0.5;   // distance at which a card is fully blurred
      let best = 0, bestF = -1;

      list.forEach((card, i) => {
        const r = card.getBoundingClientRect();
        const dist = Math.abs(r.left + r.width / 2 - center);
        const f = clamp(1 - dist / range, 0, 1);
        card.style.setProperty('--focus', f.toFixed(3));
        if (f > bestF) { bestF = f; best = i; }
      });

      if (best !== active) {
        active = best;
        list.forEach((c, i) => c.classList.toggle('is-active', i === best));
        if (counter) counter.textContent = `${pad(active + 1)} / ${pad(list.length)}`;
        if (!firstRun && list[active].dataset.ambient) setAmbient(list[active].dataset.ambient);
      }
      firstRun = false;
    }

    const request = () => { if (!raf) raf = requestAnimationFrame(update); };
    track.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);

    function goTo(i) {
      const list = cards();
      if (!list.length) return;
      const c = list[clamp(i, 0, list.length - 1)];
      track.scrollTo({
        left: c.offsetLeft - (track.clientWidth - c.offsetWidth) / 2,
        behavior: reduceMotion ? 'auto' : 'smooth'
      });
    }

    prevBtn && prevBtn.addEventListener('click', () => goTo(active - 1));
    nextBtn && nextBtn.addEventListener('click', () => goTo(active + 1));

    // Click a side card to bring it to the center. Clicking the centered card's button opens the pop-up.
    track.addEventListener('click', e => {
      const card = e.target.closest('.focus-card');
      if (card && !card.classList.contains('is-active') && !e.target.closest('button')) {
        goTo(cards().indexOf(card));
      }
    });

    // Keyboard: left and right arrows when the track is focused
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(active + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(active - 1); }
    });

    // Mouse drag (desktop). Touch and trackpads already scroll natively.
    let down = false, moved = false, startX = 0, startL = 0;
    track.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false;
      startX = e.clientX; startL = track.scrollLeft;
      track.classList.add('dragging');
    });
    window.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 5) moved = true;
      track.scrollLeft = startL - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!down) return;
      down = false;
      track.classList.remove('dragging');
    });
    // A drag should not also count as a click on a button
    track.addEventListener('click', e => {
      if (moved) { e.stopPropagation(); e.preventDefault(); }
      moved = false;
    }, true);

    // Mouse wheel: scroll the carousel sideways while it still has room
    track.addEventListener('wheel', e => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const max = track.scrollWidth - track.clientWidth;
      const canScroll = (e.deltaY > 0 && track.scrollLeft < max - 1) || (e.deltaY < 0 && track.scrollLeft > 1);
      if (canScroll) { e.preventDefault(); track.scrollLeft += e.deltaY; }
    }, { passive: false });

    update();
    return {
      refresh: () => { active = -1; request(); },
      goTo
    };
  }

  /* =========================================================
     7. PRODUCT FILTER (All / Injectables / Peptides / Topical)
     ========================================================= */
  function initProductFilter(instance, track) {
    const chips = $$('.chip');
    chips.forEach(chip => chip.addEventListener('click', () => {
      chips.forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
      const cat = chip.dataset.filter;
      $$('.product-card', track).forEach(card => {
        card.hidden = cat !== 'all' && card.dataset.category !== cat;
      });
      track.scrollTo({ left: 0, behavior: 'auto' });
      requestAnimationFrame(() => instance.refresh());
    }));
  }

  /* =========================================================
     8. ELEMENT POP-UP + PARTICLE EFFECTS
     Each effect is drawn on a canvas:
       dust  : brown and sage specks drifting up
       fire  : glowing embers rising fast
       wind  : pale streaks sweeping across
       water : droplets falling, then splashing ripples
     CUSTOMIZE: particle density is in MAX and the spawn rate in loop().
     ========================================================= */
  function initModal() {
    const modal = $('#modal');
    const canvas = $('#fxCanvas');
    const ctx = canvas.getContext('2d');
    const titleEl = $('#modalTitle');
    const tagEl = $('#modalTag');
    const textEl = $('#modalText');
    const ctaEl = $('#modalCta');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const MAX = reduceMotion ? 40 : 220;

    let W = 0, H = 0;
    let particles = [];
    let rafId = 0, startT = 0, spawnAcc = 0;
    let fx = 'dust', colors = [];

    function resize() {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function make() {
      const r = Math.random;
      const c = colors[(r() * colors.length) | 0];
      switch (fx) {
        case 'dust':
          return { k: 'dust', x: r() * W, y: H + 10, vx: (r() - 0.5) * 0.6, vy: -(0.7 + r() * 1.6), s: 1 + r() * 3.5, c, life: 1, dec: 0.004 + r() * 0.004, w: r() * 6 };
        case 'fire':
          return { k: 'fire', x: W / 2 + (r() - 0.5) * W * 0.5, y: H * 0.95, vx: (r() - 0.5) * 1.2, vy: -(2 + r() * 4), s: 6 + r() * 12, c, life: 1, dec: 0.012 + r() * 0.012 };
        case 'wind':
          return { k: 'wind', x: W + 40, y: r() * H, vx: -(7 + r() * 10), vy: (r() - 0.5) * 0.4, len: 60 + r() * 140, s: 1.2 + r() * 1.6, c, life: 1, dec: 0.006 + r() * 0.006 };
        default:
          return { k: 'water', x: r() * W, y: -12, vx: (r() - 0.5) * 0.8, vy: 2 + r() * 3, s: 2 + r() * 4, c, life: 1, dec: 0.02, ripple: 0 };
      }
    }

    // Updates and draws one particle. Returns false when it should be removed.
    function update(p) {
      ctx.save();
      switch (p.k) {
        case 'dust': {
          p.w += 0.03;
          p.x += p.vx + Math.sin(p.w) * 0.5;
          p.y += p.vy;
          p.life -= p.dec;
          ctx.globalAlpha = Math.max(0, p.life) * 0.7;
          ctx.fillStyle = p.c;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); ctx.fill();
          break;
        }
        case 'fire': {
          p.x += p.vx; p.y += p.vy; p.vy *= 0.985; p.s *= 0.985; p.life -= p.dec;
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.c;
          ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0.5, p.s), 0, Math.PI * 2); ctx.fill();
          break;
        }
        case 'wind': {
          p.x += p.vx; p.y += p.vy; p.life -= p.dec;
          ctx.globalAlpha = Math.max(0, p.life) * 0.6;
          ctx.strokeStyle = p.c;
          ctx.lineWidth = p.s;
          ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.len, p.y + p.vy * 3); ctx.stroke();
          break;
        }
        default: { // water
          const floor = H * 0.9;
          if (!p.ripple) {
            p.vy += 0.18; p.x += p.vx; p.y += p.vy;
            ctx.globalAlpha = 0.85;
            ctx.fillStyle = p.c;
            ctx.beginPath(); ctx.ellipse(p.x, p.y, p.s * 0.7, p.s * 1.1, 0, 0, Math.PI * 2); ctx.fill();
            if (p.y > floor) { p.ripple = 1; p.y = floor; }
          } else {
            p.ripple += 1.2; p.life -= 0.025;
            ctx.globalAlpha = Math.max(0, p.life) * 0.6;
            ctx.strokeStyle = p.c;
            ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.ellipse(p.x, floor, p.ripple, p.ripple * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
          }
        }
      }
      ctx.restore();
      return p.life > 0 && p.x > -200 && p.x < W + 200 && p.y > -200 && p.y < H + 200;
    }

    let spawnRate = 0;
    function loop(now) {
      ctx.clearRect(0, 0, W, H);
      const isOpen = modal.classList.contains('open');
      const elapsed = now - startT;

      // Keep spawning for about 2.8 seconds after opening, then let particles fade out
      if (isOpen && elapsed < 2800) {
        spawnAcc += spawnRate;
        while (spawnAcc >= 1 && particles.length < MAX) { particles.push(make()); spawnAcc -= 1; }
        spawnAcc = Math.min(spawnAcc, 2);
      }

      particles = particles.filter(update);

      if (isOpen || particles.length) {
        rafId = requestAnimationFrame(loop);
      } else {
        rafId = 0;
        ctx.clearRect(0, 0, W, H);
      }
    }

    function open(key) {
      const d = ELEMENTS[key];
      if (!d) return;
      tagEl.textContent = d.tag;
      titleEl.textContent = d.title;
      textEl.textContent = d.text;
      ctaEl.textContent = d.cta;
      ctaEl.setAttribute('href', d.href);

      fx = d.fx;
      colors = d.colors;
      spawnRate = reduceMotion ? 0.4 : (fx === 'fire' ? 2.6 : 1.6);
      particles = [];
      spawnAcc = 0;
      resize();

      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      startT = performance.now();
      if (!rafId) rafId = requestAnimationFrame(loop);
      ctaEl.focus({ preventScroll: true });
    }

    function close() {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
    }

    document.addEventListener('click', e => {
      const btn = e.target.closest('[data-open]');
      if (btn) open(btn.dataset.open);
    });
    $('#modalClose').addEventListener('click', close);
    ctaEl.addEventListener('click', close);
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    window.addEventListener('resize', () => { if (modal.classList.contains('open')) resize(); });
  }

  /* =========================================================
     9. BOOKING FORM
     Pick training, date and time, then fill in details. Pressing
     "Request booking" opens the visitor's email app with the details.
     To use a real scheduler, replace the submit handler below.
     ========================================================= */
  function initBooking() {
    const form = $('#bookingForm');
    if (!form) return;

    const picked = { track: '', date: '', time: '' };
    const sum = { track: $('#sumTrack'), date: $('#sumDate'), time: $('#sumTime') };
    const msg = $('#formMsg');

    // Makes a group of buttons behave like "choose one"
    function pickOne(buttons, key, format) {
      buttons.forEach(b => b.addEventListener('click', () => {
        buttons.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        picked[key] = b.dataset.value;
        sum[key].textContent = format ? format(b.dataset.value) : b.dataset.value;
      }));
    }

    pickOne($$('#trackOpts .opt'), 'track');

    // Dates: the next N days, skipping Sundays
    const dateRow = $('#dateRow');
    for (let i = 1; i <= CONFIG.BOOKING_DAYS; i++) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() + i);
      if (d.getDay() === 0) continue;   // CUSTOMIZE: remove this line to allow Sundays
      const iso = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'date-btn';
      b.dataset.value = iso;
      b.setAttribute('aria-pressed', 'false');
      b.innerHTML = `<small>${d.toLocaleDateString('en-US', { weekday: 'short' })}</small>` +
                    `<strong>${d.getDate()}</strong>` +
                    `<small>${d.toLocaleDateString('en-US', { month: 'short' })}</small>`;
      dateRow.appendChild(b);
    }
    pickOne($$('.date-btn', dateRow), 'date', iso =>
      new Date(iso + 'T00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }));

    // Time slots, shown as 12-hour times
    const timeGrid = $('#timeGrid');
    const to12 = t => {
      const [h, m] = t.split(':').map(Number);
      return `${((h + 11) % 12) + 1}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`;
    };
    CONFIG.TIME_SLOTS.forEach(t => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.dataset.value = t;
      b.textContent = to12(t);
      b.setAttribute('aria-pressed', 'false');
      timeGrid.appendChild(b);
    });
    pickOne($$('.opt', timeGrid), 'time', to12);

    const show = (text, isError) => {
      msg.textContent = text;
      msg.style.color = isError ? '#b3261e' : '';
    };

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!picked.track || !picked.date || !picked.time) {
        return show('Please pick a training, a date and a time first.', true);
      }
      const data = Object.fromEntries(new FormData(form).entries());
      if (!data.name || !/^\S+@\S+\.\S+$/.test(data.email || '')) {
        return show('Please add your name and a valid email address.', true);
      }

      const subject = `Booking request: ${picked.track}`;
      const body = [
        `Training: ${picked.track}`,
        `Date: ${sum.date.textContent}`,
        `Time: ${sum.time.textContent}`,
        '',
        `Name: ${data.name}`,
        `Email: ${data.email}`,
        `Phone: ${data.phone || '-'}`,
        '',
        `Notes: ${data.notes || '-'}`
      ].join('\n');

      window.location.href = `mailto:${CONFIG.CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      show('Almost done! Your email app will open. Send it to confirm your slot.');
    });
  }

  /* =========================================================
     START
     ========================================================= */
  initIntro();
  initNav();
  initTheme();      // REMOVE DARK MODE: delete this line
  initReveal();
  initBackToTop();

  const elementTrack = $('#elementTrack');
  if (elementTrack) initFocusTrack(elementTrack);

  const productTrack = $('#productTrack');
  if (productTrack) initProductFilter(initFocusTrack(productTrack), productTrack);

  initModal();
  initBooking();

  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
