/**
 * Bộ vẽ sơ đồ lớp UML dùng chung: khai báo lớp + quan hệ → SVG (đọc được khi in) và draw.io (chỉnh được).
 * Mỗi sơ đồ là một module trong thư mục này (cls*.js) trả về { name, title, classes, columns, edges, frames }.
 */
const fs = require('fs');
const path = require('path');

let LHc = 16;
const FONT = 12.5, LH = 16, CW = 6.3;               // cỡ chữ, cao dòng, rộng ký tự ước lượng
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const f1 = (n) => Math.round(n * 10) / 10;

const PALETTE = {
  core: ['#dbeafe', '#1e3a8a'], embedded: ['#f1f5f9', '#475569'], support: ['#dcfce7', '#166534'],
  module: ['#e0f2fe', '#075985'], controller: ['#dcfce7', '#166534'], service: ['#fef3c7', '#92400e'],
  algo: ['#fce7f3', '#9d174d'], model: ['#ede9fe', '#5b21b6'], ui: ['#e0f2fe', '#075985'], ctx: ['#fef3c7', '#92400e'],
  api: ['#dcfce7', '#166534'], page: ['#dbeafe', '#1e3a8a'], ref: ['#ffffff', '#64748b'],
};

function build(spec) {
  const C = {};
  const K = spec.compact ? { lh: 15, pad: 16, sp: 6, head: 22, headS: 34 } : { lh: LH, pad: 20, sp: 8, head: 24, headS: 36 };
  LHc = K.lh;
  const norm = spec.erd ? (l) => String(l) : (l) => { l = String(l).replace(/ : /g, ': '); return /^[+\-#~]/.test(l) ? l : '+ ' + l; };
  for (const c of spec.classes) {
    c.attrs = (c.attrs || []).map(norm); c.ops = (c.ops || []).map(norm);
    const lines = [c.name, c.stereo ? `«${c.stereo}»` : '', ...(c.attrs || []).map((l) => (spec.mdb ? (spec.noicons ? '' : '    ') + String(l).slice(2) : l)), ...(c.ops || [])].map((l) => String(l).replace('\t', '   '));
    const w = Math.max(c.minW || 120, Math.ceil(Math.max(...lines.map((l) => l.length)) * CW) + K.pad);
    const head = c.stereo ? K.headS : K.head;
    const aH = Math.max(1, c.attrs.length) * K.lh + K.sp;
    const oH = spec.erd ? 0 : Math.max(1, c.ops.length) * K.lh + K.sp;
    if (spec.erd) c.ops = null;
    C[c.id] = { ...c, w, h: head + aH + oH, head, aH, oH };
  }
  // xếp cột: mỗi cột liệt kê id từ trên xuống
  let maxX = 0, maxY = 0;
  for (const col of spec.columns) {
    let y = col.y ?? spec.y0 ?? 60;
    const w = Math.max(...col.ids.map((id) => C[id].w));
    col.ids.forEach((id) => {
      if (typeof id === 'object') return;
      const c = C[id]; c.x = col.x + (col.center ? (w - c.w) / 2 : 0); c.y = y; y += c.h + (col.gap ?? 40);
      if (c.at) { if (c.at.x != null) c.x = c.at.x; if (c.at.y != null) c.y = c.at.y; }
    });
  }
  for (const c of Object.values(C)) { if (c.at) { if (c.at.x != null) c.x = c.at.x; if (c.at.y != null) c.y = c.at.y; } maxX = Math.max(maxX, c.x + c.w); maxY = Math.max(maxY, c.y + c.h); }

  const anchor = (id, side, fr = 0.5) => {
    const c = C[id];
    return side === 'L' ? { x: c.x, y: c.y + c.h * fr } : side === 'R' ? { x: c.x + c.w, y: c.y + c.h * fr }
      : side === 'T' ? { x: c.x + c.w * fr, y: c.y } : { x: c.x + c.w * fr, y: c.y + c.h };
  };
  const horiz = (s) => s === 'L' || s === 'R';
  const routes = [];
  for (const e of spec.edges) {
    if (e.align) { const a = C[e.from], b = C[e.to];
      if (e.fs === 'L' || e.fs === 'R') { const cy = b.y + b.h * (e.alignTa ?? 0.5); e.fa = Math.min(0.95, Math.max(0.05, (cy - a.y) / a.h)); const ly = a.y + a.h * e.fa; e.ta = Math.abs(ly - cy) > 0.6 ? Math.min(0.95, Math.max(0.05, (ly - b.y) / b.h)) : (e.alignTa ?? 0.5); }
      else { const cx = b.x + b.w / 2; e.fa = Math.min(0.95, Math.max(0.05, (cx - a.x) / a.w)); const lo = a.x + a.w * e.fa; e.ta = Math.abs(lo - cx) > 0.6 ? Math.min(0.95, Math.max(0.05, (lo - b.x) / b.w)) : 0.5; } }
    const s = anchor(e.from, e.fs, e.fa ?? 0.5), t = anchor(e.to, e.ts, e.ta ?? 0.5);
    let pts;
    if (e.pts) pts = [s, ...e.pts.map(([x, y]) => ({ x, y })), t];
    else if (e.loopTop) { const c = C[e.from], o = e.loopTop; const a = anchor(e.from, 'T', o.a), b = anchor(e.from, 'T', o.b); pts = [a, { x: a.x, y: c.y - o.h }, { x: b.x, y: c.y - o.h }, b]; routes.push({ e, pts, fixedEnds: true }); continue; }
    else if (e.loop) { const c = C[e.from], o = e.loop; pts = [s, { x: c.x + c.w + o, y: s.y }, { x: c.x + c.w + o, y: t.y }, t]; }
    else if (horiz(e.fs) && horiz(e.ts)) {
      if (Math.abs(s.y - t.y) < 0.6) pts = [s, t];
      else { const mx = e.mx ?? (s.x + t.x) / 2; pts = [s, { x: mx, y: s.y }, { x: mx, y: t.y }, t]; }
    } else if (!horiz(e.fs) && !horiz(e.ts)) {
      if (Math.abs(s.x - t.x) < 0.6) pts = [s, t];
      else { const my = e.my ?? (s.y + t.y) / 2; pts = [s, { x: s.x, y: my }, { x: t.x, y: my }, t]; }
    } else pts = horiz(e.fs) ? [s, { x: t.x, y: s.y }, t] : [s, { x: s.x, y: t.y }, t];
    routes.push({ e, pts });
  }
  // kiểm tra đường cắt qua hộp lớp khác
  const warnings = [];
  for (const { e, pts } of routes) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      for (const c of Object.values(C)) {
        if (c.id === e.from || c.id === e.to) continue;
        const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), y0 = Math.min(a.y, b.y), y1 = Math.max(a.y, b.y);
        if (x1 > c.x + 1 && x0 < c.x + c.w - 1 && y1 > c.y + 1 && y0 < c.y + c.h - 1) warnings.push(`${e.from}→${e.to} cắt ${c.id}`);
      }
    }
  }
  const cl = Object.values(C); for (let i = 0; i < cl.length; i++) for (let j = i + 1; j < cl.length; j++) { const a = cl[i], b = cl[j]; if (a.x < b.x + b.w + 6 && b.x < a.x + a.w + 6 && a.y < b.y + b.h + 6 && b.y < a.y + a.h + 6) warnings.push(`HỘP CHỒNG ${a.id}/${b.id}`); }
  // khung nhóm
  const frames = (spec.frames || []).map((fr) => {
    const bs = fr.ids.map((id) => C[id]);
    const x = Math.min(...bs.map((b) => b.x)) - 18, y = Math.min(...bs.map((b) => b.y)) - 34;
    const x1 = Math.max(...bs.map((b) => b.x + b.w)) + 18, y1 = Math.max(...bs.map((b) => b.y + b.h)) + 18 + (fr.pad || 0);
    const fx = fr.fx ?? x, fw = fr.fx != null ? fr.fw : x1 - x; return { ...fr, x: fx, y, w: fw, h: y1 - y };
  });
  for (const fr of frames) { maxX = Math.max(maxX, fr.x + fr.w); maxY = Math.max(maxY, fr.y + fr.h); }
  const W = Math.max(spec.minWidth || 0, Math.ceil(maxX + 30)), H = Math.ceil(maxY + 30 + (spec.bottom || 0));
  return { C, routes, frames, W, H, warnings, anchor };
}

