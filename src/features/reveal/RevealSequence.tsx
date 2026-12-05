import { useEffect, useRef, useState, type ReactNode } from 'react';
import { revealPages } from '../../content/reveal';
import { useGame } from '../../state/store';
import { GameImage } from '../../ui/GameImage';
import { CallToActionBoard } from './CallToActionBoard';
import styles from './RevealSequence.module.css';

/** Turns **bold** markers into <strong>. */
function rich(text: string): ReactNode[] {
  return text.split('**').map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : part));
}

/** The real case, told one page at a time. */
export function RevealSequence() {
  const continueAfter = useGame((s) => s.continueAfter);
  const [index, setIndex] = useState(0);
  const total = revealPages.length;
  const page = revealPages[index];
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, [index]);

  return (
    <main className={styles.screen}>
      {page.actions ? (
        <article className={styles.boardPage} aria-label={`Page ${index + 1} of ${total}`}>
          <CallToActionBoard page={page} headingRef={headingRef} />
        </article>
      ) : (
      <article className={!page.image ? styles.page : page.textBelow ? styles.stacked : styles.split} aria-label={`Page ${index + 1} of ${total}`}>
        {page.image && (
          <div className={styles.figure}>
            <GameImage file={page.image.file} alt={page.image.alt} ratio="16 / 9" className={styles.image} />
          </div>
        )}
        <div className={styles.copy}>
          {page.kicker && <p className={styles.kicker}>{page.kicker}</p>}
          <h1 className={index === 0 ? styles.titleFirst : styles.title} ref={headingRef} tabIndex={-1}>
            {page.title}
          </h1>
          {page.paragraphs.map((p, i) => (
            <p key={i} className={styles.text}>
              {rich(p)}
            </p>
          ))}
        </div>
      </article>
      )}

      <nav className={styles.controls} aria-label="Pages">
        <button className="btn btn--quiet" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          Back
        </button>
        <span className={styles.count}>
          {index + 1} of {total}
        </span>
        {index < total - 1 ? (
          <button className="btn" onClick={() => setIndex(index + 1)}>
            Next
          </button>
        ) : (
          <button className="btn" onClick={() => continueAfter('reveal')}>
            Think it over
          </button>
        )}
      </nav>
    </main>
  );
}
