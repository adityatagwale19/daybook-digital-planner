/*
 * The Daycraft website's interactive parts: the demos, the scroll-driven day, the video chapters
 * and the live GitHub numbers. Everything works without it; this only adds motion and demos.
 * The quick-add demo runs the app's own parser, so what you see is what the app does.
 */
import { parseQuickTask } from '@/features/tasks/parseQuickTask';
import { repeatLabel } from '@/features/tasks/repeat';
import { formatTime, relativeDay } from '@/lib/date';

const REPO = 'adityatagwale19/daybook-digital-planner';
const SITE = 'https://adityatagwale19.github.io/daybook-digital-planner/';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [
  ...root.querySelectorAll<T>(sel),
];
const rupees = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));

document.documentElement.classList.remove('no-js');

/** An icon from the hidden template the build filled with SVGs. */
function icon(name: string): string {
  return $(`#icons [data-n="${name}"]`)?.innerHTML ?? '';
}

/** Runs `fn` once, the first time `el` scrolls into view. */
function whenSeen(el: Element | null, fn: () => void, threshold = 0.35) {
  if (!el) return;
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        fn();
      }
    },
    { threshold },
  );
  io.observe(el);
}

/* ---------- reading progress, back to top ---------- */
const bar = $('.progress span');
const toTop = $<HTMLButtonElement>('.to-top');
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar?.style.setProperty('--read', String(max > 0 ? scrollY / max : 0));
  if (toTop) toTop.hidden = scrollY < 1400;
  day?.();
}
toTop?.addEventListener('click', () => scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }));

/* ---------- hero phone: a new page every few seconds ---------- */
(() => {
  const imgs = $$<HTMLImageElement>('.cycler img');
  if (calm || imgs.length < 2) return;
  let i = 0;
  setInterval(() => {
    if (document.hidden) return;
    imgs[i].classList.remove('on');
    i = (i + 1) % imgs.length;
    imgs[i].classList.add('on');
  }, 3200);
})();

/* ---------- demo video with chapters ---------- */
(() => {
  const video = $<HTMLVideoElement>('#demo-video');
  const toggle = $<HTMLButtonElement>('.play-toggle');
  const chapters = $$<HTMLButtonElement>('.chapters button');
  if (!video || !toggle) return;
  const times = chapters.map((b) => Number(b.dataset.t));
  let userPaused = false;

  const sync = () => {
    const playing = !video.paused;
    toggle.dataset.state = playing ? 'playing' : 'paused';
    toggle.setAttribute('aria-label', playing ? 'Pause demo' : 'Play demo');
  };
  video.addEventListener('play', sync);
  video.addEventListener('pause', sync);
  toggle.addEventListener('click', () => {
    if (video.paused) {
      userPaused = false;
      void video.play();
    } else {
      userPaused = true;
      video.pause();
    }
  });
  video.addEventListener('click', () => toggle.click());

  chapters.forEach((b, i) =>
    b.addEventListener('click', () => {
      video.currentTime = times[i];
      userPaused = false;
      void video.play();
    }),
  );
  video.addEventListener('timeupdate', () => {
    const t = video.currentTime;
    const end = video.duration || 42;
    let at = 0;
    times.forEach((s, i) => {
      if (t >= s) at = i;
    });
    chapters.forEach((b, i) => {
      b.classList.toggle('on', i === at);
      if (i === at) {
        const next = times[i + 1] ?? end;
        b.style.setProperty('--cp', String(clamp((t - times[i]) / (next - times[i]))));
      }
    });
  });

  // Play while it's on screen, unless the visitor paused it or prefers less motion.
  new IntersectionObserver(
    (entries) => {
      const seen = entries[0]?.isIntersecting;
      if (seen && !calm && !userPaused) void video.play().catch(() => undefined);
      if (!seen && !video.paused) video.pause();
    },
    { threshold: 0.5 },
  ).observe(video);
})();

