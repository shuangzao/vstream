"use client";
import styled from "@emotion/styled";
import { useRef, useState } from "react";
import { Slider, SliderThumb, SliderTrack } from "react-aria-components";
import { clampTime, formatPlayerTime } from "./format";

export interface BufferedRange {
  start: number;
  end: number;
}

export function SeekBar({
  value,
  duration,
  buffered,
  onScrub,
  onCommit,
}: {
  value: number;
  duration: number;
  buffered: BufferedRange[];
  onScrub: (time: number) => void;
  onCommit: (time: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<{ ratio: number; time: number } | null>(null);
  const safeDuration = duration > 0 ? duration : 1;
  function handleHover(e: React.PointerEvent) {
    const el = trackRef.current;
    if (!el || duration <= 0) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    setHover({ ratio, time: ratio * duration });
  }
  return (
    <Wrap>
      {hover ? (
        <HoverTip style={{ left: `${hover.ratio * 100}%` }} aria-hidden>
          {formatPlayerTime(hover.time)}
        </HoverTip>
      ) : null}
      <StyledSlider
        aria-label="Posisi video"
        minValue={0}
        maxValue={safeDuration}
        step={0.1}
        value={clampTime(value, safeDuration)}
        onChange={(v) => onScrub(Array.isArray(v) ? v[0] : v)}
        onChangeEnd={(v) => onCommit(Array.isArray(v) ? v[0] : v)}
        formatOptions={{ style: "unit", unit: "second" }}
      >
        <StyledTrack
          ref={trackRef}
          onPointerMove={handleHover}
          onPointerLeave={() => setHover(null)}
        >
          {({ state }) => (
            <>
              <Rail />
              {buffered.map((r, i) => (
                <Buffered
                  key={i}
                  style={{
                    left: `${(r.start / safeDuration) * 100}%`,
                    width: `${Math.max(0, ((r.end - r.start) / safeDuration) * 100)}%`,
                  }}
                />
              ))}
              <Played style={{ width: `${state.getThumbPercent(0) * 100}%` }} />
              <StyledThumb />
            </>
          )}
        </StyledTrack>
      </StyledSlider>
    </Wrap>
  );
}

const Wrap = styled.div`
  position: relative;
  flex: 1;
  min-width: 0;
  padding: 6px 0 2px;
`;
const HoverTip = styled.div`
  position: absolute;
  bottom: 26px;
  transform: translateX(-50%);
  background: rgba(10, 10, 14, 0.92);
  color: #fff;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  padding: 3px 8px;
  border-radius: 6px;
  pointer-events: none;
  white-space: nowrap;
  z-index: 3;
`;
const StyledSlider = styled(Slider)`
  width: 100%;
  touch-action: none;
`;
const StyledTrack = styled(SliderTrack)`
  position: relative;
  height: 18px;
  width: 100%;
  cursor: pointer;
`;
const Rail = styled.div`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 100%;
  height: 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.28);
  transition: height 0.15s ease;
`;
const Buffered = styled.div`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  height: 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.45);
`;
const Played = styled.div`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  height: 4px;
  border-radius: 999px;
  background: ${(p) => p.theme.colors.accent};
`;
const StyledThumb = styled(SliderThumb)`
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: ${(p) => p.theme.colors.accent};
  top: 50%;
  transform: translateY(-50%);
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.5);
  cursor: pointer;
  &[data-focus-visible] {
    outline: 2px solid #fff;
    outline-offset: 2px;
  }
  &[data-dragging] {
    width: 18px;
    height: 18px;
  }
  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;
