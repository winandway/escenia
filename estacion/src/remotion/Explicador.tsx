// Formato «Explicador» (docs/EXPLICADOR.md): un video narrado que explica una idea paso a paso, «como con
// manzanitas», para una propuesta a un cliente. Sirve igual en vertical (9:16) y en horizontal (16:9): todo se
// mide contra el ancho y el alto del cuadro. Cada momento entra cuando la voz dice su frase; los subtítulos van
// como en CapCut (pocas palabras, la que se dice en color). El plan con el texto y las fotos vive fuera de git.
import { loadFont } from "@remotion/google-fonts/Montserrat";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

import {
  cifraConPuntos,
  gruposDeSubtitulos,
  type ItemExplicador,
  type MomentoExplicador,
  type PropsExplicador,
} from "./explicador-tipos";

export type { ItemExplicador, MapaExplicador, MomentoExplicador, PropsExplicador } from "./explicador-tipos";

const { fontFamily } = loadFont("normal", {
  weights: ["600", "800", "900"],
  subsets: ["latin", "latin-ext"],
});

const FPS = 30;
const fr = (ms: number) => Math.round((ms / 1000) * FPS);
const AMARILLO = "#FFD400";

/** El tamaño de referencia: el lado corto (1080 en los dos formatos). */
function useMedidas() {
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  const u = Math.min(width, height) / 1080;
  return { width, height, vertical, u };
}

/** `*palabra*` en el color de la marca. */
function ConResalte({ texto, acento }: { texto: string; acento: string }) {
  return (
    <>
      {texto.split("\n").map((linea, i) => (
        <div key={i}>
          {linea.split(/(\*[^*]+\*)/).map((t, k) =>
            t.startsWith("*") ? (
              <span key={k} style={{ color: acento }}>
                {t.slice(1, -1)}
              </span>
            ) : (
              <span key={k}>{t}</span>
            ),
          )}
        </div>
      ))}
    </>
  );
}

/** Cada momento entra de una manera distinta (golpe de zoom, de lado, de abajo, desde lejos). */
function entrada(indice: number, f: number, width: number, height: number): React.CSSProperties {
  const p = interpolate(f, [0, 9], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const v = indice % 4;
  if (v === 0) return { transform: `scale(${1.18 - 0.18 * p})`, opacity: Math.min(1, p * 2) };
  if (v === 1) return { transform: `translateX(${(1 - p) * width * 0.35}px)`, opacity: Math.min(1, p * 2) };
  if (v === 2) return { transform: `translateY(${(1 - p) * height * 0.22}px)`, opacity: Math.min(1, p * 2) };
  return { transform: `scale(${0.82 + 0.18 * p})`, opacity: Math.min(1, p * 2) };
}

function Rotulo({
  texto,
  acento,
  u,
  estilo,
  escala = 1,
}: {
  texto: string;
  acento: string;
  u: number;
  estilo?: React.CSSProperties;
  /** Para que quepa en un recuadro angosto sin salirse (C-FOTO-COMPLETA). */
  escala?: number;
}) {
  return (
    <div
      style={{
        position: "absolute",
        display: "flex",
        alignItems: "center",
        gap: 12 * u * escala,
        background: acento,
        color: "#fff",
        fontWeight: 900,
        fontSize: 40 * u * escala,
        letterSpacing: 1,
        padding: `${12 * u * escala}px ${30 * u * escala}px ${12 * u * escala}px ${22 * u * escala}px`,
        borderRadius: 60 * u,
        boxShadow: "0 6px 18px rgba(0,0,0,.35)",
        whiteSpace: "nowrap",
        ...estilo,
      }}
    >
      <svg viewBox="0 0 24 24" style={{ width: 36 * u * escala, height: 36 * u * escala }}>
        <path
          fill="#fff"
          d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.6A2.6 2.6 0 1 1 12 6.4a2.6 2.6 0 0 1 0 5.2z"
        />
      </svg>
      {texto}
    </div>
  );
}

function Credito({ texto, u }: { texto: string; u: number }) {
  return (
    <div
      style={{
        position: "absolute",
        right: 18 * u,
        top: 18 * u,
        color: "rgba(255,255,255,.85)",
        fontSize: 17 * u,
        fontWeight: 600,
        textShadow: "0 1px 3px rgba(0,0,0,.9)",
        maxWidth: "70%",
        textAlign: "right",
      }}
    >
      {texto}
    </div>
  );
}

/** Una foto que sigue moviéndose despacio mientras dura (acercamiento y un poco de paneo). */
function FotoViva({ src, f, total, indice }: { src: string; f: number; total: number; indice: number }) {
  const p = interpolate(f, [0, Math.max(1, total)], [0, 1], { extrapolateRight: "clamp" });
  const acerca = indice % 2 === 0;
  const escala = acerca ? 1.04 + 0.1 * p : 1.14 - 0.1 * p;
  const x = (indice % 3 === 0 ? -1 : 1) * 2 * p;
  return (
    <Img
      src={staticFile(src)}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover",
        transform: `scale(${escala}) translateX(${x}%)`,
      }}
    />
  );
}

function Fondo({ acento, oscuro }: { acento: string; oscuro: string }) {
  const f = useCurrentFrame();
  const g = 30 + Math.sin(f / 50) * 8;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${g}% 25%, ${acento}33 0%, transparent 45%), linear-gradient(160deg, ${oscuro} 0%, #1c0204 100%)`,
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage:
            "repeating-linear-gradient(135deg, rgba(255,255,255,.035) 0 2px, transparent 2px 46px)",
          transform: `translateX(${(f % 46) * 0.6}px)`,
        }}
      />
    </AbsoluteFill>
  );
}

