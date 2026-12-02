// ASSUMPTIONS for a fictional shop. Every value here is an input, not a finding; replace with the shop's real numbers.
// Shared by the tests (Node) and the page (browser).

export const SHOP = { name: 'Copper Ridge Auto Glass & Film', fictional: true, tz: 'America/Los_Angeles' };
export const CITIES = [
  { id: 'temecula', name: 'Temecula', zips: ['92590', '92591', '92592', '92593'], share: 0.56 },
  { id: 'murrieta', name: 'Murrieta', zips: ['92562', '92563', '92564'], share: 0.44 },
];
export const OUT_OF_AREA_ZIPS = ['92101', '92501', '92612', '92395'];

// price bands (USD), assumed; lagDays: lead -> booked appointment, appointment -> completed
export const SERVICES = [
  { id: 'windshield', name: 'Windshield replacement & repair', price: [280, 650], weight: 0.30, book: 0.62, bookLag: [0, 3], doneLag: [0, 4], adasAttach: 0.35 },
  { id: 'adas', name: 'ADAS calibration', price: [250, 450], weight: 0.08, book: 0.58, bookLag: [0, 4], doneLag: [0, 5] },
  { id: 'tint', name: 'Window tinting', price: [260, 640], weight: 0.25, book: 0.46, bookLag: [1, 10], doneLag: [0, 10] },
  { id: 'ppf', name: 'Paint protection film', price: [900, 4200], weight: 0.21, book: 0.30, bookLag: [3, 30], doneLag: [2, 21] },
  { id: 'ceramic', name: 'Ceramic coating', price: [700, 1800], weight: 0.16, book: 0.36, bookLag: [2, 21], doneLag: [1, 14] },
];
export const ADAS_PRICE = [250, 450];

// assumed true cost per lead by channel (before junk), and lead mix
export const CHANNELS = [
  { id: 'google', name: 'Google Search', share: 0.65, intent: 1, cpl: { windshield: 34, adas: 48, tint: 31, ppf: 66, ceramic: 52 }, mix: { form: 0.42, call: 0.58 } },
  { id: 'meta', name: 'Meta (Facebook, Instagram)', share: 0.35, intent: 0.55, cpl: { windshield: 21, adas: 40, tint: 13, ppf: 27, ceramic: 19 }, mix: { form: 0.88, call: 0.12 } },
];

// assumed junk rates by channel (probability a lead is junk of this kind)
export const JUNK = {
  google: { spam: 0.06, solicitor: 0.07, wrongService: 0.06, outOfArea: 0.05, badContact: 0.03, existingCustomer: 0.05 },
  meta: { spam: 0.05, solicitor: 0.01, wrongService: 0.08, outOfArea: 0.12, badContact: 0.17, existingCustomer: 0.02 },
};
export const DUPLICATE_RATE = 0.10; // same person contacts again within 14 days
export const DONE_RATE = 0.9; // booked jobs that are completed (no-shows, cancellations)

export const SIM = { start: '2026-09-01', days: 90, uploadAt: '2026-11-30T23:00:00', seed: 20261202, budget: 5250 };
export const WEEKS_PER_MONTH = 52 / 12;
export const META_LEARNING_EVENTS = 50; // Meta's learning phase: about 50 optimization events in 7 days per ad set
export const GOOGLE_CALL_SECONDS = 60; // Google's default call length for a call to count, when it can't be AI-qualified
