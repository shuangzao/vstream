"use client";
import styled from "@emotion/styled";
import { Slider, SliderThumb, SliderTrack } from "react-aria-components";
import { Volume1, Volume2, VolumeX } from "lucide-react";
import { IconButton } from "./controls";

export function VolumeControl({
  volume,
  muted,
  onVolume,
  onToggleMute,
}: {
  volume: number;
  muted: boolean;
  onVolume: (v: number) => void;
  onToggleMute: () => void;
}) {
  const effective = muted ? 0 : volume;
  return (
    <Wrap>
      <IconButton
        aria-label={muted || volume === 0 ? "Nyalakan suara" : "Bisukan suara"}
        onPress={onToggleMute}
      >
        {effective === 0 ? (
          <VolumeX size={20} aria-hidden />
        ) : effective < 0.5 ? (
          <Volume1 size={20} aria-hidden />
        ) : (
          <Volume2 size={20} aria-hidden />
        )}
      </IconButton>
      <StyledSlider
        aria-label="Volume"
        minValue={0}
        maxValue={100}
        step={1}
        value={Math.round(effective * 100)}
        onChange={(v) => onVolume((Array.isArray(v) ? v[0] : v) / 100)}
      >
        <StyledTrack>
          {({ state }) => (
            <>
              <Rail />
              <Filled style={{ width: `${state.getThumbPercent(0) * 100}%` }} />
              <StyledThumb />
            </>
          )}
        </StyledTrack>
      </StyledSlider>
    </Wrap>
  );
}

const Wrap = styled.div`
  display: flex;
  align-items: center;
  gap: 2px;
  &:hover > div:last-child,
  &:focus-within > div:last-child {
    width: 72px;
    opacity: 1;
  }
  @media (max-width: 640px) {
    display: none;
  }
`;
const StyledSlider = styled(Slider)`
  width: 0;
  opacity: 0;
  overflow: hidden;
  transition:
    width 0.2s ease,
    opacity 0.2s ease;
  touch-action: none;
  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;
const StyledTrack = styled(SliderTrack)`
  position: relative;
  height: 20px;
  width: 72px;
  cursor: pointer;
`;
const Rail = styled.div`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 100%;
  height: 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.3);
`;
const Filled = styled.div`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  height: 4px;
  border-radius: 999px;
  background: #fff;
`;
const StyledThumb = styled(SliderThumb)`
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #fff;
  top: 50%;
  transform: translateY(-50%);
  cursor: pointer;
  &[data-focus-visible] {
    outline: 2px solid ${(p) => p.theme.colors.accent};
    outline-offset: 2px;
  }
`;
