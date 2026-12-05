/** Gulls circling over the harbor, the sea and the lighthouse. Coordinates are those of a 960 × 568 map. */
const between = (a: number, b: number) => a + Math.random() * (b - a);

const PATHS = [
  [560, 440, 230, 70], [610, 425, 250, 85], [520, 465, 190, 55], [830, 150, 100, 60], [860, 175, 130, 75],
  [300, 500, 170, 50], [760, 330, 190, 110], [450, 180, 260, 80], [700, 480, 200, 60],
];

export function createGulls() {
  // each gull flies its own ellipse
  const gulls = PATHS.map(([cx, cy, rx, ry], i) => ({
    cx, cy, rx, ry,
    phase: between(0, Math.PI * 2),
    speed: (between(32, 52) / rx) * (i % 3 === 2 ? -1 : 1),
    size: between(6.5, 10) * (cy < 200 ? 0.7 : 1),
    beat: between(0, 10),
    height: between(35, 75),
  }));
  type Gull = (typeof gulls)[number];
  const place = (g: Gull, t: number) => {
    const a = g.phase + t * g.speed;
    return {
      x: g.cx + Math.cos(a) * g.rx + Math.sin(t * 0.37 + g.beat) * 18,
      y: g.cy + Math.sin(a) * g.ry + Math.sin(t * 0.9 + g.beat) * 6,
    };
  };

  return function draw(ctx: CanvasRenderingContext2D, t: number) {
    ctx.lineCap = ctx.lineJoin = 'round';
    for (const g of gulls) {
      const p = place(g, t);
      const q = place(g, t + 0.12);
      const heading = Math.atan2(q.y - p.y, q.x - p.x);
      // flapping and gliding take turns
      const wing = Math.sin(t * 0.7 + g.beat) > 0.35 ? 0.18 : Math.sin(t * 9 + g.beat) * 0.75;
      const s = g.size;

      // its shadow below
      ctx.fillStyle = 'rgba(10, 20, 20, 0.18)';
      ctx.beginPath();
      ctx.ellipse(p.x + 12, p.y + g.height, s * 0.8, s * 0.22, heading, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(p.x, p.y);
      const dx = Math.cos(heading);
      const dy = Math.sin(heading);
      const lx = -dy;
      const ly = dx * 0.55;
      for (const side of [-1, 1]) {
        const elbow = { x: lx * side * s * 0.75 + dx * s * 0.2, y: ly * side * s * 0.75 + dy * s * 0.2 - wing * s * 0.75 };
        const tip = { x: lx * side * s * 1.55 - dx * s * 0.45, y: ly * side * s * 1.55 - dy * s * 0.45 - wing * s * 1.05 };
        ctx.fillStyle = '#f4f6f4';
        ctx.strokeStyle = 'rgba(40, 52, 56, 0.55)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(dx * s * 0.3, dy * s * 0.3);
        ctx.quadraticCurveTo(elbow.x + dx * s * 0.25, elbow.y + dy * s * 0.25, tip.x, tip.y);
        ctx.quadraticCurveTo(elbow.x - dx * s * 0.3, elbow.y - dy * s * 0.3, -dx * s * 0.3, -dy * s * 0.3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#3d464b';
        ctx.beginPath();
        ctx.arc(tip.x, tip.y, s * 0.13, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.52, s * 0.19, heading, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e2a23a';
      ctx.beginPath();
      ctx.arc(dx * s * 0.58, dy * s * 0.58, s * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };
}
