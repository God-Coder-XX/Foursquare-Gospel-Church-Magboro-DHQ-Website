/* ===== Edit your weekly schedule here (d: 0 = Sunday ... 6 = Saturday) ===== */
const SCHEDULE = [
  { d: 0, h: 9,  m: 0, title: 'Sunday Service',    note: 'In person and online' },
  { d: 2, h: 18, m: 0, title: 'Prayer Meeting',    note: 'Tuesday evening prayer' },
  { d: 3, h: 18, m: 0, title: 'Midweek Service',   note: 'Wednesday evening service' },
  { d: 5, h: 18, m: 0, title: 'Youth Night',       note: 'Friday fellowship' },
  { d: 6, h: 18, m: 0, title: 'Online Fellowship', note: 'On Zoom' }
];

const $ = (s) => document.querySelector(s);
const root = document.documentElement;

/* ---- light / dark theme ---- */
let saved = null;
try { saved = localStorage.getItem('theme'); } catch (e) {}
root.dataset.theme = saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
$('#theme').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
};

/* ---- header turns solid once you scroll past the top ---- */
const header = $('.site-header');
const onScroll = () => header.classList.toggle('scrolled', scrollY > 80);
onScroll();
addEventListener('scroll', onScroll, { passive: true });

/* ---- hero carousel ---- */
const slides = [...document.querySelectorAll('.slide')];
const dots = $('#dots');
let i = 0, playing = true, timer;

slides.forEach((_, n) => {
  const b = document.createElement('button');
  b.setAttribute('aria-label', 'Go to slide ' + (n + 1));
  b.onclick = () => go(n, true);
  dots.append(b);
});

function go(n, manual) {
  i = (n + slides.length) % slides.length;
  slides.forEach((s, k) => s.classList.toggle('on', k === i));
  [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i));
  if (manual) restart();
}
function restart() {
  clearInterval(timer);
  if (playing) timer = setInterval(() => go(i + 1), 6000);
}
$('#prev').onclick = () => go(i - 1, true);
$('#next').onclick = () => go(i + 1, true);
$('#pause').onclick = (e) => {
  playing = !playing;
  e.currentTarget.textContent = playing ? '❚❚' : '▶';
  restart();
};
go(0);
restart();

/* ---- this week + next-gathering countdown ---- */
const fmt = (d, o) => d.toLocaleDateString('en-GB', o);
const timeStr = (h, m) =>
  new Date(2000, 0, 1, h, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase();

function nextDate(s, from) {
  const d = new Date(from);
  d.setHours(s.h, s.m, 0, 0);
  d.setDate(d.getDate() + ((s.d - d.getDay() + 7) % 7));
  if (d <= from) d.setDate(d.getDate() + 7);
  return d;
}

function render() {
  const now = new Date();
  $('#now').textContent = fmt(now, { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + timeStr(now.getHours(), now.getMinutes());
  const next = SCHEDULE.map((s) => ({ s, at: nextDate(s, now) })).sort((a, b) => a.at - b.at)[0];
  $('#nextTitle').textContent = next.s.title;
  $('#nextWhen').textContent = fmt(next.at, { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + timeStr(next.s.h, next.s.m);
  const mins = Math.round((next.at - now) / 60000);
  const dd = Math.floor(mins / 1440), hh = Math.floor((mins % 1440) / 60), mm = mins % 60;
  $('#count').textContent = dd ? `${dd} day${dd > 1 ? 's' : ''} ${hh} hrs` : `${hh} hrs ${mm} min`;
}

const days = $('#days');
SCHEDULE.forEach((s) => {
  const at = nextDate(s, new Date());
  const el = document.createElement('article');
  el.className = 'day' + (s.d === new Date().getDay() ? ' today' : '');
  el.innerHTML = `<header>${fmt(at, { weekday: 'long' })}<span>${fmt(at, { day: 'numeric', month: 'short' })}</span></header><time>${timeStr(s.h, s.m)}</time><h4>${s.title}</h4><p>${s.note}</p>`;
  days.append(el);
});
render();
setInterval(render, 30000);
