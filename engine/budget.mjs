// Budget split: what each campaign / ad set gets per week, under two structures.
import { SERVICES, CITIES, CHANNELS, WEEKS_PER_MONTH, META_LEARNING_EVENTS } from './data.mjs';

const round2 = (v) => Math.round(v * 100) / 100;

// The arithmetic in the hook: total budget split into N ad sets -> cost per result needed for 50 a week.
export function neededCostPerResult(monthly, units, events = META_LEARNING_EVENTS) {
  return round2(monthly / units / WEEKS_PER_MONTH / events);
}

// "split": one campaign per service x city on each platform (the brief's wording, taken literally).
// "pooled": Google by service group, both cities targeted; Meta two ad sets; city reported from the lead, not the campaign.
export const STRUCTURES = {
  split: {
    label: 'One per service and city',
    google: SERVICES.flatMap((s) => CITIES.map((c) => ({ id: `g-${s.id}-${c.id}`, name: `${s.name}, ${c.name}`, services: [s.id], cityShare: c.share }))),
    meta: SERVICES.flatMap((s) => CITIES.map((c) => ({ id: `m-${s.id}-${c.id}`, name: `${s.name}, ${c.name}`, services: [s.id], cityShare: c.share }))),
  },
  pooled: {
    label: 'By service group, both cities',
    google: [
      { id: 'g-glass', name: 'Glass + ADAS (both cities)', services: ['windshield', 'adas'] },
      { id: 'g-tint', name: 'Tint (both cities)', services: ['tint'] },
      { id: 'g-protect', name: 'PPF + ceramic (both cities)', services: ['ppf', 'ceramic'] },
    ],
    meta: [
      { id: 'm-glass', name: 'Glass + ADAS (both cities)', services: ['windshield', 'adas'] },
      { id: 'm-appearance', name: 'Tint, PPF, ceramic (both cities)', services: ['tint', 'ppf', 'ceramic'] },
    ],
  },
};

export function plan(structureId, monthly) {
  const st = STRUCTURES[structureId];
  const svc = Object.fromEntries(SERVICES.map((s) => [s.id, s]));
  const out = {};
  for (const ch of CHANNELS) {
    const chBudget = monthly * ch.share;
    out[ch.id] = st[ch.id].map((u) => {
      const w = u.services.reduce((a, id) => a + svc[id].weight, 0) * (u.cityShare ?? 1);
      const month = chBudget * w;
      const week = month / WEEKS_PER_MONTH;
      // expected leads a week from the assumed cost per lead (weighted across the unit's services)
      const leads = u.services.reduce((a, id) => a + (week * (svc[id].weight / u.services.reduce((b, j) => b + svc[j].weight, 0))) / ch.cpl[id], 0);
      return { ...u, month: round2(month), week: round2(week), neededCpl: round2(week / META_LEARNING_EVENTS), leadsPerWeek: Math.round(leads * 10) / 10 };
    });
  }
  const metaMax = Math.max(...out.meta.map((u) => u.leadsPerWeek));
  return { structure: structureId, label: st.label, monthly, google: out.google, meta: out.meta,
    metaUnits: out.meta.length, metaReaching50: out.meta.filter((u) => u.leadsPerWeek >= META_LEARNING_EVENTS).length, metaMaxLeadsPerWeek: metaMax };
}
