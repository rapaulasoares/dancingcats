import { BALANCE } from '../../content/balance';
import { interviewById } from '../../content/interviews';
import { availableMeetings, canSolve, useGame } from '../../state/store';
import { Magnifier, SpeechBubble } from '../../ui/icons';
import { formatPlayTime, PlayClock } from '../clock/PlayClock';
import { StoryButton } from '../opening/StoryButton';
import { Messages } from './Messages';
import styles from './TopBar.module.css';

/** Always visible during the investigation. */
export function TopBar() {
  const save = useGame();
  const { view, goTo, teamName } = save;
  const evidenceCount = save.evidence.length;
  const meetingReady = availableMeetings(save).length > 0;
  const solveReady = canSolve(save);
  const onMap = view.screen === 'map';
  const talked = Object.values(save.meetings).some((answers) => Object.values(answers).some((text) => text.trim()));
  // Something new waiting for the player on the Evidence Board: the button blinks until they look.
  const unseen = evidenceCount > save.boardSeen && view.screen !== 'board';
  // Whatson calls out until the player has written something to him. Only one balloon is shown at a time.
  const whatsonCalls = meetingReady && !talked && !unseen && view.screen !== 'meeting';

  return (
    <header className={styles.bar}>
      <div className={styles.left}>
        {onMap ? (
          <span className={styles.place}>Vila do Sol</span>
        ) : (
          <button
            className="btn btn--quiet"
            onClick={() => {
              // Leaving an interview returns to the place where it happens.
              const interview = view.screen === 'interview' ? interviewById[view.interviewId] : undefined;
              goTo(interview ? { screen: 'location', locationId: interview.locationId } : { screen: 'map' });
            }}
          >
            {view.screen === 'interview' ? '← Back' : '← Map'}
          </button>
        )}
        <span className={styles.team}>{teamName}</span>
        <StoryButton />
      </div>

      <nav className={styles.actions} aria-label="Investigation">
        <Messages />
        <div className={styles.boardSpot}>
          <button
            className={unseen ? `btn btn--quiet ${styles.attention}` : 'btn btn--quiet'}
            aria-current={view.screen === 'board' ? 'page' : undefined}
            onClick={() => goTo({ screen: 'board' })}
          >
            <span className={unseen ? styles.lens : styles.lensCalm}>
              <Magnifier />
            </span>
            Evidence Board
            <span className={styles.count} aria-label={`${evidenceCount} pieces of evidence`}>
              {evidenceCount}
            </span>
          </button>
          {unseen && (
            <span className={styles.bubble} role="status">
              {save.boardSeen === 0 ? 'Pin your clues here!' : 'New clues to pin!'}
            </span>
          )}
        </div>

        <div className={styles.boardSpot}>
          <button
            className="btn btn--quiet"
            disabled={!meetingReady}
            title={meetingReady ? undefined : `Collect ${BALANCE.meeting1Evidence} clues to unlock the talk with Whatson.`}
            onClick={() => goTo({ screen: 'meeting' })}
          >
            <span className={styles.talkIcon}>
              <SpeechBubble />
            </span>
            Talk to Whatson
            {/* Says outright what opens the talk, and how far along the player is. */}
            {!meetingReady && (
              <span className={styles.lock}>
                <span aria-hidden="true">
                  🔒 {evidenceCount}/{BALANCE.meeting1Evidence} clues
                </span>
                <span className={styles.srOnly}>
                  , locked: {evidenceCount} of {BALANCE.meeting1Evidence} clues collected
                </span>
              </span>
            )}
          </button>
          {whatsonCalls && (
            <span className={styles.bubble} role="status">
              What's on your mind?
            </span>
          )}
        </div>

        {/* The goal of the game, together: the running clock and the button that stops it. */}
        <div className={styles.race}>
          <PlayClock paused={!!save.freeMeeting} />
          {save.freeMeeting ? (
            <span className={styles.meeting} role="timer" aria-label="Time left in the meeting with Whatson">
              Meeting {formatPlayTime(save.freeMeeting.msLeft + 999)}
            </span>
          ) : (
            <span className={styles.goal}>
              Be sure.
              <br />
              Be quick.
            </span>
          )}
        <button
          className="btn"
          disabled={!solveReady}
          title={solveReady ? undefined : 'Available during the investigation.'}
          onClick={() => goTo({ screen: 'solve' })}
        >
          I solved the mystery!
        </button>
        </div>
      </nav>
    </header>
  );
}
