// Browser version of /api/search and /api/recommend from server.py, so the site
// can run without a backend. tracks.json comes from scripts/export_tracks.py.

import type {TrackData} from "./App.tsx";

type Row = [string, string, string, number, ...number[]];

type Dataset = {
  tracks: TrackData[];
  features: Float32Array; // tracks.length * dims, row-major
  dims: number;
  byId: Map<string, number>;
};

let datasetPromise: Promise<Dataset> | null = null;

export function loadDataset(): Promise<Dataset> {
  if (!datasetPromise) {
    datasetPromise = fetch(`${import.meta.env.BASE_URL}tracks.json`)
      .then(res => {
        if (!res.ok) throw new Error(`Failed to load tracks.json (${res.status})`);
        return res.json();
      })
      .then(({features: names, tracks: rows}: { features: string[], tracks: Row[] }) => {
        const dims = names.length;
        const features = new Float32Array(rows.length * dims);
        const tracks: TrackData[] = new Array(rows.length);
        const byId = new Map<string, number>();

        rows.forEach((row, i) => {
          const [track_id, track_name, artist_name, duration_ms] = row;
          tracks[i] = {track_id, track_name, artist_name, duration_ms};
          byId.set(track_id, i);
          for (let d = 0; d < dims; d++) features[i * dims + d] = row[4 + d] as number;
        });

        return {tracks, features, dims, byId};
      })
      .catch(err => {
        datasetPromise = null;
        throw err;
      });
  }
  return datasetPromise;
}

// same as /api/search: title or artist contains the query, most popular first
export async function searchTracks(query: string, limit = 6): Promise<TrackData[]> {
  const {tracks} = await loadDataset();
  const q = query.toLowerCase();
  const results: TrackData[] = [];
  for (const t of tracks) {
    if (t.track_name.toLowerCase().includes(q) || t.artist_name.toLowerCase().includes(q)) {
      results.push(t);
      if (results.length >= limit) break;
    }
  }
  return results;
}

// same as /api/recommend: 5 nearest tracks by euclidean distance
export async function recommendTracks(trackId: string, k = 5): Promise<TrackData[]> {
  const {tracks, features, dims, byId} = await loadDataset();
  const target = byId.get(trackId);
  if (target === undefined) return [];

  const q = features.subarray(target * dims, target * dims + dims);
  const best: { i: number, d: number }[] = [];

  for (let i = 0; i < tracks.length; i++) {
    if (i === target) continue;
    let sum = 0;
    const base = i * dims;
    for (let d = 0; d < dims; d++) {
      const diff = features[base + d] - q[d];
      sum += diff * diff;
    }
    if (best.length < k || sum < best[best.length - 1].d) {
      let pos = best.length;
      while (pos > 0 && best[pos - 1].d > sum) pos--;
      best.splice(pos, 0, {i, d: sum});
      if (best.length > k) best.pop();
    }
  }

  return best.map(({i, d}) => ({...tracks[i], distance: Math.sqrt(d)}));
}
