// 케플러의 혼천의 아이콘: 원본 그림이 없어 코드로 그린다 (32px 도트 → 64px).
// 받침대 위 금빛 자오환·지평환·황도환이 엇갈리고, 가운데 푸른 빛 구슬이 떠 있다.
// 실행: node scripts/build-kepler-art.cjs (art.json 항목만 바꾼다). build-art 끝에서도 다시 돈다.
const fs = require('fs');
const path = require('path');
const k = require('./pngkit.cjs');

const REPO = path.resolve(__dirname, '..');
const N = 32;
const SCALE = 2;
const KEY = 'item_kepler_sphere';

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const C = {
  outline: hex('#1a1208'),
  goldHi: hex('#fff0a8'),
  gold: hex('#e8b84a'),
  goldLo: hex('#9a6a22'),
  bronze: hex('#6a4a2a'),
  bronzeLo: hex('#3e2a16'),
  core: hex('#9fd4ff'),
  coreHi: hex('#ffffff'),
  coreLo: hex('#3a7ac8'),
};

function buildKeplerArt() {
  const grid = Array.from({ length: N * N }, () => null);
  const set = (x, y, c) => {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) grid[y * N + x] = c;
  };
  const cx = 15.5;
  const cy = 13.5;
  // 받침대: 기둥과 발
  for (let y = 25; y <= 27; y++) set(15, y, C.bronze), set(16, y, C.bronzeLo);
  for (let x = 10; x <= 21; x++) set(x, 28, x < 16 ? C.bronze : C.bronzeLo), set(x, 29, C.bronzeLo);
  for (let x = 12; x <= 19; x++) set(x, 27, x < 16 ? C.bronze : C.bronzeLo);
  // 고리: 기운 타원. 위쪽(뒤) 반은 어둡게, 아래쪽(앞) 반은 밝게 → 앞 반을 나중에 그려 겹친다
  const ring = (rx, ry, tilt, front) => {
    for (let i = 0; i < 360; i++) {
      const u = (i / 360) * Math.PI * 2;
      const isFront = Math.sin(u) > 0;
      if (isFront !== front) continue;
      const ex = Math.cos(u) * rx;
      const ey = Math.sin(u) * ry;
      const x = cx + ex * Math.cos(tilt) - ey * Math.sin(tilt);
      const y = cy + ex * Math.sin(tilt) + ey * Math.cos(tilt);
      // 왼쪽 위에서 빛이 온다
      const lit = Math.cos(u + 0.8);
      set(x, y, front ? (lit > 0.55 ? C.goldHi : lit > -0.4 ? C.gold : C.goldLo) : C.goldLo);
    }
  };
  const rings = [
    [11, 11, 0], // 자오환 (둥근 바깥 고리)
    [11, 4, 0], // 지평환
    [11, 4.5, -0.55], // 황도환
  ];
  for (const r of rings) ring(r[0], r[1], r[2], false);
  // 가운데 빛 구슬 (고리 뒤 반과 앞 반 사이)
  for (let y = -3; y <= 3; y++)
    for (let x = -3; x <= 3; x++) {
      const d = Math.hypot(x + 0.5, y + 0.5);
      if (d > 3.2) continue;
      set(cx + x, cy + y, d < 1.2 && x <= 0 && y <= 0 ? C.coreHi : d < 2.3 ? C.core : C.coreLo);
    }
  for (const r of rings) ring(r[0], r[1], r[2], true);
  // 자오환 꼭대기 장식과 기둥 연결
  set(15, 1, C.goldHi);
  set(16, 1, C.gold);
  set(15, 24, C.goldLo);
  set(16, 24, C.goldLo);
  // 테두리: 빈 칸 중 그림과 맞닿은 칸
  const out = grid.slice();
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      if (grid[y * N + x]) continue;
      const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
        const nx = x + dx;
        const ny = y + dy;
        return nx >= 0 && ny >= 0 && nx < N && ny < N && grid[ny * N + nx];
      });
      if (near) out[y * N + x] = C.outline;
    }
  const W = N * SCALE;
  const img = k.blank(W, W);
  for (let y = 0; y < W; y++)
    for (let x = 0; x < W; x++) {
      const c = out[Math.floor(y / SCALE) * N + Math.floor(x / SCALE)];
      if (!c) continue;
      const o = (y * W + x) * 4;
      img.px[o] = c[0];
      img.px[o + 1] = c[1];
      img.px[o + 2] = c[2];
      img.px[o + 3] = 255;
    }
  const file = `mku/${KEY}.png`;
  k.write(path.join(REPO, 'public/assets', file), img);
  return { [KEY]: { file, frameWidth: W, frameHeight: W, frames: 1 } };
}

module.exports = { buildKeplerArt };

if (require.main === module) {
  const artPath = path.join(REPO, 'src/data/art.json');
  const art = JSON.parse(fs.readFileSync(artPath, 'utf8'));
  Object.assign(art.sprites, buildKeplerArt());
  fs.writeFileSync(artPath, JSON.stringify(art, null, 2) + '\n');
  console.log(`${KEY} 저장`);
}
