/* Multi-world 2.5D scroll-driven parallax engine for martyneast.co.uk.
 * Compiled by Astro into /_astro/*.js so strict CSP (script-src 'self') stays intact. */

const root = document.documentElement;
const track = document.getElementById('scroll-track');
const header = document.getElementById('corner-header');
const rail = document.getElementById('world-rail');

if (track && header && rail) {
  const railBtns = Array.from(rail.querySelectorAll<HTMLButtonElement>('button[data-jump]'));
  const worlds = [
    document.getElementById('world-1'),
    document.getElementById('world-2'),
    document.getElementById('world-3'),
    document.getElementById('world-4'),
    document.getElementById('world-5'),
  ].filter((el): el is HTMLElement => el !== null);

  const w1Bg = document.getElementById('w1-bg');
  const w1Title = document.getElementById('w1-title');
  const w1Fg = document.getElementById('w1-fg');
  const w1Copy = document.getElementById('w1-copy');

  const w2Bg = document.getElementById('w2-bg');
  const w2Fg = document.getElementById('w2-fg');
  const w2Beat = document.getElementById('w2-beat');

  const w3Bg = document.getElementById('w3-bg');
  const w3Fg = document.getElementById('w3-fg');
  const w3Beat = document.getElementById('w3-beat');

  const w4Bg = document.getElementById('w4-bg');
  const w4Fg = document.getElementById('w4-fg');
  const w4Beat = document.getElementById('w4-beat');

  const w5Bg = document.getElementById('w5-bg');
  const w5Fg = document.getElementById('w5-fg');
  const w5Beat = document.getElementById('w5-beat');

  const wipe12 = document.getElementById('wipe-12');
  const wipe23L = document.getElementById('wipe-23-l');
  const wipe23R = document.getElementById('wipe-23-r');
  const wipe34 = document.getElementById('wipe-34');
  const wipe45 = document.getElementById('wipe-45');

  const params = new URLSearchParams(window.location.search);
  const forcedP = params.has('p') ? Math.max(0, Math.min(1, parseFloat(params.get('p') ?? '0') || 0)) : null;
  const reducedMotion =
    params.get('reducedMotion') === '1' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isQA = params.get('screenshot') === '1' || forcedP !== null;

  /* 1. Simply | Technically view switcher */
  const viewBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-set-view]'));
  function setView(view: string) {
    root.setAttribute('data-view', view);
    viewBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setView === view)));
  }
  viewBtns.forEach((b) => b.addEventListener('click', () => setView(b.dataset.setView ?? 'simply')));
  setView(params.get('mode') === 'technically' ? 'technically' : 'simply');

  /* 2. Scroll progress & pointer parallax helpers */
  const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
  const invLerp = (a: number, b: number, v: number) => clamp01((v - a) / (b - a));
  const easeIO = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  function readScrollP(): number {
    if (forcedP !== null) return forcedP;
    const maxScroll = Math.max(1, track!.offsetHeight - window.innerHeight);
    return clamp01(window.scrollY / maxScroll);
  }

  function jumpToP(pVal: number) {
    if (forcedP !== null) return;
    if (reducedMotion) {
      const idx = Math.min(worlds.length - 1, Math.max(0, WORLD_STOPS.findIndex((s) => Math.abs(s - pVal) < 0.05)));
      worlds[idx]?.scrollIntoView({ behavior: 'auto' });
      return;
    }
    const maxScroll = Math.max(1, track!.offsetHeight - window.innerHeight);
    window.scrollTo({ top: pVal * maxScroll, behavior: 'smooth' });
  }

  const WORLD_STOPS = [0.0, 0.3, 0.52, 0.73, 0.95];

  document.querySelectorAll<HTMLElement>('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = parseFloat(btn.dataset.jump ?? '0');
      jumpToP(target);
    });
  });

  const homeBtn = document.getElementById('btn-home');
  homeBtn?.addEventListener('click', () => jumpToP(0));

  // Support /#contact links from subpages (/projects, /cv)
  if (window.location.hash === '#contact' && forcedP === null) {
    requestAnimationFrame(() => jumpToP(0.95));
  }

  let targetP = forcedP !== null ? forcedP : readScrollP();
  let curP = targetP;
  let ptrTargetX = 0;
  let ptrTargetY = 0;
  let ptrX = 0;
  let ptrY = 0;

  if (forcedP === null && !reducedMotion) {
    window.addEventListener(
      'scroll',
      () => {
        targetP = readScrollP();
      },
      { passive: true },
    );
  }

  if (!reducedMotion && !isQA) {
    window.addEventListener(
      'pointermove',
      (e) => {
        ptrTargetX = (e.clientX / window.innerWidth - 0.5) * 2;
        ptrTargetY = (e.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true },
    );
  }

  window.addEventListener('keydown', (e) => {
    if (reducedMotion) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      const next = WORLD_STOPS.find((s) => s > curP + 0.04);
      if (next !== undefined) {
        e.preventDefault();
        jumpToP(next);
      }
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      const prev = [...WORLD_STOPS].reverse().find((s) => s < curP - 0.04);
      if (prev !== undefined) {
        e.preventDefault();
        jumpToP(prev);
      }
    }
  });

  function setWorldState(idx: number, active: boolean, z: number, clip: string) {
    const w = worlds[idx];
    if (!w) return;
    w.classList.toggle('is-active', active);
    w.style.zIndex = String(z);
    w.style.clipPath = clip;
  }

  function render(p: number) {
    const showChrome = p > 0.035;
    header!.classList.toggle('is-visible', showChrome);
    rail!.classList.toggle('is-visible', showChrome);

    let dom = 0;
    if (p >= 0.83) dom = 4;
    else if (p >= 0.63) dom = 3;
    else if (p >= 0.41) dom = 2;
    else if (p >= 0.19) dom = 1;

    const tone = worlds[dom]?.dataset.worldTone ?? 'light';
    root.setAttribute('data-tone', tone);
    railBtns.forEach((b, i) => b.setAttribute('aria-current', String(i === dom)));

    if (wipe12) wipe12.style.display = 'none';
    if (wipe23L) wipe23L.style.display = 'none';
    if (wipe23R) wipe23R.style.display = 'none';
    if (wipe34) wipe34.style.display = 'none';
    if (wipe45) wipe45.style.display = 'none';

    const w1On = p < 0.22;
    const w2On = p >= 0.16 && p < 0.415;
    const w3On = p >= 0.41 && p < 0.66;
    const w4On = p >= 0.6 && p < 0.86;
    const w5On = p >= 0.8;

    let c1 = 'none';
    let c2 = 'none';
    let c3 = 'none';
    let c4 = 'none';
    let c5 = 'none';

    // Wipe 1 -> 2: Solid Smoked Oak Pillar (Right -> Left)
    if (p >= 0.16 && p <= 0.22 && wipe12) {
      const t = easeIO(invLerp(0.16, 0.22, p));
      const centerPct = 114 - t * 128;
      wipe12.style.display = 'block';
      wipe12.style.transform = `translate3d(${(centerPct - 14).toFixed(2)}vw, 0, 0)`;
      c2 = `inset(0 0 0 ${Math.max(0, Math.min(100, centerPct)).toFixed(2)}%)`;
    }

    // Wipe 2 -> 3: Symmetrical Parting Frosted-Glass Clinic Doors
    if (p >= 0.38 && p <= 0.44 && wipe23L && wipe23R) {
      const raw = invLerp(0.38, 0.44, p);
      let closeAmt = 0;
      if (raw < 0.46) closeAmt = easeIO(raw / 0.46);
      else if (raw <= 0.54) closeAmt = 1;
      else closeAmt = 1 - easeIO((raw - 0.54) / 0.46);

      wipe23L.style.display = 'block';
      wipe23R.style.display = 'block';
      const shift = (1 - closeAmt) * 104;
      wipe23L.style.transform = `translate3d(-${shift.toFixed(2)}%, 0, 0)`;
      wipe23R.style.transform = `translate3d(${shift.toFixed(2)}%, 0, 0)`;
    }

    // Wipe 3 -> 4: Rising Limestone Lintel (Bottom -> Top)
    if (p >= 0.6 && p <= 0.66 && wipe34) {
      const t = easeIO(invLerp(0.6, 0.66, p));
      const centerVh = 115 - t * 130;
      wipe34.style.display = 'block';
      wipe34.style.transform = `translate3d(0, ${(centerVh - 15).toFixed(2)}vh, 0)`;
      c4 = `inset(${Math.max(0, Math.min(100, centerVh)).toFixed(2)}% 0 0 0)`;
    }

    // Wipe 4 -> 5: Dark Anodized Steel Observatory Column (Right -> Left)
    if (p >= 0.8 && p <= 0.86 && wipe45) {
      const t = easeIO(invLerp(0.8, 0.86, p));
      const centerPct = 114 - t * 128;
      wipe45.style.display = 'block';
      wipe45.style.transform = `translate3d(${(centerPct - 14).toFixed(2)}vw, 0, 0)`;
      c5 = `inset(0 0 0 ${Math.max(0, Math.min(100, centerPct)).toFixed(2)}%)`;
    }

    setWorldState(0, w1On, 10, c1);
    setWorldState(1, w2On, 12, c2);
    setWorldState(2, w3On, 14, c3);
    setWorldState(3, w4On, 16, c4);
    setWorldState(4, w5On, 18, c5);

    const px = reducedMotion ? 0 : ptrX;
    const py = reducedMotion ? 0 : ptrY;

    if (w1On) {
      const l = invLerp(0.0, 0.2, p);
      if (w1Bg) w1Bg.style.transform = `translate3d(${(-px * 16).toFixed(1)}px, ${(-py * 10 - l * 36).toFixed(1)}px, 0) scale(${(1.04 + l * 0.07).toFixed(4)})`;
      if (w1Title) {
        w1Title.style.transform = `translate3d(${(px * 10).toFixed(1)}px, ${(py * 6 - l * 84).toFixed(1)}px, 0)`;
        w1Title.style.opacity = clamp01(1 - l * 1.45).toFixed(3);
      }
      if (w1Copy) w1Copy.style.opacity = clamp01(1 - l * 1.85).toFixed(3);
      if (w1Fg) w1Fg.style.transform = `translate3d(${(px * 44 + l * 96).toFixed(1)}px, ${(py * 22 + l * 28).toFixed(1)}px, 0) scale(${(1.03 + l * 0.12).toFixed(4)})`;
    }

    if (w2On) {
      const l = invLerp(0.2, 0.4, p);
      if (w2Bg) w2Bg.style.transform = `translate3d(${(-px * 16 - (l - 0.5) * 56).toFixed(1)}px, ${(-py * 10).toFixed(1)}px, 0) scale(${(1.05 + l * 0.05).toFixed(4)})`;
      if (w2Fg) w2Fg.style.transform = `translate3d(${(px * 46 - (l - 0.5) * 140).toFixed(1)}px, ${(py * 18).toFixed(1)}px, 0) scale(${(1.03 + l * 0.08).toFixed(4)})`;
      if (w2Beat) w2Beat.style.transform = `translate3d(0, ${((0.5 - l) * 26).toFixed(1)}px, 0)`;
    }

    if (w3On) {
      const l = invLerp(0.42, 0.62, p);
      if (w3Bg) w3Bg.style.transform = `translate3d(${(-px * 16 + (l - 0.5) * 52).toFixed(1)}px, ${(-py * 10).toFixed(1)}px, 0) scale(${(1.05 + l * 0.05).toFixed(4)})`;
      if (w3Fg) w3Fg.style.transform = `translate3d(${(px * 44 - (l - 0.5) * 130).toFixed(1)}px, ${(py * 18).toFixed(1)}px, 0) scale(${(1.03 + l * 0.08).toFixed(4)})`;
      if (w3Beat) w3Beat.style.transform = `translate3d(0, ${((0.5 - l) * 26).toFixed(1)}px, 0)`;
    }

    if (w4On) {
      const l = invLerp(0.64, 0.82, p);
      if (w4Bg) w4Bg.style.transform = `translate3d(${(-px * 16 - (l - 0.5) * 44).toFixed(1)}px, ${(-py * 10 + (l - 0.5) * 30).toFixed(1)}px, 0) scale(${(1.05 + l * 0.05).toFixed(4)})`;
      if (w4Fg) w4Fg.style.transform = `translate3d(${(px * 46 + (l - 0.5) * 120).toFixed(1)}px, ${(py * 20 + (l - 0.5) * 34).toFixed(1)}px, 0) scale(${(1.03 + l * 0.09).toFixed(4)})`;
      if (w4Beat) w4Beat.style.transform = `translate3d(0, ${((0.5 - l) * 24).toFixed(1)}px, 0)`;
    }

    if (w5On) {
      const l = invLerp(0.84, 1.0, p);
      if (w5Bg) w5Bg.style.transform = `translate3d(${(-px * 16).toFixed(1)}px, ${(-py * 10 - l * 32).toFixed(1)}px, 0) scale(${(1.04 + l * 0.06).toFixed(4)})`;
      if (w5Fg) w5Fg.style.transform = `translate3d(${(px * 44 - l * 64).toFixed(1)}px, ${(py * 20).toFixed(1)}px, 0) scale(${(1.03 + l * 0.07).toFixed(4)})`;
      if (w5Beat) w5Beat.style.transform = `translate3d(0, ${((0.5 - l) * 22).toFixed(1)}px, 0)`;
    }
  }

  if (reducedMotion) {
    // Reduced-motion mode uses CSS stacked layout; mark ready for QA
    document.body.id = 'screenshot-ready';
  } else if (isQA) {
    render(curP);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        document.body.id = 'screenshot-ready';
      }),
    );
  } else {
    const loop = () => {
      curP += (targetP - curP) * 0.11;
      if (Math.abs(targetP - curP) < 0.0001) curP = targetP;
      ptrX += (ptrTargetX - ptrX) * 0.08;
      ptrY += (ptrTargetY - ptrY) * 0.08;
      render(curP);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}
