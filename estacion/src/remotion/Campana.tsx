// Versión de CAMPAÑA de un anuncio (Meta: Reels/Stories 9:16 y feed 4:5), encargo del especialista de
// campañas de Divoox (30 nov 2026): una cara humana que dé confianza, como comercial de marca.
//   1. Presentador a pantalla completa diciendo el gancho; el gancho escrito arriba, sin tocarle la cara.
//   2. Las pantallas de la app (el b-roll del anuncio original) a pantalla completa, con el presentador
//      hablando en un círculo abajo a la izquierda; cada imagen se acerca despacio (3–5 %).
//   3. Presentador a pantalla completa con el llamado («Descárgala hoy en Google Play»).
//   4. El cierre quieto: logo, los tres pasos y la fecha, Google Play y el QR (dentro de la zona segura).
// Los subtítulos van en el tercio medio-bajo, nunca encima de la cara; con el presentador a pantalla
// completa el texto de arriba ES el subtítulo (se enciende palabra por palabra). Ver docs/CAMPANA.md.
import { loadFont } from "@remotion/google-fonts/Anton";
import type React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const { fontFamily } = loadFont("normal", { weights: ["400"], subsets: ["latin", "latin-ext"] });

export type BloqueSubtitulo = { inicioMs: number; finMs: number; palabras: string[]; resaltada: number };

export type PropsCampana = {
  ancho: number;
  alto: number;
  acento: string;
  fondo: [string, string];
  logo: string;
  audio: string;
  musica: string | null;
  /** Volumen de la música con voz, sin voz y en el cierre (la música baja unos 18 dB bajo la voz). */
  musicaVolumen: { conVoz: number; sinVoz: number; cierre: number };
  /** Tramos de voz (para bajar la música mientras se habla). */
  vozTramos: { desdeMs: number; hastaMs: number }[];
  whoosh: string | null;
  presentador: {
    video: string;
    ancho: number;
    alto: number;
    /** Centro de la cara y lado del cuadrado que se ve en el círculo, en puntos del video. */
    cara: { x: number; y: number; lado: number };
    /**
     * La persona de cuerpo entero SIN fondo (WebM con alfa, Camila 2 dic 2026): en vez de pantalla completa y
     * círculo, sale de pie y grande en el gancho y el llamado, y a un lado del teléfono en las pantallas.
     */
    figura?: boolean;
  };
  /** Tramos a pantalla completa con su texto arriba (gancho y llamado). */
  completos: {
    desdeMs: number;
    hastaMs: number;
    lineas: { texto: string; estilo: "oscuro" | "acento" | "blanco" }[];
    /** Momento en que se enciende cada línea (con la voz). */
    encender: number[];
    insignia?: { imagen: string; ancho: number; alto: number } | null;
  }[];
  escenas: {
    desdeMs: number;
    hastaMs: number;
    imagen: string;
    titulo: string;
    senales: { x: number; y: number; ancho: number; alto: number; texto?: string }[];
  }[];
  subtitulos: BloqueSubtitulo[];
  /**
   * Un lugar REAL detrás de la presentadora (foto con licencia, con un vehículo genérico al lado), con movimiento
   * de cámara lento todo el video: acercamiento y paneo. Ella va delante, en `cx` (El Vigía, 2 dic 2026).
   */
  escenario?: {
    imagen: string;
    cx: number;
    /** Otros lugares reales que entran a lo largo del video (en `desdeMs`, con un fundido corto). */
    cambios?: { desdeMs: number; imagen: string }[];
    /**
     * «caminar» (Camila, 6 dic 2026: «que se vea que ella camina y avanza»): la calle se aleja despacio (como si ella
     * viniera hacia la cámara), se desliza de lado y se mece un poco al ritmo del paso. «suave» es el de siempre.
     */
    movimiento?: "suave" | "caminar";
    /** Crédito de la foto, chico abajo (CC BY-SA lo pide). */
    credito?: string;
  };
  cierre: {
    desdeMs: number;
    pasos: string;
    pasosAncho: number;
    pasosAlto: number;
    insignia: { imagen: string; ancho: number; alto: number; legal: string };
    qr: string;
    qrTexto: string[];
    /** Con presentadora en el cierre (vertical): los tres pasos en píldoras y la fecha arriba. */
    pasosTexto?: string[];
    cabecera?: string;
    /** Sin la insignia de la tienda (la app de conductores no está en Google Play; El Vigía, 2 dic 2026). */
    sinInsignia?: boolean;
  };
  duracionMs: number;
};

