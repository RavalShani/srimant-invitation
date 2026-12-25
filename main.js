{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const mix = (a, b, t) => a + (b - a) * t;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const guj = n => String(n).replace(/\d/g, d => '૦૧૨૩૪૫૬૭૮૯'[d]);
  const set = (sel, text) => { const el = $(sel); if (el) el.textContent = text || ''; };

  /* ---------- Populate text from CARD (content.js) ---------- */
  const fullNames = `${CARD.mother} અને ${CARD.partner}`;
  set('#names', fullNames);
  set('#door-names', fullNames);
  set('#door-sub', CARD.en);
  set('#when', CARD.date);
  set('#en', CARD.en);
  set('#invite-big', CARD.invite);
  set('#invite-sub', CARD.big);
  set('#tahuko', CARD.tahuko);
  set('#tahuko-by', CARD.tahukoBy);
  set('#closing', CARD.closing);
  set('#p-date', CARD.date);
  set('#p-tithi', CARD.tithi);
  if (!CARD.tithi) $('#p-tithi').hidden = true;
  set('#p-time', CARD.time);
  set('#p-venue', CARD.venue);
  set('#p-addr', CARD.address);
  $('#p-map').href = CARD.mapUrl;

  $('#family').innerHTML = CARD.family
    .map(f => {
      const body = f.rows
        ? f.rows.map(row => `<ul class="family-row">${row.map(n => `<li>${n}</li>`).join('')}</ul>`).join('')
        : `<ul>${(f.names || []).map(n => `<li>${n}</li>`).join('')}</ul>`;
      return `<div><h2>${f.title}</h2>${body}</div>`;
    })
    .join('');

  $('#firms').innerHTML = CARD.firms
    .map(f => `<p><b>${f.gu}</b>${f.en ? `<br>${f.en}` : ''}${f.tel ? `<br><a href="tel:${f.tel.replace(/\s/g, '')}">${f.tel}</a>` : ''}</p>`)
    .join('');

  /* ---------- Toast helper ---------- */
  const toastEl = $('#toast');
  let toastTimer = 0;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  /* ---------- Scroll Progress Bar ---------- */
  const progBar = $('#progress span');
  addEventListener('scroll', () => {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    if (progBar) progBar.style.width = `${Math.min(100, (scrollY / max) * 100)}%`;
  }, { passive: true });

  /* ---------- Magical Canvas: Rose Petals, Hearts & Golden Stars ---------- */
  const cv = $('#petals');
  const cx = cv.getContext('2d');
  const bits = [];
  const PALETTE_PINK = ['#f89bb4', '#ea6f8e', '#ffd1de', '#f6dc8d', '#fff4e0'];
  const PALETTE_BLUE = ['#7cc8f8', '#3d8dc4', '#ccebff', '#f6dc8d', '#ffffff'];
  let raf = 0, last = 0, dpr = 1;

  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = innerWidth * dpr;
    cv.height = innerHeight * dpr;
  };

  function spawnBit(x, y, vx, vy, kind = 'petal', palette = PALETTE_PINK) {
    const cap = innerWidth < 600 ? 85 : 165;
    if (bits.length >= cap) return;
    bits.push({
      x, y, vx, vy,
      kind,
      a: Math.random() * Math.PI * 2,
      s: kind === 'star' ? 4 + Math.random() * 4.5 : kind === 'heart' ? 5.5 + Math.random() * 5 : 6 + Math.random() * 6.5,
      w: Math.random() * Math.PI * 2,
      c: palette[Math.random() * palette.length | 0]
    });
  }

  function burst(x, y, n = 28, theme = 'pink') {
    if (calm) return;
    const pal = theme === 'blue' ? PALETTE_BLUE : PALETTE_PINK;
    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.8 + Math.random() * 10.5;
      const kind = i % 5 === 0 ? 'heart' : i % 3 === 0 ? 'star' : 'petal';
      spawnBit(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed - 4.8, kind, pal);
    }
    wake();
  }

  function wake() {
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }

  function drawHeart(s) {
    cx.beginPath();
    cx.moveTo(0, s * 0.45);
    cx.bezierCurveTo(-s, -s * 0.25, -s * 0.9, -s, 0, -s * 0.3);
    cx.bezierCurveTo(s * 0.9, -s, s, -s * 0.25, 0, s * 0.45);
    cx.closePath();
    cx.fill();
  }

  function tick(now) {
    const k = Math.min(3, (now - last) / 16.7);
    last = now;

    if (Math.random() < (scrollY < innerHeight ? 0.085 : 0.035) * k) {
      const kind = Math.random() < 0.2 ? 'star' : Math.random() < 0.28 ? 'heart' : 'petal';
      spawnBit(Math.random() * innerWidth, -18, (Math.random() - 0.5) * 0.6, 0.9 + Math.random() * 0.8, kind);
    }

    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, innerWidth, innerHeight);

    for (let i = bits.length; i--;) {
      const b = bits[i];
      b.vx *= 0.97;
      b.vy = mix(b.vy, b.kind === 'star' ? 1.25 : 1.75, 0.035 * k);
      b.w += 0.045 * k;
      b.a += (b.kind === 'star' ? 0.065 : 0.03) * k;
      b.x += (b.vx + Math.sin(b.w) * 0.9) * k;
      b.y += b.vy * k;

      if (b.y > innerHeight + 30) { bits.splice(i, 1); continue; }

      cx.save();
      cx.translate(b.x, b.y);
      cx.rotate(b.a);
      cx.fillStyle = b.c;

      if (b.kind === 'star') {
        cx.globalAlpha = 0.65 + 0.35 * Math.sin(b.w * 2);
        cx.beginPath();
        for (let p = 0; p < 4; p++) {
          const ang = (p * Math.PI) / 2;
          cx.lineTo(Math.cos(ang) * b.s, Math.sin(ang) * b.s);
          cx.lineTo(Math.cos(ang + Math.PI / 4) * b.s * 0.34, Math.sin(ang + Math.PI / 4) * b.s * 0.34);
        }
        cx.closePath();
        cx.fill();
      } else if (b.kind === 'heart') {
        cx.globalAlpha = 0.88;
        drawHeart(b.s);
      } else {
        cx.globalAlpha = 0.86;
        cx.scale(1, 0.55 + 0.45 * Math.sin(b.w));
        cx.beginPath();
        cx.moveTo(-b.s, 0);
        cx.quadraticCurveTo(0, -b.s * 0.95, b.s, 0);
        cx.quadraticCurveTo(0, b.s * 0.95, -b.s, 0);
        cx.fill();
      }
      cx.restore();
    }

    raf = requestAnimationFrame(tick);
  }

  size();
  if (!calm) wake();
  addEventListener('resize', size);
  addEventListener('click', e => {
    if (!e.target.closest('a,button,.toy-island,.guess-btn')) burst(e.clientX, e.clientY, 18);
  });

  /* ---------- Royal Palace Intro Opening ---------- */
  const door = $('#door');
  const rest = $('main');
  let opening = false;

  const openEnvelope = () => {
    if (opening) return;
    opening = true;

    // Step 1: Temple bells chime + golden ripple + arch begins flying toward camera!
    door.classList.add('stage-open');
    document.body.classList.add('hero-behind');
    playBellChime();
    burst(innerWidth / 2, innerHeight * 0.56, 62);

    // Step 2: Twin petal & star showers as you walk through the royal palace arch
    setTimeout(() => {
      burst(innerWidth * 0.2, innerHeight * 0.35, 30);
      burst(innerWidth * 0.8, innerHeight * 0.35, 30);
    }, 280);

    // Step 3: Radiant bloom reveals the live Srimant website seamlessly
    setTimeout(() => {
      door.classList.add('fade-out');
      document.body.classList.add('hero-reveal');
      rest.inert = false;
      document.body.style.overflow = '';
      burst(innerWidth / 2, innerHeight * 0.22, 34);
      setTimeout(() => {
        document.body.classList.remove('hero-behind', 'hero-reveal');
        door.remove();
      }, 950);
      showToast('આરઝૂ અને આકાશના સીમંતમાં આપનું સ્વાગત છે 🌸');
    }, 760);
  };

  if (!calm && scrollY < 50 && !location.hash) {
    door.hidden = false;
    rest.inert = true;
    document.body.style.overflow = 'hidden';
    $('#open').focus({ preventScroll: true });
    $('#open').onclick = openEnvelope;
    const envBtn = $('#envelope-btn');
    if (envBtn) envBtn.onclick = openEnvelope;
  } else {
    door.remove();
  }

  /* ---------- Shower Blessings Button + Counter ---------- */
  let blessings = Number(localStorage.getItem('gb_blessings') || 108);
  const blessCountEl = $('#bless-count');
  const updateBlessText = () => {
    if (blessCountEl) {
      blessCountEl.hidden = false;
      blessCountEl.textContent = `🌸 ${guj(blessings)} શુભ આશીર્વાદ મળ્યા`;
    }
  };
  updateBlessText();

  function showerBlessings(btn) {
    blessings++;
    try { localStorage.setItem('gb_blessings', String(blessings)); } catch { }
    updateBlessText();
    const r = btn.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 42);
    burst(innerWidth * 0.25, innerHeight * 0.3, 22);
    burst(innerWidth * 0.75, innerHeight * 0.3, 22);
    showToast('આપના મીઠા આશીર્વાદ બદલ ખૂબ ખૂબ આભાર! 💖');
  }
  $('#bless-hero')?.addEventListener('click', e => showerBlessings(e.currentTarget));
  $('#bless-end')?.addEventListener('click', e => showerBlessings(e.currentTarget));

  /* ---------- Interactive Toy Islands & Mother Portrait ---------- */
  $$('.toy-island').forEach(card => {
    const cheer = () => {
      card.classList.remove('pop');
      void card.offsetWidth;
      card.classList.add('pop');
      const r = card.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height * 0.4, 28);
    };
    card.addEventListener('click', cheer);
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cheer(); }
    });
  });

  $('.mobile-hang')?.addEventListener('click', e => {
    const r = e.currentTarget.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height * 0.5, 36);
    showToast('ઝૂલે પારણું, ગુંજે હાલરડું ✨');
  });

  $('.mother-img')?.addEventListener('click', e => {
    const r = e.currentTarget.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height * 0.35, 34);
  });

  /* ---------- Interactive Sleeping Baby Basket ---------- */
  const babyCenter = $('.baby-centerpiece');
  if (babyCenter) {
    const greetBaby = () => {
      babyCenter.classList.remove('pop');
      void babyCenter.offsetWidth;
      babyCenter.classList.add('pop');
      const r = babyCenter.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height * 0.42, 38);
      showToast('નાનકડા મહેમાનને ઢગલો પ્રેમ અને આશીર્વાદ! 💖');
    };
    babyCenter.addEventListener('click', greetBaby);
    babyCenter.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); greetBaby(); }
    });
  }

  /* ---------- Ringable Golden Temple Bells (Web Audio chime!) ---------- */
  function playBellChime() {
    try {
      ac ??= new (window.AudioContext || window.webkitAudioContext)();
      ac.resume();
      const now = ac.currentTime;
      [880, 1760, 2637].forEach((freq, i) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(i === 0 ? 0.16 : 0.06 / i, now);
        g.gain.exponentialRampToValueAtTime(0.0008, now + (i === 0 ? 1.8 : 0.9));
        o.connect(g).connect(ac.destination);
        o.start(now);
        o.stop(now + 1.9);
      });
    } catch { }
  }
  $$('.temple-bell').forEach(bell => {
    bell.addEventListener('click', () => {
      bell.classList.remove('ringing');
      void bell.offsetWidth;
      bell.classList.add('ringing');
      playBellChime();
      const r = bell.getBoundingClientRect();
      burst(r.left + r.width / 2, r.bottom - 16, 22);
      showToast('શુભ ઘંટનાદ... મંગળ પ્રસંગ! 🔔✨');
    });
  });

  /* ---------- Cute Boy or Girl Poll (saved locally) ---------- */
  const guessBtns = $$('.guess-btn');
  const barsWrap = $('#guess-bars');
  const fillBoy = $('#fill-boy'), fillGirl = $('#fill-girl');
  const pctBoy = $('#pct-boy'), pctGirl = $('#pct-girl');
  const guessMsg = $('#guess-msg');

  let votes = { boy: 46, girl: 54 };
  try {
    const saved = JSON.parse(localStorage.getItem('gb_votes') || 'null');
    if (saved && typeof saved.boy === 'number') votes = saved;
  } catch { }
  let myVote = '';
  try { myVote = localStorage.getItem('gb_my_vote') || ''; } catch { }

  function renderVotes(animate) {
    const total = Math.max(1, votes.boy + votes.girl);
    const bp = Math.round((votes.boy / total) * 100);
    const gp = 100 - bp;
    barsWrap.hidden = false;
    guessBtns.forEach(b => b.classList.toggle('picked', b.dataset.team === myVote));
    requestAnimationFrame(() => {
      fillBoy.style.width = `${bp}%`;
      fillGirl.style.width = `${gp}%`;
    });
    pctBoy.textContent = `${bp}%`;
    pctGirl.textContent = `${gp}%`;
    guessMsg.textContent = myVote === 'boy'
      ? 'તમે ટીમ રાજકુમાર 👑 પસંદ કર્યું છે!'
      : 'તમે ટીમ રાજકુમારી 🎀 પસંદ કર્યું છે!';
    if (animate) showToast(guessMsg.textContent);
  }

  if (myVote) renderVotes(false);

  guessBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const pick = btn.dataset.team;
      if (myVote !== pick) {
        if (myVote && votes[myVote] > 0) votes[myVote]--;
        votes[pick]++;
        myVote = pick;
        try {
          localStorage.setItem('gb_votes', JSON.stringify(votes));
          localStorage.setItem('gb_my_vote', myVote);
        } catch { }
      }
      const r = btn.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 42, pick === 'boy' ? 'blue' : 'pink');
      renderVotes(true);
    });
  });

  /* ---------- Scroll Reveal Animations ---------- */
  const revealEls = $$('.reveal, .reveal-scale');
  if (!calm && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ---------- Countdown ---------- */
  const goal = new Date(CARD.when).getTime();
  const secEl = $('#s');
  function count() {
    const s = Math.floor((goal - Date.now()) / 1000);
    if (s <= 0) {
      $('.count h2').hidden = true;
      $('.tickets').style.display = 'none';
      $('.done').hidden = false;
      return clearInterval(clock);
    }
    const v = {
      d: Math.floor(s / 86400),
      h: Math.floor((s / 3600) % 24),
      m: Math.floor((s / 60) % 60),
      s: s % 60
    };
    for (const k in v) $('#' + k).textContent = guj(v[k]);
    if (secEl) {
      secEl.classList.remove('pulse');
      void secEl.offsetWidth;
      secEl.classList.add('pulse');
    }
  }
  const clock = setInterval(count, 1000);
  count();

  /* ---------- Add to Calendar (.ics) ---------- */
  $('#ics').onclick = () => {
    const z = d => new Date(d).toISOString().replace(/[-:]|\.\d+/g, '');
    const text = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//GodhBharai//GU',
      'BEGIN:VEVENT', 'UID:godhbharai-' + goal + '@invite',
      'DTSTAMP:' + z(Date.now()), 'DTSTART:' + z(goal), 'DTEND:' + z(goal + 3 * 36e5),
      'SUMMARY:' + CARD.en, 'LOCATION:' + CARD.venue,
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(new Blob([text], { type: 'text/calendar' })),
      download: 'godh-bharai.ics'
    });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    showToast('કેલેન્ડર ઇવેન્ટ ડાઉનલોડ થઈ ગઈ! 📅');
  };

  /* ---------- Interactive Mehsani Desi Dhol (MP3 + Authentic Synth Fallback) ---------- */
  let ac, noiseBuf, beat = 0, step = 0, usingFile = false;
  const dholAudio = new Audio('assets/audio/mehsani-dhol.mp3');
  dholAudio.loop = true;
  dholAudio.preload = 'none';
  dholAudio.volume = 0.85;

  function ensureNoise() {
    if (noiseBuf) return noiseBuf;
    const len = Math.floor(ac.sampleRate * 0.12);
    noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
    return noiseBuf;
  }

  /* Deep bass dagga (left head) */
  function dholBass(t, f = 68, vol = 0.72) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(f * 2.1, t);
    o.frequency.exponentialRampToValueAtTime(f, t + 0.055);
    o.frequency.exponentialRampToValueAtTime(f * 0.78, t + 0.34);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + 0.38);
  }

  /* Crisp wooden tili / dayan slap (right head) */
  function dholSlap(t, f = 470, vol = 0.28) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f * 1.45, t);
    o.frequency.exponentialRampToValueAtTime(f, t + 0.03);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + 0.09);

    const src = ac.createBufferSource();
    src.buffer = ensureNoise();
    const filt = ac.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(1600, t);
    filt.Q.setValueAtTime(1.8, t);
    const ng = ac.createGain();
    ng.gain.setValueAtTime(vol * 0.55, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    src.connect(filt).connect(ng).connect(ac.destination);
    src.start(t);
  }

  /* Subtle metallic manjira / zanj shimmer */
  function manjira(t, vol = 0.07) {
    [2480, 3920].forEach(freq => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.09);
      o.connect(g).connect(ac.destination);
      o.start(t);
      o.stop(t + 0.1);
    });
  }

  /* Energetic Mehsani / Gujarati Desi Dhol 16-step groove:
     D = heavy Dha (bass+slap+manjira), B = bass dagga, T = bright slap, t = soft roll, z = zanj */
  const MEHSANI_PAT = 'D.t.B.T.D.t.DTTz';
  const dholBtn = $('#dhol');

  const dholStop = () => {
    clearInterval(beat);
    beat = 0;
    try { dholAudio.pause(); } catch { }
    usingFile = false;
    dholBtn.setAttribute('aria-pressed', 'false');
    dholBtn.textContent = 'ઢોલ વગાડો';
  };

  const startSynthDhol = () => {
    ac ??= new (window.AudioContext || window.webkitAudioContext)();
    ac.resume();
    step = 0;
    let next = ac.currentTime + 0.04;
    beat = setInterval(() => {
      while (next < ac.currentTime + 0.2) {
        const c = MEHSANI_PAT[step++ % MEHSANI_PAT.length];
        if (c === 'D') { dholBass(next, 66, 0.72); dholSlap(next, 460, 0.28); manjira(next, 0.065); }
        else if (c === 'B') { dholBass(next, 72, 0.6); }
        else if (c === 'T') { dholSlap(next, 520, 0.3); }
        else if (c === 't') { dholSlap(next, 430, 0.16); }
        else if (c === 'z') { manjira(next, 0.08); }
        next += 0.132;
      }
    }, 55);
    dholBtn.setAttribute('aria-pressed', 'true');
    dholBtn.textContent = 'ઢોલ બંધ કરો';
  };

  dholBtn.onclick = () => {
    if (beat || usingFile) return dholStop();
    // Try real Mehsani Desi Dhol MP3 first; fall back cleanly to built-in Mehsani synth
    dholAudio.currentTime = 0;
    dholAudio.play().then(() => {
      usingFile = true;
      dholBtn.setAttribute('aria-pressed', 'true');
      dholBtn.textContent = 'ઢોલ બંધ કરો';
    }).catch(() => {
      startSynthDhol();
    });
  };
  addEventListener('visibilitychange', () => { if (document.hidden && (beat || usingFile)) dholStop(); });
}
