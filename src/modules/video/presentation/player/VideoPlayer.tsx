"use client";
import styled from "@emotion/styled";
import Hls from "hls.js";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  Loader2,
  Maximize,
  Minimize,
  Monitor,
  Pause,
  PictureInPicture2,
  Play,
  RotateCcw,
  Share2,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { createClient } from "@/infrastructure/supabase/client";
import { IconButton } from "./controls";
import { clampTime, formatPlayerTime, isResumable, parseStartTime, stepSpeed } from "./format";
import { SeekBar, type BufferedRange } from "./SeekBar";
import { SettingsMenu, type QualityLevel } from "./SettingsMenu";
import { usePlayerKeyboard } from "./usePlayerKeyboard";
import { VolumeControl } from "./VolumeControl";

export interface VideoPlayerProps {
  src: string | null;
  poster?: string | null;
  title: string;
  videoId?: string;
  nextVideoId?: string | null;
}

export function VideoPlayer({ src, poster, title, videoId, nextVideoId }: VideoPlayerProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const hideTimer = useRef<number | null>(null);
  const tapRef = useRef<{ time: number; zone: string } | null>(null);
  const singleTapTimer = useRef<number | null>(null);
  const lastSaved = useRef(0);
  const userIdRef = useRef<string | null>(null);
  const startedRef = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState<BufferedRange[]>([]);
  const [scrubbing, setScrubbing] = useState<number | null>(null);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [levels, setLevels] = useState<QualityLevel[]>([]);
  const [level, setLevel] = useState(-1);
  const [loop, setLoop] = useState(false);
  const [autoplayNext, setAutoplayNext] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [theater, setTheater] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(0);
  useEffect(() => {
    if (!theater) return;
    const update = () => setViewportWidth(document.documentElement.clientWidth);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [theater]);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [skipFlash, setSkipFlash] = useState<{ side: "left" | "right"; key: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const [resumeNote, setResumeNote] = useState<number | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [pipSupported] = useState(
    () => typeof document !== "undefined" && "pictureInPictureEnabled" in document,
  );

  const progressKey = useMemo(
    () => `vstream-progress-${videoId ?? src ?? "video"}`,
    [videoId, src],
  );

  const saveProgress = useCallback(
    (force = false) => {
      const video = videoRef.current;
      if (!video || !startedRef.current) return;
      const now = Date.now();
      if (!force && now - lastSaved.current < 5000) return;
      lastSaved.current = now;
      try {
        if (isResumable(video.currentTime, video.duration)) {
          localStorage.setItem(progressKey, String(Math.floor(video.currentTime)));
        } else if (video.duration > 0 && video.currentTime >= video.duration - 10) {
          localStorage.removeItem(progressKey);
        }
      } catch {
        /* penyimpanan lokal tidak tersedia */
      }
      const supabase = createClient();
      if (supabase && userIdRef.current && videoId) {
        void supabase.from("watch_history").upsert(
          {
            user_id: userIdRef.current,
            video_id: videoId,
            progress_seconds: Math.floor(video.currentTime),
            watched_at: new Date().toISOString(),
          },
          { onConflict: "user_id,video_id" },
        );
      }
    },
    [progressKey, videoId],
  );

  // Muat sumber: HLS.js untuk .m3u8, native untuk MP4/WebM (termasuk Safari HLS).
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;
    setError(null);
    startedRef.current = false;
    let hls: Hls | null = null;
    if (src.includes(".m3u8") && Hls.isSupported()) {
      hls = new Hls({ enableWorker: true });
      hlsRef.current = hls;
      hls.loadSource(src);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () =>
        setLevels(hls?.levels.map((l) => ({ height: l.height })) ?? []),
      );
      hls.on(Hls.Events.ERROR, (_e, data) => {
        if (!data.fatal || !hls) return;
        if (data.type === Hls.ErrorTypes.NETWORK_ERROR) hls.startLoad();
        else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) hls.recoverMediaError();
        else setError("Video gagal dimuat.");
      });
    } else {
      video.src = src;
    }
    return () => {
      hls?.destroy();
      hlsRef.current = null;
    };
  }, [src, reloadKey]);

  useEffect(() => {
    if (hlsRef.current) hlsRef.current.currentLevel = level;
  }, [level]);
  useEffect(() => {
    if (videoRef.current) videoRef.current.playbackRate = speed;
  }, [speed]);
  useEffect(() => {
    if (videoRef.current) videoRef.current.loop = loop;
  }, [loop]);
  useEffect(() => {
    // Preferensi tersimpan di localStorage (sistem eksternal) dimuat saat tampil.
    try {
      const saved = localStorage.getItem("vstream-autoplay-next");
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved !== null) setAutoplayNext(saved === "1");
      const vol = Number(localStorage.getItem("vstream-volume"));
      if (Number.isFinite(vol) && vol >= 0 && vol <= 1 && vol > 0) setVolume(vol);
    } catch {
      /* abaikan */
    }
    const supabase = createClient();
    if (supabase) {
      void supabase.auth.getUser().then(({ data }) => {
        userIdRef.current = data.user?.id ?? null;
      });
    }
  }, []);
  useEffect(() => {
    const onFs = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    const onVisibility = () => {
      if (document.visibilityState === "hidden") saveProgress(true);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("fullscreenchange", onFs);
      document.removeEventListener("visibilitychange", onVisibility);
      saveProgress(true);
    };
  }, [saveProgress]);

  const showControls = useCallback(() => {
    setControlsVisible(true);
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) setControlsVisible(false);
    }, 2600);
  }, []);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) void video.play().catch(() => undefined);
    else video.pause();
    showControls();
  }, [showControls]);

  const seekTo = useCallback((time: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = clampTime(time, video.duration || 0);
    setCurrentTime(video.currentTime);
    setEnded(false);
  }, []);

  const seekBy = useCallback(
    (seconds: number) => {
      const video = videoRef.current;
      if (!video) return;
      seekTo(video.currentTime + seconds);
      if (Math.abs(seconds) >= 10) {
        setSkipFlash({ side: seconds < 0 ? "left" : "right", key: Date.now() });
      }
      showControls();
    },
    [seekTo, showControls],
  );

  const applyVolume = useCallback((v: number) => {
    const video = videoRef.current;
    const clamped = Math.min(1, Math.max(0, v));
    setVolume(clamped);
    setMuted(clamped === 0);
    if (video) {
      video.volume = clamped;
      video.muted = clamped === 0;
    }
    try {
      localStorage.setItem("vstream-volume", String(clamped));
    } catch {
      /* abaikan */
    }
  }, []);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    setMuted((m) => {
      const next = !m;
      if (video) video.muted = next;
      return next;
    });
  }, []);

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    else void el.requestFullscreen().catch(() => undefined);
  }, []);

  const keyboardActions = useMemo(
    () => ({
      togglePlay,
      seekBy,
      seekToPercent: (percent: number) => {
        const video = videoRef.current;
        if (video && video.duration > 0) seekTo((percent / 100) * video.duration);
      },
      changeVolume: (delta: number) => applyVolume((muted ? 0 : volume) + delta),
      toggleMute,
      toggleFullscreen,
      stepSpeed: (direction: 1 | -1) => setSpeed((s) => stepSpeed(s, direction)),
    }),
    [togglePlay, seekBy, seekTo, applyVolume, muted, volume, toggleMute, toggleFullscreen],
  );
  usePlayerKeyboard(keyboardActions, Boolean(src));

  function handleLoadedMetadata() {
    const video = videoRef.current;
    if (!video) return;
    setDuration(video.duration || 0);
    video.volume = volume;
    video.playbackRate = speed;
    const fromQuery = parseStartTime(window.location.search);
    if (fromQuery !== null) {
      seekTo(fromQuery);
      startedRef.current = true;
      return;
    }
    try {
      const saved = Number(localStorage.getItem(progressKey));
      if (isResumable(saved, video.duration)) {
        seekTo(saved);
        setResumeNote(saved);
      }
    } catch {
      /* abaikan */
    }
    startedRef.current = true;
  }

  function handleTimeUpdate() {
    const video = videoRef.current;
    if (!video) return;
    if (scrubbing === null) setCurrentTime(video.currentTime);
    const ranges: BufferedRange[] = [];
    for (let i = 0; i < video.buffered.length; i++) {
      ranges.push({ start: video.buffered.start(i), end: video.buffered.end(i) });
    }
    setBuffered(ranges);
    saveProgress();
  }

  function handleEnded() {
    setEnded(true);
    setPlaying(false);
    setControlsVisible(true);
    saveProgress(true);
    if (!loop && autoplayNext && nextVideoId) {
      router.push(`/watch/${nextVideoId}`);
    }
  }

  function handleSurfaceClick(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    const zone = ratio < 0.35 ? "left" : ratio > 0.65 ? "right" : "center";
    const now = Date.now();
    const last = tapRef.current;
    if (last && now - last.time < 320 && last.zone === zone && zone !== "center") {
      if (singleTapTimer.current) window.clearTimeout(singleTapTimer.current);
      tapRef.current = null;
      seekBy(zone === "left" ? -10 : 10);
      return;
    }
    tapRef.current = { time: now, zone };
    if (singleTapTimer.current) window.clearTimeout(singleTapTimer.current);
    singleTapTimer.current = window.setTimeout(() => {
      tapRef.current = null;
      togglePlay();
    }, 320);
  }

  async function handleShare() {
    const video = videoRef.current;
    const url = new URL(window.location.href);
    if (video && video.currentTime >= 1)
      url.searchParams.set("t", String(Math.floor(video.currentTime)));
    else url.searchParams.delete("t");
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Salin tautan video:", url.toString());
    }
  }

  async function handlePip() {
    const video = videoRef.current as
      (HTMLVideoElement & { requestPictureInPicture?: () => Promise<void> }) | null;
    if (!video?.requestPictureInPicture) return;
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else await video.requestPictureInPicture();
    } catch {
      /* PiP tidak tersedia */
    }
  }

  function handleRetry() {
    setError(null);
    setBuffering(true);
    setReloadKey((k) => k + 1);
  }

  if (!src) {
    return (
      <PlayerBox>
        <AlertTriangle size={36} aria-hidden />
        <span>Video belum siap diputar.</span>
      </PlayerBox>
    );
  }

  const displayTime = scrubbing ?? currentTime;
  return (
    <Shell
      data-theater={theater || undefined}
      data-fullscreen={fullscreen || undefined}
      style={
        theater && viewportWidth
          ? { width: viewportWidth, marginLeft: `calc(50% - ${viewportWidth / 2}px)` }
          : undefined
      }
    >
      <Stage
        ref={containerRef}
        onMouseMove={showControls}
        onTouchStart={showControls}
        data-hide-cursor={!controlsVisible && playing ? true : undefined}
      >
        <StyledVideo
          ref={videoRef}
          playsInline
          poster={poster ?? undefined}
          aria-label={title}
          preload="metadata"
          onLoadedMetadata={handleLoadedMetadata}
          onDurationChange={() => setDuration(videoRef.current?.duration || 0)}
          onTimeUpdate={handleTimeUpdate}
          onProgress={handleTimeUpdate}
          onPlay={() => {
            setPlaying(true);
            setEnded(false);
            showControls();
          }}
          onPause={() => {
            setPlaying(false);
            setControlsVisible(true);
            saveProgress(true);
          }}
          onEnded={handleEnded}
          onWaiting={() => setBuffering(true)}
          onStalled={() => setBuffering(true)}
          onPlaying={() => setBuffering(false)}
          onCanPlay={() => setBuffering(false)}
          onError={() => {
            if (videoRef.current?.error) setError("Video gagal dimuat.");
          }}
          onVolumeChange={() => {
            const video = videoRef.current;
            if (video) {
              setVolume(video.volume);
              setMuted(video.muted);
            }
          }}
        />
        <Surface
          role="button"
          aria-label={playing ? "Jeda video" : "Putar video"}
          tabIndex={-1}
          onClick={handleSurfaceClick}
          onDoubleClick={(e) => e.preventDefault()}
        />
        {skipFlash ? (
          <SkipFlash
            key={skipFlash.key}
            data-side={skipFlash.side}
            onAnimationEnd={() => setSkipFlash(null)}
            aria-hidden
          >
            {skipFlash.side === "left" ? (
              <RotateCcw size={34} aria-hidden />
            ) : (
              <RotateCcw size={34} style={{ transform: "scaleX(-1)" }} aria-hidden />
            )}
            <span>{skipFlash.side === "left" ? "-10 detik" : "+10 detik"}</span>
          </SkipFlash>
        ) : null}
        {buffering && !error ? (
          <CenterOverlay aria-label="Memuat video">
            <SpinIcon size={52} aria-hidden />
          </CenterOverlay>
        ) : null}
        {!playing && !buffering && !error ? (
          <CenterOverlay>
            <BigPlay
              type="button"
              aria-label={ended ? "Putar ulang video" : "Putar video"}
              onClick={() => {
                if (ended) seekTo(0);
                togglePlay();
              }}
            >
              {ended ? <RotateCcw size={34} aria-hidden /> : <Play size={38} aria-hidden />}
            </BigPlay>
          </CenterOverlay>
        ) : null}
        {error ? (
          <CenterOverlay>
            <ErrorCard role="alert">
              <AlertTriangle size={32} aria-hidden />
              <p>{error}</p>
              <RetryButton type="button" onClick={handleRetry}>
                Coba lagi
              </RetryButton>
            </ErrorCard>
          </CenterOverlay>
        ) : null}
        {resumeNote !== null ? (
          <ResumeChip>
            <span>Dilanjutkan dari {formatPlayerTime(resumeNote)}</span>
            <button
              type="button"
              onClick={() => {
                seekTo(0);
                setResumeNote(null);
              }}
            >
              Mulai dari awal
            </button>
            <button
              type="button"
              aria-label="Tutup pemberitahuan"
              onClick={() => setResumeNote(null)}
            >
              Tutup
            </button>
          </ResumeChip>
        ) : null}
        <Chrome data-visible={controlsVisible || !playing ? true : undefined}>
          <TopGradient aria-hidden>
            <TitleText>{title}</TitleText>
          </TopGradient>
          <BottomGradient>
            <SeekBar
              value={displayTime}
              duration={duration}
              buffered={buffered}
              onScrub={(t) => setScrubbing(t)}
              onCommit={(t) => {
                setScrubbing(null);
                seekTo(t);
                showControls();
              }}
            />
            <ControlRow>
              <IconButton aria-label={playing ? "Jeda" : "Putar"} onPress={togglePlay}>
                {playing ? <Pause size={22} aria-hidden /> : <Play size={22} aria-hidden />}
              </IconButton>
              <IconButton aria-label="Mundur 10 detik" onPress={() => seekBy(-10)}>
                <SkipBack size={20} aria-hidden />
              </IconButton>
              <IconButton aria-label="Maju 10 detik" onPress={() => seekBy(10)}>
                <SkipForward size={20} aria-hidden />
              </IconButton>
              <VolumeControl
                volume={volume}
                muted={muted}
                onVolume={applyVolume}
                onToggleMute={toggleMute}
              />
              <TimeText aria-hidden>
                {formatPlayerTime(displayTime)} / {formatPlayerTime(duration)}
              </TimeText>
              <Spacer />
              {copied ? <CopiedNote role="status">Tautan disalin</CopiedNote> : null}
              <IconButton aria-label="Bagikan tautan pada posisi ini" onPress={handleShare}>
                {copied ? <Check size={20} aria-hidden /> : <Share2 size={20} aria-hidden />}
              </IconButton>
              <SettingsMenu
                levels={levels}
                level={level}
                onLevel={setLevel}
                speed={speed}
                onSpeed={setSpeed}
                loop={loop}
                onLoop={setLoop}
                autoplayNext={autoplayNext}
                onAutoplayNext={(v) => {
                  setAutoplayNext(v);
                  try {
                    localStorage.setItem("vstream-autoplay-next", v ? "1" : "0");
                  } catch {
                    /* abaikan */
                  }
                }}
                hasNext={Boolean(nextVideoId)}
              />
              {pipSupported ? (
                <IconButton aria-label="Gambar dalam gambar" onPress={handlePip}>
                  <PictureInPicture2 size={20} aria-hidden />
                </IconButton>
              ) : null}
              {!fullscreen ? (
                <IconButton
                  aria-label={theater ? "Keluar mode teater" : "Mode teater"}
                  active={theater}
                  onPress={() => setTheater((t) => !t)}
                >
                  <Monitor size={20} aria-hidden />
                </IconButton>
              ) : null}
              <IconButton
                aria-label={fullscreen ? "Keluar layar penuh" : "Layar penuh"}
                onPress={toggleFullscreen}
              >
                {fullscreen ? (
                  <Minimize size={20} aria-hidden />
                ) : (
                  <Maximize size={20} aria-hidden />
                )}
              </IconButton>
            </ControlRow>
          </BottomGradient>
        </Chrome>
      </Stage>
    </Shell>
  );
}

