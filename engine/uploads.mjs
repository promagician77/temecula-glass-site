// Completed-job revenue back to the ad platforms.
// Google: offline conversion file (GCLID). Meta: Conversions API events for CRM lead stages.
// The validator is written separately from the builders and checks the documented rules, not the builder's own logic.
import { SIM } from './data.mjs';
import { localMs, toUnix, fmtLocal } from './ledger.mjs';

export const G_NAMES = { qualified: 'Qualified lead', booked: 'Booked job', completed: 'Completed job' };
export const G_HEADER = ['Google Click ID', 'Conversion Name', 'Conversion Time', 'Order ID', 'Conversion Value', 'Conversion Currency'];
export const G_TZ_ROW = 'Parameters:TimeZone=America/Los_Angeles';
export const M_STAGES = ['Qualified', 'Booked', 'Completed'];
const DAY = 864e5;

// ---------------------------------------------------------------- this build
export function googleRows(leads, uploadAt = localMs(SIM.uploadAt)) {
  const rows = [];
  for (const l of leads) {
    if (l.channel !== 'google' || !l.gclid || l.status !== 'qualified') continue;
    const add = (stage, ts, value) => { if (ts && ts <= uploadAt && ts - l.clickTs <= 90 * DAY) rows.push([l.gclid, G_NAMES[stage], fmtLocal(ts), `${l.id}-${stage}`, value ?? '', value != null ? 'USD' : '']); };
    add('qualified', l.qualifiedTs); add('booked', l.bookedTs); add('completed', l.doneTs, l.revenue);
  }
  return rows;
}
export const googleCsv = (rows) => [G_TZ_ROW, G_HEADER.join(','), ...rows.map((r) => r.join(','))].join('\n') + '\n';

// Meta events go up once a day, each day's batch holding the stage changes of that day (Meta rejects event_time older than 7 days).
export function metaBatches(leads, start, days, sourceName = 'Copper Ridge lead ledger') {
  const batches = [];
  for (let d = 0; d <= days; d++) {
    const uploadAt = start + (d + 1) * DAY - 1;
    const data = [];
    for (const l of leads) {
      if (l.channel !== 'meta' || !l.metaLeadId || l.status !== 'qualified') continue;
      for (const [stage, ts, value] of [['Qualified', l.qualifiedTs], ['Booked', l.bookedTs], ['Completed', l.doneTs, l.revenue]]) {
        if (!ts || ts < uploadAt - DAY + 1 || ts > uploadAt) continue;
        data.push({ event_name: stage, event_time: toUnix(ts), action_source: 'system_generated',
          user_data: { lead_id: l.metaLeadId }, custom_data: { event_source: 'crm', lead_event_source: sourceName, ...(value != null ? { value, currency: 'USD' } : {}) },
          _lead_created: toUnix(l.ts) });
      }
    }
    if (data.length) batches.push({ upload_time: toUnix(uploadAt), data });
  }
  return batches;
}

// ---------------------------------------------------------------- a typical first draft, for comparison
// Sends every contact the platforms counted (junk and repeats included), Google times without a time zone,
// one row per lead with no Order ID, and Meta events once a week.
export function naiveGoogleCsv(leads, platformCounts) {
  const rows = leads.filter((l) => l.channel === 'google' && platformCounts(l)).map((l) => [l.gclid, 'Lead', new Date(l.ts).toISOString().slice(0, 16).replace('T', ' '), '', '', '']);
  return [G_HEADER.join(','), ...rows.map((r) => r.join(','))].join('\n') + '\n';
}
export function naiveMetaBatches(leads, start, days) {
  const out = [];
  for (let w = 0; w * 7 <= days; w++) {
    const uploadAt = start + (w + 1) * 7 * DAY;
    const data = leads.filter((l) => l.channel === 'meta' && l.metaLeadId && l.ts >= uploadAt - 7 * DAY && l.ts < uploadAt).flatMap((l) =>
      [['Lead', l.ts], ['Booked', l.bookedTs], ['Completed', l.doneTs]].filter(([, ts]) => ts).map(([name, ts]) => ({ event_name: name, event_time: toUnix(ts), action_source: 'website', user_data: { lead_id: l.metaLeadId }, custom_data: {}, _lead_created: toUnix(l.ts) })));
    if (data.length) out.push({ upload_time: toUnix(uploadAt), data });
  }
  return out;
}

