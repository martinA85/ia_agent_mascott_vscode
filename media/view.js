(() => {
  const api = acquireVsCodeApi(), $ = id => document.getElementById(id);
  const cv = $('c'), g = cv.getContext('2d'), scene = $('scene'), img = $('img'), touch = $('touch');
  const PX = 4, DT = 2 / 3, SAND = 5, P = PALETTE, still = matchMedia('(prefers-reduced-motion: reduce)');
  // Le néon et la teinte de l'eau disent l'état d'un coup d'œil.
  const LAMP = { ask: '#ffb020', error: '#ff5468', no: '#ff5468', done: '#5fe39a', happy: '#5fe39a', sleep: '#3a4a5c', nap: '#3a4a5c', sad: '#9db07a' };
  const TINT = { ask: 'rgba(255,170,30,.20)', error: 'rgba(230,40,70,.24)', sleep: 'rgba(5,10,30,.45)', nap: 'rgba(5,10,30,.35)', sad: 'rgba(110,120,40,.32)', done: 'rgba(80,230,140,.10)', happy: 'rgba(80,230,140,.10)' };
  const WORK = new Set(['think', 'read', 'write', 'run', 'test', 'search', 'web']);
  const JOY = new Set(['happy', 'done', 'love', 'eat', 'play', 'hello']);
  let s = null, t = 0, W = 88, H = 60, x = null, y = 0, tx = 0, ty = 0, left = false, was = '', since = 0;
  let bubbles = [], flakes = [], far = [], dust = [], ball = null, mouse = null;
  let phase = 0, vx = 0, vy = 0, turn = 1, tilt = 0, plan = null, G = g;
  const off = document.createElement('canvas'), og = off.getContext('2d');
  const rnd = (a, b) => a + Math.random() * Math.max(0, b - a), lim = (v, a, b) => Math.max(a, Math.min(Math.max(a, b), v));
  const px = (c, a, b, w = 1, h = 1) => { G.fillStyle = c; G.fillRect(Math.round(a * 2) / 2, Math.round(b * 2) / 2, w, h); };
  function draw(rows, ox, oy, wave) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) {
      if (r[i] === '.') continue;
      px(P[r[i]], ox + i, oy + j + (wave ? wave(i) : 0));
    } });
  }

  // Le personnage : dessiné à part, puis aplati pendant le demi-tour. Ou une image fournie par l'utilisateur.
  function sprite(bw, bh, ox, oy, left, m, width, paint) {
    if (img.hidden) {
      const fw = bw + 4, fh = bh + 12, sc = Math.max(.3, width);
      if (off.width !== fw * 2 || off.height !== fh * 2) { off.width = fw * 2; off.height = fh * 2; }
      og.setTransform(2, 0, 0, 2, 0, 0); og.clearRect(0, 0, fw, fh); og.translate(2, 0); G = og; paint();
      G = g; g.save(); g.translate(Math.round((ox + bw / 2) * 2) / 2, Math.round((oy - 6) * 2) / 2); g.scale(left ? -sc : sc, 1);
      g.drawImage(off, -fw / 2, 0, fw, fh); g.restore();
    } else {
      const k = CUSTOM[{ ask: 'ask', error: 'error', done: 'done', happy: 'done', sleep: 'sleep', nap: 'sleep' }[m] || (WORK.has(m) ? 'work' : 'idle')] || CUSTOM.idle;
      if (img.getAttribute('src') !== k) img.src = k;
      Object.assign(img.style, { left: ox * PX + 'px', top: (oy + bh) * PX - img.clientHeight + 'px', transform: left ? 'scaleX(-1)' : '' });
    }
    Object.assign(touch.style, { left: (ox - 3) * PX + 'px', top: (oy - 3) * PX + 'px', width: (bw + 6) * PX + 'px', height: (bh + 6) * PX + 'px' });
  }
  const lamp = (m, calm) => { px('#20303d', 0, 0, W, 3); px(WORK.has(m) ? (calm || t % 16 < 8 ? '#8fe3f5' : '#4fa9c4') : LAMP[m] || '#fff3c4', 3, 1, W - 6, 1); };
  const scenery = theme => theme && theme !== 'aquarium' ? LAND({ theme, px, draw, rnd, lim, sprite, WORK, JOY, TINT, PROPS, P, DT }) : null;
  let land = null, theme = 'aquarium';

  function decor(calm) {
    ['#2a7fa0', '#236f92', '#1d6083', '#185273', '#144563'].forEach((c, i, a) => px(c, 0, Math.floor(H * i / a.length), W, Math.ceil(H / a.length) + 1));
    if (!calm) for (let i = 0; i < 4; i++) { // rais de lumière
      const rx = (i + .5) * W / 4 + Math.sin(t * .012 + i * 2) * 6;
      for (let j = 3; j < H - SAND; j += 2) px('rgba(255,255,255,.045)', rx - j * .3, j, 4 + (i % 2) * 3, 2);
    }
    for (const q of far) for (const [a, b, l] of [[1, 0, 3], [0, 1, 5], [1, 2, 3], [q.v > 0 ? -2 : 6, 0, 1], [q.v > 0 ? -1 : 5, 1, 1], [q.v > 0 ? -2 : 6, 2, 1]]) px('#3a8fae', q.x + a, q.y + b + Math.sin(t * .1 + q.x * .1) * .7, l);
    px('#e3c78f', 0, H - SAND, W, SAND); px('#c9a869', 0, H - 2, W, 2);
    for (let i = 3; i < W; i += 7) px('#c9a869', i, H - SAND + 1 + i % 2);
    // Une plante de plus tous les 2 niveaux, un rocher au niveau 3, un coffre au niveau 6.
    if (s.level >= 3) draw(PROPS.rock, W * .76, H - SAND - 3);
    if (s.level >= 6) draw(PROPS.chest, W * .16, H - SAND - 6);
    const spots = [.06, .92, .14, .84, .7, .33, .97, .77];
    for (let n = 0; n < Math.min(spots.length, 2 + (s.level >> 1)); n++) {
      const h = 11 + (n * 5) % 9, bx = Math.round(W * spots[n]);
      for (let j = 0; j < h; j++) { const sw = calm ? 0 : Math.round(Math.sin(t * .06 + n + j * .3) * j / h * 1.6); px(n % 2 ? P.g : P.q, bx + sw, H - SAND - j, 2); if (j % 3 === 1) px(n % 2 ? P.g : P.q, bx + sw + (j % 2 ? 2 : -1), H - SAND - j); }
    }
  }

  function snail(calm) {
    const n = W + 24, p = (t * .05) % (2 * n), back = p > n, sx = calm ? W * .3 : (back ? 2 * n - p : p) - 12, k = a => sx + (back ? 7 - a : a), y0 = H - SAND + 1;
    for (let i = 0; i < 8; i++) px('#f3d9b8', k(i), y0);
    px('#f3d9b8', k(7), y0 - 1); px('#f3d9b8', k(7), y0 - 2);
    for (const [a, b, c] of [[2, 1, '#9c5a8a'], [3, 1, '#c98ab8'], [4, 1, '#9c5a8a'], [5, 1, '#9c5a8a'], [2, 2, '#9c5a8a'], [3, 2, '#9c5a8a'], [4, 2, '#c98ab8'], [5, 2, '#9c5a8a'], [3, 3, '#9c5a8a'], [4, 3, '#9c5a8a']]) px(c, k(a), y0 - b);
  }

  // Le petit labo : trois fioles qui bouillonnent pendant les tests, puis virent au vert ou au rouge.
  function lab(calm) {
    const x0 = Math.round(W * .68), y0 = H - SAND - 12, run = s.lab === 'run';
    px('#7a4a2b', x0, y0 + 5, 2, 8); px('#7a4a2b', x0 + 18, y0 + 5, 2, 8); px('#a56a3d', x0, y0 + 3, 20, 2); px('#a56a3d', x0, y0 + 11, 20, 1);
    for (let i = 0; i < 3; i++) {
      const a = x0 + 2 + i * 6, lvl = run && !calm ? 6.5 + Math.sin(t * .09 + i * 2) * 2 : 7, c = run ? ['#c77be0', '#ffd24d', '#5fe0d0'][i] : s.lab === 'ok' ? '#5fe39a' : i === 1 ? '#ff5468' : '#8a5a6a';
      px('#1b3f58', a, y0, 4, 11); px('#dff6ff', a, y0, 1, 10); px('#dff6ff', a + 3, y0, 1, 10); px('#dff6ff', a, y0 + 10, 4);
      px(c, a + 1, y0 + 10 - lvl, 2, lvl);
      if (run && !calm) { px('#ffffff', a + 1 + (t >> 2 & 1), y0 + 9 - (t * .5 + i * 3) % lvl); if (Math.random() < .035) bubbles.push({ x: a + 1, y: y0 - 2, r: 1 }); }
    }
  }

  // Son anémone : dessinée derrière lui, ou devant quand il s'y blottit pour dormir.
  function anemone(calm, front) {
    const c = Math.round(W * .5), n = front ? 5 : 8;
    for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) / 2) / n, h = (front ? 6 : 10) - Math.abs(u) * 5;
      for (let j = 0; j < h; j++) px(j > h - 2 ? '#ffd9f2' : front ? '#c77be0' : '#a35cc4', c + u * 17 + u * j * .7 + (calm ? 0 : Math.sin(t * .07 + i + j * .25) * j / h * 1.6), H - SAND - j, 2);
    }
    if (front) px('#7d4299', c - 6, H - SAND, 14, 2);
  }

  function face(b, ox, oy, m) {
    const at = (c, a, d, w = 1, h = 1) => px(c, ox + a, oy + d + Math.round((b.eye[0] - b.rows[0].length / 2) * tilt), w, h);
    const [ex, ey] = b.eye, [mx, my] = b.mouth, o = '#35142c';
    if (m === 'sleep' || m === 'nap' || t % 60 < 2) at(o, ex, ey + 1, 3);
    else if (JOY.has(m)) { at(o, ex, ey + 1); at(o, ex + 1, ey); at(o, ex + 2, ey + 1); }
    else if (m === 'error' || m === 'no') { at(o, ex, ey - 1); at(o, ex + 2, ey - 1); at(o, ex + 1, ey); at(o, ex, ey + 1); at(o, ex + 2, ey + 1); }
    else { const n = m === 'ask' ? 3 : 2, up = m === 'think' ? -1 : m === 'sad' ? 1 : 0; at(o, ex, ey - (n - 2) + up, n, n); at(P.h, ex + (m === 'think' ? 1 : 0), ey - (n - 2) + up); if (m === 'sad') at(P.t, ex - 1, ey, 4); }
    if (m === 'ask' || (m === 'eat' && t % 6 < 3)) at(o, mx, my + 1, 1, 2); else at(o, mx - 1, my + (JOY.has(m) ? 1 : 0), 2);
  }

  // Ce qu'il a envie de faire quand il est libre. calme : il se balade avec son outil à la main.
  function wander(minX, maxX, top, maxY, bw, quiet) {
    const d = Math.random();
    const far = () => (x > W / 2 - bw / 2 ? rnd(minX, minX + (maxX - minX) * .35) : rnd(maxX - (maxX - minX) * .35, maxX));
    if (s.mode === 'test') { // il surveille ses fioles, va et vient au-dessus
      const side = x + bw / 2 < W * .7 ? 1 : -1;
      plan = { x: W * .7 + 4 - bw / 2 + side * rnd(8, 14), y: rnd(maxY - 16, maxY - 9), v: .9, rest: rnd(8, 22), watch: true };
    }
    else if (quiet || d < .45) plan = { x: far(), y: rnd(top, maxY), v: quiet ? .75 : rnd(.8, 1.3), rest: rnd(0, quiet ? 20 : 12) };
    else if (d < .62) plan = { x: far(), y: rnd(top, maxY), v: 3, rest: 4 };
    else if (d < .74) plan = { x: rnd(minX, maxX), y: maxY, v: 1.2, rest: 26, dig: true };
    else if (d < .84) plan = { x: W * .5 - bw / 2, y: maxY - 5, v: 1.1, rest: 30 };
    else if (d < .91) plan = { x: rnd(minX, maxX), y: top, v: 1.4, rest: 14, puff: true };
    else plan = { loop: 2 * Math.PI, dir: x < W / 2 - bw / 2 ? 1 : -1 };
  }

  function frame() {
    t += DT;
    if (!s) return;
    const w = Math.max(50, Math.floor(scene.clientWidth / PX)), h = Math.max(40, Math.floor(scene.clientHeight / PX));
    if (W !== w || H !== h || cv.width !== w * 2) { cv.width = w * 2; cv.height = h * 2; W = w; H = h; g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false; }
    if (land) { land(s, t, W, H, still.matches, mouse); lamp(s.mode, still.matches); return; }
    const m = s.mode, b = BODIES[s.stage], bw = b.rows[0].length, bh = b.rows.length, calm = still.matches;
    const maxX = W - bw - 1, top = 12, maxY = H - SAND - bh, cx = (W - bw) / 2 - (WORK.has(m) ? 5 : 0), cy = (top + maxY) / 2 + 2;
    if (x === null) { x = tx = cx; y = ty = cy; }
    if (m !== was) { was = m; since = t; plan = null; flakes = []; ball = null;
      if (m === 'eat') flakes = Array.from({ length: 7 }, () => ({ x: rnd(W * .2, W * .8), y: rnd(-8, 3), c: [P.r, P.y, P.g][Math.floor(rnd(0, 3))] }));
      if (m === 'play') ball = { x: W * .7, y: top + 4, vx: -1.1, vy: .7 };
      tx = x; ty = y; }
    const age = t - since, work = WORK.has(m), mid0 = x + bw / 2;
    const party = (m === 'done' || m === 'happy') && age < 40;      // il fête ça, puis repart se balader
    const free = ['idle', 'hello', 'love', 'done', 'happy'].includes(m) && !party || m === 'eat' && !flakes.length || work;
    let v = 1.2, look = 0, spin = null;
    if (calm) { x = tx = cx; y = ty = cy; vx = vy = 0; }
    else if (free) {
      const a = work ? 12 : 1, z = maxX - a;
      if (mouse && !work) { look = mouse.x > mid0 ? 1 : -1; tx = mouse.x - (look > 0 ? bw + 1 : -1); ty = mouse.y - b.mouth[1]; v = 1.8; plan = null; }
      else {
        if (!plan) wander(a, z, top, maxY, bw, work);
        if (plan.loop) { spin = [Math.cos(plan.loop) * 1.9 * plan.dir, Math.sin(plan.loop) * 1.3]; plan.loop -= .13; if (plan.loop <= 0) plan = null; }
        else {
          tx = plan.x; ty = plan.y; v = plan.v * (m === 'hello' ? 1.6 : m === 'run' ? 1.5 : 1);
          if (Math.hypot(tx - x, ty - y) < 1.5) {
            if (plan.watch) look = W * .7 + 6 > mid0 ? 1 : -1;
            if (plan.dig && Math.random() < .35) dust.push({ x: x + (turn < 0 ? 1 : bw - 2), y: H - SAND, vx: rnd(-.5, .5), vy: rnd(-.9, -.3), n: 14 });
            if (plan.puff && Math.random() < .2) bubbles.push({ x: x + (turn < 0 ? 0 : bw), y: y + b.mouth[1], r: 1 });
            if ((plan.rest -= DT) <= 0) plan = null;
          }
        }
      }
    }
    else if (party) { spin = [Math.cos(age * .32) * 1.7, Math.sin(age * .32) * 1.2]; if (age < 3) { tx = cx; ty = cy; } }
    else if (m === 'sad') { v = .3; ty = maxY - 1; if (Math.abs(tx - x) < 1.5) tx = rnd(1, maxX); }
    else if (m === 'sleep' || m === 'nap') { ty = maxY - 1; tx = W * .5 + 1 - bw / 2; v = .8; }
    else if (m === 'train') { v = 3.2; ty = cy; if (tx !== 1 && tx !== maxX || Math.abs(tx - x) < 1.5) tx = x > W / 2 - bw / 2 ? 1 : maxX; }
    else if (m === 'eat') { const f = flakes[0]; v = 2.6; look = f.x > mid0 ? 1 : -1; tx = look > 0 ? f.x - bw + 2 : f.x - 1; ty = f.y - b.mouth[1]; }
    else if (m === 'play') { v = 2; look = ball.x + 3 > mid0 ? 1 : -1; tx = look > 0 ? ball.x - bw + 2 : ball.x + 4; ty = ball.y - bh / 2 + 3; }
    else if (m === 'ask') { // il fait les cent pas, puis vient toquer
      if (age % 80 < 42) { v = 2.6; ty = top + 5; if (!plan) plan = { side: 1 }; tx = plan.side > 0 ? maxX - 8 : 8; if (Math.abs(tx - x) < 2) plan.side *= -1; }
      else { v = 2.4; tx = cx; ty = top + 5; look = Math.abs(tx - x) < 2 ? 1 : 0; }
    }
    else { v = .6; ty = cy + 4; if (age > 24) { if (Math.abs(tx - x) < 1.5) tx = rnd(8, maxX - 8); } else tx = x; }
    tx = lim(tx, 1, maxX); ty = lim(ty, top, maxY);
    const dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy), go = !!spin || d > 1.2;
    if (!calm) {
      const k = Math.min(v, d * .22) / (d || 1), ease = spin ? .3 : v > 2 ? .22 : .12;
      vx += ((spin ? spin[0] : dx * k) - vx) * ease; vy += ((spin ? spin[1] : dy * k) - vy) * ease;
      x = lim(x + vx * DT, 1, maxX); y = lim(y + vy * DT, top, maxY);
      const want = look || (Math.abs(vx) > .18 ? Math.sign(vx) : Math.sign(turn) || 1);
      turn = lim(turn + want * .22, -1, 1);
      tilt += (lim(vy / (Math.abs(vx) + .8), -1, 1) * .28 - tilt) * .15;
      if (Math.random() < .004 && far.length < 3) { const q = Math.random() < .5 ? 1 : -1, fy = rnd(top, H * .6); for (let i = 0; i < 3; i++) far.push({ x: (q > 0 ? -8 : W + 8) - q * i * 9, y: fy + (i % 2) * 4, v: q * .35 }); }
      for (const q of far) q.x += q.v * DT;
      far = far.filter(q => q.x > -40 && q.x < W + 40);
      for (const q of dust) { q.x += q.vx * DT; q.y += q.vy * DT; q.vy += .06; q.n -= DT; }
      dust = dust.filter(q => q.n > 0);
    }
    left = turn < 0;

    const nap = m === 'sleep' || m === 'nap';
    decor(calm); snail(calm); if (s.lab) lab(calm); anemone(calm, false); if (!nap) anemone(calm, true);
    if (!calm && bubbles.length < 24) {
      if (Math.random() < .07) bubbles.push({ x: W * .93, y: H - SAND - 2, r: 1 });
      if (Math.random() < (m === 'ask' || m === 'error' ? .25 : m === 'sleep' ? .01 : .03)) bubbles.push({ x: x + (left ? 0 : bw), y: y + b.mouth[1], r: Math.random() < .3 ? 2 : 1 });
    }
    bubbles = bubbles.filter(q => (q.y -= .5 * DT * (q.r > 1 ? 1.3 : 1)) > 3);
    for (const q of bubbles) { const bx = q.x + Math.sin(q.y * .4) * .8; if (q.r > 1) { px('#a9dcec', bx, q.y - 1, 2); px('#a9dcec', bx, q.y + 2, 2); px('#a9dcec', bx - 1, q.y, 1, 2); px('#a9dcec', bx + 2, q.y, 1, 2); } else px('#a9dcec', bx, q.y); }
    for (const q of dust) px('#f0dcae', q.x, q.y);
    for (const f of flakes) { if (!calm) f.y = Math.min(H - SAND - 1, f.y + .25); px(f.c, f.x, f.y, 2, 1); }
    if (flakes.length && !calm && Math.abs(flakes[0].x - (left ? x + 1 : x + bw - 2)) < 3 && Math.abs(flakes[0].y - y - b.mouth[1]) < 3) flakes.shift();
    if (ball) { if (!calm) { ball.x += ball.vx * DT; ball.y += ball.vy * DT; if (ball.x < 1 || ball.x > W - 7) ball.vx *= -1; if (ball.y < top || ball.y > H - SAND - 6) ball.vy *= -1; ball.x = lim(ball.x, 1, W - 7); ball.y = lim(ball.y, top, H - SAND - 6);
      if (ball.x + 6 > x && ball.x < x + bw && ball.y + 6 > y && ball.y < y + bh) { ball.vx = (ball.x + 3 > x + bw / 2 ? 1 : -1) * 1.3; ball.vy = -Math.abs(ball.vy); } } draw(PROPS.ball, ball.x, ball.y); }
    if (m === 'train') draw(PROPS.ring, W / 2 - 2, cy + bh / 2 - 5);

    // À l'appel, il toque contre la vitre ; en erreur, il tremble.
    const knock = calm ? 0 : m === 'ask' && age % 80 >= 42 && d < 2 ? [0, 0, 1, 3, 3, 1][(age >> 1) % 6] : (m === 'error' || m === 'no') && age < 24 ? age % 4 < 2 ? 1 : -1 : 0;
    const bob = calm || go ? 0 : JOY.has(m) && !free ? Math.sin(t * .5) * 2 : m === 'sleep' || m === 'nap' ? 0 : Math.sin(t * .12);
    const ox = x + knock, oy = y + bob;
    phase += (m === 'sleep' || m === 'nap' ? .06 : .3 + Math.min(1, Math.hypot(vx, vy) * .35 + (m === 'ask' ? .4 : 0))) * DT;
    sprite(bw, bh, ox, oy, left, m, Math.abs(turn), () => {
      draw(b.rows, 0, 6, i => Math.round((i - bw / 2) * tilt) + (calm || i >= b.tail ? 0 : Math.round(Math.sin(phase - i * .35) * (b.tail - i) / b.tail * 1.7)));
      face(b, 0, 6, m === 'done' && !party ? 'idle' : m);
    });

    const side = left ? ox - 11 : ox + bw + 2, mid = oy + (bh >> 1);
    if (PROPS[m] && WORK.has(m)) draw(PROPS[m], side, mid - 4 + (m === 'write' && !calm ? t >> 1 & 1 : 0));
    if (m === 'think') for (let i = 0; i <= (calm ? 2 : (t >> 2) % 3); i++) px(P.h, side + i * 4, mid - 3 - i, 2, 2);
    if (m === 'ask') draw(PROPS.ask, lim(left ? ox - 7 : ox + bw + 4, 1, W - 4), mid - 4);
    if (m === 'done' && !s.lab) { draw(PROPS.shell, W / 2 + 10, H - SAND - 6); }
    if (m === 'love' || m === 'happy') draw(PROPS.heart, lim(side, 0, W - 7), oy - 2 - (calm ? 0 : (t >> 1) % 5));
    for (let i = 0; i < s.minis; i++) draw(PROPS.mini, lim(ox - 12 - (i >> 1) * 10 + (calm ? 0 : Math.sin(t * .1 + i * 2) * 2), 0, W), lim(oy + (i % 2 ? 9 : -4) + (calm ? 0 : Math.sin(t * .15 + i) * 1.5), top - 4, H - SAND - 5));

    if (nap) anemone(calm, true);
    if (TINT[m] && (m !== 'done' || party)) px(TINT[m], 0, 0, W, H);
    if (m === 'sleep' || m === 'nap') { const k = calm ? 0 : t >> 4 & 3; draw(PROPS.z, lim(ox + (left ? 0 : bw - 2) + k, 0, W - 4), oy - 6 - k); }
    lamp(m, calm);
  }

  function show(n) {
    s = n;
    if (s.theme && s.theme !== theme) { theme = s.theme; land = scenery(theme); x = null; was = ''; } // changement de décor en direct
    $('bubble').textContent = s.say || ''; $('bubble').className = s.mode === 'ask' ? 'ask' : '';
    $('name').textContent = s.name + (s.active > 1 ? ` (${s.active} sessions)` : '');
    $('lvl').textContent = `niv. ${s.level}`;
    $('xp').firstElementChild.style.width = s.progress * 100 + '%';
    $('snacks').textContent = `(${s.snacks})`;
    $('connect').hidden = s.connected;
  }
  img.hidden = !window.CUSTOM;
  addEventListener('message', e => { if (e.data.type === 'state') show(e.data.state); });
  document.querySelectorAll('[data-a]').forEach(b => b.onclick = () => api.postMessage({ type: 'act', action: b.dataset.a }));
  touch.onclick = () => api.postMessage({ type: 'act', action: 'pet' });
  $('theme').onclick = () => api.postMessage({ type: 'theme' });
  $('connect').onclick = () => api.postMessage({ type: 'connect' });
  // Il est curieux : quand il est libre, il suit la souris.
  scene.onpointermove = e => { const q = scene.getBoundingClientRect(); mouse = { x: (e.clientX - q.left) / PX, y: (e.clientY - q.top) / PX }; };
  scene.onpointerleave = () => { mouse = null; };
  setInterval(frame, 60);
  api.postMessage({ type: 'ready' });
})();
