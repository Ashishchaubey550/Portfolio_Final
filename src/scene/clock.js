// One clock for the whole page. It follows the scroll position smoothly, and the words, the 3D,
// the screens and the colour are all worked out from it, so they always move together.
//
// Each section is a "beat". Its words stay in place while the visitor scrolls through it:
//   in ... a   the words arrive and the object finishes moving into place
//   a ... b    everything holds
//   b ... out  the words leave and the object sets off for the next beat
export const HALF = 0.4; // how long arriving and leaving take, in screens

export const clock = { y: 0, beats: [] };
const followers = new Set();

export const follow = (run) => {
  followers.add(run);
  return () => followers.delete(run);
};

export const beat = (id) => clock.beats.find((b) => b.id === id);

// How far through the hold of a beat we are, 0 to 1
export const within = (id) => {
  const b = beat(id);
  return b ? Math.min(1, Math.max(0, (clock.y - b.a) / Math.max(1, b.b - b.a))) : 0;
};

export const measureBeats = () => {
  const sections = [...document.querySelectorAll('[data-beat]')];
  clock.beats = sections.map((el, i) => {
    const pin = el.firstElementChild;
    const screen = parseFloat(getComputedStyle(pin).minHeight) || window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const out = top + el.offsetHeight - pin.offsetHeight;
    const first = i === 0;
    const last = i === sections.length - 1;
    return { id: el.id, el, in: first ? -2 : top, a: first ? -1 : top + HALF * screen, b: last ? Infinity : out - HALF * screen, out: last ? Infinity : out };
  });
};

// Where the visitor is, in a form that survives a new window size
const KEY = 'portfolio-place';
const whereNow = () => {
  const b = clock.beats.find((one) => clock.y < one.out);
  return b && { id: b.id, part: b.b === Infinity ? 1 : (clock.y - b.a) / Math.max(1, b.b - b.a) };
};
const goBackTo = (place) => {
  const b = place && beat(place.id);
  if (!b || b.a < 0) return;
  const part = Math.min(1, Math.max(0, place.part));
  window.scrollTo({ top: b.b === Infinity ? b.a + 1 : b.a + 1 + (b.b - b.a - 2) * part, behavior: 'instant' });
  clock.y = window.scrollY;
};

export const startClock = () => {
  measureBeats();
  clock.y = window.scrollY;
  // A refresh returns to the same section
  if (performance.getEntriesByType('navigation')[0]?.type === 'reload' && !window.location.hash) {
    try { goBackTo(JSON.parse(sessionStorage.getItem(KEY))); } catch { /* start from the top */ }
  }
  const remember = () => {
    try { sessionStorage.setItem(KEY, JSON.stringify(whereNow())); } catch { /* storage is off */ }
  };
  let raf = 0;
  let last = performance.now();
  let target = window.scrollY;
  let moved = last;
  let down = true;
  let touching = false;

  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    const ms = now - last;
    last = now;
    const y = window.scrollY;
    if (Math.abs(y - target) > 0.5) {
      down = y > target;
      target = y;
      moved = now;
    }
    clock.y += (target - clock.y) * (1 - Math.exp((-9 * Math.min(ms, 100)) / 1000));
    if (Math.abs(target - clock.y) < 0.15) clock.y = target;
    followers.forEach((run) => run(now, ms));

    // Never rests between two sections: finishes the move the visitor started
    if (moved && !touching && now - moved > 190) {
      moved = 0;
      const i = clock.beats.findIndex((b) => b.b > target);
      const next = clock.beats[i];
      const before = clock.beats[i - 1];
      if (before && target > before.b + 2 && target < next.a - 2) {
        const gone = (target - before.b) / (next.a - before.b);
        const onward = down ? gone > 0.12 : gone > 0.88;
        window.scrollTo({ top: Math.round(onward ? next.a + 1 : before.b - 1), behavior: 'smooth' });
      }
    }
  };

  // Tabbing to a link in another section brings that section in
  const onFocus = (e) => {
    const home = clock.beats.find((b) => b.el.contains(e.target));
    if (home && e.target.matches(':focus-visible') && (target < home.a - 2 || target > home.b + 2)) window.scrollTo({ top: home.a + 1, behavior: 'smooth' });
  };
  const hold = () => { touching = true; };
  const release = (e) => { if (!e.touches?.length) { touching = false; if (moved) moved = performance.now(); } };
  let width = window.innerWidth;
  const resized = new ResizeObserver(() => {
    // Turning the phone keeps the visitor in the same section
    const place = window.innerWidth === width ? null : whereNow();
    width = window.innerWidth;
    measureBeats();
    goBackTo(place);
  });
  resized.observe(document.body);
  document.addEventListener('focusin', onFocus);
  window.addEventListener('touchstart', hold, { passive: true });
  window.addEventListener('touchend', release, { passive: true });
  window.addEventListener('touchcancel', release, { passive: true });
  window.addEventListener('pagehide', remember);
  raf = requestAnimationFrame(tick);
  return () => {
    window.removeEventListener('pagehide', remember);
    cancelAnimationFrame(raf);
    resized.disconnect();
    document.removeEventListener('focusin', onFocus);
    window.removeEventListener('touchstart', hold);
    window.removeEventListener('touchend', release);
    window.removeEventListener('touchcancel', release);
  };
};