/* ---------- a day, driven by scrolling: the sun crosses the sky ---------- */
type RGB = [number, number, number];
const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
const mix = (a: RGB, b: RGB, t: number) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(' ')})`;
/** Sky colours at dawn, midday and night, top and bottom. */
const SKY: [RGB, RGB][] = [
  [hex('#efe8da'), hex('#f6e3bb')],
  [hex('#f3f0e4'), hex('#eaf2cc')],
  [hex('#0c0e09'), hex('#1b2013')],
];
const skyAt = (p: number, band: 0 | 1) =>
  p < 0.5 ? mix(SKY[0][band], SKY[1][band], p * 2) : mix(SKY[1][band], SKY[2][band], (p - 0.5) * 2);

let day: (() => void) | undefined;
(() => {
  const section = $('.dayscroll');
  const sticky = $('.day-sticky');
  const sun = $('.sun');
  const stops = $$('.day-stops li');
  const phones = $$('.day-phone img');
  if (!section || !sticky || !sun || calm) return;
  let last = -1;
  day = () => {
    const r = section.getBoundingClientRect();
    const span = r.height - innerHeight;
    const p = clamp(-r.top / (span || 1));
    if (Math.abs(p - last) < 0.002) return;
    last = p;
    const stage = p < 0.36 ? 0 : p < 0.7 ? 1 : 2;
    stops.forEach((li, i) => li.classList.toggle('on', i === stage));
    phones.forEach((img, i) => img.classList.toggle('on', i === stage));
    // The sun rises on the left, peaks, sets on the right; after sunset, a moon.
    const x = 8 + 84 * p;
    const y = 100 - 58 * Math.sin(Math.PI * Math.min(p / 0.86, 1));
    const night = p > 0.86;
    sun.classList.toggle('moon', night);
    const s = sticky.style;
    s.setProperty('--sun-x', String(night ? 82 : x));
    s.setProperty('--sun-y', String(night ? 40 : y));
    s.setProperty('--sun-glow', String(0.25 + 0.45 * Math.sin(Math.PI * clamp(p / 0.86))));
    const top = skyAt(p, 0);
    s.setProperty('--sky-top', top);
    s.setProperty('--sky-bottom', skyAt(p, 1));
    s.setProperty('--sky-cut', skyAt(p * 0.9, 1));
    const dark = p > 0.72;
    s.setProperty('--day-ink', dark ? '#f2f5e6' : '#1f1b16');
    s.setProperty('--day-muted', dark ? '#c3c9b0' : '#5f564a');
    s.setProperty('--day-accent', dark ? '#d9f05a' : '#4f6312');
    s.setProperty('--day-card', dark ? 'rgba(255,255,255,0.06)' : 'rgba(251,247,238,0.72)');
    s.setProperty('--rule-strong', dark ? 'rgba(239,232,218,0.28)' : 'rgba(31,27,22,0.22)');
  };
  day();
})();

/* ---------- demo: know what to do next ---------- */
(() => {
  const root = $('.demo-today');
  if (!root) return;
  const tasks = [
    { t: 'Finish the project review', m: '11:00 am' },
    { t: 'Call Aai', m: '8:00 pm' },
    { t: 'Pay the electricity bill', m: 'Before it’s due' },
  ];
  const list = $('.dt-list', root)!;
  const task = $('.dt-task', root)!;
  const meta = $('.dt-meta', root)!;
  const done = $<HTMLButtonElement>('.dt-done', root)!;
  let n = 0;
  const render = () => {
    list.innerHTML = '';
    tasks.forEach((x, i) => {
      const li = document.createElement('li');
      li.textContent = x.t;
      if (i < n) li.className = 'done';
      else if (i === n) li.className = 'now';
      list.append(li);
    });
    root.style.setProperty('--score', String(n / tasks.length));
    const next = tasks[n];
    task.textContent = next ? next.t : 'Done is a beautiful word.';
    meta.textContent = next ? next.m : 'All three done. Enjoy your evening.';
    done.disabled = !next;
    done.style.opacity = next ? '1' : '0.5';
  };
  done.addEventListener('click', () => {
    task.style.opacity = '0';
    setTimeout(() => {
      n = Math.min(tasks.length, n + 1);
      render();
      task.style.opacity = '1';
    }, 180);
  });
  $('.dt-reset', root)?.addEventListener('click', () => {
    n = 0;
    render();
  });
  render();
  root.style.setProperty('--score', '0');
  whenSeen(root, () => render());
})();

/* ---------- demo: quick add, with the app's own parser ---------- */
(() => {
  const root = $('.demo-quick');
  const input = $<HTMLInputElement>('#qa-input');
  if (!root || !input) return;
  const title = $('.qa-title', root)!;
  const chips = $('.qa-chips', root)!;
  const chip = (ic: string, text: string, cls = '') => {
    const c = document.createElement('span');
    c.className = `chip ${cls}`;
    c.innerHTML = icon(ic);
    c.append(text);
    return c;
  };
  const render = () => {
    const q = parseQuickTask(input.value);
    title.textContent = q.title || 'Your task';
    chips.replaceChildren(
      ...[
        q.due ? chip('calendar', relativeDay(q.due)) : null,
        q.time ? chip('clock', formatTime(q.time)) : null,
        q.repeat ? chip('repeat', repeatLabel(q.repeat)) : null,
        q.tag ? chip('tag', `#${q.tag}`) : null,
        q.priority
          ? chip('flag', ['', 'High', 'Medium', 'Low'][q.priority], q.priority === 1 ? 'hi' : '')
          : null,
      ].filter((c): c is HTMLSpanElement => c !== null),
    );
  };
  input.addEventListener('input', render);
  $$<HTMLButtonElement>('.qa-examples button', root).forEach((b) =>
    b.addEventListener('click', () => {
      input.value = b.textContent ?? '';
      render();
      input.focus();
    }),
  );
  render();
})();

