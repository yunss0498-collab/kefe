// GitHub Pages sürümü: sunucu yoktur. Demo girişi tarayıcıda tutulur, formlar kaydetmez.
(() => {
  const BASE = '/kefe/', PANEL = 'siteler/', KEY = 'kefe_demo', on = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
  const here = location.pathname, inPanel = /\/(siteler|hesap|sektor)(\/|$)/.test(here.slice(BASE.length - 1));
  const theme = (document.cookie.match(/(?:^|; )tema=(acik|koyu)/) || [])[1]; if (theme) document.documentElement.dataset.tema = theme;
  if (inPanel && !on()) return location.replace(BASE + 'giris/');
  if (!inPanel && on() && (here === BASE || here === BASE + 'giris/')) return location.replace(BASE + PANEL);
  const say = (t) => { document.querySelector('.kayitsiz')?.remove(); const m = Object.assign(document.createElement('div'), { className: 'msg warn kayitsiz', textContent: t }); m.setAttribute('role', 'status'); document.body.append(m); clearTimeout(say.t); say.t = setTimeout(() => m.remove(), 6000); };
  // app.js'ten önce çalışır; hiçbir form sunucuya gitmez.
  addEventListener('submit', (e) => {
    const f = e.target; if (f.matches('[data-hesap]')) return; e.preventDefault(); e.stopImmediatePropagation();
    if (f.dataset.pages === 'cikis') { try { localStorage.removeItem(KEY); } catch {} location.href = BASE; return; }
    if (f.dataset.pages === 'giris') { const d = new FormData(f); if (d.get('email').trim() === 'demo' && d.get('password') === 'kefe-demo-2026') { try { localStorage.setItem(KEY, '1'); } catch {} location.href = BASE + PANEL; } else say('Kullanıcı adı ya da şifre yanlış. Demo hesabı aşağıda yazıyor.'); return; }
    say('Bu bir tanıtım sürümü. Panelde gezebilirsiniz, değişiklikler kaydedilmez.');
  }, true);
  addEventListener('click', (e) => { const a = e.target.closest?.('a[data-yok]'); if (a) { e.preventDefault(); e.stopImmediatePropagation(); say('Bu dosya tanıtım sürümünde yok.'); } }, true);
  addEventListener('DOMContentLoaded', () => { if (theme) document.querySelectorAll('[data-tema-sec]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.temaSec === theme))); });
})();