// ---------------- SVG ----------------
const dirAt = (p, q) => { const dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || 1; return { ux: dx / l, uy: dy / l }; };

function endMarks(kind, p, q) {
  // p = đầu mút, q = điểm kế tiếp trên đường (để biết hướng); trả { shapes, shorten }
  const { ux, uy } = dirAt(p, q); const nx = -uy, ny = ux;
  const pt = (a, b) => `${f1(p.x + ux * a + nx * b)},${f1(p.y + uy * a + ny * b)}`;
  if (kind === 'filled' || kind === 'hollowDiamond') return { shape: `<polygon points="${pt(0, 0)} ${pt(8, 5)} ${pt(16, 0)} ${pt(8, -5)}" fill="${kind === 'filled' ? '#1f2937' : '#fff'}" stroke="#1f2937" stroke-width="1.2"/>`, cut: 16 };
  if (kind === 'triangle') return { shape: `<polygon points="${pt(0, 0)} ${pt(14, 7)} ${pt(14, -7)}" fill="#fff" stroke="#1f2937" stroke-width="1.3"/>`, cut: 14 };
  if (kind === 'open') return { shape: `<polyline points="${pt(10, 5.5)} ${pt(0, 0)} ${pt(10, -5.5)}" fill="none" stroke="#1f2937" stroke-width="1.3"/>`, cut: 0 };
  return { shape: '', cut: 0 };
}
const ICON = {
  K: (x, y) => `<g transform="translate(${f1(x + 2)},${f1(y + 2.5)}) scale(0.62)" fill="none" stroke="#b45309" stroke-width="1.7" stroke-linecap="round"><circle cx="3.6" cy="3.6" r="2.7"/><path d="M5.6 5.6 L11.5 11.5 M9 9 L10.8 7.2 M11 11 L12.8 9.2"/></g>`,
  L: (x, y) => `<g transform="translate(${f1(x + 1.5)},${f1(y + 3.5)}) scale(0.62)" fill="none" stroke="#2563eb" stroke-width="1.7"><rect x="0.5" y="1" width="7.5" height="4.6" rx="2.3"/><rect x="5" y="1" width="7.5" height="4.6" rx="2.3"/></g>`,
  E: (x, y) => `<text x="${f1(x)}" y="${f1(y + 10)}" font-size="8.5" font-weight="700" fill="#475569">{}</text>`,
};
function erMark(card, p, q) {
  const { ux, uy } = dirAt(p, q); const nx = -uy, ny = ux; const pt = (a, b) => `${f1(p.x + ux * a + nx * b)},${f1(p.y + uy * a + ny * b)}`;
  if (card !== 'N') return '';
  return ['6', '0', '-6'].map((b) => `<line x1="${pt(13, 0).split(',')[0]}" y1="${pt(13, 0).split(',')[1]}" x2="${pt(0, +b).split(',')[0]}" y2="${pt(0, +b).split(',')[1]}" stroke="#1f2937" stroke-width="1.3"/>`).join('');
}
const KINDS = {
  er: { start: null, end: null, dash: false }, erd: { start: null, end: null, dash: true },
  comp: { start: 'filled', end: null, dash: false }, aggr: { start: 'hollowDiamond', end: null, dash: false },
  assoc: { start: null, end: null, dash: false }, nav: { start: null, end: 'open', dash: false },
  gen: { start: null, end: 'triangle', dash: false }, dep: { start: null, end: 'open', dash: true }, real: { start: null, end: 'triangle', dash: true },
};

