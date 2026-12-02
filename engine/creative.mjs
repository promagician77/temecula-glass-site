// Ad copy, hooks, video scripts and shot lists for the fictional shop, plus the checker that runs over them.
// Limits: Google responsive search ads take up to 15 headlines of 30 characters, 4 descriptions of 90, paths of 15
// (minimum 3 headlines and 2 descriptions). Copy rules beyond the limits are this account's own rules, not legal advice.

export const CITIES = ['Temecula', 'Murrieta'];

export const RSA = [
  { service: 'windshield', path: ['windshield', '{city}'], headlines: ['New Windshield in {city}', 'Cracked Windshield? Today', 'We File the Insurance Claim', 'Mobile or In-Shop Service', 'ADAS Camera Calibrated Too', 'OEM-Quality Glass', 'Chip Repair in 30 Minutes', 'Call for a Same-Day Slot'],
    descriptions: ['Replacement or chip repair in {city}. We handle the insurance paperwork with you.', 'Lane-keep camera behind the glass? We calibrate it after install and show you the report.', 'Book online or call. Mobile service across {city} and nearby neighborhoods.'] },
  { service: 'adas', path: ['adas', 'calibration'], headlines: ['ADAS Calibration {city}', 'Lane Assist Light Came On?', 'Calibration Report Included', 'After Windshield Replacement', 'Cameras and Radar Aligned', 'Book a Calibration Today'],
    descriptions: ['Static and dynamic calibration for forward cameras after glass work or an alignment.', 'You leave with a printed report showing the system passed. Booking takes two minutes.'] },
  { service: 'tint', path: ['window-tint', '{city}'], headlines: ['Ceramic Window Tint {city}', 'Cooler Seats by Summer', 'CA-Legal Front Windows', 'Lifetime Film Warranty', 'Tint Done in About 2 Hours', 'Get a Tint Quote by Text'],
    descriptions: ['Ceramic film blocks heat without going dark. Front windows stay California-legal.', 'Rear and back glass in the shade you choose. Quote by text in two minutes, {city} shop.'] },
  { service: 'ppf', path: ['ppf', '{city}'], headlines: ['Paint Protection Film {city}', 'Stop Rock Chips on the 15', 'Self-Healing Clear Film', 'Full Front or Track Pack', 'See Film on a Real Car', 'New Car? Protect It First'],
    descriptions: ['Clear film on the hood, bumper and mirrors takes the freeway chips, not your paint.', 'Come see installed panels at the {city} shop. Quote by photo, booked within a week.'] },
  { service: 'ceramic', path: ['ceramic', 'coating'], headlines: ['Ceramic Coating {city}', 'Wash Off Dust in Minutes', 'Paint Correction First', 'Pair It With PPF and Tint', 'Multi-Year Coatings', 'Book a Paint Check'],
    descriptions: ['We correct the paint, then coat it, so the gloss you see is the gloss that stays.', 'Desert dust and hard water rinse off. Packages with tint and PPF at the {city} shop.'] },
];

export const META_HOOKS = [
  { service: 'windshield', hook: 'That chip by the wiper line spreads the first hot afternoon.', text: 'Chip repair takes about 30 minutes in Temecula or Murrieta. Replacement same week, insurance paperwork handled with you, ADAS camera calibrated after.' },
  { service: 'tint', hook: 'Touch your steering wheel at 3 p.m. in August. That is what ceramic tint fixes.', text: 'Ceramic film blocks heat without going dark. Front windows stay California-legal, the rear is the shade you choose. Quote by text.' },
  { service: 'ppf', hook: 'The 15 throws gravel at every new car. Film takes the hit instead of your paint.', text: 'Clear, self-healing film on the hood, bumper and mirrors. See installed panels at our Temecula and Murrieta shops before you decide.' },
  { service: 'ceramic', hook: 'Desert dust, sprinklers, hard water: ceramic coating makes a rinse enough.', text: 'Paint correction first, then a multi-year coating. Add tint or PPF in the same visit.' },
];

