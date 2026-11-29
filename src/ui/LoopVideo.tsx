import { useEffect, useRef, type CSSProperties } from 'react';

interface Props {
  src: string;
  className?: string;
  style?: CSSProperties;
  /**
   * Set when something moves across the picture (a running animal): the clip then simply restarts with a plain cut,
   * because a blend would show that thing twice, like a ghost.
   */
  cut?: boolean;
  /** Called once the video is really playing. */
  onPlaying?: () => void;
  /** Called when the video cannot be loaded or played. */
  onFail?: () => void;
}

/**
 * A silent video that loops without a visible jump. Two copies play half a clip apart and trade places smoothly:
 * whichever one is about to restart is faded out while the other, in the middle of its clip, is fully visible. So the
 * cut from the last frame back to the first is never seen, and the picture never pulses.
 * The parent decides what to show instead when the video fails or when the user asked for less motion.
 */
export function LoopVideo({ src, className, style, cut = false, onPlaying, onFail }: Props) {
  const a = useRef<HTMLVideoElement>(null);
  const b = useRef<HTMLVideoElement>(null);
  const callbacks = useRef({ onPlaying, onFail });
  callbacks.current = { onPlaying, onFail };

  useEffect(() => {
    const va = a.current;
    const vb = b.current;
    if (!va || !vb) return;
    let raf = 0;
    let started = false;

    const frame = () => {
      const d = va.duration || 1;
      const p = (va.currentTime % d) / d;
      const s = Math.sin(Math.PI * p);
      // The second copy is on top: fully visible when the first restarts, invisible half a clip later.
      vb.style.opacity = String(1 - s * s);
      // Keep the two copies half a clip apart if one of them drifts.
      const expected = (va.currentTime + d / 2) % d;
      const off = Math.abs(vb.currentTime - expected);
      if (off > 0.3 && off < d - 0.3) vb.currentTime = expected;
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (started || va.readyState < 2 || (!cut && vb.readyState < 2) || !va.duration) return;
      started = true;
      if (cut) vb.style.opacity = '0';
      else vb.currentTime = va.duration / 2;
      Promise.all(cut ? [va.play()] : [va.play(), vb.play()])
        .then(() => {
          callbacks.current.onPlaying?.();
          if (!cut) frame();
        })
        .catch(() => callbacks.current.onFail?.());
    };

    va.addEventListener('canplay', start);
    vb.addEventListener('canplay', start);
    start();
    return () => {
      cancelAnimationFrame(raf);
      va.removeEventListener('canplay', start);
      vb.removeEventListener('canplay', start);
    };
  }, [src, cut]);

  return (
    <>
      {[a, b].map((ref, i) => (
        <video
          key={i}
          ref={ref}
          className={className}
          style={style}
          src={src}
          muted
          loop
          playsInline
          preload="auto"
          hidden={cut && i === 1}
          disablePictureInPicture
          onError={() => callbacks.current.onFail?.()}
        />
      ))}
    </>
  );
}
