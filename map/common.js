// Shared helpers for the three views of the map, and the shared top bar.
const D = window.MAP_DATA;
const AREA_GROUP = {
  Axioms: ['Axioms', 'var(--c1)'], FreeField: ['Models', 'var(--c2)'], WickField: ['Models', 'var(--c2)'],
  WightmanFunctions: ['Wightman functions', 'var(--c3)'],
  Tube: ['Analyticity', 'var(--c4)'], EdgeOfWedge: ['Analyticity', 'var(--c4)'], Causal: ['Analyticity', 'var(--c4)'], Analyticity: ['Analyticity', 'var(--c4)'],
  OneParticle: ['One particle', 'var(--c5)'], Scattering: ['Scattering', 'var(--c6)'],
  MomentumAnalyticity: ['Momentum-space analyticity', 'var(--c7)'],
  FluxTube: ['Flux tube S-matrix', 'var(--c8)'],
  Regge: ['Regge theory', 'var(--c9)'],
  Strip: ['From an analyticity domain', 'var(--hyp)'], StripDist: ['From an analyticity domain', 'var(--hyp)'], Conditional: ['From an analyticity domain', 'var(--hyp)'],
};
const areaColor = a => (AREA_GROUP[a] || ['', 'var(--muted)'])[1];
const fmt = n => n.toLocaleString('en-GB');
const short = n => n.replace(/^SMatrix\./, '');

function stampText() {
  const m = D.meta;
  return `Data read from the Lean sources at ${m.generated}; Lean's reference index from the build of ${m.indexSnapshot}. ` +
    `The whole library: ${fmt(m.files)} files · ${fmt(m.lines)} lines · ${fmt(m.theorems)} theorems · ${fmt(m.inRootFiles)} files in the lab's main build, ${fmt(m.mapInRootFiles ?? m.inRootFiles)} of them placed on the ladders so far · ` +
    `${m.sorryFiles ? m.sorryFiles + ' with an open step (sorry)' : 'no file with an open step (sorry)'} · ${m.axiomDecls ? m.axiomDecls + ' axiom declarations' : 'no axiom declarations'}.`;
}

function chipsFor(h) {
  const c = [];
  c.push('<span class="chip ok">compiles</span>');
  if (h.reviewed) c.push('<span class="chip ok">statement reviewed against the written one</span>');
  else c.push('<span class="chip muted">no statement review found</span>');
  if (h.inRoot) c.push('<span class="chip ok">in the lab\'s main build</span>');
  else c.push('<span class="chip muted">' + (h.ladder === 'J' ? 'not yet in the main build' : 'being written, not yet in the main build') + '</span>');
  if (h.ladder === 'B') c.push('<span class="chip hyp">from stated hypotheses</span>');
  if (h.ladder === 'A') c.push('<span class="chip ok">from the axioms</span>');
  if (h.ladder === 'bridge') c.push('<span class="chip bridge">bridge between the first two ladders</span>');
  return '<div class="chips">' + c.join('') + '</div>';
}

function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

