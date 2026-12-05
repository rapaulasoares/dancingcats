import styles from './Sprites.module.css';

/**
 * The two characters who move on the map, each played from a sheet of drawings: one row for each way they can
 * face (south, west, east, north), the first drawing standing still and the next ones walking or dancing. The map
 * chooses the row with data-dir on the character's box and starts the movement with the classes "walking" and
 * "dancing". The bottom middle of each box is the ground.
 */
const sheet = (file: string) => ({ backgroundImage: `url(${import.meta.env.BASE_URL}images/${file})` });

export function InvestigatorSprite() {
  return <div className={styles.investigator} style={sheet('detective-sprites.webp')} aria-hidden="true" />;
}

/** In the investigator's arms the cat is a single drawing, lying on its back. */
export function CatSprite({ carried = false }: { carried?: boolean }) {
  return carried ? (
    <div className={styles.catCarried} style={sheet('cat-carried.webp')} aria-hidden="true" />
  ) : (
    <div className={styles.catSprite} style={sheet('cat-sprites.webp')} aria-hidden="true" />
  );
}

export function ContactShadow({ width = 70 }: { width?: number }) {
  return <span className={styles.shadow} style={{ width: `${width}%` }} aria-hidden="true" />;
}
