import { useEffect } from 'react';
import { useGame } from '../../state/store';
import { play } from '../../ui/sound';
import { SoundToggle } from '../../ui/SoundToggle';
import { Typewriter } from '../../ui/Typewriter';
import { formatPlayTime } from '../clock/PlayClock';
import styles from './CaseEnding.module.css';

/**
 * The end of the meeting. Solved: a case folder closes over its papers and a stamp lands on the cover,
 * with the time it took in big type. Not solved: the folder stays open and no time is shown.
 * Every animation ends in the finished picture, so with reduced motion the player simply sees that.
 */
export function CaseEnding({
  solved,
  measuresRight,
  onContinue,
}: {
  solved: boolean;
  /** The player chose the right measures for Tucano. */
  measuresRight: boolean;
  onContinue: () => void;
}) {
  const playMs = useGame((s) => s.timing.playMs);
  const note = !solved
    ? "Don't be discouraged. A good detective goes back to the clues. Let's see what we missed."
    : measuresRight
      ? 'Well done, partner. You followed the evidence, not the rumours. The town is safer because of you.'
      : 'You found what happened. Now comes the harder part: making sure it never happens again. Think about who must repair the harm.';

  // The stamp lands 2.25 seconds in (see the stamp animation in the stylesheet).
  useEffect(() => {
    if (!solved) return;
    const timer = window.setTimeout(() => play('stamp'), 2250);
    return () => window.clearTimeout(timer);
  }, [solved]);

  return (
    <main className={styles.scene}>
      {/* The detective's desk seen from above: the lamp flickers softly and the coffee steams. */}
      <div className={styles.desk} aria-hidden="true">
        <img className={styles.deskImg} src={`${import.meta.env.BASE_URL}images/desk-top.webp`} alt="" />
        <span className={styles.lamp} />
        <span className={styles.steam}>
          <i />
          <i />
          <i />
        </span>
      </div>
      <div className={styles.scroll}>
      <div className={styles.stack}>
      <section className={styles.card} aria-labelledby="ending-title">
        <div className={solved ? styles.folder : styles.folderOpen} aria-hidden="true">
          <div className={styles.back} />
          <div className={styles.papers}>
            <span className={styles.paper} />
            <span className={styles.paper} />
            <span className={styles.paper} />
          </div>
          <div className={styles.cover}>
            <span className={styles.tab}>Vila do Sol</span>
            {solved && <span className={styles.stamp}>Case solved</span>}
          </div>
          {solved && (
            <>
              <span className={`${styles.star} ${styles.s1}`}>★</span>
              <span className={`${styles.star} ${styles.s2}`}>★</span>
              <span className={`${styles.star} ${styles.s3}`}>★</span>
            </>
          )}
        </div>

        {solved ? (
          <>
            <h1 id="ending-title" className={styles.title}>
              You solved the case in
            </h1>
            <p className={styles.time} role="timer" aria-label={`Time: ${formatPlayTime(playMs)}`}>
              {formatPlayTime(playMs)}
            </p>
            <p className={styles.fastest}>Were you the fastest in the class?</p>
            <p className={styles.text}>
              {measuresRight
                ? 'Everyone agrees with your measures. Tucano Industrial will be held responsible and will compensate the affected families. It keeps operating, but it must treat and monitor its effluent to remove heavy metals, with weekly proof, or the factory can be shut down.'
                : 'The town agrees with your solution to the case, but people are still arguing about what to do with Tucano. Who is responsible, who must repair the harm, and how do you stop it at the source and make sure it never happens again?'}
            </p>
          </>
        ) : (
          <>
            <h1 id="ending-title" className={styles.title}>
              The mystery is not solved yet
            </h1>
            <p className={styles.text}>Some of the town's questions are still open. Let's find out what really happened.</p>
          </>
        )}

        <SoundToggle />
        <button className="btn" autoFocus onClick={onContinue}>
          Continue
        </button>
      </section>
      <aside className={solved ? styles.noteLate : styles.note} aria-label="A note from Whatson">
        <span className={styles.tape} aria-hidden="true" />
        {/* The note is "written" after it lands on the desk: typing dots, then the letters. */}
        <p className={styles.noteText}>
          <span className={styles.noteGhost} aria-hidden="true">
            {note}
          </span>
          <span className={styles.noteTyped}>
            <Typewriter text={note} msPerChar={22} startDelay={solved ? 4500 : 1500} />
          </span>
        </p>
        <p className={styles.noteSign}>— Whatson</p>
      </aside>
      </div>
      </div>
    </main>
  );
}