const Shell = styled.div`
  &[data-theater] {
    /* Lebar + margin diisi JS dari clientWidth (tanpa scrollbar). */
    padding: 0 clamp(8px, 3vw, 40px);
    box-sizing: border-box;
  }
`;
const Stage = styled.div`
  position: relative;
  background: #000;
  border-radius: ${(p) => p.theme.radius.md};
  overflow: hidden;
  aspect-ratio: 16 / 9;
  max-height: 82vh;
  width: 100%;
  @media (max-width: 900px) {
    border-radius: 0;
    max-height: none;
  }
  &:fullscreen {
    border-radius: 0;
    max-height: none;
    aspect-ratio: auto;
    height: 100%;
  }
  &[data-hide-cursor] {
    cursor: none;
  }
`;
const StyledVideo = styled.video`
  width: 100%;
  height: 100%;
  display: block;
  object-fit: contain;
  background: #000;
`;
const Surface = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
`;
const CenterOverlay = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
`;
const BigPlay = styled.button`
  pointer-events: auto;
  width: 76px;
  height: 76px;
  border-radius: 50%;
  border: none;
  background: rgba(10, 10, 14, 0.72);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  backdrop-filter: blur(4px);
  transition:
    transform 0.15s ease,
    background 0.15s ease;
  &:hover {
    background: ${(p) => p.theme.colors.accent};
    transform: scale(1.06);
  }
  &:focus-visible {
    outline: 3px solid #fff;
    outline-offset: 3px;
  }
  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;
const SpinIcon = styled(Loader2)`
  color: #fff;
  animation: player-spin 0.9s linear infinite;
  @keyframes player-spin {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    animation-duration: 2.4s;
  }
