/**
 * Daniraw Photography — animaciones e interacción.
 * Se inicializa en cada página (astro:page-load) y se limpia antes de cambiar de página.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { Loop } from './loop';

gsap.registerPlugin(ScrollTrigger, SplitText);

const $ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => c.querySelector(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => [...c.querySelectorAll(s)] as T[];
const html = document.documentElement;
// Las animaciones y cintas funcionan siempre (cada cinta tiene botón de pausa).
const RM = () => false;
const fine = () => matchMedia('(hover:hover) and (pointer:fine)').matches;
const desk = () => matchMedia('(min-width:900px)').matches;
const pick = (s?: string) => { const p = String(s || '').split('|'); return html.lang === 'en' && p[1] ? p[1] : p[0]; };

let lenis: Lenis | null = null;
let loops: Loop[] = [];
let ctx: gsap.Context | null = null;
let mm: gsap.MatchMedia | null = null;
let ac = new AbortController();
let timers: number[] = [];
let rafId = 0;
let tickFn: ((t: number) => void) | null = null;
let busy = false;

/* ------------------------------------------------------------------ */
export function boot() {
  setupCursor();
  setupTransitions();
  // Clicks on in-page links (capture phase, before the router sees them)
  window.addEventListener('click', (e) => {
    const g = (e.target as HTMLElement).closest<HTMLElement>('[data-go]');
    if (g && !e.metaKey && !e.ctrlKey) { e.preventDefault(); e.stopPropagation(); go(g.dataset.go!, g.dataset.label || 'Daniraw'); }
  }, true);
  document.addEventListener('astro:page-load', init);
  document.addEventListener('astro:before-swap', destroy);
}

/* ---------------- page transitions (curtain) ---------------- */
// En móvil/táctil: fundido a negro con CSS (lo hace la tarjeta gráfica, no se traba).
const touch = () => matchMedia('(hover:none), (pointer:coarse)').matches;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
function fadeIn(): Promise<void> {
  const c = $('.curtain')!;
  gsap.killTweensOf([c, '#ctxt']); c.removeAttribute('style');
  c.classList.add('fade'); void c.offsetWidth; c.classList.add('on');
  return wait(260);
}
function fadeOut(): Promise<void> {
  const c = $('.curtain')!;
  c.classList.remove('on');
  return wait(300).then(() => { if (!c.classList.contains('on')) c.classList.remove('fade'); });
}
function curtainIn(label: string): Promise<void> {
  const curtain = $('.curtain')!, ctxt = $('#ctxt')!;
  if (RM()) return Promise.resolve();
  if (touch()) return fadeIn();
  ctxt.textContent = label;
  return new Promise((res) => {
    gsap.set(curtain, { visibility: 'visible', yPercent: 100 }); gsap.set(ctxt, { yPercent: 110 });
    gsap.timeline({ onComplete: () => res() })
      .to(curtain, { yPercent: 0, duration: 0.7, ease: 'expo.inOut' })
      .to(ctxt, { yPercent: 0, duration: 0.6, ease: 'expo.out' }, '-=.25');
  });
}
function curtainOut(): Promise<void> {
  const curtain = $('.curtain')!, ctxt = $('#ctxt')!;
  if (curtain.classList.contains('fade')) return fadeOut();
  if (getComputedStyle(curtain).visibility !== 'visible') return Promise.resolve();
  return new Promise((res) => {
    gsap.timeline({ onComplete: () => { gsap.set(curtain, { visibility: 'hidden' }); res(); } })
      .to(ctxt, { yPercent: -110, duration: 0.45, ease: 'expo.in' }, '+=.1')
      .to(curtain, { yPercent: -100, duration: 0.75, ease: 'expo.inOut' }, '-=.1');
  });
}
function setupTransitions() {
  document.addEventListener('astro:before-preparation', (e: any) => {
    const label = e.sourceElement?.dataset?.label || 'Daniraw';
    if (html.classList.contains('menu-open')) toggleMenu(false, true);
    const orig = e.loader;
    e.loader = async () => { await Promise.all([curtainIn(label), orig()]); };
  });
}
async function go(id: string, label: string) {
  if (busy) return; busy = true;
  const jumpNow = () => { if (html.classList.contains('menu-open')) toggleMenu(false, true); jump(id); };
  if (RM()) { jumpNow(); busy = false; return; }
  await curtainIn(label); jumpNow(); await curtainOut(); busy = false;
}
function jump(id: string) {
  const t = id === 'top' ? 0 : document.getElementById(id);
  if (t == null) return;
  if (lenis) lenis.scrollTo(t as any, { immediate: true, force: true });
  else if (t === 0) scrollTo(0, 0); else (t as HTMLElement).scrollIntoView();
}

