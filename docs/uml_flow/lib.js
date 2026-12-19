/**
 * Bộ vẽ sơ đồ tuần tự (sequence) và sơ đồ hoạt động (activity) theo MẪU của bộ UML hiện có
 * (Visual Paradigm: Main_GUI/Main_BUS…, thanh kích hoạt xanh, đánh số 1, 1.1, 1.1.1;
 * activity hai làn bơi Người dùng – Hệ thống, nét đen, mũi tên hở).
 * Bố cục tính một lần ra danh sách hình (IR), rồi xuất cùng hình học:
 *   - SVG   : để chụp PNG chèn vào báo cáo;
 *   - draw.io (.drawio): mở bằng draw.io để chỉnh sửa trực tiếp.
 */
const FONT = 'Arial, "Segoe UI", sans-serif';
const BLUE = '#7ECBF0';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const r1 = (n) => Math.round(n * 10) / 10;

function wrap(text, max) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const w of para.split(' ')) {
      if (line && (line + ' ' + w).length > max) { out.push(line); line = w; } else line = line ? line + ' ' + w : w;
    }
    out.push(line);
  }
  return out;
}

const SIDE = { t: [0.5, 0], b: [0.5, 1], l: [0, 0.5], r: [1, 0.5] };
const ICON = ['actor', 'boundary', 'control', 'entity'];

