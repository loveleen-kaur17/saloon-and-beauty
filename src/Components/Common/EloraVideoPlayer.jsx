import { useEffect, useRef, useState } from "react";
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";

function getEmbedUrl(url = "", { autoplay = false } = {}) {
  if (!url || typeof url !== "string") return null;

  // YouTube (watch?v=, youtu.be/, embed/, shorts/)
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  if (ytMatch?.[1]) {
    const params = new URLSearchParams({
      rel: "0",
      enablejsapi: "1",
      playsinline: "1",
      mute: "1",
    });
    if (autoplay) params.set("autoplay", "1");
    return `https://www.youtube.com/embed/${ytMatch[1]}?${params.toString()}`;
  }

  // Vimeo (vimeo.com/123456)
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch?.[1]) {
    const params = new URLSearchParams({
      muted: "1",
      playsinline: "1",
      api: "1",
    });
    if (autoplay) params.set("autoplay", "1");
    return `https://player.vimeo.com/video/${vimeoMatch[1]}?${params.toString()}`;
  }

  return null;
}

// Track visible video players so only one video autoplays/plays at a time
let activeVideoController = null;
const visibleVideoControllers = new Set();
let syncScheduled = false;

function compareControllerDomOrder(a, b) {
  if (!a?.el || !b?.el || a.el === b.el) return 0;
  const pos = a.el.compareDocumentPosition(b.el);
  if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
  if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1;
  return 0;
}

