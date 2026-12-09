// Candado de modelos de IA (regla global: los modelos caros se bloquean EN CÓDIGO).
// Solo corre lo que está en esta lista. Poner otro modelo en Ajustes no lo activa:
// `asegurarModelo` lanza error antes de cualquier llamada.
// Precios por millón de tokens, leídos de las páginas oficiales el 25-sep-2026:
// https://platform.claude.com/docs/en/about-claude/pricing
// https://ai.google.dev/gemini-api/docs/pricing

export type Proveedor = "anthropic" | "gemini";

export const MODELOS_PERMITIDOS = {
  "claude-sonnet-5": { proveedor: "anthropic", entrada: 2, salida: 10 },
  "claude-haiku-4-5": { proveedor: "anthropic", entrada: 1, salida: 5 },
  "gemini-2.5-flash": { proveedor: "gemini", entrada: 0.3, salida: 2.5 },
  "gemini-2.5-flash-lite": { proveedor: "gemini", entrada: 0.1, salida: 0.4 },
} as const satisfies Record<string, { proveedor: Proveedor; entrada: number; salida: number }>;

export type ModeloPermitido = keyof typeof MODELOS_PERMITIDOS;

export const MODELO_POR_DEFECTO: ModeloPermitido = "claude-sonnet-5";

export function esModeloPermitido(modelo: string): modelo is ModeloPermitido {
  return Object.prototype.hasOwnProperty.call(MODELOS_PERMITIDOS, modelo);
}

export function asegurarModelo(modelo: string): ModeloPermitido {
  if (!esModeloPermitido(modelo)) {
    throw new Error(`Modelo bloqueado: «${modelo}» no está en la lista de modelos permitidos.`);
  }
  return modelo;
}

export function costoTokensUsd(modelo: ModeloPermitido, tokensEntrada: number, tokensSalida: number): number {
  const p = MODELOS_PERMITIDOS[modelo];
  return (tokensEntrada * p.entrada + tokensSalida * p.salida) / 1_000_000;
}

// ElevenLabs: $0.10 por cada 1.000 caracteres en Multilingual v2 / v3,
// $0.05 en Flash (https://elevenlabs.io/pricing/api, 25-sep-2026).
export const VOCES_PERMITIDAS = {
  eleven_multilingual_v2: 0.1,
  eleven_v3: 0.1,
  eleven_flash_v2_5: 0.05,
} as const;

export type ModeloVoz = keyof typeof VOCES_PERMITIDAS;

export function asegurarModeloVoz(modelo: string): ModeloVoz {
  if (!Object.prototype.hasOwnProperty.call(VOCES_PERMITIDAS, modelo)) {
    throw new Error(`Modelo de voz bloqueado: «${modelo}».`);
  }
  return modelo as ModeloVoz;
}

export function costoVozUsd(modelo: ModeloVoz, caracteres: number): number {
  return (caracteres / 1000) * VOCES_PERMITIDAS[modelo];
}

// Transcripción (la voz de una grabación → palabras con su tiempo): ElevenLabs Scribe v2,
// $0.22 por HORA de audio (https://elevenlabs.io/pricing/api, 5-oct-2026). Un video de
// diez minutos cuesta unos 4 centavos.
export const TRANSCRIPCION_PERMITIDA = { scribe_v2: 0.22 } as const;
export type ModeloTranscripcion = keyof typeof TRANSCRIPCION_PERMITIDA;
export const MODELO_TRANSCRIPCION: ModeloTranscripcion = "scribe_v2";

export function asegurarModeloTranscripcion(modelo: string): ModeloTranscripcion {
  if (!Object.prototype.hasOwnProperty.call(TRANSCRIPCION_PERMITIDA, modelo)) {
    throw new Error(`Modelo de transcripción bloqueado: «${modelo}».`);
  }
  return modelo as ModeloTranscripcion;
}

/** Pasarle a la transcripción la lista de nombres propios (`keyterms`) cuesta un 20 % más (C-NOMBRES-2). */
export const RECARGO_TERMINOS = 0.2;

