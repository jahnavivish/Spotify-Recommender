# Exports the most popular tracks and their weighted features from alg.py to
# web/public/tracks.json for the static site.
# Usage: python scripts/export_tracks.py [num_tracks]
import json
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from alg import df, X_scaled, weights, feature_columns  # noqa: E402

df = df.reset_index(drop=True)  # match X_scaled row positions

N = int(sys.argv[1]) if len(sys.argv) > 1 else 100_000
OUT = os.path.join(os.path.dirname(__file__), "..", "web", "public", "tracks.json")

weighted = X_scaled * weights
top = df.sort_values("popularity", ascending=False, kind="stable").head(N)

rows = []
for idx, r in zip(top.index, top.itertuples()):
    rows.append(
        [r.track_id, r.track_name, r.artist_name, int(r.duration_ms)]
        + [round(float(v), 3) for v in weighted[idx]]
    )

with open(OUT, "w", encoding="utf-8") as f:
    json.dump({"features": feature_columns, "tracks": rows}, f, ensure_ascii=False, separators=(",", ":"))

print(f"Wrote {len(rows)} tracks to {OUT}")
