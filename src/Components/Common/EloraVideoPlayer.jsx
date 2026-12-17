import { useEffect, useRef, useState } from "react";
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";

function getEmbedUrl(url = "") {
  if (!url || typeof url !== "string") return null;

  // YouTube (watch?v=, youtu.be/, embed/, shorts/)
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  if (ytMatch?.[1]) {
    return `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`;
  }

  // Vimeo (vimeo.com/123456)
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch?.[1]) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  }

  return null;
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export default function EloraVideoPlayer({
  src,
  title,
  subtitle,
  badge,
  poster,
  aspectRatio = "16 / 9",
}) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hasError, setHasError] = useState(false);

  const embedUrl = getEmbedUrl(src);

  useEffect(() => {
    const onFullscreenChange = () => {
      const active = document.fullscreenElement === containerRef.current;
      setIsFullscreen(active);
    };

    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused || video.ended) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleVolumeChange = (e) => {
    const nextVol = Number(e.target.value);
    const video = videoRef.current;
    if (video) {
      video.volume = nextVol;
      video.muted = nextVol === 0;
    }
    setVolume(nextVol);
    setIsMuted(nextVol === 0);
  };

  const handleSeek = (e) => {
    const nextTime = Number(e.target.value);
    const video = videoRef.current;
    if (video) {
      video.currentTime = nextTime;
    }
    setCurrentTime(nextTime);
  };

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (el.requestFullscreen) {
        await el.requestFullscreen();
      } else if (videoRef.current?.webkitEnterFullscreen) {
        videoRef.current.webkitEnterFullscreen();
      }
    } catch {
      // Ignore fullscreen denial
    }
  };

  if (!src) return null;

  return (
    <article className="up-card elora-vp-card">
      <div
        className="elora-vp-stage"
        ref={containerRef}
        style={{ aspectRatio }}
      >
        {embedUrl ? (
          <iframe
            src={embedUrl}
            title={title || "Elora Academy Video"}
            className="elora-vp-iframe"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            loading="lazy"
          />
        ) : hasError ? (
          <div className="elora-vp-fallback">
            <p>Unable to load this video.</p>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              src={src}
              poster={poster}
              playsInline
              preload="metadata"
              className="elora-vp-video"
              onClick={togglePlay}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              onTimeUpdate={() =>
                setCurrentTime(videoRef.current?.currentTime || 0)
              }
              onLoadedMetadata={() => {
                const v = videoRef.current;
                if (!v) return;
                setDuration(v.duration || 0);
                v.volume = volume;
              }}
              onError={() => setHasError(true)}
            />

            {!isPlaying && (
              <button
                type="button"
                className="elora-vp-center-play"
                onClick={togglePlay}
                aria-label={`Play ${title || "video"}`}
              >
                <Play size={24} fill="currentColor" />
              </button>
            )}

            {badge && <span className="elora-vp-badge">{badge}</span>}

            <div className="elora-vp-controls">
              <button
                type="button"
                className="elora-vp-btn"
                onClick={togglePlay}
                aria-label={isPlaying ? "Pause video" : "Play video"}
              >
                {isPlaying ? (
                  <Pause size={16} />
                ) : (
                  <Play size={16} fill="currentColor" />
                )}
              </button>

              <span className="elora-vp-time">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>

              <input
                type="range"
                min={0}
                max={duration || 0}
                step={0.1}
                value={currentTime}
                onChange={handleSeek}
                className="elora-vp-timeline"
                aria-label="Seek video timeline"
              />

              <div className="elora-vp-volume-wrap">
                <button
                  type="button"
                  className="elora-vp-btn"
                  onClick={toggleMute}
                  aria-label={isMuted ? "Unmute video" : "Mute video"}
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX size={16} />
                  ) : (
                    <Volume2 size={16} />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="elora-vp-volume"
                  aria-label="Adjust volume"
                />
              </div>

              <button
                type="button"
                className="elora-vp-btn"
                onClick={toggleFullscreen}
                aria-label={
                  isFullscreen ? "Exit fullscreen" : "Enter fullscreen"
                }
              >
                {isFullscreen ? (
                  <Minimize2 size={16} />
                ) : (
                  <Maximize2 size={16} />
                )}
              </button>
            </div>
          </>
        )}
      </div>

      {(title || subtitle) && (
        <div className="elora-vp-info">
          {title && <h3>{title}</h3>}
          {subtitle && <p>{subtitle}</p>}
        </div>
      )}

      <style>{`
        .elora-vp-card {
          display: flex;
          flex-direction: column;
        }

        .elora-vp-stage {
          position: relative;
          width: 100%;
          background: #1C130D;
          overflow: hidden;
        }

        .elora-vp-video,
        .elora-vp-iframe {
          width: 100%;
          height: 100%;
          display: block;
          border: none;
        }

        .elora-vp-video {
          object-fit: cover;
          cursor: pointer;
        }

        .elora-vp-fallback {
          width: 100%;
          height: 100%;
          display: grid;
          place-items: center;
          color: #EBD8C3;
          font-size: 14px;
          padding: 20px;
          text-align: center;
        }

        .elora-vp-badge {
          position: absolute;
          top: 12px;
          left: 12px;
          z-index: 2;
          padding: 5px 12px;
          border-radius: 999px;
          background: rgba(43, 23, 13, 0.78);
          border: 1px solid rgba(214, 163, 84, 0.45);
          color: #F4CE88;
          font-size: 11.5px;
          font-weight: 600;
          letter-spacing: 0.6px;
          backdrop-filter: blur(6px);
          pointer-events: none;
        }

        .elora-vp-center-play {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          z-index: 2;
          width: 60px;
          height: 60px;
          border-radius: 50%;
          border: 2px solid rgba(255, 248, 239, 0.85);
          background: linear-gradient(135deg, rgba(214, 163, 84, 0.94), rgba(184, 121, 50, 0.94));
          color: #FFFDF9;
          display: grid;
          place-items: center;
          cursor: pointer;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35);
          transition: transform 0.25s ease, filter 0.25s ease;
        }

        .elora-vp-center-play:hover {
          transform: translate(-50%, -50%) scale(1.07);
          filter: brightness(1.06);
        }

        .elora-vp-controls {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 3;
          padding: 10px 12px;
          background: linear-gradient(to top, rgba(24, 14, 9, 0.92), rgba(24, 14, 9, 0.45) 75%, transparent);
          display: flex;
          align-items: center;
          gap: 9px;
          color: #FFF8EF;
        }

        .elora-vp-btn {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          border: 1px solid rgba(214, 163, 84, 0.35);
          background: rgba(255, 248, 239, 0.12);
          color: #FFF8EF;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          transition: background 0.2s ease, color 0.2s ease;
        }

        .elora-vp-btn:hover {
          background: #D6A354;
          color: #2A160B;
        }

        .elora-vp-time {
          font-size: 11.5px;
          font-variant-numeric: tabular-nums;
          color: #F4E4D0;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .elora-vp-timeline,
        .elora-vp-volume {
          accent-color: #D6A354;
          cursor: pointer;
          height: 4px;
        }

        .elora-vp-timeline {
          flex: 1;
          min-width: 60px;
        }

        .elora-vp-volume-wrap {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }

        .elora-vp-volume {
          width: 56px;
        }

        .elora-vp-info {
          padding: 18px 20px 20px;
        }

        .elora-vp-info h3 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 20px;
          font-weight: 600;
          margin: 0 0 6px;
        }

        .elora-vp-info p {
          color: var(--muted);
          font-size: 14.5px;
          line-height: 1.65;
          margin: 0;
        }

        @media (max-width: 520px) {
          .elora-vp-volume {
            display: none;
          }

          .elora-vp-time {
            font-size: 11px;
          }
        }
      `}</style>
    </article>
  );
}
