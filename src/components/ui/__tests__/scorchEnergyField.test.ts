import { describe, expect, it, vi } from "vitest";
import { drawEnergy, energyLayout, energyLight } from "../scorchEnergyField";

describe("ScorchCore rising energy", () => {
  it("keeps lights across portrait and landscape without scaling the cost indefinitely", () => {
    const phone = energyLayout(390, 844, 3);
    const wide = energyLayout(1920, 1080, 1);
    const ultra = energyLayout(5120, 2160, 2);
    expect(phone.count).toBeGreaterThan(40);
    expect(phone.scale).toBeLessThanOrEqual(1.5);
    expect(energyLayout(844, 390, 3).count).toBe(phone.count);
    expect(wide.count).toBeGreaterThan(phone.count);
    expect(ultra.count).toBeLessThanOrEqual(220);
    expect(5120 * ultra.scale).toBeLessThanOrEqual(1800);
  });

  it("mixes two gold lights for every violet across the width", () => {
    const field = Array.from({ length: 60 }, (_, i) => energyLight(i));
    expect(field.filter((p) => p.color === "gold")).toHaveLength(40);
    for (let i = 0; i < 4; i++) {
      expect(field.some((p) => Math.floor(p.x * 4) === i)).toBe(true);
    }
  });

  it("rises, softens over the focal point and fades before wrapping", () => {
    const drawImage = vi.fn();
    const ctx = {
      drawImage,
      clearRect: vi.fn(),
      globalAlpha: 0,
    } as unknown as CanvasRenderingContext2D;
    const sprites = {
      gold: {} as HTMLCanvasElement,
      violet: {} as HTMLCanvasElement,
    };
    const light = {
      ...energyLight(0),
      height: 0.5,
      x: 0.12,
      angle: 0,
      speed: 0.05,
    };
    const sample = (seconds: number, x = light.x) => {
      drawEnergy(ctx, sprites, [{ ...light, x }], seconds, 1000, 800, 1);
      return { alpha: ctx.globalAlpha, y: drawImage.mock.lastCall?.[2] };
    };
    const side = sample(0);
    expect(side.alpha).toBeGreaterThan(0.4);
    expect(sample(1).y).toBeLessThan(side.y);
    expect(sample(0, 0.5).alpha).toBeLessThan(side.alpha / 4);
    expect(sample(10).alpha).toBe(0);
    expect(sample(11).y).toBeGreaterThan(side.y);
  });
});