function svg(spec, B) {
  const { C, routes, frames, W, H } = B;
  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial, 'Segoe UI', sans-serif">`);
  out.push(`<style>.t{font-size:${FONT}px;fill:#111}.ty{fill:#64748b}.tb{font-size:13.5px;font-weight:700;fill:#111}.ts{font-size:11px;font-style:italic;fill:#334155}.lab{font-size:11.5px;fill:#111;paint-order:stroke;stroke:#fff;stroke-width:3.5px;stroke-linejoin:round}.mu{font-size:11.5px;fill:#111;font-weight:600;paint-order:stroke;stroke:#fff;stroke-width:3px;stroke-linejoin:round}.fr{font-size:13.5px;font-weight:700;fill:#334155}.ttl{font-size:17px;font-weight:700;fill:#111}</style>`);
  out.push(`<rect width="${W}" height="${H}" fill="#fff"/>`);
  if (spec.title) out.push(`<text x="${W / 2}" y="28" class="ttl" text-anchor="middle">${esc(spec.title)}</text>`);
  for (const fr of frames) {
    out.push(`<rect x="${f1(fr.x)}" y="${f1(fr.y)}" width="${f1(fr.w)}" height="${f1(fr.h)}" rx="6" fill="${fr.fill || '#f8fafc'}" stroke="#94a3b8" stroke-width="1.3" stroke-dasharray="7 4"/>`);
    out.push(`<text x="${f1(fr.x + 12)}" y="${f1(fr.labelBottom ? fr.y + fr.h - 10 : fr.y + 21)}" class="fr">${esc(fr.label)}</text>`);
  }
  // đường nối (vẽ trước hộp)
  const labels = [];
  for (const { e, pts } of routes) {
    const k = KINDS[e.kind || 'assoc']; const P = pts.map((p) => ({ ...p }));
    const marks = [];
    if (k.start) { const m = endMarks(k.start, P[0], P[1]); marks.push(m.shape); const d = dirAt(P[0], P[1]); P[0] = { x: P[0].x + d.ux * m.cut, y: P[0].y + d.uy * m.cut }; }
    if (k.end) { const n = P.length; const m = endMarks(k.end, P[n - 1], P[n - 2]); marks.push(m.shape); const d = dirAt(P[n - 1], P[n - 2]); P[n - 1] = { x: P[n - 1].x + d.ux * m.cut, y: P[n - 1].y + d.uy * m.cut }; }
    if (spec.mdb) { marks.push(erMark(e.sm, pts[0], pts[1]), erMark(e.tm, pts[pts.length - 1], pts[pts.length - 2]));
      if (e.sm === '1' && e.tm === '1') { let bi = 0, bl = -1; for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y); if (l > bl) { bl = l; bi = i; } } const a = pts[bi], b = pts[bi + 1], d = dirAt(a, b), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; marks.push(`<line x1="${f1(mx - d.uy * 6)}" y1="${f1(my + d.ux * 6)}" x2="${f1(mx + d.uy * 6)}" y2="${f1(my - d.ux * 6)}" stroke="#1f2937" stroke-width="1.6"/>`); } }
    out.push(`<polyline points="${P.map((p) => `${f1(p.x)},${f1(p.y)}`).join(' ')}" fill="none" stroke="#1f2937" stroke-width="1.2"${(k.dash || e.dash) ? ' stroke-dasharray="6 4"' : ''}/>${marks.join('')}`);
    // nhãn: tên ở đoạn dài nhất, bội số ở hai đầu
    if (e.name) {
      let bi = 0, bl = -1; for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y); if (l > bl) { bl = l; bi = i; } }
      const a = pts[bi], b = pts[bi + 1]; const vert = Math.abs(a.x - b.x) < 1;
      labels.push(`<text x="${f1((a.x + b.x) / 2 + (vert ? 6 : 0) + (e.dx || 0))}" y="${f1((a.y + b.y) / 2 + (vert ? 4 : -5) + (e.dy || 0))}" class="lab" text-anchor="${vert ? 'start' : 'middle'}">${esc(e.name)}</text>`);
    }
    const mu = (txt, p, q, side) => {
      if (!txt) return; const d = dirAt(p, q); const nx = -d.uy, ny = d.ux;
      const along = 15, off = side * 11;
      labels.push(`<text x="${f1(p.x + d.ux * along + nx * off)}" y="${f1(p.y + d.uy * along + ny * off + 4)}" class="mu" text-anchor="middle">${esc(txt)}</text>`);
    };
    if (!spec.mdb) { mu(e.sm, pts[0], pts[1], e.smSide ?? -1); mu(e.tm, pts[pts.length - 1], pts[pts.length - 2], e.tmSide ?? 1); }
  }
  out.push(...labels.filter(() => false));
  // hộp lớp
  for (const c of Object.values(C)) {
    const [fill, stroke] = PALETTE[c.color || 'core'];
    out.push(`<rect x="${f1(c.x)}" y="${f1(c.y)}" width="${c.w}" height="${c.h}" fill="#fff" stroke="${stroke}" stroke-width="1.5"/>`);
    out.push(`<rect x="${f1(c.x)}" y="${f1(c.y)}" width="${c.w}" height="${c.head}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`);
    let ty = c.y + 17;
    if (c.stereo) { out.push(`<text x="${f1(c.x + c.w / 2)}" y="${f1(ty)}" class="ts" text-anchor="middle">«${esc(c.stereo)}»</text>`); ty += 15; }
    out.push(`<text x="${f1(c.x + c.w / 2)}" y="${f1(ty)}" class="tb${c.italic ? '' : ''}" text-anchor="middle"${c.italic ? ' font-style="italic"' : ''}>${esc(c.name)}</text>`);
    let y = c.y + c.head + 4 + FONT;
    (c.attrs || []).forEach((a) => { let ic = '', s = String(a); if (spec.mdb) { ic = s[0]; s = s.slice(2); } const [l, r] = s.split('\t'); if (ic.trim()) out.push(ICON[ic](c.x + 7, y - FONT + 1)); out.push(`<text x="${f1(c.x + (spec.mdb && !spec.noicons ? 25 : 8))}" y="${f1(y)}" class="t">${esc(l)}</text>`); if (r != null) out.push(`<text x="${f1(c.x + c.w - 8)}" y="${f1(y)}" class="t ty" text-anchor="end">${esc(r)}</text>`); y += LHc; });
    if (c.ops) {
      const sepY = c.y + c.head + c.aH; out.push(`<line x1="${f1(c.x)}" y1="${f1(sepY)}" x2="${f1(c.x + c.w)}" y2="${f1(sepY)}" stroke="${stroke}" stroke-width="1.2"/>`);
      y = sepY + 4 + FONT; c.ops.forEach((a) => { out.push(`<text x="${f1(c.x + 8)}" y="${f1(y)}" class="t">${esc(a)}</text>`); y += LHc; });
    }
    if (c.attrs) { const sepY = c.y + c.head; out.push(`<line x1="${f1(c.x)}" y1="${f1(sepY)}" x2="${f1(c.x + c.w)}" y2="${f1(sepY)}" stroke="${stroke}" stroke-width="1.2"/>`); }
  }
  out.push(...labels);
  if (spec.legend) { const L = spec.legend; out.push(`<rect x="${L.x}" y="${L.y}" width="${L.w}" height="${L.h}" fill="#fff" stroke="#94a3b8" stroke-width="1.2"/>`); out.push(`<text x="${L.x + 10}" y="${L.y + 18}" class="tb">Chú giải</text>`); let ly = L.y + 40;
    for (const it of L.items) { const ix = L.x + 12; if (it.k === 'K' || it.k === 'L' || it.k === 'E') out.push(ICON[it.k](ix, ly - 11)); else if (it.k === 'many') out.push(`<line x1="${ix + 26}" y1="${ly - 4}" x2="${ix}" y2="${ly - 4}" stroke="#1f2937" stroke-width="1.2"/>` + erMark('N', { x: ix, y: ly - 4 }, { x: ix + 26, y: ly - 4 })); else if (it.k === 'one') out.push(`<line x1="${ix}" y1="${ly - 4}" x2="${ix + 26}" y2="${ly - 4}" stroke="#1f2937" stroke-width="1.2"/><line x1="${ix + 13}" y1="${ly - 10}" x2="${ix + 13}" y2="${ly + 2}" stroke="#1f2937" stroke-width="1.6"/>`); else if (it.k === 'dash') out.push(`<line x1="${ix}" y1="${ly - 4}" x2="${ix + 26}" y2="${ly - 4}" stroke="#1f2937" stroke-width="1.2" stroke-dasharray="6 4"/>`); else if (it.k === 'box') out.push(`<rect x="${ix}" y="${ly - 11}" width="26" height="13" fill="#dcfce7" stroke="#166534" stroke-width="1.4"/>`);
      out.push(`<text x="${ix + 38}" y="${ly}" class="t">${esc(it.text)}</text>`); ly += L.step || 22; } }
  if (spec.notes) for (const n of spec.notes) out.push(`<text x="${n.x}" y="${n.y}" class="ts" text-anchor="${n.anchor || 'start'}">${esc(n.text)}</text>`);
  out.push('</svg>');
  return out.join('\n');
}

