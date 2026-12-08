import './App.css'
import styles from "./App.module.css";
import Card from "./components/Card.tsx";
import {useEffect, useRef, useState} from "react";
import Track from "./components/Track.tsx";
import Info from "./components/Info.tsx";
import {loadDataset, recommendTracks, searchTracks} from "./recommender.ts";

export type TrackData = {
  track_id: string;
  track_name: string;
  duration_ms: number;
  artist_name: string;
  distance?: number;
}

function App() {
  const [showInfo, setShowInfo] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [counter, setCounter] = useState(0);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<TrackData[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [interacting, setInteracting] = useState(false);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (searchQuery.length === 0) return;

    const controller = new AbortController();

    setSearchLoading(true);

    // Clear the previous timeout when input changes
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Set a new timeout to update throttled input after 500ms
    timeoutRef.current = setTimeout(() => {
      searchTracks(searchQuery).then(
        (data: TrackData[]) => {
          if (controller.signal.aborted) return;
          setSearchLoading(false);
          setSearchResults(data);
        },
      );
    }, 200); // 500ms delay

    return () => {
      controller.abort();
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    }
  }, [searchQuery]);

  // start loading track data right away

  useEffect(() => {
    loadDataset();
  }, []);

  // when search input blur, perform recommend
  const [track, setTrack] = useState<TrackData | null>(null);
  const [recommendations, setRecommendations] = useState<TrackData[]>([]);
  const [recommendationsLoading, setRecommendationsLoading] = useState(false);

  useEffect(() => {
    if (!track) return;

    const controller = new AbortController();

    setRecommendationsLoading(true);

    recommendTracks(track.track_id).then(
      (data: TrackData[]) => {
        if (controller.signal.aborted) return;
        setRecommendationsLoading(false);
        setRecommendations(data.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0)));
      },
    );

    return () => {
      controller.abort();
    }
  }, [track]);

  return (
    <div className={styles.Root}>
      {showInfo ? <Info onExit={() => setShowInfo(false)}/> : (
        <>
          <h1 className={styles.Title} onClick={() => setCounter(counter + 1)}>Dream Team Recommender</h1>
          <div className={styles.Content}>
            <Card className={styles.SearchContainer}>
              <input className={styles.SearchInput} placeholder={"Search For A Track By Title or Artist"}
                     onFocus={() => setShowSearch(true)} onBlur={() => {
                if (!interacting)
                  setShowSearch(false);
              }}
                     onChange={event => setSearchQuery(event.target.value)} value={searchQuery}/>
            </Card>
            <div className={styles.SwapContainer} data-search={showSearch}>
              <div className={styles.ResultsContainer}>
                {track && (
                  <Card>
                    <h5 style={{marginLeft: "0.30625rem", marginBottom: "0.25rem", marginTop: "0.125rem"}}>Showing
                      Recommendations For:</h5>
                    <Track trackId={track.track_id} artist={track.artist_name} duration={track.duration_ms}
                           title={track.track_name} tooltip={"Open in Spotify"} onClick={() => {
                      window.open(`https://open.spotify.com/track/${track.track_id}`, '_blank')
                    }}/>

                  </Card>
                )}
                <Card className={styles.Results}>
                  {recommendations.length > 0 ? recommendations.map(track => <Track key={track.track_id}
                                                                                    trackId={track.track_id}
                                                                                    title={track.track_name}
                                                                                    artist={track.artist_name}
                                                                                    distance={track.distance}
                                                                                    duration={track.duration_ms}
                                                                                    loading={recommendationsLoading}
                                                                                    tooltip={"Open in Spotify"}
                                                                                    onClick={() => {
                                                                                      window.open(`https://open.spotify.com/track/${track.track_id}`, '_blank')
                                                                                    }}/>) : (
                    <div className={styles.NoResult}>
                      {recommendationsLoading ? "Loading..." : "Start By Searching A Track!"}
                    </div>
                  )}
                </Card>
              </div>

              <Card className={styles.SearchResults} onPointerEnter={() => setInteracting(true)}
                    onPointerLeave={() => setInteracting(false)}>
                {searchResults.length > 0 ? searchResults.map((track, i) => <Track key={track.track_id + i}
                                                                                   trackId={track.track_id}
                                                                                   title={track.track_name}
                                                                                   artist={track.artist_name}
                                                                                   duration={track.duration_ms}
                                                                                   loading={searchLoading}
                                                                                   onClick={() => {
                                                                                     setTrack(track);
                                                                                     setShowSearch(false);
                                                                                   }}/>) : (
                  <div className={styles.NoResult}>
                    {searchLoading ? "Loading..." : "No Results"}
                  </div>
                )}
              </Card>
            </div>
          </div>
          <h5 className={styles.Footer}>
            Created by "The Dream Team" for Dr. Simmon's FQ ECS 170 Class
            &nbsp;
            <a href={"https://github.com/jahnavivish/Spotify-Recommender"} target={"_blank"}>GitHub</a>
            <button onClick={() => setShowInfo(true)} style={{display: "block", margin: "0.5rem auto 0"}}>More Info</button>
          </h5>
        </>)}
    </div>
  )
}

export default App