/* ---------------- cursor (persistent) ---------------- */
function setupCursor() {
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my, fx = mx, fy = my;
  addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    const cur = $('.cur'); if (!cur) return;
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-cursor],.loop');
    if (t) { cur.classList.add('big'); $('.lbl', cur)!.textContent = t.classList.contains('loop') ? pick('Arrastrar|Drag') : pick(t.dataset.cursor); }
    else cur.classList.remove('big');
  });
  document.addEventListener('pointerleave', () => $('.cur')?.classList.add('hide'));
  document.addEventListener('pointerenter', () => $('.cur')?.classList.remove('hide'));
  const loop = () => {
    const cur = $('.cur'), fl = $('.float');
    if (fine()) {
      cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
      if (cur) cur.style.transform = `translate(${cx}px,${cy}px)`;
      if (fl) { fx += (mx - fx) * 0.1; fy += (my - fy) * 0.1; fl.style.transform = `translate(${fx - fl.offsetWidth / 2}px,${fy - fl.offsetHeight / 2}px) rotate(${(mx - fx) * 0.03}deg)`; }
    }
    requestAnimationFrame(loop);
  };
  loop();
}

/* ---------------- helpers ---------------- */
function watchImages(root: ParentNode = document) {
  $$<HTMLImageElement>('.ph img', root).forEach((i) => {
    if (i.dataset.w) return; i.dataset.w = '1';
    const ok = () => i.classList.add('ok');
    if (i.complete && i.naturalWidth) ok(); else { i.addEventListener('load', ok, { once: true }); i.addEventListener('error', ok, { once: true }); }
  });
}
const later = (fn: () => void, ms: number) => { timers.push(window.setTimeout(fn, ms)); };
const every = (fn: () => void, ms: number) => { timers.push(window.setInterval(fn, ms)); };
const on = (el: EventTarget | null | undefined, ev: string, fn: any, opts: AddEventListenerOptions = {}) => el?.addEventListener(ev, fn, { ...opts, signal: ac.signal });

/* ---------------- menu ---------------- */
function toggleMenu(open: boolean, instant = false) {
  const menu = $('#menu')!, btn = $('.menu-btn')!;
  html.classList.toggle('menu-open', open); btn.setAttribute('aria-expanded', String(open));
  if (open) lenis?.stop(); else lenis?.start();
  if (RM() || instant) { menu.style.visibility = open ? 'visible' : 'hidden'; menu.style.clipPath = open ? 'inset(0)' : 'inset(0 0 100% 0)'; return; }
  if (open) {
    gsap.set(menu, { visibility: 'visible' });
    gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.8, ease: 'expo.inOut' });
    gsap.fromTo($$('#menu .links .t'), { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.05, delay: 0.3 });
  } else gsap.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: 0.7, ease: 'expo.inOut', onComplete: () => { gsap.set(menu, { visibility: 'hidden' }); } });
}

