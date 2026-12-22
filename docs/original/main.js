// Page behaviour: language, chapters, scroll-driven type. The 3D world loads after the words are on screen.
import './styles/index.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { PRODUCTS, ILLUSTRATIVE, QUESTIONS, LAYERS, CHAPTERS_PT, PT } from './content/content.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const moving = !still && gsap && ScrollTrigger;
const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let lang = 'en', scene = null;

/* Content built from js/content.js */
$('#next').insertAdjacentHTML('beforebegin', PRODUCTS.map((p, i) => `<div class="beat${i % 2 ? ' r' : ''}" id="${p.id}"><div class="in"><h2 data-w>${esc(p.name)}</h2><p class="st" data-p="${i}" data-k="status"></p><p data-p="${i}" data-k="text"></p><p class="fine" data-ill></p></div></div>`).join(''));
$('#ask').innerHTML = QUESTIONS.map(() => '<li><span></span><b></b></li>').join('');
$('#labels').innerHTML = LAYERS.en.map(() => '<div><b style="font-weight:inherit"></b><small></small></div>').join('');

const sections = $$('main>section'), EN = {}, CH_EN = sections.map(s => s.dataset.ch);
$$('[data-t]').forEach(e => { EN[e.dataset.t] = e.textContent; });
EN.copied = 'Copied';
$('#gauge').insertAdjacentHTML('beforeend', sections.map((s, i) => `<a href="#${s.id}" style="top:${i / 8 * 100}%"><span></span></a>`).join(''));
const ticks = $$('#gauge a');

/* Type motion */
function words(el) {
  const text = el.textContent; el.textContent = '';
  text.split(/\s+/).forEach((w, i) => { if (i) el.append(' '); const o = document.createElement('span'), n = document.createElement('i'); o.className = 'w'; n.textContent = w; o.append(n); el.append(o); });
  return $$('i', el);
}
let ctx, first = true;
function motion() {
  if (!moving) return;
  ctx?.revert();
  ctx = gsap.context(() => {
    $$('.beat').forEach((beat, bi) => {
      const box = $('.in', beat), hero = beat.classList.contains('hero');
      if (!hero) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: beat, start: 'top 62%', end: 'top -12%', scrub: 0.7 } });
        const h = $('h2', beat);
        if (h) {
          if (h.classList.contains('big')) { const o = { n: 1 }; tl.fromTo(h, { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5 }, 0).to(o, { n: 16, duration: 1, ease: 'none', onUpdate: () => { h.textContent = Math.round(o.n); } }, 0); }
          else if (h.classList.contains('pair')) tl.fromTo('.pair s', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.5 }, 0).fromTo('.pair span', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.6 }, 0.35);
          else tl.fromTo(words(h), { yPercent: 125, rotate: 5 }, { yPercent: 0, rotate: 0, duration: 0.7, stagger: { amount: 0.45 } }, 0);
        }
        const rest = $$('p,.two>div,#links li', beat); if (rest.length) tl.fromTo(rest, { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.07 }, 0.35);
      }
      if (!beat.classList.contains('last')) gsap.fromTo(box, { opacity: 1, y: 0 }, { opacity: 0, y: -50, ease: 'power1.in', immediateRender: false, scrollTrigger: { trigger: beat, start: 'bottom 97%', end: 'bottom 52%', scrub: true } });
    });
    const li = $$('#ask li'), tl = gsap.timeline({ scrollTrigger: { trigger: '#vision .long', start: 'top 30%', end: 'bottom 105%', scrub: 0.5 } });
    li.forEach((l, i) => { tl.to(l, { opacity: 1, x: 0, duration: 1 }, i * 0.8).to(l, { opacity: 0.45, duration: 1 }, i * 0.8 + 1.5); });
    tl.to(li, { opacity: 0.95, duration: 1 });
    // Chapter 7 slows down: one mask for the photograph, soft arrivals for the words
    gsap.fromTo('#photo', { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', ease: 'none', scrollTrigger: { trigger: '#photo', start: 'top 95%', end: 'top 25%', scrub: 1 } });
    $$('#human .say>*').forEach(e => gsap.fromTo(e, { opacity: 0, y: 24 }, { opacity: 1, y: 0, scrollTrigger: { trigger: e, start: 'top 92%', end: 'top 62%', scrub: 1 } }));
    gsap.to('#human', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '#human', start: 'bottom 70%', end: 'bottom 25%', scrub: true } });
    if (first) {
      first = false; const n = $$('#surface h1 b').flatMap(b => { const s = $('small', b); s?.remove(); const w = words(b); if (s) b.append(s); return w; });
      gsap.from(n, { yPercent: 110, duration: 1.5, ease: 'power4.out', stagger: 0.12 }); gsap.from('#surface .low>*,#surface small', { opacity: 0, y: 18, duration: 1.2, delay: 0.5, stagger: 0.1 });
    }
  });
  ScrollTrigger.refresh();
}