// ---------------- draw.io ----------------
function drawio(spec, B) {
  const { C, routes, frames, W, H } = B; const cells = []; let id = 10;
  const html = (s) => esc(s);
  frames.forEach((fr, i) => cells.push(`<mxCell id="fr${i}" value="${html(fr.label)}" style="rounded=1;whiteSpace=wrap;html=1;dashed=1;dashPattern=7 4;fillColor=${fr.fill || '#f8fafc'};strokeColor=#94a3b8;verticalAlign=top;align=left;spacingLeft=10;fontStyle=1;fontSize=13;fontColor=#334155;" vertex="1" parent="1"><mxGeometry x="${f1(fr.x)}" y="${f1(fr.y)}" width="${f1(fr.w)}" height="${f1(fr.h)}" as="geometry"/></mxCell>`));
  for (const { e, pts } of routes) {
    const k = KINDS[e.kind || 'assoc']; const eid = `e${id++}`;
    const ER = (n) => (n === 'N' ? 'ERmany' : n === 'O' ? 'ERone' : 'none');
    const arrow = (n) => (n === 'filled' ? 'diamondThin;startFill=1' : n === 'hollowDiamond' ? 'diamondThin;startFill=0' : n === 'triangle' ? 'block;endFill=0' : 'open;endFill=0');
    const sx = (e.fs === 'L' ? 0 : e.fs === 'R' ? 1 : (e.fa ?? 0.5)), sy = (e.fs === 'T' ? 0 : e.fs === 'B' ? 1 : (e.fa ?? 0.5));
    const tx = (e.ts === 'L' ? 0 : e.ts === 'R' ? 1 : (e.ta ?? 0.5)), ty = (e.ts === 'T' ? 0 : e.ts === 'B' ? 1 : (e.ta ?? 0.5));
    const style = `edgeStyle=none;html=1;endSize=10;startSize=12;strokeColor=#1f2937;strokeWidth=1.2;fontSize=11;labelBackgroundColor=#ffffff;${k.dash ? 'dashed=1;dashPattern=6 4;' : ''}`
      + (spec.mdb ? `startArrow=${ER(e.sm === '1' && e.tm === '1' ? 'O' : e.sm)};endArrow=${ER(e.sm === '1' && e.tm === '1' ? 'O' : e.tm)};${e.dash ? 'dashed=1;dashPattern=6 4;' : ''}` : (k.start ? `startArrow=${arrow(k.start)};` : 'startArrow=none;') + (k.end ? `endArrow=${arrow(k.end)};` : 'endArrow=none;'))
      + `exitX=${sx};exitY=${sy};exitPerimeter=0;entryX=${tx};entryY=${ty};entryPerimeter=0;`;
    const mid = pts.slice(1, -1);
    const g = mid.length ? `<Array as="points">${mid.map((p) => `<mxPoint x="${f1(p.x)}" y="${f1(p.y)}"/>`).join('')}</Array>` : '';
    cells.push(`<mxCell id="${eid}" value="${html(e.name || '')}" style="${style}" edge="1" parent="1" source="c_${e.from}" target="c_${e.to}"><mxGeometry relative="1" as="geometry">${g}</mxGeometry></mxCell>`);
    const lab = (txt, pos) => { if (txt) cells.push(`<mxCell id="l${id++}" value="${html(txt)}" style="edgeLabel;html=1;align=center;verticalAlign=middle;resizable=0;points=[];fontSize=11;fontStyle=1;labelBackgroundColor=#ffffff;" vertex="1" connectable="0" parent="${eid}"><mxGeometry x="${pos}" relative="1" as="geometry"><mxPoint as="offset"/></mxGeometry></mxCell>`); };
    lab(e.sm, -0.82); lab(e.tm, 0.82);
  }
  if (spec.legend) { const L = spec.legend; cells.push(`<mxCell id="legend" value="${esc('<b>Chú giải</b><br>🔑 _id (định danh tài liệu)<br>🔗 trường tham chiếu _id của collection khác<br>{} mảng / tài liệu nhúng<br>chân chim = phía "nhiều"; gạch ngang = quan hệ một–một; nét đứt = liên kết logic theo tên')}" style="rounded=0;whiteSpace=wrap;html=1;align=left;verticalAlign=top;spacing=8;strokeColor=#94a3b8;fillColor=#ffffff;fontSize=12;" vertex="1" parent="1"><mxGeometry x="${L.x}" y="${L.y}" width="${L.w}" height="${L.h}" as="geometry"/></mxCell>`); }
  for (const c of Object.values(C)) {
    const [fill, stroke] = PALETTE[c.color || 'core'];
    const IC = { K: '<span style="font-size:8px">🔑</span>', L: '<span style="font-size:8px">🔗</span>', E: '<span style="font-size:9px">{}</span>', ' ': '' };
    const compart = (arr) => arr.map((a) => { let s = String(a), p = ''; if (spec.mdb) { p = spec.noicons ? '' : (IC[s[0]] || '') + ' '; s = s.slice(2); } return p + esc(s.replace('\t', ': ')); }).join('<br>');
    const val = `<div style="text-align:center;background:${fill};padding:3px 0;">${c.stereo ? `<i style="font-size:11px">«${esc(c.stereo)}»</i><br>` : ''}<b>${c.italic ? '<i>' : ''}${esc(c.name)}${c.italic ? '</i>' : ''}</b></div>`
      + (c.attrs ? `<hr size="1" style="margin:0"><div style="text-align:left;padding:2px 6px;">${c.attrs.length ? compart(c.attrs) : '&nbsp;'}</div>` : '')
      + (c.ops ? `<hr size="1" style="margin:0"><div style="text-align:left;padding:2px 6px;">${c.ops.length ? compart(c.ops) : '&nbsp;'}</div>` : '');
    cells.push(`<mxCell id="c_${c.id}" value="${esc(val)}" style="rounded=0;whiteSpace=wrap;html=1;align=left;verticalAlign=top;spacing=0;strokeColor=${stroke};strokeWidth=1.5;fillColor=#ffffff;fontSize=12;overflow=fill;" vertex="1" parent="1"><mxGeometry x="${f1(c.x)}" y="${f1(c.y)}" width="${c.w}" height="${c.h}" as="geometry"/></mxCell>`);
  }
  return `<mxfile host="app.diagrams.net"><diagram name="${esc(spec.name)}" id="${esc(spec.name)}"><mxGraphModel dx="${W}" dy="${H}" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="${W}" pageHeight="${H}" math="0" shadow="0"><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells.join('')}</root></mxGraphModel></diagram></mxfile>`;
}

function emit(spec, outDir) {
  const B = build(spec);
  fs.writeFileSync(path.join(outDir, `${spec.name}.svg`), svg(spec, B), 'utf8');
  fs.writeFileSync(path.join(outDir, `${spec.name}.drawio`), drawio(spec, B), 'utf8');
  console.log(`${spec.name}: ${Object.keys(B.C).length} lớp, ${spec.edges.length} quan hệ, ${B.W}x${B.H}` + (B.warnings.length ? '\n  CẮT HỘP: ' + B.warnings.join('; ') : ' | không có đường cắt hộp'));
  return { W: B.W, H: B.H };
}
module.exports = { emit, build };