function Momento({ m, indice, props }: { m: MomentoExplicador; indice: number; props: PropsExplicador }) {
  const f = useCurrentFrame();
  const { width, height, vertical, u } = useMedidas();
  const total = fr(m.finMs - m.inicioMs);
  const { acento } = props;
  const rel = (ms?: number) => fr((ms ?? m.inicioMs) - m.inicioMs);
  // Zona libre para el contenido: en vertical, arriba de los subtítulos; en horizontal, todo menos la franja de abajo.
  // Con presentadores, lo presentado va en el centro (horizontal) o arriba (vertical), detrás de ellos.
  const conGente = Boolean(props.presentadores?.length);
  const altoGente = (props.presentadores_alto ?? 900) * u;
  const zona = vertical
    ? conGente
      ? { top: 190 * u, bottom: altoGente + 30 * u, lados: 44 * u }
      : { top: 230 * u, bottom: height - 1380 * u, lados: 60 * u }
    : conGente
      ? { top: 120 * u, bottom: 200 * u, lados: 470 * u }
      : { top: 130 * u, bottom: 190 * u, lados: 120 * u };
  const titulo = (estilo?: React.CSSProperties) =>
    m.titulo ? (
      <div
        style={{
          color: "#fff",
          fontWeight: 900,
          fontSize: (conGente ? 62 : vertical ? 78 : 76) * u,
          lineHeight: 1.05,
          textAlign: "center",
          textShadow: "0 4px 18px rgba(0,0,0,.55)",
          ...estilo,
        }}
      >
        <ConResalte texto={m.titulo} acento={acento} />
      </div>
    ) : null;

  if (m.tipo === "foto" && m.imagen && m.pantalla) {
    // C-FOTO-PANTALLA: la foto va de fondo a pantalla completa, sin recuadro ni marco. Solo para fotos sin
    // personas (ciudad, lugar): si hay gente, va con `completa` para no cortarle la cabeza a nadie.
    return (
      // Sin entrada desde negro (C-MINIA-1): el primer cuadro del video ya trae la foto y el gancho.
      <AbsoluteFill style={{ background: "#000" }}>
        <FotoViva src={m.imagen} f={f} total={total} indice={indice} />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(0,0,0,.72) 0%, rgba(0,0,0,.15) 30%, rgba(0,0,0,0) 55%, rgba(0,0,0,.72) 100%)",
          }}
        />
        {m.titulo ? (
          <div style={{ position: "absolute", top: 170 * u, left: 50 * u, right: 50 * u }}>
            {titulo({
              fontSize: (vertical ? 64 : 58) * u,
              transform: `translateY(${interpolate(f, [3, 14], [26 * u, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
              opacity: interpolate(f, [3, 12], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            })}
          </div>
        ) : null}
        {m.rotulo ? (
          <Rotulo texto={m.rotulo} acento={acento} u={u} estilo={{ left: 40 * u, top: 150 * u }} />
        ) : null}
        {m.credito ? <Credito texto={m.credito} u={u} /> : null}
      </AbsoluteFill>
    );
  }

  if (m.tipo === "foto" && m.imagen && m.completa) {
    // C-FOTO-COMPLETA: la foto entra ENTERA (nunca se recorta a nadie); el fondo del recuadro es la misma foto
    // desenfocada, y el título va arriba con sombra. El recuadro vive en la zona libre de los presentadores.
    const p = interpolate(f, [0, Math.max(1, total)], [0, 1], { extrapolateRight: "clamp" });
    // El recuadro tiene la misma forma que la foto y cabe entero arriba de los presentadores.
    const anchoLibre = width - 2 * zona.lados;
    const altoLibre = height - zona.top - zona.bottom - (m.titulo ? 230 * u : 30 * u);
    const forma = m.aspecto ?? 1;
    const altoTarjeta = Math.min(altoLibre, anchoLibre / forma);
    const anchoTarjeta = altoTarjeta * forma;
    return (
      <AbsoluteFill
        style={{
          ...entrada(indice, f, width, height),
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 26 * u,
          padding: `${zona.top}px ${zona.lados}px ${zona.bottom}px`,
        }}
      >
        <div
          style={{
            position: "relative",
            width: anchoTarjeta,
            height: altoTarjeta,
            flexShrink: 0,
            overflow: "hidden",
            borderRadius: 30 * u,
            border: `${5 * u}px solid ${acento}`,
            boxShadow: "0 20px 70px rgba(0,0,0,.6)",
            background: "#120203",
          }}
        >
          <AbsoluteFill style={{ filter: "blur(34px)", transform: "scale(1.25)", opacity: 0.5 }}>
            <Img src={staticFile(m.imagen)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </AbsoluteFill>
          <AbsoluteFill style={{ background: "rgba(10,0,0,.35)" }} />
          <AbsoluteFill
            style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 10 * u }}
          >
            <Img
              src={staticFile(m.imagen)}
              style={{
                maxWidth: "100%",
                maxHeight: "100%",
                objectFit: "contain",
                transform: `scale(${1 + 0.03 * p})`,
              }}
            />
          </AbsoluteFill>
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(180deg, rgba(0,0,0,.72) 0%, rgba(0,0,0,.15) 34%, rgba(0,0,0,0) 55%, rgba(0,0,0,.35) 100%)",
            }}
          />
          {m.rotulo ? (
            <Rotulo
              texto={m.rotulo}
              acento={acento}
              u={u}
              escala={Math.min(1, (anchoTarjeta - 44 * u) / (450 * u))}
              estilo={{ left: 22 * u, bottom: 22 * u }}
            />
          ) : null}
        </div>
        {m.titulo ? (
          <div
            style={{
              flexShrink: 0,
              width: "100%",
              transform: `translateY(${interpolate(f, [3, 14], [26 * u, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
              opacity: interpolate(f, [3, 12], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            {titulo({ fontSize: (vertical ? 70 : 64) * u, maxWidth: "100%" })}
          </div>
        ) : null}
        {m.credito ? <Credito texto={m.credito} u={u} /> : null}
      </AbsoluteFill>
    );
  }

  if (m.tipo === "foto" && m.imagen) {
    const dos = Boolean(m.imagen2);
    return (
      <AbsoluteFill style={{ background: "#000", ...entrada(indice, f, width, height) }}>
        <AbsoluteFill style={{ flexDirection: dos ? (vertical ? "column" : "row") : undefined }}>
          {[m.imagen, m.imagen2].filter(Boolean).map((src, k) => (
            <div key={k} style={{ position: "relative", flex: 1, overflow: "hidden", background: "#fff" }}>
              <FotoViva src={src as string} f={f} total={total} indice={indice + k} />
              {k === 0 && m.rotulo ? (
                <Rotulo
                  texto={m.rotulo}
                  acento={acento}
                  u={u}
                  estilo={
                    conGente
                      ? // Con presentadores, el rótulo va arriba al centro: abajo están sus nombres.
                        { left: "50%", top: zona.top, transform: "translateX(-50%)" }
                      : {
                          left: 40 * u,
                          bottom: (vertical || dos ? 40 : 200) * u,
                          ...(vertical || !dos ? {} : { bottom: undefined, top: 130 * u }),
                        }
                  }
                />
              ) : null}
              {k === 1 && m.rotulo2 ? (
                <Rotulo
                  texto={m.rotulo2}
                  acento={acento}
                  u={u}
                  estilo={vertical ? { left: 40 * u, bottom: 40 * u } : { left: 40 * u, top: 130 * u }}
                />
              ) : null}
            </div>
          ))}
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            background: m.titulo
              ? "linear-gradient(180deg, rgba(0,0,0,.65) 0%, rgba(0,0,0,0) 38%, rgba(0,0,0,0) 62%, rgba(0,0,0,.5) 100%)"
              : "linear-gradient(180deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,0) 25%)",
          }}
        />
        {m.titulo ? (
          <div style={{ position: "absolute", top: zona.top, left: zona.lados, right: zona.lados }}>
            {titulo({
              transform: `translateY(${interpolate(f, [3, 14], [30 * u, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
              opacity: interpolate(f, [3, 12], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            })}
          </div>
        ) : null}
        {m.credito ? <Credito texto={m.credito} u={u} /> : null}
      </AbsoluteFill>
    );
  }

  if (m.tipo === "cifra") {
    // La cifra sale ya completa con un golpe (nunca un número a medias en pantalla).
    const n = m.valor ?? 0;
    const golpe = interpolate(f, [26, 30, 36], [1, 1.08, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <AbsoluteFill>
        <Fondo acento={acento} oscuro={props.oscuro} />
        {m.imagen ? (
          <AbsoluteFill style={{ opacity: 0.22 }}>
            <FotoViva src={m.imagen} f={f} total={total} indice={indice} />
          </AbsoluteFill>
        ) : null}
        <div
          style={{
            position: "absolute",
            top: zona.top,
            bottom: zona.bottom,
            left: zona.lados,
            right: zona.lados,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 26 * u,
            ...entrada(indice, f, width, height),
          }}
        >
          {m.titulo ? titulo({ fontSize: 56 * u, fontWeight: 800 }) : null}
          <div
            style={{
              color: "#fff",
              fontWeight: 900,
              fontSize: (vertical ? 190 : 200) * u * (!vertical && m.sufijo && m.sufijo.length > 4 ? 0.8 : 1),
              textAlign: "center",
              lineHeight: 1,
              transform: `scale(${golpe})`,
              textShadow: `0 0 ${40 * u}px ${acento}88`,
              whiteSpace: "nowrap",
            }}
          >
            {m.prefijo ?? ""}
            {cifraConPuntos(n, m.decimales ?? 0)}
            {vertical && m.sufijo && m.sufijo.length > 4 ? (
              <div style={{ color: acento, fontSize: 120 * u, textAlign: "center" }}>{m.sufijo.trim()}</div>
            ) : (
              <span style={{ color: acento }}>{m.sufijo ?? ""}</span>
            )}
          </div>
          {m.etiqueta ? (
            <div
              style={{
                background: acento,
                color: "#fff",
                fontWeight: 900,
                fontSize: 50 * u,
                padding: `${14 * u}px ${36 * u}px`,
                borderRadius: 22 * u,
                textAlign: "center",
                opacity: interpolate(f, [8, 16], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
              }}
            >
              {m.etiqueta}
            </div>
          ) : null}
          {m.fuente ? (
            <div
              style={{
                color: "rgba(255,255,255,.7)",
                fontSize: 24 * u,
                fontWeight: 600,
                textAlign: "center",
              }}
            >
              Fuente: {m.fuente}
            </div>
          ) : null}
        </div>
      </AbsoluteFill>
    );
  }

  if (m.tipo === "suma") {
    const items = m.items ?? [];
    return (
      <AbsoluteFill>
        <Fondo acento={acento} oscuro={props.oscuro} />
        <div
          style={{
            position: "absolute",
            top: zona.top,
            bottom: zona.bottom,
            left: zona.lados,
            right: zona.lados,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 30 * u,
          }}
        >
          {m.titulo ? titulo({ fontSize: 60 * u }) : null}
          <div
            style={{
              display: "flex",
              flexDirection: vertical ? "column" : "row",
              alignItems: "center",
              gap: 18 * u,
            }}
          >
            {items.map((it, k) => {
              const d = rel(it.inicioMs ?? m.inicioMs + k * 500);
              const s = spring({ frame: f - d, fps: FPS, config: { damping: 14, stiffness: 160 } });
              return (
                <div
                  key={k}
                  style={{
                    display: "flex",
                    flexDirection: vertical ? "column" : "row",
                    alignItems: "center",
                    gap: 18 * u,
                  }}
                >
                  {k > 0 ? (
                    <div
                      style={{
                        color: acento,
                        fontWeight: 900,
                        fontSize: (vertical ? 64 : 90) * u,
                        lineHeight: 0.8,
                        opacity: s,
                      }}
                    >
                      +
                    </div>
                  ) : null}
                  <div
                    style={{
                      transform: `scale(${s})`,
                      background: "#fff",
                      borderRadius: 30 * u,
                      overflow: "hidden",
                      width: (vertical ? 520 : 430) * u,
                      boxShadow: "0 12px 34px rgba(0,0,0,.45)",
                      border: `${4 * u}px solid ${acento}`,
                    }}
                  >
                    {it.imagen ? (
                      <Img
                        src={staticFile(it.imagen)}
                        style={{
                          width: "100%",
                          height: (vertical ? 190 : 300) * u,
                          objectFit: "cover",
                          display: "block",
                          background: "#fff",
                        }}
                      />
                    ) : null}
                    <div
                      style={{
                        color: props.oscuro,
                        fontWeight: 900,
                        fontSize: 42 * u,
                        textAlign: "center",
                        padding: `${14 * u}px ${12 * u}px`,
                        lineHeight: 1.1,
                      }}
                    >
                      <ConResalte texto={it.texto} acento={acento} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {m.resultado ? (
            <div
              style={{
                background: acento,
                color: "#fff",
                fontWeight: 900,
                fontSize: 52 * u,
                padding: `${16 * u}px ${40 * u}px`,
                borderRadius: 24 * u,
                textAlign: "center",
                opacity: interpolate(f, [total - 45, total - 35], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
              }}
            >
              {m.resultado}
            </div>
          ) : null}
        </div>
      </AbsoluteFill>
    );
  }

  if (m.tipo === "telefono" && m.imagen) {
    // El teléfono nunca se sale de la zona libre (C-EXPLICADOR-ZONA): antes se cortaba arriba y abajo.
    // En las pantallas del teléfono no hay presentadores (C-UNO-A-LA-VEZ): la zona libre es toda la
    // pantalla menos el título de arriba y los subtítulos de abajo.
    const libre = height - zona.top - (props.subtitulos_abajo ? 360 * u : zona.bottom);
    const altoTel = Math.min(vertical ? 1060 : 820, (libre - (m.titulo ? 240 : 60)) / u) * u;
    const anchoTel = altoTel * 0.49;
    const s = spring({ frame: f, fps: FPS, config: { damping: 16 } });
    return (
      <AbsoluteFill>
        <Fondo acento={acento} oscuro={props.oscuro} />
        <div
          style={{
            position: "absolute",
            top: zona.top,
            // Sin presentadores en pantalla, el teléfono usa toda la altura hasta los subtítulos.
            bottom: props.subtitulos_abajo ? 360 * u : zona.bottom,
            left: zona.lados,
            right: zona.lados,
            display: "flex",
            flexDirection: vertical ? "column" : "row-reverse",
            alignItems: "center",
            justifyContent: "center",
            gap: (vertical ? 30 : 90) * u,
          }}
        >
          {m.titulo
            ? titulo({
                fontSize: (vertical ? 62 : 70) * u,
                maxWidth: vertical ? undefined : 760 * u,
                textAlign: vertical ? "center" : "left",
              })
            : null}
          <div
            style={{
              width: anchoTel,
              height: altoTel,
              borderRadius: 54 * u,
              background: "#0b0b0b",
              padding: 14 * u,
              boxShadow: `0 20px 60px rgba(0,0,0,.6), 0 0 0 ${3 * u}px #333`,
              transform: `translateY(${(1 - s) * 200 * u}px) rotate(${(1 - s) * 6}deg)`,
              flexShrink: 0,
            }}
          >
            <Img
              src={staticFile(m.imagen)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "top",
                borderRadius: 42 * u,
              }}
            />
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  if (m.tipo === "cierre") {
    const s = spring({ frame: f, fps: FPS, config: { damping: 18 } });
    const foto = m.imagenCierre ? (
      <div
        style={{
          width: (conGente ? 760 : vertical ? 900 : 860) * u,
          height: (conGente ? 380 : 560) * u,
          borderRadius: 34 * u,
          background: "#fff",
          overflow: "hidden",
          flexShrink: 0,
          border: `${5 * u}px solid ${acento}`,
          transform: `translateX(${(1 - s) * -300 * u}px)`,
          opacity: Math.min(1, s * 1.4),
        }}
      >
        <Img
          src={staticFile(m.imagenCierre)}
          // Un producto recortado (PNG) se ve entero; una foto (JPG) llena la tarjeta.
          style={{
            width: "100%",
            height: "100%",
            objectFit: /\.png$/i.test(m.imagenCierre) ? "contain" : "cover",
          }}
        />
      </div>
    ) : null;
    return (
      <AbsoluteFill>
        <Fondo acento={acento} oscuro={props.oscuro} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            // Con presentadores, el cierre va entre ellos (o arriba, en vertical) y ellos son la imagen.
            padding: conGente
              ? `${zona.top}px ${zona.lados}px ${zona.bottom}px`
              : vertical
                ? `${200 * u}px ${60 * u}px ${300 * u}px`
                : `${80 * u}px ${110 * u}px ${110 * u}px`,
            display: "flex",
            flexDirection: vertical || conGente ? "column" : "row",
            alignItems: "center",
            justifyContent: "center",
            gap: (vertical ? 50 : 80) * u,
          }}
        >
          {foto}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34 * u }}>
            <div style={{ display: "flex", alignItems: "center", gap: 30 * u, transform: `scale(${s})` }}>
              {(m.logos ?? [props.logo]).map((l, k) => (
                <Img
                  key={k}
                  src={staticFile(l)}
                  style={{ height: 120 * u, maxWidth: 520 * u, objectFit: "contain" }}
                />
              ))}
            </div>
            {titulo({
              opacity: interpolate(f, [8, 18], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            })}
            {m.subtitulo ? (
              <div
                style={{
                  color: "rgba(255,255,255,.88)",
                  fontWeight: 700,
                  fontSize: 40 * u,
                  textAlign: "center",
                  opacity: interpolate(f, [16, 26], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }),
                }}
              >
                <ConResalte texto={m.subtitulo} acento={acento} />
              </div>
            ) : null}
          </div>
        </div>
        {m.pie ? (
          <div
            style={{
              position: "absolute",
              left: 40 * u,
              right: 40 * u,
              bottom: (vertical ? 150 : 26) * u,
              color: "rgba(255,255,255,.6)",
              fontSize: 19 * u,
              fontWeight: 600,
              textAlign: "center",
              lineHeight: 1.35,
              whiteSpace: "normal",
            }}
          >
            {m.pie}
          </div>
        ) : null}
      </AbsoluteFill>
    );
  }

  const caja: React.CSSProperties = {
    position: "absolute",
    top: zona.top,
    bottom: zona.bottom,
    left: zona.lados,
    right: zona.lados,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 34 * u,
  };
  const fuente = m.fuente ? (
    <div style={{ color: "rgba(255,255,255,.7)", fontSize: 24 * u, fontWeight: 600, textAlign: "center" }}>
      Fuente: {m.fuente}
    </div>
  ) : null;
  // Cuál de los ítems ya se nombró (cada uno entra con su frase).
  const visto = (it: ItemExplicador, k: number) => f >= rel(it.inicioMs ?? m.inicioMs + k * 400);
  const aparecer = (it: ItemExplicador, k: number) =>
    spring({
      frame: f - rel(it.inicioMs ?? m.inicioMs + k * 400),
      fps: FPS,
      config: { damping: 14, stiffness: 150 },
    });

  if (m.tipo === "mapa" && m.mapa) {
    const mp = m.mapa;
    // Con presentadores el mapa es más chico y el texto va debajo (entre ellos no cabe al lado).
    const altoMapa = (conGente ? (vertical ? 470 : 470) : vertical ? 700 : 740) * u;
    const anchoMapa = (altoMapa * mp.ancho) / mp.alto;
    const traza = m.dibujar
      ? interpolate(f, [10, 55], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.inOut(Easing.cubic),
        })
      : 0;
    const relleno = m.dibujar
      ? interpolate(f, [45, 65], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 1;
    const puntoXY = m.punto ? mp.puntos[m.punto] : undefined;
    const late = 1 + 0.25 * Math.abs(Math.sin(f / 9));
    const marca = [...(m.items ?? [])].reverse().find((it, k, arr) => visto(it, arr.length - 1 - k));
    const iMarca = marca ? (m.items ?? []).indexOf(marca) : -1;
    const sMarca = marca ? aparecer(marca, iMarca) : 0;
    const hayDato = m.valor !== undefined || m.titulo;
    return (
      <AbsoluteFill>
        <Fondo acento={acento} oscuro={props.oscuro} />
        <div
          style={{
            ...caja,
            flexDirection: vertical || conGente ? "column" : "row",
            gap: (vertical || conGente ? 20 : 80) * u,
          }}
        >
          <div style={{ position: "relative", width: anchoMapa, height: altoMapa, flexShrink: 0 }}>
            <svg
              viewBox={`-8 -8 ${mp.ancho + 16} ${mp.alto + 16}`}
              style={{ width: "100%", height: "100%", overflow: "visible" }}
            >
              {mp.paises.map((p) => {
                const es = p.id === m.resaltar || mp.paises.length === 1;
                return (
                  <path
                    key={p.id}
                    d={p.d}
                    pathLength={1}
                    strokeDasharray={1}
                    strokeDashoffset={traza}
                    fill={es ? acento : "#2b2b2f"}
                    fillOpacity={(es ? 0.9 : 1) * relleno}
                    stroke={es ? "#fff" : "#55565c"}
                    strokeWidth={es ? 4 : 1.5}
                    strokeLinejoin="round"
                    style={{ filter: es ? `drop-shadow(0 0 18px ${acento})` : undefined }}
                  />
                );
              })}
              {m.dibujar ? (
                <circle
                  cx={mp.ancho / 2}
                  cy={mp.alto / 2}
                  r={interpolate(f, [0, 8, 14, 30], [0, 34, 34, 0], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  })}
                  fill={acento}
                />
              ) : null}
              {(m.pines ?? []).map((n, k) => {
                const xy = mp.puntos[n];
                if (!xy) return null;
                const s = spring({ frame: f - 8 - k * 7, fps: FPS, config: { damping: 12 } });
                return (
                  <g key={n} transform={`translate(${xy[0]} ${xy[1]}) scale(${s})`}>
                    <circle
                      r={34 * (1 + 0.3 * Math.abs(Math.sin((f + k * 9) / 10)))}
                      fill="#fff"
                      fillOpacity={0.22}
                    />
                    <path
                      d="M0 0 C-14 -20 -22 -30 -22 -42 A22 22 0 1 1 22 -42 C22 -30 14 -20 0 0 Z"
                      fill="#fff"
                      stroke={props.oscuro}
                      strokeWidth={4}
                    />
                    <circle cy={-42} r={9} fill={props.oscuro} />
                  </g>
                );
              })}
              {puntoXY ? (
                <g transform={`translate(${puntoXY[0]} ${puntoXY[1]})`}>
                  <circle r={30 * late} fill="#fff" fillOpacity={0.25} />
                  <circle r={14} fill="#fff" stroke={props.oscuro} strokeWidth={4} />
                </g>
              ) : null}
            </svg>
            {puntoXY && m.puntoTexto ? (
              <Rotulo
                texto={m.puntoTexto}
                acento={props.oscuro}
                u={u * 0.85}
                estilo={{
                  left: (puntoXY[0] / mp.ancho) * anchoMapa,
                  top: (puntoXY[1] / mp.alto) * altoMapa + 34 * u,
                  transform: "translateX(-75%)",
                  border: "3px solid #fff",
                }}
              />
            ) : null}
            {marca ? (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontWeight: 900,
                  fontSize: 300 * u,
                  textShadow: `0 0 ${40 * u}px ${props.oscuro}`,
                  transform: `scale(${sMarca})`,
                }}
              >
                {marca.texto}
              </div>
            ) : null}
          </div>
          {hayDato ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 22 * u,
                maxWidth: (vertical ? 960 : 760) * u,
              }}
            >
              {m.titulo ? titulo({ fontSize: (vertical ? 62 : 64) * u }) : null}
              {m.valor !== undefined ? (
                <div
                  style={{
                    color: "#fff",
                    fontWeight: 900,
                    fontSize: 150 * u,
                    lineHeight: 1,
                    whiteSpace: "nowrap",
                  }}
                >
                  {m.prefijo ?? ""}
                  {cifraConPuntos(m.valor, m.decimales ?? 0)}
                  <span style={{ color: acento, fontSize: 90 * u }}>{m.sufijo ?? ""}</span>
                </div>
              ) : null}
              {m.etiqueta ? (
                <div
                  style={{
                    background: acento,
                    color: "#fff",
                    fontWeight: 900,
                    fontSize: 44 * u,
                    padding: `${12 * u}px ${32 * u}px`,
                    borderRadius: 20 * u,
                    textAlign: "center",
                  }}
                >
                  {m.etiqueta}
                </div>
              ) : null}
              {fuente}
            </div>
          ) : null}
        </div>
      </AbsoluteFill>
    );
  }

  if (m.tipo === "proporcion") {
    const total = m.total ?? 10;
    const motos = m.resaltados ?? 4;
    const lado = (vertical ? 150 : 140) * u;
    return (
      <AbsoluteFill>
        <Fondo acento={acento} oscuro={props.oscuro} />
        <div style={caja}>
          {titulo({ fontSize: (vertical ? 66 : 70) * u })}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${vertical ? 4 : 5}, ${lado}px)`,
              gap: 20 * u,
              justifyContent: "center",
            }}
          >
            {Array.from({ length: total }, (_, k) => {
              const esMoto = k < motos;
              const s = spring({ frame: f - 6 - k * 3, fps: FPS, config: { damping: 13 } });
              const enciende = interpolate(f, [40 + k * 4, 46 + k * 4], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const color = esMoto ? (enciende > 0.5 ? acento : "#6b6b70") : "#3a3a3f";
              return (
                <div
                  key={k}
                  style={{
                    width: lado,
                    height: lado,
                    borderRadius: 30 * u,
                    background: esMoto && enciende > 0.5 ? "#fff" : "rgba(255,255,255,.06)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: `scale(${s * (esMoto ? 1 + 0.06 * enciende : 1)})`,
                    border: `${3 * u}px solid ${esMoto && enciende > 0.5 ? acento : "rgba(255,255,255,.12)"}`,
                  }}
                >
                  <svg viewBox="0 0 64 40" style={{ width: lado * 0.72 }}>
                    {esMoto ? (
                      <g
                        fill="none"
                        stroke={color}
                        strokeWidth={4.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx={13} cy={28} r={9} />
                        <circle cx={51} cy={28} r={9} />
                        <path d="M13 28 L26 16 L40 16 L51 28 M26 16 L22 9 L30 9 M40 16 L44 8 L50 8" />
                      </g>
                    ) : (
                      <g fill={color}>
                        <path d="M6 24 L12 12 Q14 8 19 8 L45 8 Q50 8 52 12 L58 24 L58 31 L6 31 Z" />
                        <circle cx={17} cy={32} r={6} fill="#1a1a1d" stroke={color} strokeWidth={3} />
                        <circle cx={47} cy={32} r={6} fill="#1a1a1d" stroke={color} strokeWidth={3} />
                      </g>
                    )}
                  </svg>
                </div>
              );
            })}
          </div>
          {fuente}
        </div>
      </AbsoluteFill>
    );
  }

  if (m.tipo === "pasos") {
    const items = m.items ?? [];
    const R = Math.min((vertical ? 360 : 285) * u, (height - zona.top - zona.bottom - 240 * u) / 2);
    const vistos = items.filter((it, k) => visto(it, k)).length;
    const avance = interpolate(vistos, [0, items.length], [0, 1]);
    return (
      <AbsoluteFill>
        <Fondo acento={acento} oscuro={props.oscuro} />
        <div style={{ ...caja, gap: 10 * u }}>
          <div style={{ position: "relative", width: R * 2 + 360 * u, height: R * 2 + 230 * u }}>
            <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
              <circle
                cx="50%"
                cy="50%"
                r={R}
                fill="none"
                stroke="rgba(255,255,255,.12)"
                strokeWidth={10 * u}
              />
              <circle
                cx="50%"
                cy="50%"
                r={R}
                fill="none"
                stroke={acento}
                strokeWidth={10 * u}
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - avance}
                strokeLinecap="round"
                transform={`rotate(-90 ${R + 180 * u} ${R + 115 * u})`}
                style={{ transition: "none" }}
              />
            </svg>
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                transform: "translate(-50%,-50%)",
                width: R * 0.72,
                textAlign: "center",
              }}
            >
              {m.imagen ? (
                <Img
                  src={staticFile(m.imagen)}
                  style={{ width: R * 0.72, display: "block", margin: "0 auto" }}
                />
              ) : null}
              {titulo({ fontSize: 42 * u })}
            </div>
            {items.map((it, k) => {
              const ang = -Math.PI / 2 + (k / items.length) * Math.PI * 2;
              const x = R + 180 * u + Math.cos(ang) * R;
              const y = R + 115 * u + Math.sin(ang) * R;
              const s = aparecer(it, k);
              const activo = visto(it, k) && !items.slice(k + 1).some((o, j) => visto(o, k + 1 + j));
              return (
                <div
                  key={k}
                  style={{
                    position: "absolute",
                    left: x,
                    top: y,
                    transform: `translate(-50%,-50%) scale(${Math.max(0.0001, s) * (activo ? 1.12 : 1)})`,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 8 * u,
                    width: 300 * u,
                  }}
                >
                  <div
                    style={{
                      width: 96 * u,
                      height: 96 * u,
                      borderRadius: "50%",
                      background: activo ? acento : "#fff",
                      color: activo ? "#fff" : props.oscuro,
                      fontWeight: 900,
                      fontSize: 52 * u,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: `0 0 0 ${6 * u}px ${props.oscuro}`,
                    }}
                  >
                    {k + 1}
                  </div>
                  <div
                    style={{
                      background: "rgba(16,16,16,.88)",
                      color: "#fff",
                      fontWeight: 800,
                      fontSize: 40 * u,
                      padding: `${8 * u}px ${18 * u}px`,
                      borderRadius: 16 * u,
                      textAlign: "center",
                      lineHeight: 1.1,
                    }}
                  >
                    <ConResalte texto={it.texto} acento={acento} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  if (m.tipo === "linea") {
    const items = m.items ?? [];
    const vistos = items.filter((it, k) => visto(it, k)).length;
    return (
      <AbsoluteFill>
        <Fondo acento={acento} oscuro={props.oscuro} />
        <div style={caja}>
          {titulo({ fontSize: 64 * u })}
          <div
            style={{
              position: "relative",
              display: "flex",
              flexDirection: vertical || conGente ? "column" : "row",
              gap: (vertical ? 44 : 30) * u,
              alignItems: vertical ? "flex-start" : "flex-start",
            }}
          >
            {items.map((it, k) => {
              const on = visto(it, k);
              const s = aparecer(it, k);
              const actual = k === vistos - 1;
              return (
                <div
                  key={k}
                  style={{
                    display: "flex",
                    flexDirection: vertical || conGente ? "row" : "column",
                    alignItems: "center",
                    gap: 22 * u,
                    width: vertical || conGente ? 860 * u : 380 * u,
                    opacity: on ? 1 : 0.35,
                  }}
                >
                  <div
                    style={{
                      width: 110 * u,
                      height: 110 * u,
                      flexShrink: 0,
                      borderRadius: "50%",
                      background: on ? acento : "#2b2b2f",
                      border: `${6 * u}px solid ${on ? "#fff" : "#55565c"}`,
                      color: "#fff",
                      fontWeight: 900,
                      fontSize: 50 * u,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transform: `scale(${on ? 0.85 + 0.15 * s + (actual ? 0.1 : 0) : 0.85})`,
                      boxShadow: actual ? `0 0 ${36 * u}px ${acento}` : undefined,
                    }}
                  >
                    {k + 1}
                  </div>
                  <div
                    style={{
                      color: "#fff",
                      fontWeight: 900,
                      fontSize: (vertical ? 56 : 46) * u,
                      textAlign: vertical || conGente ? "left" : "center",
                      lineHeight: 1.1,
                    }}
                  >
                    <ConResalte texto={it.texto} acento={acento} />
                  </div>
                </div>
              );
            })}
          </div>
          {m.subtitulo ? (
            <div
              style={{
                color: "rgba(255,255,255,.85)",
                fontWeight: 700,
                fontSize: 40 * u,
                textAlign: "center",
                opacity: vistos === items.length ? 1 : 0,
              }}
            >
              <ConResalte texto={m.subtitulo} acento={acento} />
            </div>
          ) : null}
        </div>
      </AbsoluteFill>
    );
  }

  if (m.tipo === "barras") {
    const items = m.items ?? [];
    const max = Math.max(...items.map((it) => it.valor ?? 0), 1);
    const altoMax = (vertical ? (conGente ? 330 : 640) : 320) * u;
    return (
      <AbsoluteFill>
        <Fondo acento={acento} oscuro={props.oscuro} />
        <div style={caja}>
          {titulo({ fontSize: (vertical ? 60 : 60) * u })}
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: (vertical ? 40 : 70) * u,
              height: altoMax + 110 * u,
            }}
          >
            {items.map((it, k) => {
              const s = spring({
                frame: f - rel(it.inicioMs ?? m.inicioMs + 300 + k * 700),
                fps: FPS,
                config: { damping: 200 },
                durationInFrames: 30,
              });
              const v = (it.valor ?? 0) * s;
              return (
                <div
                  key={k}
                  style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 * u }}
                >
                  <div style={{ color: "#fff", fontWeight: 900, fontSize: 84 * u, lineHeight: 1 }}>
                    {/* La cifra final desde el principio (la barra crece): nunca se ve un número a medias. */}
                    {it.valor ?? 0}
                  </div>
                  <div
                    style={{
                      width: (vertical ? 230 : 220) * u,
                      height: Math.max(6 * u, (v / max) * altoMax),
                      background: k === items.length - 1 ? acento : k === 1 ? "#c9c9cf" : "#6b6b70",
                      borderRadius: `${18 * u}px ${18 * u}px 0 0`,
                    }}
                  />
                  <div style={{ color: "rgba(255,255,255,.9)", fontWeight: 800, fontSize: 38 * u }}>
                    {it.texto}
                  </div>
                </div>
              );
            })}
          </div>
          {m.etiqueta ? (
            <div
              style={{
                background: "#fff",
                color: props.oscuro,
                fontWeight: 900,
                fontSize: 44 * u,
                padding: `${12 * u}px ${32 * u}px`,
                borderRadius: 20 * u,
              }}
            >
              {m.etiqueta}
            </div>
          ) : null}
          {fuente}
        </div>
      </AbsoluteFill>
    );
  }

  if (m.tipo === "telefonos") {
    const items = m.items ?? [];
    const altoTel = (vertical ? 760 : 640) * u;
    const anchoTel = altoTel * 0.47;
    return (
      <AbsoluteFill>
        <Fondo acento={acento} oscuro={props.oscuro} />
        <div style={caja}>
          {titulo({ fontSize: (vertical ? 60 : 64) * u })}
          <div style={{ display: "flex", gap: (vertical ? 26 : 60) * u, alignItems: "flex-end" }}>
            {items.map((it, k) => {
              const s = aparecer(it, k);
              const w = vertical ? anchoTel * 0.62 : anchoTel;
              const h = vertical ? altoTel * 0.62 : altoTel;
              return (
                <div
                  key={k}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 18 * u,
                    transform: `translateY(${(1 - s) * 300 * u}px)`,
                    opacity: Math.min(1, s * 1.5),
                  }}
                >
                  <div
                    style={{
                      width: w,
                      height: h,
                      borderRadius: 40 * u,
                      background: "#0b0b0b",
                      padding: 10 * u,
                      boxShadow: `0 18px 50px rgba(0,0,0,.6), 0 0 0 ${3 * u}px #333`,
                    }}
                  >
                    {it.imagen ? (
                      <Img
                        src={staticFile(it.imagen)}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          objectPosition: "top",
                          borderRadius: 30 * u,
                        }}
                      />
                    ) : null}
                  </div>
                  <div
                    style={{
                      background: acento,
                      color: "#fff",
                      fontWeight: 900,
                      fontSize: (vertical ? 32 : 38) * u,
                      padding: `${8 * u}px ${22 * u}px`,
                      borderRadius: 14 * u,
                    }}
                  >
                    {it.texto}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // «titulo»: una idea en letras grandes sobre el fondo de la marca, con una imagen opcional.
  return (
    <AbsoluteFill>
      <Fondo acento={acento} oscuro={props.oscuro} />
      <div
        style={{
          position: "absolute",
          top: zona.top,
          bottom: zona.bottom,
          left: zona.lados,
          right: zona.lados,
          display: "flex",
          flexDirection: vertical || conGente ? "column" : "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 50 * u,
          ...entrada(indice, f, width, height),
        }}
      >
        {m.imagen ? (
          <div
            style={{
              width: (conGente ? 920 : vertical ? 860 : 820) * u,
              height: (conGente ? 470 : 620) * u,
              borderRadius: 34 * u,
              overflow: "hidden",
              position: "relative",
              border: `${5 * u}px solid ${acento}`,
              boxShadow: "0 16px 44px rgba(0,0,0,.5)",
              flexShrink: 0,
              background: "#fff",
            }}
          >
            <FotoViva src={m.imagen} f={f} total={total} indice={indice} />
            {m.rotulo ? (
              <Rotulo
                texto={m.rotulo}
                acento={acento}
                u={u * 0.85}
                estilo={{ left: 22 * u, bottom: 22 * u }}
              />
            ) : null}
            {m.credito ? <Credito texto={m.credito} u={u} /> : null}
          </div>
        ) : null}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 24 * u,
            alignItems: vertical || conGente || !m.imagen ? "center" : "flex-start",
          }}
        >
          {titulo({ textAlign: vertical || conGente || !m.imagen ? "center" : "left" })}
          {m.subtitulo ? (
            <div
              style={{
                color: "rgba(255,255,255,.88)",
                fontWeight: 700,
                fontSize: 42 * u,
                textAlign: vertical || conGente || !m.imagen ? "center" : "left",
              }}
            >
              <ConResalte texto={m.subtitulo} acento={acento} />
            </div>
          ) : null}
        </div>
      </div>
    </AbsoluteFill>
  );
}

