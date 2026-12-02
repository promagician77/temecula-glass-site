// Lead ledger: seeded 90-day simulation of a fictional shop's ad leads, a rule-based qualifier that only reads
// what a shop can observe, and two views of the same leads: what the ad platforms count, and what the ledger counts.
import { SERVICES, CITIES, OUT_OF_AREA_ZIPS, CHANNELS, JUNK, DUPLICATE_RATE, DONE_RATE, SIM, ADAS_PRICE, GOOGLE_CALL_SECONDS } from './data.mjs';
import { plan } from './budget.mjs';

export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const HOUR = 3600e3, DAY = 24 * HOUR, MIN = 60e3;
// Times are Los Angeles wall-clock, stored as ms on a UTC-based clock ("local ms"). toUnix converts to real epoch seconds.
export const localMs = (iso) => Date.parse(iso + (iso.length === 10 ? 'T00:00:00' : '') + 'Z');
const DST_END = localMs('2026-11-01T02:00:00');
export const toUnix = (lms) => Math.floor((lms + (lms < DST_END ? 7 : 8) * HOUR) / 1000);
export const fmtLocal = (lms) => new Date(lms).toISOString().slice(0, 19).replace('T', ' ');

// ---------------------------------------------------------------- observable-only qualification rules
const SERVICE_WORDS = { windshield: /windshield|windscreen|chip|crack|glass/i, adas: /adas|calibrat|lane|camera/i, tint: /\btint/i, ppf: /ppf|paint protection|clear bra|film on (the )?hood/i, ceramic: /ceramic|coating/i };
const WRONG = /home|house|residential|office|brake|oil change|mechanic|tires?\b|wrap the whole|detail only/i;
const SOLICITOR = /marketing services|google listing|seo|merchant services|business funding|lead gen/i;
const SPAM_TEXT = /https?:\/\/|crypto|backlinks/i;
const SERVICE_ZIPS = new Set(CITIES.flatMap((c) => c.zips));
export const normPhone = (p) => String(p || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
export const validPhone = (p) => { const d = normPhone(p); return d.length === 10 && /^[2-9]\d{2}[2-9]\d{6}$/.test(d) && !/^\d{3}555\d{4}$/.test(d); };

// Returns { status: 'qualified' | reason }. Order matters: the first rule that fires names the reason.
export function qualify(lead, seen) {
  if (lead.honeypot || SPAM_TEXT.test(lead.text || '') || (lead.type === 'call' && lead.spamScore >= 0.9)) return 'spam';
  if (lead.type === 'call' && SOLICITOR.test(lead.text || '')) return 'solicitor';
  if (!validPhone(lead.phone)) return 'badContact';
  const prev = seen.get(normPhone(lead.phone));
  if (prev !== undefined && lead.ts - prev <= 14 * DAY) return 'duplicate';
  if (lead.crm === 'warranty' || lead.crm === 'reschedule') return 'existingCustomer';
  if (!SERVICE_ZIPS.has(lead.zip)) return 'outOfArea';
  if (WRONG.test(lead.text || '') || !Object.values(SERVICE_WORDS).some((r) => r.test(lead.text || ''))) return 'wrongService';
  return 'qualified';
}
export const cityOfZip = (zip) => (CITIES.find((c) => c.zips.includes(zip)) || {}).id || null;

// The platform's own count: Google counts every tracked form submit and website calls over 60 s; Meta counts every instant-form lead.
export function platformCounts(lead) {
  if (lead.channel === 'google') return lead.type === 'form' || (lead.type === 'call' && lead.duration >= GOOGLE_CALL_SECONDS);
  return lead.type === 'form';
}

// ---------------------------------------------------------------- simulation
const TEXT = {
  windshield: ['Crack across the windshield, 2021 RAV4', 'Rock chip on windshield, can you fix today?', 'Need windshield replaced, insurance claim'],
  adas: ['Lane assist warning after new windshield, need calibration', 'ADAS calibration for 2023 CR-V camera'],
  tint: ['Tint quote for 2024 Model 3', 'Window tint on rear windows, ceramic film', 'How much to tint a Tacoma?'],
  ppf: ['Full front PPF on a new Mustang', 'Paint protection film price for hood and fenders'],
  ceramic: ['Ceramic coating for a new truck', 'Ceramic coating plus tint package price'],
  wrong: ['Tint for my home windows', 'Do you do brake jobs?', 'Need an oil change', 'Residential window film quote'],
  solicitor: ['Hi, calling about your Google listing', 'We offer merchant services for your shop', 'Marketing services for auto shops'],
  spam: ['Get backlinks https://x.example', 'crypto offer'],
};
// a time inside shop hours (8:00-16:00) on the day of t
const shopHour = (t, r) => t - (t % DAY) + Math.floor((8 + r() * 8) * HOUR);
function poisson(r, mean) { const L = Math.exp(-mean); let k = 0, p = 1; do { k++; p *= r(); } while (p > L); return k - 1; }
const pick = (r, a) => a[Math.floor(r() * a.length)];
const between = (r, [a, b]) => a + r() * (b - a);
const ID = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';

export function simulate({ seed = SIM.seed, monthly = SIM.budget, days = SIM.days } = {}) {
  const r = rng(seed);
  const start = localMs(SIM.start);
  const svc = Object.fromEntries(SERVICES.map((s) => [s.id, s]));
  const units = plan('pooled', monthly);
  const leads = []; const people = []; let n = 0;
  const phone = () => `951${2 + Math.floor(r() * 8)}${String(Math.floor(r() * 1e8)).padStart(8, '0').slice(0, 6)}`;
  for (let d = 0; d < days; d++) {
    for (const ch of CHANNELS) {
      for (const u of units[ch.id]) {
        const wsum = u.services.reduce((a, id) => a + svc[id].weight, 0);
        for (const sid of u.services) {
          const daySpend = (u.month * (svc[sid].weight / wsum)) / (365 / 12);
          const count = poisson(r, daySpend / ch.cpl[sid]);
          for (let k = 0; k < count; k++) {
            const type = r() < ch.mix.form ? 'form' : 'call';
            const ts = start + d * DAY + Math.floor(between(r, [7, 21]) * HOUR);
            const city = r() < CITIES[0].share ? CITIES[0] : CITIES[1];
            const L = { id: `L${String(++n).padStart(5, '0')}`, channel: ch.id, unit: u.id, service: sid, type, ts, zip: pick(r, city.zips), phone: phone(), text: pick(r, TEXT[sid]), honeypot: false, spamScore: r() * 0.5, crm: null, truth: 'qualified' };
            L.clickTs = ts - Math.floor(between(r, type === 'form' ? [1, 40] : [1, 20]) * MIN);
            if (ch.id === 'google') L.gclid = 'Cj0K' + Array.from({ length: 36 }, () => ID[Math.floor(r() * ID.length)]).join('');
            if (ch.id === 'meta' && type === 'form') L.metaLeadId = String(1e15 + Math.floor(r() * 9e15));
            // junk, by channel rates
            const J = JUNK[ch.id]; let x = r();
            for (const [kind, p] of Object.entries(J)) { if (x < p) { L.truth = kind; break; } x -= p; }
            if (L.truth === 'spam') { if (type === 'form') L.honeypot = true; else L.spamScore = 0.9 + r() * 0.1; L.text = type === 'form' ? pick(r, TEXT.spam) : ''; }
            if (L.truth === 'solicitor') { L.type = 'call'; L.text = pick(r, TEXT.solicitor); }
            if (L.truth === 'badContact') { L.type = 'form'; L.phone = pick(r, ['9515550142', '95155501', '1234567890']); }
            if (L.truth === 'outOfArea') L.zip = pick(r, OUT_OF_AREA_ZIPS);
            if (L.truth === 'wrongService') L.text = pick(r, TEXT.wrong);
            if (L.truth === 'existingCustomer') { L.type = 'call'; L.crm = r() < 0.5 ? 'warranty' : 'reschedule'; }
            if (L.type === 'call' && ch.id === 'meta') { delete L.metaLeadId; }
            if (L.type === 'form' && ch.id === 'meta' && !L.metaLeadId) L.metaLeadId = String(1e15 + Math.floor(r() * 9e15));
            L.duration = L.type === 'call' ? Math.round(between(r, { qualified: r() < 0.15 ? [35, 75] : [75, 420], spam: [3, 40], solicitor: [45, 240], wrongService: [30, 150], outOfArea: [40, 200], existingCustomer: [60, 300] }[L.truth] || [30, 120])) : null;
            leads.push(L);
            if (L.truth === 'qualified') people.push(L);
            // the same person contacts again within 14 days (a second form, or a call after the form)
            if (r() < DUPLICATE_RATE) {
              const D = { ...L, id: `L${String(++n).padStart(5, '0')}`, type: r() < 0.5 ? 'call' : 'form', ts: L.ts + Math.floor(between(r, [0.1, 13]) * DAY), truth: ['spam', 'solicitor', 'badContact'].includes(L.truth) ? L.truth : 'duplicate', dupOf: L.id };
              D.clickTs = D.ts - 5 * MIN;
              if (D.truth === 'solicitor' || D.truth === 'badContact') D.type = L.type;
              if (D.type === 'call') { D.duration = Math.round(between(r, [30, 200])); delete D.metaLeadId; D.honeypot = false; if (D.truth === 'spam') D.spamScore = 0.95; }
              else { if (D.truth === 'spam') D.honeypot = true; if (ch.id === 'meta') D.metaLeadId = String(1e15 + Math.floor(r() * 9e15)); }
              if (ch.id === 'google') D.gclid = 'Cj0K' + Array.from({ length: 36 }, () => ID[Math.floor(r() * ID.length)]).join('');
              if (D.ts < start + days * DAY) leads.push(D);
            }
          }
        }
      }
    }
  }
  leads.sort((a, b) => a.ts - b.ts || a.id.localeCompare(b.id));
  // the qualifier runs in time order with the phones it has seen
  const seen = new Map();
  for (const L of leads) { L.status = qualify(L, seen); if (validPhone(L.phone) && !seen.has(normPhone(L.phone))) seen.set(normPhone(L.phone), L.ts); }
  // downstream: qualified -> booked -> completed, from the shop's booking system
  const uploadAt = localMs(SIM.uploadAt);
  for (const L of leads) {
    if (L.status !== 'qualified') continue;
    const s = svc[L.service];
    L.qualifiedTs = L.ts + Math.floor(between(r, [0.5, 3]) * HOUR);
    if (r() < s.book * CHANNELS.find((c) => c.id === L.channel).intent) {
      L.bookedTs = Math.max(L.qualifiedTs + HOUR, shopHour(L.ts + Math.floor(between(r, s.bookLag)) * DAY, r));
      if (r() < DONE_RATE) {
        L.doneTs = Math.max(L.bookedTs + 2 * HOUR, shopHour(L.bookedTs + Math.floor(between(r, s.doneLag)) * DAY, r) + 4 * HOUR);
        L.revenue = Math.round(between(r, s.price));
        if (s.adasAttach && r() < s.adasAttach) { L.adasAdded = Math.round(between(r, ADAS_PRICE)); L.revenue += L.adasAdded; }
        if (L.doneTs > uploadAt) { delete L.doneTs; delete L.revenue; delete L.adasAdded; L.open = true; }
      }
      if (L.bookedTs > uploadAt) { delete L.bookedTs; L.open = true; }
    }
  }
  return { leads, units, monthly, start, days, uploadAt };
}

// ---------------------------------------------------------------- the two views
export function summarize(sim) {
  const { leads, units, days } = sim;
  const months = days / (365 / 12);
  const spend = {};
  for (const ch of CHANNELS) for (const u of units[ch.id]) {
    const wsum = u.services.reduce((a, id) => a + SERVICES.find((s) => s.id === id).weight, 0);
    for (const id of u.services) spend[`${ch.id}:${id}`] = Math.round(u.month * months * (SERVICES.find((s) => s.id === id).weight / wsum));
  }
  const rows = Object.keys(spend).map((key) => {
    const [channel, service] = key.split(':');
    const ls = leads.filter((l) => l.channel === channel && l.service === service);
    const reported = ls.filter(platformCounts).length, qualified = ls.filter((l) => l.status === 'qualified').length;
    const booked = ls.filter((l) => l.bookedTs).length, completed = ls.filter((l) => l.doneTs).length;
    const revenue = ls.reduce((a, l) => a + (l.revenue || 0), 0);
    return { channel, service, spend: spend[key], contacts: ls.length, reported, qualified, booked, completed, revenue,
      costPerReported: reported ? Math.round(spend[key] / reported) : null, costPerCompleted: completed ? Math.round(spend[key] / completed) : null,
      revenuePerDollar: Math.round((revenue / spend[key]) * 100) / 100 };
  });
  const rank = (arr, f, asc) => [...arr].sort((a, b) => (asc ? f(a) - f(b) : f(b) - f(a))).map((x) => `${x.channel}:${x.service}`);
  const byReported = rank(rows, (x) => x.costPerReported ?? 1e9, true), byRevenue = rank(rows, (x) => x.revenuePerDollar, false);
  const reasons = {}; for (const l of leads) reasons[l.status] = (reasons[l.status] || 0) + 1;
  const reportedJunk = leads.filter((l) => platformCounts(l) && l.status !== 'qualified').length;
  const cities = CITIES.map((c) => {
    const ls = leads.filter((l) => cityOfZip(l.zip) === c.id);
    return { city: c.name, contacts: ls.length, qualified: ls.filter((l) => l.status === 'qualified').length, completed: ls.filter((l) => l.doneTs).length, revenue: ls.reduce((a, l) => a + (l.revenue || 0), 0) };
  });
  const tot = (f) => rows.reduce((a, x) => a + x[f], 0);
  return {
    totals: { spend: tot('spend'), contacts: leads.length, reported: tot('reported'), reportedJunk, qualified: tot('qualified'), booked: tot('booked'), completed: tot('completed'), revenue: tot('revenue'),
      adasAdded: leads.filter((l) => l.adasAdded).length, open: leads.filter((l) => l.open).length },
    rows, reasons, cities, byReported, byRevenue,
    cheapestReported: byReported[0], cheapestReportedRevenueRank: byRevenue.indexOf(byReported[0]) + 1, bestRevenue: byRevenue[0], bestRevenueReportedRank: byReported.indexOf(byRevenue[0]) + 1, units: rows.length,
  };
}