/* ---------------- lightbox ---------------- */
function setupLightbox() {
  const lb = $('#lb'), img = $<HTMLImageElement>('#lbimg'); if (!lb || !img) return;
  let set: HTMLElement[] = [], i = 0, last: HTMLElement | null = null;
  const show = (n: number) => {
    i = (n + set.length) % set.length; const el = set[i]; img.classList.add('out');
    const pre = new Image(); pre.src = el.dataset.full!;
    const done = () => { img.src = pre.src; img.alt = el.dataset.cap || ''; img.classList.remove('out'); };
    pre.decode ? pre.decode().then(done, done) : (pre.onload = done);
    $('#lbc')!.textContent = `${String(i + 1).padStart(2, '0')} / ${String(set.length).padStart(2, '0')}`;
    $('#lbt')!.textContent = el.dataset.cap || ''; $('#lbx')!.textContent = el.dataset.exif || '';
  };
  const open = (el: HTMLElement) => { set = $$(`[data-lb="${el.dataset.lb}"]`).filter((x) => !x.closest('[data-clone]')); last = el; lb.classList.add('on'); lenis?.stop(); show(set.indexOf(el)); $('#lbclose')?.focus(); };
  const close = () => { lb.classList.remove('on'); lenis?.start(); last?.focus({ preventScroll: true }); };
  on(document, 'click', (e: MouseEvent) => { const el = (e.target as HTMLElement).closest<HTMLElement>('[data-lb]'); if (el) { e.preventDefault(); open(el); } });
  on(document, 'keydown', (e: KeyboardEvent) => {
    if (lb.classList.contains('on')) { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1); return; }
    const t = e.target as HTMLElement;
    if ((e.key === 'Enter' || e.key === ' ') && t.matches?.('[data-lb]')) { e.preventDefault(); open(t); }
    if (e.key === 'Escape' && html.classList.contains('menu-open')) toggleMenu(false);
  });
  on($('#lbclose'), 'click', close); on($('#lbprev'), 'click', () => show(i - 1)); on($('#lbnext'), 'click', () => show(i + 1));
  on(lb, 'click', (e: MouseEvent) => { const t = e.target as HTMLElement; if (t === lb || t.classList.contains('stage')) close(); });
  let sx: number | null = null; const st = $('.stage', lb);
  on(st, 'pointerdown', (e: PointerEvent) => (sx = e.clientX));
  on(st, 'pointerup', (e: PointerEvent) => { if (sx == null) return; const d = e.clientX - sx; sx = null; if (Math.abs(d) > 50) show(i + (d < 0 ? 1 : -1)); });
}

/* ---------------- services ---------------- */
function setupServices() {
  const items = $$('.svl li'); if (!items.length) return;
  const imgs = $$('.svpic img'), lbl = $('#svlbl');
  const showPic = (i: number) => { imgs.forEach((im, j) => im.classList.toggle('on', j === i)); if (lbl) lbl.textContent = (items[i].dataset.en || '').toUpperCase(); };
  const toggle = (li: HTMLElement, open: boolean) => {
    const b = $('.body', li)!; li.classList.toggle('on', open); $('button', li)!.setAttribute('aria-expanded', String(open));
    if (!RM()) gsap.to(b, { height: open ? 'auto' : 0, duration: 0.6, ease: 'expo.out', onComplete: () => ScrollTrigger.refresh() });
    else b.style.height = open ? 'auto' : '0';
  };
  items.forEach((li) => {
    const i = Number(li.dataset.i);
    on($('button', li), 'click', () => { const open = !li.classList.contains('on'); items.forEach((o) => { if (o !== li && o.classList.contains('on')) toggle(o, false); }); toggle(li, open); showPic(i); });
    on(li, 'pointerenter', () => { if (fine()) showPic(i); });
  });
}