`;
const SkipFlash = styled.div`
  position: absolute;
  top: 50%;
  z-index: 2;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.8);
  pointer-events: none;
  animation: player-skip 0.65s ease forwards;
  &[data-side="left"] {
    left: 12%;
  }
  &[data-side="right"] {
    right: 12%;
  }
  @keyframes player-skip {
    0% {
      opacity: 0;
      scale: 0.8;
    }
    25% {
      opacity: 1;
      scale: 1.08;
    }
    100% {
      opacity: 0;
      scale: 1;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    animation-duration: 0.01s;
  }
`;
const Chrome = styled.div`
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.25s ease;
  &[data-visible] {
    opacity: 1;
  }
  &[data-visible] > * {
    pointer-events: auto;
  }
  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;
const TopGradient = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  padding: 14px 16px 28px;
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.65), transparent);
  pointer-events: none !important;
`;
const TitleText = styled.div`
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.7);
`;
const BottomGradient = styled.div`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 26px 12px 6px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.78), transparent);
`;
const ControlRow = styled.div`
  display: flex;
  align-items: center;
  gap: 2px;
`;
const TimeText = styled.span`
  color: #fff;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  margin-left: 8px;
  white-space: nowrap;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.8);
`;
const Spacer = styled.div`
  flex: 1;
