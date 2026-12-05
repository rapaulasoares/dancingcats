/** What lights up at night on the map. Drawing coordinates are those of a 960 × 568 map. */
const LIGHTHOUSE = { x: 869, y: 40 };
/** Where fireflies gather: the square, and the forest around Dona Rosa's house (around it and further to the left, clear of the list in the corner). */
const SWARMS = [
  { x: 630, y: 290, rx: 92, ry: 42, count: 30 },
  { x: 180, y: 146, rx: 55, ry: 28, count: 16 },
  { x: 232, y: 78, rx: 85, ry: 26, count: 16 },
  { x: 326, y: 122, rx: 55, ry: 40, count: 16 },
  { x: 62, y: 208, rx: 48, ry: 40, count: 14 },
];
/** The foot of the lamp in the square. */
const LAMP_FOOT = { x: 629, y: 302 };

/** How much of the lamp's light reaches a point given in 1312 × 776 map pixels, from 0 to 1. */
export function lampLight(x: number, y: number) {
  const dx = (x * 960) / 1312 - LAMP_FOOT.x;
  const dy = ((y * 568) / 776 - LAMP_FOOT.y) * 1.8;
  return Math.max(0, 1 - Math.hypot(dx, dy) / 130);
}

const between = (a: number, b: number) => a + Math.random() * (b - a);

function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, colour: string, alpha: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${colour}, ${alpha})`);
  g.addColorStop(0.3, `rgba(${colour}, ${alpha * 0.4})`);
  g.addColorStop(1, `rgba(${colour}, 0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** The turning beams of the lighthouse, and the fireflies. */
export function createNightLife() {
  const flies = SWARMS.flatMap((swarm) =>
    Array.from({ length: swarm.count }, () => ({
      swarm,
      angle: between(0, Math.PI * 2),
      radius: Math.sqrt(between(0.05, 1)),
      height: between(4, 46),
      f1: between(0.25, 0.8),
      f2: between(0.4, 1.1),
      f3: between(0, 20),
      blink: between(1.1, 2.6),
    })),
  );

  return function draw(ctx: CanvasRenderingContext2D, t: number) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // two opposite beams turning on the plane of the sea, flattened by the perspective
    for (const half of [0, Math.PI]) {
      const a = t * 0.85 + half;
      const reach = 360;
      for (const [width, alpha] of [[0.15, 0.13], [0.06, 0.2]]) {
        const x1 = LIGHTHOUSE.x + Math.cos(a - width) * reach;
        const y1 = LIGHTHOUSE.y + Math.sin(a - width) * reach * 0.55;
        const x2 = LIGHTHOUSE.x + Math.cos(a + width) * reach;
        const y2 = LIGHTHOUSE.y + Math.sin(a + width) * reach * 0.55;
        const g = ctx.createLinearGradient(LIGHTHOUSE.x, LIGHTHOUSE.y, (x1 + x2) / 2, (y1 + y2) / 2);
        g.addColorStop(0, `rgba(255, 236, 180, ${alpha * 1.8})`);
        g.addColorStop(0.45, `rgba(255, 232, 170, ${alpha * 0.7})`);
        g.addColorStop(1, 'rgba(255, 230, 165, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(LIGHTHOUSE.x, LIGHTHOUSE.y);
        ctx.lineTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.closePath();
        ctx.fill();
      }
    }
    glow(ctx, LIGHTHOUSE.x, LIGHTHOUSE.y, 26, '255, 226, 150', 0.75);
    glow(ctx, LIGHTHOUSE.x, LIGHTHOUSE.y, 7, '255, 250, 225', 1);

    for (const f of flies) {
      const a = f.angle + Math.sin(t * f.f1 * 0.5 + f.f3) * 0.55;
      const r = f.radius * (1 + Math.sin(t * f.f2 * 0.6 + f.f3 * 2) * 0.16);
      const x = f.swarm.x + Math.cos(a) * f.swarm.rx * r + Math.sin(t * f.f2 * 2.1 + f.f3) * 5;
      const y = f.swarm.y + Math.sin(a) * f.swarm.ry * r - f.height + Math.sin(t * f.f1 * 2.7 + f.f3) * 6;
      const light = Math.pow(Math.max(0, Math.sin(t * f.blink + f.f3 * 3)), 2);
      if (light < 0.03) continue;
      glow(ctx, x, y, 9, '190, 255, 90', light * 0.65);
      ctx.fillStyle = `rgba(240, 255, 175, ${light})`;
      ctx.beginPath();
      ctx.arc(x, y, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };
}