export function costoTranscripcionUsd(
  modelo: ModeloTranscripcion,
  segundos: number,
  conTerminos = false,
): number {
  return (segundos / 3600) * TRANSCRIPCION_PERMITIDA[modelo] * (conTerminos ? 1 + RECARGO_TERMINOS : 1);
}

// Imágenes: solo modelos de ~$0.03 por imagen (regla global: los caros están
// bloqueados en código, ni como respaldo). Precio de fal.ai, 26-sep-2026.
export const IMAGENES_PERMITIDAS = {
  "fal-ai/bytedance/seedream/v4/text-to-image": 0.03,
  // Con foto de referencia: la persona se parece a la real (biografías). Mismo precio.
  "fal-ai/bytedance/seedream/v4/edit": 0.03,
} as const;

export type ModeloImagen = keyof typeof IMAGENES_PERMITIDAS;
export const MODELO_IMAGEN_POR_DEFECTO: ModeloImagen = "fal-ai/bytedance/seedream/v4/text-to-image";
export const MODELO_IMAGEN_CON_REFERENCIA: ModeloImagen = "fal-ai/bytedance/seedream/v4/edit";
export const TOPE_IMAGEN_USD = 0.05;

export function asegurarModeloImagen(modelo: string): ModeloImagen {
  if (!Object.prototype.hasOwnProperty.call(IMAGENES_PERMITIDAS, modelo)) {
    throw new Error(`Modelo de imagen bloqueado: «${modelo}».`);
  }
  const precio = IMAGENES_PERMITIDAS[modelo as ModeloImagen];
  if (precio > TOPE_IMAGEN_USD) throw new Error(`Modelo de imagen demasiado caro: «${modelo}» ($${precio}).`);
  return modelo as ModeloImagen;
}

// Avatares guiados por audio (docs/AVATAR.md): una foto más una voz dan el video de la persona
// o del muñeco hablando. Precios de la API de precios de fal.ai (api.fal.ai/v1/models/pricing),
// leídos el 8 oct 2026. Todos autorizados por Richard con el precio delante: Kling y OmniHuman
// para la primera prueba de «Chase Montes»; FlashTalk y Hunyuan el mismo día («sí, vamos a
// probarlo») para buscar uno más barato. Ningún otro corre, ni como respaldo.
export const AVATARES_PERMITIDOS = {
  // Cara y cabeza; casi no mueve el cuerpo.
  "fal-ai/kling-video/ai-avatar/v2/standard": { usd: 0.0562, por: "segundo" },
  // Cuerpo entero: las manos y el cuerpo siguen el audio (lo que se ve en el reel de referencia).
  "fal-ai/bytedance/omnihuman/v1.5": { usd: 0.16, por: "segundo" },
  // SoulX-FlashTalk 14B: el más barato (2 centavos por segundo).
  "fal-ai/flashtalk": { usd: 0.02, por: "segundo" },
  // HunyuanAvatar: precio fijo por clip, hasta 401 cuadros a 25 por segundo (16 s).
  "fal-ai/hunyuan-avatar": { usd: 0.4, por: "clip", maxSeg: 16 },
} as const satisfies Record<string, { usd: number; por: "segundo" | "clip"; maxSeg?: number }>;
export type ModeloAvatar = keyof typeof AVATARES_PERMITIDOS;
/** Ningún clip de avatar pasa de 40 segundos: a 16 centavos por segundo son $6,40 como mucho. */
export const TOPE_AVATAR_SEG = 40;

/**
 * Modelos que fal.ai dio de baja (C-AVATAR-BAJA, 6 dic 2026: responden «This endpoint is deprecated and no longer
 * available» después de pasar por la fila). Se frenan antes de pedir, con un aviso claro. Siguen en la lista de
 * precios para leer el gasto de los videos viejos. El reemplazo aprobado que sigue activo es Kling Avatar v2 Standard.
 */
