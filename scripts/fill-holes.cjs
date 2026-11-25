// 아이템·무기 아이콘의 뚫린 구멍을 메운다.
// 검은 배경을 가장자리부터 지울 때, 배경과 이어진 그림 속 검은 부분(망토 안쪽·갑옷 틈)까지 함께 지워져
// 그림 중간중간이 뚫려 보였다(시리우스의 갑주 등). 원본 배경판이 없어 출력 그림을 고친다.
// 실루엣을 닫아(팽창 R → 바깥 채우기 → 침식 R) 안쪽인데 투명한 픽셀을, 둘레 색을 어둡게 해 채운다.
// 고리·활시위처럼 진짜 빈 곳이 있는 그림은 넣지 않는다.
//   node scripts/fill-holes.cjs          메울 픽셀 수만
//   node scripts/fill-holes.cjs --write  실제로 메운다 (art:build 뒤에 다시 돌린다)
const fs = require('fs');
const path = require('path');
const k = require('./pngkit.cjs');

const REPO = path.resolve(__dirname, '..');
const art = JSON.parse(fs.readFileSync(path.join(REPO, 'src/data/art.json'), 'utf8'));
const write = process.argv.includes('--write');
/** 구멍이 난 그림만 (눈으로 확인) */
const KEYS = ['item_sirius_armor', 'item_master_g_statue', 'item_lee_seal', 'weapon_gihwan_arm', 'weapon_magi_fang'];
/** 이 폭(×2)보다 좁은 틈만 메운다 */
const R = 2;
/** 지워진 곳은 검은 부분이었으니 둘레 색을 이만큼 어둡게 */
const DARK = 0.55;

/** 프레임 하나에서 메울 픽셀 목록 */
function holes(im) {
  const { w, h, px } = im;
  const op = (i) => px[i * 4 + 3] >= 128;
  const dil = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!op(y * w + x)) continue;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const X = x + dx, Y = y + dy;
      if (dx * dx + dy * dy <= R * R && X >= 0 && Y >= 0 && X < w && Y < h) dil[Y * w + X] = 1;
    }
  }
  const out = new Uint8Array(w * h);
  const st = [];
  for (let x = 0; x < w; x++) st.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) st.push(y * w, y * w + w - 1);
  while (st.length) {
    const i = st.pop();
    if (out[i] || dil[i]) continue;
    out[i] = 1;
    const x = i % w, y = (i / w) | 0;
    if (x > 0) st.push(i - 1);
    if (x < w - 1) st.push(i + 1);
    if (y > 0) st.push(i - w);
    if (y < h - 1) st.push(i + w);
  }
  const list = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (op(i) || out[i]) continue;
    let inside = true;
    for (let dy = -R; dy <= R && inside; dy++) for (let dx = -R; dx <= R; dx++) {
      const X = x + dx, Y = y + dy;
      if (dx * dx + dy * dy > R * R) continue;
      if (X < 0 || Y < 0 || X >= w || Y >= h || out[Y * w + X]) { inside = false; break; }
    }
    if (inside) list.push(i);
  }
  return list;
}

/** 바깥쪽부터 차례로 둘레 불투명 색의 평균을 어둡게 해 채운다 */
function fill(im, list) {
  const { w, px } = im;
  let left = new Set(list);
  while (left.size) {
    const done = [];
    for (const i of left) {
      const x = i % w, y = (i / w) | 0;
      let r = 0, g = 0, b = 0, n = 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
        const X = x + dx, Y = y + dy;
        if (X < 0 || Y < 0 || X >= w || Y >= im.h) continue;
        const o = (Y * w + X) * 4;
        if (px[o + 3] < 128 || left.has(Y * w + X)) continue;
        r += px[o]; g += px[o + 1]; b += px[o + 2]; n++;
      }
      if (n) done.push([i, r / n, g / n, b / n]);
    }
    if (!done.length) break;
    for (const [i, r, g, b] of done) {
      const o = i * 4;
      px[o] = Math.round(r * DARK); px[o + 1] = Math.round(g * DARK); px[o + 2] = Math.round(b * DARK); px[o + 3] = 255;
      left.delete(i);
    }
  }
}

let total = 0;
for (const key of KEYS) {
  const s = art.sprites[key];
  const file = path.join(REPO, 'public/assets', s.file);
  const img = k.read(file);
  const fw = s.frameWidth ?? img.w, fh = s.frameHeight ?? img.h;
  const cols = Math.floor(img.w / fw);
  let n = 0;
  for (let f = 0; f < (s.frames ?? 1); f++) {
    const ox = (f % cols) * fw, oy = Math.floor(f / cols) * fh;
    const frame = k.crop(img, ox, oy, fw, fh);
    const list = holes(frame);
    n += list.length;
    if (write && list.length) { fill(frame, list); k.paste(img, frame, ox, oy); }
  }
  total += n;
  console.log(`${key}: ${n}px`);
  if (write && n) k.write(file, img);
}
console.log(`${write ? '메움' : '메울 것'}: ${total}px`);
