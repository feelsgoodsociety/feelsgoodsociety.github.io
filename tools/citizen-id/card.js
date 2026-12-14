// Feels Good Citizen ID card maker. Runs in the browser only: nothing is uploaded or stored.
(() => {
  const W = 1200, H = 760;
  const cv = document.getElementById('card');
  const ctx = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  const ids = ['seed', 'cult', 'rank', 'since', 'job', 'fav', 'motto'];
  const st = { theme: 'day', img: null, zoom: 1, ox: 0, oy: 0 };
  const PH = { x: 56, y: 176, w: 352, h: 440, r: 26 }; // photo box

  const logo = new Image();
  logo.src = '/assets/logo-256.png';
  logo.onload = draw;

  const THEMES = {
    day: {
      bg: ['#ffffff', '#eaf1ff'], band: ['#1e6bff', '#3a52d9', '#6a3fb8', '#c2338a'],
      ink: '#141b33', mute: '#5a6688', accent: '#1e6bff', pink: '#d42a83',
      chip: '#eef3ff', line: '#d6e0f5', pattern: 'rgba(30,107,255,0.07)'
    },
    night: {
      bg: ['#241c4f', '#120e26'], band: ['#3a1f7a', '#6a3fb8', '#c2338a', '#ff6fb5'],
      ink: '#f6f2ff', mute: '#bdb2e0', accent: '#8fb6ff', pink: '#ff8cc6',
      chip: '#2c2360', line: '#3e3478', pattern: 'rgba(255,140,198,0.08)'
    }
  };

  function val(id) { return ($(id).value || '').trim(); }

  // Small stable hash for the made-up ID number and barcode.
  function hash(s) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  function idNumber(seed, cult) {
    const a = hash((seed + '|' + cult).toLowerCase()), b = hash((cult + '#' + seed).toLowerCase());
    const n = x => (x % 10000).toString().padStart(4, '0');
    return 'FGS-' + n(a) + '-' + n(b);
  }

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function fit(text, font, size, maxW, min = 16) {
    let s = size;
    do { ctx.font = font.replace('{s}', s); s -= 2; } while (ctx.measureText(text).width > maxW && s > min);
    return ctx.font;
  }
  function grad(x0, y0, x1, y1, stops) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
    return g;
  }

  function sprout(cx, cy, s, color) {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.quadraticCurveTo(1, 2, 0, -4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -2); ctx.quadraticCurveTo(-16, -4, -16, -16); ctx.quadraticCurveTo(-3, -16, 0, -2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -4); ctx.quadraticCurveTo(14, -6, 15, -18); ctx.quadraticCurveTo(2, -18, 0, -4); ctx.fill();
    ctx.restore();
  }

  function drawPhoto(t) {
    const { x, y, w, h, r } = PH;
    ctx.save();
    ctx.shadowColor = 'rgba(30,20,80,0.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
    rr(x - 7, y - 7, w + 14, h + 14, r + 6); ctx.fillStyle = grad(x, y, x + w, y + h, [t.accent, t.pink]); ctx.fill();
    ctx.restore();
    ctx.save(); rr(x, y, w, h, r); ctx.clip();
    if (st.img) {
      const im = st.img, sc = Math.max(w / im.width, h / im.height) * st.zoom;
      const dw = im.width * sc, dh = im.height * sc;
      const mx = (dw - w) / 2, my = (dh - h) / 2;
      st.ox = Math.max(-mx, Math.min(mx, st.ox)); st.oy = Math.max(-my, Math.min(my, st.oy));
      ctx.drawImage(im, x + (w - dw) / 2 + st.ox, y + (h - dh) / 2 + st.oy, dw, dh);
    } else {
      ctx.fillStyle = grad(x, y, x + w, y + h, st.theme === 'day' ? ['#dbe7ff', '#ffd9ec'] : ['#3a2d7a', '#7a2f6a']);
      ctx.fillRect(x, y, w, h);
      sprout(x + w / 2, y + h / 2 - 10, 6, st.theme === 'day' ? 'rgba(30,107,255,0.55)' : 'rgba(255,140,198,0.7)');
      ctx.fillStyle = t.mute; ctx.font = '700 22px Nunito'; ctx.textAlign = 'center';
      ctx.fillText('Add your seedling here', x + w / 2, y + h - 40); ctx.textAlign = 'left';
    }
    ctx.restore();
  }

  function stamp(cx, cy, t) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.22); ctx.scale(0.8, 0.8); ctx.globalAlpha = 0.85;
    ctx.strokeStyle = t.pink; ctx.fillStyle = t.pink; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 64, 0, Math.PI * 2); ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 26px "Baloo 2"'; ctx.fillText('APPROVED', 0, -4);
    ctx.font = '800 15px Nunito'; ctx.fillText('♥ FEELS GOOD ♥', 0, 24);
    ctx.font = '800 13px Nunito'; ctx.fillText('SOCIETY', 0, -32);
    ctx.restore();
  }

  function barcode(x, y, w, h, seed, color) {
    let n = hash(seed) || 1, px = x;
    ctx.fillStyle = color;
    while (px < x + w) {
      n = (Math.imul(n, 1103515245) + 12345) >>> 0;
      const bw = 2 + ((n >>> 16) % 4), gap = 2 + ((n >>> 20) % 3);
      if (px + bw > x + w) break;
      ctx.fillRect(px, y, bw, h); px += bw + gap;
    }
  }

  function draw() {
    const t = THEMES[st.theme];
    const seed = val('seed') || 'Your Seedling', cult = val('cult') || 'your name';
    const rank = val('rank'), id = idNumber(val('seed'), val('cult'));
    ctx.clearRect(0, 0, W, H);

    // Card body
    ctx.save(); rr(0, 0, W, H, 40); ctx.clip();
    ctx.fillStyle = grad(0, 0, W * 0.4, H, t.bg); ctx.fillRect(0, 0, W, H);
    // Sprout + heart pattern
    ctx.fillStyle = t.pattern; ctx.font = '700 26px Nunito'; ctx.textAlign = 'center';
    for (let r = 0, yy = 170; yy < H + 30; r++, yy += 56)
      for (let xx = (r % 2) * 40; xx < W + 40; xx += 80)
        if ((r + xx / 40) % 3 === 0) sprout(xx, yy, 1.1, t.pattern); else ctx.fillText('♥', xx, yy);
    ctx.textAlign = 'left';
    // Shimmer stripe
    const sh = ctx.createLinearGradient(W * 0.45, 0, W * 0.85, H);
    sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, st.theme === 'day' ? 'rgba(255,170,215,0.18)' : 'rgba(143,182,255,0.12)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sh; ctx.fillRect(0, 130, W, H);

    // Header band
    ctx.fillStyle = grad(0, 0, W, 130, t.band); ctx.fillRect(0, 0, W, 130);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 130); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath(); ctx.arc(W - 120, -40, 160, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(W - 300, 150, 90, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (logo.complete && logo.naturalWidth) {
      ctx.save(); ctx.beginPath(); ctx.arc(102, 65, 46, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
      ctx.beginPath(); ctx.arc(102, 65, 42, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(logo, 60, 23, 84, 84); ctx.restore();
    }
    ctx.fillStyle = '#fff';
    ctx.font = '800 50px "Baloo 2"'; ctx.fillText('FEELS GOOD SOCIETY', 170, 70);
    ctx.font = '800 21px Nunito'; ctx.globalAlpha = 0.92;
    ctx.fillText('OFFICIAL CITIZEN ID  ·  SEED', 172, 104); ctx.globalAlpha = 1;
    // Rank pill
    ctx.font = '800 26px Nunito';
    const pw = ctx.measureText(rank).width + 64;
    rr(W - 56 - pw, 42, pw, 48, 24); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.fillStyle = t.pink; sprout(W - 56 - pw + 28, 70, 0.9, t.pink);
    ctx.fillStyle = '#c2338a'; ctx.fillText(rank, W - 56 - pw + 46, 75);
    ctx.restore();

    drawPhoto(t);

    // Fields
    const fx = 456, fw = W - fx - 56;
    const label = (txt, x, y) => { ctx.fillStyle = t.mute; ctx.font = '800 17px Nunito'; ctx.fillText(txt.split('').join(String.fromCharCode(8202)), x, y); };
    label('SEEDLING', fx, 204);
    ctx.fillStyle = t.ink; ctx.font = fit(seed, '800 {s}px "Baloo 2"', 76, fw - 10, 30);
    ctx.fillText(seed, fx, 274);
    label('CULTIVATOR', fx, 322);
    ctx.fillStyle = t.accent; ctx.font = fit(cult, '800 {s}px Nunito', 36, fw, 18);
    ctx.fillText(cult, fx, 360);

    const extra = [['PROFESSION', val('job')], ['CITIZEN SINCE', val('since')], ['FAVORITE THING', val('fav')], ['ID NUMBER', id]].filter(e => e[1]);
    const cw = (fw - 20) / 2;
    extra.forEach(([k, v], i) => {
      const cx = fx + (i % 2) * (cw + 20), cy = 384 + Math.floor(i / 2) * 84;
      rr(cx, cy, cw, 70, 16); ctx.fillStyle = t.chip; ctx.fill();
      ctx.strokeStyle = t.line; ctx.lineWidth = 2; ctx.stroke();
      label(k, cx + 18, cy + 27);
      ctx.fillStyle = t.ink; ctx.font = fit(v, (k === 'ID NUMBER' ? '800 {s}px ui-monospace, Menlo, monospace' : '800 {s}px Nunito'), 26, cw - 36, 14);
      ctx.fillText(v, cx + 18, cy + 57);
    });

    const motto = val('motto');
    const my = 384 + Math.ceil(extra.length / 2) * 84 + 44;
    if (motto) {
      ctx.fillStyle = t.pink;
      ctx.font = fit('“' + motto + '”', '700 {s}px Caveat', 40, fw, 20);
      ctx.fillText('“' + motto + '”', fx, Math.min(my, 640));
    }

    // Bottom strip: signature + barcode
    const by = 668;
    ctx.strokeStyle = t.line; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(56, by + 34); ctx.lineTo(560, by + 34); ctx.stroke();
    ctx.fillStyle = t.ink; ctx.font = fit(cult, '700 {s}px Caveat', 46, 480, 20);
    ctx.fillText(cult, 70, by + 26);
    label('CULTIVATOR SIGNATURE', 56, by + 60);
    barcode(W - 56 - 330, by - 6, 330, 44, id, t.ink);
    ctx.fillStyle = t.mute; ctx.font = '700 15px Nunito'; ctx.textAlign = 'right';
    ctx.fillText('feelsgoodsociety.github.io  ·  just for fun, not an official SEED document', W - 56, by + 60);
    ctx.textAlign = 'left';

    stamp(PH.x + PH.w - 28, PH.y + 34, t);

    // Border
    ctx.save(); rr(3, 3, W - 6, H - 6, 38); ctx.lineWidth = 6;
    ctx.strokeStyle = grad(0, 0, W, H, [t.accent, t.pink]); ctx.stroke(); ctx.restore();
  }

  // Inputs
  ids.forEach(i => $(i).addEventListener('input', draw));
  $('theme').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    st.theme = b.dataset.v;
    $('theme').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    draw();
  });
  $('zoom').addEventListener('input', e => { st.zoom = +e.target.value; draw(); });

  // Picture: file picker, drag and drop, paste
  function loadFile(f) {
    if (!f || !f.type.startsWith('image/')) return;
    const url = URL.createObjectURL(f), im = new Image();
    im.onload = () => { st.img = im; st.zoom = 1; st.ox = st.oy = 0; $('zoom').value = 1; draw(); URL.revokeObjectURL(url); };
    im.src = url;
  }
  const drop = $('drop');
  drop.addEventListener('click', () => $('file').click());
  drop.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('file').click(); } });
  $('file').addEventListener('change', e => loadFile(e.target.files[0]));
  ['dragover', 'dragenter'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', e => loadFile(e.dataTransfer.files[0]));
  document.addEventListener('paste', e => {
    const it = [...(e.clipboardData?.items || [])].find(i => i.type.startsWith('image/'));
    if (it) loadFile(it.getAsFile());
  });

  // Drag the picture inside the photo box
  let drag = null;
  cv.addEventListener('pointerdown', e => {
    if (!st.img) return;
    drag = { x: e.clientX, y: e.clientY, ox: st.ox, oy: st.oy }; cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener('pointermove', e => {
    if (!drag) return;
    const k = W / cv.clientWidth;
    st.ox = drag.ox + (e.clientX - drag.x) * k; st.oy = drag.oy + (e.clientY - drag.y) * k; draw();
  });
  ['pointerup', 'pointercancel'].forEach(ev => cv.addEventListener(ev, () => { drag = null; }));
  cv.addEventListener('wheel', e => {
    if (!st.img) return; e.preventDefault();
    st.zoom = Math.max(1, Math.min(4, st.zoom * (e.deltaY < 0 ? 1.06 : 1 / 1.06))); $('zoom').value = st.zoom; draw();
  }, { passive: false });

  // Download + copy
  const fname = () => 'Feels Good Citizen ID - ' + ((val('seed') || 'seedling').replace(/[\\/:*?"<>|]+/g, '')) + '.png';
  const say = m => { $('msg').textContent = m; setTimeout(() => { if ($('msg').textContent === m) $('msg').textContent = ''; }, 4000); };
  $('dl').addEventListener('click', () => cv.toBlob(b => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fname();
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    say('Downloaded! Post it in Discord.');
  }, 'image/png'));
  $('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': new Promise(r => cv.toBlob(r, 'image/png')) })]);
      say('Copied! Paste it straight into Discord.');
    } catch (err) { say('Your browser blocked copying. Use Download instead.'); }
  });

  draw();
  Promise.all(['800 50px "Baloo 2"', '800 20px Nunito', '700 40px Caveat'].map(f => document.fonts.load(f))).then(draw, draw);
  document.fonts.ready.then(draw);
})();
