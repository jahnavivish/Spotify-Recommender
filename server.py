import os
import time

import requests
from flask import Flask, send_from_directory, send_file, request, jsonify
import pandas as pd

# alg.py downloads the dataset and builds the model; reuse its DataFrame so the
# 1M-row CSV is only held in memory once and indices line up with the model.
from alg import df, get_song_recommendations

SPOTIFY_CLIENT_ID = os.environ.get("SPOTIFY_CLIENT_ID", "")
SPOTIFY_CLIENT_SECRET = os.environ.get("SPOTIFY_CLIENT_SECRET", "")
_spotify_token = {"value": "", "expires_at": 0.0}

app = Flask(__name__)


@app.route("/api/search", methods=['GET'])
def search():
    search_query = request.args.get('query')

    track_name_matches = df[df['track_name'].str.contains(search_query, case=False, na=False)]
    artist_name_matches = df[df['artist_name'].str.contains(search_query, case=False, na=False)]
    matches = pd.concat([track_name_matches, artist_name_matches], ignore_index=True)

    # matches['track_similarity'] = matches['track_name'].apply(lambda x: fuzz.ratio(x.lower(), search_query.lower()))
    # matches['artist_similarity'] = matches['artist_name'].apply(lambda x: fuzz.ratio(x.lower(), search_query.lower()))

    # # Combine match and similarity columns to rank the results
    # matches['total_match_score'] = matches['track_similarity'] + 2 * matches['artist_similarity']

    # Sort by the best match
    # matches = matches.sort_values(by='total_match_score', ascending=False)
    matches = matches.sort_values(by='popularity', ascending=False)

    return matches[:6].to_dict(orient='records')
    # Display the sorted DataFrame with best matches


@app.route("/api/recommend", methods=['GET'])
def recommend():
    track_id = request.args.get('track_id')

    idx = df[df['track_id'] == track_id].index[0]

    recommendations = get_song_recommendations(song_idx=idx)

    return recommendations.to_dict(orient='records')


@app.route("/api/spotify-token", methods=['GET'])
def spotify_token():
    """Hands the browser a short-lived Spotify token so the client secret never leaves the server."""
    if not SPOTIFY_CLIENT_ID or not SPOTIFY_CLIENT_SECRET:
        return jsonify({"access_token": ""})

    if time.time() >= _spotify_token["expires_at"]:
        res = requests.post(
            "https://accounts.spotify.com/api/token",
            data={"grant_type": "client_credentials"},
            auth=(SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET),
            timeout=10,
        )
        res.raise_for_status()
        body = res.json()
        _spotify_token["value"] = body["access_token"]
        _spotify_token["expires_at"] = time.time() + body.get("expires_in", 3600) - 60

    return jsonify({"access_token": _spotify_token["value"]})


@app.route('/')
def index():
    return send_file('web/dist/index.html')


@app.route('/<path:path>')
def web_files(path):
    # Using request args for path will expose you to directory traversal attacks
    return send_from_directory('web/dist', path)