/* ───────────── backend SVG ───────────── */
const DEFS = `<defs>
<marker id="ah" viewBox="0 0 10 10" refX="9.5" refY="5" markerWidth="10" markerHeight="10" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#000"/></marker>
<marker id="ao" viewBox="0 0 10 10" refX="9.5" refY="5" markerWidth="10" markerHeight="10" orient="auto"><path d="M0,0.5 L9.5,5 L0,9.5" fill="none" stroke="#000" stroke-width="1.3"/></marker>
</defs>`;
const svgText = (x, y, lines, o = {}) => {
  const size = o.size || 12.5, lh = o.lh || size + 3, anchor = o.anchor || 'middle';
  const y0 = y - ((lines.length - 1) * lh) / 2;
  return `<text x="${r1(x)}" y="${r1(y0)}" font-family='${FONT}' font-size="${size}" text-anchor="${anchor}" dominant-baseline="central" fill="${o.color || '#000'}"${o.bold ? ' font-weight="700"' : ''}${o.italic ? ' font-style="italic"' : ''}>`
    + lines.map((l, i) => `<tspan x="${r1(x)}" dy="${i === 0 ? 0 : lh}">${esc(l)}</tspan>`).join('') + '</text>';
};
function icon(shape, cx, cy) {
  const f = `fill="${BLUE}" stroke="#000" stroke-width="1.4"`;
  if (shape === 'actor') return `<circle cx="${cx}" cy="${cy - 14}" r="6" fill="#fff" stroke="#000" stroke-width="1.4"/><path d="M${cx} ${cy - 8} v16 M${cx - 10} ${cy - 3} h20 M${cx} ${cy + 8} l-9 13 M${cx} ${cy + 8} l9 13" fill="none" stroke="#000" stroke-width="1.4"/>`;
  if (shape === 'boundary') return `<path d="M${cx - 26} ${cy - 15} v30 M${cx - 26} ${cy} h12" stroke="#000" stroke-width="1.6" fill="none"/><circle cx="${cx + 2}" cy="${cy}" r="15" ${f}/>`;
  if (shape === 'control') return `<circle cx="${cx}" cy="${cy + 2}" r="15" ${f}/><path d="M${cx - 3} ${cy - 17} l6 -3 M${cx - 3} ${cy - 17} l6 3" stroke="#000" stroke-width="1.4" fill="none"/>`;
  return `<circle cx="${cx}" cy="${cy - 2}" r="15" ${f}/><path d="M${cx - 16} ${cy + 16} h32" stroke="#000" stroke-width="1.6"/>`;
}
function toSvg(ir, W, H) {
  const out = [];
  for (const e of ir) {
    if (e.k === 'node') {
      const sw = e.sw || 1.2, st = `fill="${e.fill || 'none'}" stroke="${e.stroke || '#000'}" stroke-width="${sw}"${e.dash ? ' stroke-dasharray="7 4"' : ''}`;
      const cx = e.x + e.w / 2, cy = e.y + e.h / 2;
      if (e.shape === 'rect' || e.shape === 'frame') out.push(`<rect x="${e.x}" y="${e.y}" width="${e.w}" height="${e.h}" ${st}/>`);
      else if (e.shape === 'rrect') out.push(`<rect x="${e.x}" y="${e.y}" width="${e.w}" height="${e.h}" rx="${e.rx ?? 14}" ${st}/>`);
      else if (e.shape === 'diamond') out.push(`<path d="M${cx} ${e.y} L${e.x + e.w} ${cy} L${cx} ${e.y + e.h} L${e.x} ${cy} z" ${st}/>`);
      else if (e.shape === 'start') out.push(`<circle cx="${cx}" cy="${cy}" r="${e.w / 2}" fill="#000"/>`);
      else if (e.shape === 'end') out.push(`<circle cx="${cx}" cy="${cy}" r="${e.w / 2}" fill="#fff" stroke="#000" stroke-width="1.4"/><circle cx="${cx}" cy="${cy}" r="${e.w / 2 - 5}" fill="#000"/>`);
      else if (e.shape === 'note') out.push(`<path d="M${e.x} ${e.y} h${e.w - 10} l10 10 v${e.h - 10} h${-e.w} z" ${st}/>`);
      else if (e.shape === 'pent') out.push(`<path d="M${e.x} ${e.y} h${e.w} v${e.h - 8} l-8 8 h${-(e.w - 8)} z" ${st}/>`);
      else if (e.shape === 'bar') out.push(`<rect x="${e.x}" y="${e.y}" width="${e.w}" height="${e.h}" fill="${BLUE}" stroke="#000" stroke-width="1"/>`);
      else if (ICON.includes(e.shape)) out.push(icon(e.shape, cx, cy));
      if (e.lines && e.lines.length) {
        const tx0 = e.talign === 'left' ? e.x + 10 : cx;
        const ty = e.valign === 'top' ? e.y + 12 : ICON.includes(e.shape) ? e.y + e.h + 8 + (e.lines.length * (e.lh || 15)) / 2 : cy;
        out.push(svgText(tx0, ty, e.lines, { size: e.size, bold: e.bold, italic: e.italic, color: e.color, lh: e.lh, anchor: e.talign === 'left' ? 'start' : 'middle' }));
      }
    } else if (e.k === 'edge') {
      const d = e.pts.map((p, i) => `${i ? 'L' : 'M'}${r1(p[0])} ${r1(p[1])}`).join(' ');
      out.push(`<path d="${d}" fill="none" stroke="${e.stroke || '#000'}" stroke-width="${e.sw || 1.2}"${e.dash ? ` stroke-dasharray="${e.dash === 'dot' ? '2 5' : '6 4'}"` : ''}${e.arrow ? ` marker-end="url(#${e.arrow === 'open' ? 'ao' : 'ah'})"` : ''}/>`);
    } else if (e.k === 'text') {
      const lhh = e.lh || (e.size || 12) + 3, wEst = Math.max(...e.lines.map((l) => l.length)) * (e.size || 12) * 0.53 + 8;
      if (e.bg) {
        const bx = e.anchor === 'start' ? e.x - 3 : e.anchor === 'end' ? e.x - wEst + 3 : e.x - wEst / 2;
        out.push(`<rect x="${r1(bx)}" y="${r1(e.y - (e.lines.length * lhh) / 2)}" width="${r1(wEst)}" height="${e.lines.length * lhh}" fill="${e.bg}"/>`);
      }
      out.push(svgText(e.x, e.y, e.lines, e));
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${DEFS}<rect width="${W}" height="${H}" fill="#fff"/>${out.join('')}</svg>`;
}

/* ───────────── backend draw.io ───────────── */
function toDrawio(ir, W, H, title) {
  let id = 2; const cells = []; const ids = {};
  const val = (lines) => esc((lines || []).join('<br>'));
  const fmt = (e) => `fontSize=${e.size || 12.5};fontColor=${e.color || '#000000'};${e.bold ? 'fontStyle=1;' : ''}${e.italic ? 'fontStyle=2;' : ''}`;
  for (const e of ir) {
    if (e.k === 'node') {
      const i = id++; if (e.id) ids[e.id] = i;
      const base = `html=1;whiteSpace=wrap;fillColor=${e.fill || 'none'};strokeColor=${e.stroke || '#000000'};strokeWidth=${e.sw || 1.2};${e.dash ? 'dashed=1;dashPattern=7 4;' : ''}${fmt(e)}`;
      let style;
      const lab = e.lines && e.lines.length ? val(e.lines) : '';
      if (e.shape === 'rect' || e.shape === 'frame') style = `rounded=0;${base}align=center;verticalAlign=${e.valign === 'top' ? 'top' : 'middle'};`;
      else if (e.shape === 'rrect') style = `rounded=1;arcSize=${Math.round(((e.rx ?? 14) * 2 / Math.min(e.w, e.h)) * 100)};${base}align=center;verticalAlign=middle;`;
      else if (e.shape === 'diamond') style = `rhombus;${base}align=center;verticalAlign=middle;`;
      else if (e.shape === 'start') style = 'ellipse;html=1;fillColor=#000000;strokeColor=#000000;';
      else if (e.shape === 'end') style = 'ellipse;html=1;shape=endState;fillColor=#000000;strokeColor=#000000;';
      else if (e.shape === 'note') style = `shape=note;size=10;${base}align=center;verticalAlign=middle;`;
      else if (e.shape === 'pent') style = `shape=offPageConnector;${base}align=center;verticalAlign=middle;`;
      else if (e.shape === 'bar') style = `rounded=0;html=1;fillColor=${BLUE};strokeColor=#000000;strokeWidth=1;`;
      else {
        const sh = { actor: 'umlActor', boundary: 'umlBoundary', control: 'umlControl', entity: 'umlEntity' }[e.shape];
        style = `shape=${sh};html=1;whiteSpace=wrap;verticalLabelPosition=bottom;verticalAlign=top;labelPosition=center;align=center;fillColor=${e.shape === 'actor' ? '#ffffff' : BLUE};strokeColor=#000000;strokeWidth=1.4;${fmt(e)}`;
      }
      if (e.talign === 'left') style += 'align=left;spacingLeft=8;';
      cells.push(`<mxCell id="n${i}" value="${lab}" style="${style}" vertex="1" parent="1"><mxGeometry x="${r1(e.x)}" y="${r1(e.y)}" width="${r1(e.w)}" height="${r1(e.h)}" as="geometry"/></mxCell>`);
    } else if (e.k === 'text') {
      const i = id++, lhh = e.lh || (e.size || 12) + 3;
      const w = e.w || Math.max(...e.lines.map((l) => l.length)) * (e.size || 12) * 0.56 + 12, h = e.lines.length * lhh + 4;
      const x = e.anchor === 'start' ? e.x - 2 : e.anchor === 'end' ? e.x - w + 2 : e.x - w / 2;
      cells.push(`<mxCell id="n${i}" value="${val(e.lines)}" style="text;html=1;whiteSpace=wrap;align=${e.anchor === 'start' ? 'left' : e.anchor === 'end' ? 'right' : 'center'};verticalAlign=middle;${e.bg ? `fillColor=${e.bg};` : ''}spacing=0;${fmt(e)}" vertex="1" parent="1"><mxGeometry x="${r1(x)}" y="${r1(e.y - h / 2)}" width="${r1(w)}" height="${r1(h)}" as="geometry"/></mxCell>`);
    } else if (e.k === 'edge') {
      const i = id++, p = e.pts, a = p[0], b = p[p.length - 1], mid = p.slice(1, -1);
      let conn = '';
      if (e.fs && SIDE[e.fs]) conn += `exitX=${SIDE[e.fs][0]};exitY=${SIDE[e.fs][1]};exitDx=0;exitDy=0;`;
      if (e.ts && SIDE[e.ts]) conn += `entryX=${SIDE[e.ts][0]};entryY=${SIDE[e.ts][1]};entryDx=0;entryDy=0;`;
      const style = `edgeStyle=none;rounded=0;html=1;strokeWidth=${e.sw || 1.2};strokeColor=${e.stroke || '#000000'};endArrow=${e.arrow === 'open' ? 'open' : e.arrow ? 'block' : 'none'};endFill=${e.arrow === 'solid' ? 1 : 0};${e.dash ? 'dashed=1;dashPattern=6 4;' : ''}${conn}`;
      const src = e.from && ids[e.from] ? ` source="n${ids[e.from]}"` : '', dst = e.to && ids[e.to] ? ` target="n${ids[e.to]}"` : '';
      cells.push(`<mxCell id="n${i}" style="${style}" edge="1" parent="1"${src}${dst}><mxGeometry relative="1" as="geometry"><mxPoint x="${r1(a[0])}" y="${r1(a[1])}" as="sourcePoint"/><mxPoint x="${r1(b[0])}" y="${r1(b[1])}" as="targetPoint"/>${mid.length ? `<Array as="points">${mid.map((q) => `<mxPoint x="${r1(q[0])}" y="${r1(q[1])}"/>`).join('')}</Array>` : ''}</mxGeometry></mxCell>`);
    }
  }
  return `<mxfile host="app.diagrams.net"><diagram name="${esc(title)}" id="${esc(title).replace(/\W+/g, '-')}"><mxGraphModel dx="${W}" dy="${H}" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="${W}" pageHeight="${H}" math="0" shadow="0"><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells.join('')}</root></mxGraphModel></diagram></mxfile>`;
}

