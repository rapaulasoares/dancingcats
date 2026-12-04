import { useEffect, useRef } from 'react';
import { useGame, visibleLocations } from '../../state/store';
import { HIDDEN_PLACE } from '../investigation/Discovery';
import { play } from '../../ui/sound';
import { SoundToggle } from '../../ui/SoundToggle';
import styles from './Trophies.module.css';

/**
 * Achievements shown at the side of the map: the cat is caught and delivered to the Science Center, and a
 * hidden place is found. One still pending does not say what the place is. It pops when earned on the map.
 */
export function Trophies() {
  const caught = useGame((s) => s.catCaught || s.catDelivered);
  const delivered = useGame((s) => s.catDelivered);
  // Anything already earned when the map opens is simply shown; only new ones celebrate.
  const found = useGame((s) => visibleLocations(s).some((l) => l.id === HIDDEN_PLACE));
  const earnedAtOpen = useRef({ caught, delivered, found });

  const items = [
    { id: 'caught', done: caught, fresh: caught && !earnedAtOpen.current.caught, label: 'Caught the dancing cat', todo: 'Catch the dancing cat' },
    {
      id: 'delivered',
      done: delivered,
      fresh: delivered && !earnedAtOpen.current.delivered,
      label: 'Delivered it to the Science Center',
      todo: 'Take it to the Science Center',
    },
    { id: 'found', done: found, fresh: found && !earnedAtOpen.current.found, label: 'Found a hidden place', todo: 'Find a hidden place (???)' },
  ];

  const newest = items.filter((item) => item.fresh).length;
  useEffect(() => {
    if (newest > 0) play('medal');
  }, [newest]);

  return (
    <aside className={styles.trophies} aria-label="Achievements" onPointerDown={(e) => e.stopPropagation()}>
      <ul>
        {items.map((item) => (
          <li key={item.id} className={item.done ? (item.fresh ? styles.freshItem : styles.doneItem) : styles.todoItem}>
            <span className={styles.medal} aria-hidden="true">
              {item.done ? '★' : ''}
            </span>
            <span className={styles.text}>
              {item.done ? item.label : item.todo}
              <span className={styles.srOnly}>{item.done ? ' (done)' : ' (not yet)'}</span>
            </span>
          </li>
        ))}
      </ul>
      <SoundToggle className={styles.soundToggle} />
    </aside>
  );
}