/* Language */
function setLang(l, save) {
  ctx?.revert(); ctx = null;
  lang = l; const D = l === 'pt' ? PT : EN; document.documentElement.lang = l === 'pt' ? 'pt-BR' : 'en';
  $$('[data-t]').forEach(e => { e.textContent = D[e.dataset.t] ?? EN[e.dataset.t]; });
  $$('[data-w]').forEach(e => { e.textContent = e.textContent; });
  $$('[data-p]').forEach(e => { e.textContent = PRODUCTS[e.dataset.p][l][e.dataset.k]; });
  $$('[data-ill]').forEach(e => { e.textContent = ILLUSTRATIVE[l]; });
  $$('#ask li').forEach((e, i) => { e.children[0].textContent = QUESTIONS[i][l][0]; e.children[1].textContent = QUESTIONS[i][l][1]; });
  $$('#labels div').forEach((e, i) => { e.children[0].textContent = LAYERS[l][i][0]; e.children[1].textContent = LAYERS[l][i][1]; });
  ticks.forEach((t, i) => { $('span', t).textContent = (l === 'pt' ? CHAPTERS_PT : CH_EN)[i]; });
  for (const k of ['pt', 'en']) $('#lang-' + k).setAttribute('aria-pressed', k === l);
  if (save) try { localStorage.setItem('jp-lang', l); } catch {}
  scene?.paint(l); measure(); motion();
}
for (const k of ['pt', 'en']) $('#lang-' + k).onclick = () => { if (k !== lang) { const p = P(); setLang(k, true); requestAnimationFrame(() => { measure(); go(yOf(p), true); }); } };

/* Position in the story */
let tops = [], end = 1;
function measure() { tops = sections.map(s => s.getBoundingClientRect().top + scrollY); end = Math.max(tops[8] + 1, document.documentElement.scrollHeight - innerHeight); }
const nextTop = i => i < 8 ? tops[i + 1] : end;
function P() { const y = scrollY; let i = 0; while (i < 8 && y >= tops[i + 1]) i++; return i + Math.min(1, Math.max(0, (y - tops[i]) / (nextTop(i) - tops[i]))); }
const yOf = p => { const i = Math.min(8, Math.floor(p)); return tops[i] + (p - i) * (nextTop(i) - tops[i]); };

/* Smooth scroll and links */
let lenis = null;
if (moving) {
  gsap.registerPlugin(ScrollTrigger);
  if (Lenis) { lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
}
function go(y, now) { if (lenis) lenis.scrollTo(y, { immediate: now, duration: Math.min(4, 1.2 + Math.abs(y - scrollY) / innerHeight * 0.08), force: true }); else scrollTo(0, y); }
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return; const s = $(a.getAttribute('href')); if (!s) return;
  e.preventDefault(); closeMenu(); measure(); const i = sections.indexOf(s); go(i > 0 && i !== 7 ? tops[i] + innerHeight * (i === 8 ? 1.1 : 0.12) : tops[i]); try { history.replaceState(null, '', a.getAttribute('href')); } catch {}
});
const head = $('#top'), menu = $('#menu');
function closeMenu() { head.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }
menu.onclick = () => menu.setAttribute('aria-expanded', head.classList.toggle('open'));
addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
$('#copy').onclick = async e => {
  const b = e.currentTarget, D = lang === 'pt' ? PT : EN;
  try { await navigator.clipboard.writeText('joaobrum108@gmail.com'); b.textContent = D.copied; } catch { getSelection().selectAllChildren($('a[href^=mailto]')); }
  setTimeout(() => { b.textContent = D.copy; }, 1800);
};

