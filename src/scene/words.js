import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { beat, clock, follow } from './clock';
import { live } from './live';

gsap.registerPlugin(SplitText);

const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => 1 - (1 - t) ** 3;
// Piece n of many, each starting a little after the one before
const turn = (t, n, count) => clamp(t * (1 + (count - 1) * 0.16) - n * 0.16);

// Blue floods out of the 3D object between these sections, and drains back into it
const FLOODS = [['database', 'erp', true], ['kripon', 'about', false], ['process', 'contact', true]];

// Moves every section's words with the clock. Headings rise line by line, the rest follows.
export function startWords(flood) {
  const groups = [...document.querySelectorAll('[data-beat]')].map((el) => {
    const group = { id: el.id, pin: el.firstElementChild, lines: [], rest: [], last: '' };
    [...group.pin.children].forEach((child) => {
      if (child.matches('h1')) group.lines = [...child.querySelectorAll('.line > span')];
      else if (child.matches('h2:not(.sr-only):not(.plain), h3')) {
        group.split = SplitText.create(child, { type: 'lines', mask: 'lines', linesClass: 'split-line', autoSplit: true, onSplit: (s) => { group.lines = s.lines; group.last = ''; } });
      } else if (!child.matches('.sr-only, img')) group.rest.push(child);
    });
    return group;
  });

  const root = document.documentElement;
  const theme = document.querySelector('meta[name="theme-color"]');
  let dark = false;

  const update = () => {
    groups.forEach((g) => {
      const b = beat(g.id);
      if (!b) return;
      const arrive = clamp((clock.y - b.in) / (b.a - b.in) / 0.9 - 0.11);
      const leave = b.out === Infinity ? 0 : clamp((clock.y - b.b) / (b.out - b.b) / 0.85);
      const key = `${arrive.toFixed(3)}/${leave.toFixed(3)}`;
      if (key === g.last) return;
      g.last = key;
      g.pin.classList.toggle('is-on', arrive > 0.5 && leave < 0.5);
      const many = g.lines.length + g.rest.length;
      g.lines.forEach((line, n) => {
        const y = 130 * (1 - ease(turn(arrive, n, many))) - 130 * turn(leave, n, many) ** 2;
        line.style.transform = y ? `translateY(${y.toFixed(2)}%)` : '';
      });
      g.rest.forEach((el, n) => {
        const up = ease(turn(arrive, g.lines.length + n, many));
        const gone = turn(leave, g.lines.length + n, many);
        el.style.opacity = up * (1 - gone);
        el.style.transform = up === 1 && !gone ? '' : `translateY(${((1 - up) * 2.2 - gone * 2.2).toFixed(3)}rem)`;
      });
    });

    let amount = 0;
    FLOODS.forEach(([from, to, fills]) => {
      const start = beat(from)?.b;
      const end = beat(to)?.a;
      if (clock.y < start) return;
      const t = clamp(((clock.y - start) / (end - start) - 0.24) / 0.5);
      amount = fills ? t : 1 - t;
    });
    const x = live.spot.x * window.innerWidth * 0.01;
    const y = live.spot.y * flood.offsetHeight * 0.01;
    const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, flood.offsetHeight - y)) + 4;
    flood.style.clipPath = amount >= 1 ? 'none' : `circle(${(amount ** 1.6 * reach).toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
    if (dark !== amount > 0.72) {
      dark = amount > 0.72;
      root.classList.toggle('is-dark', dark);
      theme.content = dark ? '#1313B0' : '#E8EAEF';
    }
  };

  const stop = follow(update);
  return () => {
    stop();
    root.classList.remove('is-dark');
    groups.forEach((g) => {
      g.split?.revert();
      [...g.rest, ...g.lines].forEach((el) => { el.style.opacity = ''; el.style.transform = ''; });
      g.pin.classList.remove('is-on');
    });
  };
}