function Subtitulos({
  palabras,
  desdeMs,
  conGente = false,
  abajo = false,
}: {
  palabras: PropsExplicador["palabras"];
  desdeMs: number;
  conGente?: boolean;
  abajo?: boolean;
}) {
  const f = useCurrentFrame();
  const { vertical, u, height } = useMedidas();
  const ms = (f / FPS) * 1000;
  if (ms >= desdeMs) return null;
  const grupo = gruposDeSubtitulos(palabras).find((g) => {
    const a = g[0];
    const b = g[g.length - 1];
    return a && b && ms >= a.ini - 60 && ms <= b.fin + 120;
  });
  if (!grupo) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: (conGente && !vertical ? 470 : 40) * u,
        right: (conGente && !vertical ? 470 : 40) * u,
        top: vertical ? (abajo ? height - 320 * u : (conGente ? 900 : 1440) * u) : height - 160 * u,
        display: "flex",
        justifyContent: "center",
        flexWrap: "wrap",
      }}
    >
      {grupo.map((p, i) => {
        const dicha = ms >= p.ini - 40 && ms <= p.fin + 40;
        return (
          <span
            key={i}
            style={{
              fontFamily,
              fontWeight: 900,
              fontSize: (abajo ? 62 : vertical ? 78 : 66) * u,
              textTransform: "uppercase",
              color: dicha ? AMARILLO : "#fff",
              WebkitTextStroke: `${(vertical ? 9 : 8) * u}px #000`,
              paintOrder: "stroke fill",
              transform: dicha ? "scale(1.08)" : undefined,
              display: "inline-block",
              margin: `0 ${22 * u}px`,
              textShadow: "0 6px 14px rgba(0,0,0,.6)",
            }}
          >
            {p.t.trim().replace(/[.,;:]$/, "")}
          </span>
        );
      })}
    </div>
  );
}