/* Gauge and navigation state */
const navFor = [-1, 0, 1, 1, 2, 3, 4, -1, 5], links = $$('#nav a'); let was = -1, hide;
function chrome(p) {
  const c = Math.min(8, Math.floor(p)); $('#fill').style.transform = `scaleY(${Math.min(1, p / 8)})`;
  if (c === was) return; was = c;
  ticks.forEach((t, i) => { t.classList.toggle('on', i === c); t.classList.toggle('show', i === c); i === c ? t.setAttribute('aria-current', 'step') : t.removeAttribute('aria-current'); });
  links.forEach((l, i) => l.classList.toggle('on', navFor[c] === i));
  clearTimeout(hide); hide = setTimeout(() => ticks[c].classList.remove('show'), 2400);
}
const labels = $('#labels'), tags = $$('#labels div');
function layerLabels(p) {
  const s = (a, b) => Math.min(1, Math.max(0, (p - a) / (b - a))), o = s(3.2, 3.25) * (1 - s(3.33, 3.38)); labels.style.visibility = o ? 'visible' : 'hidden'; if (!o) return;
  scene.layers(p).forEach(([x, y], i) => { const k = Math.min(1, Math.max(0, o * 2.4 - i * 0.28)); tags[i].style.opacity = k; tags[i].style.transform = `translate(${Math.min(x, innerWidth - tags[i].offsetWidth - 24)}px,${y - 12}px)`; });
}

/* Start: words first, world second */
let saved; try { saved = localStorage.getItem('jp-lang'); } catch {}
setLang(saved === 'pt' ? 'pt' : 'en'); chrome(P());
(document.fonts?.ready ?? Promise.resolve()).then(() => { measure(); if (moving) ScrollTrigger.refresh(); if (location.hash) { const i = sections.findIndex(s => '#' + s.id === location.hash); if (i > 0) go(tops[i] + innerHeight * 0.12, true); } });

const small = matchMedia('(max-width:760px),(pointer:coarse)').matches;
try {
  const { createScene } = await import('./scene/scene.js');
  scene = createScene($('#gl'), { small, still });
  await document.fonts?.load?.('500 30px Archivo').catch(() => {});
  scene.paint(lang);
} catch (e) { console.warn('3D world unavailable, showing the still version.', e); scene = null; }

let p = P(), last = performance.now(), t = 0, slow = 0, seen = 0, dead = false;
const frame = now => {
  const dt = Math.min(0.1, (now - last) / 1000), raw = now - last; last = now;
  const goal = P(); p += (goal - p) * (still ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(goal - p) < 1e-5) p = goal;
  chrome(goal); if (!scene || dead) return;
  t += dt; scene.render(p, still ? 8 : t, dt); layerLabels(p);
  if (!still && raw < 400 && !self.__keep) { slow = slow * 0.95 + raw * 0.05; if (++seen > 70 && slow > 25) { scene.lighten(); seen = 0; slow = 16; } }
};
if (scene) {
  addEventListener('pointermove', e => scene.pointer(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), { passive: true });
  $('#gl').addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; $('#gl').classList.remove('on'); });
  self.__jp = { at(v) { p = v; scene.render(v, 8, 0.016); layerLabels(v); }, yOf, P };
}
let vw = innerWidth;
addEventListener('resize', () => { if (small && innerWidth === vw) { measure(); return; } vw = innerWidth; scene?.resize(); measure(); if (still) frame(performance.now()); });
if (still || self.__hold) { frame(performance.now()); if (still) addEventListener('scroll', () => requestAnimationFrame(frame), { passive: true }); else addEventListener('scroll', () => chrome(P())); }
else { const loop = n => { requestAnimationFrame(loop); if (!document.hidden) frame(n); else last = n; }; requestAnimationFrame(loop); }
if (scene) $('#gl').classList.add('on');
