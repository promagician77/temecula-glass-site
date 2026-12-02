// No inline scripts or styles (CSP). Widths are set through the CSSOM.
import { plan } from './engine/budget.mjs';
import { META_LEARNING_EVENTS, SERVICES, CHANNELS } from './engine/data.mjs';
import { RSA, META_HOOKS, SCRIPTS, checkText, fill, RULES, voWords } from './engine/creative.mjs';

const $ = (s) => document.querySelector(s);
const el = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v; else e.setAttribute(k, v); } for (const k of kids.flat()) if (k != null && k !== false) e.append(k); return e; };
const usd = (v) => '$' + Math.round(v).toLocaleString('en-US');
const num = (v) => Number(v).toLocaleString('en-US');
const SVC = Object.fromEntries(SERVICES.map((s) => [s.id, s.name]));
const CH = { google: 'Google', meta: 'Meta' };
const unitName = (k) => { const [c, s] = k.split(':'); return `${CH[c]}, ${SVC[s]}`; };
function table(head, rows, numeric = []) {
  return el('table', {}, el('thead', {}, el('tr', {}, head.map((h, i) => el('th', { scope: 'col', class: numeric.includes(i) ? 'n' : '' , text: h })))),
    el('tbody', {}, rows.map((r) => el('tr', {}, r.map((c, i) => (c instanceof Node ? el('td', {}, c) : el('td', { class: numeric.includes(i) ? 'n' : '', text: String(c) })))))));
}

// ---------------------------------------------------------------- tabs
const tabs = [...document.querySelectorAll('[role="tab"]')];
function select(tab, focus = true) {
  for (const t of tabs) { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).hidden = !on; }
  if (focus) tab.focus();
  history.replaceState(null, '', '#' + tab.id.slice(2));
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => select(t));
  t.addEventListener('keydown', (e) => { const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (k === undefined) return; e.preventDefault(); select(tabs[(k + tabs.length) % tabs.length]); });
});
const start = tabs.find((t) => '#' + t.id.slice(2) === location.hash); if (start) select(start, false);

// ---------------------------------------------------------------- tooltip (hover and keyboard focus)
const tip = $('#tip');
function tipOn(e) { const t = e.currentTarget; tip.textContent = t.dataset.tip; tip.hidden = false; const r = t.getBoundingClientRect(); tip.style.left = Math.min(window.innerWidth - 290, Math.max(8, r.left)) + 'px'; tip.style.top = Math.max(8, r.top - tip.offsetHeight - 8) + 'px'; }
const tipOff = () => { tip.hidden = true; };
const withTip = (node, text) => { node.dataset.tip = text; node.tabIndex = 0; node.setAttribute('aria-label', text); node.addEventListener('pointerenter', tipOn); node.addEventListener('pointerleave', tipOff); node.addEventListener('focus', tipOn); node.addEventListener('blur', tipOff); return node; };

// ---------------------------------------------------------------- budget split
function renderBudget() {
  const monthly = +$('#budget').value, st = document.querySelector('input[name="structure"]:checked').value;
  $('#budget-out').textContent = usd(monthly);
  const p = plan(st, monthly);
  const max = Math.max(60, ...p.meta.map((u) => u.leadsPerWeek)) * 1.25;
  const rows = p.meta.map((u) => {
    const bar = el('div', { class: 'bar' }); bar.style.width = (u.leadsPerWeek / max) * 100 + '%';
    const val = el('span', { class: 'bar-val', text: `${u.leadsPerWeek} a week` }); val.style.left = (u.leadsPerWeek / max) * 100 + '%';
    const ref = el('div', { class: 'ref' }); ref.style.left = (META_LEARNING_EVENTS / max) * 100 + '%';
    const track = withTip(el('div', { class: 'bar-track' }, bar, val, ref), `${u.name}: ${usd(u.week)} a week, about ${u.leadsPerWeek} leads a week at the assumed cost per lead; 50 a week would need $${u.neededCpl.toFixed(2)} a lead`);
    return el('div', { class: 'bar-row' }, el('span', {}, u.name, el('small', { text: `${usd(u.week)} a week; 50 would need $${u.neededCpl.toFixed(2)} a lead` })), track);
  });
  const refRow = el('div', { class: 'bar-row' }, el('span'), (() => { const t = el('div', { class: 'bar-track ref-label' }); const l = el('span', { class: 'bar-val', text: '← about 50' }); l.style.left = (META_LEARNING_EVENTS / max) * 100 + '%'; t.append(l); return t; })());
  $('#meta-chart').replaceChildren(...rows, refRow);
  $('#meta-chart').setAttribute('aria-label', `${p.meta.length} Meta ad sets; the most any gets is about ${p.metaMaxLeadsPerWeek} leads a week, against about 50 Meta looks for.`);
  $('#google-table').replaceChildren(table(['Campaign', 'Per month', 'Per week'], p.google.map((u) => [u.name, usd(u.month), usd(u.week)]), [1, 2]));
}
$('#budget').addEventListener('input', renderBudget);
document.querySelectorAll('input[name="structure"]').forEach((r) => r.addEventListener('change', renderBudget));
renderBudget();

