// Tanıtım sayfası: canlı terazi ve test süresi hesabı.
(() => {
  const scale = document.querySelector('.scale'); if (!scale) return;
  let touched = false;
  const weigh = (k) => { scale.dataset.olcut = k; scale.querySelectorAll('[data-olcut-sec]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.olcutSec === k))); scale.querySelector('.t-s').hidden = k !== 'siparis'; scale.querySelector('.t-g').hidden = k !== 'gelir'; };
  scale.addEventListener('click', (e) => { const b = e.target.closest('[data-olcut-sec]'); if (b) { touched = true; weigh(b.dataset.olcutSec); } });
  // Bir kez: önce siparişe göre tartar, terazi ekrana girince gelire geçer ve öbür kefe ağır basar.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { weigh('siparis'); const o = new IntersectionObserver(([x]) => { if (!x.isIntersecting) return; o.disconnect(); setTimeout(() => { if (!touched) weigh('gelir'); }, 1800); }, { threshold: 0.6 }); o.observe(scale.querySelector('.stage')); }

  const f = document.querySelector('[data-hesap]'), out = document.querySelector('.calc .out'), nf = new Intl.NumberFormat('tr-TR');
  const parse = (v) => Number(String(v).replace(/\s/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')), toV = (p) => { const v = 1000 * 500 ** (p / 100), s = 10 ** Math.max(2, Math.floor(Math.log10(v)) - 1); return Math.round(v / s) * s; }, toP = (v) => (Math.log(Math.max(1000, v) / 1000) / Math.log(500)) * 100;
  let t = 0, n = 0;
  const calc = async () => { const id = ++n, z = parse(f.z.value), o = parse(f.o.value); if (!(z > 0) || !(o > 0)) return; try { const r = window.kefeHesap ? window.kefeHesap(z, o, f.e.value) : await (await fetch(`/hesapla?z=${z}&o=${o}&e=${f.e.value}`)).json(); if (id !== n) return; out.querySelector('[data-r=text]').textContent = r.text; out.querySelector('[data-r=fill]').style.width = r.fill + '%'; out.querySelector('[data-r=advice] strong').textContent = r.advice; out.querySelector('[data-r=detail]').textContent = r.detail; } catch { /* son sonuç ekranda kalır */ } };
  f.addEventListener('submit', (e) => { e.preventDefault(); calc(); });
  f.addEventListener('input', (e) => { if (e.target.name === 'zr') f.z.value = nf.format(toV(Number(e.target.value))); else if (e.target.name === 'z') f.zr.value = toP(parse(f.z.value)); clearTimeout(t); t = setTimeout(calc, 90); });
  f.zr.value = toP(parse(f.z.value));
})();
