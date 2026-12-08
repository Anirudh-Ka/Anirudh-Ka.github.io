/* =========================================================
   ANIRUDH.KATUPILLA — portfolio runtime
   ========================================================= */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GH_USER = 'Anirudh-Ka';

  /* ---------- toast ---------- */
  const toastEl = $('#toast');
  let toastT;
  const toast = (msg, ms = 2200) => {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('show'), ms);
  };

  /* ---------- palette ---------- */
  const THEMES = ['netrunner', 'neon', 'amber', 'toxic', 'ice'];
  const applyTheme = (t) => {
    if (t === 'netrunner') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('ak-theme-v2', t); } catch (_) {}
  };
  let theme = 'netrunner';
  try { theme = localStorage.getItem('ak-theme-v2') || 'netrunner'; } catch (_) {}
  if (!THEMES.includes(theme)) theme = 'netrunner';
  applyTheme(theme);
  $('#theme-btn').addEventListener('click', () => {
    theme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
    applyTheme(theme);
    toast(`PALETTE → ${theme.toUpperCase()}`);
  });

  /* ---------- typed role ---------- */
  const ROLES = [
    'ML grad student @ UMD',
    'training LLMs with GRPO',
    'building verifiable-reward RL environments',
    'physics-informed deep learning',
    'recovering rewards with inverse RL',
    'open to research & internships',
  ];
  const typedEl = $('#typed');
  let typedStarted = false;
  function startTyped() {
    if (typedStarted) return; typedStarted = true;
    if (reduced) { typedEl.textContent = ROLES[0]; return; }
    let r = 0, c = 0, del = false;
    const tick = () => {
      const word = ROLES[r];
      typedEl.textContent = word.slice(0, c);
      if (!del && c < word.length) { c++; setTimeout(tick, 42 + Math.random() * 40); }
      else if (!del) { del = true; setTimeout(tick, 1600); }
      else if (c > 0) { c--; setTimeout(tick, 22); }
      else { del = false; r = (r + 1) % ROLES.length; setTimeout(tick, 300); }
    };
    tick();
  }

  /* ---------- boot sequence ---------- */
  const boot = $('#boot'), bootLog = $('#boot-log'), bootFill = $('#boot-fill');
  const BOOT_LINES = [
    ['AK-BIOS v2.6.0  ::  initializing neural link', ''],
    ['[ OK ] mounting /dev/cortex', 'ok'],
    ['[ OK ] loading weights: qwen2.5-1.5b-lora.safetensors', 'ok'],
    ['[ OK ] reward model online — hardening against exploits', 'ok'],
    ['[WARN] reward-hacking probe detected — hardening applied', 'warn'],
    ['[ OK ] sandboxed executor: read-only, 2s timeout', 'ok'],
    ['[ OK ] navier-stokes residual: 1.3e-4', 'ok'],
    ['[ OK ] GRPO policy converged (KL 0.021)', 'ok'],
    ['[ OK ] handshake with api.github.com', 'ok'],
    ['>> ACCESS GRANTED.', 'ok'],
  ];
  let bootDone = false;
  const finishBoot = () => {
    if (bootDone) return;
    bootDone = true;
    boot.classList.add('done');
    document.body.classList.add('booted');
    startTyped();
  };
  const alreadyBooted = sessionStorage.getItem('ak-booted');
  if (alreadyBooted || reduced) {
    finishBoot();
  } else {
    let i = 0;
    const step = () => {
      if (bootDone) return;
      if (i < BOOT_LINES.length) {
        const [txt, cls] = BOOT_LINES[i++];
        const span = document.createElement('span');
        span.className = cls; span.textContent = txt + '\n';
        bootLog.appendChild(span);
        bootFill.style.width = (i / BOOT_LINES.length * 100) + '%';
        setTimeout(step, 90 + Math.random() * 220);
      } else {
        setTimeout(finishBoot, 500);
      }
    };
    step();
    sessionStorage.setItem('ak-booted', '1');
  }
  $('#boot-skip').addEventListener('click', finishBoot);
  boot.addEventListener('keydown', e => { if (e.key === 'Escape') finishBoot(); });
  setTimeout(finishBoot, 6500); // hard cap

  /* ---------- neural network canvas ---------- */
  const canvas = $('#net'), ctx = canvas.getContext('2d');
  let W, H, nodes = [], mouse = { x: -9999, y: -9999 }, dpr = Math.min(devicePixelRatio || 1, 2);
  const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  let col1 = cssVar('--c1'), col2 = cssVar('--c2');
  const hexToRgb = (h) => {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map(x => x + x).join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  let rgb1 = hexToRgb(col1), rgb2 = hexToRgb(col2);
  const refreshColors = () => { col1 = cssVar('--c1'); col2 = cssVar('--c2'); rgb1 = hexToRgb(col1); rgb2 = hexToRgb(col2); };
  new MutationObserver(refreshColors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });

  const resize = () => {
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(140, Math.floor((W * H) / 14000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
      r: 1 + Math.random() * 1.6, phase: Math.random() * Math.PI * 2,
    }));
  };
  resize();
  addEventListener('resize', resize);
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });

  // signal pulses that travel along edges
  const pulses = [];
  let frames = 0, lastFps = performance.now(), fps = 0;
  const fpsEl = $('#hud-fps');
  const LINK = 130;
  let paused = false;
  document.addEventListener('visibilitychange', () => { paused = document.hidden; });

  function draw(t) {
    requestAnimationFrame(draw);
    if (paused) return;
    frames++;
    if (t - lastFps > 1000) { fps = frames; frames = 0; lastFps = t; fpsEl.textContent = `${fps} FPS`; }
    ctx.clearRect(0, 0, W, H);

    const scrollY = window.scrollY;
    const drift = scrollY * 0.00015;

    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy + Math.sin(t * .0006 + n.phase) * .05;
      // mouse repulsion
      const dx = n.x - mouse.x, dy = n.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < 22000) { const f = (1 - d2 / 22000) * .8; n.x += dx / Math.sqrt(d2 + 1) * f; n.y += dy / Math.sqrt(d2 + 1) * f; }
      if (n.x < -20) n.x = W + 20; else if (n.x > W + 20) n.x = -20;
      if (n.y < -20) n.y = H + 20; else if (n.y > H + 20) n.y = -20;
    }

    // edges
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
        if (d < LINK) {
          const alpha = (1 - d / LINK) * .35;
          const nearMouse = Math.hypot((a.x + b.x) / 2 - mouse.x, (a.y + b.y) / 2 - mouse.y) < 180;
          const c = nearMouse ? rgb2 : rgb1;
          ctx.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${alpha + (nearMouse ? .25 : 0)})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          if (Math.random() < 0.0006 && pulses.length < 24) pulses.push({ a, b, p: 0, s: .01 + Math.random() * .02 });
        }
      }
    }

    // pulses
    for (let k = pulses.length - 1; k >= 0; k--) {
      const q = pulses[k]; q.p += q.s;
      if (q.p >= 1) { pulses.splice(k, 1); continue; }
      const x = q.a.x + (q.b.x - q.a.x) * q.p, y = q.a.y + (q.b.y - q.a.y) * q.p;
      ctx.fillStyle = `rgba(${rgb2[0]},${rgb2[1]},${rgb2[2]},.95)`;
      ctx.shadowColor = col2; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    }

    // nodes
    for (const n of nodes) {
      const near = Math.hypot(n.x - mouse.x, n.y - mouse.y) < 160;
      const c = near ? rgb2 : rgb1;
      ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${near ? .95 : .6})`;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r + (near ? 1 : 0), 0, Math.PI * 2); ctx.fill();
    }

    // subtle parallax shift with scroll
    canvas.style.transform = `translateY(${-drift * 200}px)`;
  }
  if (!reduced) requestAnimationFrame(draw); else fpsEl.textContent = 'STATIC';

  /* ---------- custom cursor ---------- */
  const cur = $('#cursor'), curLabel = $('.cursor__label');
  let cx = -100, cy = -100, tx = -100, ty = -100;
  addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; }, { passive: true });
  addEventListener('pointerdown', () => cur.classList.add('down'));
  addEventListener('pointerup', () => cur.classList.remove('down'));
  const curLoop = () => {
    cx += (tx - cx) * .35; cy += (ty - cy) * .35;
    cur.style.transform = `translate(${cx}px, ${cy}px)`;
    requestAnimationFrame(curLoop);
  };
  curLoop();
  document.addEventListener('pointerover', e => {
    const el = e.target.closest('[data-cursor], a, button, input, .shard, .chip');
    if (el) {
      cur.classList.add('hover');
      curLabel.textContent = el.dataset.cursor || (el.tagName === 'INPUT' ? 'TYPE' : el.classList.contains('shard') ? 'DECRYPT' : 'SELECT');
    } else cur.classList.remove('hover');
  });

  /* ---------- HUD clock + scroll ---------- */
  const clockEl = $('#hud-clock'), scrEl = $('#hud-scroll'), nav = $('#nav');
  setInterval(() => { clockEl.textContent = new Date().toTimeString().slice(0, 8); }, 1000);
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const pct = max > 0 ? Math.round(scrollY / max * 100) : 0;
    scrEl.textContent = `SCR ${String(pct).padStart(3, '0')}%`;
    nav.classList.toggle('scrolled', scrollY > 40);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- nav: mobile menu + active link ---------- */
  const links = $('.nav__links'), burger = $('#menu-btn');
  burger.addEventListener('click', () => links.classList.toggle('open'));
  links.addEventListener('click', e => { if (e.target.closest('a')) links.classList.remove('open'); });
  const navAnchors = $$('.nav__links a');
  const secObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  $$('main section[id]').forEach(s => secObs.observe(s));

  /* ---------- reveal on scroll ---------- */
  const revObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add('in');
        revObs.unobserve(en.target);
        // trigger per-section effects
        if (en.target.classList.contains('aug-group')) animateAugs(en.target);
        if (en.target.classList.contains('shard')) decryptAll(en.target);
      }
    });
  }, { threshold: .15 });
  $$('.reveal').forEach(el => revObs.observe(el));
  // Fallback: some embedded/emulated viewports never fire IntersectionObserver.
  const revealFallback = () => {
    $$('.reveal:not(.in)').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * 0.92 && r.bottom > 0) {
        el.classList.add('in'); revObs.unobserve(el);
        if (el.classList.contains('aug-group')) animateAugs(el);
        if (el.classList.contains('shard')) decryptAll(el);
      }
    });
  };
  addEventListener('scroll', revealFallback, { passive: true });
  addEventListener('resize', revealFallback);
  setTimeout(revealFallback, 800);

  /* ---------- stat counters ---------- */
  const statObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      statObs.unobserve(en.target);
      const el = en.target, target = +el.dataset.count, dur = 1200, t0 = performance.now();
      const run = (t) => {
        const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * e);
        if (p < 1) requestAnimationFrame(run);
      };
      requestAnimationFrame(run);
    });
  }, { threshold: .5 });
  $$('.stat__n').forEach(el => statObs.observe(el));
  setTimeout(() => $$('.stat__n').forEach(el => { if (el.textContent === '0' && el.getBoundingClientRect().top < innerHeight) el.textContent = el.dataset.count; }), 4000);

  /* ---------- augment bars ---------- */
  function animateAugs(group) {
    $$('.aug', group).forEach((aug, i) => {
      const lvl = +aug.dataset.level, bar = $('.aug__bar i', aug), pct = $('.aug__pct', aug);
      setTimeout(() => {
        bar.style.width = lvl + '%';
        const t0 = performance.now();
        const run = (t) => {
          const p = Math.min(1, (t - t0) / 1200);
          pct.textContent = Math.round(lvl * (1 - Math.pow(1 - p, 3))) + '%';
          if (p < 1) requestAnimationFrame(run);
        };
        requestAnimationFrame(run);
      }, i * 90);
    });
  }

  /* ---------- decrypt / scramble text ---------- */
  const GLYPHS = '!<>-_\\/[]{}—=+*^?#░▒▓█01アイウエオカキクケコ';
  const scrambling = new WeakSet();
  function scramble(el, duration = 700) {
    if (scrambling.has(el) || reduced) return;
    scrambling.add(el);
    const target = el.dataset.text || el.textContent;
    const len = target.length, t0 = performance.now();
    el.classList.add('scrambling');
    const run = (t) => {
      const p = Math.min(1, (t - t0) / duration);
      const reveal = Math.floor(p * len);
      let out = '';
      for (let i = 0; i < len; i++) {
        const ch = target[i];
        if (i < reveal || ch === ' ' || ch === '\n') out += ch;
        else out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(run);
      else { el.textContent = target; el.classList.remove('scrambling'); scrambling.delete(el); }
    };
    requestAnimationFrame(run);
  }
  function decryptAll(shard) { $$('.decrypt', shard).forEach((el, i) => setTimeout(() => scramble(el, 600 + i * 300), i * 120)); }
  $$('.shard').forEach(sh => sh.addEventListener('pointerenter', () => decryptAll(sh)));

  /* ---------- tilt + glare ---------- */
  if (!reduced && matchMedia('(hover: hover)').matches) {
    $$('[data-tilt]').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.transform = `rotateY(${(px - .5) * 10}deg) rotateX(${(.5 - py) * 10}deg) translateZ(6px)`;
        card.style.setProperty('--mx', px * 100 + '%'); card.style.setProperty('--my', py * 100 + '%');
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  /* ---------- GitHub live feed ---------- */
  const feed = $('#gh-feed');
  const ago = (iso) => {
    const s = (Date.now() - new Date(iso)) / 1000;
    if (s < 3600) return `${Math.max(1, Math.floor(s / 60))}m ago`;
    if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
    if (s < 86400 * 30) return `${Math.floor(s / 86400)}d ago`;
    return `${Math.floor(s / (86400 * 30))}mo ago`;
  };
  fetch(`https://api.github.com/users/${GH_USER}/repos?sort=pushed&per_page=6`)
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(repos => {
      feed.innerHTML = '';
      repos.filter(r => !r.fork).slice(0, 6).forEach(r => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = r.html_url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = r.name; a.dataset.cursor = 'JACK IN';
        const meta = document.createElement('span');
        meta.className = 'feed__meta';
        meta.innerHTML = `${r.language ? `<span class="lang">${r.language}</span> · ` : ''}${ago(r.pushed_at)}`;
        li.append(a, meta); feed.appendChild(li);
      });
      if (!feed.children.length) feed.innerHTML = '<li class="dim">no public activity</li>';
    })
    .catch(() => { feed.innerHTML = '<li class="dim">uplink rate-limited — <a href="https://github.com/' + GH_USER + '" target="_blank" rel="noopener">view on GitHub ↗</a></li>'; });

  /* ---------- terminal ---------- */
  const out = $('#term-out'), form = $('#term-form'), input = $('#term-input');
  const history = []; let hIdx = -1;
  const esc = (s) => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const print = (html, cls = '') => {
    const d = document.createElement('div'); if (cls) d.className = cls; d.innerHTML = html; out.appendChild(d);
    out.scrollTop = out.scrollHeight;
  };
  const PROJECTS = [
    ['code-repair-rl', 'RL post-training of a code LLM w/ verifiable rewards', 'https://github.com/Anirudh-Ka/code-repair-rl'],
    ['LeagueTST', 'GRPO-trained LLM architect for PatchTST forecasters', null],
    ['text2sql-rl', 'execution-verified text-to-SQL RL environment', null],
    ['PINN-Pipe-Network-Pressure', 'physics-informed NN w/ Navier–Stokes in the loss', 'https://github.com/Anirudh-Ka/PINN-Pipe-Network-Pressure'],
    ['np_bayes_irl', 'nonparametric Bayesian IRL, parallel Gibbs', 'https://github.com/Anirudh-Ka/np_bayes_irl'],
    ['Grid-Navigation-using-MaxEnt-IRL', 'MaxEnt inverse RL navigation', 'https://github.com/Anirudh-Ka/Grid-Navigation-using-MaxEnt-IRL'],
    ['wholesale-po-pipeline', 'AI purchase-order validation (FastAPI + Claude + n8n)', 'https://github.com/Anirudh-Ka/wholesale-po-pipeline'],
  ];
  const CMDS = {
    help: () => print(
`<span class="hl">available commands</span>
  <span class="cmd">whoami</span>      profile summary
  <span class="cmd">projects</span>    list data shards
  <span class="cmd">open</span> &lt;n&gt;    open project n on GitHub
  <span class="cmd">skills</span>      print the loadout
  <span class="cmd">contact</span>     uplink channels
  <span class="cmd">neofetch</span>    system info
  <span class="cmd">theme</span> &lt;x&gt;   netrunner | neon | amber | toxic | ice
  <span class="cmd">train</span>       simulate a GRPO step
  <span class="cmd">matrix</span>      ...
  <span class="cmd">clear</span>       clear terminal
<span class="dim">tip: ↑/↓ for history.</span>`),
    whoami: () => print(`<span class="ok">anirudh</span> — Machine Learning grad student at the University of Maryland.\nI train LLMs with reinforcement learning against rewards that can't be faked.\nBackground: inverse RL, Bayesian inference, physics-informed deep learning.`),
    projects: () => print(PROJECTS.map(([n, d, u], i) => `  <span class="hl">[${i + 1}]</span> <span class="cmd">${n.padEnd(34)}</span><span class="dim">${d}</span>${u ? '' : ' <span class="dim">(private/wip)</span>'}`).join('\n')),
    open: (arg) => {
      const i = parseInt(arg, 10) - 1, p = PROJECTS[i];
      if (!p) return print(`open: usage: open &lt;1-${PROJECTS.length}&gt;`, 'err');
      if (!p[2]) return print(`${p[0]}: repository is private or pre-publication. ask me about it.`, 'err');
      print(`opening <a href="${p[2]}" target="_blank" rel="noopener">${p[2]}</a> …`);
      window.open(p[2], '_blank', 'noopener');
    },
    skills: () => print(`<span class="hl">core:</span>    RL (GRPO/PPO/IRL) · LLM post-training · PyTorch · Bayesian/MCMC · PINNs · time-series
<span class="hl">systems:</span> Python · RL env design · reward hardening · Modal/Kaggle · FastAPI · SQLite · MLX · Claude API`),
    contact: () => print(`<span class="hl">github</span>    <a href="https://github.com/${GH_USER}" target="_blank" rel="noopener">github.com/${GH_USER}</a>
<span class="hl">linkedin</span>  see UPLINK section
<span class="hl">email</span>     see UPLINK section`),
    neofetch: () => print(
`<span class="cmd">        ▲        </span> <span class="hl">anirudh</span>@<span class="hl">umd</span>
<span class="cmd">       ▲ ▲       </span> ------------------
<span class="cmd">      ▲   ▲      </span> <span class="hl">OS:</span>      Human 1.0 (grad-student kernel)
<span class="cmd">     ▲ ▲ ▲ ▲     </span> <span class="hl">Host:</span>    University of Maryland
<span class="cmd">    ▲       ▲    </span> <span class="hl">Shell:</span>   zsh + uv
<span class="cmd">   ▲ ▲     ▲ ▲   </span> <span class="hl">GPU:</span>     Apple Silicon (local) / Modal (remote)
<span class="cmd">  ▲   ▲   ▲   ▲  </span> <span class="hl">Memory:</span>  papers, mostly
<span class="cmd"> ▲ ▲ ▲ ▲ ▲ ▲ ▲ ▲ </span> <span class="hl">Uptime:</span>  ${Math.floor(performance.now() / 1000)}s on this page`),
    theme: (arg) => {
      if (!THEMES.includes(arg)) return print(`theme: choose one of ${THEMES.join(' | ')}`, 'err');
      theme = arg; applyTheme(arg); print(`palette → <span class="ok">${arg}</span>`);
    },
    train: async () => {
      print('<span class="dim">loading policy… sampling 8 rollouts…</span>');
      const kl = (0.01 + Math.random() * 0.03).toFixed(3);
      const rewards = Array.from({ length: 8 }, () => (Math.random() * 2 - 1).toFixed(2));
      await new Promise(r => setTimeout(r, 500));
      print(`rewards: [${rewards.join(', ')}]`);
      await new Promise(r => setTimeout(r, 400));
      print(`group-normalized advantages computed · KL=${kl} · clip=0.2`);
      await new Promise(r => setTimeout(r, 400));
      print(`<span class="ok">step complete.</span> reward hacking detected: <span class="hl">0</span>  (this time)`);
    },
    matrix: () => { print('<span class="ok">wake up, neo…</span>'); matrixRain(); },
    overclock: () => { toggleOverclock(); print(document.documentElement.classList.contains('overclock') ? '<span class="err">OVERCLOCK ENGAGED</span>' : 'overclock disengaged'); },
    sudo: () => print(`anirudh is not in the sudoers file. This incident will be reported.`, 'err'),
    ls: () => print(`dossier/  shards/  skills/  logs/  uplink/  <span class="dim">.secrets/</span>`),
    cat: (a) => print(a === '.secrets/' || a === '.secrets' ? 'cat: .secrets/: Is a directory. nice try.' : `cat: ${esc(a || '')}: No such file`, 'err'),
    cd: (a) => { const id = (a || '').replace(/[^a-z]/gi, ''); const el = document.getElementById(id); if (el) { el.scrollIntoView({ behavior: 'smooth' }); print(`→ ${id}`); } else print(`cd: no such section: ${esc(a || '')}`, 'err'); },
    clear: () => { out.innerHTML = ''; },
    exit: () => print('there is no exit. only scroll.', 'dim'),
    echo: (a) => print(esc(a || '')),
    date: () => print(new Date().toString()),
    pwd: () => print('/home/anirudh/portfolio'),
    rm: () => print('rm: permission denied. the portfolio persists.', 'err'),
  };
  CMDS.man = CMDS.help; CMDS['?'] = CMDS.help; CMDS.about = CMDS.whoami;

  print(`<span class="dim">AK-OS portfolio shell. type <span class="hl">help</span> to begin.</span>`);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const raw = input.value.trim(); input.value = '';
    if (!raw) return;
    history.unshift(raw); hIdx = -1;
    print(`<span class="ok">anirudh@umd:~$</span> ${esc(raw)}`);
    const [cmd, ...rest] = raw.split(/\s+/);
    const fn = CMDS[cmd.toLowerCase()];
    if (fn) fn(rest.join(' '));
    else print(`${esc(cmd)}: command not found. try <span class="hl">help</span>.`, 'err');
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp') { e.preventDefault(); hIdx = Math.min(history.length - 1, hIdx + 1); input.value = history[hIdx] || ''; }
    if (e.key === 'ArrowDown') { e.preventDefault(); hIdx = Math.max(-1, hIdx - 1); input.value = hIdx === -1 ? '' : history[hIdx]; }
  });
  $('#term').addEventListener('click', () => input.focus());

  /* ---------- matrix rain easter egg ---------- */
  function matrixRain() {
    const c = document.createElement('canvas');
    Object.assign(c.style, { position: 'fixed', inset: 0, zIndex: 1500, pointerEvents: 'none' });
    c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
    const g = c.getContext('2d'), cols = Math.floor(c.width / 16), drops = Array(cols).fill(0).map(() => Math.random() * -50);
    const chars = 'アイウエオカキクケコサシスセソタチツテト0123456789';
    let frames = 0;
    const tick = () => {
      g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = col1; g.font = '14px monospace';
      drops.forEach((y, i) => { g.fillText(chars[(Math.random() * chars.length) | 0], i * 16, y * 16); drops[i] = y * 16 > c.height && Math.random() > .975 ? 0 : y + 1; });
      if (++frames < 240) requestAnimationFrame(tick); else { c.style.transition = 'opacity 1s'; c.style.opacity = 0; setTimeout(() => c.remove(), 1000); }
    };
    tick();
  }

  /* ---------- konami → overclock ---------- */
  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let kpos = 0;
  function toggleOverclock() {
    const on = document.documentElement.classList.toggle('overclock');
    toast(on ? '⚠ OVERCLOCK ENGAGED — thermal limits disabled' : 'OVERCLOCK DISENGAGED', 3000);
  }
  addEventListener('keydown', e => {
    if (e.target === input) return;
    kpos = e.key === KONAMI[kpos] ? kpos + 1 : (e.key === KONAMI[0] ? 1 : 0);
    if (kpos === KONAMI.length) { kpos = 0; toggleOverclock(); }
  });


  /* ---------- biometric waveform ---------- */
  const bw = $('#bio-wave');
  if (bw && !reduced) {
    const g = bw.getContext('2d'); const BW = bw.width, BH = bw.height;
    const linkEl = $('#bio-link'), sigEl = $('#bio-sig');
    let bx = 0; const pts = new Array(BW).fill(BH / 2);
    const bioTick = (t) => {
      requestAnimationFrame(bioTick);
      if (paused) return;
      // ECG-ish: baseline + periodic spike + noise
      const phase = (t / 900) % 1;
      let y = BH / 2 + Math.sin(t / 120) * 2 + (Math.random() - .5) * 3;
      if (phase > .42 && phase < .46) y -= (phase - .42) / .04 * 22;
      else if (phase >= .46 && phase < .52) y += 18 - (phase - .46) / .06 * 36;
      else if (phase > .6 && phase < .7) y -= Math.sin((phase - .6) / .1 * Math.PI) * 6;
      pts[bx] = y; bx = (bx + 2) % BW;
      g.clearRect(0, 0, BW, BH);
      g.strokeStyle = col1; g.lineWidth = 1.5; g.shadowColor = col1; g.shadowBlur = 6;
      g.beginPath();
      for (let i = 0; i < BW; i++) { const k = (bx + i) % BW; const px = i; const py = pts[k]; i ? g.lineTo(px, py) : g.moveTo(px, py); }
      g.stroke(); g.shadowBlur = 0;
      g.fillStyle = col1; g.fillRect(BW - 2, pts[(bx - 2 + BW) % BW] - 1, 3, 3);
      if ((t | 0) % 1400 < 20) { linkEl.textContent = (96 + Math.random() * 3.9).toFixed(1) + '%'; sigEl.textContent = `-${(38 + Math.random() * 9) | 0} dBm`; }
    };
    requestAnimationFrame(bioTick);
  }

  /* ---------- hex dump margin ---------- */
  const hd = $('#hexdump');
  if (hd) {
    const hex = () => (Math.random() * 256 | 0).toString(16).padStart(2, '0');
    const line = (addr) => `${addr.toString(16).padStart(4, '0')}  ${Array.from({ length: 4 }, hex).join(' ')}`;
    let addr = 0x4a00;
    const lines = Array.from({ length: 28 }, () => line(addr += 4));
    hd.textContent = lines.join('\n');
    if (!reduced) setInterval(() => { lines.shift(); lines.push(line(addr += 4)); hd.textContent = lines.join('\n'); }, 160);
  }

  /* ---------- random glitch pulses ---------- */
  if (!reduced) {
    const pulse = () => {
      document.body.classList.add('glitching');
      setTimeout(() => document.body.classList.remove('glitching'), 220);
      setTimeout(pulse, 5000 + Math.random() * 9000);
    };
    setTimeout(pulse, 4000);
  }

  /* ---------- misc ---------- */
  $('#year').textContent = new Date().getFullYear();
  // Console calling card for the curious
  console.log('%c▲ ANIRUDH.KATUPILLA %c// you found the console. try the Konami code or type `matrix` in the terminal.', 'color:#00f0ff;font-weight:bold;font-size:16px', 'color:#7f93a6');
})();
