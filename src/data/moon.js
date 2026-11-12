// Approximate Moon phase from the average length of a lunar month.
// Accurate to within about a day, which is fine for a project page.
const SYNODIC = 29.530588853; // days between two new moons
const REF_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14); // a known new moon
const DAY = 86400000;

function phaseName(ph) {
  if (ph < 0.03 || ph >= 0.97) return 'New Moon';
  if (ph < 0.22) return 'Waxing crescent';
  if (ph < 0.28) return 'First quarter';
  if (ph < 0.47) return 'Waxing gibbous';
  if (ph < 0.53) return 'Full Moon';
  if (ph < 0.72) return 'Waning gibbous';
  if (ph < 0.78) return 'Last quarter';
  return 'Waning crescent';
}

/** ms: any timestamp. Returns phase 0..1 (0 = new, 0.5 = full), lit percentage, name and next full/new moon dates. */
export function moonInfo(ms) {
  const days = (ms - REF_NEW_MOON) / DAY;
  let ph = (days / SYNODIC) % 1;
  if (ph < 0) ph += 1;
  const illumination = ((1 - Math.cos(2 * Math.PI * ph)) / 2) * 100;
  const toFull = ((0.5 - ph + 1) % 1) * SYNODIC;
  const toNew = ((1 - ph) % 1) * SYNODIC;
  return {
    phase: ph,
    illumination,
    name: phaseName(ph),
    nextFull: new Date(ms + toFull * DAY),
    nextNew: new Date(ms + toNew * DAY),
  };
}