/* ---------------- copy + form ---------------- */
async function copyText(txt: string, btn: HTMLElement) {
  const o = btn.textContent;
  try { await navigator.clipboard.writeText(txt); btn.textContent = btn.dataset.done || '✓'; later(() => (btn.textContent = o), 1600); } catch { /* ignore */ }
}
function setupForm() {
  on(document, 'click', (e: MouseEvent) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-copy]'); if (b) copyText(b.dataset.copy!, b); });
  const f = $<HTMLFormElement>('#form'); if (!f) return;
  const L = JSON.parse(f.dataset.l || '{}'); const key = f.dataset.key || ''; const to = f.dataset.email || '';
  $$<HTMLInputElement>('.fld input,.fld textarea', f).forEach((i) => {
    const fld = i.closest('.fld')!; const u = () => fld.classList.toggle('up', !!i.value);
    on(i, 'input', () => { u(); fld.classList.remove('bad'); }); on(i, 'change', u); u();
  });
  on(f, 'submit', async (e: SubmitEvent) => {
    e.preventDefault(); let ok = true;
    const val = (id: string) => ($<HTMLInputElement>('#' + id)!.value || '').trim();
    const chk = (id: string, c: boolean) => { $('#' + id)!.closest('.fld')!.classList.toggle('bad', !c); if (!c) ok = false; };
    const name = val('f-name'), mail = val('f-mail'), msg = val('f-msg'), date = val('f-date');
    const sel = $<HTMLSelectElement>('#f-type')!; const type = sel.options[sel.selectedIndex].text;
    chk('f-name', !!name); chk('f-mail', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)); chk('f-msg', !!msg);
    if (!ok) { $<HTMLElement>('.fld.bad input,.fld.bad textarea', f)?.focus(); return; }
    const st = $('#fstat')!; st.classList.add('on');
    const subject = `[Web] ${type} · ${name}`;
    const body = `${L.name}: ${name}\nEmail: ${mail}\n${L.project}: ${type}\n${date ? `${L.date}: ${date}\n` : ''}\n${msg}`;
    const btn = $<HTMLButtonElement>('button[type=submit]', f)!;
    if (key) {
      btn.disabled = true; st.textContent = L.sending;
      try {
        const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ access_key: key, subject, from_name: 'Daniraw Photography (web)', name, email: mail, project: type, date, message: msg, botcheck: (f.elements.namedItem('botcheck') as HTMLInputElement).checked }) });
        const j = await r.json();
        if (j.success) { st.innerHTML = `<b>${L.sent}</b>`; f.reset(); $$('.fld', f).forEach((x) => { if (!x.querySelector('select')) x.classList.remove('up'); }); }
        else throw new Error(j.message);
      } catch { st.innerHTML = `${L.error} <a href="mailto:${to}" style="text-decoration:underline">${to}</a>.`; }
      btn.disabled = false; return;
    }
    const href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    st.innerHTML = `<b>${L.ready}</b> ${L.fallback} ${to}.<div class="row"><a class="btn solid" href="${href}">${L.open}<span class="ar">→</span></a><button class="btn" type="button" id="copymsg">${L.copy}</button></div>`;
    const cm = $('#copymsg')!; cm.dataset.done = L.copied; on(cm, 'click', () => copyText(`${subject}\n\n${body}`, cm));
    location.href = href;
  });
}

/* ---------------- hero title fit ---------------- */
function fitHero() {
  const wrap = $('.hwrap'); if (!wrap) return;
  const m = !desk();
  const F = parseFloat(getComputedStyle(wrap).getPropertyValue('--F')) || 180;
  const lines: HTMLElement[][] = m ? [[$('.w1')!], [$('.w2')!], [$('.w3')!]] : [[$('.w1')!], [$('.w2')!, $('.w3')!]];
  const widths = lines.map((ws) => ws.reduce((s, w) => s + w.getBoundingClientRect().width, 0));
  let nf = F * Math.min(...widths.map((x) => wrap.clientWidth / x)) * 0.995;
  if (!m) nf = Math.min(nf, innerHeight * 0.36);
  wrap.style.setProperty('--F', nf + 'px');
}

