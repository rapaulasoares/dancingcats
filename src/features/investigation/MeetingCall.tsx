import { useRef, type ReactNode } from 'react';
import { BALANCE } from '../../content/balance';
import { partner } from '../../content/meetings';
import { useGame, waitingMeeting } from '../../state/store';
import { GameImage } from '../../ui/GameImage';
import { useFocusTrap } from '../../ui/useFocusTrap';
import { formatPlayTime } from '../clock/PlayClock';
import styles from './MeetingCall.module.css';

function Notice({ title, children }: { title: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref);
  return (
    <div className={styles.backdrop}>
      <div ref={ref} className={styles.card} role="dialog" aria-modal="true" aria-label={title}>
        <GameImage file={partner.portrait} alt="Whatson Urmind, your thinking partner" ratio="1 / 1" className={styles.portrait} />
        <h2 className={styles.title}>{title}</h2>
        {children}
      </div>
    </div>
  );
}

/**
 * When a talk opens, Whatson calls for a meeting on the map: the investigation clock pauses and the meeting
 * has its own time. This also tells the player when that time is up.
 */
export function MeetingCall() {
  const onMap = useGame((s) => s.view.screen === 'map');
  const over = useGame((s) => s.meetingOver);
  const waitingId = useGame((s) => waitingMeeting(s)?.id);
  const { startFreeMeeting, skipFreeMeeting, closeMeetingOver } = useGame.getState();

  if (over) {
    return (
      <Notice title="Meeting time is up!">
        <p className={styles.text}>
          Your investigation is not over: keep going! The clock is running again and what you wrote is saved. You can
          still talk to Whatson at any moment, but now the clock keeps counting.
        </p>
        <button className="btn" autoFocus onClick={closeMeetingOver}>
          Back to the investigation
        </button>
      </Notice>
    );
  }

  if (!onMap || !waitingId) return null;
  return (
    <Notice title="Time to meet Whatson!">
      <p className={styles.text}>
        You have new things to think about. The investigation clock <strong>pauses</strong> and you get{' '}
        <strong>{formatPlayTime(BALANCE.meetingMs)}</strong> to talk it over.
      </p>
      <div className={styles.actions}>
        <button className="btn btn--quiet" onClick={() => skipFreeMeeting(waitingId)}>
          Skip
        </button>
        <button className="btn" autoFocus onClick={() => startFreeMeeting(waitingId)}>
          Start the meeting
        </button>
      </div>
    </Notice>
  );
}