// ---------------------------------------------------------------- creative
function renderChecker() {
  const kind = document.querySelector('input[name="kind"]:checked').value, text = $('#copy-in').value;
  const f = checkText(text, kind);
  const limit = { headline: 30, description: 90 }[kind];
  $('#copy-out').replaceChildren(el('span', { class: f.length ? 'flag' : 'ok', text: f.length ? f.map((r) => RULES[r]).join('; ') : 'Passes' }), limit ? ` (${text.length} of ${limit} characters)` : '');
}
$('#copy-in').addEventListener('input', renderChecker);
document.querySelectorAll('input[name="kind"]').forEach((r) => r.addEventListener('change', renderChecker));
renderChecker();
function renderRsa() {
  const city = document.querySelector('input[name="city"]:checked').value;
  $('#rsa').replaceChildren(...RSA.map((a) => el('div', { class: 'ad' }, el('h4', { text: `${SVC[a.service]}  /${a.path.map((p) => fill(p, city)).join('/')}` }),
    el('ul', {}, a.headlines.map((h) => { const t = fill(h, city); return el('li', {}, t, ' ', el('span', { class: 'len', text: `(${t.length}/30)` })); })),
    el('ul', {}, a.descriptions.map((d) => { const t = fill(d, city); return el('li', {}, t, ' ', el('span', { class: 'len', text: `(${t.length}/90)` })); })))));
}
document.querySelectorAll('input[name="city"]').forEach((r) => r.addEventListener('change', renderRsa));
renderRsa();
$('#hooks').replaceChildren(...META_HOOKS.map((h) => el('div', { class: 'ad' }, el('h4', { text: SVC[h.service] }), el('p', { class: 'hook', text: h.hook }), el('p', { text: h.text }))));
$('#scripts').replaceChildren(...SCRIPTS.map((s) => el('div', { class: 'script' }, el('h3', { text: `${s.title} (${s.length} s, ${voWords(s)} words of voiceover)` }), el('p', { text: `Offer: ${s.offer}` }),
  el('div', { class: 'cols' },
    el('div', { class: 'tablewrap', tabindex: '0', role: 'region', 'aria-label': `${s.title}: beats` }, table(['Time', 'Shot', 'Voiceover'], s.beats.map((b) => [`${b.t[0]}-${b.t[1]} s`, b.shot, b.vo]))),
    el('div', { class: 'tablewrap', tabindex: '0', role: 'region', 'aria-label': `${s.title}: shot list` }, table(['Shot', 'Framing', 'Subject', 'Note'], s.shots.map((x) => [x.id, x.framing, x.subject, x.note])))))));