/* ---------- demo: habits that forgive a missed day ---------- */
(() => {
  const root = $('.demo-habit');
  if (!root) return;
  const daysEl = $('.hb-days', root)!;
  const streakEl = $('.hb-streak b', root)!;
  const plant = $<SVGElement>('.plant', root)!;
  const forgive = $<HTMLInputElement>('.hb-forgive input', root)!;
  const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const todayIdx = (new Date().getDay() + 6) % 7;
  // A good week with one busy day.
  const ticks = names.map((_, i) => i <= todayIdx && i !== Math.max(0, todayIdx - 2));
  if (todayIdx < 3) ticks.fill(false).fill(true, 0, todayIdx + 1);

  const streak = () => {
    let count = 0;
    let missed = 0;
    let i = ticks[todayIdx] ? todayIdx : todayIdx - 1;
    for (; i >= 0; i--) {
      if (ticks[i]) count++;
      else if (forgive.checked && missed === 0) missed++;
      else break;
    }
    return count;
  };
  const render = () => {
    streakEl.textContent = String(streak());
    const total = ticks.filter(Boolean).length;
    const stage = total >= 6 ? 3 : total >= 4 ? 2 : total >= 2 ? 1 : 0;
    plant.dataset.stage = String(stage);
    plant.style.setProperty('--grow', String(0.3 + (0.7 * stage) / 3));
    $$<HTMLButtonElement>('button', daysEl).forEach((b, i) =>
      b.setAttribute('aria-pressed', String(ticks[i])),
    );
  };
  names.forEach((name, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = `<span></span>${name}`;
    b.setAttribute('aria-label', `${name}, read 10 pages`);
    if (i === todayIdx) b.classList.add('today');
    if (i > todayIdx) b.disabled = true;
    b.style.opacity = i > todayIdx ? '0.4' : '1';
    b.addEventListener('click', () => {
      ticks[i] = !ticks[i];
      render();
    });
    daysEl.append(b);
  });
  forgive.addEventListener('change', render);
  plant.dataset.stage = '0';
  whenSeen(root, render);
})();

