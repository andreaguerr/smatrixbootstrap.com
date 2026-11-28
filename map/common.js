// Shared helpers for the three views of the map.
const D = window.MAP_DATA;
const AREA_GROUP = {
  Axioms: ['Axioms', 'var(--a1)'], FreeField: ['Models', 'var(--a2)'], WickField: ['Models', 'var(--a2)'],
  WightmanFunctions: ['Wightman functions', 'var(--a3)'],
  Tube: ['Analyticity', 'var(--a4)'], EdgeOfWedge: ['Analyticity', 'var(--a4)'], Causal: ['Analyticity', 'var(--a4)'], Analyticity: ['Analyticity', 'var(--a4)'],
  OneParticle: ['One particle', 'var(--a5)'], Scattering: ['Scattering', 'var(--a6)'],
  Strip: ['Second line (from hypotheses)', 'var(--hyp)'], StripDist: ['Second line (from hypotheses)', 'var(--hyp)'], Conditional: ['Second line (from hypotheses)', 'var(--hyp)'],
};
const areaColor = a => (AREA_GROUP[a] || ['', 'var(--muted)'])[1];
const fmt = n => n.toLocaleString('en-GB');
const short = n => n.replace(/^SMatrix\./, '');

function stampText() {
  const m = D.meta;
  return `Data read from the Lean sources at ${m.generated}; Lean's reference index from the build of ${m.indexSnapshot}. ` +
    `${fmt(m.files)} files · ${fmt(m.lines)} lines · ${fmt(m.theorems)} theorems · ${m.inRootFiles} files in the lab's main build · ` +
    `${m.sorryFiles} file with an open step (sorry) · ${m.axiomDecls ? m.axiomDecls + ' axiom declarations' : 'no axiom declarations'}.`;
}

function chipsFor(h) {
  const c = [];
  c.push('<span class="chip ok">compiles</span>');
  if (h.reviewed) c.push('<span class="chip ok">statement reviewed against the written one</span>');
  else c.push('<span class="chip muted">no statement review found</span>');
  if (h.inRoot) c.push('<span class="chip ok">in the lab\'s main build</span>');
  else c.push('<span class="chip muted">being written, not yet in the main build</span>');
  if (h.ladder === 'B') c.push('<span class="chip hyp">from stated hypotheses (second line)</span>');
  if (h.ladder === 'A') c.push('<span class="chip ok">from the axioms</span>');
  if (h.ladder === 'bridge') c.push('<span class="chip bridge">bridge between the two lines</span>');
  return '<div class="chips">' + c.join('') + '</div>';
}

function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

function renderHeadline(el, h) {
  const areas = Object.entries(h.coneAreas).sort((a, b) => b[1] - a[1]).map(([a, n]) => `${a} ${n}`).join(', ');
  el.innerHTML = `
    <p class="kicker">Theorem</p>
    <h2>${esc(h.title)}</h2>
    <p class="words">${h.plain}</p>
    <div class="eq">\\[${h.tex}\\]</div>
    ${h.reading ? '<p class="src">How each hypothesis reads:</p><table class="guide">' + h.reading.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${v}</td></tr>`).join('') + '</table>' : ''}
    ${chipsFor(h)}
    <div class="src ${h.source.startsWith('DRAFT') ? 'draft' : ''}">Words: ${esc(h.source)}</div>
    <details><summary>Show the Lean statement</summary>
      <pre>${esc(h.lean)}</pre>
      <div class="src">${esc(short(h.name))} · file ${esc(h.module.replace(/\./g, '/'))}.lean</div>
      <p class="src">Cites, directly or through other statements, at least ${fmt(h.cone)} declarations of the library (${areas}), counted from Lean's own reference index. A lower bound: what automation such as simp pulls in is not recorded there.</p>
    </details>`;
  if (window.renderMathInElement) renderMathInElement(el, { delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }] });
}

// light / dark switch (button in the header; #dark in the address also works)
(function () {
  if (/dark/.test(location.hash)) document.documentElement.dataset.theme = 'dark';
  document.addEventListener('DOMContentLoaded', () => {
    const nav = document.querySelector('nav.sketches'); if (!nav) return;
    const b = document.createElement('button'); b.className = 'theme';
    const cur = () => document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const label = () => b.textContent = cur() === 'dark' ? '☀ light' : '☾ dark';
    b.onclick = () => { document.documentElement.dataset.theme = cur() === 'dark' ? 'light' : 'dark'; label(); };
    label(); nav.appendChild(b);
  });
})();

// ---- rungs shared by the views ----
const RUNG_NAME = { A1: 'Space-time', A2: 'The axioms', A3: 'Models', A4: 'Wightman functions', A5: 'Analyticity, PCT',
  A6: 'One particle', A7: 'Haag–Ruelle scattering', A8: 'S(θ) in 1+1', A9: 'Momentum-space analyticity',
  B1: 'The strip', B2: 'Distributions', B3: 'Second sheet', B4: 'Two sheets', B5: 'Elastic classification', B6: 'Thresholds', B10: 'N thresholds' };
function rungOfFile(m, v) {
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
