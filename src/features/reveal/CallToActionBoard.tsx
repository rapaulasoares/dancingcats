import type { Ref } from 'react';
import type { RevealPage } from '../../content/reveal';
import { ExclamationStamp, Fingerprint, MagnifyingGlass, PocketWatchProp, StepIcon } from './boardProps';
import styles from './CallToActionBoard.module.css';

/** The kind of paper each thing to do is written on, in order. */
const PAPERS = ['news', 'postit', 'notebook', 'cutout'] as const;

const asset = (file: string) => new URL(`${import.meta.env.BASE_URL}images/${file}`, document.baseURI).href;

/**
 * The last page of the reveal: a detective's pin board. The title is a newspaper cutting, and each thing
 * the player can do is on its own piece of paper: pinned and tied with red thread, or taped on.
 */
export function CallToActionBoard({ page, headingRef }: { page: RevealPage; headingRef: Ref<HTMLHeadingElement> }) {
  const cork = asset('texture-corkboard.webp');
  return (
    <div className={styles.stage}>
      <div className={styles.board} style={{ ['--cork' as string]: `url(${cork})` }}>
        <header className={styles.clipping}>
          <span className={styles.tack} aria-hidden="true" />
          <p className={styles.masthead} aria-hidden="true">
            The Vila do Sol Gazette
          </p>
          <h1 className={styles.headline} ref={headingRef} tabIndex={-1}>
            {page.title}
          </h1>
          <p className={styles.lead}>{page.paragraphs.join(' ')}</p>
          <span className={styles.stamp} aria-hidden="true">
            <ExclamationStamp />
          </span>
        </header>

        <ol className={styles.cards}>
          {page.actions?.map((action, i) => {
            const paper = PAPERS[i % PAPERS.length]!;
            return (
              <li key={action.verb} className={`${styles.slot} ${styles[paper]}`}>
                <article className={styles.paper}>
                  {paper === 'news' ? (
                    <span className={styles.paperHead} aria-hidden="true" />
                  ) : (
                    <span className={styles.icon} aria-hidden="true">
                      <StepIcon kind={action.icon} />
                    </span>
                  )}
                  <h2 className={styles.verb}>
                    {paper === 'news' && (
                      <span className={styles.beside} aria-hidden="true">
                        <StepIcon kind={action.icon} />
                      </span>
                    )}
                    {action.verb}
                  </h2>
                  <p className={styles.what}>{action.text}</p>
                  {paper === 'news' && <span className={styles.columns} aria-hidden="true" />}
                </article>
                {/* Two of the papers are only stuck on with tape; the other two are pinned and tied together. */}
                {(paper === 'postit' || paper === 'cutout') && <span className={styles.tape} aria-hidden="true" />}
                {paper === 'cutout' && <span className={styles.tapeLow} aria-hidden="true" />}
              </li>
            );
          })}
        </ol>

        {/* The thread sags from pin to pin, over the papers and under the pins. */}
        <svg className={styles.thread} viewBox="0 0 100 56.25" preserveAspectRatio="none" aria-hidden="true">
          <path d="M14 22.4Q36 30.5 62.5 21.6" />
        </svg>
        <span className={`${styles.tack} ${styles.pinNews}`} aria-hidden="true" />
        <span className={`${styles.tack} ${styles.pinPage}`} aria-hidden="true" />

        {page.closing && (
          <p className={styles.note}>
            <span className={styles.tape} aria-hidden="true" />
            {page.closing}
          </p>
        )}

        {/* A print lifted as a clue, with the lens over it. */}
        <span className={styles.evidence} aria-hidden="true">
          <span className={styles.tack} />
          <Fingerprint />
          <span className={styles.evidenceTag}>Evidence</span>
        </span>
        <span className={styles.glass} aria-hidden="true">
          <MagnifyingGlass />
        </span>
        <span className={styles.watch} aria-hidden="true">
          <PocketWatchProp />
        </span>
      </div>
    </div>
  );
}
