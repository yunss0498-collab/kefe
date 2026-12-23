// Panelin küçük etkileşimleri. JavaScript kapalıyken de formlar çalışır.
document.addEventListener('click', (e) => {
  const c = e.target.closest('[data-copy]');
  if (c) navigator.clipboard.writeText(document.getElementById(c.dataset.copy).textContent).then(() => { const t = c.textContent; c.textContent = 'Kopyalandı'; setTimeout(() => (c.textContent = t), 1500); });
  const add = e.target.closest('[data-add-change]');
  if (add) { const l = document.getElementById('degisiklikler'), n = document.getElementById('degisiklik-sablon').content.cloneNode(true), i = Date.now(); n.querySelectorAll('[name]').forEach((x) => (x.name = x.name.replace('__', i))); l.append(n); sync(l.lastElementChild); }
  const t = e.target.closest('[data-tema-sec]');
  if (t) { const v = t.dataset.temaSec; if (v) document.documentElement.dataset.tema = v; else delete document.documentElement.dataset.tema; document.cookie = `tema=${v};path=/;samesite=lax;max-age=${v ? 31536000 : 0}`; document.querySelectorAll('[data-tema-sec]').forEach((b) => b.setAttribute('aria-pressed', String(b === t))); }
  const del = e.target.closest('[data-del-change]'); if (del) del.closest('fieldset').remove();
});
document.addEventListener('submit', (e) => {
  const f = e.target, m = f.dataset.confirm; if (m && !confirm(m)) { e.preventDefault(); return; }
  const b = e.submitter, soft = f.method === 'post' && f.closest('.shell main');
  if (soft) { e.preventDefault(); const d = new URLSearchParams(new FormData(f)); if (b?.name) d.append(b.name, b.value); go(f.getAttribute('action') || location.href, { body: d, form: f }); }
  if (b) setTimeout(() => { b.disabled = true; }, 0);
});
const NEED = { metin: ['selector', 'value'], gorsel: ['selector', 'src', 'alt'], buton: ['selector', 'value', 'background', 'color', 'sticky'], tasi: ['selector', 'target', 'position'], gizle: ['selector'], ekle: ['target', 'position', 'kind', 'value', 'href'] };
function sync(f) { if (!f) return; const op = f.querySelector('[data-op]').value; f.querySelectorAll('[data-f]').forEach((x) => { x.hidden = !NEED[op].includes(x.dataset.f); }); }
document.addEventListener('change', (e) => { if (e.target.matches('[data-op]')) sync(e.target.closest('fieldset')); });
/** Yeni gelen içeriğin etkileşimlerini kurar; ilk açılışta ve her sekme geçişinde çalışır. */
function setup() {
document.querySelectorAll('#degisiklikler > fieldset').forEach(sync);
const poll = document.querySelector('[data-poll]');
if (poll) { const first = poll.dataset.state; const ask = async () => { if (!poll.isConnected) return; try { const r = await fetch(poll.dataset.poll); const j = await r.json(); if (!poll.isConnected) return; if (j.state !== first) return go(location.href, { keep: true }); if (j.text) poll.textContent = j.text; } catch {} setTimeout(ask, 2000); }; setTimeout(ask, 1500); }
document.querySelectorAll('.chart[data-points]').forEach((c) => {
  const pts = JSON.parse(c.dataset.points), svg = c.querySelector('svg'), tip = c.querySelector('.tip'), cross = svg.querySelector('.cross'), W = svg.viewBox.baseVal.width, H = svg.viewBox.baseVal.height;
  const at = (x) => { const p = pts.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a)); cross.setAttribute('x1', p.x); cross.setAttribute('x2', p.x); cross.style.display = ''; const s = svg.clientWidth / W; tip.textContent = p.t; tip.style.display = 'block'; tip.style.left = Math.min(svg.clientWidth - 110, Math.max(110, p.x * s)) + 'px'; tip.style.top = (p.y / H) * svg.clientHeight + 'px'; };
  svg.addEventListener('pointermove', (e) => { const r = svg.getBoundingClientRect(); at(((e.clientX - r.left) / r.width) * W); });
  svg.addEventListener('pointerleave', () => { tip.style.display = 'none'; cross.style.display = 'none'; });
});
}

