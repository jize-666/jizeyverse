// The journey (PRD §5): 6 acts, 21 chapters + 2 interludes, in scroll order. Each id is its section's id.
// m: the depth gauge in metres at the chapter's start and end (it moves with scroll inside the chapter);
// reach: the share of the chapter over which it gets there (the Core is reached early in VI.1).
// Titles live in content/<lang>.json → chapters.<id>. num null = an interlude.
export const CHAPTERS = [
  { id: 'hello', num: 'I.1', act: 1, m: [0, 0] },
  { id: 'about', num: 'I.2', act: 1, m: [0, 0] },
  { id: 'now', num: 'I.3', act: 1, m: [0, 0] },
  { id: 'crack', num: 'II.1', act: 2, m: [0, -1] },
  { id: 'burjo', num: 'II.2', act: 2, m: [-1, -6] },
  { id: 'jnt', num: 'II.3', act: 2, m: [-6, -12] },
  { id: 'little-tiam', num: 'II.4', act: 2, m: [-12, -18] },
  { id: 'garden', num: 'II.5', act: 2, m: [-18, -24] },
  { id: 'still', num: 'II.6', act: 2, m: [-24, -29] },
  { id: 'ledger', num: 'II.7', act: 2, m: [-29, -34] },
  { id: 'fossils', num: 'II.8', act: 2, m: [-34, -40] },
  { id: 'water-table', num: null, act: 2, m: [-40, -40] },
  { id: 'seed', num: 'III.1', act: 3, m: [-40, -300] },
  { id: 'crystals', num: 'III.2', act: 3, m: [-300, -900] },
  { id: 'roots', num: 'III.3', act: 3, m: [-900, -2000] },
  { id: 'shaft', num: 'IV.1', act: 4, m: [-2000, -12000] },
  { id: 'chambers', num: 'IV.2', act: 4, m: [-12000, -24000] },
  { id: 'method', num: 'IV.3', act: 4, m: [-24000, -35000] },
  { id: 'pressure', num: null, act: 4, m: [-35000, -100000] },
  { id: 'signal', num: 'V.1', act: 5, m: [-100000, -660000] },
  { id: 'mantle', num: 'V.2', act: 5, m: [-660000, -5000000] },
  { id: 'eye', num: 'VI.1', act: 6, m: [-5000000, -6371000], reach: .4 },
  { id: 'ascend', num: 'VI.2', act: 6, m: [-6371000, -6371000] }
];

export const index = id => CHAPTERS.findIndex(c => c.id === id);

// "II.4 · Little Tiam", or "Interlude · Water Table"
export const label = (c, d) => `${c.num || d.ui.interlude} · ${d.chapters[c.id]}`;

// -16 m, -2.4 km, -6,371 km (-6.371 km in Indonesian)
export function formatDepth(m, lang) {
  const a = Math.abs(m);
  if (a < .5) return '0 m';
  if (a < 1000) return `-${Math.round(a)} m`;
  const km = a / 1000;
  return `-${new Intl.NumberFormat(lang === 'id' ? 'id-ID' : 'en-US', { maximumFractionDigits: km < 10 ? 1 : 0 }).format(km)} km`;
}
