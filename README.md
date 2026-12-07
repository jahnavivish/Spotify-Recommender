# Dream Team Recommender
Created by "The Dream Team" for Dr. Simmon's FQ ECS 170 Class at University of California - Davis.

**Live demo:** https://jahnavivish.github.io/Spotify-Recommender/

This is a small and simple web app that provides song recommendations given a single song.
It uses K-means to create 5 song recommendations from the [Kaggle Dataset "Spotify 1 Million Tracks"](https://www.kaggle.com/datasets/amitanshjoshi/spotify-1million-tracks)

## Members
- Samuel Li
- Esther C.
- Eric Sun
- Jahnavi Vishnubhotla
- Ryan Hang
- Pili Yang
- Zoran Yong

# Abstract

There are multiple music streaming services, many of which have their own methods of recommending tracks for users to add to their playlists and listen to. But because of bias and recommendation fatigue (users becoming exhausted and disillusioned with the recommendations they get which are too predictable), it’s common for users to interact less with the recommendation features of the apps they use. This project strives to take a step in a better direction in the realm of new music suggestions by implementing a KNN/K-Nearest Neighbours algorithm which helps users discover new songs based on their preferences. The system analyzes different audio features from Spotify, like energy, tempo, and danceability, to find songs similar to the ones users already enjoy.  It works by calculating the distance between songs in a multi-dimensional space of features, allowing for personalized recommendations that feel more intuitive and customized. Our algorithm also prioritizes certain features like popularity and energy, making the recommendations more in line with common music preferences. We took into account some user opinions and feedback on the performance of the recommendations with a survey as well. This project was built with TypeScript for the frontend and Flask for the backend; the platform makes it easy for users to search and find new tracks that match their favorite music.

# How It Runs
The live site is fully static: `scripts/export_tracks.py` exports the 100,000 most popular tracks with their standardized, weighted audio features to `web/public/tracks.json`, and the browser runs the same search and K-nearest-neighbour lookup that `server.py`/`alg.py` do. Album art comes from Spotify's public oEmbed endpoint, so no API keys are needed.

Pushing to `main` builds and deploys the site to GitHub Pages (`.github/workflows/deploy-pages.yml`).

# To Run Locally
```sh
cd web
yarn
yarn dev
```

To regenerate the track data (downloads the Kaggle dataset):
```sh
pip install -r requirements.txt
python scripts/export_tracks.py 100000
```

# Flask Server (optional)
The original Flask backend (full 1.16M-track dataset) is still available. Build the web app first, then run `./start.sh`, or use Docker:

```sh
docker build -t dream-team-recommender .
docker run -p 7860:7860 dream-team-recommender
```