/* Cam kırılması: öğenin kenarına yakın yerde arkadaki görüntüyü merceğe benzer biçimde büker.
   backdrop-filter içinde SVG süzgeci yalnızca Chromium'da çalışır; diğerlerinde CSS'teki bulanık cam kalır. */
const glass = (() => {
  const chromium = navigator.userAgentData?.brands.some((b) => b.brand === 'Chromium');
  if (!chromium || matchMedia('(prefers-reduced-transparency: reduce)').matches) return () => {};
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), cv = document.createElement('canvas'), g = cv.getContext('2d'), made = new Map(), seen = new WeakSet();
  svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.setAttribute('aria-hidden', 'true'); svg.style.position = 'absolute'; document.body.append(svg);
  const node = (p, t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e; };
  function filter(w, h, radius, blur, power) {
    const key = [w, h, radius, blur, power].join('-'); if (made.has(key)) return key;
    if (made.size > 12) { const [k, f] = made.entries().next().value; if (![...document.querySelectorAll('.lensed')].some((e) => e.dataset.cam === k)) { f.remove(); made.delete(k); } }
    const q = 3, W = Math.ceil(w / q), H = Math.ceil(h / q), r = Math.min(radius, w / 2, h / 2), edge = Math.min(34, h / 2.4), d = g.createImageData((cv.width = W), (cv.height = H)); d.data.fill(128); for (let i = 3; i < d.data.length; i += 4) d.data[i] = 255;
    for (let y = 0; y < H; y++) { const py = y * q + q / 2 - h / 2, ay = Math.abs(py) - (h / 2 - r), mid = ay < r - edge; for (let x = 0; x < W; x++) {
      if (mid && x * q > edge + r && x * q < w - edge - r) { x = Math.floor((w - edge - r) / q); continue; } // orta bölge düzdür
      const px = x * q + q / 2 - w / 2, ax = Math.abs(px) - (w / 2 - r), ox = Math.max(ax, 0), oy = Math.max(ay, 0), len = Math.hypot(ox, oy), dist = r - len - Math.min(Math.max(ax, ay), 0); if (dist >= edge) continue;
      const k = (1 - Math.max(dist, 0) / edge) ** 2.4; let nx = 0, ny = 0; if (len > 0) { nx = (ox / len) * Math.sign(px) * k; ny = (oy / len) * Math.sign(py) * k; } else if (ax > ay) nx = Math.sign(px) * k; else ny = Math.sign(py) * k;
      const i = (y * W + x) * 4; d.data[i] = 128 - nx * 127; d.data[i + 1] = 128 - ny * 127;
    } }
    g.putImageData(d, 0, 0); const box = { x: 0, y: 0, width: w, height: h };
    const f = node(svg, 'filter', { id: `cam-${key}`, 'color-interpolation-filters': 'sRGB', filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', ...box });
    node(f, 'feGaussianBlur', { in: 'SourceGraphic', stdDeviation: blur, result: 'b' }); node(f, 'feImage', { ...box, result: 'm', preserveAspectRatio: 'none', href: cv.toDataURL() }); node(f, 'feDisplacementMap', { in: 'b', in2: 'm', scale: power, xChannelSelector: 'R', yChannelSelector: 'G' });
    made.set(key, f); return key;
  }
  function lens(el, blur, power) {
    if (seen.has(el)) return; seen.add(el); let t = 0;
    const draw = () => { const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight); if (!w || !h) return; const k = filter(w, h, parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, blur, power); if (el.dataset.cam === k) return; el.dataset.cam = k; el.style.setProperty('--lens', `url(#cam-${k})`); el.classList.add('lensed'); };
    draw(); new ResizeObserver(() => { clearTimeout(t); t = setTimeout(draw, 120); }).observe(el); // pencere sürüklenirken her karede hesaplanmaz
  }
  return () => {
    const small = matchMedia('(max-width: 860px)').matches;
    document.querySelectorAll(small ? '.side nav' : '.side').forEach((e) => lens(e, small ? 5 : 7, 90));
    document.querySelectorAll('.gain').forEach((e) => lens(e, 5, 120)); document.querySelectorAll('.sitebar').forEach((e) => lens(e, 5, 70)); document.querySelectorAll('.auth .pane').forEach((e) => lens(e, 9, 130));
  };
})();