/* ---------------- intro ---------------- */
function runIntro(heroIn: () => void) {
  const intro = $('.intro')!, vf = $('.vf.intro-only')!, dr = $<SVGElement>('.intro .dr')!, nm = $('.intro .name')!, hero = $('.hero')!;
  const vw = innerWidth, vh = innerHeight;
  const W = Math.min(vw * (vw < 700 ? 0.56 : 0.3), 380), s = W / 547, H = 460 * s, bx = (vw - W) / 2, by = (vh - H) / 2 - vh * 0.02;
  const box = { x: 0, y: 0, w: vw, h: vh, al: 30, av: 30, at: 2 };
  const apply = () => {
    vf.style.cssText = `left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${box.h}px;--al:${box.al}px;--av:${box.av}px;--at:${box.at}px`;
    hero.style.clipPath = `inset(${box.y}px ${vw - box.x - box.w}px ${vh - box.y - box.h}px ${box.x}px)`;
  };
  Object.assign(dr.style, { left: bx + (300 - 238) * s + 'px', top: by + (330 - 281) * s + 'px', width: 440 * s + 'px', height: 360 * s + 'px' });
  nm.style.top = by + H + Math.max(18, 44 * s) + 'px';
  const letters = $$('.intro .dr path');
  gsap.set(letters, { yPercent: 30, opacity: 0, clipPath: 'inset(100% 0 0 0)' }); gsap.set(nm, { opacity: 0, letterSpacing: '.8em' });
  gsap.set('.hero .cols', { scale: 1.35 });
  const bin = { x: bx, y: by, w: W, h: H, al: 222 * s, av: 91 * s, at: 25 * s };
  const bout = { x: 12, y: 12, w: vw - 24, h: vh - 24, al: 36, av: 36, at: 1.5 };
  apply();
  const tl = gsap.timeline({ onUpdate: apply, onComplete: () => {
    html.classList.remove('intro-on'); vf.remove(); intro.remove(); hero.style.clipPath = '';
    try { sessionStorage.setItem('dr-intro', '1'); } catch {}
    ScrollTrigger.refresh();
  } });
  tl.to(box, { ...bin, duration: 1, ease: 'expo.inOut' })
    .to(box, { x: bx - W * 0.03, y: by - H * 0.03, w: W * 1.06, h: H * 1.06, duration: 0.14, ease: 'power2.out' })
    .to(box, { ...bin, duration: 0.3, ease: 'back.out(3)' })
    .add(() => vf.classList.add('af'), '-=.25').add(() => vf.classList.remove('af'), '+=.12').add(() => vf.classList.add('af'), '+=.08').add(() => vf.classList.remove('af'), '+=.12')
    .to(letters, { yPercent: 0, opacity: 1, clipPath: 'inset(0% 0 0 0)', duration: 0.8, ease: 'expo.out', stagger: 0.09 }, 1.05)
    .to(nm, { opacity: 1, letterSpacing: '.32em', duration: 1, ease: 'expo.out' }, 1.2)
    .to(letters, { yPercent: -20, opacity: 0, duration: 0.45, ease: 'power3.in', stagger: 0.05 }, 2.05)
    .to(nm, { opacity: 0, duration: 0.3 }, 2.05)
    .to($('.intro .veil'), { opacity: 0, duration: 0.01 }, 2.4)
    .to(box, { ...bout, duration: 1.15, ease: 'expo.inOut' }, 2.4)
    .to('.hero .cols', { scale: 1.08, duration: 1.6, ease: 'expo.out' }, 2.55)
    .add(heroIn, 3.05);
  const skip = () => { if (tl.progress() < 1) tl.timeScale(5); };
  on($('.intro .skip'), 'click', skip); on(intro, 'click', skip); on(window, 'keydown', skip, { once: true });
}

