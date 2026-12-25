"use client";
import { useEffect } from "react";

export interface PlayerKeyboardActions {
  togglePlay: () => void;
  seekBy: (seconds: number) => void;
  seekToPercent: (percent: number) => void;
  changeVolume: (delta: number) => void;
  toggleMute: () => void;
  toggleFullscreen: () => void;
  stepSpeed: (direction: 1 | -1) => void;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

/** Shortcut keyboard player; tidak aktif saat mengetik di form. */
export function usePlayerKeyboard(actions: PlayerKeyboardActions, enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isTypingTarget(e.target)) return;
      const key = e.key;
      const lower = key.toLowerCase();
      if (key === " " || lower === "k") {
        e.preventDefault();
        actions.togglePlay();
      } else if (lower === "j") actions.seekBy(-10);
      else if (lower === "l") actions.seekBy(10);
      else if (key === "ArrowLeft") actions.seekBy(-5);
      else if (key === "ArrowRight") actions.seekBy(5);
      else if (key === "ArrowUp") {
        e.preventDefault();
        actions.changeVolume(0.05);
      } else if (key === "ArrowDown") {
        e.preventDefault();
        actions.changeVolume(-0.05);
      } else if (lower === "m") actions.toggleMute();
      else if (lower === "f") actions.toggleFullscreen();
      else if (key === ">" || (e.shiftKey && key === ".")) actions.stepSpeed(1);
      else if (key === "<" || (e.shiftKey && key === ",")) actions.stepSpeed(-1);
      else if (/^[0-9]$/.test(key)) actions.seekToPercent(Number(key) * 10);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [actions, enabled]);
}
