/**
 * Marquesina en bucle continuo sin saltos.
 * Clona los elementos hasta llenar el ancho y desplaza por el tamaño exacto de un juego,
 * así el reinicio es invisible. Se frena al pasar el ratón, se puede arrastrar y pausar.
 */
const fine = () => matchMedia('(hover:hover) and (pointer:fine)').matches;

export class Loop {
  el: HTMLElement; track: HTMLElement; axis: 'x' | 'y'; base: number; dir: number;
  v: number; pos = 0; S = 0; paused = false; hover = false; drag = false; fling = 0; vis = true; react: boolean;
  orig: HTMLElement[]; private ro: ResizeObserver; private io: IntersectionObserver; private ac = new AbortController();

  constructor(el: HTMLElement, o: { axis?: 'x' | 'y'; speed?: number; dir?: number; hover?: boolean; drag?: boolean; react?: boolean } = {}) {
    this.el = el; this.track = el.querySelector('.lt') as HTMLElement;
    this.axis = o.axis || 'x'; this.base = o.speed || Number(el.dataset.speed) || 60; this.dir = o.dir || -1;
    this.v = this.base; this.react = o.react !== false;
    this.orig = [...this.track.children] as HTMLElement[];
    this.measure();
    this.ro = new ResizeObserver(() => this.measure()); this.ro.observe(el);
    this.io = new IntersectionObserver((es) => { this.vis = es[0].isIntersecting; }, { rootMargin: '100px' }); this.io.observe(el);
    const sig = { signal: this.ac.signal };
    if (o.hover !== false && fine()) {
      el.addEventListener('pointerenter', () => (this.hover = true), sig);
      el.addEventListener('pointerleave', () => (this.hover = false), sig);
    }
    if (o.drag !== false && this.axis === 'x') this.bindDrag();
  }
  private at(n: HTMLElement) { return this.axis === 'x' ? n.offsetLeft : n.offsetTop; }
  measure() {
    this.track.querySelectorAll('[data-clone]').forEach((n) => n.remove());
    const box = this.axis === 'x' ? this.el.clientWidth : this.el.clientHeight;
    const add = () => {
      const f = document.createDocumentFragment();
      this.orig.forEach((n) => {
        const c = n.cloneNode(true) as HTMLElement; c.dataset.clone = '1'; c.setAttribute('aria-hidden', 'true');
        c.querySelectorAll('img').forEach((i) => { i.alt = ''; i.loading = 'eager'; });
        f.appendChild(c);
      });
      this.track.appendChild(f);
    };
    add();
    const first = this.track.querySelector('[data-clone]') as HTMLElement;
    this.S = this.at(first) - this.at(this.orig[0]);
    let guard = 0;
    const size = () => (this.axis === 'x' ? this.track.scrollWidth : this.track.scrollHeight);
    while (this.S > 0 && size() < box + this.S * 1.2 && guard++ < 12) add();
    if (this.S) this.pos = ((this.pos % this.S) - this.S) % this.S;
    this.track.querySelectorAll('img').forEach((i) => { const im = i as HTMLImageElement; if (im.complete) im.classList.add('ok'); else im.addEventListener('load', () => im.classList.add('ok'), { once: true }); });
  }
  private bindDrag() {
    let x0 = 0, p0 = 0, lx = 0, lt = 0, id: number | null = null, moved = false;
    const el = this.el, sig = { signal: this.ac.signal };
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return; id = e.pointerId; x0 = lx = e.clientX; p0 = this.pos; lt = performance.now(); moved = false; this.drag = true; this.fling = 0;
    }, sig);
    el.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - x0;
      if (!moved && Math.abs(dx) > 6) { moved = true; el.classList.add('dragging'); try { el.setPointerCapture(id!); } catch {} }
      if (moved) { this.pos = p0 + dx; const now = performance.now(); this.fling = ((e.clientX - lx) / Math.max(1, now - lt)) * 1000; lx = e.clientX; lt = now; }
    }, sig);
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return; id = null; this.drag = false; el.classList.remove('dragging');
      if (!moved) this.fling = 0; this.fling = Math.max(-3000, Math.min(3000, this.fling));
    };
    el.addEventListener('pointerup', up, sig); el.addEventListener('pointercancel', up, sig);
    el.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, { capture: true, signal: this.ac.signal });
  }
  tick(dt: number, boost: number) {
    if (!this.S) return;
    const stop = this.paused || this.hover || this.drag;
    const goal = stop ? 0 : this.base;
    this.v += (goal - this.v) * Math.min(1, dt * (goal ? 2.2 : 5));
    let mv = this.dir * this.v * dt;
    if (!stop && this.react) mv += this.dir * boost * dt;
    if (!this.drag && Math.abs(this.fling) > 1) { mv += this.fling * dt; this.fling *= Math.pow(0.04, dt); }
    if (!this.drag) this.pos += mv;
    const S = this.S; this.pos = ((this.pos % S) - S) % S;
    if (this.vis) this.track.style.transform = this.axis === 'x' ? `translate3d(${this.pos}px,0,0)` : `translate3d(0,${this.pos}px,0)`;
  }
  destroy() { this.ac.abort(); this.ro.disconnect(); this.io.disconnect(); }
}