`;
const CopiedNote = styled.span`
  color: #fff;
  font-size: 13px;
  margin-right: 6px;
`;
const ErrorCard = styled.div`
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  color: #fff;
  background: rgba(12, 12, 16, 0.88);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 16px;
  padding: 22px 28px;
  p {
    margin: 0;
    font-size: 14px;
  }
`;
const RetryButton = styled.button`
  border: none;
  border-radius: 999px;
  padding: 9px 20px;
  background: ${(p) => p.theme.colors.accent};
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  &:focus-visible {
    outline: 2px solid #fff;
    outline-offset: 2px;
  }
`;
const ResumeChip = styled.div`
  position: absolute;
  left: 14px;
  bottom: 86px;
  z-index: 4;
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(12, 12, 16, 0.92);
  color: #fff;
  font-size: 13px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 999px;
  padding: 8px 8px 8px 16px;
  button {
    border: none;
    background: rgba(255, 255, 255, 0.14);
    color: #fff;
    border-radius: 999px;
    padding: 5px 12px;
    font-size: 13px;
    cursor: pointer;
    &:focus-visible {
      outline: 2px solid #fff;
    }
  }
`;
const PlayerBox = styled.div`
  aspect-ratio: 16 / 9;
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
  justify-content: center;
  background: ${(p) => p.theme.colors.surface2};
  color: ${(p) => p.theme.colors.muted};
  border-radius: ${(p) => p.theme.radius.md};
  @media (max-width: 900px) {
    border-radius: 0;
  }
`;
