// 絵の手紙を描く（お絵かき画面・結果画面・管理画面で共通）
// art = { v:1, s:[ [ペン番号(-1=けしごむ), 太さ番号, [x0,y0,x1,y1,...]], ... ] }  座標は 0〜1000
export const PENS = ['#2a160e', '#e0322c', '#2f6fe0', '#22a24c', '#ffb52b', '#ff6fae', '#8a5a3c'];
export const WIDTHS = [7, 16, 34];

export function strokeStyle(ctx, c, w, sc) {
  ctx.globalCompositeOperation = c < 0 ? 'destination-out' : 'source-over';
  ctx.strokeStyle = ctx.fillStyle = c < 0 ? '#000' : PENS[c] || PENS[0];
  ctx.lineWidth = (c < 0 ? (WIDTHS[w] || 16) * 1.8 : (WIDTHS[w] || 16)) * sc;
  ctx.lineCap = ctx.lineJoin = 'round';
}
export function drawStroke(ctx, s, sc) {
  const [c, w, p] = s;
  if (!Array.isArray(p) || p.length < 2) return;
  strokeStyle(ctx, c, w, sc);
  if (p.length <= 2) { ctx.beginPath(); ctx.arc(p[0] * sc, p[1] * sc, ctx.lineWidth / 2, 0, 7); ctx.fill(); return; }
  ctx.beginPath(); ctx.moveTo(p[0] * sc, p[1] * sc);
  for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i] * sc, p[i + 1] * sc);
  ctx.stroke();
}
/** 絵をキャンバスに描く（px は見た目の大きさ） */
export function renderArt(canvas, art, px) {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = canvas.height = Math.round(px * dpr);
  canvas.style.width = canvas.style.height = px + 'px';
  const ctx = canvas.getContext('2d'), sc = canvas.width / 1000;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  (art && art.s || []).forEach(s => drawStroke(ctx, s, sc));
  ctx.globalCompositeOperation = 'source-over';
}
