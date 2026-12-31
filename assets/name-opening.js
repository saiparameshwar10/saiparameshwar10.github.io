/* The name's opening: the photo bubble shrinks and melts into the letters AI, then the S pulls out of the A.
   Used by the home page and the sAI page. Markup: .word > .s + .mid(.win + .a) + .i

   const op = nameOpening(word);   the bubble alone, centered on the screen; add it before the first paint
   await op.play(media);           bubble to AI, then S; media is the video or picture showing in the bubble
   op.clear();                     back to the page's own word; also how a tap skips ahead */
const PHOTOS = 1600;   /* how long the photos flash: the first eight, a fifth of a second each. Don't speed the cuts up, faster flashing can trigger seizures */
const photosDone = vid => new Promise(done => { const look = () => vid.ended || vid.currentTime * 1000 >= PHOTOS - 20 ? done() : requestAnimationFrame(look); look(); });

function nameOpening(word) {
  const S = word.querySelector('.s'), A = word.querySelector('.a'), I = word.querySelector('.i');
  const mid = word.querySelector('.mid'), win = word.querySelector('.win');
  const root = document.documentElement, extra = [], moves = [];
  const clamp = x => Math.min(1, Math.max(0, x)), smooth = x => (x = clamp(x)) * x * (3 - 2 * x), lerp = (a, b, t) => a + (b - a) * t;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let W, H, cx, over = false;

  /* center the word on the screen, and the bubble on the word */
  function place() {
    if (over) return;
    word.style.transform = 'none';
    const w = word.getBoundingClientRect(), m = mid.getBoundingClientRect();
    const vw = root.clientWidth, vh = innerHeight, phone = vw <= 620;
    const em = phone ? Math.min(vw * .34, vh * .19) : Math.min(vh * .28, vw * .15);   /* the name's size on the home page: the bubble is the size its window opens to */
    const home = word.closest('[data-stay]');             /* the home page's word is already in the middle of its stage */
    W = em * (phone ? 1.65 : 3.3); H = em * 1.35;
    if (word.closest('[data-small]')) { H = parseFloat(getComputedStyle(word).fontSize) * 1.25; W = H * 1.3; }   /* a small name at the top of a page: the bubble is about its size */
    const dx = home ? 0 : vw / 2 - (w.left + w.width / 2), dy = home ? 0 : vh / 2 - (w.top + w.height / 2);
    word.style.transform = `translate(${dx}px,${dy}px)`;
    cx = w.left + w.width / 2 + dx;
    word.style.setProperty('--W', `${W}px`); word.style.setProperty('--H', `${H}px`);
    word.style.setProperty('--ox', `${w.left + w.width / 2 - (m.left + m.width / 2)}px`);
  }
  word.classList.add('op');
  place();
  document.fonts.load(getComputedStyle(A).font, 'AI').then(place, () => {}).then(() => setTimeout(prepare, 500));

  const run = (el, frames, opts) => { const a = el.animate(frames, { fill: 'both', ...opts }); moves.push(a); return a; };

  /* distance to the nearest edge of the letters, negative inside: what lets one shape melt into another */
  function distances(alpha, w, h) {
    const far = 1e9, n = Math.max(w, h), f = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1);
    const line = (g, at, step, len) => {
      for (let q = 0; q < len; q++) f[q] = g[at + q * step];
      let k = 0; v[0] = 0; z[0] = -far; z[1] = far;
      for (let q = 1; q < len; q++) {
        let s;
        do { const p = v[k]; s = (f[q] + q * q - f[p] - p * p) / (2 * q - 2 * p); } while (s <= z[k] && --k > -1);
        k++; v[k] = q; z[k] = s; z[k + 1] = far;
      }
      k = 0;
      for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; g[at + q * step] = (q - v[k]) ** 2 + f[v[k]]; }
    };
    const grid = inside => {
      const g = new Float32Array(w * h);
      for (let i = 0; i < g.length; i++) g[i] = (alpha[i * 4 + 3] > 127) === inside ? 0 : far;
      for (let x = 0; x < w; x++) line(g, x, w, h);
      for (let y = 0; y < h; y++) line(g, y * w, 1, w);
      return g;
    };
    const out = grid(true), into = grid(false);
    for (let i = 0; i < out.length; i++) out[i] = Math.sqrt(out[i]) - Math.sqrt(into[i]);
    return out;
  }

  /* measure the page and work out the letter shapes; done early, while the photos play, so the change itself starts without a hitch */
  let ready = null;
  function prepare() {
    if (over) return;
    const m = mid.getBoundingClientRect(), a = A.getBoundingClientRect(), i = I.getBoundingClientRect(), w = word.getBoundingClientRect();
    const fs = parseFloat(getComputedStyle(A).fontSize), cw = Math.ceil(Math.max(W + 8, w.width + fs * .7)), ch = Math.ceil(Math.max(H + 8, fs * 1.3)), left = cx - cw / 2, top = m.top + m.height / 2 - ch / 2;
    const key = [W, H, cw, ch, left, top].map(Math.round).join();
    if (ready?.key === key) return ready;
    const k = Math.min(2, Math.sqrt(420000 / (cw * ch)));      /* few enough pixels to redraw on every frame */
    const pw = Math.round(cw * k), ph = Math.round(ch * k);
    const make = () => Object.assign(document.createElement('canvas'), { width: pw, height: ph });
    const show = make(), mask = make(), c = show.getContext('2d'), mc = mask.getContext('2d', { willReadFrequently: true });

    /* the letters, drawn exactly where the page draws them */
    const both = [[A, a], [I, i]], glyph = (el, r, dx) => {
      const st = getComputedStyle(el); mc.setTransform(k, 0, 0, k, 0, 0); mc.font = `${st.fontWeight} ${fs}px ${st.fontFamily}`; mc.fillStyle = '#fff';
      const t = mc.measureText('A'), up = t.fontBoundingBoxAscent, down = t.fontBoundingBoxDescent;
      mc.fillText(el.textContent, r.left - dx - left, r.top - top + (r.height - up - down) / 2 + up);
    };
    both.forEach(([el, r]) => glyph(el, r, (a.left + i.right) / 2 - cx));
    const letters = distances(mc.getImageData(0, 0, pw, ph).data, pw, ph);
    mc.setTransform(1, 0, 0, 1, 0, 0); mc.clearRect(0, 0, pw, ph);
    const sr = S.getBoundingClientRect(); glyph(S, sr, 0);
    const letterS = distances(mc.getImageData(0, 0, pw, ph).data, pw, ph);
    mc.setTransform(1, 0, 0, 1, 0, 0);
    const img = mc.createImageData(pw, ph), px = new Uint32Array(img.data.buffer);
    return ready = { key, w, a, i, fs, cw, ch, left, top, k, pw, ph, show, mask, c, mc, letters, letterS, sx: (sr.left + sr.right) / 2 - left, ax: (a.left + a.right) / 2 - (a.left + i.right) / 2 + cw / 2, img, px };
  }

  async function melt(media, shift) {
    const { w, a, i, fs, cw, ch, left, top, k, pw, ph, show, mask, c, mc, letters, img, px } = prepare();

    const sw = media?.videoWidth || media?.naturalWidth || 0, sh = media?.videoHeight || media?.naturalHeight || 0;
    const [, fy] = getComputedStyle(win.querySelector('img,video')).objectPosition.split(' ').map(v => parseFloat(v) / 100);
    const aiW = (i.right - a.left) * 1.02, aiH = fs * .78;
    Object.assign(show.style, { position: 'absolute', left: `${left - w.left}px`, top: `${top - w.top}px`, width: `${cw}px`, height: `${ch}px`, pointerEvents: 'none', filter: 'drop-shadow(0 2px 20px rgba(8,30,22,.3))' });

    if (sw) { const one = Object.assign(document.createElement('canvas'), { width: sw, height: sh }); one.getContext('2d').drawImage(media, 0, 0); media = one; }   /* hold one photo while it shrinks */
    const draw = p => {
      const s = smooth(p / .72), m = smooth((p - .34) / .66), bw = lerp(W, aiW, s) * k, bh = lerp(H, aiH, s) * k;
      const r = bh / 2, half = Math.max(0, bw / 2 - r), ox = pw / 2, oy = ph / 2;
      for (let y = 0, n = 0; y < ph; y++) {
        const dy = y + .5 - oy, dy2 = dy * dy;
        for (let x = 0; x < pw; x++, n++) {
          const dx = Math.max(0, Math.abs(x + .5 - ox) - half), d = (1 - m) * (Math.sqrt(dx * dx + dy2) - r) + m * letters[n];
          px[n] = d <= -.5 ? 0xffffffff : d >= .5 ? 0 : ((.5 - d) * 255 << 24 | 0xffffff) >>> 0;
        }
      }
      mc.putImageData(img, 0, 0);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, pw, ph);
      if (sw) { const z = Math.max(bw / sw, bh / sh) * 1.02; c.drawImage(media, ox - sw * z / 2, oy - bh / 2 - (sh * z - bh) * fy, sw * z, sh * z); }
      c.globalAlpha = sw ? smooth((p - .32) / .34) : 1; c.fillStyle = '#fff'; c.fillRect(0, 0, pw, ph);
      c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; c.drawImage(mask, 0, 0);
      const rim = 1 - p / .3;                              /* the bubble's bright edge fades as it starts to shrink */
      if (rim > 0) { c.globalCompositeOperation = 'source-over'; c.globalAlpha = rim * .5; c.strokeStyle = '#fff'; c.lineWidth = 1.5 * k; c.beginPath(); c.roundRect(ox - bw / 2 + k, oy - bh / 2 + k, bw - 2 * k, bh - 2 * k, r); c.stroke(); }
    };
    draw(0); word.append(show); extra.push(show);
    win.style.visibility = 'hidden';
    const LONG = 750, t0 = performance.now();
    for (let p = 0; p < 1 && !over;) { const now = await new Promise(requestAnimationFrame); p = clamp((now - t0) / LONG); draw(p); }
    if (over) return;
  }

  /* the S buds out of the A like a drop, pulls free to the left, and snaps into place while AI rocks back to make room */
  async function split(shift) {
    const { fs, k, pw, ph, show, mask, c, mc, letters, letterS, sx, ax, img, px } = prepare();
    const T = 640, trail = Object.assign(document.createElement('canvas'), { width: pw, height: ph }), tc = trail.getContext('2d');
    const back = (t, o) => (t = clamp(t) - 1) * t * ((o + 1) * t + o) + 1, far = 1e4, u = fs * k;
    const oy = ph / 2 + u * .02;
    const draw = t => {
      const go = back((t - .14) / .72, 1.5), move = Math.round((ax - sx) * k * (1 - go));      /* how far the S still is from its place */
      const ai = Math.round(shift * k * back((t - .2) / .7, 1.9));                             /* AI starts centered and moves over */
      const m = smooth((t - .2) / .34), r = u * lerp(.02, .2, smooth(t / .26)), melt = Math.max(.01, u * .2 * smooth(t / .15) * (1 - smooth((t - .42) / .26)));
      const bx = sx * k + move, wide = 1 + .5 * Math.sin(Math.PI * clamp((t - .14) / .4));      /* the drop stretches as it flies */
      for (let y = 0, n = 0; y < ph; y++) for (let x = 0; x < pw; x++, n++) {
        const xa = x - ai, xs = x - move;
        const da = xa < 0 || xa >= pw ? far : letters[n - ai];
        const dx = (x + .5 - bx) / wide, drop = m < 1 ? Math.sqrt(dx * dx + (y + .5 - oy) ** 2) - r : 0;
        const ds = m > 0 ? (1 - m) * drop + m * (xs < 0 || xs >= pw ? far : letterS[n - move]) : drop;
        const h = Math.max(0, melt - Math.abs(da - ds)) / melt, d = Math.min(da, ds) - h * h * melt / 4;
        px[n] = d <= -.5 ? 0xffffffff : d >= .5 ? 0 : ((.5 - d) * 255 << 24 | 0xffffff) >>> 0;
      }
      mc.putImageData(img, 0, 0);
      /* the swoosh: a soft trail behind whatever is moving */
      tc.globalCompositeOperation = 'destination-out'; tc.globalAlpha = .22; tc.fillRect(0, 0, pw, ph);
      tc.globalCompositeOperation = 'source-over'; tc.globalAlpha = .3; tc.drawImage(mask, 0, 0);
      c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, pw, ph);
      c.globalAlpha = .55 * (1 - smooth((t - .6) / .4)); c.drawImage(trail, 0, 0);
      c.globalAlpha = 1; c.drawImage(mask, 0, 0);
    };
    const t0 = performance.now();
    for (let t = 0; t < 1 && !over;) { const now = await new Promise(requestAnimationFrame); t = clamp((now - t0) / T); draw(t); }
    if (over) return;
    /* hand over to the real letters */
    for (const el of [S, A, I]) run(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 80 });
    run(show, [{ opacity: 1 }, { opacity: 0 }], { duration: 110, delay: 50 });
    await wait(170);
  }

  return {
    place,
    async play(media) {
      place();
      const a = A.getBoundingClientRect(), i = I.getBoundingClientRect(), shift = (a.left + i.right) / 2 - cx;
      await melt(media, shift); if (over) return;
      await wait(200); if (over) return;
      await split(shift);
    },
    clear() {
      if (over) return;
      over = true;
      moves.forEach(a => a.cancel()); extra.forEach(e => e.remove());
      word.classList.remove('op'); win.style.visibility = '';
      ['transform', '--W', '--H', '--ox'].forEach(p => word.style.removeProperty(p));
    }
  };
}
