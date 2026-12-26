(() => {
  'use strict';

  const MODES = {
    regular: {
      name: '常规模式',
      sub: '心有灵犀',
      total: REGULAR_ITEMS.length
    },
    chem: {
      name: '特别篇',
      sub: '竞猜化合物',
      total: CHEM_ITEMS.length
    }
  };

  const state = {
    screen: 'home',
    mode: null,
    index: 0,
    scored: new Set(),
    muted: false,
    busy: false
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const pad2 = (n) => String(n).padStart(2, '0');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let stageScale = 1;
  const ALL_ART = Object.assign(
    {},
    typeof ART_A !== 'undefined' ? ART_A : {},
    typeof ART_B !== 'undefined' ? ART_B : {}
  );

  const els = {
    screens: {},
    helpDialog: $('#help-dialog'),
    menuDialog: $('#menu-dialog'),
    toast: $('#toast'),
    fx: $('#fx'),
    scoreChip: $('#score-chip'),
    scoreValue: $('#score-value'),
    modePill: $('#mode-pill'),
    cardKicker: $('#card-kicker'),
    cardHeadRule: $('#card-head-rule'),
    progressText: $('#progress-text'),
    progressFill: $('#progress-fill'),
    cardMain: $('#card-main'),
    btnPrev: $('#btn-prev'),
    btnCorrect: $('#btn-correct'),
    btnCorrectLabel: $('#btn-correct-label'),
    btnPrimary: $('#btn-primary'),
    btnPrimaryLabel: $('#btn-primary-label'),
    footHint: $('#foot-hint'),
    footHintText: $('#foot-hint-text'),
    shortcutHint: $('.shortcut-hint'),
    menuStatus: $('#menu-status'),
    menuProgressFill: $('#menu-progress-fill')
  };
  $$('.screen').forEach((sec) => { els.screens[sec.dataset.screen] = sec; });

  /* =========================================================
     illustrated flask for chemistry stage
     ========================================================= */
  const FLASK_ART = `
    <svg viewBox="0 0 320 340" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <circle cx="160" cy="174" r="128" fill="#FFE8B8"/>
      <circle cx="160" cy="174" r="132" fill="none" stroke="#D99B2B" stroke-width="2.5" stroke-dasharray="3 9" opacity=".8"/>
      <g transform="translate(34 66) rotate(-9)">
        <path d="M0 0l23-13 23 13v27l-23 13L0 27Z" fill="#FFD96C" stroke="#321A12" stroke-width="5.5" stroke-linejoin="round"/>
        <path d="M46 13.5h17" fill="none" stroke="#321A12" stroke-width="5.5" stroke-linecap="round"/>
        <circle cx="77" cy="13.5" r="9.5" fill="#CF3029" stroke="#321A12" stroke-width="5.5"/>
        <circle cx="19" cy="13" r="4" fill="#FFF6E5"/>
      </g>
      <path d="M264 81c1 9 4.5 12.5 13.5 13.5-9 1-12.5 4.5-13.5 13.5-1-9-4.5-12.5-13.5-13.5 9-1 12.5-4.5 13.5-13.5Z" fill="#F4BD3F" stroke="#321A12" stroke-width="4" stroke-linejoin="round"/>
      <path d="M59 188c.8 6 3 8.2 9 9-6 .8-8.2 3-9 9-.8-6-3-8.2-9-9 6-.8 8.2-3 9-9Z" fill="#FFF6E5" stroke="#321A12" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="252" cy="159" r="7" fill="#FFD96C" stroke="#321A12" stroke-width="4"/>
      <circle cx="48" cy="248" r="4.5" fill="#CF3029" stroke="#321A12" stroke-width="3"/>
      <ellipse cx="161" cy="296" rx="101" ry="11" fill="#941A1D" opacity=".16"/>
      <path d="M141 67v62L77 241c-10 18 3 39 24 39h120c21 0 34-21 24-39L179 129V67Z" transform="translate(9 9)" fill="#F4D5AC"/>
      <path d="M141 67v62L77 241c-10 18 3 39 24 39h120c21 0 34-21 24-39L179 129V67Z" fill="#FFFBF2" stroke="#321A12" stroke-width="8" stroke-linejoin="round"/>
      <path d="M103 213c17-13 31 7 52 0s32-11 61 0l14 27c8 12-1 26-14 26H104c-13 0-22-14-14-26l13-27Z" fill="#F4BD3F" stroke="#321A12" stroke-width="7" stroke-linejoin="round"/>
      <path d="M108 219c15-9 27 5 43 0s27-6 39 1" fill="none" stroke="#FFF6E5" stroke-width="5" stroke-linecap="round"/>
      <circle cx="117" cy="239" r="11" fill="#FFF6E5" stroke="#321A12" stroke-width="4.5"/>
      <path d="M112 236c1-3 4-5 7-5" fill="none" stroke="#F4D5AC" stroke-width="3" stroke-linecap="round"/>
      <circle cx="146" cy="251" r="7" fill="#FFD96C" stroke="#321A12" stroke-width="4"/>
      <circle cx="181" cy="234" r="12" fill="#FFF6E5" stroke="#321A12" stroke-width="4.5"/>
      <path d="M176 231c1-3 4-5 7-5" fill="none" stroke="#F4D5AC" stroke-width="3" stroke-linecap="round"/>
      <circle cx="204" cy="250" r="6" fill="#FFD96C" stroke="#321A12" stroke-width="4"/>
      <circle cx="163" cy="217" r="4.5" fill="#CF3029" stroke="#321A12" stroke-width="3"/>
      <path d="M141 67v62L77 241c-10 18 3 39 24 39h120c21 0 34-21 24-39L179 129V67Z" fill="none" stroke="#321A12" stroke-width="8" stroke-linejoin="round"/>
      <rect x="130" y="35" width="60" height="32" rx="10" fill="#CF3029" stroke="#321A12" stroke-width="7"/>
      <path d="M143 42c4-4 9-4 13 0M167 42c4-4 9-4 13 0" stroke="#FFD96C" stroke-width="4" stroke-linecap="round" fill="none" opacity=".85"/>
      <path d="M124 68h72" fill="none" stroke="#321A12" stroke-width="9" stroke-linecap="round"/>
      <path d="M142 78v37" fill="none" stroke="#F4D5AC" stroke-width="5" stroke-linecap="round"/>
      <path d="M174 153h16M172 171h24M170 189h30" fill="none" stroke="#321A12" stroke-width="4.5" stroke-linecap="round" opacity=".55"/>
      <circle cx="94" cy="165" r="9" fill="#FFD96C" stroke="#321A12" stroke-width="4.5"/>
      <path d="M90 162c1-3 3-4 6-4" fill="none" stroke="#FFF6E5" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="224" cy="144" r="6" fill="#FFF6E5" stroke="#321A12" stroke-width="4"/>
      <circle cx="239" cy="196" r="4.5" fill="#CF3029" stroke="#321A12" stroke-width="3.5"/>
      <circle cx="79" cy="127" r="4" fill="#FFF6E5" stroke="#321A12" stroke-width="3"/>
    </svg>`;

  /* =========================================================
     sound — tiny, warm Web Audio cues; no autoplay
     ========================================================= */
  let audioCtx = null;
  let masterGain = null;

  function readMutedPreference() {
    try { return window.localStorage.getItem('guess2027:muted') === '1'; } catch (e) { return false; }
  }
  function saveMutedPreference() {
    try { window.localStorage.setItem('guess2027:muted', state.muted ? '1' : '0'); } catch (e) {}
  }

  function ensureAudio() {
    if (state.muted) return null;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.9;
        masterGain.connect(audioCtx.destination);
      }
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return audioCtx;
    } catch (e) { return null; }
  }

  function tone(freq, start, duration, options = {}) {
    if (state.muted) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const { type = 'sine', volume = 0.045, slideTo = null, attack = 0.008 } = options;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t0 = ctx.currentTime + start;
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + duration);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(volume, t0 + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t0);
      osc.stop(t0 + duration + 0.04);
    } catch (e) {}
  }

  function sfx(name) {
    if (state.muted) return;
    if (!ensureAudio()) return;
    switch (name) {
      case 'tap':
        tone(760, 0, 0.055, { type: 'triangle', volume: 0.032 });
        tone(1020, 0.035, 0.06, { type: 'sine', volume: 0.018 });
        break;
      case 'next':
        tone(587.33, 0, 0.11, { type: 'sine', volume: 0.034 });
        tone(783.99, 0.065, 0.13, { type: 'sine', volume: 0.026 });
        break;
      case 'prev':
        tone(659.25, 0, 0.09, { type: 'sine', volume: 0.026 });
        tone(493.88, 0.055, 0.12, { type: 'sine', volume: 0.022 });
        break;
      case 'start':
        tone(392, 0, 0.14, { type: 'triangle', volume: 0.035 });
        tone(523.25, 0.085, 0.15, { type: 'triangle', volume: 0.038 });
        tone(783.99, 0.17, 0.22, { type: 'sine', volume: 0.04 });
        break;
      case 'reveal':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          tone(f, i * 0.06, 0.32 - i * 0.025, { type: 'triangle', volume: 0.034 - i * 0.002 });
          tone(f * 2, i * 0.06, 0.22, { type: 'sine', volume: 0.012 });
        });
        tone(196, 0, 0.25, { type: 'sine', volume: 0.03 });
        break;
      case 'correct':
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
          tone(f, i * 0.065, 0.34, { type: 'triangle', volume: 0.043 - i * 0.004 });
          tone(f * 2, i * 0.065, 0.22, { type: 'sine', volume: 0.014 });
        });
        tone(130.81, 0, 0.28, { type: 'sine', volume: 0.038 });
        break;
      case 'finish':
        [523.25, 659.25, 783.99, 1046.5, 1318.5, 1046.5, 1318.5, 1568].forEach((f, i) => {
          tone(f, i * 0.105, i === 7 ? 0.75 : 0.36, { type: 'triangle', volume: 0.038 });
          tone(f * 0.5, i * 0.105, 0.3, { type: 'sine', volume: 0.018 });
        });
        tone(261.63, 0, 0.5, { type: 'sine', volume: 0.03 });
        break;
      default:
        break;
    }
  }

  function updateSoundUI() {
    document.documentElement.classList.toggle('is-muted', state.muted);
    $$('[data-action="sound"]').forEach((btn) => {
      btn.setAttribute('aria-pressed', state.muted ? 'false' : 'true');
      btn.setAttribute('aria-label', state.muted ? '开启音效' : '关闭音效');
      btn.title = state.muted ? '开启音效 (M)' : '关闭音效 (M)';
    });
  }
  function toggleSound(showMessage = true) {
    state.muted = !state.muted;
    saveMutedPreference();
    updateSoundUI();
    if (!state.muted) { ensureAudio(); sfx('tap'); }
    if (showMessage) showToast(state.muted ? '音效已关闭' : '音效已开启');
  }

  /* =========================================================
     fullscreen
     ========================================================= */
  function isFullscreen() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }
  function updateFullscreenUI() {
    const on = isFullscreen();
    document.documentElement.classList.toggle('is-fullscreen', on);
    $$('[data-action="fullscreen"]').forEach((btn) => {
      btn.setAttribute('aria-label', on ? '退出全屏' : '进入全屏');
      btn.title = on ? '退出全屏 (F)' : '全屏 (F)';
    });
  }
  async function toggleFullscreen() {
    try {
      if (!isFullscreen()) {
        const el = document.documentElement;
        if (el.requestFullscreen) await el.requestFullscreen();
        else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
        else { showToast('当前浏览器不支持一键全屏，可以按 F11 试试'); return; }
      } else {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      }
      sfx('tap');
    } catch (e) {
      showToast('全屏没有成功，试试按 F11');
    }
  }

  /* =========================================================
     toast
     ========================================================= */
  let toastTimer = null;
  function showToast(message, duration = 1800) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('is-visible'), duration);
  }

  /* =========================================================
     confetti canvas
     ========================================================= */
  const confetti = (() => {
    const canvas = els.fx;
    if (!canvas) return { burst() {}, celebrate() {} };
    const ctx = canvas.getContext('2d');
    const colors = ['#F4BD42', '#FFDB82', '#FFF7E8', '#CD2C27', '#E85B3D', '#DDA427', '#FFF1CE'];
    let particles = [];
    let raf = null;
    let last = 0;
    let dpr = 1;
    let w = 0, h = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
    }
    resize();
    window.addEventListener('resize', () => { resize(); });

    function add(x, y, opts = {}) {
      const { count = 40, angle = -Math.PI / 2, spread = 1.5, power = 760, gravity = 1150, drift = 0, originTop = false } = opts;
      const k = stageScale || 1;
      for (let i = 0; i < count; i++) {
        const a = angle + (Math.random() - 0.5) * spread;
        const speed = power * k * (0.35 + Math.random() * 0.8);
        const life = 1.2 + Math.random() * 1.05;
        particles.push({
          x: x + (Math.random() - 0.5) * 26 * k,
          y: y + (Math.random() - 0.5) * 16 * k,
          vx: Math.cos(a) * speed * (0.7 + Math.random() * 0.5) + drift,
          vy: Math.sin(a) * speed + (originTop ? 40 : 0),
          g: gravity * k,
          w: (5 + Math.random() * 7) * k,
          h: (8 + Math.random() * 9) * k,
          color: colors[Math.floor(Math.random() * colors.length)],
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 12,
          shape: Math.random() < 0.26 ? 'circle' : (Math.random() < 0.18 ? 'triangle' : 'rect'),
          life,
          age: 0,
          flutter: Math.random() * Math.PI * 2,
          flutterSpeed: 4 + Math.random() * 5
        });
      }
      if (particles.length > 360) particles.splice(0, particles.length - 360);
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }

    function frame(now) {
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const alive = [];
      for (const p of particles) {
        p.age += dt;
        if (p.age >= p.life) continue;
        p.vy += p.g * dt;
        p.vx *= 0.988;
        p.x += p.vx * dt + Math.sin(p.age * p.flutterSpeed + p.flutter) * 26 * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        const alpha = Math.max(0, Math.min(1, (p.life - p.age) / 0.45));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.w * 0.44, p.h * 0.42, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'triangle') {
          ctx.beginPath();
          ctx.moveTo(0, -p.h * 0.55);
          ctx.lineTo(p.w * 0.5, p.h * 0.45);
          ctx.lineTo(-p.w * 0.5, p.h * 0.45);
          ctx.closePath();
          ctx.fill();
        } else {
          const scaleX = 0.65 + Math.abs(Math.cos(p.age * p.flutterSpeed + p.flutter)) * 0.35;
          ctx.fillRect(-p.w * 0.5 * scaleX, -p.h * 0.5, p.w * scaleX, p.h);
        }
        ctx.restore();
        alive.push(p);
      }
      particles = alive;
      if (particles.length) {
        raf = requestAnimationFrame(frame);
      } else {
        raf = null;
        ctx.clearRect(0, 0, w, h);
      }
    }

    function burst(x, y, opts = {}) {
      if (prefersReducedMotion.matches) return;
      add(x, y, opts);
    }

    function celebrate() {
      if (prefersReducedMotion.matches) return;
      const w1 = window.innerWidth;
      const h1 = window.innerHeight;
      add(w1 * 0.15, h1 * 0.88, { count: 62, angle: -Math.PI / 2.55, spread: 0.65, power: 1080 });
      setTimeout(() => add(w1 * 0.86, h1 * 0.84, { count: 62, angle: -Math.PI / 1.72, spread: 0.65, power: 1080 }), 130);
      setTimeout(() => add(w1 * 0.5, h1 * 0.36, { count: 55, angle: -Math.PI / 2, spread: 2.2, power: 840 }), 290);
      setTimeout(() => add(w1 * 0.25, h1 * 0.28, { count: 30, angle: -Math.PI / 2, spread: 2.6, power: 520 }), 500);
    }

    function sparkle(x, y) {
      if (prefersReducedMotion.matches) return;
      add(x, y, { count: 30, angle: -Math.PI / 2, spread: 2.1, power: 520, gravity: 720 });
    }

    return { burst, celebrate, sparkle };
  })();

  /* =========================================================
     screen management
     ========================================================= */
  let entranceTimer = null;
  function showScreen(name, options = {}) {
    if (!els.screens[name]) return;
    Object.entries(els.screens).forEach(([key, sec]) => {
      const active = key === name;
      sec.hidden = !active;
      sec.classList.toggle('is-active', active);
      sec.classList.remove('is-entering');
    });
    state.screen = name;
    document.body.dataset.screen = name;
    const sec = els.screens[name];
    if (name === 'home' || name === 'finish') {
      void sec.offsetWidth;
      sec.classList.add('is-entering');
      clearTimeout(entranceTimer);
      entranceTimer = setTimeout(() => sec.classList.remove('is-entering'), 2000);
    }
    if (options.scrollTop !== false) {
      try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) { window.scrollTo(0, 0); }
    }
  }

  /* =========================================================
     game helpers
     ========================================================= */
  function currentItem() {
    if (state.mode === 'regular') return REGULAR_ITEMS[state.index];
    if (state.mode === 'chem') return CHEM_ITEMS[state.index];
    return null;
  }
  function currentTotal() {
    return state.mode === 'regular' ? REGULAR_ITEMS.length : CHEM_ITEMS.length;
  }
  function fallbackArt() {
    return `<svg viewBox="0 0 320 280" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="160" cy="140" r="96" fill="#FFECC2" stroke="#321A12" stroke-width="6"/><path d="M122 146c10-38 66-38 76 0" fill="none" stroke="#321A12" stroke-width="8" stroke-linecap="round"/><circle cx="128" cy="112" r="8" fill="#321A12"/><circle cx="192" cy="112" r="8" fill="#321A12"/></svg>`;
  }

  function regularMarkup(item, index) {
    const cat = REGULAR_CATS[item.cat] || { name: '特别题目', en: 'SPECIAL' };
    const art = ALL_ART[item.id] || fallbackArt();
    const lenClass = item.word.length >= 3 ? ' word--len3' : '';
    const num = pad2(index + 1);
    return `
      <div class="regular-main">
        <div class="regular-stage" data-cat="${item.cat}">
          <span class="stage-pattern" aria-hidden="true"></span>
          <span class="stage-sun" aria-hidden="true"></span>
          <span class="stage-orbit" aria-hidden="true"></span>
          <span class="stage-star stage-star--1" aria-hidden="true"><svg class="icon"><use href="#i-spark"/></svg></span>
          <span class="stage-star stage-star--2" aria-hidden="true"><svg class="icon"><use href="#i-spark"/></svg></span>
          <span class="stage-label stage-label--tl">LOOK <i>&amp;</i> GUESS</span>
          <span class="stage-label stage-label--bl">2027 · 新岁开场</span>
          <span class="stage-label stage-label--br">${cat.en}</span>
          <div class="art-plate">
            <div class="item-art" data-id="${item.id}" role="img" aria-label="${item.word}的示意图">${art}</div>
          </div>
        </div>
        <div class="word-panel">
          <div class="word-top">
            <span class="category-chip">${cat.name}</span>
            <span class="word-no">NO. <b>${num}</b> / ${currentTotal()}</span>
          </div>
          <div class="word-stage">
            <span class="word-highlight" aria-hidden="true"></span>
            <h2 class="word${lenClass}">${item.word}</h2>
            <span class="word-mark" aria-hidden="true"><svg class="icon"><use href="#i-spark"/></svg></span>
          </div>
          <div class="word-cue">
            <p class="word-cue__hand">把看到的，说给台上听。</p>
            <span class="word-cue__rule"><svg class="icon"><use href="#i-chat"/></svg>禁说题面字词，可用形状、用途、场景来描述</span>
          </div>
          <span class="word-doodle" aria-hidden="true"><svg class="icon"><use href="#i-spark"/></svg></span>
        </div>
      </div>`;
  }

  function chemMarkup(item, index) {
    const num = pad2(index + 1);
    const nameLen = item.name.length;
    const lenClass = nameLen >= 5 ? ' word--len5' : nameLen === 4 ? ' word--len4' : ' word--len3';
    return `
      <div class="regular-main chem-main">
        <div class="chem-stage">
          <span class="chem-orbit chem-orbit--1" aria-hidden="true"></span>
          <span class="chem-orbit chem-orbit--2" aria-hidden="true"></span>
          <span class="chem-star chem-star--1" aria-hidden="true"><svg class="icon"><use href="#i-spark"/></svg></span>
          <span class="chem-star chem-star--2" aria-hidden="true"><svg class="icon"><use href="#i-spark"/></svg></span>
          <span class="chem-star chem-star--3" aria-hidden="true"><svg class="icon"><use href="#i-spark"/></svg></span>
          <span class="chem-topline"><span class="chem-topline__dot"></span> CHEMISTRY <i>·</i> <span class="cn">化合物档案</span></span>
          <span class="chem-seal" aria-hidden="true">化</span>
          <div class="chem-plate">
            <div class="chem-flask" aria-hidden="true">${FLASK_ART}</div>
          </div>
          <span class="chem-stage__foot">2027 · 新岁有「化」说</span>
          <span class="chem-stage__foot chem-stage__foot--right">SPECIAL EDITION</span>
        </div>
        <div class="word-panel">
          <div class="word-top">
            <span class="category-chip">高一上 · 化学限定</span>
            <span class="word-no">NO. <b>${num}</b> / ${currentTotal()}</span>
          </div>
          <div class="word-stage">
            <span class="word-highlight" aria-hidden="true"></span>
            <h2 class="word${lenClass}">${item.name}</h2>
            <span class="word-mark" aria-hidden="true"><svg class="icon"><use href="#i-spark"/></svg></span>
          </div>
          <div class="word-cue">
            <p class="word-cue__hand">把它的性质，说给台上听。</p>
            <span class="word-cue__rule"><svg class="icon"><use href="#i-flask"/></svg>禁说名称与化学式，可用颜色、状态、反应、用途描述</span>
          </div>
          <span class="word-doodle" aria-hidden="true"><svg class="icon"><use href="#i-spark"/></svg></span>
        </div>
      </div>`;
  }

  function updateTopbarCommon() {
    const mode = MODES[state.mode];
    if (els.modePill) {
      $('.mode-pill__label', els.modePill).textContent = mode.name;
      $('.mode-pill__sub', els.modePill).textContent = mode.sub;
    }
    const total = currentTotal();
    els.scoreValue.textContent = pad2(state.scored.size);
    els.progressText.innerHTML = `第 <b>${pad2(state.index + 1)}</b> / ${total} 题`;
    const pct = total ? ((state.index + 1) / total) * 100 : 0;
    els.progressFill.style.width = pct + '%';
    els.btnPrev.disabled = state.index === 0;
    if (els.cardKicker) {
      els.cardKicker.innerHTML = state.mode === 'regular'
        ? '<span class="card-kicker__dot"></span>看图说话 · 心有灵犀'
        : '<span class="card-kicker__dot"></span>化学限定 · 你说我猜';
    }
    if (els.cardHeadRule) {
      els.cardHeadRule.textContent = state.mode === 'regular'
        ? '看图描述，不能说出题面里的字或谐音'
        : '描述颜色、状态、反应和用途，不能说出名称或化学式';
    }
    if (els.menuStatus) {
      els.menuStatus.textContent = `${mode.name} · 第 ${pad2(state.index + 1)} / ${total} 题`;
    }
    if (els.menuProgressFill) {
      els.menuProgressFill.style.width = pct + '%';
    }
  }

  function updateFootAndButtons() {
    const isChem = state.mode === 'chem';
    const total = currentTotal();
    const isLast = state.index === total - 1;
    const scored = state.scored.has(state.index);
    const hintIconUse = $('#foot-hint .foot-hint__icon use');

    if (isChem) {
      els.footHintText.textContent = '只能描述，不能直接说出名称或化学式';
      if (hintIconUse) hintIconUse.setAttribute('href', '#i-flask');
      els.shortcutHint.innerHTML = '<kbd>←</kbd> 上一题 <span>·</span> <kbd>→</kbd> / <kbd>空格</kbd> 下一题';
    } else {
      els.footHintText.textContent = '只能描述，不能说出题面里的字或谐音';
      if (hintIconUse) hintIconUse.setAttribute('href', '#i-chat');
      els.shortcutHint.innerHTML = '<kbd>←</kbd> 上一题 <span>·</span> <kbd>→</kbd> / <kbd>空格</kbd> 下一题';
    }

    els.btnCorrect.hidden = false;
    els.btnCorrect.disabled = scored;
    els.btnCorrect.classList.toggle('is-scored', scored);
    els.btnCorrect.setAttribute('aria-label', scored ? '本题已答对' : '答对，加 1 分并进入下一题');
    els.btnCorrect.title = scored ? '本题已答对' : '答对，加 1 分并进入下一题 (C)';
    els.btnCorrectLabel.textContent = scored ? '已答对' : '答对 +1';

    const primaryUse = els.btnPrimary.querySelector('.btn__arrow use');
    els.btnPrimaryLabel.textContent = isLast ? '查看战绩' : '下一题';
    els.btnPrimary.title = isLast ? '查看本场战绩 (→ / 空格)' : '下一题 (→ / 空格)';
    els.btnPrimary.classList.remove('is-reveal');
    if (primaryUse) primaryUse.setAttribute('href', isLast ? '#i-spark' : '#i-arrow');
  }

  function renderGame(options = {}) {
    if (!state.mode) return;
    state.busy = false;
    const isChem = state.mode === 'chem';
    const item = currentItem();
    if (!item) return;

    if (els.cardMain) {
      els.cardMain.innerHTML = isChem
        ? chemMarkup(item, state.index)
        : regularMarkup(item, state.index);
    }
    updateTopbarCommon();
    updateFootAndButtons();
  }

  function focusPrimarySoft(delay = 24) {
    setTimeout(() => {
      if (state.screen !== 'game') return;
      if (document.querySelector('dialog[open]')) return;
      if (!els.btnPrimary || els.btnPrimary.disabled) return;
      try { els.btnPrimary.focus({ preventScroll: true }); } catch (e) { els.btnPrimary.focus(); }
    }, delay);
  }

  function openMode(mode) {
    if (!MODES[mode]) return;
    ensureAudio();
    state.mode = mode;
    state.index = 0;
    state.scored = new Set();
    state.busy = false;
    renderGame();
    showScreen('game');
    document.title = '你说我猜 · 2027 元旦特别企划';
    focusPrimarySoft(80);
    sfx('start');
  }

  function goHome(focusMode = null) {
    state.mode = null;
    state.index = 0;
    state.scored = new Set();
    state.busy = false;
    document.title = '你说我猜 · 2027 元旦特别企划';
    showScreen('home');
    if (focusMode) {
      setTimeout(() => {
        const el = document.querySelector(`[data-mode="${focusMode}"]`);
        if (el) el.focus({ preventScroll: true });
      }, 120);
    }
  }

  function goNext() {
    if (!state.mode) return;
    if (state.busy) return;
    const total = currentTotal();
    if (state.index >= total - 1) {
      goFinish();
      return;
    }
    state.index += 1;
    renderGame();
    focusPrimarySoft(30);
    sfx('next');
    scrollCardIntoView();
  }

  function goPrev() {
    if (!state.mode || state.busy || state.index <= 0) return;
    state.index -= 1;
    renderGame();
    focusPrimarySoft(30);
    sfx('prev');
    scrollCardIntoView();
  }

  function scrollCardIntoView() {
    if (window.innerWidth <= 900) {
      const card = $('#game-card');
      if (card) {
        const top = card.getBoundingClientRect().top + window.scrollY - 10;
        try { window.scrollTo({ top, behavior: 'smooth' }); } catch (e) {}
      }
    }
  }

  function markCorrect() {
    if (!state.mode || state.busy) return;
    const idx = state.index;
    if (state.scored.has(idx)) return;
    state.scored.add(idx);
    state.busy = true;

    els.scoreValue.textContent = pad2(state.scored.size);
    if (els.scoreChip) {
      els.scoreChip.classList.remove('is-bump');
      void els.scoreChip.offsetWidth;
      els.scoreChip.classList.add('is-bump');
    }
    els.btnCorrect.disabled = true;
    els.btnCorrect.classList.add('is-scored');
    els.btnCorrectLabel.textContent = '已答对';
    els.btnCorrect.setAttribute('aria-label', '本题已答对');

    sfx('correct');
    let rect = els.btnCorrect.getBoundingClientRect();
    confetti.burst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.35, {
      count: 46,
      angle: -Math.PI / 2.1,
      spread: 1.45,
      power: 830
    });
    const topY = window.innerHeight * 0.2;
    confetti.burst(window.innerWidth * 0.25, topY, { count: 20, angle: Math.PI / 2.8, spread: 0.7, power: 480 });
    confetti.burst(window.innerWidth * 0.75, topY, { count: 20, angle: Math.PI / 1.25, spread: 0.7, power: 480 });

    const delay = prefersReducedMotion.matches ? 110 : 520;
    setTimeout(() => {
      state.busy = false;
      if (state.index >= currentTotal() - 1) {
        goFinish();
      } else {
        state.index += 1;
        renderGame();
        focusPrimarySoft(30);
        scrollCardIntoView();
      }
    }, delay);
  }

  function handlePrimary() {
    if (state.busy) return;
    goNext();
  }
  function handlePrev() {
    goPrev();
  }
  function handleCorrect() {
    markCorrect();
  }

  /* =========================================================
     finish
     ========================================================= */
  const finishCopy = {
    regular: {
      high: {
        title: '心有灵犀，<br><span>一猜就中！</span>',
        desc: '这波默契，建议直接组队参加下一场。<br>把新年的第一声笑，稳稳收进口袋。'
      },
      mid: {
        title: '默契在线，<br><span>好运续费！</span>',
        desc: '一个敢描述，一个敢猜，<br>新年的快乐已经稳稳开场。'
      },
      low: {
        title: '笑点已收集，<br><span>快乐满分！</span>',
        desc: '答案不重要，笑声已经替你们拿满分。<br>2027，继续大胆猜！'
      }
    },
    chem: {
      high: {
        title: '化学最强大脑，<br><span>就是你们！</span>',
        desc: '钠、氯、铁、铝都难不倒你们。<br>新岁继续闪闪发光，方程式一路配平！'
      },
      mid: {
        title: '元素都为你鼓掌，<br><span>默契正升温！</span>',
        desc: '化学没白学，默契正升温，<br>快乐已经稳稳到位。'
      },
      low: {
        title: '新岁有「化」说，<br><span>快乐最无价！</span>',
        desc: '答案可以慢慢记，笑声已经替你们拿满分。<br>化学式会记住今天的快乐。'
      }
    }
  };

  function goFinish() {
    state.busy = false;
    populateFinish();
    showScreen('finish');
    sfx('finish');
    setTimeout(() => {
      const again = $('#btn-again');
      if (again) { try { again.focus({ preventScroll: true }); } catch (e) { again.focus(); } }
    }, prefersReducedMotion.matches ? 30 : 520);
    setTimeout(() => confetti.celebrate(), 240);
  }

  function populateFinish() {
    const mode = state.mode || 'regular';
    const total = currentTotal();
    const correct = state.scored.size;
    const rate = total ? Math.round((correct / total) * 100) : 0;
    const band = rate >= 80 ? 'high' : rate >= 50 ? 'mid' : 'low';
    const copy = finishCopy[mode][band];
    const modeLabel = mode === 'regular' ? '常规模式 · 心有灵犀' : '特别篇 · 竞猜化合物';

    const titleEl = $('#finish-title');
    if (titleEl) titleEl.innerHTML = copy.title;
    const descEl = $('#finish-desc');
    if (descEl) descEl.innerHTML = copy.desc;
    const modeTag = $('#finish-mode-tag');
    if (modeTag) modeTag.textContent = modeLabel;
    const correctEl = $('#finish-correct');
    if (correctEl) correctEl.textContent = pad2(correct);
    const totalEl = $('#finish-total');
    if (totalEl) totalEl.textContent = String(total);
    const rateEl = $('#finish-rate');
    if (rateEl) rateEl.textContent = rate + '%';
    const skippedEl = $('#finish-skipped');
    if (skippedEl) skippedEl.textContent = `未答对 ${total - correct} 题`;
    const fill = $('#finish-ratio-fill');
    if (fill) {
      fill.style.width = '0%';
      requestAnimationFrame(() => {
        requestAnimationFrame(() => { fill.style.width = rate + '%'; });
      });
    }
    document.title = `本场收官 · 你说我猜 2027`;
  }

  function replayMode() {
    if (!state.mode) return;
    const mode = state.mode;
    state.index = 0;
    state.scored = new Set();
    state.busy = false;
    document.title = '你说我猜 · 2027 元旦特别企划';
    renderGame();
    showScreen('game');
    focusPrimarySoft(80);
    sfx('start');
  }

  function switchMode() {
    const other = state.mode === 'chem' ? 'regular' : 'chem';
    goHome(other);
  }

  /* =========================================================
     dialogs
     ========================================================= */
  function openDialog(dialog) {
    if (!dialog) return;
    if (dialog.open) return;
    try { dialog.showModal(); } catch (e) { dialog.setAttribute('open', ''); }
  }
  function closeDialog(dialog) {
    if (!dialog) return;
    if (dialog.open) {
      try { dialog.close(); } catch (e) { dialog.removeAttribute('open'); }
    }
  }
  function openHelp() {
    closeDialog(els.menuDialog);
    openDialog(els.helpDialog);
  }
  function openMenu() {
    if (state.screen !== 'game') return;
    updateTopbarCommon();
    openDialog(els.menuDialog);
  }

  /* =========================================================
     events
     ========================================================= */
  $$('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sfx('tap');
      openMode(btn.dataset.mode);
    });
  });

  document.addEventListener('click', (e) => {
    const actionEl = e.target.closest('[data-action]');
    if (actionEl) {
      const action = actionEl.dataset.action;
      if (action === 'help') { openDialog(els.helpDialog); sfx('tap'); }
      else if (action === 'sound') { toggleSound(); }
      else if (action === 'fullscreen') { toggleFullscreen(); }
      else if (action === 'menu') { openMenu(); sfx('tap'); }
      else if (action === 'menu-help') { closeDialog(els.menuDialog); setTimeout(() => openDialog(els.helpDialog), 80); }
      return;
    }
    const closeEl = e.target.closest('[data-close-dialog]');
    if (closeEl) {
      closeDialog(document.getElementById(closeEl.dataset.closeDialog));
      sfx('tap');
      return;
    }
    if (e.target === els.helpDialog) closeDialog(els.helpDialog);
    if (e.target === els.menuDialog) closeDialog(els.menuDialog);
  });

  els.btnPrev.addEventListener('click', () => { handlePrev(); });
  els.btnCorrect.addEventListener('click', () => { handleCorrect(); });
  els.btnPrimary.addEventListener('click', () => { handlePrimary(); });

  $('#btn-again').addEventListener('click', () => { sfx('tap'); replayMode(); });
  $('#btn-switch').addEventListener('click', () => { sfx('tap'); switchMode(); });
  $('#btn-home').addEventListener('click', () => { sfx('tap'); goHome(); });

  $('#btn-restart').addEventListener('click', () => {
    closeDialog(els.menuDialog);
    sfx('tap');
    replayMode();
    showToast('本场已重新开始');
  });
  $('#btn-exit').addEventListener('click', () => {
    closeDialog(els.menuDialog);
    sfx('prev');
    goHome();
  });

  document.addEventListener('fullscreenchange', updateFullscreenUI);
  document.addEventListener('webkitfullscreenchange', updateFullscreenUI);
  window.addEventListener('resize', applyBigStage);
  window.addEventListener('orientationchange', applyBigStage);
  [els.helpDialog, els.menuDialog].forEach((dialog) => {
    if (!dialog) return;
    dialog.addEventListener('close', () => {
      if (state.screen === 'game') focusPrimarySoft(40);
    });
  });

  document.addEventListener('keydown', (e) => {
    const anyDialogOpen = !!document.querySelector('dialog[open]');
    const key = e.key;
    const lower = key.length === 1 ? key.toLowerCase() : key;
    const interactive = document.activeElement && document.activeElement.closest && document.activeElement.closest('button, a, input, textarea, select, [contenteditable="true"]');

    if (lower === 'f' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      toggleFullscreen();
      return;
    }
    if (lower === 'm' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      toggleSound();
      return;
    }
    if (anyDialogOpen) return;

    if (state.screen === 'home') {
      const editing = document.activeElement && document.activeElement.matches && document.activeElement.matches('input, textarea, select, [contenteditable="true"]');
      if (key === '1' && !editing) { e.preventDefault(); openMode('chem'); }
      else if (key === '2' && !editing) { e.preventDefault(); openMode('regular'); }
      return;
    }

    if (state.screen === 'game') {
      if (key === 'Escape') {
        e.preventDefault();
        openMenu();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (key === 'ArrowRight') {
        e.preventDefault();
        handlePrimary();
      } else if (key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (lower === 'c') {
        e.preventDefault();
        handleCorrect();
      } else if (key === ' ' || key === 'Spacebar' || key === 'Enter') {
        if (interactive) return;
        e.preventDefault();
        handlePrimary();
      }
      return;
    }

    if (state.screen === 'finish') {
      if (key === 'Enter' && !interactive) {
        e.preventDefault();
        replayMode();
      }
    }
  });

  /* =========================================================
     boot
     ========================================================= */
  function applyBigStage() {
    const rootEl = document.documentElement;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (vw >= 2100) {
      const s = Math.min(vw / 1920, vh / 1080);
      stageScale = s;
      rootEl.style.setProperty('--stage-scale', String(s));
      rootEl.classList.add('is-big-stage');
    } else {
      stageScale = 1;
      rootEl.classList.remove('is-big-stage');
      rootEl.style.removeProperty('--stage-scale');
    }
  }

  function boot() {
    applyBigStage();
    state.muted = readMutedPreference();
    updateSoundUI();
    updateFullscreenUI();
    document.title = '你说我猜 · 2027 元旦特别企划';
    showScreen('home');
    if (prefersReducedMotion.matches) {
      document.documentElement.classList.add('reduce-motion');
    }
  }

  boot();
})();