function scheduleActiveVideoSync() {
  if (syncScheduled || typeof queueMicrotask !== "function") return;
  syncScheduled = true;
  queueMicrotask(() => {
    syncScheduled = false;

    if (
      activeVideoController &&
      (!activeVideoController.isVisible ||
        activeVideoController.userPaused ||
        activeVideoController.hasError)
    ) {
      activeVideoController.pausePlayback();
      activeVideoController = null;
    }

    if (activeVideoController) return;

    const candidates = Array.from(visibleVideoControllers)
      .filter((c) => c.isVisible && !c.userPaused && !c.hasError)
      .sort(compareControllerDomOrder);

    if (candidates.length > 0) {
      activeVideoController = candidates[0];
      activeVideoController.startAutoplay();
    }
  });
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
  playOnHover = false,
  loop = true,
}) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const iframeRef = useRef(null);
  const controllerRef = useRef(null);
  const userTouchedMuteRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(0.85);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [embedAutoplayArmed, setEmbedAutoplayArmed] = useState(false);
  const [isAutoplayActive, setIsAutoplayActive] = useState(false);

  const isEmbedSource = Boolean(getEmbedUrl(src));
  const embedUrl = getEmbedUrl(src, { autoplay: embedAutoplayArmed });

  useEffect(() => {
    const onFullscreenChange = () => {
      const active = document.fullscreenElement === containerRef.current;
      setIsFullscreen(active);
    };

    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  // Keep DOM muted state synchronized with React state
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.defaultMuted = isMuted;
    video.muted = isMuted;
  }, [isMuted]);

  // IntersectionObserver visibility-based muted autoplay (single active player at a time)
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !src) return undefined;

    const sendEmbedCommand = (action) => {
      const win = iframeRef.current?.contentWindow;
      if (!win) return;
      if (src.includes("vimeo.com")) {
        win.postMessage(
          JSON.stringify({ method: action === "play" ? "play" : "pause" }),
          "*"
        );
      } else {
        win.postMessage(
          JSON.stringify({
            event: "command",
            func: action === "play" ? "playVideo" : "pauseVideo",
            args: "",
          }),
          "*"
        );
      }
    };

    const controller = {
      el: container,
      isVisible: false,
      userPaused: false,
      hasError: false,
      startAutoplay: () => {
        if (controller.hasError) return;

        if (isEmbedSource) {
          setEmbedAutoplayArmed(true);
          sendEmbedCommand("play");
          return;
        }

        const video = videoRef.current;
        if (!video) return;

        setIsAutoplayActive(true);
        if (!userTouchedMuteRef.current) {
          video.defaultMuted = true;
          video.muted = true;
          setIsMuted(true);
        }

        const attemptPlay = () => {
          const playPromise = video.play();
          if (playPromise && typeof playPromise.catch === "function") {
            playPromise.catch((err) => {
              if (err?.name === "AbortError") return;
              // Retry muted if browser blocked unmuted resume
              if (!video.muted) {
                video.muted = true;
                setIsMuted(true);
                video.play().catch(() => {
                  setIsPlaying(false);
                  if (activeVideoController === controller) {
                    activeVideoController = null;
                  }
                });
                return;
              }
              setIsPlaying(false);
              if (activeVideoController === controller) {
                activeVideoController = null;
              }
            });
          }
        };

        attemptPlay();
      },
      pausePlayback: () => {
        setIsAutoplayActive(false);
        if (isEmbedSource) {
          sendEmbedCommand("pause");
          return;
        }
        const video = videoRef.current;
        if (video && !video.paused) {
          video.pause();
        }
      },
    };

    controllerRef.current = controller;

    if (typeof IntersectionObserver === "undefined") {
      controller.isVisible = true;
      visibleVideoControllers.add(controller);
      if (!playOnHover) scheduleActiveVideoSync();
      return () => {
        visibleVideoControllers.delete(controller);
        if (activeVideoController === controller) {
          activeVideoController = null;
        }
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
          if (!controller.isVisible) {
            controller.isVisible = true;
            visibleVideoControllers.add(controller);
            if (!playOnHover && document.visibilityState !== "hidden") {
              scheduleActiveVideoSync();
            }
          }
        } else if (!entry.isIntersecting || entry.intersectionRatio < 0.2) {
          if (controller.isVisible) {
            controller.isVisible = false;
            controller.userPaused = false;
            visibleVideoControllers.delete(controller);
            controller.pausePlayback();
            if (activeVideoController === controller) {
              activeVideoController = null;
            }
            if (!playOnHover) scheduleActiveVideoSync();
          }
        }
      },
      { threshold: [0, 0.2, 0.35, 0.75] }
    );

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        controller.pausePlayback();
        if (activeVideoController === controller) {
          activeVideoController = null;
        }
      } else if (
        controller.isVisible &&
        !controller.userPaused &&
        !playOnHover
      ) {
        scheduleActiveVideoSync();
      }
    };

    observer.observe(container);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      visibleVideoControllers.delete(controller);
      if (activeVideoController === controller) {
        activeVideoController = null;
        if (!playOnHover) scheduleActiveVideoSync();
      }
      controllerRef.current = null;
    };
  }, [src, isEmbedSource, playOnHover]);

  const handleHoverEnter = () => {
    if (!playOnHover || isEmbedSource || hasError) return;
    const video = videoRef.current;
    const controller = controllerRef.current;
    if (!video) return;

    if (activeVideoController && activeVideoController !== controller) {
      activeVideoController.pausePlayback();
    }
    if (controller) {
      controller.userPaused = false;
      activeVideoController = controller;
    }

    video.defaultMuted = true;
    video.muted = true;
    setIsMuted(true);
    setIsAutoplayActive(true);

    const p = video.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        setIsPlaying(false);
      });
    }
  };

  const handleHoverLeave = () => {
    if (!playOnHover || isEmbedSource) return;
    const video = videoRef.current;
    const controller = controllerRef.current;
    setIsAutoplayActive(false);
    if (controller && activeVideoController === controller) {
      activeVideoController = null;
    }
    if (video && !video.paused) {
      video.pause();
    }
  };

  const togglePlay = () => {
    const video = videoRef.current;
    const controller = controllerRef.current;
    if (!video) return;

    if (video.paused || video.ended) {
      if (activeVideoController && activeVideoController !== controller) {
        activeVideoController.pausePlayback();
      }
      if (controller) {
        controller.userPaused = false;
        activeVideoController = controller;
      }
      video.play().catch(() => {
        setIsPlaying(false);
      });
    } else {
      if (controller) {
        controller.userPaused = true;
        if (activeVideoController === controller) {
          activeVideoController = null;
        }
      }
      setIsAutoplayActive(false);
      video.pause();
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    userTouchedMuteRef.current = true;
    const nextMuted = !video.muted;
    video.defaultMuted = nextMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleVolumeChange = (e) => {
    const nextVol = Number(e.target.value);
    const video = videoRef.current;
    userTouchedMuteRef.current = true;
    if (video) {
      video.volume = nextVol;
      video.defaultMuted = nextVol === 0;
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
    <article
      className={`up-card elora-vp-card ${playOnHover ? "is-hover-preview" : ""}`}
      onMouseEnter={handleHoverEnter}
      onMouseLeave={handleHoverLeave}
    >
      <div
        className="elora-vp-stage"
        ref={containerRef}
        style={{ aspectRatio }}
      >
        {embedUrl ? (
          <iframe
            ref={iframeRef}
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
              autoPlay={isAutoplayActive}
              muted={isMuted}
              loop={loop}
              playsInline
              preload={isAutoplayActive ? "auto" : "metadata"}
              className="elora-vp-video"
              onClick={togglePlay}
              onPlay={() => {
                setIsPlaying(true);
                const controller = controllerRef.current;
                if (
                  activeVideoController &&
                  activeVideoController !== controller
                ) {
                  activeVideoController.pausePlayback();
                }
                if (controller) {
                  activeVideoController = controller;
                }
              }}
              onPause={() => setIsPlaying(false)}
              onEnded={() => {
                setIsPlaying(false);
                setIsAutoplayActive(false);
              }}
              onTimeUpdate={() =>
                setCurrentTime(videoRef.current?.currentTime || 0)
              }
              onLoadedMetadata={() => {
                const v = videoRef.current;
                if (!v) return;
                setDuration(v.duration || 0);
                v.volume = volume;
                v.defaultMuted = isMuted;
                v.muted = isMuted;
              }}
              onCanPlay={() => {
                const v = videoRef.current;
                if (
                  v &&
                  v.paused &&
                  activeVideoController === controllerRef.current &&
                  !controllerRef.current?.userPaused
                ) {
                  v.play().catch(() => {});
                }
              }}
              onError={() => {
                setHasError(true);
                if (controllerRef.current) {
                  controllerRef.current.hasError = true;
                  if (activeVideoController === controllerRef.current) {
                    activeVideoController = null;
                    scheduleActiveVideoSync();
                  }
                }
              }}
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
          transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), filter 0.35s ease;
        }

        .elora-vp-card.is-hover-preview:hover .elora-vp-video {
          transform: scale(1.03);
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