/* ================================================================== */
function init() {
  ac = new AbortController(); timers = []; loops = [];
  const rm = RM(); html.classList.toggle('no-motion', rm);
  watchImages();
  fitHero(); on(window, 'resize', fitHero); document.fonts?.ready.then(fitHero);

  // menu
  on($('.menu-btn'), 'click', () => toggleMenu(!html.classList.contains('menu-open')));
  $$('#menu .links a').forEach((a) => on(a, 'pointerenter', () => $$('#menu .pic img').forEach((i) => i.classList.toggle('on', i.dataset.k === a.dataset.pic))));
  on($('#replay'), 'click', () => { try { sessionStorage.removeItem('dr-intro'); } catch {} scrollTo(0, 0); location.reload(); });

  setupLightbox(); setupServices(); setupForm();

  // pause buttons
  $$('.pause').forEach((b) => on(b, 'click', () => {
    const lp = loops.find((l) => l.el.id === b.dataset.for); if (!lp) return;
    lp.paused = !lp.paused; b.setAttribute('aria-pressed', String(lp.paused)); $('.pl-t', b)!.textContent = lp.paused ? b.dataset.off! : b.dataset.on!;
  }));

  // portfolio hover preview
  const fl = $('.float');
  if (fl && fine()) {
    const imgs = $$('img', fl);
    $$('.cats a').forEach((a) => {
      on(a, 'pointerenter', () => { fl.classList.add('on'); imgs.forEach((im, i) => im.classList.toggle('on', String(i) === a.dataset.i)); });
      on(a, 'pointerleave', () => fl.classList.remove('on'));
    });
  }

  if (rm) {
    html.classList.remove('intro-on'); $('.intro')?.remove(); $$('.vf.intro-only').forEach((v) => v.remove());
    $$('.clip-rv').forEach((e) => e.classList.remove('clip-rv'));
    afterReady(); return;
  }

  // smooth scroll
  lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update); (window as any).__lenis = lenis;
  tickFn = (t: number) => lenis?.raf(t * 1000);
  gsap.ticker.add(tickFn); gsap.ticker.lagSmoothing(0);

  // marquees
  const names = $('#names'), logos = $('#logos');
  if (names) loops.push(new Loop(names, { speed: 70 }));
  if (logos) loops.push(new Loop(logos, { speed: 52 }));
  $$('.hero .col').forEach((c, i) => loops.push(new Loop(c, { axis: 'y', speed: [26, 38, 22, 34][i], dir: i % 2 ? 1 : -1, hover: false, drag: false })));
  let last = performance.now(), vel = 0;
  const step = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    vel += (Math.abs(lenis?.velocity || 0) - vel) * Math.min(1, dt * 6);
    const boost = Math.min(900, vel * 18);
    loops.forEach((l) => l.tick(dt, boost));
    rafId = requestAnimationFrame(step);
  };
  rafId = requestAnimationFrame(step);

  ctx = gsap.context(() => animate());
  afterReady();
}

function afterReady() {
  ScrollTrigger.refresh();
  if (location.hash.length > 1) { const id = decodeURIComponent(location.hash.slice(1)); later(() => jump(id), 60); }
  later(() => { curtainOut(); }, 80);
}