export const AVATARES_DADOS_DE_BAJA: Partial<Record<ModeloAvatar, string>> = {
  "fal-ai/flashtalk": "6 dic 2026",
  "fal-ai/hunyuan-avatar": "6 dic 2026",
};

export function asegurarModeloAvatar(modelo: string): ModeloAvatar {
  const baja = AVATARES_DADOS_DE_BAJA[modelo as ModeloAvatar];
  if (baja)
    throw new Error(
      `fal.ai dio de baja «${modelo}» (${baja}): ya no hace videos. Usa fal-ai/kling-video/ai-avatar/v2/standard (aprobado) o pide aprobar otro modelo con su precio.`,
    );
  if (!Object.prototype.hasOwnProperty.call(AVATARES_PERMITIDOS, modelo))
    throw new Error(`Modelo de avatar bloqueado: «${modelo}».`);
  return modelo as ModeloAvatar;
}

/** Cuánto cuesta un clip de `segundos` con ese modelo; revienta si pasa del tope del motor o del modelo. */
export function costoAvatarUsd(modelo: ModeloAvatar, segundos: number): number {
  if (!(segundos > 0)) throw new Error("El audio del avatar está vacío.");
  if (segundos > TOPE_AVATAR_SEG)
    throw new Error(
      `El audio dura ${Math.round(segundos)} s y el tope de un avatar son ${TOPE_AVATAR_SEG} s.`,
    );
  const precio: { usd: number; por: "segundo" | "clip"; maxSeg?: number } = AVATARES_PERMITIDOS[modelo];
  if (precio.maxSeg !== undefined && segundos > precio.maxSeg)
    throw new Error(
      `El audio dura ${segundos.toFixed(1)} s y ${modelo} admite hasta ${precio.maxSeg} s: hay que cortarlo.`,
    );
  const usd = precio.por === "clip" ? precio.usd : precio.usd * segundos;
  return Math.round(usd * 1000) / 1000;
}

// Actores con licencia (C-ACTOR-LICENCIA, 9 dic 2026, orden de Richard vía Gerencia: «personas reales
// hablando, que no parezca IA; actores con licencia de un proveedor que tenga el permiso de la persona»).
// Son los avatares públicos de HeyGen: personas reales que firmaron su licencia con HeyGen. No se les
// manda ninguna foto: se elige el actor por su nombre y se le da nuestra voz. Precio de la API de precios
// de fal.ai leído el 9 dic 2026: 0,05 $ por unidad (un segundo de video). Ningún otro corre.
export const ACTORES_PERMITIDOS = {
  "heygen/avatar-6/identity-to-video": { usd: 0.05, por: "segundo" },
} as const;
export type ModeloActor = keyof typeof ACTORES_PERMITIDOS;

export function asegurarModeloActor(modelo: string): ModeloActor {
  if (!Object.prototype.hasOwnProperty.call(ACTORES_PERMITIDOS, modelo))
    throw new Error(`Modelo de actor bloqueado: «${modelo}».`);
  return modelo as ModeloActor;
}

/** Costo de un clip de actor; con el mismo tope de segundos que el avatar (40 s). */
export function costoActorUsd(modelo: ModeloActor, segundos: number): number {
  if (!(segundos > 0)) throw new Error("El audio del actor está vacío.");
  if (segundos > TOPE_AVATAR_SEG)
    throw new Error(
      `El audio dura ${Math.round(segundos)} s y el tope de un actor son ${TOPE_AVATAR_SEG} s.`,
    );
  return Math.round(ACTORES_PERMITIDOS[modelo].usd * Math.ceil(segundos) * 1000) / 1000;
}

// Mejorador de video (docs/AVATAR.md): FlashTalk sale a 448×768 y en el celular se ve borroso.
// El mejorador de ByteDance en fal.ai lo lleva a 1080p con un modo para video hecho con IA.
// Precio de la API de precios de fal.ai, 8 oct 2026: 0,0072 $ por segundo de video. Ningún otro corre.
export const MEJORADORES_PERMITIDOS = {
  "fal-ai/bytedance-upscaler/upscale/video": 0.0072,
} as const;
export type ModeloMejorador = keyof typeof MEJORADORES_PERMITIDOS;

