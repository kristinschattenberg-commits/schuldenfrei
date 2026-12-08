// Erzeugt die App-Icons (PNG) ohne externe Abhängigkeiten: node tools/make-icons.js
const fs = require("fs"), path = require("path"), zlib = require("zlib");
const OUT = path.join(__dirname, "..");

const crcTable = Array.from({length: 256}, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = buf => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(type, data){ const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, crc]); }
function png(size, px){
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) { raw[y * (size * 4 + 1)] = 0; px.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw, {level: 9})), chunk("IEND", Buffer.alloc(0))]);
}
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const over = (dst, src, a) => dst.map((v, i) => v + (src[i] - v) * a);
const G1 = hex("#2dd4bf"), G2 = hex("#0f766e"), G3 = hex("#115e59"), GOLD1 = hex("#fef3c7"), GOLD2 = hex("#fbbf24"), W = [255, 255, 255];
const distSeg = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - ax - t * dx, py - ay - t * dy); };

function draw(u, v){ // u,v in 0..1
  const g = (u + v) / 2; let c = g < .55 ? mix(G1, G2, g / .55) : mix(G2, G3, (g - .55) / .45);
  const x = u - .5, y = v - .5, r = Math.hypot(x, y), R = .30, T = .085;
  if (Math.abs(r - R) < T / 2) c = over(c, W, .26);
  // Fortschrittsbogen: 75 % im Uhrzeigersinn ab 12 Uhr, runde Enden
  let ang = Math.atan2(x, -y); if (ang < 0) ang += 2 * Math.PI;
  const end = .75 * 2 * Math.PI, ex = Math.sin(end) * R, ey = -Math.cos(end) * R;
  if ((Math.abs(r - R) < T / 2 && ang <= end) || Math.hypot(x, y + R) < T / 2 || Math.hypot(x - ex, y - ey) < T / 2) c = mix(GOLD1, GOLD2, Math.min(1, ang / end));
  // Pfeil nach oben in der Mitte
  const s = .06;
  if (distSeg(x, y, -.1, .05, 0, -.05) < s / 2 || distSeg(x, y, .1, .05, 0, -.05) < s / 2 || distSeg(x, y, 0, -.05, 0, .11) < s / 2) c = W;
  return c;
}
function render(size){
  const px = Buffer.alloc(size * size * 4), SS = 4;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let acc = [0, 0, 0];
    for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) { const c = draw((x + (sx + .5) / SS) / size, (y + (sy + .5) / SS) / size); acc = acc.map((v, i) => v + c[i]); }
    const o = (y * size + x) * 4; px[o] = acc[0] / 16; px[o + 1] = acc[1] / 16; px[o + 2] = acc[2] / 16; px[o + 3] = 255;
  }
  return png(size, px);
}
for (const [name, size] of [["icon-192.png", 192], ["icon-512.png", 512], ["apple-touch-icon.png", 180]]) {
  fs.writeFileSync(path.join(OUT, name), render(size)); console.log("geschrieben:", name);
}
