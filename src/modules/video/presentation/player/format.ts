/** Util murni player: format waktu, parsing ?t=, kecepatan. */
export const PLAYBACK_SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2] as const;

export function formatPlayerTime(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "0:00";
  const s = Math.floor(totalSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = h > 0 ? String(m).padStart(2, "0") : String(m);
  return `${h > 0 ? `${h}:` : ""}${mm}:${String(sec).padStart(2, "0")}`;
}

export function clampTime(value: number, duration: number): number {
  if (!Number.isFinite(value)) return 0;
  if (!Number.isFinite(duration) || duration <= 0) return Math.max(0, value);
  return Math.min(Math.max(0, value), duration);
}

/** Baca detik awal dari query ?t= (detik polos, mis. ?t=83). */
export function parseStartTime(search: string): number | null {
  const raw = new URLSearchParams(search).get("t");
  if (raw === null) return null;
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : null;
}

export function stepSpeed(current: number, direction: 1 | -1): number {
  const idx = PLAYBACK_SPEEDS.findIndex((s) => Math.abs(s - current) < 0.001);
  const base = idx === -1 ? PLAYBACK_SPEEDS.indexOf(1) : idx;
  const next = Math.min(PLAYBACK_SPEEDS.length - 1, Math.max(0, base + direction));
  return PLAYBACK_SPEEDS[next];
}

/** Posisi layak dilanjutkan: sudah lewat intro dan belum dekat akhir. */
export function isResumable(position: number, duration: number): boolean {
  return (
    Number.isFinite(position) &&
    Number.isFinite(duration) &&
    duration > 0 &&
    position > 5 &&
    position < duration - 10
  );
}