export function asegurarModeloMejorador(modelo: string): ModeloMejorador {
  if (!Object.prototype.hasOwnProperty.call(MEJORADORES_PERMITIDOS, modelo))
    throw new Error(`Mejorador de video bloqueado: «${modelo}».`);
  return modelo as ModeloMejorador;
}

/** Costo de mejorar un video de `segundos`; con el mismo tope que el avatar (40 s). */
export function costoMejoradorUsd(modelo: ModeloMejorador, segundos: number): number {
  if (!(segundos > 0)) throw new Error("El video a mejorar está vacío.");
  if (segundos > TOPE_AVATAR_SEG)
    throw new Error(`El video dura ${Math.round(segundos)} s y el tope son ${TOPE_AVATAR_SEG} s.`);
  return Math.round(MEJORADORES_PERMITIDOS[modelo] * segundos * 1000) / 1000;
}

// Transferencia de movimiento (docs/AVATAR.md): un video de referencia (alguien bailando) y una foto
// de Chase dan a Chase haciendo lo mismo. Precio de la API de precios de fal.ai, 8 oct 2026.
// DreamActor v2 lo autorizó Richard el 8 oct 2026 («hágalo con uno de los modelos»), con el precio
// de 0,05 $ por segundo delante. Admite hasta 30 s de video.
export const TRANSFERENCIA_PERMITIDA = {
  "fal-ai/bytedance/dreamactor/v2": { usd: 0.05, maxSeg: 30 },
  // Kling 2.6 Motion Control Standard: propuesto con su precio el 8 oct 2026 y pedido por Richard el
  // 9 oct («no copia exactamente los gestos como un espejo… vamos a volver a probar»).
  "fal-ai/kling-video/v2.6/standard/motion-control": { usd: 0.07, maxSeg: 30 },
  // Kling 3 Motion Control Standard: recibe fotos de la cara aparte para no perder el parecido en los
  // primeros planos. Para el avatar de Richard (9 oct 2026: «que quede casi perfecto»); precio de la
  // tabla que vio el 8 oct.
  "fal-ai/kling-video/v3/standard/motion-control": { usd: 0.126, maxSeg: 30 },
} as const;
export type ModeloTransferencia = keyof typeof TRANSFERENCIA_PERMITIDA;

export function asegurarModeloTransferencia(modelo: string): ModeloTransferencia {
  if (!Object.prototype.hasOwnProperty.call(TRANSFERENCIA_PERMITIDA, modelo))
    throw new Error(`Modelo de transferencia de movimiento bloqueado: «${modelo}».`);
  return modelo as ModeloTransferencia;
}

export function costoTransferenciaUsd(modelo: ModeloTransferencia, segundos: number): number {
  if (!(segundos > 0)) throw new Error("El video de referencia está vacío.");
  const precio = TRANSFERENCIA_PERMITIDA[modelo];
  if (segundos > precio.maxSeg)
    throw new Error(
      `El video dura ${segundos.toFixed(1)} s y ${modelo} admite hasta ${precio.maxSeg} s: hay que cortarlo.`,
    );
  return Math.round(precio.usd * segundos * 1000) / 1000;
}

