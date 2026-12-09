import { describe, expect, it } from "vitest";
import {
  asegurarModeloActor,
  costoActorUsd,
  asegurarModeloImagen,
  IMAGENES_PERMITIDAS,
  TOPE_IMAGEN_USD,
  asegurarModelo,
  asegurarModeloVoz,
  costoTokensUsd,
  costoVozUsd,
  MODELOS_PERMITIDOS,
} from "@compartido/modelos";

describe("candado de modelos", () => {
  it("bloquea cualquier modelo fuera de la lista, aunque exista", () => {
    expect(() => asegurarModelo("claude-opus-5")).toThrow(/bloqueado/);
    expect(() => asegurarModelo("gpt-image-1")).toThrow(/bloqueado/);
    expect(() => asegurarModeloVoz("eleven_turbo_v2")).toThrow(/bloqueado/);
  });

  it("deja pasar los permitidos", () => {
    expect(asegurarModelo("claude-sonnet-5")).toBe("claude-sonnet-5");
    expect(asegurarModeloVoz("eleven_multilingual_v2")).toBe("eleven_multilingual_v2");
  });

  it("ningún modelo permitido pasa de $10 por millón de tokens de salida", () => {
    for (const m of Object.values(MODELOS_PERMITIDOS)) expect(m.salida).toBeLessThanOrEqual(10);
  });

  it("bloquea modelos de imagen fuera de la lista y ninguno pasa del tope", () => {
    expect(() => asegurarModeloImagen("fal-ai/flux-pro/v1.1-ultra")).toThrow(/bloqueado/);
    expect(() => asegurarModeloImagen("gpt-image-1")).toThrow(/bloqueado/);
    expect(asegurarModeloImagen("fal-ai/bytedance/seedream/v4/text-to-image")).toBeTruthy();
    expect(asegurarModeloImagen("fal-ai/bytedance/seedream/v4/edit")).toBeTruthy();
    for (const p of Object.values(IMAGENES_PERMITIDAS)) expect(p).toBeLessThanOrEqual(TOPE_IMAGEN_USD);
  });

  it("calcula el costo con los precios oficiales", () => {
    expect(costoTokensUsd("claude-sonnet-5", 1_000_000, 0)).toBe(2);
    expect(costoTokensUsd("claude-haiku-4-5", 0, 1_000_000)).toBe(5);
    expect(costoVozUsd("eleven_multilingual_v2", 3000)).toBeCloseTo(0.3);
  });
});

describe("avatar guiado por audio: candado de modelos y de segundos (C-AVATAR-1)", () => {
  it("solo corren los dos modelos autorizados, el costo sale de los segundos y nada pasa de 40 s", async () => {
    const { asegurarModeloAvatar, costoAvatarUsd, TOPE_AVATAR_SEG } = await import("@compartido/modelos");
    expect(asegurarModeloAvatar("fal-ai/kling-video/ai-avatar/v2/standard")).toBe(
      "fal-ai/kling-video/ai-avatar/v2/standard",
    );
    expect(() => asegurarModeloAvatar("fal-ai/kling-video/ai-avatar/v2/pro")).toThrow(/bloqueado/);
    expect(() => asegurarModeloAvatar("fal-ai/infinitalk")).toThrow(/bloqueado/);
    // C-AVATAR-BAJA: FlashTalk y Hunyuan ya no existen en fal.ai (6 dic 2026): se frenan antes de pedir.
    expect(() => asegurarModeloAvatar("fal-ai/flashtalk")).toThrow(/dio de baja/);
    expect(() => asegurarModeloAvatar("fal-ai/hunyuan-avatar")).toThrow(/dio de baja/);
    expect(() => asegurarModeloAvatar("mirage-api/avatar-x/reference-to-video")).toThrow(/bloqueado/);
    expect(costoAvatarUsd("fal-ai/kling-video/ai-avatar/v2/standard", 15)).toBeCloseTo(0.843, 3);
    expect(costoAvatarUsd("fal-ai/bytedance/omnihuman/v1.5", 15)).toBeCloseTo(2.4, 3);
    expect(costoAvatarUsd("fal-ai/flashtalk", 26)).toBeCloseTo(0.52, 3);
    // Hunyuan cobra por clip, no por segundo, y no pasa de 16 s.
    expect(costoAvatarUsd("fal-ai/hunyuan-avatar", 15.5)).toBeCloseTo(0.4, 3);
    expect(costoAvatarUsd("fal-ai/hunyuan-avatar", 3)).toBeCloseTo(0.4, 3);
    expect(() => costoAvatarUsd("fal-ai/hunyuan-avatar", 20)).toThrow(/hasta 16 s/);
    expect(TOPE_AVATAR_SEG).toBe(40);
    expect(() => costoAvatarUsd("fal-ai/bytedance/omnihuman/v1.5", 41)).toThrow(/tope/);
    expect(() => costoAvatarUsd("fal-ai/bytedance/omnihuman/v1.5", 0)).toThrow(/vacío/);
  });
});