function renderHeadline(el, h) {
  el.innerHTML = `
    <p class="kicker">Theorem</p>
    <h2>${esc(h.title)}</h2>
    <p class="words">${h.plain}</p>
    <div class="eq">\\[${h.tex}\\]</div>
    ${h.reading ? '<p class="src">How each hypothesis reads:</p><table class="guide">' + h.reading.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${v}</td></tr>`).join('') + '</table>' : ''}
    ${chipsFor(h)}
    <div class="src">Words: ${esc(h.source)}</div>
    <details><summary>Show the Lean statement</summary>
      <pre>${esc(h.lean)}</pre>
      <p class="src">It rests on at least ${fmt(h.cone)} other statements of the library.</p>
    </details>`;
  if (window.renderMathInElement) renderMathInElement(el, { delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }] });
}

// ---- shared top bar: logo, the three views, guide, light/dark ----
const LOGO = `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
  <path d="M3 9l8.5 4.6M3 23l8.5-4.6M29 6l-8.6 7.3M29 26l-8.6-7.3M16 3.5v6.3"/>
  <circle cx="16" cy="16" r="5.2" fill="currentColor" fill-opacity=".18"/></svg>`;
(function () {
  if (/dark/.test(location.hash)) document.documentElement.dataset.theme = 'dark';
  document.addEventListener('DOMContentLoaded', () => {
    const inMap = /\/map\//.test(location.pathname), cfg = window.SITE || {};
    const home = cfg.home ?? (inMap ? '../' : 'home.html'), lean = cfg.lean ?? (inMap ? '../lean/' : 'lean.html');
    const mb = cfg.mapBase ?? '', first = mb + (cfg.first ?? (inMap ? 'index.html' : 'ladders.html'));
    const tabs = cfg.tabs ?? [[lean, 'The project'], [first, 'Ladders'], [mb + 'constellation.html', 'Constellation'], [mb + 'tree.html', 'What a theorem rests on']];
    const norm = u => { const x = new URL(u, location.href); return x.origin === location.origin && !u.startsWith('#') ? x.pathname.replace(/index\.html$/, '') : null; };
    const bar = document.createElement('div'); bar.className = 'topbar';
    bar.innerHTML = `<a class="brand" href="${home}">${LOGO}<span>The S-matrix Bootstrap</span></a>` +
      `<nav class="tabs">${tabs.map(([h, l]) => `<a href="${h}"${norm(h) !== null && norm(h) === norm(location.href) ? ' class="on"' : ''}>${l}</a>`).join('')}</nav>` +
      `<span class="spacer"></span>` + (cfg.noGuide ? '' : `<a class="ghost" href="${cfg.guide ?? lean + '#guide'}">First visit? <b>Guide →</b></a>`);
    const b = document.createElement('button'); b.className = 'theme';
    const cur = () => document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const label = () => b.textContent = cur() === 'dark' ? '☀ Light' : '☾ Dark';
    b.onclick = () => { document.documentElement.dataset.theme = cur() === 'dark' ? 'light' : 'dark'; label(); };
    label(); bar.appendChild(b);
    const anchor = document.querySelector('.draftbar');
    if (anchor) anchor.after(bar); else document.body.prepend(bar);
  });
})();

// ---- rungs shared by the views ----
const RUNG_NAME = { A1: 'Space-time', A2: 'The axioms', A3: 'Models', A4: 'Wightman functions', A5: 'Analyticity, PCT',
  A6: 'One particle', A7: 'Haag–Ruelle scattering', A8: 'S(θ) in 1+1', A9: 'Momentum-space analyticity',
  F1: 'Wedge-local theories', F2: 'Asymptotic fields', F3: 'Two waves', F4: 'Hardy space', F5: 'Wedge operators', F6: 'Chiral current', F7: 'Flux-tube bound', B1: 'The strip', B2: 'Distributions', B3: 'Second sheet', B4: 'Two sheets', B5: 'Elastic classification', B6: 'Thresholds', B10: 'N thresholds' };
function rungOfFile(m, v) {
  if (v && v.rung) return v.rung;
  const f = m.split('.').pop();
  const R8 = ['TwoBody', 'Multiplier', 'Reduction', 'SFunction', 'Elastic', 'Bridge', 'ForwardForm', 'ForwardFormTranslation'];
  const BY = { Structures: 'B3', Reflection: 'B3', SecondSheet: 'B3', SheetComplements: 'B3', TwoSheets: 'B4', TwoSheetsComplements: 'B4', WindowTwoSheets: 'B6', Turns: 'B6',
    Blaschke: 'B5', BlaschkeComplements: 'B5', PurelyElastic: 'B5', PurelyElasticComplements: 'B5', ElasticClassification: 'B5', ElasticComplements: 'B5', StripHarmonic: 'B5', StripHarmonicComplements: 'B5', FiniteDivisorUsed: 'B5', ManyThresholds: 'B10' };
  switch (v.area) {
    case 'Axioms': return ['Minkowski', 'Boost'].includes(f) ? 'A1' : 'A2';
    case 'FreeField': case 'WickField': return 'A3';
    case 'WightmanFunctions': return 'A4';
    case 'Tube': case 'Analyticity': return 'A5';
    case 'Causal': return 'A9';
    case 'OneParticle': return 'A6';
    case 'Scattering': return R8.includes(f) ? 'A8' : 'A7';
    case 'EdgeOfWedge': return 'A9';
    case 'Strip': return 'B1';
    case 'StripDist': return 'B2';
    case 'Conditional': return BY[f] || 'B6';
  }
}

// ---- a small picture of the ladders, drawn from the statuses in stats.js (front page and project page) ----
function miniLadders(svg, o) {
  const S = window.MAP_STATS; if (!S || !svg || !S.ladders) return;
  o = Object.assign({ w: 300, h: 120, mx: 8, gap: 14, top: 8, bottom: 8, maxStep: 12.5, labels: false, bridge: 3 }, o || {});
  const NS = 'http://www.w3.org/2000/svg';
  const col = { done: 'var(--done)', rev: '#4b93a8', built: '#6fae8f', part: 'var(--part)', todo: 'var(--todo)' };
  const mk = (tag, a, text) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (text != null) e.textContent = text; svg.appendChild(e); return e; };
  const L = Object.entries(S.ladders), n = L.length;
  // steps 1–9 of the second ladder are one entry in stats.js; the map draws them as six boxes
  const tall = (k, i) => (k === 'B' && i === 0) ? 6 : 1;
  const levels = L.map(([k, l]) => l.rungs.reduce((s, r, i) => s + tall(k, i), 0));
  const cw = (o.w - 2 * o.mx - (n - 1) * o.gap) / n;
  const step = Math.min((o.h - o.top - o.bottom) / Math.max(...levels, 1), o.maxStep), rh = step * 0.7, base = o.h - o.bottom;
  const x0 = j => o.mx + j * (cw + o.gap), mid = lev => base - lev * step - rh / 2 - (step - rh);
  L.forEach(([k, l], j) => {
    const top = base - levels[j] * step - 4;
    [x0(j), x0(j) + cw].forEach(x => mk('line', { x1: x, y1: base + 4, x2: x, y2: top, stroke: 'var(--muted)', 'stroke-opacity': .6, 'stroke-width': o.w > 400 ? 3 : 2.5, 'stroke-linecap': 'round' }));
    let lev = 0;
    l.rungs.forEach((r, i) => { const t = tall(k, i);
      mk('rect', { x: x0(j) + 4, y: base - (lev + t) * step + (step - rh), width: cw - 8, height: t * step - (step - rh), rx: o.w > 400 ? 3 : 2, fill: col[r[2]] || col.todo });
      lev += t; });
    if (o.labels && l.title) {
      const words = l.title.split(' '), lines = ['']; words.forEach(w => { if ((lines[lines.length - 1] + ' ' + w).trim().length > 18 && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + w).trim(); });
      lines.forEach((s, q) => mk('text', { x: x0(j) + cw / 2, y: base + 22 + q * 14, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700, fill: 'currentColor' }, s));
    }
  });
  // the bridge: from step 8 of the first ladder to the classification, the fifth box of the second
  const a = L.findIndex(([k]) => k === 'A'), b = L.findIndex(([k]) => k === 'B');
  if (a >= 0 && b === a + 1) { const xa = x0(a) + cw, xb = x0(b), ya = mid(7), yb = mid(4);
    mk('path', { d: `M${xa} ${ya} Q${(xa + xb) / 2} ${Math.max(ya, yb) + step * 0.9} ${xb} ${yb}`, fill: 'none', stroke: 'var(--bridge)', 'stroke-width': o.bridge, 'stroke-linecap': 'round' }); }
}

// ---- the headline theorems as short buttons, grouped by ladder (constellation and tree) ----
const HEAD_SHORT = {"SMatrix.FreeField.exists_isWightman_one": "the axioms have a model", "SMatrix.Analyticity.pctTheoremOne_of_bundles": "PCT", "SMatrix.Scattering.norm_sFun_le": "|S| ≤ 1", "SMatrix.Strip.coupling_bound_of_mass": "coupling bound", "SMatrix.Conditional.elastic_classification_of_crossing": "classification", "SMatrix.Massless.flux_tube_bound": "γ₃ ≥ −1/768", "SMatrix.StripHalfPlane.halfPlane_theorem": "wedge operators", "SMatrix.ChiralScattering.chiralTriple_complete_trivialScattering_positiveEnergy_hasWaves_not_comm": "free chiral current", "SMatrix.LegFullStripHeadline.exists_differentiableOn_strip_cutoffCurrentVector": "analytic in a strip", "SMatrix.NParticleStates.exists_tendsto_scatApproxN_of_hasResidue": "n-particle states", "SMatrix.WedgeTwistTorus.coe_scatteringIso_twistedTorus": "a model with S ≠ 1", "SMatrix.Regge.Carlson.carlson_eqOn_zero": "Carlson's theorem", "SMatrix.Regge.Legendre.hasSum_legendreP_mul_neumannQ": "Heine's expansion", "SMatrix.Scattering.unitarityBoundOn_of_isBoundaryAmplitude": "the bridge"};
const LADDER_TITLE = k => (D.ladders[k] || { title: '' }).title;
function headButtons(lead) {
  const G = [['A', LADDER_TITLE('A')], ['bridge', ''], ['B', LADDER_TITLE('B')], ['F', LADDER_TITLE('F')], ['J', LADDER_TITLE('J')]];
  return `<span class="lead">${lead}</span>` + G.map(([k, t]) => {
    const hs = D.headlines.map((h, i) => [h, i]).filter(([h]) => h.ladder === k);
    return hs.length ? `<span class="pg">${t ? `<span class="pt">${esc(t)}</span>` : ''}` + hs.map(([h, i]) => `<button class="pill" data-i="${i}" title="${esc(h.title)}">${esc(HEAD_SHORT[h.name] || h.title)}</button>`).join('') + '</span>' : '';
  }).join('');
}
// the full name of a rung: the ladder, the number and the title
function rungFull(k) {
  if (!k) return '';
  const L = D.ladders[k[0]], n = k.slice(1), r = L && L.rungs.find(x => x[0] === n);
  if (r) return `${L.title}, rung ${n}: ${r[1]}`;
  return (L ? L.title + ': ' : '') + (RUNG_NAME[k] || '');
}
