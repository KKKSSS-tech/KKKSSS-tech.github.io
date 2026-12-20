export const $ = id => document.getElementById(id);
export const lang = document.documentElement.lang;
export const t = (en, ja, de) => ({en, ja, de})[lang] || en;
export const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const limit = (x, min, max) => Math.max(min,Math.min(max,x));
export const tau = 2*Math.PI;
export function ctx(canvas) {
  const c = canvas.getContext('2d');
  c.setTransform(canvas.width/600,0,0,canvas.height/600,0,0);
  c.lineCap = c.lineJoin = 'round';
  return c;
}
export function disc(c, x,y,r,fill, ry=r, rot=0) {
  c.fillStyle=fill;
  c.beginPath();
  c.ellipse(x,y,r,ry,rot,0,tau);
  c.fill();
}
export function shape(c, path, fill, stroke, w=2) {
  const p = new Path2D(path);
  if (fill) { c.fillStyle=fill; c.fill(p); }
  if (stroke) { c.strokeStyle=stroke; c.lineWidth=w; c.stroke(p); }
}
export function sheet(c, color, light=color) {
  const wash=c.createLinearGradient(20,0,450,600);
  wash.addColorStop(0,light); wash.addColorStop(1,color);
  c.fillStyle=wash; c.fillRect(0,0,600,600);
}
export function at(c,x,y,scale,fn) {
  c.save(); c.translate(x,y); c.scale(scale,scale); fn(); c.restore();
}
export function point(e) {
  const b=e.currentTarget.getBoundingClientRect();
  return [600*(e.clientX-b.left)/b.width,600*(e.clientY-b.top)/b.height];
}
export function slide(id, label, low, high, value, step=1) {
  return '<label for="'+id+'">'+label+'</label><input type="range" id="'+id+'" min="'+low+'" max="'+high+'" value="'+value+'" step="'+step+'">';
}
export function action(id, text, main=false) {
  return '<button id="'+id+'" type="button"'+(main?' class="primary"':'')+'>'+text+'</button>';
}
export function note(msg) { $('say').textContent=msg; }
export function saveImage(canvas, name) {
  const link=document.createElement('a');
  link.href=canvas.toDataURL('image/png');
  link.download=name+'.png'; link.click();
  note(t('PNG created.', 'PNG画像を作りました。', 'PNG erstellt.'));
}
export function linkFor(hash) {
  const url=new URL(location.href);
  url.hash=hash;
  url.search='';
  return url.href;
}
export async function copyLink(hash='') {
  const url=linkFor(hash);
  try {
    await navigator.clipboard.writeText(url);
    note(t('Link copied.', 'リンクをコピーしました。', 'Link kopiert.'));
  } catch {
    const input=document.createElement('input');
    input.value=url; input.readOnly=true;
    input.setAttribute('aria-label',t('Link to copy','コピー用リンク','Link zum Kopieren'));
    $('say').replaceChildren(input); input.focus(); input.select();
  }
}