// 30-second scripts: beats with timecodes, voiceover and the shot each beat uses; shot list for the videographer.
export const SCRIPTS = [
  { id: 'glass-30', service: 'windshield', length: 30, title: 'Crack today, glass and camera done this week', offer: 'Same-week replacement, insurance paperwork handled, calibration report included',
    beats: [
      { t: [0, 3], shot: 'S1', vo: 'That chip? Heat turns it into this.' },
      { t: [3, 9], shot: 'S2', vo: 'We repair chips in about thirty minutes, or replace the glass the same week.' },
      { t: [9, 17], shot: 'S3', vo: 'Newer car? The lane camera sits behind the windshield. We calibrate it after every install.' },
      { t: [17, 24], shot: 'S4', vo: 'And we walk you through the insurance claim.' },
      { t: [24, 30], shot: 'S5', vo: 'Temecula and Murrieta. Book online or call.' },
    ],
    shots: [
      { id: 'S1', framing: 'Macro, locked off', subject: 'Chip on glass, then a long crack (two takes, matched angle)', note: 'Low sun behind, crack catches light' },
      { id: 'S2', framing: 'Medium, handheld', subject: 'Tech injecting resin, then curing lamp', note: 'Real job, real tech, no stock' },
      { id: 'S3', framing: 'Over the shoulder', subject: 'Calibration target in front of the car, tablet showing pass', note: 'Screen legible for 2 seconds' },
      { id: 'S4', framing: 'Two-shot', subject: 'Front desk with a customer, phone on speaker to insurer', note: 'Customer release form needed' },
      { id: 'S5', framing: 'Wide exterior', subject: 'Shop front with van pulling out', note: 'Shoot both locations; end card per city' },
    ] },
  { id: 'tint-30', service: 'tint', length: 30, title: 'Same car, same afternoon, 20 degrees apart', offer: 'Ceramic film, California-legal front windows, quote by text',
    beats: [
      { t: [0, 3], shot: 'T1', vo: 'Same car. Same afternoon.' },
      { t: [3, 10], shot: 'T2', vo: 'Left seat, no film. Right seat, ceramic tint. Watch the thermometer.' },
      { t: [10, 18], shot: 'T3', vo: 'Ceramic blocks heat without going dark, so your front windows stay legal.' },
      { t: [18, 24], shot: 'T4', vo: 'About two hours, while you wait.' },
      { t: [24, 30], shot: 'T5', vo: 'Text us your car for a quote.' },
    ],
    shots: [
      { id: 'T1', framing: 'Wide, locked off', subject: 'Two identical cars parked in full sun', note: 'Shoot 2-4 p.m., July to September' },
      { id: 'T2', framing: 'Insert', subject: 'IR thermometer on each seat, readings on screen', note: 'Real readings only; log time and temperature' },
      { id: 'T3', framing: 'Medium', subject: 'Light meter on the front window showing the reading', note: 'Show the number the law cares about' },
      { id: 'T4', framing: 'Time-lapse', subject: 'Install in the bay', note: 'Clean bay, branded floor mat' },
      { id: 'T5', framing: 'Phone screen', subject: 'Text thread with a quote reply', note: 'Fictional customer name on screen' },
    ] },
  { id: 'protect-30', service: 'ppf', length: 30, title: 'Freeway chips: film versus paint', offer: 'PPF and ceramic packages, see installed panels first',
    beats: [
      { t: [0, 3], shot: 'P1', vo: 'This hood did forty thousand miles on the 15.' },
      { t: [3, 11], shot: 'P2', vo: 'Half had clear film. Half did not. Look closer.' },
      { t: [11, 19], shot: 'P3', vo: 'The film takes the chips, then heals the light scratches.' },
      { t: [19, 25], shot: 'P4', vo: 'Add ceramic on top and dust rinses off.' },
      { t: [25, 30], shot: 'P5', vo: 'See real panels at our shop.' },
    ],
    shots: [
      { id: 'P1', framing: 'Slow push-in', subject: 'Used hood on a stand, chip side lit', note: 'Real panel from a customer car, with permission' },
      { id: 'P2', framing: 'Macro pan', subject: 'Boundary line between filmed and bare paint', note: 'Raking light shows chips' },
      { id: 'P3', framing: 'Insert', subject: 'Heat gun over a scratched film sample, scratch fades', note: 'Real time, no speed ramp' },
      { id: 'P4', framing: 'Slow motion', subject: 'Hose over coated panel, water sheets off', note: '120 fps' },
      { id: 'P5', framing: 'Wide interior', subject: 'Showroom wall of sample panels', note: 'Both shops if both have one' },
    ] },
];