/**
 * Los presentadores (C-PRESENTADORA-1): de cuerpo completo y grandes, delante de lo presentado. La cámara cambia de
 * plano con cada línea («dos», «solo», «medio») y se mueve con un golpe corto; quien escucha se gira hacia quien
 * habla y asiente; quien habla mira a cámara y se mueve con su clip. Su nombre sale la primera vez que hablan.
 */
type Estado = { escala: number; x: number; y: number; giro: number; luz: number };

function estadoDe(
  i: number,
  lado: "izquierda" | "derecha",
  turno: NonNullable<PropsExplicador["turnos"]>[number] | undefined,
  vertical: boolean,
  width: number,
  height: number,
  alto: number,
  cabezaY: number,
  centrado = false,
): Estado {
  const signo = lado === "izquierda" ? -1 : 1;
  const haciaElOtro = lado === "izquierda" ? 14 : -14;
  if (!turno) return { escala: 1, x: 0, y: 0, giro: 0, luz: 1 };
  const habla = turno.quien === i;
  const plano = turno.plano ?? "dos";
  if (plano === "dos")
    return habla
      ? { escala: 1.03, x: 0, y: 0, giro: 0, luz: 1 }
      : { escala: 0.97, x: 0, y: 0, giro: haciaElOtro, luz: 0.85 };
  if (!habla && centrado) return { escala: 0, x: signo * width, y: 0, giro: 0, luz: 1 };
  if (!habla) return { escala: 1, x: signo * width * 0.75, y: 0, giro: haciaElOtro, luz: 0.85 };
  if (plano === "solo")
    return {
      escala: 1.12,
      x: centrado ? 0 : -signo * width * (vertical ? 0.18 : 0.06),
      y: 0,
      giro: 0,
      luz: 1,
    };
  // «medio»: de la cintura para arriba. Se agranda desde los pies y se baja hasta que la cabeza queda arriba,
  // sin correrlo hacia el borde (así quedaba cortado).
  const escala = vertical ? 1.5 : 1.32;
  const arriba = vertical ? cabezaY : 30; // dónde queda su cabeza: debajo de lo presentado, sin taparlo
  const y = arriba - (height - alto * escala);
  // Al agrandarse desde los pies crece hacia los dos lados: se mete hacia adentro lo que crece hacia su borde.
  // Al agrandarse desde los pies crece hacia los dos lados; se lleva al centro para que no quede cortado.
  return { escala, x: -signo * width * (vertical ? 0.3 : 0.22), y: Math.max(0, y), giro: 0, luz: 1 };
}