// Animar una imagen (imagen a video, docs/MONIGOTES.md): un dibujo quieto pasa a tener movimiento.
// Wan 2.2 (5B) en fal.ai lo autorizó Richard el 6 oct 2026 a 15 centavos por clip (precio por video,
// releído en la API de precios de fal.ai el 11 oct 2026). Ningún otro corre, ni como respaldo.
export const ANIMACION_PERMITIDA = {
  "fal-ai/wan/v2.2-5b/image-to-video": { usd: 0.15, por: "clip" },
  // Kling 2.5 Turbo Pro: sigue mejor las instrucciones y no pierde objetos (con Wan el celular
  // desaparecía y las lágrimas se pegaban a la cama). Richard, 11 oct 2026: «no importa que se gaste
  // un poquito más de crédito, pero hágalo bien». 0,07 $ por segundo, clips de 5 o 10 s.
  "fal-ai/kling-video/v2.5-turbo/pro/image-to-video": { usd: 0.07, por: "segundo" },
} as const satisfies Record<string, { usd: number; por: "clip" | "segundo" }>;
export type ModeloAnimacion = keyof typeof ANIMACION_PERMITIDA;

export function asegurarModeloAnimacion(modelo: string): ModeloAnimacion {
  if (!Object.prototype.hasOwnProperty.call(ANIMACION_PERMITIDA, modelo))
    throw new Error(`Modelo de animación bloqueado: «${modelo}».`);
  return modelo as ModeloAnimacion;
}

/** Costo de animar `clips` imágenes de `segundos` cada una (los de precio por clip ignoran los segundos). */
export function costoAnimacionUsd(modelo: ModeloAnimacion, clips: number, segundos = 5): number {
  if (!Number.isInteger(clips) || clips < 1) throw new Error("Hay que animar al menos un clip.");
  if (!(segundos > 0) || segundos > 10) throw new Error("Cada clip dura entre 0 y 10 segundos.");
  const precio: { usd: number; por: "clip" | "segundo" } = ANIMACION_PERMITIDA[modelo];
  const usd = precio.por === "clip" ? precio.usd * clips : precio.usd * segundos * clips;
  return Math.round(usd * 1000) / 1000;
}

// El invitado del Podcast IA (docs/PODCAST.md): una conversación de voz en tiempo real con ElevenLabs
// Agents. Se cobra por minuto de conexión (0,08 $ el minuto que pasa de los incluidos en el plan; el
// Creator trae 275 al mes) y, aparte, el modelo de texto al precio del proveedor (Gemini con un 10 % más,
// el precio regional de Vertex que aplica ElevenLabs). Leído en elevenlabs.io/pricing/agents y en
// elevenlabs.io/docs/eleven-agents/customization/llm el 6 nov 2026. Solo corren estos dos modelos de
// texto, ni como respaldo (C-PODCAST-1).
export const PRECIO_MINUTO_AGENTE_USD = 0.08;
export const LLM_AGENTE_PERMITIDOS = {
  "gemini-2.5-flash": { entrada: 0.33, salida: 2.75 },
  "gemini-2.5-flash-lite": { entrada: 0.11, salida: 0.44 },
} as const satisfies Record<string, { entrada: number; salida: number }>;
export type LlmAgente = keyof typeof LLM_AGENTE_PERMITIDOS;
export const LLM_AGENTE: LlmAgente = "gemini-2.5-flash";
export const LLM_AGENTE_RESPALDO: LlmAgente = "gemini-2.5-flash-lite";

export function asegurarLlmAgente(modelo: string): LlmAgente {
  if (!Object.prototype.hasOwnProperty.call(LLM_AGENTE_PERMITIDOS, modelo))
    throw new Error(`Modelo de texto del invitado bloqueado: «${modelo}».`);
  return modelo as LlmAgente;
}

/**
 * Lo que cuesta, a precio de lista, una conversación de `segundos`: los minutos de conexión más el
 * modelo de texto (unas dos respuestas por minuto, de ~3.500 letras de entrada y ~80 de salida cada una,
 * redondeado hacia arriba a medio centavo por minuto).
 */
export const LLM_AGENTE_USD_POR_MINUTO = 0.005;
export function costoAgenteUsd(segundos: number): number {
  if (!(segundos >= 0)) throw new Error("La duración de la conversación no es válida.");
  const minutos = segundos / 60;
  return Math.round(minutos * (PRECIO_MINUTO_AGENTE_USD + LLM_AGENTE_USD_POR_MINUTO) * 1000) / 1000;
}