// ---------------------------------------------------------------- checker
export const RULES = {
  headline: 'Google headline over 30 characters',
  description: 'Google description over 90 characters',
  path: 'Google display path over 15 characters',
  counts: 'Google RSA needs 3-15 headlines and 2-4 descriptions',
  darkFront: 'Promises film darker than 70% on front side windows (California front-side rule)',
  freeGlass: '"Free" windshield claim without the insurance or deductible condition',
  voLength: 'Voiceover too long for the spot (about 2.5 spoken words a second)',
  hookLate: 'First beat must land inside the first 3 seconds',
  shotMissing: 'Beat uses a shot that is not on the shot list',
};
const words = (s) => s.trim().split(/\s+/).filter(Boolean).length;
export const fill = (s, city) => s.replaceAll('{city}', city);

export function checkText(text, kind = 'any') {
  const out = [];
  if (kind === 'headline' && text.length > 30) out.push('headline');
  if (kind === 'description' && text.length > 90) out.push('description');
  if (kind === 'path' && text.length > 15) out.push('path');
  // per clause: a shade darker than 70% in the same clause as front / all-around wording
  for (const clause of text.split(/[,.;:!?\n]|\band\b/)) {
    const pct = [...clause.matchAll(/(\d{1,2})\s*%/g)].map((m) => +m[1]);
    if (pct.some((p) => p < 70) && /front|all[- ]around|all windows|whole car|full car|every window/i.test(clause)) { out.push('darkFront'); break; }
  }
  if (/\bfree\b[^.]*\b(windshield|replacement|glass)\b|\b(windshield|replacement|glass)\b[^.]*\bfree\b/i.test(text) && !/deductible|insurance|coverage|policy/i.test(text)) out.push('freeGlass');
  return out;
}

export function checkAll({ rsa = RSA, hooks = META_HOOKS, scripts = SCRIPTS } = {}) {
  const findings = []; let items = 0;
  const add = (where, rules) => { for (const r of rules) findings.push({ where, rule: r, msg: RULES[r] }); };
  for (const ad of rsa) {
    if (ad.headlines.length < 3 || ad.headlines.length > 15 || ad.descriptions.length < 2 || ad.descriptions.length > 4) add(`${ad.service} RSA`, ['counts']);
    for (const city of CITIES) {
      ad.headlines.forEach((h, i) => { items++; add(`${ad.service} headline ${i + 1} (${city})`, checkText(fill(h, city), 'headline')); });
      ad.descriptions.forEach((d, i) => { items++; add(`${ad.service} description ${i + 1} (${city})`, checkText(fill(d, city), 'description')); });
      ad.path.forEach((p, i) => { items++; add(`${ad.service} path ${i + 1} (${city})`, checkText(fill(p, city), 'path')); });
    }
  }
  for (const h of hooks) { items++; add(`Meta ${h.service}`, checkText(`${h.hook} ${h.text}`)); }
  for (const s of scripts) {
    items++;
    const vo = s.beats.map((b) => b.vo).join(' ');
    const rules = checkText(vo);
    if (words(vo) > s.length * 2.5) rules.push('voLength');
    if (s.beats[0].t[0] !== 0 || s.beats[0].t[1] > 3) rules.push('hookLate');
    const ids = new Set(s.shots.map((x) => x.id)); if (s.beats.some((b) => !ids.has(b.shot))) rules.push('shotMissing');
    add(`script ${s.id}`, rules);
  }
  return { items, findings };
}
export const voWords = (s) => words(s.beats.map((b) => b.vo).join(' '));