/** Dónde va cada cosa según el formato (9:16 deja libres ~250 px arriba y ~400 abajo). */
function zonasBase(ancho: number, alto: number) {
  const vertical = alto / ancho > 1.5;
  const horizontal = ancho > alto;
  if (horizontal)
    // 16:9 (YouTube, Facebook): la persona a la izquierda y el teléfono con sus textos a la derecha.
    return {
      vertical,
      horizontal,
      logo: { y: 40, alto: 54, cx: 1730 },
      titulo: { y: 40, letra: 80, cx: 1060 },
      telefono: { y: 160, alto: 880, centroX: 1060 },
      circulo: { x: 40, y: 700, d: 320 },
      subtitulos: { y: 470, letra: 84, izquierda: 1330, derecha: 40 },
      completo: { logoY: 40, logoAlto: 60, lineasY: 330, letra: 118, desplazarY: 0, cx: 1390 },
      // Regla de Richard (2 dic 2026): la presentadora SIEMPRE grande y de cuerpo completo; lo que presenta,
      // detrás de ella.
      figura: { completa: { alto: 1040, cx: 600 }, lado: { alto: 1040, cx: 560 } },
      telefonoFigura: { y: 150, alto: 880, centroX: 1060 },
      cierre: {
        logoY: 170,
        logoAncho: 620,
        pasosY: 360,
        pasosAncho: 780,
        filaY: 150,
        qr: 340,
        legalY: 1030,
        columnas: { izquierda: 600, derecha: 1400 },
      },
    };
  if (vertical)
    return {
      vertical,
      horizontal,
      logo: { y: 262, alto: 58, cx: ancho / 2 },
      titulo: { y: 346, letra: 88, cx: ancho / 2 },
      telefono: { y: 468, alto: 880, centroX: 640 },
      circulo: { x: 40, y: 1032, d: 300 },
      subtitulos: { y: 1384, letra: 76, izquierda: 360, derecha: 30 },
      completo: { logoY: 262, logoAlto: 56, lineasY: 338, letra: 104, desplazarY: 0, cx: ancho / 2 },
      // La figura de pie: su cabeza siempre debajo del gancho (y > 560) y del título (y > 450).
      // Entera de mano a mano (sus brazos abiertos miden 2/3 de su alto): nada se sale del cuadro.
      figura: { completa: { alto: 1330, cx: 540 }, lado: { alto: 1280, cx: 452 } },
      telefonoFigura: { y: 430, alto: 880, centroX: 822 },
      cierre: {
        logoY: 268,
        logoAncho: 640,
        pasosY: 452,
        pasosAncho: 900,
        filaY: 1080,
        qr: 330,
        legalY: 1478,
        columnas: null,
      },
    };
  return {
    vertical,
    horizontal,
    logo: { y: 34, alto: 50, cx: ancho / 2 },
    titulo: { y: 104, letra: 76, cx: ancho / 2 },
    telefono: { y: 214, alto: 830, centroX: 646 },
    circulo: { x: 46, y: 744, d: 300 },
    subtitulos: { y: 1084, letra: 72, izquierda: 360, derecha: 30 },
    // El cuadro del presentador (pensado a 1920 de alto) se sube 235 puntos: su cabeza queda debajo del texto.
    completo: { logoY: 30, logoAlto: 50, lineasY: 96, letra: 80, desplazarY: -235, cx: ancho / 2 },
    figura: { completa: { alto: 1030, cx: 540 }, lado: { alto: 1030, cx: 330 } },
    telefonoFigura: { y: 214, alto: 830, centroX: 770 },
    cierre: {
      logoY: 40,
      logoAncho: 560,
      pasosY: 180,
      pasosAncho: 810,
      filaY: 752,
      qr: 300,
      legalY: 1300,
      columnas: null,
    },
  };
}

/**
 * Con presentadora de cuerpo entero (C-PRESENTADORA-1, regla de Richard del 2 dic 2026): ella va EN GRANDE, casi
 * toda la altura, en primer plano y en TODAS las escenas (también el cierre); lo que presenta va detrás o a sus
 * lados, nunca encima de ella. Sus brazos abiertos miden 2/3 de su alto: con 1540 de alto entra de mano a mano.
 */
