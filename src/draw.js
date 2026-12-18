// イラストの手紙：お絵かき（ストロークをJSONで小さく保存する）
// art = { v:1, s:[ [ペン番号(-1=けしごむ), 太さ番号, [x0,y0,x1,y1,...]], ... ] }  座標は 0〜1000
import {PENS, WIDTHS, strokeStyle, drawStroke, renderArt} from './art.js';
export {renderArt};
const $ = s => document.querySelector(s);
const PEN_NAMES = ['くろ', 'あか', 'あお', 'みどり', 'きいろ', 'ピンク', 'ちゃいろ'];
const MAXPTS = 6000;   // 点の上限（保存サイズの上限 ≒ 40KB）
const STEP = 5;        // これより近い点は記録しない

let strokes = [], cur = null, pen = 0, wi = 1, eraser = false, total = 0, ptr = null, onLimit = null;
const cv = $('#drawC'), g = cv.getContext('2d');

function redraw() { renderArt(cv, {s: strokes}, cv.clientWidth || parseFloat(cv.style.width) || 300); updButtons(); }
function sizeCanvas() {
  const land = innerWidth > innerHeight && innerHeight <= 560;
  const w = land ? Math.min(innerHeight - 64, innerWidth * .5, 440) : Math.min(innerWidth - 74, innerHeight - 360, 440);
  renderArt(cv, {s: strokes}, Math.max(200, Math.floor(w)));
}
function toUnit(e) {
  const r = cv.getBoundingClientRect();
  return [Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 1000),
          Math.round(Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) * 1000)];
}
cv.addEventListener('pointerdown', e => {
  if (ptr !== null) return;
  if (total >= MAXPTS) { onLimit && onLimit(); return; }
  ptr = e.pointerId; try { cv.setPointerCapture(ptr); } catch {}
  const [x, y] = toUnit(e);
  cur = [eraser ? -1 : pen, wi, [x, y]]; strokes.push(cur); total++;
  const sc = cv.width / 1000; drawStroke(g, cur, sc); g.globalCompositeOperation = 'source-over';
  updButtons();
});
cv.addEventListener('pointermove', e => {
  if (e.pointerId !== ptr || !cur) return;
  const p = cur[2], [x, y] = toUnit(e), lx = p[p.length - 2], ly = p[p.length - 1];
  if (Math.hypot(x - lx, y - ly) < STEP) return;
  if (total >= MAXPTS) { onLimit && onLimit(); return; }
  p.push(x, y); total++;
  const sc = cv.width / 1000; strokeStyle(g, cur[0], cur[1], sc);
  g.beginPath(); g.moveTo(lx * sc, ly * sc); g.lineTo(x * sc, y * sc); g.stroke(); g.globalCompositeOperation = 'source-over';
});
const endStroke = e => { if (e.pointerId !== ptr) return; ptr = null; cur = null; };
cv.addEventListener('pointerup', endStroke); cv.addEventListener('pointercancel', endStroke);

function updButtons() {
  $('#bUndoDraw').disabled = !strokes.length;
  $('#bClearDraw').disabled = !strokes.length;
  $('#bDrawNext').disabled = !strokes.some(s => s[0] >= 0);
}
function updTools() {
  $('#pens').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === (eraser ? 'e' : String(pen))));
  $('#widths').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.w === wi));
}
$('#pens').innerHTML = PENS.map((c, i) => `<button data-p="${i}" aria-label="${PEN_NAMES[i]}" style="--pc:${c}"></button>`).join('')
  + `<button data-p="e" class="eraser" aria-label="けしごむ"><svg viewBox="0 0 24 24"><path d="M3 15l8-8 7 7-5 5H7z" fill="#ffb3c1" stroke="#2a160e" stroke-width="2" stroke-linejoin="round"/><path d="M8 19h12" stroke="#2a160e" stroke-width="2" stroke-linecap="round"/></svg></button>`;
$('#widths').innerHTML = WIDTHS.map((w, i) => `<button data-w="${i}" aria-label="${['ほそい', 'ふつう', 'ふとい'][i]}"><i style="width:${6 + i * 6}px;height:${6 + i * 6}px"></i></button>`).join('');
$('#pens').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.p === 'e') eraser = true; else { eraser = false; pen = +b.dataset.p; } updTools(); };
$('#widths').onclick = e => { const b = e.target.closest('button'); if (!b) return; wi = +b.dataset.w; updTools(); };
$('#bUndoDraw').onclick = () => { const s = strokes.pop(); if (s) total -= s[2].length / 2; redraw(); };
$('#bClearDraw').onclick = () => { if (!strokes.length || !confirm('ぜんぶ けしていい？')) return; strokes = []; total = 0; redraw(); };
addEventListener('resize', () => { if (!$('#sDraw').classList.contains('hide')) sizeCanvas(); });

/** お絵かき画面をひらく */
export function openDraw({onLimit: lim} = {}) {
  onLimit = lim; updTools(); requestAnimationFrame(() => { sizeCanvas(); updButtons(); });
}
export function resetArt() { strokes = []; total = 0; cur = null; ptr = null; }
export function getArt() { return {v: 1, s: strokes.map(s => [s[0], s[1], s[2].slice()])}; }
export function hasArt() { return strokes.some(s => s[0] >= 0); }
