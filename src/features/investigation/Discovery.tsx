import { useEffect } from 'react';
import { locationById } from '../../content/locations';
import { useGame, visibleLocations } from '../../state/store';
import { play } from '../../ui/sound';
import styles from './Discovery.module.css';

/** Places that stay hidden until the player finds a lead to them. Finding one is celebrated once. */
export const HIDDEN_PLACE = 'channel';

const SHOWN_MS = 8000;

/** A burst of stars when a hidden place appears on the map. It never blocks what the player is doing. */
export function Discovery() {
  const found = useGame((s) => visibleLocations(s).some((l) => l.id === HIDDEN_PLACE));
  const announced = useGame((s) => s.announced.includes(HIDDEN_PLACE));
  const markAnnounced = useGame((s) => s.markAnnounced);
  const show = found && !announced;

  useEffect(() => {
    if (!show) return;
    play('medal');
    const timer = window.setTimeout(() => markAnnounced(HIDDEN_PLACE), SHOWN_MS);
    return () => window.clearTimeout(timer);
  }, [show, markAnnounced]);

  if (!show) return null;
  return (
    <div className={styles.banner} role="status">
      <span className={styles.stars} aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <i key={i}>★</i>
        ))}
      </span>
      <p className={styles.kicker}>New location unlocked!</p>
      <p className={styles.name}>{locationById[HIDDEN_PLACE].name}</p>
      <p className={styles.text}>It is now on the map. New clues may be waiting there.</p>
      <button className="btn" onClick={() => markAnnounced(HIDDEN_PLACE)}>
        Got it
      </button>
    </div>
  );
}
