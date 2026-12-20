// Feels Good business license wizard. Runs in the browser only: nothing is uploaded or stored.
(() => {
  const W = 1200, H = 760;
  const $ = id => document.getElementById(id);
  const TH = {
    day: ['Feels Good blue', ['#ffffff', '#eaf1ff'], ['#1e6bff', '#3a52d9', '#6a3fb8', '#c2338a'], '#141b33', '#5a6688', '#1e6bff', '#d42a83', '#eef3ff', '#d6e0f5'],
    night: ['Pink night', ['#241c4f', '#120e26'], ['#3a1f7a', '#6a3fb8', '#c2338a', '#ff6fb5'], '#f6f2ff', '#bdb2e0', '#8fb6ff', '#ff8cc6', '#2c2360', '#3e3478'],
    mint: ['Mint garden', ['#ffffff', '#e6f8f0'], ['#0f8f76', '#17a589', '#4cc29a', '#9be3b8'], '#10302a', '#4f6f66', '#0f8f76', '#e0577f', '#ecfaf4', '#cbeadc'],
    sunset: ['Sunset', ['#fffaf3', '#ffe9dc'], ['#ff9a3c', '#ff6a4d', '#e2407a', '#a8308f'], '#3a1a12', '#7d5a50', '#e2573a', '#c2338a', '#fff1e6', '#f6d6c4'],
    lavender: ['Lavender', ['#ffffff', '#f3ecff'], ['#7b5cf0', '#9a7bf5', '#c792ea', '#f3a6d8'], '#25184a', '#6a5f8a', '#6d4fe0', '#d4589c', '#f5f0ff', '#e0d6fa'],
    ocean: ['Ocean', ['#f4fbff', '#e1f3fb'], ['#06396b', '#0b5fa5', '#1690c4', '#2ec4d6'], '#0c2438', '#4f6a80', '#0b6fb8', '#e2577f', '#e9f6fc', '#c8e3f0'],
    gold: ['Golden hour', ['#fffdf5', '#fff3d6'], ['#a86a00', '#c98a12', '#e8ad2c', '#ffd166'], '#33240a', '#7a6640', '#b47a08', '#d42a83', '#fff7e3', '#f1e0b5'],
    forest: ['Night forest', ['#1a3a2e', '#0c1f18'], ['#0d2c21', '#155a3e', '#2f8a5c', '#58c48b'], '#eefaf2', '#a8c9b7', '#7fe0a8', '#ffb3d1', '#1f4636', '#2d5a47']
  };
  const st = { theme: 'day', hire: 'No', id: '', step: 0 };
  const FIELDS = ['cult', 'disc', 'seed', 'bname', 'btype', 'what', 'loc', 'jobs', 'online', 'backup', 'tag'];
  const CHECKS = ['pdisc', 'pcult', 'phire'];
  const val = id => ($(id).value || '').trim();

  function newId() {
    const r = new Uint32Array(2); crypto.getRandomValues(r);
    const n = x => (x % 10000).toString().padStart(4, '0');
    st.id = 'FGS-BL-' + n(r[0]) + '-' + n(r[1]);
  }
  newId();

  // theme swatches
  const sw = $('theme');
  Object.keys(TH).forEach(k => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.v = k; b.title = TH[k][0]; b.setAttribute('aria-label', TH[k][0]);
    b.setAttribute('aria-pressed', k === st.theme);
    b.style.background = 'linear-gradient(135deg,' + TH[k][2][0] + ',' + TH[k][2][3] + ')';
    b.onclick = () => { st.theme = k; [...sw.children].forEach(c => c.setAttribute('aria-pressed', c.dataset.v === k)); $('tname').textContent = TH[k][0]; };
    sw.appendChild(b);
  });
  document.querySelectorAll('#hire button').forEach(b => b.onclick = () => {
    st.hire = b.dataset.v;
    document.querySelectorAll('#hire button').forEach(c => c.setAttribute('aria-pressed', c === b));
  });

  // canvas helpers
  function rr(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function grad(c, x0, y0, x1, y1, stops) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
    return g;
  }
  function fitFont(c, text, tmpl, size, maxW, min = 16) {
    let s = size;
    do { c.font = tmpl.replace('{s}', s); s -= 2; } while (c.measureText(text).width > maxW && s > min);
  }
  function wrap(c, text, x, y, maxW, lh, maxLines) {
    const words = text.split(/\s+/); let line = '', n = 0;
    for (const w of words) {
      const t = line ? line + ' ' + w : w;
      if (c.measureText(t).width > maxW && line) {
        if (++n >= maxLines) { line += '…'; break; }
        c.fillText(line, x, y); y += lh; line = w;
      } else line = t;
    }
    c.fillText(line, x, y); return y + lh;
  }
  function sprout(c, cx, cy, s, color) {
    c.save(); c.translate(cx, cy); c.scale(s, s);
    c.fillStyle = color; c.strokeStyle = color; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 14); c.quadraticCurveTo(1, 2, 0, -4); c.stroke();
    c.beginPath(); c.moveTo(0, -2); c.quadraticCurveTo(-16, -4, -16, -16); c.quadraticCurveTo(-3, -16, 0, -2); c.fill();
    c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(14, -6, 15, -18); c.quadraticCurveTo(2, -18, 0, -4); c.fill();
    c.restore();
  }
  function hash(s) { let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
  function barcode(c, x, y, w, h, seed, color) {
    let n = hash(seed) || 1, px = x; c.fillStyle = color;
    while (px < x + w) {
      n = (Math.imul(n, 1103515245) + 12345) >>> 0;
      const bw = 2 + ((n >>> 16) % 4), gap = 2 + ((n >>> 20) % 3);
      if (px + bw > x + w) break;
      c.fillRect(px, y, bw, h); px += bw + gap;
    }
  }
  const logo = new Image(); logo.src = '/assets/logo-256.png'; logo.onload = () => { if (st.step === 4) render(); };

  function base(c, kind) {
    const [, bg, band, ink, mute, accent, pink, chip, line] = TH[st.theme];
    c.clearRect(0, 0, W, H);
    c.save(); rr(c, 0, 0, W, H, 40); c.clip();
    c.fillStyle = grad(c, 0, 0, W * 0.4, H, bg); c.fillRect(0, 0, W, H);
    c.fillStyle = grad(c, 0, 0, W, 0, band); c.fillRect(0, 0, W, 130);
    if (logo.complete && logo.naturalWidth) c.drawImage(logo, 36, 22, 86, 86);
    c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    c.font = '800 44px "Baloo 2"'; c.fillText('FEELS GOOD SOCIETY', 140, 62);
    c.font = '800 24px Nunito'; c.fillText(kind === 'admin' ? 'BUSINESS LICENSE · ADMIN COPY' : 'BUSINESS LICENSE', 142, 98);
    return { ink, mute, accent, pink, chip, line };
  }

  function field(c, k, label, text, x, y, w) {
    c.fillStyle = k.mute; c.font = '800 19px Nunito'; c.fillText(label.toUpperCase(), x, y);
    c.fillStyle = k.ink; fitFont(c, text, '700 {s}px Nunito', 30, w, 18); c.fillText(text, x, y + 34);
  }

  function stamp(c, cx, cy, k, line1, line2) {
    c.save(); c.translate(cx, cy); c.rotate(-0.22); c.globalAlpha = 0.85;
    c.strokeStyle = k.pink; c.fillStyle = k.pink; c.lineWidth = 5;
    c.beginPath(); c.arc(0, 0, 70, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 60, 0, Math.PI * 2); c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '800 24px "Baloo 2"'; c.fillText(line1, 0, -6);
    c.font = '800 14px Nunito'; c.fillText(line2, 0, 20);
    c.restore();
  }

  function drawAdmin(cv) {
    const c = cv.getContext('2d'), k = base(c, 'admin');
    const L = 56, R = 640, cw = 520;
    c.textAlign = 'left';
    field(c, k, 'Business', val('bname') || 'Business name', L, 190, 1090);
    field(c, k, 'Type', val('btype') + (val('what') ? ': ' + val('what') : ''), L, 275, 1090);
    field(c, k, 'Owner seedling', val('seed') || '-', L, 360, cw);
    field(c, k, 'Cultivator name', val('cult') || '-', R, 360, cw);
    field(c, k, 'Discord username', val('disc') || '-', L, 445, cw);
    field(c, k, 'Location', val('loc') || '-', R, 445, cw);
    const hire = st.hire + (st.hire === 'Yes' && val('jobs') ? ': ' + val('jobs') : '');
    field(c, k, 'Hiring', hire, L, 530, cw);
    field(c, k, 'Online', val('online') || '-', R, 530, cw);
    field(c, k, 'Backup when away', val('backup') || '-', L, 615, cw);
    c.fillStyle = k.pink; c.font = '800 20px Nunito'; c.fillText('PRIVATE: for admins only, please don\'t post this card', L, 700);
    stamp(c, 1060, 640, k, 'SUBMITTED', 'FOR REVIEW');
    c.restore(); c.save(); rr(c, 0, 0, W, H, 40); c.clip();
    // footer barcode drawn over bottom edge
    barcode(c, 760, H - 52, 300, 26, st.id + val('bname'), k.line);
    c.fillStyle = k.mute; c.font = '800 18px Nunito'; c.textAlign = 'right'; c.fillText(st.id, W - 40, H - 14);
    c.restore();
  }

  function drawPublic(cv) {
    const c = cv.getContext('2d'), k = base(c, 'public');
    c.textAlign = 'left';
    c.fillStyle = k.ink; fitFont(c, val('bname') || 'Business name', '800 {s}px "Baloo 2"', 84, 1090, 36);
    c.fillText(val('bname') || 'Business name', 56, 240);
    c.fillStyle = k.accent; c.font = '800 32px Nunito'; c.fillText(val('btype').toUpperCase(), 58, 290);
    c.fillStyle = k.ink; c.font = '700 32px Nunito';
    let y = 350;
    if (val('what')) y = wrap(c, val('what'), 58, y, 1080, 44, 2);
    // chips
    const chips = [];
    if (val('loc')) chips.push(['Find us', val('loc')]);
    if ($('phire').checked && st.hire !== 'No') chips.push(['Hiring', st.hire === 'Yes' ? (val('jobs') || 'Yes') : 'Soon']);
    if ($('pcult').checked && val('cult')) chips.push(['Cultivator', val('cult')]);
    if ($('pdisc').checked && val('disc')) chips.push(['Discord', val('disc')]);
    let cy = Math.max(y + 20, 440);
    chips.forEach(([a, b]) => {
      rr(c, 56, cy - 34, 1090, 56, 16); c.fillStyle = k.chip; c.fill(); c.strokeStyle = k.line; c.lineWidth = 2; c.stroke();
      c.fillStyle = k.mute; c.font = '800 18px Nunito'; c.fillText(a.toUpperCase(), 76, cy - 2);
      c.fillStyle = k.ink; fitFont(c, b, '700 {s}px Nunito', 28, 880, 16); c.fillText(b, 240, cy - 2);
      cy += 70;
    });
    if (val('tag')) { c.fillStyle = k.pink; c.font = '700 32px Caveat, Nunito'; c.fillText('“' + val('tag') + '”', 58, Math.min(cy + 20, H - 110)); }
    c.fillStyle = k.mute; c.font = '800 18px Nunito'; c.textAlign = 'right'; c.fillText('Life here just feels good.  ·  discord.gg/MPpzuyTFpm', W - 40, H - 22);
    barcode(c, 56, H - 60, 260, 28, st.id + val('bname'), k.line);
    c.textAlign = 'left'; c.fillStyle = k.mute; c.font = '800 16px Nunito'; c.fillText(st.id, 56, H - 18);
    c.restore();
  }

  function code() {
    const o = {}; FIELDS.forEach(f => o[f] = val(f)); CHECKS.forEach(f => o[f] = $(f).checked);
    o.hire = st.hire; o.theme = st.theme;
    return btoa(unescape(encodeURIComponent(JSON.stringify(o))));
  }
  function load(s) {
    try {
      const o = JSON.parse(decodeURIComponent(escape(atob(s.trim()))));
      FIELDS.forEach(f => { if (typeof o[f] === 'string') $(f).value = o[f]; });
      CHECKS.forEach(f => { if (typeof o[f] === 'boolean') $(f).checked = o[f]; });
      if (TH[o.theme]) { st.theme = o.theme; [...sw.children].forEach(c => c.setAttribute('aria-pressed', c.dataset.v === o.theme)); $('tname').textContent = TH[o.theme][0]; }
      if (['Yes', 'Not yet', 'No'].includes(o.hire)) { st.hire = o.hire; document.querySelectorAll('#hire button').forEach(c => c.setAttribute('aria-pressed', c.dataset.v === o.hire)); }
      return true;
    } catch (e) { return false; }
  }

  function render() { drawAdmin($('adm')); drawPublic($('pub')); $('code').value = code(); }

  const REQ = [['cult', 'your cultivator name'], ['disc', 'your Discord username'], ['seed', 'the seedling that owns it']];
  const REQ2 = [['bname', 'a business name'], ['what', 'what you make, sell or do'], ['loc', 'where it will be']];
  function check() {
    const list = st.step === 0 ? REQ : st.step === 1 ? REQ2 : [];
    const miss = list.filter(([id]) => !val(id)).map(x => x[1]);
    $('err').textContent = miss.length ? 'Please add ' + miss.join(', ') + '.' : '';
    return !miss.length;
  }
  function show() {
    document.querySelectorAll('[data-step]').forEach(d => d.hidden = +d.dataset.step !== st.step);
    [...$('steps').children].forEach((s, i) => { s.className = i === st.step ? 'on' : i < st.step ? 'done' : ''; });
    $('back').style.visibility = st.step === 0 ? 'hidden' : 'visible';
    $('next').textContent = st.step === 3 ? 'Make my licenses' : 'Next';
    $('next').hidden = st.step === 4;
    $('f').hidden = st.step === 4;
    $('result').hidden = st.step !== 4;
    if (st.step === 4) { (document.fonts ? Promise.all([document.fonts.load('800 40px "Baloo 2"'), document.fonts.load('700 30px Nunito'), document.fonts.load('800 20px Nunito'), document.fonts.load('700 30px Caveat')]).catch(() => 0) : Promise.resolve()).then(render); }
    window.scrollTo({ top: 0 });
  }
  $('next').onclick = () => { if (!check()) return; st.step++; show(); };
  $('back').onclick = () => { $('err').textContent = ''; if (st.step > 0) { st.step--; show(); } };

  function dl(cv, name) {
    cv.toBlob(b => {
      const a = document.createElement('a'); a.href = URL.createObjectURL(b);
      a.download = 'Feels Good - ' + name + ' - ' + (val('bname') || 'business').replace(/[^\w\- ]+/g, '') + '.png';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }, 'image/png');
  }
  $('dlA').onclick = () => dl($('adm'), 'Business License (admin)');
  $('dlP').onclick = () => dl($('pub'), 'Business License (public)');
  $('copyCode').onclick = () => { $('code').select(); (navigator.clipboard ? navigator.clipboard.writeText($('code').value) : Promise.reject()).catch(() => document.execCommand('copy')); $('copyCode').textContent = 'Copied'; setTimeout(() => $('copyCode').textContent = 'Copy code', 1500); };
  $('loadCode').onclick = () => {
    if (load($('loadbox').value)) { st.step = 4; show(); $('err').textContent = ''; }
    else $('err').textContent = 'That code did not work. Check you pasted all of it.';
  };
  show();
})();