function Presentadores({
  lista,
  turnos,
  acento,
  hastaMs,
  altoPx,
  nombresArriba = false,
  centrado = false,
  oculto,
}: {
  lista: NonNullable<PropsExplicador["presentadores"]>;
  turnos: NonNullable<PropsExplicador["turnos"]>;
  acento: string;
  hastaMs: number;
  altoPx?: number;
  nombresArriba?: boolean;
  centrado?: boolean;
  /** Tramos en los que no sale nadie: las pantallas y las cifras se ven solas (C-UNO-A-LA-VEZ). */
  oculto?: [number, number][];
}) {
  const f = useCurrentFrame();
  const { u, vertical, width, height } = useMedidas();
  const ms = (f / FPS) * 1000;
  if (ms >= hastaMs) return null;
  if (oculto?.some(([a, b]) => ms >= a && ms < b)) return null;
  // El turno vigente: el que está sonando, o el último que sonó (en las pausas no se vuelve al plano general).
  let k = -1;
  for (let j = 0; j < turnos.length; j++) if ((turnos[j]?.inicioMs ?? 0) - 120 <= ms) k = j;
  const turno = k >= 0 ? turnos[k] : undefined;
  const previo = k > 0 ? turnos[k - 1] : undefined;
  const desde = turno ? fr(turno.inicioMs - 120) : 0;
  const t = spring({
    frame: f - desde,
    fps: FPS,
    config: { damping: 22, stiffness: 180 },
    durationInFrames: 10,
  });
  const alto = vertical ? (altoPx ?? 900) * u : 1010 * u;
  return (
    <AbsoluteFill style={{ perspective: 1800 * u }}>
      {lista.map((p, i) => {
        const cabezaY = height - alto - 30 * u;
        const a = estadoDe(i, p.lado, previo, vertical, width, height, alto, cabezaY, centrado);
        const b = estadoDe(i, p.lado, turno, vertical, width, height, alto, cabezaY, centrado);
        const e: Estado = {
          escala: a.escala + (b.escala - a.escala) * t,
          x: a.x + (b.x - a.x) * t,
          y: a.y + (b.y - a.y) * t,
          giro: a.giro + (b.giro - a.giro) * t,
          luz: a.luz + (b.luz - a.luz) * t,
        };
        const habla = turno?.quien === i && ms <= (turno?.finMs ?? 0) + 200;
        const izquierda = p.lado === "izquierda";
        const respira = Math.sin((f + i * 23) / 22) * 4 * u;
        // Quien escucha asiente de vez en cuando.
        const asiente = habla ? 0 : Math.max(0, Math.sin((f + i * 40) / 14)) ** 6 * 2.2;
        // Sin entrada deslizándose desde el borde: el primer cuadro del video ya los muestra en su sitio
        // (C-MINIA-1), y al cambiar de quien habla no se ve a nadie cruzando el cuadro.
        const primera = turnos.find((x) => x.quien === i);
        // Con un solo presentador en el centro el nombre no hace falta (y se montaba sobre los subtítulos).
        const nombreVisible =
          !centrado && primera ? ms >= primera.inicioMs && ms <= primera.inicioMs + 3500 : false;
        const clip = habla ? turno?.video : undefined;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              bottom: 0,
              height: alto,
              ...(centrado
                ? { left: 0, right: 0, justifyContent: "center" }
                : { [izquierda ? "left" : "right"]: (vertical ? 22 : 10) * u }),
              transform: `translateX(${e.x}px) translateY(${respira + e.y}px) scale(${e.escala}) rotateY(${e.giro}deg) rotate(${izquierda ? asiente : -asiente}deg)`,
              transformOrigin: "bottom center",
              filter: e.luz < 0.99 ? `brightness(${e.luz})` : "none",
              zIndex: habla ? 2 : 1,
              display: "flex",
              alignItems: "flex-end",
            }}
          >
            {/* Su foto quieta cuando escucha y en los dos primeros cuadros de su clip (que pueden venir vacíos);
                después, solo el clip. Nunca las dos a la vez: así no desaparece ni se ve doble al cambiar de línea. */}
            {!clip || !turno || f < fr(turno.inicioMs) + 2 ? (
              <Img src={staticFile(p.imagen)} style={{ height: alto, width: "auto", display: "block" }} />
            ) : null}
            {clip && turno ? (
              <Sequence from={fr(turno.inicioMs) + 2} layout="none">
                <OffthreadVideo
                  src={staticFile(clip)}
                  transparent
                  muted
                  startFrom={fr(turno.recorteMs ?? 0) + 2}
                  style={{ height: alto, width: "auto" }}
                />
              </Sequence>
            ) : null}
            {nombreVisible ? (
              <div
                style={{
                  position: "absolute",
                  bottom: (vertical ? (nombresArriba ? 400 : 80) : 140) * u,
                  [izquierda ? "left" : "right"]: (vertical ? 70 : 40) * u,
                  background: "rgba(16,16,16,.9)",
                  borderLeft: `${8 * u}px solid ${acento}`,
                  borderRadius: 12 * u,
                  padding: `${10 * u}px ${20 * u}px`,
                  color: "#fff",
                  transform: `scale(${1 / e.escala})`,
                  transformOrigin: izquierda ? "bottom left" : "bottom right",
                  // Con tope: sin «clamp» el valor se iba a negativo y el navegador lo tomaba por 1
                  // (el cartelito del nombre seguía encima de los presentadores en el cierre).
                  opacity: interpolate(ms - (primera?.inicioMs ?? 0), [0, 250, 3200, 3500], [0, 1, 1, 0], {
                    extrapolateRight: "clamp",
                  }),
                }}
              >
                <div style={{ fontWeight: 900, fontSize: 40 * u, lineHeight: 1 }}>{p.nombre}</div>
                <div style={{ fontWeight: 600, fontSize: 24 * u, opacity: 0.85 }}>{p.rol}</div>
              </div>
            ) : null}
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: 0,
          width,
          top: height - 60 * u,
          height: 60 * u,
          background: "linear-gradient(0deg, rgba(0,0,0,.55), rgba(0,0,0,0))",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
}

export function Explicador(props: PropsExplicador) {
  const { u, vertical } = useMedidas();
  const cierre = props.momentos.find((m) => m.tipo === "cierre");
  return (
    <AbsoluteFill style={{ fontFamily, background: props.oscuro }}>
      {props.momentos.map((m, i) => (
        <Sequence key={i} from={fr(m.inicioMs)} durationInFrames={Math.max(1, fr(m.finMs) - fr(m.inicioMs))}>
          <Momento m={m} indice={i} props={props} />
        </Sequence>
      ))}
      {/* El logo de la marca, siempre arriba a la izquierda (menos en el cierre, que ya lo trae grande). */}
      <Sequence durationInFrames={Math.max(1, fr(cierre?.inicioMs ?? props.duracionMs))}>
        <div
          style={{
            position: "absolute",
            left: (vertical ? 50 : 50) * u,
            top: (vertical ? 120 : 40) * u,
            background: "rgba(16,16,16,.82)",
            borderRadius: 20 * u,
            padding: `${12 * u}px ${22 * u}px`,
          }}
        >
          <Img src={staticFile(props.logo)} style={{ height: 52 * u, display: "block" }} />
        </div>
      </Sequence>
      {props.presentadores?.length ? (
        <Presentadores
          altoPx={props.presentadores_alto}
          nombresArriba={Boolean(props.subtitulos_abajo)}
          centrado={Boolean(props.presentadores_centrados)}
          oculto={props.momentos
            .filter((m) => m.tipo !== "foto")
            .map((m) => [m.inicioMs, m.finMs] as [number, number])}
          lista={props.presentadores}
          turnos={props.turnos ?? []}
          acento={props.acento}
          hastaMs={props.duracionMs}
        />
      ) : null}
      <Subtitulos
        palabras={props.palabras}
        desdeMs={cierre?.inicioMs ?? props.duracionMs}
        conGente={Boolean(props.presentadores?.length)}
        abajo={Boolean(props.subtitulos_abajo)}
      />
      <Audio src={staticFile(props.audio)} />
      {props.musica ? (
        <Audio
          src={staticFile(props.musica)}
          volume={(f) =>
            interpolate(
              f,
              [
                0,
                fr(props.musicaSubeMs),
                fr(props.musicaSubeMs) + 20,
                fr(props.duracionMs) - 30,
                fr(props.duracionMs),
              ],
              [
                props.musicaVolumen,
                props.musicaVolumen,
                props.musicaVolumen * 3.2,
                props.musicaVolumen * 3.2,
                0,
              ],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            )
          }
        />
      ) : null}
      {props.efectos.map((e, i) => (
        <Sequence key={i} from={fr(e.ms)}>
          <Audio src={staticFile(e.archivo)} volume={e.volumen} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}