describe("mejorador de video: un solo modelo y con tope de segundos", () => {
  it("solo corre el de ByteDance, cobra por segundo y no pasa de 40 s", async () => {
    const { asegurarModeloMejorador, costoMejoradorUsd } = await import("@compartido/modelos");
    expect(asegurarModeloMejorador("fal-ai/bytedance-upscaler/upscale/video")).toBe(
      "fal-ai/bytedance-upscaler/upscale/video",
    );
    expect(() => asegurarModeloMejorador("topaz/upscale/video/precision")).toThrow(/bloqueado/);
    expect(costoMejoradorUsd("fal-ai/bytedance-upscaler/upscale/video", 26.8)).toBeCloseTo(0.193, 3);
    expect(() => costoMejoradorUsd("fal-ai/bytedance-upscaler/upscale/video", 41)).toThrow(/tope/);
  });
});

describe("transferencia de movimiento: un solo modelo, hasta 30 s", () => {
  it("solo corre DreamActor v2, cobra por segundo y no pasa de 30 s", async () => {
    const { asegurarModeloTransferencia, costoTransferenciaUsd } = await import("@compartido/modelos");
    expect(asegurarModeloTransferencia("fal-ai/bytedance/dreamactor/v2")).toBe(
      "fal-ai/bytedance/dreamactor/v2",
    );
    expect(() => asegurarModeloTransferencia("fal-ai/kling-video/v3/pro/motion-control")).toThrow(
      /bloqueado/,
    );
    expect(costoTransferenciaUsd("fal-ai/bytedance/dreamactor/v2", 15.75)).toBeCloseTo(0.788, 3);
    expect(costoTransferenciaUsd("fal-ai/kling-video/v2.6/standard/motion-control", 29.16)).toBeCloseTo(
      2.041,
      3,
    );
    expect(() => costoTransferenciaUsd("fal-ai/bytedance/dreamactor/v2", 31)).toThrow(/hasta 30 s/);
  });
});

describe("animar una imagen: un solo modelo, precio por clip", () => {
  it("solo corren Wan 2.2 5B (15 centavos por clip) y Kling 2.5 Turbo Pro (7 centavos por segundo)", async () => {
    const { asegurarModeloAnimacion, costoAnimacionUsd } = await import("@compartido/modelos");
    expect(asegurarModeloAnimacion("fal-ai/wan/v2.2-5b/image-to-video")).toBe(
      "fal-ai/wan/v2.2-5b/image-to-video",
    );
    expect(() => asegurarModeloAnimacion("fal-ai/kling-video/v3/pro/image-to-video")).toThrow(/bloqueado/);
    expect(costoAnimacionUsd("fal-ai/wan/v2.2-5b/image-to-video", 6)).toBeCloseTo(0.9, 3);
    expect(() => costoAnimacionUsd("fal-ai/wan/v2.2-5b/image-to-video", 0)).toThrow(/al menos/);
    // Kling 2.5 Turbo Pro cobra por segundo: un clip de 10 s son 70 centavos.
    expect(costoAnimacionUsd("fal-ai/kling-video/v2.5-turbo/pro/image-to-video", 1, 10)).toBeCloseTo(0.7, 3);
    expect(() => costoAnimacionUsd("fal-ai/kling-video/v2.5-turbo/pro/image-to-video", 1, 12)).toThrow(
      /10 segundos/,
    );
  });
});

// C-ACTOR-LICENCIA (9 dic 2026): solo corre el actor con licencia aprobado, con su precio por segundo y el tope de 40 s.
describe("actores con licencia", () => {
  it("frena un modelo de actor que no está en la lista", () => {
    expect(() => asegurarModeloActor("heygen/avatar-6/turbo/identity-to-video")).toThrow(/bloqueado/);
  });
  it("cobra por segundo redondeando hacia arriba y frena pasando de 40 s", () => {
    expect(costoActorUsd("heygen/avatar-6/identity-to-video", 3.3)).toBeCloseTo(0.2);
    expect(() => costoActorUsd("heygen/avatar-6/identity-to-video", 41)).toThrow(/tope/);
  });
});