/* ---------- demo: beat "later" with a tiny timer ---------- */
(() => {
  const root = $('.demo-focus');
  if (!root) return;
  const timeEl = $('.fc-time', root)!;
  const msg = $('.fc-msg', root)!;
  const start = $<HTMLButtonElement>('.fc-start', root)!;
  const label = $('span', start)!;
  const MSG: Record<number, string> = {
    2: 'If it takes less than two minutes, do it now.',
    5: 'Tell yourself: just five minutes. You can stop after.',
    25: 'Twenty-five minutes of focus, then a short break.',
  };
  let mins = 2;
  let left = 120;
  let timer = 0;
  const show = () => {
    timeEl.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    root.style.setProperty('--elapsed', String(1 - left / (mins * 60)));
  };
  const stop = () => {
    clearInterval(timer);
    timer = 0;
    label.textContent = 'Start';
    root.classList.remove('running');
  };
  $$<HTMLButtonElement>('.fc-modes button', root).forEach((b) =>
    b.addEventListener('click', () => {
      stop();
      $$('.fc-modes button', root).forEach((x) => x.classList.toggle('on', x === b));
      mins = Number(b.dataset.m);
      left = mins * 60;
      msg.textContent = MSG[mins];
      show();
    }),
  );
  start.addEventListener('click', () => {
    if (timer) {
      stop();
      msg.textContent = 'Paused. Pick it back up when you’re ready.';
      return;
    }
    if (left === 0) left = mins * 60;
    label.textContent = 'Pause';
    root.classList.add('running');
    msg.textContent = 'You’ve started. That’s the hardest part.';
    timer = window.setInterval(() => {
      left = Math.max(0, left - 1);
      show();
      if (left === 0) {
        stop();
        msg.textContent = 'Done. Keep going, or take a well-earned break.';
      }
    }, 1000);
  });
  show();
})();

/* ---------- demo: small savings become big ---------- */
(() => {
  const root = $('.demo-save');
  if (!root) return;
  const step = $<HTMLInputElement>('.sv-step', root)!;
  const days = $<HTMLInputElement>('.sv-days', root)!;
  const totalEl = $('.sv-total', root)!;
  let shown = 0;
  let raf = 0;
  const animate = (to: number) => {
    cancelAnimationFrame(raf);
    const from = shown;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = calm ? 1 : clamp((t - t0) / 500);
      shown = from + (to - from) * (1 - (1 - k) ** 3);
      totalEl.textContent = rupees(shown);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  };
  const render = () => {
    const s = Number(step.value);
    const n = Number(days.value);
    // Day 1 puts aside s, day 2 puts aside 2s ... day n puts aside n·s.
    const total = (s * n * (n + 1)) / 2;
    $('.sv-step-v', root)!.textContent = rupees(s);
    $('.sv-days-v', root)!.textContent = String(n);
    $('.sv-last', root)!.textContent = rupees(s * n);
    animate(total);
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const d = (n * i) / 60;
      // Scaled to this total, so the curve shows how saving speeds up.
      const y = 106 - 96 * ((s * d * (d + 1)) / 2 / total);
      pts.push(`${(i * 300) / 60},${y.toFixed(1)}`);
    }
    $('.sv-line', root)!.setAttribute('d', `M${pts.join(' L')}`);
    $('.sv-area', root)!.setAttribute('d', `M0,110 L${pts.join(' L')} L300,110 Z`);
  };
  step.addEventListener('input', render);
  days.addEventListener('input', render);
  whenSeen(root, render);
})();