function zonas(ancho: number, alto: number, figura?: boolean) {
  const base = zonasBase(ancho, alto);
  if (!figura) return { ...base, cierreFigura: null };
  if (base.horizontal)
    return {
      ...base,
      // El título va en la columna derecha, encima de los subtítulos: arriba tocaba su cabeza.
      titulo: { y: 340, letra: 62, cx: 1600 },
      subtitulos: { y: 480, letra: 84, izquierda: 1330, derecha: 40 },
      // 16:9: ella a toda la altura y el teléfono DETRÁS de ella (su cuerpo y su brazo por delante), no al lado.
      figura: { completa: { alto: 1040, cx: 600 }, lado: { alto: 1040, cx: 760 } },
      telefonoFigura: { y: 140, alto: 900, centroX: 1010 },
      cierreFigura: {
        cx: 960,
        alto: 1040,
        logo: { y: 150, ancho: 500, cx: 330 },
        pasos: { y: 300, ancho: 520, cx: 330 },
        qr: { y: 190, lado: 300, cx: 1600 },
        insignia: { ancho: 340 },
        pildoras: null,
      },
    };
  if (base.vertical)
    return {
      ...base,
      logo: { y: 140, alto: 58, cx: ancho / 2 },
      titulo: { y: 236, letra: 78, cx: ancho / 2 },
      subtitulos: { y: 1470, letra: 70, izquierda: 60, derecha: 60 },
      completo: { logoY: 120, logoAlto: 56, lineasY: 192, letra: 80, desplazarY: 0, cx: ancho / 2 },
      figura: { completa: { alto: 1540, cx: 540 }, lado: { alto: 1540, cx: 540 } },
      telefonoFigura: { y: 380, alto: 960, centroX: 836 },
      cierreFigura: {
        cx: 540,
        alto: 1540,
        logo: { y: 120, ancho: 420, cx: ancho / 2 },
        pasos: null,
        qr: { y: 1060, lado: 270, cx: 900 },
        insignia: { ancho: 280 },
        // Los tres pasos van a la izquierda, debajo de su brazo; la fecha arriba, sobre su cabeza.
        pildoras: { x: 16, y: 1040, ancho: 292, cabeceraY: 232 },
      },
    };
  return {
    ...base,
    figura: { completa: { alto: 1030, cx: 540 }, lado: { alto: 1030, cx: 540 } },
    telefonoFigura: { y: 214, alto: 830, centroX: 800 },
    cierreFigura: null,
  };
}

const ms = (frame: number, fps: number) => (frame / fps) * 1000;