function animate() {
  const split = (el: Element, type: 'chars' | 'words') => SplitText.create(el, { type: type === 'chars' ? 'words,chars' : 'words', wordsClass: 'word' });
  const nav = $('#nav')!;
  lenis!.on('scroll', ({ scroll, direction, limit }: any) => {
    nav.classList.toggle('hide', direction === 1 && scroll > innerHeight * 0.9 && !html.classList.contains('menu-open'));
    const pb = $('#progbar'); if (pb) pb.style.transform = `scaleX(${limit ? scroll / limit : 0})`;
  });

  /* hero */
  const hero = $('.hero');
  if (hero) {
    $$('.hero h1 .w').forEach((w) => split(w, 'chars'));
    gsap.set('.hero h1 .w .char', { yPercent: 115 }); gsap.set('[data-hr]', { opacity: 0, y: 24 }); gsap.set('.hud', { opacity: 0 });
    const heroIn = () => gsap.timeline()
      .to('.hero h1 .w .char', { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.028 })
      .to('[data-hr]', { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.1 }, '-=1')
      .to('.hud', { opacity: 1, duration: 0.8 }, '-=.8')
      .fromTo('.hero-vf', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0)
      .to('.nav', { opacity: 1, duration: 0.8 }, 0);
    if (html.classList.contains('intro-on') && $('.intro')) runIntro(heroIn);
    else { $$('.vf.intro-only').forEach((v) => v.remove()); $('.intro')?.remove(); html.classList.remove('intro-on'); gsap.delayedCall(0.15, heroIn); }

    const hud = $('.hud'); const data: [string, string][] = JSON.parse(hud?.dataset.hud || '[]');
    const ht = $('#hudtxt'), hx = $('#hudexif'); let hi = 0;
    const scramble = (el: HTMLElement | null, txt: string) => {
      if (!el) return; const ch = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·'; let f = 0; const n = 12;
      const id = window.setInterval(() => { f++; el.textContent = txt.split('').map((c, i) => (c === ' ' ? ' ' : i < (txt.length * f) / n ? c : ch[(Math.random() * ch.length) | 0])).join(''); if (f >= n) { clearInterval(id); el.textContent = txt; } }, 40);
    };
    if (data.length) every(() => { if (document.hidden || scrollY > innerHeight) return; hi = (hi + 1) % data.length; scramble(ht, data[hi][0]); scramble(hx, data[hi][1]); }, 3200);
    gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
      .to('.hero h1', { yPercent: -28, opacity: 0.15, ease: 'none' }, 0).to('.hero .cols', { scale: 1.2, ease: 'none' }, 0).to('.hero .row', { y: -80, opacity: 0, ease: 'none' }, 0);
  }

  /* manifesto */
  $$('.mani p.split').forEach((p) => {
    const sp = split(p, 'words');
    gsap.fromTo(sp.words, { opacity: 0.12 }, { opacity: 1, ease: 'none', stagger: 0.05, scrollTrigger: { trigger: '.mani', start: 'top 70%', end: 'center 40%', scrub: true } });
  });

  /* headings + reveals */
  $$('[data-split]').forEach((h) => { const sp = split(h, 'chars'); (h as HTMLElement).style.overflow = 'hidden'; gsap.from(sp.chars, { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.025, scrollTrigger: { trigger: h, start: 'top 88%' } }); });
  $$('[data-rv]').forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
  $$('.clip-rv').forEach((el) => gsap.fromTo(el, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 85%' } }));
  $$('.cats li, .svl li').forEach((li) => gsap.from(li, { y: 50, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: li, start: 'top 94%' } }));
  const gfigs = $$('.gpage .gfig');
  if (gfigs.length) gfigs.forEach((f, i) => gsap.from(f, { y: 70, opacity: 0, duration: 1.1, ease: 'expo.out', delay: i < 3 ? 0.3 + i * 0.08 : 0, scrollTrigger: { trigger: f, start: 'top 95%' } }));
  if ($('.gpage')) gsap.from('.gpage .others a', { y: 20, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.04, delay: 0.4 });

  /* players cycle */
  $$('.pcard').forEach((c) => {
    const ims = $$('.ph img', c); if (ims.length < 2) return; let i = 0, id = 0;
    const nxt = () => { ims[i].style.opacity = i ? '0' : ''; i = (i + 1) % ims.length; ims[i].style.opacity = '1'; if (i === 0) ims.forEach((m, j) => { if (j) m.style.opacity = '0'; }); };
    const reset = () => { clearInterval(id); ims.forEach((m, j) => (m.style.opacity = j ? '0' : '')); i = 0; };
    if (fine()) { on(c, 'pointerenter', () => { nxt(); id = window.setInterval(nxt, 900); timers.push(id); }); on(c, 'pointerleave', reset); }
    else ScrollTrigger.create({ trigger: c, start: 'top 80%', end: 'bottom 20%', onToggle: (st) => { clearInterval(id); if (st.isActive) { id = window.setInterval(nxt, 2200); timers.push(id); } } });
  });

  /* footer wordmark */
  gsap.from('.ft .wm span', { yPercent: 100, ease: 'expo.out', duration: 1.4, stagger: 0.06, scrollTrigger: { trigger: '.ft', start: 'top 85%' } });

  mm = gsap.matchMedia();
  mm.add('(min-width:900px)', () => {
    const md = $('.md');
    if (md) {
      const fr = $('.md .frame')!;
      const setClip = () => { const vw = innerWidth, vh = innerHeight; const fw = Math.min(vw * 0.3, 420), fh = Math.min(fw * 1.5, vh * 0.76); md.style.setProperty('--cx', ((vw - fw) / 2 / vw) * 100 + '%'); md.style.setProperty('--cy', ((vh - fh) / 2 / vh) * 100 + '%'); };
      setClip(); window.addEventListener('resize', setClip);
      gsap.timeline({ scrollTrigger: { trigger: md, start: 'top top', end: '+=160%', pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true } })
        .to(fr, { clipPath: () => `inset(0% ${Math.max(0, ((innerWidth - innerHeight * 2 / 3) / 2 / innerWidth) * 100)}%)`, ease: 'power2.inOut', duration: 1 }, 0)
        .to('.md .frame img', { scale: 1, ease: 'power2.inOut', duration: 1 }, 0)
        .to('.md .b1', { xPercent: -60, opacity: 0, ease: 'power2.in', duration: 0.8 }, 0)
        .to('.md .b2', { xPercent: 60, opacity: 0, ease: 'power2.in', duration: 0.8 }, 0)
        .to('.md .blur', { opacity: 1, ease: 'none', duration: 0.8 }, 0.2)
        .to('.md .cap', { opacity: 1, duration: 0.3 }, 0.75);
      const rail = $('.hz .rail')!; const dist = () => rail.scrollWidth - innerWidth;
      gsap.to(rail, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.hz', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: (st) => { const p = $('#hzprog'); if (p) p.style.transform = `scaleX(${st.progress})`; } } });
      return () => window.removeEventListener('resize', setClip);
    }
  });
  mm.add('(min-width:900px)', () => {
    if ($('.tr')) $$('.cols3 .c').forEach((c, i) => gsap.fromTo(c, { y: [30, 100, 60][i] }, { y: [-30, -100, -60][i], ease: 'none', scrollTrigger: { trigger: '.tr', start: 'top bottom', end: 'bottom top', scrub: true } }));
    if ($('.ab')) {
      gsap.fromTo('.ab', { clipPath: 'inset(0% 5% 0% 5% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.ab', start: 'top bottom', end: 'top 15%', scrub: true } });
      gsap.fromTo('.ab .pic .ph img', { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: 'none', scrollTrigger: { trigger: '.ab .pic', start: 'top bottom', end: 'bottom top', scrub: true } });
    }
    if ($('#huge')) gsap.fromTo('#huge', { xPercent: 5 }, { xPercent: -5, ease: 'none', scrollTrigger: { trigger: '.ct', start: 'top bottom', end: 'center top', scrub: true } });
  });
  mm.add('(max-width:899px)', () => {
    if ($('.md')) gsap.from('.md .frame img', { scale: 1.25, ease: 'none', scrollTrigger: { trigger: '.md .frame', start: 'top bottom', end: 'bottom top', scrub: true } });
    $$('.hz figure, .cols3 .ph').forEach((f) => gsap.from(f, { y: 50, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: f, start: 'top 92%' } }));
    if ($('.ab')) gsap.fromTo('.ab', { clipPath: 'inset(0% 3% 0% 3% round 20px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.ab', start: 'top bottom', end: 'top 30%', scrub: true } });
  });

  /* section indicator — created last so positions include pin spacing */
  const secEl = $('#secname'); let cur = '';
  $$('[data-sec]').forEach((s) => ScrollTrigger.create({ trigger: s, start: 'top 50%', end: 'bottom 50%', onToggle: (st) => {
    const name = s.dataset.sec!; if (!st.isActive || name === cur || !secEl) return; cur = name;
    gsap.to(secEl, { yPercent: -100, duration: 0.25, ease: 'power2.in', onComplete: () => { secEl.textContent = name; gsap.fromTo(secEl, { yPercent: 100 }, { yPercent: 0, duration: 0.4, ease: 'expo.out' }); } });
  } }));
  ScrollTrigger.sort();
  on(window, 'load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => { ScrollTrigger.refresh(); loops.forEach((l) => l.measure()); });
}

function destroy() {
  ac.abort();
  timers.forEach((t) => { clearTimeout(t); clearInterval(t); }); timers = [];
  cancelAnimationFrame(rafId);
  loops.forEach((l) => l.destroy()); loops = [];
  mm?.revert(); mm = null; ctx?.revert(); ctx = null;
  ScrollTrigger.getAll().forEach((s) => s.kill());
  if (tickFn) gsap.ticker.remove(tickFn); tickFn = null;
  lenis?.destroy(); lenis = null;
  html.classList.remove('menu-open');
}