/* Sekme geçişi: menü, arka plan ve cam yerinde kalır, yalnızca içerik değişir. Bir aksilikte normal sayfa yüklemesine dönülür. */
const ready = new Map(); let turn = 0;
const soft = (a) => a && a.origin === location.origin && !a.target && !a.hasAttribute('download') && !/\.\w+$/.test(a.pathname) && document.querySelector('.shell') && a.closest('.shell');
const load = (url, init) => fetch(url, { headers: { accept: 'text/html' }, ...init }).then(async (r) => ({ url: r.url, html: /text\/html/.test(r.headers.get('content-type') ?? '') ? await r.text() : null }));
function prefetch(url) { const c = ready.get(url); if (c && Date.now() - c.at < 5000) return c.p; const p = load(url); p.catch(() => ready.delete(url)); ready.set(url, { p, at: Date.now() }); return p; }
function mark(path) {
  const nav = document.querySelector('.side nav'); if (!nav) return;
  const links = [...nav.querySelectorAll('a')], cut = (x) => x.replace(/\/$/, ''), best = links.filter((a) => cut(path) === cut(a.pathname) || (a !== links[0] && path.startsWith(cut(a.pathname) + '/'))).pop(), old = nav.querySelector('a[aria-current]'); if (!best || best === old) return;
  const pill = nav.querySelector('.pill') ?? Object.assign(document.createElement('i'), { className: 'pill' }), from = pill.isConnected ? pill.getBoundingClientRect() : null;
  old?.removeAttribute('aria-current'); best.setAttribute('aria-current', 'page'); best.prepend(pill);
  if (from && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const to = pill.getBoundingClientRect(); pill.animate([{ transform: `translate(${from.x - to.x}px,${from.y - to.y}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3,1.25,.5,1)' }); }
  center(nav, best);
}
const center = (nav, a) => { if (nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2 }); };
async function go(href, { body, back, keep, form } = {}) {
  const id = ++turn, url = new URL(href, location.href), from = location.pathname; url.hash = '';
  if (!body && !keep) mark(url.pathname); if (body || keep) ready.clear();
  let x; try { x = await (body ? load(url.href, { method: 'POST', body }) : keep ? load(url.href) : prefetch(url.href)); } catch { if (body) { form?.querySelectorAll('button').forEach((b) => (b.disabled = false)); alert('Sunucuya ulaşılamadı. Tekrar deneyin.'); } else location.href = href; return; }
  if (id !== turn) return;
  const doc = x.html && new DOMParser().parseFromString(x.html, 'text/html'), main = doc?.querySelector('.shell main'), side = doc?.querySelector('.side'), now = document.querySelector('.side');
  if (!main || !side) { location.href = body ? x.url : href; return; }
  const to = new URL(x.url), y = scrollY, hash = new URL(href, location.href).hash;
  if (now.querySelector('.site')?.textContent !== side.querySelector('.site')?.textContent || !now.querySelector('nav') !== !side.querySelector('nav')) now.replaceChildren(...document.importNode(side, true).childNodes); // başka siteye geçildi
  document.querySelector('.shell main').replaceWith(document.importNode(main, true)); document.title = doc.title;
  if (!back && !keep && (to.pathname !== from || !body)) history.pushState(null, '', to.pathname + to.search + hash);
  mark(to.pathname); setup(); glass();
  const el = hash && document.getElementById(hash.slice(1)); if (el) el.scrollIntoView(); else scrollTo(0, keep || (body && to.pathname === from) ? y : back ? (history.state?.y ?? 0) : 0);
  const m = document.querySelector('.shell main'); m.tabIndex = -1; m.focus({ preventScroll: true });
}
if (document.querySelector('.shell')) {
  history.scrollRestoration = 'manual';
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href]'); if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !soft(a) || (a.pathname === location.pathname && a.hash)) return; e.preventDefault(); history.replaceState({ y: scrollY }, ''); go(a.href); });
  for (const t of ['pointerover', 'focusin']) document.addEventListener(t, (e) => { const a = e.target.closest?.('.side nav a'); if (soft(a)) prefetch(a.href); });
  document.addEventListener('pointerdown', (e) => { const a = e.target.closest('a[href]'); if (!e.button && soft(a)) prefetch(a.href); });
  addEventListener('popstate', () => go(location.href, { back: true }));
}
setup(); glass(); { const n = document.querySelector('.side nav'), a = n?.querySelector('[aria-current]'); if (a) center(n, a); }
