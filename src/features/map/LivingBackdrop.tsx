import { useEffect, useRef } from 'react';
import { GameImage } from '../../ui/GameImage';
import { createGulls } from './gulls';
import { createNightLife } from './night';
import { createSea } from './seaShader';
import styles from './LivingBackdrop.module.css';

const url = (file: string) => `${import.meta.env.BASE_URL}images/${file}`;
const FRAMES_PER_SECOND = 30;
const MAX_WIDTH = 1640;

function load(file: string) {
  return new Promise<HTMLImageElement>((done, failed) => {
    const image = new Image();
    image.onload = () => done(image);
    image.onerror = failed;
    image.src = url(file);
  });
}

/**
 * The map of Vila do Sol as a living picture: the sea moves, the wind shakes the trees and gulls fly over, all
 * drawn without any video, so there is never a jump or a flash. The still map stays underneath as the first thing
 * shown, as the fallback without WebGL, and as the picture for people who asked their device for less motion.
 * At night the picture changes, the gulls go to sleep and the lighthouse and the fireflies come out; when
 * `falling` is set, the night comes slowly over the day.
 */
export function LivingBackdrop({ night, falling }: { night: boolean; falling: boolean }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = host.current;
    if (!box || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let gone = false;
    let frame = 0;
    // The canvases are made here, so a remount always starts with a fresh drawing context.
    const seaCanvas = document.createElement('canvas');
    const airCanvas = document.createElement('canvas');
    seaCanvas.className = styles.sea;
    airCanvas.className = styles.air;
    box.append(seaCanvas, airCanvas);
    let sea: ReturnType<typeof createSea> = null;
    const air = airCanvas.getContext('2d');
    const creatures = night ? createNightLife() : createGulls();

    function fit() {
      const width = Math.min(MAX_WIDTH, Math.round(box!.clientWidth * Math.min(window.devicePixelRatio || 1, 1.5)));
      if (!width || seaCanvas.width === width) return;
      seaCanvas.width = airCanvas.width = width;
      seaCanvas.height = airCanvas.height = Math.round((width * 776) / 1312);
    }

    Promise.all([load(night ? 'map-vila-do-sol-night.webp' : 'map-vila-do-sol.webp'), load('map-sea-mask.png')])
      .then(([base, mask]) => {
        if (gone) return;
        fit();
        sea = createSea(seaCanvas, base, mask, night);
        if (!sea) seaCanvas.remove();
        let last = 0;
        const tick = (now: number) => {
          frame = requestAnimationFrame(tick);
          if (now - last < 1000 / FRAMES_PER_SECOND - 2) return;
          last = now;
          fit();
          sea?.draw(now / 1000);
          if (air) {
            air.setTransform(airCanvas.width / 960, 0, 0, airCanvas.height / 568, 0, 0);
            air.clearRect(0, 0, 960, 568);
            creatures(air, now / 1000);
          }
        };
        frame = requestAnimationFrame(tick);
      })
      .catch(() => {
        /* The still picture is already there. */
      });

    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      sea?.release();
      seaCanvas.remove();
      airCanvas.remove();
    };
  }, [night]);

  return (
    <div className={styles.backdrop}>
      <GameImage
        file="map-vila-do-sol.webp"
        alt="Illustrated map of Vila do Sol: the bay and harbor, the town, the hills, and the industrial area beyond them."
        ratio="1312 / 776"
      />
      <div className={[styles.layer, night ? styles.night : '', falling ? styles.nightfall : ''].join(' ')}>
        {night && (
          <img className={styles.nightPicture} src={url('map-vila-do-sol-night.webp')} alt="" aria-hidden="true" />
        )}
        <div ref={host} className={styles.life} aria-hidden="true" />
        {/* The old lamp under the big tree in the square. */}
        <span className={night ? styles.lampNight : styles.lamp} aria-hidden="true" />
      </div>
    </div>
  );
}
