import { Typewriter } from './Typewriter';
import styles from './TypedText.module.css';

/**
 * Whatson "typing" in a chat: dots first, then the letters. The box keeps its final size from the start,
 * so nothing around it jumps. Changing the text starts the typing again.
 */
export function TypedText({ text, startDelay = 700, msPerChar = 16 }: { text: string; startDelay?: number; msPerChar?: number }) {
  return (
    <span className={styles.wrap}>
      <span className={styles.ghost} aria-hidden="true">
        {text}
      </span>
      <span>
        <Typewriter key={text} text={text} startDelay={startDelay} msPerChar={msPerChar} />
      </span>
    </span>
  );
}
