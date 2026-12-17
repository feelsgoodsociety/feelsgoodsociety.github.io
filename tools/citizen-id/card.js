// Feels Good Citizen ID card maker. Runs in the browser only: nothing is uploaded or stored.
(() => {
  const W = 1200, H = 760;
  const cv = document.getElementById('card');
  const ctx = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  const ids = ['seed', 'cult', 'rank', 'traits', 'qlabel', 'motto', 'k1', 'c1', 'v1', 'k2', 'c2', 'v2', 'k3', 'c3', 'v3', 'k4', 'c4', 'v4'];
  const st = { theme: 'day', img: null, zoom: 1, ox: 0, oy: 0, rot: 0, id: '' };
  const PH = { x: 56, y: 176, w: 352, h: 440, r: 26 }; // photo box

  const logo = new Image();
  logo.src = '/assets/logo-256.png';
  logo.onload = draw;

  // [bg1, bg2], [band stops], ink, mute, accent, pink (stamp + quote), chip, line, pattern, [empty photo], dark?
  const T = (bg, band, ink, mute, accent, pink, chip, line, pattern, ph, dark) => ({ bg, band, ink, mute, accent, pink, chip, line, pattern, ph, dark });
  const THEMES = {
    day: T(['#ffffff', '#eaf1ff'], ['#1e6bff', '#3a52d9', '#6a3fb8', '#c2338a'], '#141b33', '#5a6688', '#1e6bff', '#d42a83', '#eef3ff', '#d6e0f5', 'rgba(30,107,255,0.07)', ['#dbe7ff', '#ffd9ec']),
    night: T(['#241c4f', '#120e26'], ['#3a1f7a', '#6a3fb8', '#c2338a', '#ff6fb5'], '#f6f2ff', '#bdb2e0', '#8fb6ff', '#ff8cc6', '#2c2360', '#3e3478', 'rgba(255,140,198,0.08)', ['#3a2d7a', '#7a2f6a'], 1),
    mint: T(['#ffffff', '#e6f8f0'], ['#0f8f76', '#17a589', '#4cc29a', '#9be3b8'], '#10302a', '#4f6f66', '#0f8f76', '#e0577f', '#ecfaf4', '#cbeadc', 'rgba(15,143,118,0.08)', ['#d4f3e6', '#fde3ea']),
    sunset: T(['#fffaf3', '#ffe9dc'], ['#ff9a3c', '#ff6a4d', '#e2407a', '#a8308f'], '#3a1a12', '#7d5a50', '#e2573a', '#c2338a', '#fff1e6', '#f6d6c4', 'rgba(255,106,77,0.08)', ['#ffe0c2', '#ffd0e2']),
    lavender: T(['#ffffff', '#f3ecff'], ['#7b5cf0', '#9a7bf5', '#c792ea', '#f3a6d8'], '#25184a', '#6a5f8a', '#6d4fe0', '#d4589c', '#f5f0ff', '#e0d6fa', 'rgba(123,92,240,0.07)', ['#e6dcff', '#ffe0f1']),
    ocean: T(['#f4fbff', '#e1f3fb'], ['#06396b', '#0b5fa5', '#1690c4', '#2ec4d6'], '#0c2438', '#4f6a80', '#0b6fb8', '#e2577f', '#e9f6fc', '#c8e3f0', 'rgba(11,95,165,0.07)', ['#cfeaf7', '#d9f6f4']),
    gold: T(['#fffdf5', '#fff3d6'], ['#a86a00', '#c98a12', '#e8ad2c', '#ffd166'], '#33240a', '#7a6640', '#b47a08', '#d42a83', '#fff7e3', '#f1e0b5', 'rgba(201,138,18,0.08)', ['#ffecbf', '#ffe0ec']),
    forest: T(['#1a3a2e', '#0c1f18'], ['#0d2c21', '#155a3e', '#2f8a5c', '#58c48b'], '#eefaf2', '#a8c9b7', '#7fe0a8', '#ffb3d1', '#1f4636', '#2d5a47', 'rgba(127,224,168,0.08)', ['#24523f', '#4a3a55'], 1)
  };
  const TNAMES = { day: 'Feels Good blue', night: 'Pink night', mint: 'Mint garden', sunset: 'Sunset', lavender: 'Lavender', ocean: 'Ocean', gold: 'Golden hour', forest: 'Night forest' };

  function val(id) { return ($(id).value || '').trim(); }

  // Small stable hash for the made-up ID number and barcode.
  function hash(s) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  function newId() {
    const r = new Uint32Array(2); crypto.getRandomValues(r);
    const n = x => (x % 10000).toString().padStart(4, '0');
    st.id = 'FGS-' + n(r[0]) + '-' + n(r[1]);
  }
  newId();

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
      const im = st.img, a = st.rot * Math.PI / 180, c = Math.abs(Math.cos(a)), sn = Math.abs(Math.sin(a));
      const ex = (w * c + h * sn) / 2, ey = (w * sn + h * c) / 2; // box half-size seen from the picture
      const sc = Math.max(2 * ex / im.width, 2 * ey / im.height) * st.zoom;
      const dw = im.width * sc, dh = im.height * sc;
      // clamp the offset in the picture's own frame so the box stays covered
      const ca = Math.cos(a), sa = Math.sin(a);
      let u = st.ox * ca + st.oy * sa, v = -st.ox * sa + st.oy * ca;
      const mu = Math.max(0, dw / 2 - ex), mv = Math.max(0, dh / 2 - ey);
      u = Math.max(-mu, Math.min(mu, u)); v = Math.max(-mv, Math.min(mv, v));
      st.ox = u * ca - v * sa; st.oy = u * sa + v * ca;
      ctx.translate(x + w / 2 + st.ox, y + h / 2 + st.oy); ctx.rotate(a);
      ctx.drawImage(im, -dw / 2, -dh / 2, dw, dh);
    } else {
      ctx.fillStyle = grad(x, y, x + w, y + h, t.ph);
      ctx.fillRect(x, y, w, h);
      sprout(x + w / 2, y + h / 2 - 10, 6, t.dark ? 'rgba(255,255,255,0.45)' : t.accent + '99');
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
    ctx.font = '800 15px Nunito'; ctx.fillText('• FEELS GOOD •', 0, 24);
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
    const rank = val('rank'), id = st.id;
    ctx.clearRect(0, 0, W, H);

    // Card body
    ctx.save(); rr(0, 0, W, H, 40); ctx.clip();
    ctx.fillStyle = grad(0, 0, W * 0.4, H, t.bg); ctx.fillRect(0, 0, W, H);
    // Sprout + heart pattern
    ctx.fillStyle = t.pattern; ctx.font = '700 26px Nunito'; ctx.textAlign = 'center';
    for (let r = 0, yy = 170; yy < H + 30; r++, yy += 56)
      for (let xx = (r % 2) * 40; xx < W + 40; xx += 80)
        if ((r + xx / 40) % 2 === 0) sprout(xx, yy, 1.1, t.pattern);
    ctx.textAlign = 'left';
    // Shimmer stripe
    const sh = ctx.createLinearGradient(W * 0.45, 0, W * 0.85, H);
    sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, t.dark ? 'rgba(255,255,255,0.07)' : 'rgba(255,170,215,0.18)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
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

    // Trait tags
    const traits = val('traits').split(',').map(x => x.trim()).filter(Boolean).slice(0, 3);
    let tx = fx, ty = 380;
    ctx.font = '800 20px Nunito';
    traits.forEach(tr => {
      let w = ctx.measureText(tr).width;
      while (w > 200 && tr.length > 3) { tr = tr.slice(0, -2) + '…'; w = ctx.measureText(tr).width; }
      if (tx + w + 40 > fx + fw) return;
      rr(tx, ty, w + 36, 36, 18); ctx.fillStyle = t.pink; ctx.globalAlpha = 0.16; ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = t.pink; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = t.pink; ctx.fillText(tr, tx + 18, ty + 25); tx += w + 48;
    });

    const slot = i => {
      const k = val('k' + i), lab = k.startsWith('Custom') ? val('c' + i) : k;
      return [(lab || 'About me').toUpperCase(), val('v' + i)];
    };
    const extra = [slot(1), slot(2), slot(3), slot(4)].filter(e => e[1]);
    const cw = (fw - 20) / 2, gy = traits.length ? 432 : 392;
    extra.forEach(([k, v], i) => {
      const cx = fx + (i % 2) * (cw + 20), cy = gy + Math.floor(i / 2) * 84;
      rr(cx, cy, cw, 70, 16); ctx.fillStyle = t.chip; ctx.fill();
      ctx.strokeStyle = t.line; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = fit(k, '800 {s}px Nunito', 17, cw - 36, 11); ctx.fillStyle = t.mute; ctx.fillText(k, cx + 18, cy + 27);
      ctx.fillStyle = t.ink; ctx.font = fit(v, '800 {s}px Nunito', 26, cw - 36, 14);
      ctx.fillText(v, cx + 18, cy + 57);
    });

    const motto = val('motto'), ql = val('qlabel');
    const my = gy + Math.ceil(extra.length / 2) * 84 + 8;
    if (motto) {
      let qy = Math.min(my + 34, 640);
      if (ql !== 'No label' && qy - 30 > my - 8) { ctx.font = '800 15px Nunito'; ctx.fillStyle = t.mute; ctx.fillText(ql.toUpperCase(), fx, qy - 34); qy = Math.min(qy + 4, 640); }
      ctx.fillStyle = t.pink;
      ctx.font = fit('“' + motto + '”', '700 {s}px Caveat', 40, fw, 20);
      ctx.fillText('“' + motto + '”', fx, qy);
    }

    // Bottom strip: signature + barcode
    const by = 668;
    ctx.strokeStyle = t.line; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(56, by + 34); ctx.lineTo(520, by + 34); ctx.stroke();
    ctx.fillStyle = t.ink; ctx.font = fit(cult, '700 {s}px Caveat', 46, 440, 20);
    ctx.fillText(cult, 70, by + 26);
    label('CULTIVATOR SIGNATURE', 56, by + 60);
    barcode(W - 56 - 330, by - 6, 330, 44, id, t.ink);
    ctx.textAlign = 'right';
    ctx.fillStyle = t.mute; ctx.font = '800 14px Nunito'; ctx.fillText('ID NUMBER', W - 56 - 346, by + 6);
    ctx.fillStyle = t.ink; ctx.font = '800 24px ui-monospace, Menlo, monospace'; ctx.fillText(id, W - 56 - 346, by + 34);
    ctx.textAlign = 'left';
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
  [1, 2, 3, 4].forEach(i => $('k' + i).addEventListener('change', () => { $('c' + i).hidden = !val('k' + i).startsWith('Custom'); if (!$('c' + i).hidden) $('c' + i).focus(); draw(); }));
  $('reroll').addEventListener('click', () => { newId(); draw(); });
  $('theme').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    st.theme = b.dataset.v; $('tname').textContent = TNAMES[st.theme];
    $('theme').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    draw();
  });
  $('zoom').addEventListener('input', e => { st.zoom = +e.target.value; draw(); });
  const setRot = d => { st.rot = ((Math.round(d) + 540) % 360) - 180; $('rot').value = st.rot; draw(); };
  $('rot').addEventListener('input', e => setRot(+e.target.value));
  $('rotL').addEventListener('click', () => setRot(st.rot - 90));
  $('rotR').addEventListener('click', () => setRot(st.rot + 90));
  $('reset').addEventListener('click', () => { st.zoom = 1; st.ox = st.oy = 0; $('zoom').value = 1; setRot(0); });

  // Picture: file picker, drag and drop, paste
  function loadFile(f) {
    if (!f || !f.type.startsWith('image/')) return;
    const url = URL.createObjectURL(f), im = new Image();
    im.onload = () => { st.cropRect = null; st.orig = im; closeCrop(); $('cropUndo').hidden = true; st.img = im; st.zoom = 1; st.ox = st.oy = 0; st.rot = 0; $('zoom').value = 1; $('rot').value = 0; draw(); URL.revokeObjectURL(url); };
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

  // Crop tool: pick a rectangle on the original picture
  const cc = $('cropCv'), cx2 = cc.getContext('2d');
  let crop = null, cview = null, cdrag = null;
  const RATIO = PH.w / PH.h;
  function closeCrop() { $('cropper').hidden = true; crop = null; }
  function openCrop() {
    if (!st.orig) { say('Add a picture first.'); return; }
    const im = st.orig, maxW = 680, maxH = 560, k = Math.min(maxW / im.width, maxH / im.height, 1);
    cc.width = Math.round(im.width * k); cc.height = Math.round(im.height * k);
    cview = { k };
    const r = st.cropRect || { x: im.width * 0.1, y: im.height * 0.1, w: im.width * 0.8, h: im.height * 0.8 };
    crop = { ...r };
    if ($('cropLock').checked && !st.cropRect) fitRatio('center');
    $('cropper').hidden = false; drawCrop();
  }
  function fitRatio() {
    const im = st.orig; let { x, y, w, h } = crop;
    const cxm = x + w / 2, cym = y + h / 2;
    if (w / h > RATIO) w = h * RATIO; else h = w / RATIO;
    w = Math.min(w, im.width); h = Math.min(h, im.height);
    crop = { x: Math.max(0, Math.min(im.width - w, cxm - w / 2)), y: Math.max(0, Math.min(im.height - h, cym - h / 2)), w, h };
  }
  function drawCrop() {
    const k = cview.k, { x, y, w, h } = crop;
    cx2.clearRect(0, 0, cc.width, cc.height);
    cx2.drawImage(st.orig, 0, 0, cc.width, cc.height);
    cx2.fillStyle = 'rgba(10,8,30,0.6)';
    cx2.beginPath(); cx2.rect(0, 0, cc.width, cc.height); cx2.rect(x * k, y * k, w * k, h * k); cx2.fill('evenodd');
    cx2.strokeStyle = '#fff'; cx2.lineWidth = 2; cx2.strokeRect(x * k, y * k, w * k, h * k);
    cx2.strokeStyle = 'rgba(255,255,255,0.4)'; cx2.lineWidth = 1;
    for (let i = 1; i < 3; i++) {
      cx2.beginPath(); cx2.moveTo((x + w * i / 3) * k, y * k); cx2.lineTo((x + w * i / 3) * k, (y + h) * k); cx2.stroke();
      cx2.beginPath(); cx2.moveTo(x * k, (y + h * i / 3) * k); cx2.lineTo((x + w) * k, (y + h * i / 3) * k); cx2.stroke();
    }
    cx2.fillStyle = '#ff8cc6';
    [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(([a, b]) => { cx2.beginPath(); cx2.arc(a * k, b * k, 9, 0, Math.PI * 2); cx2.fill(); });
  }
  const cpos = e => { const r = cc.getBoundingClientRect(), s = cc.width / r.width / cview.k; return { x: (e.clientX - r.left) * s, y: (e.clientY - r.top) * s }; };
  cc.addEventListener('pointerdown', e => {
    if (!crop) return;
    const p = cpos(e), { x, y, w, h } = crop, tol = 22 * (cc.width / cc.getBoundingClientRect().width) / cview.k;
    const corners = [[x, y, 'nw'], [x + w, y, 'ne'], [x, y + h, 'sw'], [x + w, y + h, 'se']];
    const hit = corners.find(([a, b]) => Math.abs(p.x - a) < tol && Math.abs(p.y - b) < tol);
    if (hit) cdrag = { mode: hit[2], p, r: { ...crop } };
    else if (p.x > x && p.x < x + w && p.y > y && p.y < y + h) cdrag = { mode: 'move', p, r: { ...crop } };
    else cdrag = { mode: 'new', p, r: { x: p.x, y: p.y, w: 0, h: 0 } };
    cc.setPointerCapture(e.pointerId);
  });
  cc.addEventListener('pointermove', e => {
    if (!cdrag) return;
    const im = st.orig, p = cpos(e), dx = p.x - cdrag.p.x, dy = p.y - cdrag.p.y, r = cdrag.r, lock = $('cropLock').checked;
    const cl = (v, a, b) => Math.max(a, Math.min(b, v));
    if (cdrag.mode === 'move') {
      crop = { ...r, x: cl(r.x + dx, 0, im.width - r.w), y: cl(r.y + dy, 0, im.height - r.h) };
    } else {
      // anchor = opposite corner
      let ax, ay;
      if (cdrag.mode === 'new') { ax = r.x; ay = r.y; }
      else { ax = cdrag.mode.includes('w') ? r.x + r.w : r.x; ay = cdrag.mode.includes('n') ? r.y + r.h : r.y; }
      let px = cl(p.x, 0, im.width), py = cl(p.y, 0, im.height);
      let w = Math.abs(px - ax), h = Math.abs(py - ay);
      if (lock) { if (w / h > RATIO) w = h * RATIO; else h = w / RATIO; }
      const sx = px < ax ? -1 : 1, sy = py < ay ? -1 : 1;
      w = Math.min(w, sx < 0 ? ax : im.width - ax); h = Math.min(h, sy < 0 ? ay : im.height - ay);
      if (lock) { if (w / h > RATIO) w = h * RATIO; else h = w / RATIO; }
      crop = { x: sx < 0 ? ax - w : ax, y: sy < 0 ? ay - h : ay, w, h };
    }
    drawCrop();
  });
  ['pointerup', 'pointercancel'].forEach(ev => cc.addEventListener(ev, () => { cdrag = null; }));
  $('cropLock').addEventListener('change', () => { if (crop && $('cropLock').checked) { fitRatio(); drawCrop(); } });
  $('cropBtn').addEventListener('click', openCrop);
  $('cropCancel').addEventListener('click', closeCrop);
  $('cropApply').addEventListener('click', () => {
    if (!crop || crop.w < 8 || crop.h < 8) { say('Make the crop box a bit bigger.'); return; }
    const c = document.createElement('canvas'); c.width = Math.round(crop.w); c.height = Math.round(crop.h);
    c.getContext('2d').drawImage(st.orig, crop.x, crop.y, crop.w, crop.h, 0, 0, c.width, c.height);
    st.cropRect = { ...crop }; st.img = c; st.zoom = 1; st.ox = st.oy = 0; $('zoom').value = 1;
    $('cropUndo').hidden = false; closeCrop(); draw();
  });
  $('cropUndo').addEventListener('click', () => {
    st.img = st.orig; st.cropRect = null; st.zoom = 1; st.ox = st.oy = 0; $('zoom').value = 1;
    $('cropUndo').hidden = true; closeCrop(); draw();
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
