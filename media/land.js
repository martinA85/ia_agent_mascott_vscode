// Thèmes terrestres : le T-Rex et le magicien. Même moteur (marcher, sauter), décors différents.
// Dessins modifiables à la main : une lettre = une couleur de la palette du thème, un point = transparent.
window.LAND = C => {
  const { rnd, lim, WORK, JOY, PROPS } = C, px = C.px;
  const ACTORS = {
    trex: {
      pal: { o: '#1d3a45', m: '#3fb8a5', t: '#2a8c86', v: '#8be0c8', w: '#fbeec2', s: '#ff9a4d', h: '#ffffff', p: '#ff8f8f' },
      legs: 4, tail: 6,
      1: { eyes: [[8, 5]], mouth: [8, 8, 4], legAt: [3, 7], rows: ['.....ohhho', '....ohhhhho', '...ohhhhhhho', '...ohohohoho', '...ommmmmmmo', '...ommmmmmmmo', '...ommmmmmmmo', '...ommmpmmmmo', '...ommmmwwwo', '.o.oommmwoo', 'omoommmwwo', '.ommmmmwoo', '..ottmmmo'] },
      2: { eyes: [[13, 3]], mouth: [13, 6, 5], legAt: [6, 11], rows: ['.........oooooooo', '........ommmmmmmmo', '.......sommmmmmmmmo', '......s.ommmmmmmmmo', '.......sommmmmmmmmo', '......s.ommmpmmmmmo', '.......sommmmmmmmmo', '......s.ommmmwwwwo', '.......sommmmoooo', '.o....s.ommmwwo', 'omo...sommmmwwoo', 'omto.s.omvmmwoomo', '.omtoooovmmmmwoo', '.otmmmmmmmmmwwo', '..otmmmmmmmmwwo', '...oottmmmmmwo', '.....oottmmoo'] },
      3: { eyes: [[17, 3]], mouth: [16, 7, 6], legAt: [8, 14], rows: ['............ooooooooo', '..........s.ommmmmmmmmo', '.........ssommmmmmmmmmmo', '..........sommmmmmmmmmmo', '.........ssommmmmmmmmmmo', '..........sommmmpmmmmmmo', '.........ssommmmmmmmmmmo', '..........sommmmmmmmmmmo', '.........ssommmmmwwwwwo', '........ss.ommmmmooooo', '.........sommmmwwo', '.oo.....ssommmmwwwo', 'omo....s.ommmmmwwwoo', 'omto..ssommmmmmwoommo', '.omto.s.ommvvmmmwwoo', '.ommtoooommvmmmmwwwo', '..otmmmmmmmmmmmmwwwo', '...ottmmmmmmmmmwwwo', '....oottmmmmmmmwwo', '......oootttmmmoo'] }
    },
    magicien: {
      pal: { o: '#1a1330', r: '#5a4fcf', d: '#4338a8', y: '#ffd35c', f: '#ffd2ac', w: '#f2f0fa', b: '#8a5a3a', p: '#ff9d8a', h: '#ffffff', m: '#6b4630', t: '#4a2f22' },
      legs: 2, tail: 0, small: true,
      1: { eyes: [[5, 8], [8, 8]], mouth: [6, 10, 3], legAt: [3, 7], rows: ['.......ooo', '......orrro', '.....orroo', '....orrro', '...orryrro', '...orrrrrro', '.oorrrrrrrroo', 'oyyyyyyyyyyyo', '..obfffffffo', '..obfffffffo', '..ofpfffffpo', '...offfffffo', '..orrrrrrrro', '.orrrryrrrrro', '.orrrrrrrrrro', '.orryrrrrrrro', '..odddddddddo'.slice(0, 12)] },
      2: { eyes: [[5, 10], [8, 10]], mouth: [6, 13, 2], legAt: [3, 8], rows: ['........ooo', '.......orrro', '......orroo', '.....orrro', '....orryrro', '....orrrrro', '...orrrrrrro', '.oorrryrrrrroo', 'oyyyyyyyyyyyyyo', '..offffffffo', '..offffffffo', '..offffffffo', '..owwwppwwwo', '..owwwwwwwwo', '.orrwwwwwwrro', '.orrrwwwwrrro', '.orrrwwwwrryo', '.orryrwwrrrro', '.orrrrrrrrrro', '..oddddddddo'] },
      3: { eyes: [[6, 12], [10, 12]], mouth: [8, 15, 2], legAt: [5, 11], rows: ['..........ooo', '.........orrroo', '........orrooyyo', '.......orrro.oo', '......orryrro', '......orrrrro', '.....orrrrrrro', '.....orryrrrro', '....orrrrrrrrro', '..oorrrrrryrrrroo', '.oyyyyyyyyyyyyyyyo', '...offffffffffo', '...offffffffffo', '...offffffffffo', '...owwwwppwwwwo', '...owwwwwwwwwwo', '..orwwwwwwwwwwro', '..oryrwwwwwwryro', '.orryrwwwwwwryrro', '.orryrrwwwwrryrro', '.orryrrwwwwrryrro', '.orryrrrwwrrryrro', '.odddddddddddddo', '..oyyyyyyyyyyyyo'] }
    }
  };
  const A = ACTORS[C.theme], dino = C.theme === 'trex', dark = A.pal.o;
  const art = (rows, x, y, pal = A.pal, wave) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') px(pal[r[i]] || C.P[r[i]], x + i, y + j + (wave ? wave(i) : 0)); });
  const SNACK = dino ? ['...ooo..', '..orrro.', '.orrrrro', '.orprrro', '.orrrro.', 'ohooo...', 'hho.....', '.h......'] : ['..ooo..', '.oaaao.', 'oabaaao', 'oaaabao', 'oabaaao', '.oaaao.', '..ooo..'];
  const SP = { o: '#4a2330', r: '#d8604f', p: '#ffb3a0', h: '#ffffff', a: '#dba463', b: '#6b3b22', g: '#5fe39a', y: '#ffd35c', k: '#3c4152', s: '#6d748c', c: '#dff6ff' };
  const BONE = ['.hh.....hh.', 'hhhh...hhhh', '.hhhhhhhhh.', 'hhhh...hhhh', '.hh.....hh.'], POTION = ['..bbb..', '..ccc..', '..cgc..', '.cgggc.', 'cggghgc', 'cgggggc', 'cgggggc', '.ccccc.'];
  const CAULDRON = ['.oooooooooooooo.', 'osssssssssssssso', '.okkkkkkkkkkkko.', 'okkskkkkkkkkkkko', 'okskkkkkkkkkkkko', 'okskkkkkkkkkkkko', 'okkkkkkkkkkkkkko', '.okkkkkkkkkkkko.', '..ookkkkkkkkoo..', '..o..oooooo..o..'], CP = { ...SP, o: '#14121f' };
  const PTERO = [['p......', 'pp...o.', '.ppppoo', '...pp..'], ['.....o.', '.ppppoo', 'pp.pp..', 'p......']], WISP = ['..c..', '.ccc.', 'chchc', 'ccccc', '.ccc.'];
  const BREW = { think: '#b06be0', read: '#5aa9ff', write: '#ff7dbb', run: '#ffd24d', test: '#5fe0d0', search: '#7fe3f5', web: '#6fdc8c', ask: '#ffb020', error: '#ff5468', no: '#ff5468', done: '#5fe39a', happy: '#5fe39a', sleep: '#4b4570', nap: '#4b4570', sad: '#8a9560' };

  let x = null, vx = 0, z = 0, vz = 0, tx = 0, turn = 1, phase = 0, was = '', since = 0, plan = null, bits = [], snack = null, ball = null, bolts = [], shake = 0;
  const bit = (bx, by, c, o = {}) => { if (bits.length < 140) bits.push({ x: bx, y: by, c, vx: rnd(-.6, .6), vy: rnd(-1, -.2), g: .05, n: 24, w: 1, ...o }); };
  const jump = v => { if (z <= 0) { vz = v; z = .01; } };

  // ---------- Décors ----------
  function valley(s, t, W, H, gy, calm, m) {
    const night = m === 'sleep' || m === 'nap', top = night ? ['#1b1f45', '#262a58', '#363568', '#4a4176', '#5f4c80'] : m === 'sad' ? ['#7f8a90', '#8f9896', '#a1a69c', '#b0b0a0', '#bdb9a4'] : ['#ff9e7a', '#ffb07e', '#ffc288', '#ffd498', '#ffe3b0'];
    top.forEach((c, i) => px(c, 0, Math.floor(gy * i / 5), W, Math.ceil(gy / 5) + 1));
    if (night) for (let i = 0; i < W / 5; i++) if (calm || (i * 7 + (t >> 4)) % 9) px('#fff6d8', (i * 37 + 5) % W, 5 + (i * 23) % Math.round(gy * .45));
    const LUNE = ['..hhh..', '.hh....', 'hh.....', 'hh.....', 'hh....h', '.hhhhh.', '..hhh..'];
    if (night) art(LUNE, W * .13, 13, { h: '#f4efd2' });
    else { px('#fff3c9', W * .13, 13, 7, 7); px('#fff3c9', W * .13 - 1, 14, 9, 5); px('#fff3c9', W * .13 + 1, 12, 5, 9); }
    // Le volcan sert de voyant : il fume, rougeoie, puis entre en éruption quand ça plante.
    const heat = { error: 1, no: .6, ask: .8, sleep: .1, nap: .1 }[m] ?? (WORK.has(m) ? .5 : .25), vx0 = Math.round(W * .52), vh = 23, r = m === 'error' && !calm ? (t >> 1 & 1) * .5 : 0, half = j => 4 + j * .55 + j * j * .02;
    for (let j = 0; j < vh; j++) { const w = half(j); px(night ? '#3b2f57' : '#8d5866', vx0 - w + r, gy - vh + j, w * 2); px(night ? '#2f2549' : '#744555', vx0 + w * .25 + r, gy - vh + j, w * .75); }
    const lava = heat > .7 ? '#ff5a36' : heat > .4 ? '#ff8a3c' : '#c75b45', glow = calm ? 0 : Math.sin(t * .15) * .8;
    px(lava, vx0 - 4 + r, gy - vh, 8, 1.5);
    if (heat > .4) for (const [k, l] of [[-2, 9], [1, 15], [3, 7]]) for (let j = 0; j < l * heat + glow; j++) px(j % 5 < 2 ? '#ffd24d' : lava, vx0 + k + Math.sin(j * .5) * 1.2 + k * j * .05 + r, gy - vh + 1 + j, 1.5);
    if (!calm) {
      if (Math.random() < .05 + heat * .16) bit(vx0 + rnd(-3, 3), gy - vh - 1, night ? '#5a5178' : heat > .7 ? '#6d5058' : '#c9a29a', { vx: rnd(.02, .18), vy: -rnd(.2, .4), g: 0, n: 55, w: rnd(1.5, 3.5), back: 1 });
      if (m === 'error' && Math.random() < .55 || m === 'ask' && Math.random() < .12) bit(vx0, gy - vh, Math.random() < .4 ? '#ffd24d' : '#ff5a36', { vx: rnd(-1.1, 1.1), vy: rnd(-1.7, -.8), g: .055, n: 60, w: 1.5, back: 1 });
      if (m === 'done' && t - since < 40 && Math.random() < .5) bit(vx0, gy - vh, ['#5fe39a', '#ffd24d', '#ff7dbb', '#7fe3f5'][rnd(0, 4) | 0], { vx: rnd(-1, 1), vy: rnd(-1.6, -.7), n: 60, back: 1 });
    }
    // Collines, herbe, fougères et palmiers qui poussent avec le niveau
    for (let i = 0; i < W; i += 1) { const k = 3 + Math.sin(i * .11) * 1.6 + Math.sin(i * .05 + 2) * 1.5; px(night ? '#2b4a4c' : '#7fae62', i, gy - k, 1, k); }
    px(night ? '#35584a' : '#93c05c', 0, gy, W, H - gy); px(night ? '#28453c' : '#74a04a', 0, H - 2, W, 2);
    for (let i = 2; i < W; i += 6) px(night ? '#28453c' : '#74a04a', i, gy + 1 + i % 3);
    const leaf = night ? '#2f6a50' : '#4c9a52', leaf2 = night ? '#25543f' : '#39804a';
    const palm = (p, h) => { const b = Math.round(W * p), sw = calm ? 0 : Math.sin(t * .04 + p * 9) * .8;
      for (let j = 0; j < h; j++) px(j % 3 ? '#9a6b45' : '#7d5335', b + sw * j / h + Math.sin(j * .2), gy - j, 2);
      for (const d of [-1, 1]) for (let i = 0; i < 7; i++) { px(leaf, b + sw + 1 + d * i, gy - h - 1 + i * i * .13, 1.5, 1.5); px(leaf2, b + sw + 1 + d * i * .7, gy - h - 2 - Math.sin(i * .5) * 1.5 + i * .3, 1.5, 1); } };
    palm(.93, 17); if (s.level >= 4) palm(.05, 13);
    const fern = (p, h) => { const b = W * p, sw = calm ? 0 : Math.sin(t * .06 + p * 20) * .7; for (let i = 0; i < h; i++) { px(leaf2, b - i * .8 + sw * i / h, gy - i, 1.5); px(leaf, b + i * .8 + sw * i / h, gy - i, 1.5); px(leaf, b + sw * i / h, gy - i * 1.4, 1, 1.5); } };
    [.16, .86, .3, .64, .02, .98, .42].slice(0, 2 + (s.level >> 1)).forEach((p, i) => fern(p, 4 + i % 3));
    if (s.level >= 3) art(['.hhh...', 'hohoh..', 'hhhhhhh', '.h.h.h.'], W * .24, gy - 2, { h: '#f3ead0', o: '#6b6350' });
  }

  function tower(s, t, W, H, gy, calm, m) {
    const night = m === 'sleep' || m === 'nap';
    px('#3a2f52', 0, 0, W, gy);
    for (let j = 0, y = 3; y < gy; j++, y += 6) { px('#302646', 0, y, W); for (let i = (j % 2) * 6; i < W; i += 12) px('#302646', i, y, 1, 6); if (j % 2) px('#46395f', (j * 29) % W, y + 2, 7, 3); }
    // Fenêtre sur la nuit
    const wx = Math.round(W * .5); px('#6a5a80', wx - 7, 14, 15, 17); px('#6a5a80', wx - 5, 12, 11, 2); px('#141a3d', wx - 5, 15, 11, 14); px('#141a3d', wx - 3, 14, 7, 1);
    art(['.hhh.', 'hh...', 'hh...', 'hh..h', '.hhh.'], wx - 2, 16, { h: '#fff1bf' });
    for (const [a, b, k] of [[-4, 24, 0], [3, 25, 3], [0, 27, 6]]) if (calm || (t / 9 + k) % 9 > 1) px('#ffffff', wx + a, b);
    // Étagère : les fioles s'accumulent avec le niveau, puis une chouette s'installe
    const sx = Math.round(W * .66), sw = Math.min(W - sx - 1, 22), cols = ['#ff7dbb', '#5fe0d0', '#ffd24d', '#8f7bff', '#6fdc8c'];
    px('#7d5335', sx, 27, sw, 2); px('#5b3a25', sx + 1, 29, 1, 2); px('#5b3a25', sx + sw - 2, 29, 1, 2);
    const n = Math.min(Math.floor((sw - (s.level >= 6 ? 7 : 0)) / 4), 1 + (s.level >> 1));
    for (let i = 0; i < n; i++) { const a = sx + 1 + i * 4, h = 3 + i % 2; px('#cfe6f2', a + 1, 27 - h - 2, 1, 2); px(cols[i % 5], a, 27 - h, 3, h); px('#ffffff', a, 27 - h, 1, 1); }
    if (s.level >= 6) { const a = sx + sw - 6; art(['b...b', 'bbbbb', 'byoyo'.slice(0, 5), 'bbybb', 'bwwwb', '.bbb.'], a, 21, { b: '#8a6246', y: '#ffd35c', w: '#e6cba8', o: '#1a1330' }); if (night || t % 90 < 3) px('#8a6246', a + 1, 23, 4); else px('#1a1330', a + 2, 23); }
    px('#6b4a35', 0, gy, W, H - gy); px('#523626', 0, gy, W); for (let i = 5; i < W; i += 13) px('#523626', i, gy + 1, 1, 4);
    if (s.level >= 3) [['#c2566a', 9, 0], ['#4f8fc2', 8, 1], ['#d1a94f', 7, 2]].slice(0, s.level >= 8 ? 3 : 2).forEach(([c, w, k]) => { px(c, W * .5 + k, gy - 2 - k * 2, w, 2); px('#f2ead8', W * .5 + k + w - 1, gy - 2 - k * 2 + .5, 1, 1); });
    // Bougie
    const bx = Math.round(W * .06); px('#7d5335', bx - 2, 27, 7, 1); px('#f2ead8', bx, 22, 3, 5); if (!night) { const f = calm ? 0 : Math.sin(t * .5) * .5; px('#ff9a3c', bx + .5, 19 - f, 2, 3); px('#fff1bf', bx + 1, 20, 1, 1.5); px('rgba(255,190,90,.09)', bx - 5, 13, 13, 15); }
    // Le chaudron : la couleur de la potion dit ce que fait l'agent
    const cx = Math.round(W * .2) - 8, cy = gy - 10, c = BREW[m] || '#8f7bff', busy = WORK.has(m);
    if (!night) for (let i = 0; i < 6; i++) { const f = calm ? 2 : 2 + Math.abs(Math.sin(t * .35 + i * 1.7)) * (busy ? 3 : 1.5); px(i % 2 ? '#ff9a3c' : '#ff5a36', cx + 3 + i * 1.8, gy + 1 - f, 1.5, f); }
    art(CAULDRON, cx, cy, CP); px(c, cx + 1, cy + 1, 14, 1); if (!calm && !night) for (let i = 0; i < 3; i++) px(c, cx + 2 + (i * 5 + (t >> 2) * 3) % 12, cy - (t >> 1) % 2 * .5, 2, 1);
    if (!calm) {
      if (Math.random() < (night ? .01 : busy ? .3 : .08)) bit(cx + rnd(2, 14), cy, c, { vx: rnd(-.1, .1), vy: -rnd(.25, .55), g: 0, n: 32, w: Math.random() < .3 ? 2 : 1 });
      if (m === 'error' && t - since < 12) for (let i = 0; i < 4; i++) bit(cx + 8, cy, ['#ff5468', '#3a3344', '#59506a', '#ffb020'][i], { vx: rnd(-1.4, 1.4), vy: rnd(-1.8, -.4), n: 40, w: rnd(1, 3.5) });
      if (m === 'error' && Math.random() < .3) bit(cx + rnd(3, 13), cy, '#59506a', { vx: rnd(-.1, .2), vy: -.4, g: 0, n: 45, w: rnd(2, 4) });
    }
  }

  // Les tests : des œufs à couver, ou des potions à faire mijoter.
  function lab(s, t, W, gy, calm) {
    const a = Math.round(W * .7), run = s.lab === 'run', ok = s.lab === 'ok';
    if (dino) {
      for (let i = 0; i < 3; i++) {
        const w = run && !calm && Math.sin(t * .12 + i * 2.1) > .55 ? (t >> 1 & 1) - .5 : 0, ex = a + 1 + i * 6 + w, ey = gy - 7, c = ['#ffd9e2', '#d5ecff', '#fff0bd'][i], d = ['#ff8fae', '#7fb8ea', '#e8bd4f'][i];
        if (ok) { const p = calm ? 0 : Math.abs(Math.sin(t * .15 + i)) * 1.5; px('#6fdc8c', ex + .5, ey + 1 - p, 4, 4 + p); px('#1d3a45', ex + 1.5, ey + 2 - p); px('#1d3a45', ex + 3, ey + 2 - p); }
        else if (!(s.lab === 'ko' && i === 1)) { px(c, ex + 1, ey, 3, 1); px(c, ex, ey + 1, 5, 4); px(d, ex + 1, ey + 2, 1, 1); px(d, ex + 3, ey + 3, 1, 1); }
        if (s.lab === 'ko' && i === 1) { px('#ff5468', ex, ey + 3, 5, 3); px('#ffffff', ex - 1, ey + 5, 7, 1); px('#ffd24d', ex + 1, ey + 3, 2, 2); }
        else { px(c, ex, ey + 4, 5, 3); if (ok) for (let k = 0; k < 5; k += 2) px(c, ex + k, ey + 3); }
      }
      px('#8a5f3a', a - 2, gy - 1, 22, 3); px('#b58350', a - 3, gy - 2, 3, 2); px('#b58350', a + 18, gy - 2, 3, 2); for (let i = 0; i < 20; i += 3) px('#b58350', a - 1 + i, gy + (i % 2), 2, 1);
    } else {
      px('#7d5335', a - 1, gy - 5, 20, 1.5); px('#5b3a25', a, gy - 3.5, 1.5, 4.5); px('#5b3a25', a + 16.5, gy - 3.5, 1.5, 4.5);
      for (let i = 0; i < 3; i++) {
        const f = a + i * 6, c = run ? ['#c77be0', '#ffd24d', '#5fe0d0'][i] : ok ? '#5fe39a' : i === 1 ? '#ff5468' : '#7a6a88';
        px('#dff6ff', f + 1.5, gy - 12, 2, 3); px('#dff6ff', f + .5, gy - 9, 4, 4); px('#dff6ff', f, gy - 8, 5, 3); px(c, f + .5, gy - 7.5, 4, 2.5); px('#ffffff', f + 1, gy - 8, 1, 1);
        if (run && !calm && Math.random() < .07) bit(f + 2, gy - 13, c, { vx: rnd(-.1, .1), vy: -.35, g: 0, n: 26 });
      }
    }
  }

  // ---------- Le personnage ----------
  function face(b, y0, m, t) {
    const o = dark, shut = m === 'sleep' || m === 'nap' || t % 64 < 2, bad = m === 'error' || m === 'no';
    b.eyes.forEach(([ex, ey], k) => {
      const e = (c, a, d, w = 1, h = 1) => px(c, ex + a, y0 + ey + d, w, h);
      if (shut) e(o, 0, 1, A.small ? 2 : 3);
      else if (bad) { const f = k ? 1 : 0; if (A.small) { e(o, f, -.5); e(o, 1 - f, .5); e(o, f, 1.5); } else { e(o, 0, -1); e(o, 2, -1); e(o, 1, 0); e(o, 0, 1); e(o, 2, 1); } }
      else if (JOY.has(m)) { if (A.small) { e(o, 0, 0, 2); e(o, k ? 1 : 0, 1); } else { e(o, 0, 1); e(o, 1, 0); e(o, 2, 1); } }
      else { const up = m === 'think' ? -1 : m === 'sad' ? .5 : 0, h = m === 'ask' ? 3 : 2; e(o, 0, up - (h - 2), 2, h); e('#ffffff', m === 'think' ? 1 : 0, up - (h - 2)); if (m === 'sad') e(A.pal[A.small ? 'f' : 'm'], 0, 0, 2, .5); }
    });
    const [mx, my, l] = b.mouth, roar = m === 'ask' || m === 'roar' || m === 'eat' && t % 6 < 3;
    if (dino) {
      if (roar || JOY.has(m)) { px(o, mx, y0 + my, l, 2); px('#ff6f7d', mx + 1, y0 + my + 1, l - 2); px('#fff', mx + 1, y0 + my); px('#fff', mx + l - 1, y0 + my); }
      else { px(o, mx, y0 + my + (m === 'sad' ? 0 : .5), l, .5); px('#fff', mx + l - 1.5, y0 + my + 1); }
    } else if (roar) px(o, mx, y0 + my, 2, 1.5); else if (!shut) px(o, mx, y0 + my, l, .5);
  }

  function ponder(W, bw, maxX, m) {
    const d = Math.random(), far = x > W / 2 - bw / 2 ? rnd(1, maxX * .35) : rnd(maxX * .65, maxX);
    if (WORK.has(m)) return { x: rnd(12, maxX - 12), v: .7, rest: rnd(6, 22) };
    if (d < .45) return { x: far, v: rnd(.6, .95), rest: rnd(3, 18) };
    if (d < .62) return { x: far, v: 2.2, rest: 5 };
    if (d < .78) return { x: rnd(1, maxX), v: .8, rest: 26, special: true };
    return { x: far, v: 1.1, rest: 6, hop: true };
  }

  return function frame(s, t, W, H, calm, mouse) {
    const m = s.mode, b = A[s.stage], bw = Math.max(...b.rows.map(r => r.length)), bh = b.rows.length + A.legs, gy = H - 6, maxX = W - bw - 1;
    const work = WORK.has(m), nap = m === 'sleep' || m === 'nap', cauldronX = Math.round(W * .2) + 9, labX = Math.round(W * .7);
    if (x === null) x = tx = (W - bw) / 2;
    if (m !== was) { was = m; since = t; plan = null; snack = null; ball = null; bolts = []; tx = x;
      if (m === 'eat') snack = { x: lim(x + (x > W / 2 - bw / 2 ? -14 : bw + 8), 4, W - 12), y: -8 };
      if (m === 'play') ball = { x: W * .6, y: 12, vx: -.9, vy: 0 }; }
    const age = t - since, party = (m === 'done' || m === 'happy') && age < 40, mid = x + bw / 2;
    const brew = !dino && work && m !== 'test', free = !party && ['idle', 'hello', 'love', 'done', 'happy'].includes(m) || m === 'eat' && !snack || dino && work;
    let v = 1, look = 0, mood = m === 'done' && !party ? 'idle' : m, cast = false;
    if (calm) { x = tx = m === 'test' || brew || nap && !dino ? (brew || nap ? cauldronX : labX - bw - 3) : (W - bw) / 2; look = brew ? -1 : 1; z = vx = 0; turn = look; }
    else if (m === 'test') { if (!plan) plan = { x: labX - bw - rnd(1, 4), rest: rnd(12, 30) }; tx = plan.x; v = 1.2; if (Math.abs(tx - x) < 1.5) { look = 1; if ((plan.rest -= C.DT) <= 0) { plan = null; if (Math.random() < .4) jump(.8); } } }
    else if (brew) { tx = cauldronX; v = 1.4; if (Math.abs(tx - x) < 1.5) { look = -1; cast = true; } }
    else if (free) {
      if (mouse && !work) { look = mouse.x > mid ? 1 : -1; tx = mouse.x - (look > 0 ? bw + 1 : -1); v = 1.7; if (Math.abs(tx - x) < 2 && mouse.y < H - bh - 8 && Math.random() < .06) jump(1.5); plan = null; }
      else {
        if (!plan) plan = ponder(W, bw, maxX, m);
        tx = plan.x; v = plan.v * (m === 'hello' ? 1.6 : 1);
        if (plan.hop && z <= 0 && Math.abs(tx - x) > 3) jump(1.05);
        if (Math.abs(tx - x) < 1.5) {
          if (plan.special) { // un rugissement, ou un petit sort
            if (dino) { mood = 'roar'; if (Math.random() < .25) bit(turn < 0 ? x : x + bw, H - 6 - bh + b.mouth[1], '#ffffff', { vx: (turn < 0 ? -1 : 1) * rnd(.6, 1.2), vy: rnd(-.3, .3), g: 0, n: 12 }); }
            else { cast = true; if (Math.random() < .5) bit(turn < 0 ? x - 4 : x + bw + 4, H - 17, ['#ffd35c', '#ff7dbb', '#7fe3f5'][rnd(0, 3) | 0], { n: 20, g: .02 }); }
          }
          if ((plan.rest -= C.DT) <= 0) plan = null;
        }
      }
    }
    else if (party) { jump(1.35); if (Math.random() < .4) bit(rnd(4, W - 4), 12, ['#ffd35c', '#ff7dbb', '#7fe3f5', '#5fe39a'][rnd(0, 4) | 0], { vy: .2, g: .015, n: 50 }); }
    else if (m === 'eat') { look = snack.x + 4 > mid ? 1 : -1; tx = look > 0 ? snack.x - bw + 3 : snack.x + 5; v = 2; }
    else if (m === 'play') { look = ball.x + 3 > mid ? 1 : -1; tx = look > 0 ? ball.x - bw + 2 : ball.x + 4; v = 1.7; if (Math.abs(tx - x) < 5 && ball.y < H - bh - 6 && ball.vy > 0) jump(1.3); }
    else if (m === 'train') {
      if (dino) { v = 3; if (tx !== 1 && tx !== maxX || Math.abs(tx - x) < 2) tx = x > W / 2 - bw / 2 ? 1 : maxX; const gap = W / 2 - mid; if (Math.sign(gap) === Math.sign(vx) && Math.abs(gap) < bw / 2 + 9) jump(1.75); if (z <= 0 && Math.random() < .5) bit(mid, H - 6, '#e8d9a8', { vx: -vx * .2, vy: rnd(-.5, -.1), n: 12 }); }
      else { tx = 3; look = 1; cast = true; if (Math.abs(tx - x) < 2 && age % 13 < C.DT) bolts.push({ x: x + bw + 4, y: H - 18, c: ['#ffd35c', '#ff7dbb', '#7fe3f5'][bolts.length % 3] }); }
    }
    else if (m === 'ask') { if (age % 76 < 36) { if (!plan) plan = { side: 1 }; tx = plan.side > 0 ? maxX - 5 : 5; v = 2.3; if (Math.abs(tx - x) < 2) plan.side *= -1; } else { tx = (W - bw) / 2; v = 2; if (Math.abs(tx - x) < 2) { look = 1; jump(1.3); } } }
    else if (m === 'sad') { v = .25; if (Math.abs(tx - x) < 1.5) tx = rnd(1, maxX); }
    else if (nap) { tx = dino ? (W - bw) / 2 - 8 : cauldronX + 2; }
    else if (m === 'error' && age < 14 && !dino && x < cauldronX + 4) { tx = x + 8; v = 2; look = -1; }
    else if (m === 'error' && age > 26) { v = .5; if (Math.abs(tx - x) < 1.5) tx = rnd(6, maxX - 6); }
    tx = lim(tx, 1, maxX);
    if (!calm) {
      const dx = tx - x, go = Math.sign(dx) * Math.min(v, Math.abs(dx) * .25);
      vx += (go - vx) * .2; x = lim(x + vx * C.DT, 1, maxX);
      if (z > 0) { z += vz * C.DT; vz -= .12 * C.DT; if (z <= 0) { z = vz = 0; if (v > 1) for (let i = 0; i < 4; i++) bit(x + bw / 2 + rnd(-4, 4), H - 6, dino ? '#e8d9a8' : '#a58fb8', { vy: rnd(-.4, -.1), n: 10 }); } }
      turn = lim(turn + (look || (Math.abs(vx) > .15 ? Math.sign(vx) : Math.sign(turn) || 1)) * .25, -1, 1);
      phase += (Math.abs(vx) * .55) * C.DT;
    }
    const left = turn < 0, moving = Math.abs(vx) > .15;

    (dino ? valley : tower)(s, t, W, H, gy, calm, m);
    const paint = back => { for (const q of bits) if (!!q.back === back) px(q.c, q.x, q.y, q.w, q.w); };
    if (!calm) { for (const q of bits) { q.x += q.vx * C.DT; q.y += q.vy * C.DT; q.vy += q.g; q.n -= C.DT; } bits = bits.filter(q => q.n > 0 && q.y < gy + 3); }
    paint(true);
    if (s.lab) lab(s, t, W, gy, calm);
    else if (m === 'done') art(dino ? BONE : POTION, W * .74, gy - (dino ? 4 : 11) + (dino || calm ? 0 : Math.sin(t * .12)), { ...SP, b: '#a56a3d', h: dino ? '#fff8e2' : '#ffffff' });
    if (m === 'train' && dino) { px('#7d5335', W / 2 - 4, gy - 3, 8, 4); px('#b58350', W / 2 - 4, gy - 3, 8, 1); px('#d9ab74', W / 2 + 3, gy - 2, 1, 2); }
    if (m === 'train' && !dino) { const a = W - 9; px('#7d5335', a + 2, gy - 8, 2, 9); [['#fff', 0, 9], ['#ff5468', 1, 7], ['#fff', 2.5, 4], ['#ff5468', 3.5, 2]].forEach(([c, k, w]) => px(c, a - 1.5 + k, gy - 16 + k, w, w)); }

    const shiver = calm ? 0 : (m === 'error' || m === 'no') && age < 24 ? (age % 4 < 2 ? .5 : -.5) : 0, legs = nap ? 0 : A.legs;
    const breathe = calm || moving ? 0 : Math.sin(t * (nap ? .05 : .11)) > .3 ? .5 : 0, ox = x + shiver, oy = gy + 2 - bh - z;
    C.sprite(bw, bh, ox, oy, left, m, Math.abs(turn), () => {
      const y0 = 6 + (nap ? A.legs - 1 : 0) + (moving && z <= 0 ? Math.abs(Math.sin(phase)) * -.8 : breathe), ly = 6 + b.rows.length;
      if (legs) b.legAt.forEach((lx, k) => {
        const sw = Math.sin(phase + k * Math.PI), up = z > 0 ? k * 1 : moving ? Math.max(0, sw) * (dino ? 2 : 1) : 0, fx = lx + (moving ? Math.cos(phase + k * Math.PI) * -1.5 : 0);
        if (dino) { px(dark, fx, ly - 1, 5, legs + 1 - up); px(k ? A.pal.m : A.pal.t, fx + 1, ly - 1, 3, legs - up); px(dark, fx + 4, ly + legs - 2 - up, 2, 2); px(A.pal.w, fx + 3, ly + legs - 1.5 - up, 2, .5); }
        else { px(dark, fx, ly - 1 - up, 4.5, legs + 1); px(A.pal.m, fx + .5, ly - .5 - up, 3.5, legs - 0.5); }
      });
      art(b.rows, 0, y0, A.pal, dino ? i => (calm || i >= A.tail ? 0 : Math.round(Math.sin(t * (moving ? .4 : .12) - i * .3) * (A.tail - i) / A.tail * 1.4)) : null);
      face(b, y0, mood, t);
    });
    const side = left ? ox - 10 : ox + bw + 2, hy = oy + b.eyes[0][1];
    if (!dino && !nap) { // la baguette, ou la grande cuillère au-dessus du chaudron
      const h = left ? ox + 1 : ox + bw - 2, d = left ? -1 : 1, hh = gy - 6 - z;
      if (brew && cast) { const st = calm ? 0 : Math.sin(t * .22) * 4; for (let i = 0; i < 9; i++) px('#c08a55', h + d * i * .9 - st * i / 9 * .8, hh - 2 - Math.sin(i * .35) * 3 + (i > 6 ? (i - 6) * .8 : 0), 1.5); }
      else { const up = cast || party || m === 'ask' ? -1 : -.35, w = calm ? 0 : Math.sin(t * .3) * (cast ? 1 : .3); for (let i = 0; i < 5; i++) px('#8a5a3a', h + d * i, hh + up * i + w * i / 5); px(cast || party ? '#fff1a8' : '#ffd35c', h + d * 5 - .5, hh + up * 5 + w - .5, 2, 2); }
      px(A.pal.f, h - .5, hh - .5, 2, 2);
    }
    if (work && PROPS[m]) C.draw(PROPS[m], brew ? cauldronX - 14 : lim(side, 0, W - 9), brew ? gy - 24 + (calm ? 0 : Math.sin(t * .1) * 1.5) : oy + bh / 2 - 6);
    if (m === 'think') for (let i = 0; i <= (calm ? 2 : (t >> 2) % 3); i++) px('#ffffff', brew ? cauldronX - 13 + i * 4 : side + i * 4, (brew ? gy - 17 : hy) - i, 2, 2);
    if (m === 'ask') C.draw(PROPS.ask, lim(left ? ox - 6 : ox + bw + 3, 1, W - 4), hy - 2);
    if (m === 'love' || m === 'happy') C.draw(PROPS.heart, lim(side, 0, W - 7), hy - 2 - (calm ? 0 : (t >> 1) % 6));

    if (snack) { if (!calm) snack.y = Math.min(gy - 6, snack.y + 1); art(SNACK, snack.x, snack.y, SP); if (snack.y >= gy - 7 && Math.abs(tx - x) < 2.5 && age > 16) { for (let i = 0; i < 9; i++) bit(snack.x + 3, snack.y + 3, dino ? '#d8604f' : '#dba463', { n: 16 }); snack = null; } }
    if (ball) {
      if (!calm) { ball.vy += .07 * C.DT; ball.x += ball.vx * C.DT; ball.y += ball.vy * C.DT; if (ball.x < 1 || ball.x > W - 7) ball.vx *= -1; if (ball.y > gy - 5) { ball.y = gy - 5; ball.vy = -1.75; } ball.x = lim(ball.x, 1, W - 7);
        if (ball.x + 6 > x && ball.x < x + bw && ball.y + 6 > oy && ball.vy > 0) { ball.vy = -1.8; ball.vx = (ball.x + 3 > mid ? 1 : -1) * rnd(.7, 1.3); } }
      C.draw(PROPS.ball, ball.x, ball.y);
    }
    for (const q of bolts) { if (!calm) q.x += 2.4 * C.DT; px(q.c, q.x, q.y + Math.sin(q.x * .3), 3, 2); px('#ffffff', q.x + 2, q.y + Math.sin(q.x * .3), 1, 1); bit(q.x, q.y, q.c, { vx: -.3, n: 7 }); if (q.x > W - 9) { q.hit = 1; for (let i = 0; i < 8; i++) bit(W - 7, gy - 12, q.c, { n: 16 }); } }
    bolts = bolts.filter(q => !q.hit);
    for (let i = 0; i < s.minis; i++) {
      const a = lim(mid - 14 - i * 9 + (calm ? 0 : Math.sin(t * .05 + i * 2) * 7) + (mid < W / 2 ? 42 : 0), 1, W - 8), c = lim(H - 30 + (i % 2) * 8 + (calm ? 0 : Math.sin(t * .13 + i) * 2), 12, gy - 6);
      if (dino) art(PTERO[calm ? 1 : (t + i * 3) >> 2 & 1], a, c, { p: '#7a5a9e', o: '#ff9a4d' }); else { art(WISP, a, c, { c: ['#7fe3f5', '#ff9ad0', '#ffe08a', '#a6f0b8'][i], h: '#1a1330' }); if (!calm && Math.random() < .15) bit(a + 2, c + 5, '#ffffff', { vy: .1, g: 0, n: 12 }); }
    }
    paint(false);
    if (C.TINT[m] && !['sad', dino && nap ? m : ''].includes(m) && (m !== 'done' || party)) px(C.TINT[m], 0, 0, W, H);
    if (nap) { const k = calm ? 0 : t >> 4 & 3; C.draw(PROPS.z, lim(ox + (left ? 0 : bw - 2) + k, 0, W - 4), hy - 9 - k); }
  };
};
