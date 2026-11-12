// "What is in the sky tonight": simple circular-orbit model, so results are approximate.
const J2000 = Date.UTC(2000, 0, 1, 12);
const DAY = 86400000;
const ORB = {
  mercury: [252.25, 87.969, 0.387], venus: [181.98, 224.701, 0.723], earth: [100.46, 365.256, 1],
  mars: [355.45, 686.98, 1.524], jupiter: [34.4, 4332.59, 5.203], saturn: [49.94, 10759.22, 9.537],
  uranus: [313.23, 30688.5, 19.19], neptune: [304.88, 60182, 30.07],
};
const NAMES = { mercury: 'Mercury', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune' };
const NAKED = { mercury: 1, venus: 1, mars: 1, jupiter: 1, saturn: 1 };

const rad = (d) => (d * Math.PI) / 180;
function helio(id, ms) {
  const [l0, per, a] = ORB[id];
  const L = rad(l0 + (360 * (ms - J2000)) / DAY / per);
  return [a * Math.cos(L), a * Math.sin(L)];
}
const norm180 = (d) => ((((d + 180) % 360) + 360) % 360) - 180;

/** Signed angle from the Sun, in degrees. Positive = east of the Sun (evening sky), negative = west (morning sky). */
export function elongation(id, ms) {
  const [ex, ey] = helio('earth', ms);
  const [px, py] = helio(id, ms);
  const lp = (Math.atan2(py - ey, px - ex) * 180) / Math.PI;
  const ls = (Math.atan2(-ey, -ex) * 180) / Math.PI;
  return norm180(lp - ls);
}

function describe(e) {
  const a = Math.abs(e);
  if (a < 15) return { visible: false, when: 'Too close to the Sun to see', where: '' };
  const east = e > 0;
  if (a < 60) return { visible: true, when: east ? 'Evening, soon after sunset' : 'Morning, just before sunrise', where: east ? 'low in the west' : 'low in the east' };
  if (a < 120) return { visible: true, when: east ? 'Evening, sets around midnight' : 'Rises after midnight, up till dawn', where: east ? 'high in the south-west' : 'high in the south-east' };
  return { visible: true, when: 'Up for most of the night', where: 'rises near sunset, highest around midnight' };
}

export function skyTonight(ms) {
  return Object.keys(NAMES).map((id) => {
    const e = elongation(id, ms);
    return { id, name: NAMES[id], elong: e, naked: !!NAKED[id], ...describe(e) };
  });
}
