// Live data from public APIs, called straight from the browser.
// Every call has a timeout and returns readable error messages.
const NASA_KEY = import.meta.env.VITE_NASA_API_KEY || 'DEMO_KEY';

async function getJson(url, label) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  try {
    const r = await fetch(url, { signal: ctrl.signal });
    if (r.status === 429) throw new Error(label + ': too many requests right now. Wait a few minutes and try again.');
    if (!r.ok) throw new Error(label + ' returned an error (' + r.status + ').');
    return await r.json();
  } catch (e) {
    if (e.name === 'AbortError') throw new Error(label + ' took too long to answer.');
    if (e instanceof TypeError) throw new Error(label + ' could not be reached. Check your internet connection.');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

export async function getIss() {
  const j = await getJson('https://api.wheretheiss.at/v1/satellites/25544', 'ISS tracker');
  const lat = Number(j.latitude), lon = Number(j.longitude);
  if (!isFinite(lat) || !isFinite(lon)) throw new Error('ISS tracker sent data in an unexpected format.');
  return { lat, lon, alt: Number(j.altitude), speed: Number(j.velocity), visibility: j.visibility || '', at: Number(j.timestamp) * 1000 || Date.now() };
}

export async function getAsteroids() {
  const d = new Date().toISOString().slice(0, 10);
  const j = await getJson(
    `https://api.nasa.gov/neo/rest/v1/feed?start_date=${d}&end_date=${d}&api_key=${encodeURIComponent(NASA_KEY)}`,
    'NASA asteroid feed'
  );
  const days = j && j.near_earth_objects;
  if (!days || typeof days !== 'object') throw new Error('NASA sent data in an unexpected format.');
  const list = Object.values(days).flat().map((n) => {
    const c = (n.close_approach_data && n.close_approach_data[0]) || {};
    const m = n.estimated_diameter && n.estimated_diameter.meters;
    return {
      name: String(n.name || 'Unknown').replace(/[()]/g, ''),
      hazardous: !!n.is_potentially_hazardous_asteroid,
      minM: m ? Number(m.estimated_diameter_min) : NaN,
      maxM: m ? Number(m.estimated_diameter_max) : NaN,
      speed: Number(c.relative_velocity && c.relative_velocity.kilometers_per_second),
      missKm: Number(c.miss_distance && c.miss_distance.kilometers),
    };
  });
  return list.filter((x) => isFinite(x.missKm)).sort((a, b) => a.missKm - b.missKm);
}

export async function getLaunches() {
  const j = await getJson('https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=8', 'Launch schedule');
  if (!j || !Array.isArray(j.results)) throw new Error('Launch schedule sent data in an unexpected format.');
  return j.results.map((l) => ({
    name: l.name || 'Unnamed launch',
    net: l.net ? new Date(l.net) : null,
    status: (l.status && (l.status.abbrev || l.status.name)) || '',
    provider: (l.launch_service_provider && l.launch_service_provider.name) || '',
    place: (l.pad && l.pad.location && l.pad.location.name) || '',
  }));
}
