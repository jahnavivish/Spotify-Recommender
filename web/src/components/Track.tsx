import {BaseHTMLAttributes, useEffect, useState} from "react";

import styles from "./Track.module.css";

const Track = ({
                trackId,
                title,
                artist,
                duration,
                loading,
                distance,
                tooltip,
                ...props
              }: BaseHTMLAttributes<HTMLDivElement> & {
  trackId: string,
  title: string,
  artist: string,
  duration: number,
  loading?: boolean,
  distance?: number,
  tooltip?: string,
}) => {
  const [displayImage, setDisplayImage] = useState<{ url: string } | null>(null);

  useEffect(() => {
    fetch(`https://open.spotify.com/oembed?url=https://open.spotify.com/track/${trackId}`)
      .then(res => res.json())
      .then(data => {
        if (!data?.thumbnail_url)
          return;

        setDisplayImage({url: data.thumbnail_url});
      })
  }, [trackId]);

  const seconds = Math.floor(duration / 1000) % 60;
  const minutes = Math.floor(duration / (60 * 1000)) % 60;

  return (
    <div className={styles.TrackContainer} style={{
      opacity: loading ? 0.3 : 1,
    }} title={tooltip} {...props}>
      <div className={styles.AlbumContainer}>
        {displayImage && <img className={styles.Album} src={displayImage?.url} loading={"eager"} alt={trackId}/>}
      </div>
      <div className={styles.Text}>
        <p className={styles.Title}>{title}</p>
        <p className={styles.Artist}>{artist}</p>
        {distance && <p className={styles.Distance}>{Math.round(distance * 100) / 100}</p>}
      </div>
      <p className={"duration"}>{minutes}:{seconds < 10 && "0"}{seconds}</p>
    </div>
  )
}

export default Track;