// ---------------------------------------------------------------- independent validator
const TIME_RE = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;
export function validateGoogleCsv(text, { clicks, junk = new Set(), uploadAt = localMs(SIM.uploadAt) }) {
  const errors = []; const lines = text.trim().split(/\r?\n/);
  const err = (line, rule) => errors.push({ line, rule });
  let i = 0;
  if (!/^Parameters:TimeZone=([A-Za-z_]+\/[A-Za-z_]+|[+-]\d{4})$/.test(lines[0])) err(1, 'time zone row missing (times are read as account time)'); else i = 1;
  if (lines[i] !== G_HEADER.join(',')) err(i + 1, 'header differs from the template columns');
  const seenKey = new Set(), seenOrder = new Set();
  for (let j = i + 1; j < lines.length; j++) {
    const [gclid, name, time, order, value, cur] = lines[j].split(',');
    const n = j + 1;
    if (!gclid || !/^[A-Za-z0-9_-]{20,}$/.test(gclid)) { err(n, 'missing or malformed GCLID'); continue; }
    if (junk.has(gclid)) err(n, 'contact the ledger marked as junk or a repeat');
    if (!Object.values(G_NAMES).includes(name)) err(n, `conversion name "${name}" is not a defined action`);
    if (!TIME_RE.test(time || '')) { err(n, 'conversion time not yyyy-MM-dd HH:mm:ss'); continue; }
    const t = localMs(time.replace(' ', 'T')), click = clicks.get(gclid);
    if (click === undefined) err(n, 'GCLID not from this account');
    else { if (t < click) err(n, 'conversion before click'); if (t - click > 90 * DAY) err(n, 'click older than 90 days'); }
    if (t > uploadAt) err(n, 'conversion in the future');
    const key = `${gclid}|${name}|${time}`; if (seenKey.has(key)) err(n, 'duplicate GCLID + name + time'); seenKey.add(key);
    if (!order) err(n, 'no Order ID (cannot be deduplicated or adjusted later)'); else { if (seenOrder.has(order)) err(n, 'Order ID reused'); seenOrder.add(order); }
    if (value !== '' && value !== undefined) { if (!(Number(value) >= 0)) err(n, 'value not a number'); if (cur !== 'USD') err(n, 'value without a currency code'); }
    if (name === G_NAMES.completed && !(Number(value) > 0)) err(n, 'completed job without its revenue');
  }
  return { rows: Math.max(0, lines.length - i - 1), errors };
}

export function validateMetaBatches(batches, { junkLeadIds = new Set() } = {}) {
  const errors = []; let events = 0;
  const err = (b, k, rule) => errors.push({ batch: b, event: k, rule });
  const seen = new Set();
  batches.forEach((b, bi) => b.data.forEach((e, k) => {
    events++;
    if (e.action_source !== 'system_generated') err(bi, k, 'action_source must be system_generated for CRM lead events');
    if (e.custom_data?.event_source !== 'crm') err(bi, k, 'custom_data.event_source must be "crm"');
    if (!e.custom_data?.lead_event_source) err(bi, k, 'lead_event_source (the CRM name) missing');
    if (!/^\d{15,17}$/.test(String(e.user_data?.lead_id ?? ''))) err(bi, k, 'lead_id is not a 15-17 digit Meta lead ID');
    if (!Number.isInteger(e.event_time)) err(bi, k, 'event_time not Unix seconds');
    if (e.event_time > b.upload_time) err(bi, k, 'event_time in the future');
    if (b.upload_time - e.event_time > 7 * 86400) err(bi, k, 'event older than 7 days at upload (rejected)');
    if (e._lead_created && e.event_time < e._lead_created) err(bi, k, 'stage before the lead was created');
    if (!M_STAGES.includes(e.event_name)) err(bi, k, `"${e.event_name}" is not one of the CRM stages`);
    if (junkLeadIds.has(String(e.user_data?.lead_id))) err(bi, k, 'lead the ledger marked as junk');
    if (e.event_name === 'Completed' && !(e.custom_data?.value > 0)) err(bi, k, 'completed job without its revenue');
    const key = `${e.user_data?.lead_id}|${e.event_name}`; if (seen.has(key)) err(bi, k, 'same stage sent twice for one lead'); seen.add(key);
  }));
  return { events, errors };
}

// strip internal fields before handing a payload to Meta
export const metaPayload = (batch) => ({ data: batch.data.map(({ _lead_created, ...e }) => e) });
