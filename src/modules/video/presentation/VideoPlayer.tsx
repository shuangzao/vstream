"use client";
import styled from "@emotion/styled";
import Hls from "hls.js";
import { useEffect, useRef, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Select } from "@/shared/components/ui";
export function VideoPlayer({
  src,
  poster,
  title,
}: {
  src: string | null;
  poster?: string | null;
  title: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [levels, setLevels] = useState<{ height: number }[]>([]);
  const [level, setLevel] = useState(-1);
  const [speed, setSpeed] = useState(1);
  const hlsRef = useRef<Hls | null>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video || !src) return;
    setError(null);
    if (src.includes(".m3u8") && Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true });
      hlsRef.current = hls;
      hls.loadSource(src);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () =>
        setLevels(hls.levels.map((l) => ({ height: l.height }))),
      );
      hls.on(Hls.Events.ERROR, (_e, data) => {
        if (data.fatal) setError("Video gagal dimuat. Coba muat ulang halaman.");
      });
      return () => {
        hls.destroy();
        hlsRef.current = null;
      };
    }
    video.src = src;
  }, [src]);
  useEffect(() => {
    if (hlsRef.current) hlsRef.current.currentLevel = level;
  }, [level]);
  useEffect(() => {
    if (ref.current) ref.current.playbackRate = speed;
  }, [speed]);
  if (!src)
    return (
      <PlayerBox>
        <AlertTriangle size={36} aria-hidden />
        <span>Video belum siap diputar.</span>
      </PlayerBox>
    );
  return (
    <div>
      <StyledVideo
        ref={ref}
        controls
        playsInline
        poster={poster ?? undefined}
        aria-label={title}
        preload="metadata"
      />
      <Controls>
        {levels.length > 1 ? (
          <label>
            Kualitas{" "}
            <Select
              value={level}
              onChange={(e) => setLevel(Number(e.target.value))}
              aria-label="Kualitas video"
            >
              <option value={-1}>Otomatis</option>
              {levels.map((l, i) => (
                <option key={i} value={i}>
                  {l.height}p
                </option>
              ))}
            </Select>
          </label>
        ) : null}
        <label>
          Kecepatan{" "}
          <Select
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            aria-label="Kecepatan putar"
          >
            {[0.5, 0.75, 1, 1.25, 1.5, 2].map((s) => (
              <option key={s} value={s}>
                {s}x
              </option>
            ))}
          </Select>
        </label>
      </Controls>
      {error ? <ErrorText role="alert">{error}</ErrorText> : null}
    </div>
  );
}
const StyledVideo = styled.video`
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #000;
  border-radius: ${(p) => p.theme.radius.md};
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
`;
const Controls = styled.div`
  display: flex;
  gap: 20px;
  margin-top: 10px;
  font-size: 14px;
  color: ${(p) => p.theme.colors.muted};
`;
const ErrorText = styled.p`
  color: ${(p) => p.theme.colors.danger};
`;
