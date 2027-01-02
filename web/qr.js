// Sátni FST: QR-koodin kooderi (ISO/IEC 18004), oma toteutus ilman riippuvuuksia.
// satniQr(text, ecl) -> { size, version, ecl, get(x, y) } tai null (ei mahdu versioon 40).
// Vain tavutila (UTF-8), versiot 1–40, tasot L/M/Q/H, kaikki 8 maskia sakkopisteytyksellä.
(function () {
  "use strict";
  const LEVELS = ["L", "M", "Q", "H"];
  const FORMAT_ECL = [1, 0, 3, 2]; // L, M, Q, H formaattibiteissä

  // Virheenkorjaustavut lohkoa kohden ja lohkojen määrä, [taso][versio] (indeksi 0 ei käytössä)
  const ECC_PER_BLOCK = [
    [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
    [0, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    [0, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  ];
  const NUM_BLOCKS = [
    [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
    [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
    [0, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
    [0, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
  ];

  // GF(256), primitiivipolynomi x^8 + x^4 + x^3 + x^2 + 1 (0x11D)
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  for (let i = 0, x = 1; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);

  // Generaattori (x - a^0)(x - a^1)...(x - a^(n-1)), kertoimet korkeimmasta asteesta alkaen
  const genCache = [];
  function rsGenerator(n) {
    if (genCache[n]) return genCache[n];
    let g = [1];
    for (let i = 0; i < n; i++) {
      const next = new Array(g.length + 1).fill(0);
      for (let j = 0; j < g.length; j++) {
        next[j] ^= g[j];
        next[j + 1] ^= mul(g[j], EXP[i]);
      }
      g = next;
    }
    return (genCache[n] = g);
  }

  // Jakojäännös data(x) * x^n mod g(x) = virheenkorjaustavut
  function rsRemainder(data, n) {
    const g = rsGenerator(n);
    const r = new Array(n).fill(0);
    for (const b of data) {
      const f = b ^ r.shift();
      r.push(0);
      for (let j = 0; j < n; j++) r[j] ^= mul(g[j + 1], f);
    }
    return r;
  }

  // BCH-koodit: formaatti (15,5) poly 0x537 + XOR 0x5412, versio (18,6) poly 0x1F25
  function formatBits(li, mask) {
    const d = (FORMAT_ECL[li] << 3) | mask;
    let r = d << 10;
    for (let i = 14; i >= 10; i--) if ((r >>> i) & 1) r ^= 0x537 << (i - 10);
    return ((d << 10) | r) ^ 0x5412;
  }
  function versionBits(ver) {
    let r = ver << 12;
    for (let i = 17; i >= 12; i--) if ((r >>> i) & 1) r ^= 0x1f25 << (i - 12);
    return (ver << 12) | r;
  }

  // Kohdistuskuvioiden keskipisteet: 6, ..., size - 7 tasavälein (parillinen väli)
  function alignPos(ver) {
    if (ver === 1) return [];
    const n = Math.floor(ver / 7) + 2;
    const size = ver * 4 + 17;
    const step = ver === 32 ? 26 : Math.ceil((size - 13) / (n - 1) / 2) * 2;
    const res = [6];
    for (let p = size - 7; res.length < n; p -= step) res.splice(1, 0, p);
    return res;
  }

  // Formaattitieto: kopio vasempaan yläkulmaan ja jaettuna oikea ylä / vasen ala + tumma moduuli
  function drawFormat(set, size, bits) {
    const bit = (i) => (bits >>> i) & 1;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i));
    set(8, 7, bit(6));
    set(8, 8, bit(7));
    set(7, 8, bit(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
    set(8, size - 8, 1);
  }

  // Versiokohtainen pohja: toimintokuviot (mod) ja niiden sijainnit (fn), vapaat datamoduulit
  const templates = [];
  function template(ver) {
    if (templates[ver]) return templates[ver];
    const size = ver * 4 + 17;
    const mod = new Uint8Array(size * size);
    const fn = new Uint8Array(size * size);
    const set = (x, y, dark) => {
      mod[y * size + x] = dark ? 1 : 0;
      fn[y * size + x] = 1;
    };
    for (let i = 0; i < size; i++) {
      set(6, i, i % 2 === 0);
      set(i, 6, i % 2 === 0);
    }
    for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy));
          if (x >= 0 && y >= 0 && x < size && y < size) set(x, y, d !== 2 && d !== 4);
        }
      }
    }
    const al = alignPos(ver), n = al.length;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if ((i === 0 && j === 0) || (i === 0 && j === n - 1) || (i === n - 1 && j === 0)) continue;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) set(al[i] + dx, al[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
      }
    }
    drawFormat(set, size, 0); // varaa alueen; oikeat bitit maskin valinnan jälkeen
    if (ver >= 7) {
      const bits = versionBits(ver);
      for (let i = 0; i < 18; i++) {
        const a = size - 11 + (i % 3), b = Math.floor(i / 3), dark = (bits >>> i) & 1;
        set(a, b, dark);
        set(b, a, dark);
      }
    }
    let free = 0;
    for (const f of fn) if (!f) free++;
    return (templates[ver] = { size, mod, fn, free });
  }

  const dataCodewords = (ver, li) => (template(ver).free >>> 3) - ECC_PER_BLOCK[li][ver] * NUM_BLOCKS[li][ver];
  const capacity = (ver, li) => Math.floor((dataCodewords(ver, li) * 8 - 4 - (ver < 10 ? 8 : 16)) / 8);

  // Bittivirta (tavutila) -> datatavut + täytteet -> lohkot + RS -> lomitus
  function encodeData(bytes, ver, li) {
    const total = template(ver).free >>> 3;
    const eccLen = ECC_PER_BLOCK[li][ver], nb = NUM_BLOCKS[li][ver];
    const dataLen = total - eccLen * nb;
    const bits = [];
    const put = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    put(4, 4);
    put(bytes.length, ver < 10 ? 8 : 16);
    for (const b of bytes) put(b, 8);
    put(0, Math.min(4, dataLen * 8 - bits.length));
    put(0, (8 - (bits.length % 8)) % 8);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let v = 0;
      for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
      data.push(v);
    }
    for (let pad = 0xec; data.length < dataLen; pad ^= 0xec ^ 0x11) data.push(pad);
    const shortLen = Math.floor(total / nb), numShort = nb - (total % nb);
    const blocks = [], eccs = [];
    for (let i = 0, k = 0; i < nb; i++) {
      const len = shortLen - eccLen + (i < numShort ? 0 : 1);
      const d = data.slice(k, k + len);
      k += len;
      blocks.push(d);
      eccs.push(rsRemainder(d, eccLen));
    }
    const out = [];
    for (let i = 0; i <= shortLen - eccLen; i++) for (const d of blocks) if (i < d.length) out.push(d[i]);
    for (let i = 0; i < eccLen; i++) for (const c of eccs) out.push(c[i]);
    return out;
  }

  // Maskiehdot (x = sarake, y = rivi)
  const MASKS = [
    (x, y) => (x + y) % 2 === 0,
    (x, y) => y % 2 === 0,
    (x) => x % 3 === 0,
    (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0,
    (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
    (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
    (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
  ];

  // Sakkopisteet N1 (jonot), N2 (2x2), N3 (1:1:3:1:1 + 4 vaaleaa), N4 (tummien osuus)
  const P3A = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
  const P3B = P3A.slice().reverse();
  function penalty(m, size) {
    let p = 0, dark = 0;
    const line = new Uint8Array(size);
    const at = (k) => (k < 0 || k >= size ? 0 : line[k]);
    for (let pass = 0; pass < 2; pass++) {
      for (let a = 0; a < size; a++) {
        for (let b = 0; b < size; b++) line[b] = pass ? m[b * size + a] : m[a * size + b];
        let run = 1;
        for (let b = 1; b <= size; b++) {
          if (b < size && line[b] === line[b - 1]) run++;
          else {
            if (run >= 5) p += run - 2;
            run = 1;
          }
        }
        for (let s = -10; s < size; s++) {
          let okA = true, okB = true;
          for (let k = 0; k < 11 && (okA || okB); k++) {
            const v = at(s + k);
            if (v !== P3A[k]) okA = false;
            if (v !== P3B[k]) okB = false;
          }
          if (okA) p += 40;
          if (okB) p += 40;
        }
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const c = m[y * size + x];
        dark += c;
        if (x < size - 1 && y < size - 1 && c === m[y * size + x + 1] && c === m[(y + 1) * size + x] && c === m[(y + 1) * size + x + 1]) p += 3;
      }
    }
    const total = size * size;
    return p + 10 * Math.floor(Math.abs(dark * 20 - total * 10) / total);
  }

  function satniQr(text, ecl = "M") {
    const bytes = new TextEncoder().encode(String(text));
    let li = LEVELS.indexOf(String(ecl).toUpperCase());
    if (li < 0) li = 1;
    let ver = 1;
    while (ver <= 40 && capacity(ver, li) < bytes.length) ver++;
    if (ver > 40) return null;
    while (li < 3 && capacity(ver, li + 1) >= bytes.length) li++; // sama koko, parempi korjaus
    const t = template(ver), size = t.size;
    const cw = encodeData(bytes, ver, li);
    const base = t.mod.slice();
    let i = 0, up = true;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5; // ajoitussarake ohitetaan
      for (let k = 0; k < size; k++) {
        const y = up ? size - 1 - k : k;
        for (let x = right; x >= right - 1; x--) {
          const p = y * size + x;
          if (t.fn[p]) continue;
          base[p] = i < cw.length * 8 ? (cw[i >>> 3] >>> (7 - (i & 7))) & 1 : 0; // jäännösbitit 0
          i++;
        }
      }
      up = !up;
    }
    let best = null, bestScore = Infinity, bestMask = 0;
    for (let mk = 0; mk < 8; mk++) {
      const g = base.slice();
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) if (!t.fn[y * size + x] && MASKS[mk](x, y)) g[y * size + x] ^= 1;
      }
      drawFormat((x, y, d) => { g[y * size + x] = d ? 1 : 0; }, size, formatBits(li, mk));
      const s = penalty(g, size);
      if (s < bestScore) {
        bestScore = s;
        best = g;
        bestMask = mk;
      }
    }
    return {
      size, version: ver, ecl: LEVELS[li], mask: bestMask,
      get: (x, y) => x >= 0 && y >= 0 && x < size && y < size && best[y * size + x] === 1,
    };
  }

  // QR-kortti (käyttäjä 1.1.2027: "B, landscape"): etusivun maisema, ylhäällä sydän, listan nimi ja "Sátni FST · 40 sanaa",
  // keskellä koodi valkoisella pohjalla. Koodin päällä ei ole mitään, ja sen ympärillä on aina vähintään 4 moduulia valkoista.
  // Sama piirros ikkunassa, isossa näkymässä ja tallennetussa kuvassa; värit samat kaikissa teemoissa.
  const HEART = "M.5 .92C.2 .72 0 .52 0 .3 0 .13 .13 0 .28 0 .38 0 .46 .06 .5 .16 .54 .06 .62 0 .72 0 .87 0 1 .13 1 .3 1 .52 .8 .72 .5 .92Z";
  const HEART_STRIPES = [["#d52b1e", 0, 0.42], ["#00843d", 0.42, 0.5], ["#ffcd00", 0.5, 0.58], ["#0033a0", 0.58, 1]];
  const FELLS = [["#9db8dc", "M0 190C50 150 90 142 140 170S230 130 290 150 360 180 390 165V300H0Z"], ["#6f93c4", "M0 220C70 178 130 196 190 212S310 170 390 206V300H0Z"],
    ["#47709f", "M0 250C90 214 170 238 240 240S340 220 390 236V300H0Z"], ["#2c4f78", "M0 274C100 254 210 270 390 258V300H0Z"]];
  const CARD_W = 400, CARD_H = 520, PANEL = [36, 84, 328], CODE = [41, 89, 318]; // koodi valkoisine reunoineen; pohjan pyöristys jää reunan ulkopuolelle
  const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Ubuntu, "Noto Sans", "DejaVu Sans", sans-serif';

  // Nimi sydämen ja auringon väliin: yksi rivi, pienempi yksi rivi, kaksi riviä, lopuksi "…"
  function fitTitle(ctx, title, max) {
    const t = String(title || "").replace(/\s+/g, " ").trim(), font = (sz) => { ctx.font = `700 ${sz}px ${FONT}`; }, w = (x) => ctx.measureText(x).width;
    for (const sz of [23, 21, 19]) { font(sz); if (w(t) <= max) return { size: sz, lines: [t] }; }
    font(17);
    const ch = [...t], cut = (from) => { let k = from; while (k < ch.length && w(ch.slice(from, k + 1).join("")) <= max) k++; return k; };
    if (w(t) <= max) return { size: 17, lines: [t] };
    let k = cut(0);
    const sp = ch.slice(0, k + 1).lastIndexOf(" ");
    const halki = !(sp > k * 0.4);
    if (!halki) k = sp; else k--;
    const a = ch.slice(0, k).join("").trim() + (halki && !/[-–]$/.test(ch[k - 1]) ? "-" : "");
    let rest = ch.slice(k).join("").trim();
    if (w(rest) > max) { const r = [...rest]; while (r.length && w(r.join("").trimEnd() + "…") > max) r.pop(); rest = r.join("").trimEnd() + "…"; }
    return { size: 17, lines: [a, rest] };
  }

  // -> canvas (data-q = koodin moduulit verrattuna entiseen sydämelliseen koodiin, jottei moduuli pienene ruudulla) tai null
  // pic = ladattu kuva (listan tai aiheen) oikeaan yläkulmaan auringon paikalle
  function satniQrCard(text, title = "", sub = "Sátni FST", pic = null) {
    const q = satniQr(text, "L");
    if (!q) return null;
    const n = q.size + 8, s = Math.max(8, Math.ceil(954 / n)), u = (s * n) / CODE[2];
    const c = document.createElement("canvas");
    c.width = Math.round(CARD_W * u); c.height = Math.round(CARD_H * u);
    const ctx = c.getContext("2d"), rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
    ctx.scale(u, u);
    ctx.save();
    rr(0, 0, CARD_W, CARD_H, 34); ctx.clip();
    const sky = ctx.createLinearGradient(0, 0, 0, CARD_H);
    sky.addColorStop(0, "#2f6fd0"); sky.addColorStop(0.55, "#7fb2ec"); sky.addColorStop(1, "#ffe0b0");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, CARD_W, CARD_H);
    if (!pic) { ctx.fillStyle = "#fff6d8"; ctx.beginPath(); ctx.arc(334, 44, 22, 0, 7); ctx.fill(); }
    ctx.translate(0, 255); ctx.scale(1.026, 0.9);
    for (const [col, d] of FELLS) { ctx.fillStyle = col; ctx.fill(new Path2D(d)); }
    ctx.restore();
    // Kota (sama muoto kuin sapmiLavvu kartta.js:ssä)
    { ctx.save(); ctx.translate(336, 490); ctx.scale(60.5 / 62, 60.5 / 62);
      ctx.strokeStyle = "#5b3a22"; ctx.lineWidth = 1.9; ctx.lineCap = "round"; ctx.stroke(new Path2D("M-4.3 -72.5L6.2 -49.6M4.3 -72.5L-6.2 -49.6M0 -74.4V-49.6"));
      ctx.fillStyle = "#fff7e6"; ctx.fill(new Path2D("M0 -62L34.1 0Q0 5.6 -34.1 0Z"));
      ctx.fillStyle = "#f59e0b"; ctx.fill(new Path2D("M0 -38.4L8.1 1.9L-8.1 1.9Z")); ctx.restore(); }
    // Sydän valkoisella reunalla
    { const sz = 42, p = new Path2D(HEART); ctx.save(); ctx.translate(30, 24); ctx.scale(sz, sz);
      ctx.fillStyle = ctx.strokeStyle = "#fff"; ctx.lineJoin = "round"; ctx.lineWidth = 7 / sz; ctx.stroke(p); ctx.fill(p); ctx.clip(p);
      for (const [col, a, b] of HEART_STRIPES) { ctx.fillStyle = col; ctx.fillRect(a, 0, b - a + 0.01, 1); }
      ctx.restore(); }
    ctx.fillStyle = "#fff";
    if (pic) { rr(316, 16, 58, 58, 15); ctx.fill(); ctx.save(); rr(320, 20, 50, 50, 11); ctx.clip(); ctx.imageSmoothingQuality = "high"; ctx.drawImage(pic, 320, 20, 50, 50); ctx.restore(); }
    // Nimi keskellä: kumpaankin kuvakkeeseen jää vähintään 10 yksikköä
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    const max = pic ? 212 : 204, f = fitTitle(ctx, title, max), two = f.lines.length > 1;
    ctx.font = `700 ${f.size}px ${FONT}`;
    f.lines.forEach((l, i) => ctx.fillText(l, 200, two ? 35 + i * 20 : 45));
    ctx.font = `600 ${two ? 13 : 14}px ${FONT}`;
    ctx.fillText(sub, 200, two ? 73 : 66, max);
    rr(PANEL[0], PANEL[1], PANEL[2], PANEL[2], 16); ctx.fill();
    // Moduulit kokonaisina kuvapisteinä
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const ox = Math.round(CODE[0] * u) + 4 * s, oy = Math.round(CODE[1] * u) + 4 * s;
    ctx.fillStyle = "#000";
    for (let y = 0; y < q.size; y++) for (let x = 0; x < q.size; x++) if (q.get(x, y)) ctx.fillRect(ox + x * s, oy + y * s, s, s);
    const len = new TextEncoder().encode(String(text)).length, ver = (li) => { let v = 1; while (v <= 40 && capacity(v, li) < len) v++; return v; };
    const old = [3, 2].map(ver).find((v) => v <= 20) || ver(0);
    c.dataset.q = Math.min(1, n / (old * 4 + 25)).toFixed(3);
    return c;
  }

  // Testejä varten
  satniQr._internal = { rsGenerator, rsRemainder, formatBits, versionBits, alignPos, template, capacity, dataCodewords, encodeData, penalty, ECC_PER_BLOCK, NUM_BLOCKS, EXP, LOG };
  globalThis.satniQr = satniQr;
  globalThis.satniQrCard = satniQrCard;
})();