/* ───────────── Sequence (mẫu Visual Paradigm: GUI / BUS / DAO / Entity) ───────────── */
function sequence(spec) {
  const P = spec.participants, gap = spec.gap || 200, left = 60, top = 10, iconH = 52, headH = 84, barW = 12;
  const px = {}; P.forEach((p, i) => { px[p.id] = left + i * gap; });
  const W = left * 2 + (P.length - 1) * gap;
  const isRoot = (id) => { const p = P.find((q) => q.id === id); return p.kind === 'actor' || !!p.root; };
  let y = top + headH + 10;
  const body = [], frags = [], stack = [], span = {};
  const touch = (id, yy) => { span[id] = span[id] ? [Math.min(span[id][0], yy), Math.max(span[id][1], yy)] : [yy, yy]; };
  // đánh số kiểu VP: 1, 1.1, 1.1.1 theo cây gọi
  const act = [], rootCnt = { n: 0 };
  const number = (a, b, ret) => {
    if (isRoot(a) && !ret) { const n = String(++rootCnt.n); act.length = 0; act.push({ p: a, num: '', cnt: 0 }, { p: b, num: n, cnt: 0 }); return n; }
    if (ret) {
      let idx = -1; for (let k = act.length - 1; k >= 0; k--) if (act[k].p === b) { idx = k; break; }
      if (idx < 0) { act.splice(1); idx = 0; }
      const par = act[idx]; par.cnt++; const n = par.num ? `${par.num}.${par.cnt}` : String(++rootCnt.n);
      act.length = idx + 1; return n;
    }
    let idx = -1; for (let k = act.length - 1; k >= 0; k--) if (act[k].p === a) { idx = k; break; }
    if (idx < 0) { act.push({ p: a, num: String(rootCnt.n), cnt: 0 }); idx = act.length - 1; }
    const par = act[idx]; par.cnt++; const n = `${par.num}.${par.cnt}`;
    act.length = idx + 1; if (a !== b) act.push({ p: b, num: n, cnt: 0 }); return n;
  };
  const wrapW = (a, b) => Math.max(14, Math.floor((Math.abs(px[b] - px[a]) - 26) / 6.9));
  for (const it of spec.items) {
    if (it.msg) {
      const [a, b] = it.msg;
      const num = number(a, b, !!it.ret);
      const label = `${num}: ${it.text}`;
      if (a === b) {
        const lines = wrap(label, Math.floor((gap - 44) / 6.9)), h = Math.max(30, lines.length * 15 + 12), x = px[a] + barW / 2;
        body.push({ k: 'edge', pts: [[x, y], [x + 30, y], [x + 30, y + h - 8], [x + 1, y + h - 8]], arrow: 'solid' });
        body.push({ k: 'text', x: x + 36, y: y + (h - 8) / 2, lines, size: 12, anchor: 'start', w: gap - 46, bg: '#ffffff' });
        touch(a, y - 4); touch(a, y + h - 4);
        y += h + 10;
      } else {
        const lines = wrap(label, wrapW(a, b)), dir = px[b] > px[a] ? 1 : -1, x1 = px[a] + dir * barW / 2, x2 = px[b] - dir * barW / 2;
        const th = lines.length * 15, ay = y + th + 6;
        body.push({ k: 'text', x: (x1 + x2) / 2, y: y + th / 2, lines, size: 12, lh: 15, w: Math.abs(x2 - x1) - 4, bg: '#ffffff' });
        body.push({ k: 'edge', pts: [[x1, ay], [x2, ay]], dash: !!it.ret, arrow: it.ret ? 'open' : 'solid' });
        touch(a, y); touch(a, ay + 8); touch(b, ay - 8); touch(b, ay + 8);
        y = ay + 16;
      }
    } else if (it.note) {
      const ids = Array.isArray(it.note[0]) ? it.note[0] : [it.note[0]];
      const x1 = Math.min(...ids.map((i) => px[i])) - 70, x2 = Math.max(...ids.map((i) => px[i])) + 70;
      const lines = wrap(it.text, Math.floor((x2 - x1 - 16) / 6.1)), h = lines.length * 15 + 14;
      body.push({ k: 'node', shape: 'note', x: x1, y, w: x2 - x1, h, fill: '#ffffff', stroke: '#000', sw: 1, lines, size: 12 });
      y += h + 14;
    } else if (it.frag) { stack.push({ kind: it.frag, y0: y - 2, depth: stack.length, cond: it.cond, ops: [] }); y += 30; }
    else if (it.otherwise) { stack[stack.length - 1].ops.push({ y, cond: it.otherwise }); y += 30; }
    else if (it.end) { const f = stack.pop(); frags.push({ ...f, y1: y - 6 }); y += 14; }
    else if (it.sep) {
      y += 6;
      body.push({ k: 'edge', pts: [[20, y], [W - 20, y]], dash: 'dot', stroke: '#555' });
      body.push({ k: 'text', x: W / 2, y, lines: [it.sep], size: 12, bold: true, italic: true, bg: '#ffffff' });
      y += 34;
    }
  }
  const H = y + 24, ir = [];
  P.forEach((p) => ir.push({ k: 'edge', pts: [[px[p.id], top + headH - 8], [px[p.id], H - 14]], dash: true, stroke: '#000', sw: 1 }));
  P.forEach((p) => {
    const lines = wrap(p.label, Math.floor((gap - 14) / 6.8));
    ir.push({ k: 'node', shape: p.kind, x: px[p.id] - 26, y: top, w: 52, h: iconH, lines, size: 12, lh: 14 });
  });
  P.forEach((p) => {
    const s = p.kind === 'actor' ? [top + headH - 6, H - 14] : span[p.id];
    if (s) ir.push({ k: 'node', shape: 'bar', x: px[p.id] - barW / 2, y: s[0], w: barW, h: Math.max(10, s[1] - s[0]) });
  });
  for (const f of frags) {
    const ix = 22 + f.depth * 10, w = W - ix * 2;
    ir.push({ k: 'node', shape: 'frame', x: ix, y: f.y0, w, h: f.y1 - f.y0, fill: 'none', stroke: '#000', sw: 1.1 });
    ir.push({ k: 'node', shape: 'pent', x: ix, y: f.y0, w: 46, h: 22, fill: '#fff', stroke: '#000', sw: 1.1, lines: [f.kind], size: 12, bold: true });
    ir.push({ k: 'text', x: left + 16, y: f.y0 + 11, lines: [`[${f.cond}]`], size: 12, anchor: 'start' });
    for (const o of f.ops) {
      ir.push({ k: 'edge', pts: [[ix, o.y - 4], [ix + w, o.y - 4]], dash: true, stroke: '#000', sw: 1.1 });
      ir.push({ k: 'text', x: left + 16, y: o.y + 8, lines: [`[${o.cond}]`], size: 12, anchor: 'start' });
    }
  }
  ir.push(...body);
  return { ir, W, H };
}