/* ---------- manifesto: the sun rises, and a memorise demo ---------- */
(() => {
  const sect = $('.manifesto');
  const sun = $<SVGGElement>('.sun-body');
  if (sect && sun && !calm) {
    sun.style.setProperty('--sunrise', '150px');
    whenSeen(sect, () => sun.style.setProperty('--sunrise', '0px'), 0.2);
  }
  const lineEl = $('.memo-line');
  const input = $<HTMLInputElement>('.memo-input');
  const score = $('.memo-score');
  if (!lineEl || !input || !score) return;
  const words = 'I will not wait until I feel ready.'.split(' ');
  const clean = (w: string) => w.toLowerCase().replace(/[^a-z’']/g, '');
  let peek = false;
  const render = () => {
    const typed = input.value.trim().split(/\s+/).map(clean);
    let right = 0;
    lineEl.replaceChildren(
      ...words.map((w, i) => {
        const s = document.createElement('span');
        const ok = typed[i] === clean(w);
        if (ok) right++;
        s.className = `w ${ok ? 'ok' : peek ? '' : 'hide'}`;
        const len = clean(w).length;
        s.textContent = ok || peek || len < 2 ? w : w[0] + '_'.repeat(len - 1);
        return s;
      }),
    );
    score.textContent = input.value.trim()
      ? right === words.length
        ? 'Word perfect. It’s yours now.'
        : `${right} of ${words.length} words right`
      : '';
  };
  input.addEventListener('input', render);
  $('.memo-peek')?.addEventListener('click', () => {
    peek = true;
    render();
    setTimeout(() => {
      peek = false;
      render();
    }, 1600);
  });
  render();
})();

/* ---------- every page: tabs by part of life, tap a page to see it ---------- */
(() => {
  const root = $('#tour');
  if (!root) return;
  const tabs = $$<HTMLButtonElement>('[role="tab"]', root);
  const img = $<HTMLImageElement>('.tour-shot img', root)!;
  const cap = $('.tour-shot figcaption', root)!;
  const show = (btn: HTMLButtonElement) => {
    const shot = btn.dataset.shot!;
    const label = $('b', btn)?.textContent ?? '';
    $$<HTMLButtonElement>('[data-shot]', root).forEach((b) =>
      b.setAttribute('aria-pressed', String(b === btn)),
    );
    const next = new Image();
    next.src = `img/tour/${shot}.webp`;
    img.classList.add('swap');
    const done = () => {
      img.src = next.src;
      img.alt = `The ${label} page in Daycraft`;
      cap.innerHTML = '';
      const b = document.createElement('b');
      b.textContent = label;
      cap.append(b, ' in the app');
      img.classList.remove('swap');
    };
    if (next.complete) done();
    else next.onload = next.onerror = done;
  };
  const select = (tab: HTMLButtonElement, focus = false) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls') ?? '');
      panel?.toggleAttribute('data-off', !on);
      if (on && panel) {
        const first = $<HTMLButtonElement>('[data-shot]', panel);
        if (first) show(first);
      }
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      select(tabs[(i + step + tabs.length) % tabs.length], true);
    });
  });
  $$<HTMLButtonElement>('[data-shot]', root).forEach((b) => {
    b.addEventListener('click', () => show(b));
    // Start loading on hover, so the switch feels instant.
    b.addEventListener(
      'pointerenter',
      () => {
        new Image().src = `img/tour/${b.dataset.shot}.webp`;
      },
      { once: true },
    );
  });
})();

/* ---------- hero: how much of today is left ---------- */
(() => {
  const el = $('.today-left');
  if (!el) return;
  const text = $('.tl-text', el)!;
  const tick = () => {
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    const left = 24 * 60 - mins;
    const h = Math.floor(left / 60);
    const m = left % 60;
    el.style.setProperty('--day', String(mins / (24 * 60)));
    text.textContent =
      now.getHours() < 5
        ? 'A new day starts soon. Rest well.'
        : `${h}h ${m}m of today left. Make them count.`;
  };
  tick();
  setInterval(tick, 30_000);
})();