// ---------------------------------------------------------------- results from the test runs
const R = await (await fetch('data/results.json')).json();
{ // ledger
  const t = R.ledger.totals;
  $('#ledger-tiles').replaceChildren(...[[num(t.reported), 'counted as conversions by Google and Meta'], [`${num(t.reportedJunk)} (${Math.round((t.reportedJunk / t.reported) * 100)}%)`, 'of those were junk or repeats'], [num(t.qualified), 'qualified by the ledger'], [num(t.booked), 'booked'], [num(t.completed), 'completed jobs'], [usd(t.revenue), `completed revenue on ${usd(t.spend)} of ads`]]
    .map(([b, s]) => el('div', { class: 'tile' }, el('b', { text: b }), el('span', { text: s }))));
  const rows = R.ledger.rows; const max = Math.max(...rows.map((r) => r.reported)) * 1.2;
  $('#ledger-chart').replaceChildren(...rows.map((r) => {
    const k = `${r.channel}:${r.service}`;
    const mk = (v, cls) => { const b = el('div', { class: `bar ${cls}` }); b.style.width = (v / max) * 100 + '%'; const lab = el('span', { class: 'bar-val', text: String(v) }); lab.style.left = (v / max) * 100 + '%'; return el('div', { class: 'bar-track' }, b, lab); };
    return el('div', { class: 'bar-row' }, el('span', { text: unitName(k) }), withTip(el('div', { class: 'gpair' }, mk(r.reported, ''), mk(r.completed, 'b2')), `${unitName(k)}: ${r.reported} counted by the platform, ${r.completed} completed jobs, ${usd(r.revenue)} revenue on ${usd(r.spend)}`));
  }));
  $('#ledger-chart').setAttribute('aria-label', `For each of ${rows.length} channel and service pairs, conversions counted by the platform against completed jobs. Totals: ${t.reported} counted, ${t.completed} completed.`);
  const renderRank = () => {
    const by = document.querySelector('input[name="rank"]:checked').value;
    const order = by === 'reported' ? R.ledger.byReported : R.ledger.byRevenue;
    const rr = order.map((k, i) => { const r = rows.find((x) => `${x.channel}:${x.service}` === k); return [i + 1, unitName(k), r.costPerReported ? usd(r.costPerReported) : 'n/a', r.costPerCompleted ? usd(r.costPerCompleted) : 'none', `$${r.revenuePerDollar.toFixed(2)}`]; });
    $('#rank-table').replaceChildren(table(['#', 'Channel, service', 'Per counted lead', 'Per completed job', 'Revenue per $1'], rr, [0, 2, 3, 4]));
  };
  document.querySelectorAll('input[name="rank"]').forEach((r) => r.addEventListener('change', renderRank)); renderRank();
  $('#rank-note').textContent = `${unitName(R.ledger.cheapestReported)} is the cheapest lead by the platforms' count and ranks ${R.ledger.cheapestReportedRevenueRank} of ${R.ledger.units} on revenue per ad dollar. ${unitName(R.ledger.bestRevenue)} returns the most per dollar and ranks ${R.ledger.bestRevenueReportedRank} of ${R.ledger.units} on cost per counted lead.`;
  $('#city-table').replaceChildren(table(['City', 'Contacts', 'Qualified', 'Completed', 'Revenue'], R.ledger.cities.map((c) => [c.city, c.contacts, c.qualified, c.completed, usd(c.revenue)]), [1, 2, 3, 4]));
  const NAMES = { spam: 'Spam or bot', solicitor: 'Sales call to the shop', badContact: 'Unreachable phone number', duplicate: 'Same person again within 14 days', existingCustomer: 'Existing customer (warranty, reschedule)', outOfArea: 'Outside the service ZIPs', wrongService: 'Service the shop does not offer' };
  $('#reason-table').replaceChildren(table(['Reason', 'Contacts'], Object.entries(R.ledger.reasons).filter(([k]) => k !== 'qualified').sort((a, b) => b[1] - a[1]).map(([k, v]) => [NAMES[k] || k, v]), [1]));
  $('#sample-table').replaceChildren(table(['Contact', 'Channel', 'Asked for', 'ZIP', 'Call', 'Platform counted it', 'Ledger says', 'Revenue'],
    R.ledger.sample.map((s) => [s.id, CH[s.channel], s.text || '(no text)', s.zip, s.duration ? `${s.duration} s` : 'form', s.counted ? 'yes' : 'no', s.status === 'qualified' ? 'qualified' : NAMES[s.status], s.revenue ? usd(s.revenue) : '']), [7]));
}
{ // uploads
  const u = R.uploads;
  $('#upload-tiles').replaceChildren(...[[num(u.google.rows), `Google rows, ${u.google.errors} errors`], [usd(u.google.revenue), `completed revenue in ${u.google.completed} Google rows`], [num(u.meta.events), `Meta events in ${u.meta.batches} daily batches, ${u.meta.errors} errors`], [`${u.caught} of ${u.planted}`, 'planted file mistakes caught']]
    .map(([b, s]) => el('div', { class: 'tile' }, el('b', { text: b }), el('span', { text: s }))));
  $('#google-sample').textContent = u.googleSample.join('\n');
  $('#meta-sample').textContent = JSON.stringify(u.metaSample, null, 1);
  const naive = [...Object.entries(u.naiveGoogle.byRule).map(([k, v]) => ['Google', k, v]), ...Object.entries(u.naiveMeta.byRule).map(([k, v]) => ['Meta', k, v])];
  $('#naive-table').replaceChildren(table(['File', 'Problem', 'Rows or events'], naive, [2]));
  $('#plant-table').replaceChildren(table(['Planted mistake', 'Caught'], u.plants.map((p) => [p.plant, el('span', { class: p.caught ? 'ok' : 'flag', text: p.caught ? 'caught' : 'missed' })])));
}
document.documentElement.dataset.ready = '1';
