// BGM：場面ごとに曲を流す。ゲームの決まりごとは持たない
// 曲を変えるときは audio/ にファイルを置き、TRACKS を書き換えるだけ（null の場面は shop の曲で代用）
(() => {
const NLS = window.NLS;
const TRACKS = {
  shop: 'audio/shop.mp3',   // 営業中（タイトル・営業日）
  story: 'audio/story.mp3', // 物語の日
  makanai: 'audio/makanai.mp3', // まかない（閉店後・季節が変わる画面）：曲3「Small Kitchen After Midnight」
};
const KEY = 'nls-sound-v1', VOLUME = 0.45, FADE = 1.2;

let on = true;
try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) {}
let ctx = null, unlocked = false, scene = 'shop', cur = null;
const players = {};

// file:// で開いたときは Web Audio が音を出さないので、要素の音量でフェードする
const useWebAudio = location.protocol !== 'file:' && (window.AudioContext || window.webkitAudioContext);

const player = src => {
  if (players[src]) return players[src];
  const el = new Audio(src);
  el.loop = true; el.preload = 'auto';
  const p = { src, el, gain: null, timer: null };
  if (ctx) {
    try {
      p.gain = ctx.createGain(); p.gain.gain.value = 0;
      ctx.createMediaElementSource(el).connect(p.gain).connect(ctx.destination);
    } catch (e) { p.gain = null; }
  }
  if (!p.gain) el.volume = 0;
  return (players[src] = p);
};

// 音量をなめらかに変える。0 まで下げたら止める（位置は覚えておく）
const fade = (p, to, sec = FADE) => {
  clearTimeout(p.timer); clearInterval(p.timer);
  if (p.gain) {
    const g = p.gain.gain, t = ctx.currentTime;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(to, t + sec);
    if (to === 0) p.timer = setTimeout(() => p.el.pause(), sec * 1000 + 50);
  } else {
    const from = p.el.volume, steps = Math.max(1, Math.round(sec * 20)); let i = 0;
    p.timer = setInterval(() => {
      i++; p.el.volume = Math.min(1, Math.max(0, from + (to - from) * i / steps));
      if (i >= steps) { clearInterval(p.timer); if (to === 0) p.el.pause(); }
    }, 50);
  }
};

const start = p => {
  const r = p.el.play();
  if (r && r.catch) r.catch(() => {});
  fade(p, VOLUME);
};

// いまの場面と設定に合わせて鳴らす
const apply = () => {
  const src = TRACKS[scene] || TRACKS.shop;
  if (!on || !unlocked || document.hidden) { if (cur) fade(cur, 0, on ? FADE : 0.4); return; }
  if (cur && cur.src === src) { start(cur); return; }
  if (cur) fade(cur, 0);
  cur = player(src);
  start(cur);
};

// ブラウザは最初のタップまで音を出させないので、タップのたびに「止まっていたら鳴らす」
// （iPhone は pointerdown では鳴らせないので click / touchend / keydown で受ける）
const unlock = () => {
  if (!ctx && useWebAudio) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } }
  if (ctx && ctx.state !== 'running') ctx.resume();
  const first = !unlocked; unlocked = true;
  if (first || (on && cur && cur.el.paused)) apply();
};
['click', 'touchend', 'keydown'].forEach(t => document.addEventListener(t, unlock, true));
document.addEventListener('visibilitychange', () => { if (ctx && !document.hidden) ctx.resume(); apply(); });

// 音のオン・オフボタン（店の絵の右上）
const btn = document.createElement('button');
btn.className = 'snd'; btn.type = 'button';
const draw = () => {
  btn.classList.toggle('off', !on);
  btn.setAttribute('aria-label', on ? '音楽を止める' : '音楽を流す');
  btn.setAttribute('aria-pressed', String(on));
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17V5l10-2v12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="6.5" cy="17" r="2.6" fill="currentColor"/><circle cx="16.5" cy="15" r="2.6" fill="currentColor"/>' +
    (on ? '' : '<line x1="3" y1="21" x2="21" y2="3" stroke="currentColor" stroke-width="2"/>') + '</svg>';
};
const toggle = () => {
  on = !on;
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {}
  draw(); unlock(); apply();
};
btn.onclick = toggle;
draw();
document.querySelector('#topbar').appendChild(btn);

NLS.sound = {
  TRACKS,
  // 場面を変える：'shop' / 'story' / 'makanai'
  play(name) { scene = name; apply(); },
  get on() { return on; },
  // 音のオン・オフ（設定タブからも使う）
  toggle,
};
})();