/* ---------- before and after slider ---------- */
(() => {
  const stage = $('.ba-stage');
  const range = $<HTMLInputElement>('.ba-range');
  if (!stage || !range) return;
  const set = (v: number) => stage.style.setProperty('--pos', `${v}%`);
  range.addEventListener('input', () => set(Number(range.value)));
  // A gentle hint that it moves, once, when it first comes into view.
  whenSeen(
    stage,
    () => {
      if (calm) return;
      const t0 = performance.now();
      const step = (t: number) => {
        const k = clamp((t - t0) / 1400);
        if (range.dataset.touched) return;
        const v = 50 + 22 * Math.sin(k * Math.PI * 2) * (1 - k);
        range.value = String(v);
        set(v);
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },
    0.5,
  );
  range.addEventListener('pointerdown', () => (range.dataset.touched = '1'));
  range.addEventListener('keydown', () => (range.dataset.touched = '1'));
})();

/* ---------- find your Daycraft: three questions ---------- */
(() => {
  const card = $('.quiz-card');
  if (!card) return;
  const qs = $$('.q', card);
  const result = $('.q-result', card)!;
  const answers: string[] = [];
  type Page = [icon: string, label: string];
  const GOALS: Record<string, { title: string; line: string; pages: Page[] }> = {
    calm: {
      title: 'The calm organiser',
      line: 'You want your day out of your head and onto one page.',
      pages: [
        ['house', 'Today'],
        ['todo', 'To-do'],
        ['calendar', 'Calendar'],
        ['bell', 'Reminders'],
      ],
    },
    habits: {
      title: 'The steady builder',
      line: 'You want small things done every day, without the guilt when life gets busy.',
      pages: [
        ['house', 'Today'],
        ['repeat', 'Habits'],
        ['timer', 'Focus'],
        ['insights', 'Insights'],
      ],
    },
    money: {
      title: 'The smart saver',
      line: 'You want to know where the money goes and see your savings grow.',
      pages: [
        ['house', 'Today'],
        ['wallet', 'Money'],
        ['bell', 'Reminders'],
        ['list', 'Lists'],
      ],
    },
    dream: {
      title: 'The big dreamer',
      line: 'You want your biggest goals in front of you every single day.',
      pages: [
        ['house', 'Today'],
        ['manifesto', 'My manifesto'],
        ['vision', 'Vision board'],
        ['goals', 'Goals'],
      ],
    },
  };
  const TIPS: Record<string, { tip: string; add?: Page }> = {
    morning: {
      tip: 'Read your manifesto line with your morning chai.',
      add: ['manifesto', 'My manifesto'],
    },
    night: { tip: 'Close each night with two minutes in your diary.', add: ['diary', 'Diary'] },
    go: { tip: 'Add anything in one line, like “Call Mom 6pm”, the moment it comes up.' },
  };
  const show = (i: number) => {
    qs.forEach((q, n) => (q.hidden = n !== i));
    result.hidden = i < qs.length;
  };
  const finish = () => {
    const goal = GOALS[answers[0]];
    const when = TIPS[answers[1]];
    const pages = [...goal.pages];
    if (when.add && !pages.some((p) => p[1] === when.add![1])) pages.push(when.add);
    if (answers[2] === 'more') pages.push(['review', 'Weekly review'], ['notes', 'Notes']);
    $('.r-title', result)!.textContent = goal.title;
    $('.r-line', result)!.textContent =
      answers[2] === 'full'
        ? `${goal.line} Start with these, then turn on all 34 pages whenever you’re ready.`
        : goal.line;
    const list = $('.r-pages', result)!;
    list.replaceChildren(
      ...pages.map(([ic, label]) => {
        const li = document.createElement('li');
        li.innerHTML = icon(ic);
        li.append(label);
        return li;
      }),
    );
    $('.r-tip', result)!.textContent = when.tip;
    show(qs.length);
    $<HTMLElement>('.r-title', result)?.focus?.();
  };
  qs.forEach((q, i) =>
    $$<HTMLButtonElement>('button', q).forEach((b) =>
      b.addEventListener('click', () => {
        answers[i] = b.dataset.v ?? '';
        if (i + 1 < qs.length) {
          show(i + 1);
          $<HTMLButtonElement>('button', qs[i + 1])?.focus();
        } else finish();
      }),
    ),
  );
  $('.r-again', result)?.addEventListener('click', () => {
    answers.length = 0;
    show(0);
    $<HTMLButtonElement>('button', qs[0])?.focus();
  });
})();

/* ---------- footer: the sun rises behind the wordmark ---------- */
whenSeen($('.giant'), () => $('.giant')?.classList.add('up'), 0.3);

/* ---------- numbers count up ---------- */
$$('[data-count]').forEach((el) =>
  whenSeen(el, () => {
    const to = Number(el.dataset.count);
    if (calm || to === 0) return;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = clamp((t - t0) / 1100);
      el.textContent = String(Math.round(to * (1 - (1 - k) ** 3)));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }),
);

/* ---------- live GitHub numbers and latest changes ---------- */
interface Stats {
  stars: number;
  forks: number;
  month: number;
  recent: { msg: string; date: string }[];
}
function ago(iso: string): string {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 60) return `${Math.max(1, mins)} min ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h} hour${h === 1 ? '' : 's'} ago`;
  const d = Math.round(h / 24);
  return `${d} day${d === 1 ? '' : 's'} ago`;
}
async function loadStats(): Promise<Stats> {
  try {
    const cached = JSON.parse(sessionStorage.getItem('dc-gh') ?? 'null') as
      (Stats & { at: number }) | null;
    if (cached && Date.now() - cached.at < 10 * 60_000) return cached;
  } catch {
    /* storage may be off */
  }
  const api = (path: string) =>
    fetch(`https://api.github.com/repos/${REPO}${path}`, {
      headers: { Accept: 'application/vnd.github+json' },
    }).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    });
  const since = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const [repo, month, recent] = await Promise.all([
    api(''),
    api(`/commits?since=${since}&per_page=100`),
    api('/commits?per_page=5'),
  ]);
  const stats: Stats = {
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    month: month.length,
    recent: (recent as { commit: { message: string; author: { date: string } } }[]).map((c) => ({
      msg: c.commit.message.split('\n')[0],
      date: c.commit.author.date,
    })),
  };
  try {
    sessionStorage.setItem('dc-gh', JSON.stringify({ ...stats, at: Date.now() }));
  } catch {
    /* storage may be off */
  }
  return stats;
}
whenSeen(
  $('.nav') ?? document.body,
  () => {
    loadStats()
      .then((s) => {
        // A count only helps once there is one worth showing.
        const few = s.stars < 10;
        $$('[data-gh="stars"]').forEach((el) => {
          el.textContent = s.stars.toLocaleString('en-IN');
          el.hidden = few && el.closest('.star-pill') !== null;
        });
        if (few) {
          $$<HTMLElement>('.gh-stats a').forEach((a) => {
            if (!a.querySelector('[data-gh="commits"]')) a.hidden = true;
          });
          const lead = $('.oss-first');
          if (lead) lead.hidden = false;
        }
        $$('[data-gh="forks"]').forEach((el) => (el.textContent = s.forks.toLocaleString('en-IN')));
        $$('[data-gh="commits"]').forEach(
          (el) => (el.textContent = s.month >= 100 ? '100+' : String(s.month)),
        );
        const list = $('.feed-list');
        if (list && s.recent.length) {
          list.replaceChildren(
            ...s.recent.map((c) => {
              const li = document.createElement('li');
              const b = document.createElement('span');
              b.textContent = c.msg.replace(
                /^(feat|fix|chore|docs|refactor|test|style)(\(.+?\))?:\s*/i,
                '',
              );
              b.textContent = b.textContent.charAt(0).toUpperCase() + b.textContent.slice(1);
              const small = document.createElement('small');
              small.textContent = ago(c.date);
              li.append(b, small);
              return li;
            }),
          );
        }
      })
      .catch(() => {
        const list = $('.feed-list');
        if (list) list.innerHTML = '<li class="feed-empty">See the latest changes on GitHub.</li>';
      });
  },
  0,
);

/* ---------- share ---------- */
(() => {
  const text =
    'Daycraft: a free, private planner for your whole day. Tasks, habits, money and a diary in one notebook.';
  const enc = encodeURIComponent;
  const links: Record<string, string> = {
    whatsapp: `https://wa.me/?text=${enc(`${text} ${SITE}`)}`,
    x: `https://x.com/intent/post?text=${enc(text)}&url=${enc(SITE)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(SITE)}`,
  };
  $$<HTMLAnchorElement>('a[data-share]').forEach((a) => {
    a.href = links[a.dataset.share ?? ''] ?? SITE;
    a.target = '_blank';
    a.rel = 'noopener';
  });
  const copy = $<HTMLButtonElement>('button[data-share="copy"]');
  copy?.addEventListener('click', async () => {
    const label = $('span', copy)!;
    try {
      await navigator.clipboard.writeText(SITE);
      label.textContent = 'Link copied';
    } catch {
      label.textContent = SITE.replace('https://', '');
    }
    setTimeout(() => (label.textContent = 'Copy link'), 2200);
  });
})();

addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();
