// Gold from the furnace, violet from the resonance ticket. Keep the luminous
// pinpoints and the wider, translucent halos consistent with Gachapon Petit.
const colors = {
  gold: [
    "#fffef6",
    "#fff4b2",
    "#ffb82dee",
    "#ff6a0d83",
    "#ff48002e",
    "#ff480000",
  ],
  violet: [
    "#fffef6",
    "#f6e5ff",
    "#d492ffed",
    "#b045ff7a",
    "#982cff32",
    "#982cff00",
  ],
};
const stops = [0, 0.1, 0.17, 0.25, 0.47, 1];
const turn = 2 * Math.PI;

export function energyLayout(width: number, height: number, dpr: number) {
  return {
    count: Math.min(
      220,
      Math.max(48, Math.round((width * height) / 9500) + 28),
    ),
    scale: Math.min(dpr, 1.5, 1800 / Math.max(width, height)),
    unit: Math.min(
      2.5,
      Math.max(0.84, Math.min(width, height) / 900, width / 2100),
    ),
  };
}

export function energyLight(index: number) {
  return {
    color: index % 3 === 0 ? ("violet" as const) : ("gold" as const),
    // Distribute the initial lights over the scene, even at phone widths.
    x: (index * 0.618034 + Math.random() * 0.055) % 1,
    height: Math.random(),
    depth: Math.random(),
    angle: Math.random() * turn,
    speed: 0.022 + Math.random() * 0.068,
  };
}

type Light = ReturnType<typeof energyLight>;

export function createGlow(color: keyof typeof colors) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 64;
  const ctx = sprite.getContext("2d");
  if (!ctx) return null;
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  colors[color].forEach((value, i) => {
    gradient.addColorStop(stops[i], value);
  });
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  return sprite;
}

export function drawEnergy(
  ctx: CanvasRenderingContext2D,
  sprites: Record<keyof typeof colors, HTMLCanvasElement>,
  lights: Light[],
  seconds: number,
  width: number,
  height: number,
  unit: number,
) {
  ctx.clearRect(0, 0, width, height);
  const drift = Math.min(0.017 * width, 0.03 * height);
  for (const light of lights) {
    const progress = (light.height + seconds * light.speed) % 1;
    const x = light.x * width + drift * Math.sin(progress * turn + light.angle);
    const y = height * (1.015 - progress * 1.03);
    const radius = unit * (3.8 + light.depth ** 1.6 * 15);
    const fade = Math.min(1, progress * 8, (1 - progress) * 8);
    const shimmer = 0.84 + 0.16 * Math.sin(seconds * 3 + light.angle);
    // Leave a soft, quiet window around the title and the geode.
    const distance = Math.hypot(
      (x / width - 0.5) * 2.25,
      (y / height - 0.52) * 2.7,
    );
    const focus = 0.14 + 0.86 * Math.min(1, Math.max(0, (distance - 0.4) * 2));
    ctx.globalAlpha = (0.56 + 0.44 * light.depth) * fade * shimmer * focus;
    ctx.drawImage(
      sprites[light.color],
      x - radius,
      y - radius,
      radius * 2,
      radius * 2,
    );
  }
}
