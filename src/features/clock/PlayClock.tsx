import { useEffect } from 'react';
import { useGame } from '../../state/store';
import styles from './PlayClock.module.css';

const TICK_MS = 1000;
/** A longer gap means the tab was asleep or the device was closed; that time is not counted. */
const MAX_GAP_MS = 3000;

/**
 * Runs the play clock. It starts when the player leaves the opening story and
 * enters Vila do Sol, and stops when the last report answer is submitted.
 * Only time with the game open and visible is counted.
 */
export function usePlayClock() {
  // Runs in every phase so the teacher can see time per phase; the store decides what the player's clock counts.
  const running = useGame((s) => s.sessionActive && s.phase !== 'start');
  const addPlayTime = useGame((s) => s.addPlayTime);

  useEffect(() => {
    if (!running) return;
    let last = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      const gap = now - last;
      last = now;
      if (document.visibilityState === 'visible' && gap <= MAX_GAP_MS) addPlayTime(gap);
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [running, addPlayTime]);
}

/** 754000 → "12:34"; an hour or more → "1:02:34". */
export function formatPlayTime(ms: number): string {
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = h ? String(m).padStart(2, '0') : String(m);
  return `${h ? `${h}:` : ''}${mm}:${String(s).padStart(2, '0')}`;
}

/** An old detective's pocket watch in gold; the red hand moves one step each second the clock is running. */
function PocketWatch({ ms }: { ms: number }) {
  const seconds = Math.floor(ms / 1000);
  return (
    <svg className={styles.watch} viewBox="0 0 40 48" aria-hidden="true">
      {/* The bow and the winding crown. */}
      <circle cx="20" cy="5" r="4" fill="none" stroke="#c99a2e" strokeWidth="2.2" />
      <rect x="17" y="7.5" width="6" height="5" rx="1" fill="#e0b64a" />
      <circle cx="20" cy="29" r="18" fill="#c99a2e" />
      <circle cx="20" cy="29" r="16" fill="#f3d98a" />
      <circle cx="20" cy="29" r="13.5" fill="#fffaec" stroke="#8a6a1c" strokeWidth="0.8" />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1="20" y1="17" x2="20" y2={i % 3 ? 18.6 : 20} stroke="#4a3a14" strokeWidth={i % 3 ? 0.7 : 1.4} transform={`rotate(${i * 30} 20 29)`} />
      ))}
      <line x1="20" y1="29" x2="20" y2="21" stroke="#2c2412" strokeWidth="1.8" strokeLinecap="round" transform={`rotate(${seconds / 10} 20 29)`} />
      <line x1="20" y1="32" x2="20" y2="18" stroke="#b0302a" strokeWidth="1" strokeLinecap="round" transform={`rotate(${seconds * 6} 20 29)`} />
      <circle cx="20" cy="29" r="1.6" fill="#8a6a1c" />
    </svg>
  );
}

/** The clock shown during the investigation and the report. */
export function PlayClock({ tone = 'light', paused = false }: { tone?: 'light' | 'dark'; paused?: boolean }) {
  const playMs = useGame((s) => s.timing.playMs);
  const minutes = Math.floor(playMs / 60000);
  return (
    <span
      className={tone === 'light' ? styles.clock : styles.clockDark}
      role="timer"
      aria-label={`Investigation time: ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}${paused ? ', paused' : ''}`}
    >
      <PocketWatch ms={playMs} />
      <span aria-hidden="true">{formatPlayTime(playMs)}</span>
      {paused && <span className={styles.paused} aria-hidden="true">paused</span>}
    </span>
  );
}