function Fondo({ p, desdeMs = 0 }: { p: PropsCampana; desdeMs?: number }) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  if (p.escenario) {
    // La cámara se acerca despacio y se corre un poco a la izquierda en todo el video (el tiempo es el del video,
    // no el del tramo: no salta entre escenas). La presentadora no se mueve con el fondo: da profundidad.
    const ahora = desdeMs + ms(frame, fps);
    // Cada lugar tiene su propio movimiento (acercamiento y paneo desde que entra), así cada cambio se siente vivo.
    const lugares = [{ desdeMs: 0, imagen: p.escenario.imagen }, ...(p.escenario.cambios ?? [])].sort(
      (a, b) => a.desdeMs - b.desdeMs,
    );
    const visibles = lugares.filter((l, i) => {
      const siguiente = lugares[i + 1];
      return l.desdeMs <= ahora && (!siguiente || ahora < siguiente.desdeMs + 350);
    });
    return (
      <AbsoluteFill style={{ backgroundColor: p.fondo[0], overflow: "hidden" }}>
        {visibles.map((l, i) => {
          const hasta = lugares[lugares.indexOf(l) + 1]?.desdeMs ?? p.duracionMs;
          const t = Math.min(1, Math.max(0, (ahora - l.desdeMs) / Math.max(1, hasta - l.desdeMs)));
          const caminar = p.escenario?.movimiento === "caminar";
          // Al caminar, el avance es el de TODO el video (no salta entre escenas): la calle pasa de cerca a lejos.
          const tg = Math.min(1, Math.max(0, ahora / Math.max(1, p.duracionMs)));
          const paso = Math.sin((ahora / 1000) * Math.PI * 2 * 0.9);
          const escala = caminar ? 1.34 - 0.2 * tg : 1.04 + 0.1 * t;
          const x = caminar
            ? 70 - 140 * tg + 3 * paso
            : (lugares.indexOf(l) % 2 === 0 ? 1 : -1) * (18 - 40 * t);
          const y = caminar ? 5 * Math.abs(paso) : 0;
          const entra =
            l.desdeMs === 0
              ? 1
              : interpolate(ahora - l.desdeMs, [0, 350], [0, 1], { extrapolateRight: "clamp" });
          return (
            <Img
              key={`${l.imagen}-${i}`}
              src={staticFile(l.imagen)}
              style={{
                position: "absolute",
                width,
                height,
                objectFit: "cover",
                opacity: entra,
                transform: `translate(${x}px, ${y}px) scale(${escala})`,
                transformOrigin: "50% 62%",
              }}
            />
          );
        })}
        {p.escenario.credito ? (
          <div
            style={{
              position: "absolute",
              right: 18,
              bottom: 14,
              zIndex: 2,
              color: "rgba(255,255,255,0.75)",
              fontFamily: "Helvetica, Arial, sans-serif",
              fontSize: 15,
              textShadow: "0 1px 3px rgba(0,0,0,0.9)",
            }}
          >
            {p.escenario.credito}
          </div>
        ) : null}
        {/* Sombra arriba (logo y títulos) y abajo (subtítulos), para leer sobre la foto. */}
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 24%, rgba(0,0,0,0) 68%, rgba(0,0,0,0.45) 100%)",
          }}
        />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 35%, ${p.fondo[1]} 0%, ${p.fondo[0]} 70%)`,
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2.5px)",
          backgroundSize: "34px 34px",
        }}
      />
    </AbsoluteFill>
  );
}

function Logo({
  p,
  y,
  alto,
  ancho,
  pastilla = false,
  cx,
}: {
  p: PropsCampana;
  y: number;
  alto?: number;
  ancho?: number;
  pastilla?: boolean;
  /** Centro del logo en x (por defecto, el centro del video). */
  cx?: number;
}) {
  const left = cx === undefined ? "50%" : cx;
  // Sobre la pared clara del presentador, las letras blancas del logo van en una pastilla oscura.
  if (pastilla && alto)
    return (
      <div
        style={{
          position: "absolute",
          top: y - alto * 0.22,
          left,
          transform: "translateX(-50%)",
          background: "rgba(20,6,8,0.9)",
          borderRadius: alto,
          padding: `${alto * 0.22}px ${alto * 0.5}px`,
          lineHeight: 0,
          boxShadow: "0 6px 18px rgba(0,0,0,0.3)",
        }}
      >
        <Img src={staticFile(p.logo)} style={{ height: alto }} />
      </div>
    );
  return (
    <Img
      src={staticFile(p.logo)}
      style={{
        position: "absolute",
        top: y,
        left,
        transform: "translateX(-50%)",
        height: alto,
        width: ancho,
        filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.45))",
      }}
    />
  );
}

/** Un texto en bloque (blanco sobre el acento, o blanco sobre casi negro), estilo de los originales. */
function Bloque({
  texto,
  estilo,
  letra,
  acento,
  visible = 1,
}: {
  texto: string;
  estilo: "oscuro" | "acento" | "blanco";
  letra: number;
  acento: string;
  visible?: number;
}) {
  const fondo = estilo === "acento" ? acento : estilo === "oscuro" ? "#140608" : "#ffffff";
  const color = estilo === "blanco" ? "#140608" : "#ffffff";
  return (
    <div
      style={{
        display: "inline-block",
        background: fondo,
        color,
        fontFamily,
        fontSize: letra,
        lineHeight: 1.08,
        padding: `${letra * 0.06}px ${letra * 0.22}px ${letra * 0.02}px`,
        borderRadius: letra * 0.14,
        letterSpacing: 0.5,
        boxShadow: "0 8px 22px rgba(0,0,0,0.35)",
        opacity: visible,
        transform: `scale(${0.92 + 0.08 * visible})`,
        whiteSpace: "nowrap",
      }}
    >
      {texto}
    </div>
  );
}

function Presentador({
  p,
  dentroMs,
  estilo,
}: {
  p: PropsCampana;
  dentroMs: number;
  estilo: React.CSSProperties;
}) {
  // El clip del presentador dura lo que la voz y empieza en 0: siempre se pide el mismo momento.
  return (
    <OffthreadVideo
      src={staticFile(p.presentador.video)}
      muted
      transparent={Boolean(p.presentador.figura)}
      style={estilo}
      // Un solo clip para todos los tramos: se corta por tiempo con `startFrom` en cada Sequence.
      startFrom={Math.round((dentroMs / 1000) * 30)}
    />
  );
}

/** La persona de pie, sin fondo, con la base en el borde de abajo (`alto` y centro `cx` en puntos). */
function Figura({ p, dentroMs, alto, cx }: { p: PropsCampana; dentroMs: number; alto: number; cx: number }) {
  const { height } = useVideoConfig();
  const ancho = (p.presentador.ancho * alto) / p.presentador.alto;
  return (
    <Presentador
      p={p}
      dentroMs={dentroMs}
      estilo={{
        position: "absolute",
        width: ancho,
        height: alto,
        left: cx - ancho / 2,
        top: height - alto,
        filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.45))",
      }}
    />
  );
}

function PantallaCompleta({ p, tramo }: { p: PropsCampana; tramo: PropsCampana["completos"][number] }) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const Z = zonas(width, height, p.presentador.figura);
  const ahora = tramo.desdeMs + ms(frame, fps);
  // El clip (pensado a 1080×1920) cubre el ancho; en 4:5 sube para que la cabeza quede debajo del texto.
  const escala = Math.max(1080 / p.presentador.ancho, 1920 / p.presentador.alto);
  const w = p.presentador.ancho * escala;
  const h = p.presentador.alto * escala;
  const figura = Boolean(p.presentador.figura);
  // Con la figura, el texto va a la derecha en 16:9 (ella a la izquierda) y arriba en vertical.
  const textoAncho = Z.horizontal ? 1000 : width;
  return (
    <AbsoluteFill style={{ backgroundColor: figura ? "transparent" : "#e9dcc6", overflow: "hidden" }}>
      {figura ? (
        <>
          <Fondo p={p} desdeMs={tramo.desdeMs} />
          <Figura
            p={p}
            dentroMs={tramo.desdeMs}
            alto={Z.figura.completa.alto}
            cx={p.escenario?.cx ?? Z.figura.completa.cx}
          />
        </>
      ) : (
        <Presentador
          p={p}
          dentroMs={tramo.desdeMs}
          estilo={{
            position: "absolute",
            width: w,
            height: h,
            left: (width - w) / 2,
            top: (1920 - h) / 2 + Z.completo.desplazarY,
          }}
        />
      )}
      <Logo p={p} y={Z.completo.logoY} alto={Z.completo.logoAlto} pastilla={!figura} cx={Z.completo.cx} />
      <div
        style={{
          position: "absolute",
          top: Z.completo.lineasY,
          left: Z.completo.cx - textoAncho / 2,
          width: textoAncho,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: Z.completo.letra * 0.12,
        }}
      >
        {tramo.lineas.map((l, i) => {
          const desde = tramo.encender[i] ?? tramo.desdeMs;
          // El primer cuadro ya trae el gancho completo (es la miniatura): la primera línea no se anima.
          const v =
            tramo.desdeMs === 0
              ? 1
              : interpolate(ahora, [desde - 60, desde + 140], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
          return (
            <Bloque
              key={i}
              texto={l.texto}
              estilo={l.estilo}
              // Una línea larga se achica sola para no salirse (16:9, «PUERTO ORDAZ Y SAN FÉLIX»): Anton mide
              // unos 0,47 de su tamaño por letra, más el relleno del bloque.
              letra={Math.min(
                Z.completo.letra,
                Math.floor((textoAncho * 0.9) / (l.texto.length * 0.47 + 0.44)),
              )}
              acento={p.acento}
              visible={v}
            />
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

/** El teléfono dibujado con la captura entera dentro, que se acerca despacio. */
function Telefono({
  p,
  escena,
  entrada,
}: {
  p: PropsCampana;
  escena: PropsCampana["escenas"][number];
  entrada: boolean;
}) {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const Z = zonas(width, height, p.presentador.figura);
  const T = p.presentador.figura ? Z.telefonoFigura : Z.telefono;
  const alto = T.alto;
  const bisel = 14;
  const pantallaAlto = alto - bisel * 2;
  const pantallaAncho = Math.round(pantallaAlto * 0.46);
  const ancho = pantallaAncho + bisel * 2;
  const acercar = interpolate(frame, [0, durationInFrames], [1, 1.045]);
  // Corte con «zoom» rápido (5 cuadros) al entrar desde el presentador.
  const golpe = entrada ? interpolate(frame, [0, 5], [1.1, 1], { extrapolateRight: "clamp" }) : 1;
  const dentroMs = ms(frame, fps);
  return (
    <div
      style={{
        position: "absolute",
        top: T.y,
        left: T.centroX - ancho / 2,
        width: ancho,
        height: alto,
        borderRadius: 64,
        background: "#0b0b0d",
        boxShadow: `0 0 0 3px rgba(255,255,255,0.12), 0 30px 60px rgba(0,0,0,0.55), 0 0 90px ${p.acento}33`,
        transform: `scale(${golpe})`,
        // Con presentadora, el teléfono va de fondo: un poco más atrás (apenas desenfocado y más oscuro).
        filter: p.presentador.figura ? "blur(1.2px) brightness(0.9)" : undefined,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: bisel,
          left: bisel,
          width: pantallaAncho,
          height: pantallaAlto,
          borderRadius: 50,
          overflow: "hidden",
          background: "#f4f4f4",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `scale(${acercar})`,
            transformOrigin: "50% 40%",
          }}
        >
          <Img
            src={staticFile(escena.imagen)}
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0%" }}
          />
          {escena.senales.map((s, i) => {
            const v = interpolate(dentroMs, [250, 450], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const latido = 1 + 0.025 * Math.sin((frame / fps) * Math.PI * 2.2);
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: `${s.x * 100}%`,
                  top: `${s.y * 100}%`,
                  width: `${s.ancho * 100}%`,
                  height: `${s.alto * 100}%`,
                  border: `5px solid ${p.acento}`,
                  borderRadius: 16,
                  boxShadow: `0 0 18px ${p.acento}aa`,
                  opacity: v,
                  transform: `scale(${latido})`,
                }}
              >
                {s.texto ? (
                  <div
                    style={{
                      position: "absolute",
                      top: -40,
                      right: 10,
                      background: p.acento,
                      color: "#fff",
                      fontFamily: "Helvetica, Arial, sans-serif",
                      fontWeight: 800,
                      fontSize: 24,
                      padding: "4px 12px",
                      borderRadius: 10,
                    }}
                  >
                    {s.texto}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Escena({
  p,
  escena,
  primera,
}: {
  p: PropsCampana;
  escena: PropsCampana["escenas"][number];
  primera: boolean;
}) {
  const { width, height } = useVideoConfig();
  const Z = zonas(width, height, p.presentador.figura);
  return (
    <AbsoluteFill>
      <Telefono p={p} escena={escena} entrada={primera} />
      <div
        style={{
          position: "absolute",
          top: Z.titulo.y,
          left: Z.titulo.cx - 600,
          width: 1200,
          textAlign: "center",
        }}
      >
        <Bloque texto={escena.titulo} estilo="acento" letra={Z.titulo.letra} acento={p.acento} />
      </div>
    </AbsoluteFill>
  );
}

/** El presentador en el círculo de abajo a la izquierda, con el borde del color de la marca. */
function Circulo({ p, desdeMs }: { p: PropsCampana; desdeMs: number }) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const Z = zonas(width, height, p.presentador.figura);
  const d = Z.circulo.d;
  const s = d / p.presentador.cara.lado;
  const entrar = interpolate(frame, [0, 6], [0.6, 1], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: Z.circulo.x,
        top: Z.circulo.y,
        width: d,
        height: d,
        borderRadius: "50%",
        overflow: "hidden",
        border: `8px solid ${p.acento}`,
        boxShadow: "0 14px 34px rgba(0,0,0,0.5)",
        background: "#e9dcc6",
        transform: `scale(${entrar})`,
      }}
    >
      <Presentador
        p={p}
        dentroMs={desdeMs}
        estilo={{
          position: "absolute",
          width: p.presentador.ancho * s,
          height: p.presentador.alto * s,
          left: d / 2 - 8 - p.presentador.cara.x * s,
          top: d / 2 - 8 - p.presentador.cara.y * s,
        }}
      />
    </div>
  );
}

function Subtitulos({ p }: { p: PropsCampana }) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const Z = zonas(width, height, p.presentador.figura);
  const ahora = ms(frame, fps);
  const b = p.subtitulos.find((s) => ahora >= s.inicioMs && ahora < s.finMs + 120);
  if (!b) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: Z.subtitulos.y,
        left: p.presentador.figura && !Z.horizontal ? Z.subtitulos.izquierda + 180 : Z.subtitulos.izquierda,
        right: Z.subtitulos.derecha,
        display: "flex",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: 14,
        fontFamily,
        fontSize: Z.subtitulos.letra,
        lineHeight: 1.05,
        color: "#fff",
        textShadow: "0 0 3px #000, 0 4px 14px rgba(0,0,0,0.85)",
        WebkitTextStroke: "2px #140608",
      }}
    >
      {b.palabras.map((w, i) => (
        <span
          key={i}
          style={
            i === b.resaltada
              ? { background: p.acento, padding: "0 10px", borderRadius: 10, WebkitTextStroke: "0px" }
              : undefined
          }
        >
          {w}
        </span>
      ))}
    </div>
  );
}

function Cierre({ p }: { p: PropsCampana }) {
  const { width, height } = useVideoConfig();
  const Z = zonas(width, height, p.presentador.figura).cierre;
  const pasosAlto = (Z.pasosAncho * p.cierre.pasosAlto) / p.cierre.pasosAncho;
  const insigniaAncho = Z.qr * 1.25;
  // En 16:9 el logo y los pasos van a la izquierda y el QR con Google Play a la derecha, en columna.
  const izq = Z.columnas?.izquierda ?? width / 2;
  return (
    <AbsoluteFill>
      <Fondo p={p} desdeMs={p.cierre.desdeMs} />
      <Logo p={p} y={Z.logoY} ancho={Z.logoAncho} cx={izq} />
      <Img
        src={staticFile(p.cierre.pasos)}
        style={{
          position: "absolute",
          top: Z.pasosY,
          left: izq - Z.pasosAncho / 2,
          width: Z.pasosAncho,
          height: pasosAlto,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: Z.filaY,
          left: Z.columnas ? Z.columnas.derecha - 400 : 0,
          width: Z.columnas ? 800 : width,
          display: "flex",
          flexDirection: Z.columnas ? "column" : "row",
          justifyContent: "center",
          alignItems: "center",
          gap: Z.columnas ? 30 : 44,
        }}
      >
        <div
          style={{
            background: "#fff",
            padding: 14,
            borderRadius: 22,
            boxShadow: `0 0 0 5px ${p.acento}, 0 18px 40px rgba(0,0,0,0.5)`,
          }}
        >
          <Img src={staticFile(p.cierre.qr)} style={{ width: Z.qr, height: Z.qr, display: "block" }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          {p.cierre.qrTexto.map((t, i) => (
            <div
              key={i}
              style={{
                fontFamily,
                color: i === 0 ? "#fff" : p.acento,
                fontSize: i === 0 ? 58 : 50,
                lineHeight: 1,
                textAlign: "center",
              }}
            >
              {t}
            </div>
          ))}
          <Img
            src={staticFile(p.cierre.insignia.imagen)}
            style={{
              width: insigniaAncho,
              height: (insigniaAncho * p.cierre.insignia.alto) / p.cierre.insignia.ancho,
              marginTop: 10,
            }}
          />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: Z.legalY,
          left: 0,
          right: 0,
          textAlign: "center",
          color: "rgba(255,255,255,0.6)",
          fontFamily: "Helvetica, Arial, sans-serif",
          fontSize: 18,
        }}
      >
        {p.cierre.insignia.legal}
      </div>
    </AbsoluteFill>
  );
}

/** El cierre con la presentadora en grande al centro, y la fecha, los pasos, el QR y Google Play a sus lados. */
function CierreFigura({ p }: { p: PropsCampana }) {
  const { width, height } = useVideoConfig();
  const Z = zonas(width, height, p.presentador.figura).cierreFigura;
  if (!Z) return null;
  const pasosAlto = Z.pasos ? (Z.pasos.ancho * p.cierre.pasosAlto) / p.cierre.pasosAncho : 0;
  // Sin pasos ni cabecera en el plan, unos que no vencen (nada de fechas ni regalos por defecto).
  const pasos = p.cierre.pasosTexto ?? ["Descárgala hoy", "Crea tu cuenta", "Pide tu carrera"];
  return (
    <AbsoluteFill>
      <Fondo p={p} desdeMs={p.cierre.desdeMs} />
      <Logo p={p} y={Z.logo.y} ancho={Z.logo.ancho} cx={Z.logo.cx} />
      {Z.pasos ? (
        <Img
          src={staticFile(p.cierre.pasos)}
          style={{
            position: "absolute",
            top: Z.pasos.y,
            left: Z.pasos.cx - Z.pasos.ancho / 2,
            width: Z.pasos.ancho,
            height: pasosAlto,
          }}
        />
      ) : null}
      {Z.pildoras ? (
        <>
          <div
            style={{
              position: "absolute",
              top: Z.pildoras.cabeceraY,
              left: 0,
              right: 0,
              textAlign: "center",
            }}
          >
            <Bloque
              texto={p.cierre.cabecera ?? "DESCARGA DIVOOX"}
              estilo="acento"
              letra={62}
              acento={p.acento}
            />
          </div>
          <div
            style={{
              position: "absolute",
              top: Z.pildoras.y,
              left: Z.pildoras.x,
              width: Z.pildoras.ancho,
              display: "flex",
              flexDirection: "column",
              gap: 18,
            }}
          >
            {pasos.map((t, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  background: "#fff",
                  borderRadius: 18,
                  padding: "14px 16px",
                  boxShadow: "0 10px 24px rgba(0,0,0,0.45)",
                  fontFamily: "Helvetica, Arial, sans-serif",
                  fontWeight: 800,
                  fontSize: 25,
                  color: "#140608",
                  whiteSpace: "nowrap",
                }}
              >
                <span
                  style={{
                    background: p.acento,
                    color: "#fff",
                    borderRadius: "50%",
                    width: 44,
                    height: 44,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flex: "0 0 44px",
                  }}
                >
                  {i + 1}
                </span>
                {t}
              </div>
            ))}
          </div>
        </>
      ) : null}
      <div
        style={{
          position: "absolute",
          top: Z.qr.y,
          left: Z.qr.cx - 200,
          width: 400,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div
          style={{
            background: "#fff",
            padding: 12,
            borderRadius: 20,
            boxShadow: `0 0 0 5px ${p.acento}, 0 18px 40px rgba(0,0,0,0.5)`,
          }}
        >
          <Img
            src={staticFile(p.cierre.qr)}
            style={{ width: Z.qr.lado, height: Z.qr.lado, display: "block" }}
          />
        </div>
        {p.cierre.qrTexto.map((t, i) => (
          <div
            key={i}
            style={{
              fontFamily,
              color: i === 0 ? "#fff" : p.acento,
              fontSize: i === 0 ? 50 : 44,
              lineHeight: 1,
            }}
          >
            {t}
          </div>
        ))}
        {p.cierre.sinInsignia ? null : (
          <Img
            src={staticFile(p.cierre.insignia.imagen)}
            style={{
              width: Z.insignia.ancho,
              height: (Z.insignia.ancho * p.cierre.insignia.alto) / p.cierre.insignia.ancho,
            }}
          />
        )}
        {/* La línea legal de Google, debajo de su insignia (abajo al centro tocaba las botas de la presentadora). */}
        <div
          style={{
            width: 320,
            textAlign: "center",
            color: "rgba(255,255,255,0.6)",
            fontFamily: "Helvetica, Arial, sans-serif",
            fontSize: 15,
            lineHeight: 1.3,
          }}
        >
          {p.cierre.sinInsignia ? "" : p.cierre.insignia.legal}
        </div>
      </div>
      <Figura p={p} dentroMs={p.cierre.desdeMs} alto={Z.alto} cx={Z.cx} />
    </AbsoluteFill>
  );
}

export const Campana: React.FC<PropsCampana> = (p) => {
  const { fps } = useVideoConfig();
  const f = (x: number) => Math.round((x / 1000) * fps);
  const brollDesde = p.escenas[0]?.desdeMs ?? 0;
  const brollHasta = p.escenas[p.escenas.length - 1]?.hastaMs ?? 0;
  const volumenMusica = (frame: number) => {
    const t = ms(frame, fps);
    if (t >= p.cierre.desdeMs) return p.musicaVolumen.cierre;
    const habla = p.vozTramos.some((v) => t >= v.desdeMs - 150 && t <= v.hastaMs + 150);
    return habla ? p.musicaVolumen.conVoz : p.musicaVolumen.sinVoz;
  };
  return (
    <AbsoluteFill style={{ backgroundColor: p.fondo[0] }}>
      <Fondo p={p} />
      {p.escenas.map((e, i) => (
        <Sequence
          key={`e${i}`}
          from={f(e.desdeMs)}
          durationInFrames={Math.max(1, f(e.hastaMs) - f(e.desdeMs))}
        >
          <Escena p={p} escena={e} primera={i === 0} />
        </Sequence>
      ))}
      {p.presentador.figura && p.escenas.length ? (
        // Delante del teléfono, grande y de cuerpo completo: lo que presenta queda de fondo (regla de Richard).
        <Sequence from={f(brollDesde)} durationInFrames={Math.max(1, f(brollHasta) - f(brollDesde))}>
          <Figura
            p={p}
            dentroMs={brollDesde}
            alto={zonas(p.ancho, p.alto, p.presentador.figura).figura.lado.alto}
            cx={p.escenario?.cx ?? zonas(p.ancho, p.alto, p.presentador.figura).figura.lado.cx}
          />
        </Sequence>
      ) : null}
      {p.escenas.length ? (
        <Sequence from={f(brollDesde)} durationInFrames={Math.max(1, f(brollHasta) - f(brollDesde))}>
          <Logo
            p={p}
            y={zonas(p.ancho, p.alto, p.presentador.figura).logo.y}
            alto={zonas(p.ancho, p.alto, p.presentador.figura).logo.alto}
            cx={zonas(p.ancho, p.alto, p.presentador.figura).logo.cx}
          />
          {p.presentador.figura ? null : <Circulo p={p} desdeMs={brollDesde} />}
          <Subtitulos
            p={{
              ...p,
              subtitulos: p.subtitulos.map((s) => ({
                ...s,
                inicioMs: s.inicioMs - brollDesde,
                finMs: s.finMs - brollDesde,
              })),
            }}
          />
        </Sequence>
      ) : null}
      {p.completos.map((c, i) => (
        <Sequence
          key={`c${i}`}
          from={f(c.desdeMs)}
          durationInFrames={Math.max(1, f(c.hastaMs) - f(c.desdeMs))}
        >
          <PantallaCompleta p={p} tramo={c} />
        </Sequence>
      ))}
      <Sequence from={f(p.cierre.desdeMs)}>
        {zonas(p.ancho, p.alto, p.presentador.figura).cierreFigura ? (
          <CierreFigura p={p} />
        ) : (
          <Cierre p={p} />
        )}
      </Sequence>
      <Audio src={staticFile(p.audio)} />
      {p.musica ? <Audio src={staticFile(p.musica)} volume={volumenMusica} loop /> : null}
      {p.whoosh ? (
        <Sequence from={Math.max(0, f(brollDesde) - 4)} durationInFrames={f(900)}>
          <Audio src={staticFile(p.whoosh)} volume={0.45} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};