/* ───────────── Activity (mẫu: hai làn bơi, nét đen, mũi tên hở) ───────────── */
function activity(spec) {
  const colW = spec.colW || 300, rowH = spec.rowH || 96, top = 56;
  const nodes = {};
  for (const nd of spec.nodes) {
    const circ = nd.type === 'start' || nd.type === 'end', dec = nd.type === 'decision';
    const w = dec ? 64 : circ ? 28 : (nd.w || 236);
    const lines = circ ? [] : wrap(nd.text, dec ? 34 : Math.floor((w - 22) / 6.4));
    const h = dec ? 30 : circ ? 28 : Math.max(46, lines.length * 16 + 18);
    nodes[nd.id] = { ...nd, w, h, lines, cx: colW * nd.col + colW / 2 + (nd.dx || 0), cy: top + rowH * nd.row + rowH / 2 + (nd.dy || 0) };
  }
  const anchor = (n, s) => ({ t: [n.cx, n.cy - n.h / 2], b: [n.cx, n.cy + n.h / 2], l: [n.cx - n.w / 2, n.cy], r: [n.cx + n.w / 2, n.cy] }[s]);
  const maxRow = Math.max(...spec.nodes.map((n) => n.row)), H = top + rowH * (maxRow + 1) + 10;
  const W = colW * spec.lanes.reduce((a, l) => a + l.cols, 0);
  const ir = []; let c0 = 0;
  for (const lane of spec.lanes) {
    const x = colW * c0, w = colW * lane.cols;
    ir.push({ k: 'node', shape: 'rect', x, y: 4, w, h: H - 8, fill: 'none', stroke: '#000', sw: 1.2, lines: [lane.label], size: 13, valign: 'top' });
    ir.push({ k: 'edge', pts: [[x, 46], [x + w, 46]], stroke: '#000', sw: 1.2 });
    c0 += lane.cols;
  }
  const nodeIr = [], edgeIr = [];
  for (const n of Object.values(nodes)) {
    const x = n.cx - n.w / 2, y = n.cy - n.h / 2;
    if (n.type === 'start') nodeIr.push({ k: 'node', id: n.id, shape: 'start', x, y, w: 28, h: 28 });
    else if (n.type === 'end') nodeIr.push({ k: 'node', id: n.id, shape: 'end', x, y, w: 30, h: 30 });
    else if (n.type === 'decision') {
      nodeIr.push({ k: 'node', id: n.id, shape: 'diamond', x, y, w: n.w, h: n.h, fill: '#fff' });
      nodeIr.push({ k: 'text', x: n.cx, y: y - 16 - ((n.lines.length - 1) * 15) / 2, lines: n.lines, size: 12.5, lh: 15, w: 260, bg: '#ffffff' });
    } else nodeIr.push({ k: 'node', id: n.id, shape: 'rrect', rx: 14, x, y, w: n.w, h: n.h, fill: '#fff', lines: n.lines, size: 12.5, lh: 16 });
  }
  for (const e of spec.edges) {
    const a = nodes[e.from], b = nodes[e.to], fs = e.fs || 'b', ts = e.ts || 't';
    const s = anchor(a, fs), t = anchor(b, ts);
    const m = e.mode || (s[0] === t[0] || s[1] === t[1] ? 'straight' : 'vhv');
    let pts;
    if (e.via) pts = [s, ...e.via, t];
    else if (m === 'straight') pts = [s, t];
    else if (m === 'hv') pts = [s, [t[0], s[1]], t];
    else if (m === 'vh') pts = [s, [s[0], t[1]], t];
    else if (m === 'hvh') pts = [s, [e.mx ?? (s[0] + t[0]) / 2, s[1]], [e.mx ?? (s[0] + t[0]) / 2, t[1]], t];
    else pts = [s, [s[0], e.my ?? (s[1] + t[1]) / 2], [t[0], e.my ?? (s[1] + t[1]) / 2], t];
    edgeIr.push({ k: 'edge', pts, arrow: 'open', from: e.from, to: e.to, fs, ts });
    if (e.label) {
      const p0 = pts[0], p1 = pts[1], at = e.lab || {};
      const horiz = p1[1] === p0[1];
      const lx = at.x ?? (horiz ? p0[0] + (p1[0] > p0[0] ? 26 : -26) : p0[0] + 8);
      const ly = at.y ?? (horiz ? p0[1] - 11 : p0[1] + (p1[1] > p0[1] ? 14 : -12));
      edgeIr.push({ k: 'text', x: lx, y: ly, lines: [e.label], size: 12, anchor: horiz ? 'middle' : 'start', bg: '#ffffff' });
    }
  }
  return { ir: [...ir, ...nodeIr, ...edgeIr], irSvg: [...ir, ...edgeIr.filter((e) => e.k === 'edge'), ...nodeIr, ...edgeIr.filter((e) => e.k === 'text')], W, H };
}

module.exports = { sequence, activity, toSvg, toDrawio };
