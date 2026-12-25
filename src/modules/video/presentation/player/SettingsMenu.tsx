"use client";
import styled from "@emotion/styled";
import { useState } from "react";
import { Button, Dialog, DialogTrigger, Popover } from "react-aria-components";
import {
  Check,
  ChevronRight,
  Gauge,
  MonitorPlay,
  Repeat,
  Settings,
  SkipForward,
} from "lucide-react";
import { IconButton } from "./controls";
import { PLAYBACK_SPEEDS } from "./format";

export interface QualityLevel {
  height: number;
}

export function SettingsMenu({
  levels,
  level,
  onLevel,
  speed,
  onSpeed,
  loop,
  onLoop,
  autoplayNext,
  onAutoplayNext,
  hasNext,
}: {
  levels: QualityLevel[];
  level: number;
  onLevel: (v: number) => void;
  speed: number;
  onSpeed: (v: number) => void;
  loop: boolean;
  onLoop: (v: boolean) => void;
  autoplayNext: boolean;
  onAutoplayNext: (v: boolean) => void;
  hasNext: boolean;
}) {
  const [view, setView] = useState<"main" | "quality" | "speed">("main");
  const qualityLabel =
    level === -1 ? "Otomatis" : levels[level] ? `${levels[level].height}p` : "Otomatis";
  return (
    <DialogTrigger
      onOpenChange={(open) => {
        if (!open) setView("main");
      }}
    >
      <IconButton aria-label="Pengaturan pemutar">
        <Settings size={20} aria-hidden />
      </IconButton>
      <StyledPopover placement="top end" offset={8}>
        <StyledDialog aria-label="Pengaturan pemutar">
          {view === "main" ? (
            <>
              {levels.length > 1 ? (
                <Row onPress={() => setView("quality")}>
                  <MonitorPlay size={18} aria-hidden />
                  <span>Kualitas</span>
                  <Value>
                    {qualityLabel}
                    <ChevronRight size={16} aria-hidden />
                  </Value>
                </Row>
              ) : null}
              <Row onPress={() => setView("speed")}>
                <Gauge size={18} aria-hidden />
                <span>Kecepatan</span>
                <Value>
                  {speed === 1 ? "Normal" : `${speed}x`}
                  <ChevronRight size={16} aria-hidden />
                </Value>
              </Row>
              <Row aria-pressed={loop} onPress={() => onLoop(!loop)}>
                <Repeat size={18} aria-hidden />
                <span>Ulangi video</span>
                <Value>{loop ? <Check size={18} aria-hidden /> : null}</Value>
              </Row>
              {hasNext ? (
                <Row aria-pressed={autoplayNext} onPress={() => onAutoplayNext(!autoplayNext)}>
                  <SkipForward size={18} aria-hidden />
                  <span>Putar berikutnya otomatis</span>
                  <Value>{autoplayNext ? <Check size={18} aria-hidden /> : null}</Value>
                </Row>
              ) : null}
            </>
          ) : view === "quality" ? (
            <>
              <Heading>Kualitas</Heading>
              <Row aria-pressed={level === -1} onPress={() => onLevel(-1)}>
                <span>Otomatis</span>
                <Value>{level === -1 ? <Check size={18} aria-hidden /> : null}</Value>
              </Row>
              {levels.map((l, i) => (
                <Row key={i} aria-pressed={level === i} onPress={() => onLevel(i)}>
                  <span>{l.height}p</span>
                  <Value>{level === i ? <Check size={18} aria-hidden /> : null}</Value>
                </Row>
              ))}
            </>
          ) : (
            <>
              <Heading>Kecepatan</Heading>
              {PLAYBACK_SPEEDS.map((s) => (
                <Row key={s} aria-pressed={speed === s} onPress={() => onSpeed(s)}>
                  <span>{s === 1 ? "Normal" : `${s}x`}</span>
                  <Value>{speed === s ? <Check size={18} aria-hidden /> : null}</Value>
                </Row>
              ))}
            </>
          )}
        </StyledDialog>
      </StyledPopover>
    </DialogTrigger>
  );
}

const StyledPopover = styled(Popover)`
  background: rgba(18, 18, 24, 0.96);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 14px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.55);
  padding: 6px;
  min-width: 260px;
  max-width: min(320px, 92vw);
  max-height: 70vh;
  overflow-y: auto;
  z-index: 50;
  &[data-entering] {
    animation: player-pop 0.16s ease;
  }
  @keyframes player-pop {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;
const StyledDialog = styled(Dialog)`
  outline: none;
  display: flex;
  flex-direction: column;
`;
const Heading = styled.div`
  font-size: 13px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.65);
  padding: 8px 10px 4px;
`;
const Row = styled(Button)`
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px;
  border: none;
  border-radius: 9px;
  background: transparent;
  color: #fff;
  font-size: 14px;
  text-align: left;
  cursor: pointer;
  &[data-hovered],
  &[data-focus-visible] {
    background: rgba(255, 255, 255, 0.12);
    outline: none;
  }
  span:first-of-type {
    flex: 1;
  }
`;
const Value = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 2px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 13px;
  min-width: 20px;
  justify-content: flex-end;
`;
