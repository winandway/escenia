// Publicidad en Short (prototipo, 17 oct 2026): anuncio vertical con las fotos del producto en una
// tarjeta que se mueve, el texto grande de cada momento, las etiquetas que entran una a una, los
// subtítulos al estilo CapCut, el avatar hablando abajo a la izquierda y la tarjeta final con el logo.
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
import { Fragment } from "react";
import { loadFont } from "@remotion/google-fonts/Anton";
import { textoSobre } from "./monigotes-diseno";
import {
  capturaEnTelefono,
  cierreConFoto,
  contenidoDelTelefono,
  curvaDelRayo,
  entradaDePersona,
  entradaTrasPortada,
  etiquetaDePortada,
  formatoCifra,
  type IconoFicha,
  lineasDeEtiqueta,
  ladoDelTelefonoEn,
  medidasDeInsignia,
  mezclarVistas,
  opacidadDeEntrada,
  personaEnPizarra,
  puntoEnCurva,
  puntoEnPantalla,
  type PropsPublicidad,
  subtitulosEnPantalla,
  tarjetaTelefono,
  telefonoPizarra,
  videoEnTarjeta,
  vistaCompleta,
  vistaDeEnfoque,
  zoomDeFondo,
  acercamientoLento,
  inicioDeLaImagen,
  type Vista,
  type VistaPersona,
  vistaPersonaEn,
  SALIDA_PORTADA_CUADROS,
  ZONA_PUBLICIDAD as Z,
  personaGrande,
  telefonoJuntoAGrande,
} from "./publicidad-diseno";

export * from "./publicidad-diseno";

const { fontFamily } = loadFont("normal", { weights: ["400"], subsets: ["latin", "latin-ext"] });
const FPS = 30;
const f = (ms: number) => Math.round((ms / 1000) * FPS);
const sombra = "0 0 18px rgba(0,0,0,0.85), 0 4px 0 #000, 0 -2px 0 #000, 3px 0 0 #000, -3px 0 0 #000";

type Tramo = PropsPublicidad["tramos"][number];

/**
 * La foto del momento en la tarjeta: entra con un golpe de zoom (o barriendo de lado) y sigue
 * acercándose despacio. Con `enfoque`, la cámara viaja hasta esa zona de la imagen (una captura de
 * pantalla se ve de cerca): desde la imagen entera, o desde la zona anterior si es la misma imagen.
 */
const Tarjeta: React.FC<{
  tramo: Tramo;
  anterior: Tramo | null;
  duracion: number;
  indice: number;
  acento: string;
  fondo: string;
  /** Diseño «pantalla»: la captura ocupa toda la pantalla, sin marco. */
  completa?: boolean;
  /** Diseño «teléfono»: la pantalla entera en una tarjeta alta, quieta (sin acercar ni mover). */
  telefono?: boolean;
  /** Entra ya opaca (crece un poco, sin fundido): a mitad del fundido se veía lavada. */
  opaca?: boolean;
}> = ({
  tramo,
  anterior,
  duracion,
  indice,
  acento,
  fondo,
  completa = false,
  telefono = false,
  opaca = false,
}) => {
  const frame = useCurrentFrame();
  const caja = completa
    ? { ancho: 1080, alto: 1920 }
    : telefono
      ? { ancho: Z.telefono.ancho, alto: Z.telefono.alto }
      : { ancho: Z.tarjeta.ancho, alto: Z.tarjeta.alto };
  if (telefono) {
    // Entra creciendo hasta su tamaño (nunca más grande) y se queda quieta: la pantalla se ve entera.
    const entra = interpolate(frame, [0, 7], [0, 1], {
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    // La tarjeta toma la forma de la pantalla (alta de celular o ancha de computadora): se ve entera.
    const t = tarjetaTelefono({ ancho: tramo.imagenAncho || 1, alto: tramo.imagenAlto || 1 });
    const v = { left: 0, top: 0, width: t.ancho, height: t.alto };
    const noche = tramo.oscurecer ? interpolate(frame, [0, 14], [0, 0.72], { extrapolateRight: "clamp" }) : 0;
    return (
      <div
        style={{
          position: "absolute",
          left: t.x - 6,
          top: t.y - 6,
          width: t.ancho + 12,
          height: t.alto + 12,
          borderRadius: Z.telefono.radio,
          overflow: "hidden",
          border: `6px solid ${acento}`,
          boxShadow: "0 30px 80px rgba(0,0,0,0.55)",
          background: "#fff",
          opacity: opacidadDeEntrada(entra, opaca),
          transform: `scale(${0.9 + 0.1 * entra})`,
        }}
      >
        {videoEnTarjeta("telefono", tramo.video) && tramo.video ? (
          <OffthreadVideo
            src={staticFile(tramo.video.ruta)}
            trimBefore={f(tramo.video.desdeMs)}
            playbackRate={tramo.video.velocidad}
            muted={!tramo.video.volumen}
            volume={tramo.video.volumen || 0}
            style={{ position: "absolute", left: v.left, top: v.top, width: v.width, height: v.height }}
          />
        ) : (
          <Img
            src={staticFile(tramo.imagen ?? "")}
            style={{ position: "absolute", left: v.left, top: v.top, width: v.width, height: v.height }}
          />
        )}
        {noche > 0 && <AbsoluteFill style={{ background: `rgba(2,4,12,${noche})` }} />}
      </div>
    );
  }
  const img = { ancho: tramo.imagenAncho, alto: tramo.imagenAlto };
  const misma = anterior?.imagen === tramo.imagen && anterior !== null;
  const conEnfoque = Boolean(tramo.enfoque && img.ancho > 0 && img.alto > 0);
  const vistaDe = (t: Tramo | null): Vista =>
    t?.enfoque ? vistaDeEnfoque(caja, img, t.enfoque) : vistaCompleta(caja, img);
  const lento = tramo.video
    ? 1
    : interpolate(frame, [0, Math.max(1, duracion)], [1, conEnfoque ? 1.04 : 1.08], {
        extrapolateRight: "clamp",
      });
  // El primer momento ya está quieto en el cuadro 0: es la miniatura del anuncio (WhatsApp, Facebook).
  const primero = tramo.inicioMs === 0;
  const golpe =
    misma || primero
      ? 1
      : interpolate(frame, [0, 7], [1.12, 1], {
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
  const barrido =
    tramo.entrada === "barrido" && !misma
      ? interpolate(frame, [0, 9], [1100, 0], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) })
      : 0;
  // A pantalla completa, corte directo (sin fundido): un fundido desde negro se veía como un parpadeo
  // oscuro entre foto y foto, una pausa en el cambio de escena (Richard, 25 oct 2026).
  const entra =
    misma || primero || completa || tramo.entrada === "barrido"
      ? 1
      : interpolate(frame, [0, 5], [0, 1], { extrapolateRight: "clamp" });
  const noche = tramo.oscurecer ? interpolate(frame, [0, 14], [0, 0.72], { extrapolateRight: "clamp" }) : 0;
  let contenido: React.ReactNode;
  if (conEnfoque && tramo.enfoque) {
    const desde = misma ? vistaDe(anterior) : vistaCompleta(caja, img);
    const hasta = vistaDeEnfoque(caja, img, tramo.enfoque);
    const t = interpolate(frame, [misma ? 0 : 6, misma ? 14 : 22], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
    const v = mezclarVistas(desde, hasta, t);
    contenido = (
      <div style={{ position: "absolute", inset: 0, transform: `scale(${golpe * lento})` }}>
        <Img
          src={staticFile(tramo.imagen ?? "")}
          style={{ position: "absolute", left: v.left, top: v.top, width: v.width, height: v.height }}
        />
      </div>
    );
  } else {
    // Un video real no se desliza: ya se mueve solo (y una demostración tiene que verse tal cual).
    const lado = tramo.video ? 0 : indice % 2 === 0 ? 1 : -1;
    const x = interpolate(frame, [0, Math.max(1, duracion)], [-14 * lado, 14 * lado], {
      extrapolateRight: "clamp",
    });
    const estilo: React.CSSProperties = {
      width: "100%",
      height: "100%",
      objectFit: "cover",
      transform: `translateX(${x}px) scale(${golpe * lento})`,
    };
    contenido =
      videoEnTarjeta(completa ? "pantalla" : "centro", tramo.video) && tramo.video ? (
        <OffthreadVideo
          src={staticFile(tramo.video.ruta)}
          trimBefore={f(tramo.video.desdeMs)}
          playbackRate={tramo.video.velocidad}
          muted={!tramo.video.volumen}
          volume={tramo.video.volumen || 0}
          style={estilo}
        />
      ) : (
        <Img src={staticFile(tramo.imagen ?? "")} style={estilo} />
      );
  }
  return (
    <div
      style={{
        position: "absolute",
        left: (completa ? 0 : Z.tarjeta.x) + barrido,
        top: completa ? 0 : Z.tarjeta.y,
        width: caja.ancho,
        height: caja.alto,
        borderRadius: completa ? 0 : 40,
        overflow: "hidden",
        border: completa ? undefined : `6px solid ${acento}`,
        boxShadow: completa ? undefined : "0 30px 80px rgba(0,0,0,0.55)",
        background: completa ? "transparent" : fondo,
        opacity: opacidadDeEntrada(entra, opaca),
      }}
    >
      {contenido}
      {noche > 0 && <AbsoluteFill style={{ background: `rgba(2,4,12,${noche})` }} />}
    </div>
  );
};

/** Una cifra grande que sube como contador (la utilidad neta, por ejemplo). */
const Cifra: React.FC<{ cifra: NonNullable<Tramo["cifra"]>; acento: string }> = ({ cifra, acento }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 12, stiffness: 160 } });
  const avance = interpolate(frame, [0, 34], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const texto = `${cifra.prefijo}${formatoCifra(cifra.valor * avance, cifra.decimales)}${cifra.sufijo}`;
  return (
    <AbsoluteFill
      style={{ top: Z.texto.y, height: Z.texto.alto, alignItems: "center", justifyContent: "center" }}
    >
      <div
        style={{
          transform: `scale(${0.6 + 0.4 * s})`,
          background: acento,
          color: textoSobre(acento),
          fontSize: 124,
          lineHeight: 1.05,
          padding: "8px 36px",
          borderRadius: 18,
          boxShadow: "0 12px 30px rgba(0,0,0,0.45)",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {texto}
      </div>
    </AbsoluteFill>
  );
};

/** La persona que habla en un tramo: de medio cuerpo abajo a la izquierda, o de cuerpo completo al centro. */
const Aparicion: React.FC<{
  a: PropsPublicidad["apariciones"][number];
  entra: boolean;
  /** Alto del medio cuerpo (en el diseño «teléfono» va un poco más chica para no tapar la tarjeta). */
  altoMedio?: number;
  /** «directa»: ya en su sitio y completa (sin deslizarse desde el borde). */
  modo?: "deslizar" | "directa";
}> = ({ a, entra, altoMedio = Z.medio.alto, modo = "deslizar" }) => {
  const frame = useCurrentFrame();
  const cuerpo = a.encuadre === "cuerpo";
  const alto = cuerpo ? Z.cuerpo.alto : altoMedio;
  const ancho = (alto * a.ancho) / a.alto;
  const e = entradaDePersona(frame, entra ? modo : null, a.encuadre);
  return (
    <div
      style={{
        position: "absolute",
        left: (cuerpo ? (1080 - ancho) / 2 : Z.medio.x) + e.dx,
        bottom: 0,
        height: alto,
        width: ancho,
        transform:
          e.escala !== 1
            ? `translateY(${e.dy}px) scale(${e.escala})`
            : cuerpo
              ? `translateY(${e.dy}px)`
              : undefined,
        transformOrigin: "50% 100%",
        opacity: e.opacidad,
      }}
    >
      <OffthreadVideo src={staticFile(a.ruta)} transparent muted style={{ width: "100%", height: "100%" }} />
    </div>
  );
};

/**
 * La persona en el diseño «pantalla»: grande al centro, pequeña de cuerpo completo, de medio cuerpo
 * señalando hacia la captura, solo la cabecita en un círculo, o fuera. Cada cambio de modo o de lado
 * entra con un salto; el video sigue corriendo debajo (la voz no se corta).
 */
const PersonaEnPantalla: React.FC<{
  a: PropsPublicidad["apariciones"][number];
  vista: VistaPersona & { desdeMs: number };
  desdeAparicionMs: number;
  acento: string;
  /** La aparición anterior terminó justo aquí con el mismo modo y lado: no se vuelve a entrar. */
  sigue: boolean;
}> = ({ a, vista, desdeAparicionMs, acento, sigue }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = Z.pantalla;
  // Cuadros desde que entró este modo (dentro de la aparición).
  const desde =
    sigue && vista.desdeMs <= desdeAparicionMs
      ? -100
      : f(Math.max(vista.desdeMs, desdeAparicionMs) - desdeAparicionMs);
  // Al empezar el anuncio ya está en su sitio (el cuadro 0 es la miniatura).
  const s =
    desdeAparicionMs === 0 && vista.desdeMs === 0
      ? 1
      : spring({ frame: frame - desde, fps, config: { damping: 15, stiffness: 260 } });
  const video = (estilo: React.CSSProperties) =>
    a.quieta ? (
      <Img src={staticFile(a.ruta)} style={estilo} />
    ) : (
      <OffthreadVideo src={staticFile(a.ruta)} transparent muted style={estilo} />
    );
  if (vista.modo === "oculta") return null;
  if (vista.modo === "cabeza") {
    const d = P.cabeza.diametro;
    const cara = a.cara ?? { x: 0.35, y: 0.08, ancho: 0.3, alto: 0.16 };
    // La cara ocupa algo menos de la mitad del círculo, un poco arriba del centro.
    const altoVideo = (d * 0.46) / (cara.alto * 1);
    const anchoVideo = (altoVideo * a.ancho) / a.alto;
    const izquierda = vista.lado === "izquierda";
    return (
      <div
        style={{
          position: "absolute",
          left: izquierda ? P.cabeza.margen : 1080 - P.cabeza.margen - d,
          bottom: P.cabeza.abajo,
          width: d,
          height: d,
          borderRadius: "50%",
          overflow: "hidden",
          border: `${P.cabeza.borde}px solid ${acento}`,
          boxShadow: "0 18px 50px rgba(0,0,0,0.55)",
          background: "radial-gradient(circle at 50% 35%, #2b3a31 0%, #0b120e 75%)",
          transform: `scale(${0.4 + 0.6 * s})`,
          opacity: Math.min(1, s * 1.6),
        }}
      >
        {video({
          position: "absolute",
          width: anchoVideo,
          height: altoVideo,
          left: d / 2 - (cara.x + cara.ancho / 2) * anchoVideo,
          top: d * 0.46 - (cara.y + cara.alto / 2) * altoVideo,
        })}
      </div>
    );
  }
  const alto =
    vista.modo === "grande" ? Z.cuerpo.alto : vista.modo === "cuerpo" ? P.cuerpo.alto : P.medio.alto;
  const ancho = (alto * a.ancho) / a.alto;
  const left =
    vista.modo === "grande"
      ? (1080 - ancho) / 2
      : vista.lado === "izquierda"
        ? vista.modo === "cuerpo"
          ? P.cuerpo.margen
          : -10
        : 1080 - ancho - (vista.modo === "cuerpo" ? P.cuerpo.margen : -10);
  // La de espaldas (foto quieta) se mece despacio; volteada si su mano tiene que apuntar al otro lado.
  const giro = a.quieta ? Math.sin(frame / 22) * 0.7 : 0;
  return (
    <div
      style={{
        position: "absolute",
        left,
        bottom: 0,
        height: alto,
        width: ancho,
        transform: `translateY(${(1 - s) * 150}px) rotate(${giro}deg)`,
        transformOrigin: "50% 100%",
        opacity: Math.min(1, 0.5 + s),
      }}
    >
      {video({ width: "100%", height: "100%", transform: a.espejo ? "scaleX(-1)" : undefined })}
    </div>
  );
};

/** Cuándo entra la primera señal de un momento y cuánto espera cada una de las siguientes (cuadros). */
const SENAL_PRIMERA = 8;
const SENAL_ENTRE = 20;

/**
 * Lo importante de una captura, señalado (Richard, 29 nov 2026): un marco del color de la marca que entra
 * con un golpe, la primera oscurece un poco lo demás, y una flecha que late encima (o debajo, si la zona
 * está muy arriba) con su etiqueta. La captura se sigue viendo entera.
 */
const SenalEnCaptura: React.FC<{
  zona: { left: number; top: number; ancho: number; alto: number };
  texto: string | null;
  /** De dónde llega la flecha; sin decirlo, arriba (o abajo si la zona está muy arriba). */
  flecha?: "arriba" | "abajo" | "izquierda" | null;
  cuadros: number;
  foco: boolean;
  acento: string;
}> = ({ zona, texto, flecha = null, cuadros, foco, acento }) => {
  const { fps } = useVideoConfig();
  if (cuadros < 0) return null;
  const s = spring({ frame: cuadros, fps, config: { damping: 11, stiffness: 170 } });
  const late = Math.sin((cuadros / fps) * Math.PI * 2.4);
  const abajo = flecha ? flecha === "abajo" : zona.top < 170;
  const izquierda = flecha === "izquierda";
  const flechaX = zona.left + zona.ancho / 2;
  const pad = 8;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: zona.left - pad,
          top: zona.top - pad,
          width: zona.ancho + 2 * pad,
          height: zona.alto + 2 * pad,
          borderRadius: 16,
          border: `6px solid ${acento}`,
          boxShadow: foco
            ? `0 0 0 2000px rgba(0,0,0,${0.32 * s}), 0 0 ${24 + late * 8}px ${acento}`
            : `0 0 ${24 + late * 8}px ${acento}`,
          transform: `scale(${0.6 + 0.4 * s})`,
          opacity: Math.min(1, s * 1.4),
          boxSizing: "border-box",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: izquierda ? undefined : flechaX - 60,
          right: izquierda ? `calc(100% - ${zona.left - pad - 6}px)` : undefined,
          top: izquierda ? zona.top + zona.alto / 2 - 32 : abajo ? zona.top + zona.alto + pad + 6 : undefined,
          bottom: izquierda || abajo ? undefined : `calc(100% - ${zona.top - pad - 6}px)`,
          width: izquierda ? undefined : 120,
          display: "flex",
          flexDirection: izquierda ? "row" : abajo ? "column-reverse" : "column",
          alignItems: "center",
          gap: 4,
          opacity: Math.min(1, s * 1.4),
          transform: izquierda
            ? `translateX(${-(Math.abs(late) * 14 + (1 - s) * 40)}px)`
            : `translateY(${(abajo ? 1 : -1) * (Math.abs(late) * 14 + (1 - s) * 40)}px)`,
        }}
      >
        {texto && (
          <div
            style={{
              background: acento,
              color: "#fff",
              fontFamily: "Helvetica, Arial, sans-serif",
              fontWeight: 900,
              fontSize: 30,
              padding: "6px 16px",
              borderRadius: 12,
              whiteSpace: "nowrap",
              boxShadow: "0 6px 16px rgba(0,0,0,0.35)",
            }}
          >
            {texto}
          </div>
        )}
        <svg
          width={70}
          height={64}
          viewBox="0 0 70 64"
          style={{ transform: izquierda ? "rotate(-90deg)" : abajo ? "rotate(180deg)" : undefined }}
        >
          <path
            d="M24 0 H46 V30 H66 L35 62 L4 30 H24 Z"
            fill={acento}
            stroke="#fff"
            strokeWidth={4}
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </>
  );
};

/** La ruta del recorrido (en fracciones de la pantalla): siempre hacia la derecha o hacia arriba. */
const RUTA_RECORRIDO: [number, number][] = [
  [0.1, 0.86],
  [0.42, 0.86],
  [0.42, 0.58],
  [0.78, 0.58],
  [0.78, 0.3],
];

/**
 * El mapa dibujado del recorrido: calles claras, la ruta en el color de la marca que se va pintando y una
 * moto genérica (sin marca, roja, de calle, C-MARCA-1) en su globito que avanza hasta el pin del cliente;
 * al llegar, el pin rebota y aparece «¡Cliente cerca!».
 */
const RecorridoEnMapa: React.FC<{ ancho: number; alto: number; cuadros: number; acento: string }> = ({
  ancho,
  alto,
  cuadros,
  acento,
}) => {
  const { fps } = useVideoConfig();
  const pts = RUTA_RECORRIDO.map(([x, y]) => [x * ancho, y * alto] as [number, number]);
  const largos = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1]));
  const total = largos.reduce((a, b) => a + b, 0);
  const avance = interpolate(cuadros, [6, 6 + 2.3 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  let resta = avance * total;
  let moto = pts[0]!;
  const hecho: [number, number][] = [pts[0]!];
  for (let i = 0; i < largos.length; i++) {
    const l = largos[i]!;
    const a = pts[i]!;
    const b = pts[i + 1]!;
    if (resta >= l) {
      hecho.push(b);
      moto = b;
      resta -= l;
      continue;
    }
    const t = resta / l;
    moto = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    hecho.push(moto);
    break;
  }
  const llego = avance >= 1;
  const cuadrosLlegada = cuadros - (6 + 2.3 * fps);
  const rebote = llego ? spring({ frame: cuadrosLlegada, fps, config: { damping: 8, stiffness: 200 } }) : 0;
  const onda = ((cuadros % 30) / 30) * 1;
  const fin = pts[pts.length - 1]!;
  const linea = (l: [number, number][]) => l.map((p) => p.join(",")).join(" ");
  const calles = [0.18, 0.42, 0.58, 0.78, 0.86, 0.3];
  return (
    <svg
      width={ancho}
      height={alto}
      viewBox={`0 0 ${ancho} ${alto}`}
      style={{ position: "absolute", left: 0, top: 0 }}
    >
      <rect width={ancho} height={alto} fill="#eceff3" />
      {/* Manzanas */}
      {Array.from({ length: 6 }).map((_, r) =>
        Array.from({ length: 4 }).map((__, k) => (
          <rect
            key={`${r}-${k}`}
            x={k * (ancho / 4) + 18}
            y={r * (alto / 6) + 18}
            width={ancho / 4 - 36}
            height={alto / 6 - 36}
            rx={14}
            fill={(r + k) % 5 === 0 ? "#d6ecd2" : "#dde2e8"}
          />
        )),
      )}
      {/* Calles */}
      {calles.map((y, i) => (
        <line key={`h${i}`} x1={0} x2={ancho} y1={y * alto} y2={y * alto} stroke="#fff" strokeWidth={26} />
      ))}
      {[0.1, 0.42, 0.78].map((x, i) => (
        <line key={`v${i}`} y1={0} y2={alto} x1={x * ancho} x2={x * ancho} stroke="#fff" strokeWidth={26} />
      ))}
      {/* La ruta por recorrer (gris) y la recorrida (color de la marca) */}
      <polyline
        points={linea(pts)}
        fill="none"
        stroke="#9aa3ad"
        strokeWidth={10}
        strokeDasharray="4 18"
        strokeLinecap="round"
      />
      <polyline
        points={linea(hecho)}
        fill="none"
        stroke={acento}
        strokeWidth={14}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* El pin del cliente */}
      <g transform={`translate(${fin[0]}, ${fin[1]})`}>
        <circle r={30 + onda * 60} fill={acento} opacity={0.35 * (1 - onda)} />
        <g transform={`translate(0, ${-rebote * 18}) scale(${1 + rebote * 0.15})`}>
          <path
            d="M0 0 C -30 -40, -38 -60, -38 -78 A 38 38 0 1 1 38 -78 C 38 -60, 30 -40, 0 0 Z"
            fill={acento}
            stroke="#fff"
            strokeWidth={5}
          />
          <circle cy={-78} r={15} fill="#fff" />
        </g>
      </g>
      {/* La moto en su globito: de calle, roja y sin marca; mira hacia adelante (a la derecha). */}
      <g transform={`translate(${moto[0]}, ${moto[1]})`}>
        <circle r={46} fill="#fff" stroke={acento} strokeWidth={6} />
        <g transform="translate(-30,-20) scale(0.6)" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx={18} cy={50} r={16} stroke="#111" strokeWidth={8} />
          <circle cx={82} cy={50} r={16} stroke="#111" strokeWidth={8} />
          <path d="M18 50 L40 22 H62 L82 50" stroke="#d61a1a" strokeWidth={9} />
          <path d="M36 22 L30 12 H46" stroke="#111" strokeWidth={7} />
          <path d="M62 22 L70 6 H80" stroke="#111" strokeWidth={7} />
          <path d="M40 30 H64 L58 42 H46 Z" fill="#d61a1a" stroke="#d61a1a" strokeWidth={4} />
        </g>
      </g>
      {/* Arriba: la carrera nueva; al llegar, «¡Cliente cerca!» */}
      <g transform={`translate(${ancho / 2}, 70)`}>
        <rect x={-210} y={-40} width={420} height={80} rx={40} fill="#101010" />
        <text
          textAnchor="middle"
          y={14}
          fontFamily="Helvetica, Arial, sans-serif"
          fontWeight={900}
          fontSize={38}
          fill="#fff"
        >
          {llego ? "¡Cliente cerca!" : "Nueva carrera"}
        </text>
      </g>
    </svg>
  );
};

/**
 * El teléfono del diseño «pizarra»: dibujado (marco oscuro, la isla y la hora arriba) con la captura
 * entera y centrada en su pantalla. Cada captura nueva entra subiendo un poco, como al cambiar de
 * pantalla en una app; nunca se acerca ni se sale del borde.
 */
const TelefonoPizarra: React.FC<{
  x: number;
  /** Con la persona grande, el teléfono va más chico y a otra altura. */
  y?: number;
  escala?: number;
  tramo: Tramo | null;
  /** Cuadros desde que entró esta captura (null: sin animación, como en el primer cuadro). */
  cuadros: number | null;
  /** Cuadros desde que empezó el momento (las señales y el recorrido van con el momento, no con la captura). */
  cuadrosMomento: number;
  /** Cuadros desde que se ve esta imagen (aunque la repitan varios momentos): el movimiento lento. */
  cuadrosFoto: number;
  acento: string;
}> = ({ x, y, escala = 1, tramo, cuadros, cuadrosMomento, cuadrosFoto, acento }) => {
  const { fps } = useVideoConfig();
  const acerca = acercamientoLento(cuadrosFoto, fps, Boolean(tramo?.lento));
  const T = Z.pizarra.telefono;
  const c = contenidoDelTelefono();
  const v = tramo?.imagen ? capturaEnTelefono({ ancho: tramo.imagenAncho, alto: tramo.imagenAlto }) : null;
  const entra =
    cuadros === null
      ? 1
      : interpolate(cuadros, [0, 8], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const texto: React.CSSProperties = {
    fontFamily: "Helvetica, Arial, sans-serif",
    fontWeight: 700,
    color: "#111",
  };
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y ?? T.y,
        width: T.ancho,
        height: T.alto,
        transform: escala === 1 ? undefined : `scale(${escala})`,
        transformOrigin: "0 0",
        borderRadius: T.radio,
        background: "linear-gradient(145deg, #3a3f4b 0%, #14161c 40%, #07080b 100%)",
        boxShadow: `0 40px 90px rgba(0,0,0,0.6), 0 0 0 3px ${acento}66, 0 0 70px ${acento}33`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: T.bisel,
          top: T.bisel,
          right: T.bisel,
          bottom: T.bisel,
          borderRadius: T.radio - T.bisel,
          overflow: "hidden",
          background: "#eef2f7",
        }}
      >
        {/* La barra de arriba: la hora, la isla y la batería. */}
        <div style={{ position: "absolute", left: 34, top: 14, fontSize: 24, ...texto }}>9:41</div>
        <div
          style={{
            position: "absolute",
            left: (T.ancho - 2 * T.bisel - 124) / 2,
            top: 12,
            width: 124,
            height: 34,
            borderRadius: 17,
            background: "#000",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 30,
            top: 18,
            display: "flex",
            gap: 6,
            alignItems: "flex-end",
          }}
        >
          {[8, 12, 16, 20].map((h) => (
            <div key={h} style={{ width: 5, height: h, borderRadius: 2, background: "#111" }} />
          ))}
          <div
            style={{
              marginLeft: 8,
              width: 38,
              height: 18,
              borderRadius: 5,
              border: "2px solid #111",
              padding: 2,
              boxSizing: "border-box",
            }}
          >
            <div style={{ width: "78%", height: "100%", borderRadius: 2, background: "#111" }} />
          </div>
        </div>
        {tramo?.recorrido && (
          <div
            style={{
              position: "absolute",
              left: c.x - T.bisel,
              top: c.y - T.bisel,
              width: c.ancho,
              height: c.alto,
            }}
          >
            <RecorridoEnMapa ancho={c.ancho} alto={c.alto} cuadros={cuadrosMomento} acento={acento} />
          </div>
        )}
        {v && tramo?.imagen && !tramo.recorrido && (
          <div
            style={{
              position: "absolute",
              left: c.x - T.bisel,
              top: c.y - T.bisel,
              width: c.ancho,
              height: c.alto,
              opacity: entra,
              transform: `translateY(${(1 - entra) * 40}px) scale(${acerca})`,
              transformOrigin: "50% 45%",
            }}
          >
            <Img
              src={staticFile(tramo.imagen)}
              style={{
                position: "absolute",
                left: v.left,
                top: v.top,
                width: v.width,
                height: v.height,
                borderRadius: 14,
                boxShadow: "0 8px 22px rgba(0,0,0,0.14)",
              }}
            />
            {tramo.senales.map((z, i) => (
              <SenalEnCaptura
                key={i}
                zona={{
                  left: v.left + z.x * v.width,
                  top: v.top + z.y * v.height,
                  ancho: z.ancho * v.width,
                  alto: z.alto * v.height,
                }}
                texto={z.texto}
                flecha={z.flecha}
                cuadros={cuadrosMomento - SENAL_PRIMERA - i * SENAL_ENTRE}
                foco={i === 0}
                acento={acento}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * La persona del diseño «pizarra», de su lado y señalando el teléfono: la que habla (video) de medio
 * cuerpo o de cuerpo completo, o la de espaldas (foto quieta) que se mece despacio, con un destello
 * donde su dedo toca la pantalla, como en una pizarra.
 */
const PersonaEnPizarra: React.FC<{
  a: PropsPublicidad["apariciones"][number];
  entra: boolean;
  acento: string;
}> = ({ a, entra, acento }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pos = a.entera ? personaGrande(a) : personaEnPizarra(a, telefonoPizarra(a.lado));
  const s = entra ? spring({ frame, fps, config: { damping: 14, stiffness: 150 } }) : 1;
  const fuera = a.lado === "izquierda" ? -(pos.left + pos.ancho) - 40 : 1080 - pos.left + 40;
  const left = pos.left + (1 - s) * fuera;
  const giro = a.quieta ? Math.sin(frame / 22) * 0.7 : 0;
  const respira = a.quieta ? 1 + Math.sin(frame / 15) * 0.006 : 1;
  // La punta del dedo, girada y escalada igual que la figura (el pivote es el centro de los pies).
  let dedo: { x: number; y: number } | null = null;
  if (a.quieta && a.dedo) {
    const fx = a.espejo ? 1 - a.dedo.x : a.dedo.x;
    const ox = (fx - 0.5) * pos.ancho * respira;
    const oy = -(1 - a.dedo.y) * pos.alto * respira;
    const r = (giro * Math.PI) / 180;
    dedo = {
      x: left + pos.ancho / 2 + ox * Math.cos(r) - oy * Math.sin(r),
      y: 1920 + ox * Math.sin(r) + oy * Math.cos(r),
    };
  }
  const fase = (frame % 26) / 26;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left,
          bottom: 0,
          width: pos.ancho,
          height: pos.alto,
          transform: `rotate(${giro}deg) scale(${respira})`,
          transformOrigin: "50% 100%",
        }}
      >
        {a.quieta ? (
          <Img
            src={staticFile(a.ruta)}
            style={{ width: "100%", height: "100%", transform: a.espejo ? "scaleX(-1)" : undefined }}
          />
        ) : (
          <OffthreadVideo
            src={staticFile(a.ruta)}
            transparent
            muted
            style={{ width: "100%", height: "100%", transform: a.espejo ? "scaleX(-1)" : undefined }}
          />
        )}
      </div>
      {dedo && s > 0.95 && (
        <>
          <div
            style={{
              position: "absolute",
              left: dedo.x - (18 + 46 * fase),
              top: dedo.y - (18 + 46 * fase),
              width: 2 * (18 + 46 * fase),
              height: 2 * (18 + 46 * fase),
              borderRadius: "50%",
              border: `6px solid ${acento}`,
              opacity: 1 - fase,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: dedo.x - 11,
              top: dedo.y - 11,
              width: 22,
              height: 22,
              borderRadius: "50%",
              background: "#fff",
              boxShadow: `0 0 18px 8px ${acento}`,
            }}
          />
        </>
      )}
    </>
  );
};

/**
 * La foto de fondo de la paleta (un data center detrás de la persona): se acerca muy despacio durante
 * todo el anuncio y va teñida con los dos colores de la paleta, más oscura abajo, para que los textos,
 * las tarjetas y la persona se lean encima.
 */
const FotoDeFondo: React.FC<{
  paleta: NonNullable<PropsPublicidad["paleta"]>;
  foto: string;
  acento: string;
  /** En el cierre no va la nube: los cables llegan al logo de la marca, que ocupa ese sitio. */
  conNube?: boolean;
}> = ({ paleta, foto, acento, conNube = true }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const zoom = zoomDeFondo(frame, durationInFrames);
  return (
    <>
      <AbsoluteFill style={{ backgroundColor: paleta.fondo[0] }} />
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <Img src={staticFile(foto)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${paleta.fondo[0]}b3 0%, ${paleta.fondo[0]}40 32%, ${paleta.fondo[1]}66 62%, ${paleta.fondo[1]}e6 100%)`,
        }}
      />
      {paleta.rayos && <RayosANube rayos={paleta.rayos} zoom={zoom} acento={acento} conNube={conNube} />}
    </>
  );
};

/** La silueta de la nube, centrada en 0,0 (unos 300 × 190 px). */
const NUBE =
  "M -110 70 C -175 70 -175 -10 -115 -15 C -120 -75 -40 -95 -10 -55 C 15 -110 120 -95 110 -25 C 175 -25 175 70 110 70 Z";

/**
 * Los cables de luz de los teléfonos de la foto a la nube de arriba (Kipuu de verano, 6 nov 2026): cada
 * cable brilla quieto, una luz sube por él con una fotito en la punta, de vez en cuando chispea un rayo
 * en zigzag y la nube se enciende cuando le llega algo. Va encima de la foto y debajo de todo lo demás.
 */
const RayosANube: React.FC<{
  rayos: NonNullable<NonNullable<PropsPublicidad["paleta"]>["rayos"]>;
  zoom: number;
  acento: string;
  conNube: boolean;
}> = ({ rayos, zoom, acento, conNube }) => {
  const frame = useCurrentFrame();
  const aparece = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const nube = { x: rayos.nube[0] * 1080, y: rayos.nube[1] * 1920 };
  const n = rayos.desde.length;
  const VUELTA = 66; // cuadros que tarda una fotito en subir
  const cables = rayos.desde.map((p, i) => {
    const desde = puntoEnPantalla(p, zoom);
    const llegada = { x: nube.x + (n > 1 ? (i / (n - 1) - 0.5) * 150 : 0), y: nube.y + 60 };
    const curva = curvaDelRayo(desde, llegada);
    const t = ((frame + (i * VUELTA) / n) % VUELTA) / VUELTA;
    const d = `M ${curva[0].x} ${curva[0].y} C ${curva[1].x} ${curva[1].y} ${curva[2].x} ${curva[2].y} ${curva[3].x} ${curva[3].y}`;
    return { d, curva, t, desde };
  });
  // Cuánto se enciende la nube: según la fotito que esté más cerca de llegar.
  const llegando = Math.max(0, ...cables.map((c) => (c.t > 0.86 ? (c.t - 0.86) / 0.14 : 0)));
  // Un rayo en zigzag cada segundo y medio, sobre un cable distinto cada vez, durante 4 cuadros.
  const chispa = frame % 45 < 4 ? cables[Math.floor(frame / 45) % n] : null;
  const zigzag = chispa
    ? Array.from({ length: 13 }, (_, k) => {
        const q = puntoEnCurva(chispa.curva, k / 12);
        const lado =
          k === 0 || k === 12
            ? 0
            : (Math.sin(k * 12.9898 + Math.floor(frame / 45) * 78.233) > 0 ? 1 : -1) * (10 + (k % 3) * 6);
        return `${q.x + lado},${q.y}`;
      }).join(" ")
    : null;
  const latido = 1 + 0.03 * Math.sin(frame / 6) + 0.06 * llegando;
  return (
    <AbsoluteFill style={{ opacity: aparece }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="brillo-rayo" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="7" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {cables.map((c, i) => (
          <g key={i}>
            <path
              d={c.d}
              fill="none"
              stroke={acento}
              strokeOpacity={0.45}
              strokeWidth={10}
              filter="url(#brillo-rayo)"
            />
            <path d={c.d} fill="none" stroke="#ffffff" strokeOpacity={0.8} strokeWidth={3} />
            <path
              d={c.d}
              pathLength={1000}
              fill="none"
              stroke="#bfe0ff"
              strokeWidth={8}
              strokeLinecap="round"
              strokeDasharray="150 1000"
              strokeDashoffset={150 - c.t * 1150}
              filter="url(#brillo-rayo)"
            />
            <circle
              cx={c.desde.x}
              cy={c.desde.y}
              r={14 + 4 * Math.sin(frame / 5 + i)}
              fill="#ffffff"
              fillOpacity={0.55}
              filter="url(#brillo-rayo)"
            />
          </g>
        ))}
        {zigzag && (
          <polyline
            points={zigzag}
            fill="none"
            stroke="#ffffff"
            strokeWidth={4}
            strokeLinejoin="round"
            filter="url(#brillo-rayo)"
          />
        )}
        {cables.map((c, i) => {
          if (c.t > 0.9) return null;
          const q = puntoEnCurva(c.curva, c.t);
          return (
            <g key={`f${i}`} transform={`translate(${q.x} ${q.y})`} filter="url(#brillo-rayo)">
              <rect
                x={-17}
                y={-14}
                width={34}
                height={28}
                rx={6}
                fill="#ffffff"
                stroke={acento}
                strokeWidth={3}
              />
              <path d="M -11 9 L -3 -1 L 3 5 L 7 1 L 12 9 Z" fill={acento} />
              <circle cx={7} cy={-6} r={3.5} fill="#ffb703" />
            </g>
          );
        })}
        {conNube && (
          <g transform={`translate(${nube.x} ${nube.y}) scale(${latido})`}>
            <path
              d={NUBE}
              fill={acento}
              fillOpacity={0.35 + 0.4 * llegando}
              filter="url(#brillo-rayo)"
              transform="scale(1.12)"
            />
            <path d={NUBE} fill="#ffffff" stroke={acento} strokeWidth={7} />
            <path
              d="M -30 10 L -30 35 M -30 10 L -45 25 M -30 10 L -15 25"
              stroke={acento}
              strokeWidth={8}
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M 30 10 L 30 35 M 30 10 L 15 25 M 30 10 L 45 25"
              stroke={acento}
              strokeWidth={8}
              strokeLinecap="round"
              fill="none"
            />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

/** El fondo de la paleta: degradado y un dibujo suave (puntos o líneas) que se desliza despacio. */
const FondoDePaleta: React.FC<{ paleta: NonNullable<PropsPublicidad["paleta"]> }> = ({ paleta }) => {
  const frame = useCurrentFrame();
  const corre = (frame * 0.4) % 60;
  const dibujo =
    paleta.patron === "puntos"
      ? {
          backgroundImage: "radial-gradient(rgba(255,255,255,0.10) 2px, transparent 2.5px)",
          backgroundSize: "60px 60px",
        }
      : paleta.patron === "lineas"
        ? {
            backgroundImage:
              "repeating-linear-gradient(135deg, rgba(255,255,255,0.06) 0 2px, transparent 2px 38px)",
            backgroundSize: "60px 60px",
          }
        : null;
  return (
    <>
      <AbsoluteFill
        style={{ background: `linear-gradient(165deg, ${paleta.fondo[0]} 0%, ${paleta.fondo[1]} 100%)` }}
      />
      {dibujo && <AbsoluteFill style={{ ...dibujo, backgroundPosition: `${corre}px ${corre}px` }} />}
    </>
  );
};

/**
 * La portada: la etiqueta arriba a la derecha y el título en una o dos líneas grandes (la segunda en el
 * color de la marca), quietos desde el cuadro 0 para que la miniatura de WhatsApp los muestre completos;
 * al llegar `hastaMs` suben y se van.
 */
const Portada: React.FC<{
  portada: NonNullable<PropsPublicidad["portada"]>;
  acento: string;
  /** La etiqueta de arriba (vacía si hay una etiqueta fija en la esquina). */
  etiqueta: string;
}> = ({ portada, acento, etiqueta }) => {
  const frame = useCurrentFrame();
  const sale = interpolate(frame, [f(portada.hastaMs), f(portada.hastaMs) + SALIDA_PORTADA_CUADROS], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{ opacity: 1 - sale, transform: `translateY(${-160 * sale}px)` }}>
      {etiqueta && (
        <div
          style={{
            position: "absolute",
            right: 40,
            top: 64,
            background: "#fff",
            color: "#111",
            fontSize: 44,
            padding: "6px 22px",
            borderRadius: 999,
            transform: "rotate(3deg)",
            boxShadow: "0 8px 22px rgba(0,0,0,0.4)",
          }}
        >
          {etiqueta}
        </div>
      )}
      <div
        style={{
          position: "absolute",
          top: 170,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
        }}
      >
        {portada.lineas.map((l, i) => (
          <div
            key={l}
            style={{
              fontSize: 116,
              lineHeight: 1.02,
              padding: "4px 30px",
              borderRadius: 18,
              color: i === 1 ? textoSobre(acento) : "#fff",
              background: i === 1 ? acento : "transparent",
              textShadow: i === 1 ? undefined : sombra,
              transform: `rotate(${i === 1 ? -2 : 0}deg)`,
              boxShadow: i === 1 ? "0 12px 30px rgba(0,0,0,0.45)" : undefined,
            }}
          >
            {l}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** El texto grande del momento, en la caja del color de la marca: entra con un rebote. */
const TextoGrande: React.FC<{ texto: string; acento: string; quieto?: boolean }> = ({
  texto,
  acento,
  quieto = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // `quieto`: el primer cuadro es la miniatura de WhatsApp; el título ya está completo desde ahí.
  const s = quieto ? 1 : spring({ frame, fps, config: { damping: 11, stiffness: 170 } });
  const tamano = Math.max(64, Math.min(118, Math.floor(1700 / Math.max(1, texto.length * 1.05))));
  return (
    <AbsoluteFill
      style={{ top: Z.texto.y, height: Z.texto.alto, alignItems: "center", justifyContent: "center" }}
    >
      <div
        style={{
          transform: `scale(${0.6 + 0.4 * s}) rotate(${(1 - s) * -4}deg)`,
          background: acento,
          color: textoSobre(acento),
          fontSize: tamano,
          lineHeight: 1.05,
          padding: "10px 34px",
          borderRadius: 18,
          textAlign: "center",
          maxWidth: 980,
          boxShadow: "0 12px 30px rgba(0,0,0,0.45)",
        }}
      >
        {texto}
      </div>
    </AbsoluteFill>
  );
};

/**
 * La etiqueta fija de la esquina de arriba a la derecha («14 DÍAS GRATIS · SIN TARJETA»), como la de la
 * portada: blanca, un poco girada y quieta desde el cuadro 0 (sale en la miniatura). En renglones, para que
 * quepa en la esquina sin chocar con la nube del centro.
 */
const EtiquetaFija: React.FC<{ texto: string }> = ({ texto }) => {
  const lineas = lineasDeEtiqueta(texto);
  return (
    <div
      style={{
        position: "absolute",
        right: 34,
        top: 48,
        background: "#fff",
        color: "#111",
        fontSize: lineas.length > 1 ? 40 : 44,
        lineHeight: 1.08,
        padding: lineas.length > 1 ? "10px 24px" : "6px 22px",
        borderRadius: lineas.length > 1 ? 24 : 999,
        transform: "rotate(3deg)",
        boxShadow: "0 8px 22px rgba(0,0,0,0.4)",
        textAlign: "center",
      }}
    >
      {lineas.map((l) => (
        <div key={l}>{l}</div>
      ))}
    </div>
  );
};

/** Los íconos de la ficha, dibujados en blanco sobre el círculo del color de la marca. */
const IconoDeFicha: React.FC<{ icono: IconoFicha }> = ({ icono }) => {
  const trazo = {
    stroke: "#fff",
    strokeWidth: 6,
    fill: "none",
    strokeLinecap: "round",
    strokeLinejoin: "round",
  } as const;
  return (
    <svg width={56} height={56} viewBox="0 0 56 56">
      {icono === "servidor" && (
        <>
          {[6, 21, 36].map((y) => (
            <g key={y}>
              <rect x={7} y={y} width={42} height={13} rx={3} {...trazo} strokeWidth={4.5} />
              <circle cx={15} cy={y + 6.5} r={2.6} fill="#fff" />
              <path d={`M 26 ${y + 6.5} H 41`} {...trazo} strokeWidth={4} />
            </g>
          ))}
        </>
      )}
      {icono === "candado" && (
        <>
          <path d="M 17 25 V 18 A 11 11 0 0 1 39 18 V 25" {...trazo} />
          <rect x={10} y={25} width={36} height={25} rx={5} fill="#fff" />
          <circle cx={28} cy={36} r={3.6} fill="#0b1b4d" />
          <path d="M 28 37 V 43" stroke="#0b1b4d" strokeWidth={4} strokeLinecap="round" />
        </>
      )}
      {icono === "escudo" && (
        <>
          <path d="M 28 5 L 47 12 V 27 C 47 39 39 47 28 51 C 17 47 9 39 9 27 V 12 Z" {...trazo} />
          <path d="M 19 28 L 26 35 L 38 22" {...trazo} />
        </>
      )}
      {icono === "nube" && (
        <path
          d="M 16 42 C 7 42 7 30 15 29 C 14 19 26 15 31 22 C 35 14 49 17 47 28 C 54 29 54 42 45 42 Z"
          {...trazo}
        />
      )}
    </svg>
  );
};

/**
 * La ficha de un momento arriba, en la franja del texto grande: una tarjeta blanca con el borde de la marca
 * y un dato por renglón, cada uno con su ícono y en una sola línea (sin partir «AES-256»); entran uno tras
 * otro con un rebote y ya opacos.
 */
const Ficha: React.FC<{ datos: Tramo["ficha"]; acento: string }> = ({ datos, acento }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 13, stiffness: 170 } });
  const pocos = datos.length <= 2;
  const circulo = pocos ? 92 : 72;
  return (
    <AbsoluteFill style={{ top: Z.texto.y - 25, alignItems: "center" }}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 10,
          background: "#fff",
          border: `6px solid ${acento}`,
          borderRadius: 30,
          padding: "16px 34px 16px 22px",
          maxWidth: 980,
          boxShadow: "0 16px 40px rgba(0,0,0,0.45)",
          transform: `scale(${0.82 + 0.18 * s})`,
        }}
      >
        {datos.map((d, k) => {
          // El primero entra con la tarjeta (nunca se ve vacía); el siguiente, un momento después.
          const sk = spring({ frame: frame - k * 6, fps, config: { damping: 12, stiffness: 190 } });
          return (
            <div
              key={d.texto}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 18,
                opacity: Math.min(1, Math.max(0, sk * 2.5)),
                transform: `translateX(${(1 - sk) * -40}px)`,
              }}
            >
              <div
                style={{
                  width: circulo,
                  height: circulo,
                  flexShrink: 0,
                  borderRadius: "50%",
                  background: d.icono ? acento : "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: `scale(${circulo / 92})`,
                }}
              >
                {d.icono && <IconoDeFicha icono={d.icono} />}
              </div>
              <div
                style={{
                  color: "#0b1b4d",
                  fontSize: pocos ? 58 : 46,
                  lineHeight: 1.05,
                  whiteSpace: "nowrap",
                  textTransform: "uppercase",
                }}
              >
                {d.texto}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/**
 * La insignia oficial de la tienda en el cierre, tal cual (sin sombra, sin brillo, sin cambiarle nada: son
 * las reglas de Google Play), con su aire alrededor; entra subiendo un poco después de la primera línea.
 */
const Insignia: React.FC<{ insignia: NonNullable<PropsPublicidad["cierre"]["insignia"]> }> = ({
  insignia,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - 9, fps, config: { damping: 14 } });
  const m = medidasDeInsignia(insignia);
  return (
    <Img
      src={staticFile(insignia.imagen)}
      style={{
        position: "relative",
        width: m.ancho,
        height: m.alto,
        marginTop: m.aire - 30,
        marginBottom: m.aire - 30,
        opacity: Math.min(1, Math.max(0, s)),
        transform: `translateY(${(1 - s) * 30}px)`,
      }}
    />
  );
};

/** Las etiquetas (lo que se puede encender, por ejemplo): cada una entra cuando se dice. */
const Etiquetas: React.FC<{ chips: { texto: string; inicioMs: number }[]; desdeMs: number }> = ({
  chips,
  desdeMs,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill
      style={{
        top: Z.texto.y - 20,
        height: Z.texto.alto + 40,
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 14,
        alignContent: "center",
        justifyContent: "center",
        padding: "0 50px",
      }}
    >
      {chips.map((c) => {
        const entra = f(c.inicioMs - desdeMs);
        const s = spring({ frame: frame - entra, fps, config: { damping: 12, stiffness: 190 } });
        if (frame < entra) return null;
        return (
          <div
            key={c.texto}
            style={{
              transform: `scale(${0.4 + 0.6 * s})`,
              background: "#fff",
              color: "#111",
              fontSize: 54,
              padding: "6px 22px",
              borderRadius: 999,
              boxShadow: "0 8px 22px rgba(0,0,0,0.4)",
            }}
          >
            {c.texto}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * La tarjeta final: el logo grande y las líneas de contacto, sobre blanco. Sin logo (un anuncio que
 * todavía no dice la marca), las líneas van al centro y una flecha late hacia abajo, donde está el botón
 * del anuncio: «toca aquí abajo y llena el formulario». Con paleta, el fondo oscuro es el de su paleta.
 */
const Cierre: React.FC<{
  logo: string;
  lineas: string[];
  acento: string;
  oscuro: boolean;
  paleta: PropsPublicidad["paleta"];
  /** El producto debajo de las líneas. */
  imagen?: string | null;
  /** La insignia de la tienda debajo de la primera línea (y su línea legal abajo). */
  insignia?: PropsPublicidad["cierre"]["insignia"];
}> = ({ logo, lineas, acento, oscuro, paleta, imagen = null, insignia = null }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 13, stiffness: 140 } });
  const fondoOscuro = paleta
    ? `radial-gradient(circle at 50% 30%, ${acento}40 0%, ${paleta.fondo[0]} 50%, ${paleta.fondo[1]} 100%)`
    : `radial-gradient(circle at 50% 30%, ${acento}33 0%, #06110b 55%, #030805 100%)`;
  const salto = Math.abs(Math.sin((frame / fps) * Math.PI * 1.6));
  const conFoto = cierreConFoto(paleta);
  return (
    <AbsoluteFill
      style={{
        background: oscuro ? fondoOscuro : "#fff",
        alignItems: "center",
        justifyContent: logo ? undefined : "center",
        paddingTop: logo ? 130 : 0,
        paddingBottom: logo ? 0 : 260,
        opacity: Math.min(1, frame / 6),
      }}
    >
      {/* Con foto de fondo, el cierre la conserva (con un brillo del color de la marca detrás del logo). */}
      {conFoto && paleta?.foto && (
        <>
          <FotoDeFondo paleta={paleta} foto={paleta.foto} acento={acento} conNube={false} />
          <AbsoluteFill
            style={{ background: `radial-gradient(circle at 50% 28%, ${acento}55 0%, rgba(0,0,0,0) 52%)` }}
          />
        </>
      )}
      {logo && (
        <>
          <Img
            src={staticFile(logo)}
            style={{ position: "relative", width: 920, transform: `scale(${0.7 + 0.3 * s})` }}
          />
          <div style={{ height: 50 }} />
        </>
      )}
      {lineas.map((l, i) => {
        const si = spring({ frame: frame - 6 - i * 5, fps, config: { damping: 12 } });
        return (
          <Fragment key={l}>
            {i === 1 && insignia && <Insignia insignia={insignia} />}
            <div
              style={{
                // Encima de la foto de fondo (si la hay): lo posicionado se pinta en el orden del documento.
                position: "relative",
                transform: `translateY(${(1 - si) * 40}px)`,
                opacity: si,
                fontSize: i === 0 ? (logo ? 92 : 118) : logo ? 60 : 72,
                color: i === 0 ? (conFoto ? "#fff" : acento) : oscuro ? "#fff" : "#111",
                // Sobre la oficina clara (tema claro con foto), la letra oscura lleva un halo blanco para leerse.
                textShadow:
                  conFoto && !oscuro && i > 0
                    ? "0 0 18px rgba(255,255,255,0.95), 0 0 6px rgba(255,255,255,0.95)"
                    : undefined,
                marginTop: 18,
                textAlign: "center",
                padding: "0 40px",
                // Sobre la foto de fondo, la dirección del color de la marca no se leía (Kipuu v2, 5 nov 2026):
                // va en una píldora del color de la marca, con letra blanca.
                ...(i === 0 && conFoto
                  ? {
                      background: acento,
                      borderRadius: 26,
                      padding: "8px 44px",
                      boxShadow: "0 14px 40px rgba(0,0,0,0.45)",
                    }
                  : {}),
              }}
            >
              {l}
            </div>
            {i === 0 && lineas.length === 1 && insignia && <Insignia insignia={insignia} />}
          </Fragment>
        );
      })}
      {lineas.length === 0 && insignia && <Insignia insignia={insignia} />}
      {imagen && (
        <Img
          src={staticFile(imagen)}
          style={{
            position: "relative",
            marginTop: insignia ? 30 : 50,
            width: 900,
            // Con la insignia de la tienda, el producto va más bajo para que el cierre quepa entero.
            height: insignia ? 600 : 820,
            objectFit: "contain",
            transform: `scale(${0.8 + 0.2 * spring({ frame: frame - 10, fps, config: { damping: 13 } })}) translateY(${-8 * Math.sin(frame / 18)}px)`,
            filter: "drop-shadow(0 30px 40px rgba(0,0,0,0.25))",
          }}
        />
      )}
      {insignia?.legal && (
        <div
          style={{
            position: "absolute",
            left: 60,
            right: 60,
            bottom: 34,
            textAlign: "center",
            fontFamily: "Helvetica, Arial, sans-serif",
            fontSize: 24,
            color: oscuro || conFoto ? "rgba(255,255,255,0.92)" : "#333",
            textShadow: oscuro || conFoto ? "0 1px 6px rgba(0,0,0,0.8)" : undefined,
            opacity: Math.min(1, Math.max(0, (frame - 12) / 8)),
          }}
        >
          {insignia.legal}
        </div>
      )}
      {!logo && (
        <svg
          width={200}
          height={240}
          viewBox="0 0 200 240"
          style={{
            position: "absolute",
            bottom: 300 - 40 * salto,
            left: 440,
            opacity: Math.min(1, Math.max(0, (frame - 16) / 8)),
            filter: `drop-shadow(0 0 24px ${acento})`,
          }}
        >
          <path d="M100 10 V170" stroke={acento} strokeWidth={30} strokeLinecap="round" />
          <path
            d="M30 120 L100 200 L170 120"
            stroke={acento}
            strokeWidth={30}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      )}
    </AbsoluteFill>
  );
};

export const Publicidad: React.FC<PropsPublicidad> = (p) => {
  const frame = useCurrentFrame();
  const ms = (frame / FPS) * 1000;
  const sub = p.subtitulos.find((s) => ms >= s.inicioMs && ms < s.finMs);
  const enCierre = ms >= p.cierre.inicioMs;
  const oscuro = p.tema === "oscuro";
  const pantalla = p.diseno === "pantalla";
  const telefono = p.diseno === "telefono";
  const pizarra = p.diseno === "pizarra";
  // Cada tramo con imagen abre una tarjeta; dura hasta la próxima imagen, un tramo «sin tarjeta» o el cierre.
  const cortes = p.tramos.filter((t) => t.imagen || t.sinTarjeta);
  const imagenes = p.tramos.filter((t) => t.imagen);
  const actual = [...imagenes].reverse().find((t) => t.inicioMs <= ms) ?? imagenes[0];
  const aparicion = p.apariciones.find((a) => ms >= a.inicioMs && ms < a.finMs) ?? null;
  const conPersona = aparicion !== null || (p.avatar !== null && p.apariciones.length === 0);
  const vistaActual = aparicion ? vistaPersonaEn(p.tramos, aparicion.encuadre, ms) : null;
  // Diseño «pizarra»: el teléfono sigue a la persona (del otro lado) y cruza deslizándose al cambiar.
  const tel = (() => {
    if (!pizarra) return null;
    // La caja del teléfono en un instante: al lado de la persona grande (más chico) o la de siempre.
    const cajaEn = (t: number) => {
      const a = p.apariciones.find((x) => t >= x.inicioMs && t < x.finMs);
      if (a?.entera) return telefonoJuntoAGrande(a);
      const l = ladoDelTelefonoEn(p.apariciones, t);
      return { ...telefonoPizarra(l.lado), escala: 1 };
    };
    // Desde el último cambio (entrada o salida de alguien), el teléfono se desliza y cambia de tamaño en 450 ms.
    const marcas = [...new Set(p.apariciones.flatMap((a) => [a.inicioMs, a.finMs]))].filter((m) => m <= ms);
    const ultima = marcas.length ? Math.max(...marcas) : 0;
    const desde = cajaEn(ultima - 1);
    const hasta = cajaEn(ms);
    const t = interpolate(ms - ultima, [0, 450], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
    const mezcla = (u: number, v: number) => u + (v - u) * t;
    return {
      x: mezcla(desde.x, hasta.x),
      y: mezcla(desde.y, hasta.y),
      ancho: mezcla(desde.ancho, hasta.ancho),
      alto: mezcla(desde.alto, hasta.alto),
      escala: mezcla(desde.escala, hasta.escala),
    };
  })();
  const subtitulosEn = tel
    ? aparicion
      ? {
          left: Math.max(20, tel.x - 40),
          right: Math.max(20, 1080 - tel.x - tel.ancho - 40),
          top: Z.pizarra.subtitulos,
        }
      : { left: 60, right: 60, top: Z.pizarra.subtitulos }
    : pantalla
      ? subtitulosEnPantalla(vistaActual)
      : telefono
        ? aparicion?.encuadre === "medio"
          ? { left: Z.subtitulos.izquierda, right: 40, top: Z.telefono.subtitulos }
          : { left: 60, right: 60, top: Z.telefono.subtitulos }
        : aparicion?.encuadre === "cuerpo"
          ? { left: 60, right: 60, top: Z.subtitulosCuerpo.y }
          : conPersona
            ? { left: Z.subtitulos.izquierda, right: Z.subtitulos.derecha, top: Z.subtitulos.y }
            : { left: 80, right: 80, top: Z.subtitulos.y };
  return (
    <AbsoluteFill style={{ backgroundColor: oscuro ? "#050b07" : "#0b0b0b", fontFamily }}>
      {/* Fondo con la armonía propia del video: degradado de su paleta y su dibujo. */}
      {p.paleta &&
        (p.paleta.foto ? (
          <FotoDeFondo paleta={p.paleta} foto={p.paleta.foto} acento={p.acento} />
        ) : (
          <FondoDePaleta paleta={p.paleta} />
        ))}
      {/* Fondo: la misma foto difuminada y oscura (nunca un clip ajeno, C-FONDO-2). Con foto de fondo, no. */}
      {actual?.imagen && !pizarra && !p.paleta?.foto && (
        <AbsoluteFill
          style={{
            filter: "blur(28px) brightness(0.45)",
            transform: "scale(1.2)",
            opacity: p.paleta ? 0.28 : 1,
          }}
        >
          <Img
            src={staticFile(actual.imagen)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>
      )}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${p.acento}55 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.6) 100%)`,
        }}
      />
      {/* Diseño «pizarra»: un foco de luz detrás del teléfono y el teléfono con la captura de cada momento. */}
      {tel && !enCierre && (
        <>
          <AbsoluteFill
            style={{
              background: `radial-gradient(circle at ${tel.x + tel.ancho / 2}px ${tel.y + tel.alto / 2}px, ${p.acento}40 0%, rgba(0,0,0,0) 46%)`,
            }}
          />
          <TelefonoPizarra
            x={tel.x}
            y={tel.y}
            escala={tel.escala}
            tramo={actual ?? null}
            cuadros={(() => {
              if (!actual || actual.inicioMs === 0) return null;
              const i = imagenes.indexOf(actual);
              const previa = imagenes[i - 1];
              return previa?.imagen === actual.imagen ? null : frame - f(actual.inicioMs);
            })()}
            cuadrosFoto={actual ? frame - f(inicioDeLaImagen(imagenes, actual)) : 0}
            cuadrosMomento={(() => {
              const m = [...p.tramos].reverse().find((t) => t.inicioMs <= ms);
              return m && m === actual ? frame - f(m.inicioMs) : actual ? frame - f(actual.inicioMs) : 0;
            })()}
            acento={p.acento}
          />
        </>
      )}
      {/* La foto de cada momento, una detrás de otra. */}
      {cortes.map((t, i) => {
        if (!t.imagen || pizarra) return null;
        const siguiente = cortes[i + 1];
        const desde = f(t.inicioMs);
        const hasta = siguiente ? f(siguiente.inicioMs) : f(p.cierre.inicioMs);
        if (hasta <= desde) return null;
        const anterior = cortes[i - 1] ?? null;
        return (
          <Sequence key={`img-${i}`} from={desde} durationInFrames={hasta - desde} layout="none">
            <Tarjeta
              tramo={t}
              anterior={anterior?.imagen ? anterior : null}
              duracion={hasta - desde}
              indice={i}
              acento={p.acento}
              fondo={oscuro ? "#0b120e" : "#fff"}
              completa={pantalla}
              telefono={telefono}
              opaca={p.tarjetaOpaca}
            />
          </Sequence>
        );
      })}
      {/* Diseño «pantalla»: sombras arriba y abajo para leer el texto y ver a la persona sobre la captura. */}
      {pantalla && (
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 66%, rgba(0,0,0,0.78) 100%)",
          }}
        />
      )}
      {/* El texto grande o las etiquetas de cada momento. */}
      {p.tramos.map((t, i) => {
        if (!t.texto && !t.chips.length && !t.cifra && !t.ficha.length) return null;
        // Mientras la portada está o se va, el texto espera: si no, se ve un título fantasma detrás.
        const entraMs = entradaTrasPortada(t.inicioMs, p.portada);
        const desde = f(entraMs);
        const hasta = Math.min(f(t.finMs), f(p.cierre.inicioMs));
        if (hasta <= desde) return null;
        return (
          <Sequence key={`txt-${i}`} from={desde} durationInFrames={hasta - desde} layout="none">
            {t.cifra ? (
              <Cifra cifra={t.cifra} acento={p.acento} />
            ) : t.chips.length ? (
              <Etiquetas chips={t.chips} desdeMs={entraMs} />
            ) : t.ficha.length ? (
              <Ficha datos={t.ficha} acento={p.acento} />
            ) : (
              <TextoGrande texto={t.texto ?? ""} acento={p.acento} quieto={entraMs === 0} />
            )}
          </Sequence>
        );
      })}
      {/* Logo fijo arriba a la izquierda (fuera del cierre); sin logo, nada. */}
      {!enCierre && p.logo && (
        <div
          style={{
            position: "absolute",
            left: Z.logo.x,
            top: Z.logo.y,
            height: Z.logo.alto,
            background: oscuro ? "rgba(4,10,7,0.88)" : "rgba(255,255,255,0.95)",
            border: oscuro ? `2px solid ${p.acento}88` : undefined,
            borderRadius: 18,
            padding: "10px 18px",
            boxShadow: "0 8px 22px rgba(0,0,0,0.35)",
          }}
        >
          <Img src={staticFile(p.logo)} style={{ height: Z.logo.alto - 20 }} />
        </div>
      )}
      {/* La etiqueta fija de la esquina, todo el anuncio menos el cierre (que ya la dice, con el logo grande ahí). */}
      {!enCierre && p.etiquetaFija && <EtiquetaFija texto={p.etiquetaFija} />}
      {/* Tarjeta final con el logo. */}
      <Sequence from={f(p.cierre.inicioMs)} layout="none">
        <Cierre
          logo={p.logo}
          lineas={p.cierre.lineas}
          acento={p.acento}
          oscuro={oscuro}
          paleta={p.paleta}
          imagen={p.cierre.imagen}
          insignia={p.cierre.insignia}
        />
      </Sequence>
      {/* La persona por tramos (medio cuerpo o cuerpo completo); fuera del cierre. */}
      {p.apariciones.map((a, i) => {
        const desde = f(a.inicioMs);
        const hasta = Math.min(f(a.finMs), f(p.cierre.inicioMs));
        if (hasta <= desde) return null;
        const previa = p.apariciones[i - 1];
        const seguida =
          previa !== undefined && previa.encuadre === a.encuadre && Math.abs(previa.finMs - a.inicioMs) < 60;
        return (
          <Sequence key={`persona-${i}`} from={desde} durationInFrames={hasta - desde} layout="none">
            {pizarra ? (
              <PersonaEnPizarra
                a={a}
                entra={
                  !(
                    previa !== undefined &&
                    Math.abs(previa.finMs - a.inicioMs) < 60 &&
                    previa.lado === a.lado &&
                    previa.encuadre === a.encuadre &&
                    previa.quieta === a.quieta
                  ) && a.inicioMs > 0
                }
                acento={p.acento}
              />
            ) : pantalla ? (
              <PersonaEnPantalla
                a={a}
                vista={vistaPersonaEn(p.tramos, a.encuadre, Math.max(ms, a.inicioMs))}
                desdeAparicionMs={a.inicioMs}
                acento={p.acento}
                sigue={(() => {
                  if (!previa || Math.abs(previa.finMs - a.inicioMs) >= 60) return false;
                  const antes = vistaPersonaEn(p.tramos, previa.encuadre, a.inicioMs - 1);
                  const ahora = vistaPersonaEn(p.tramos, a.encuadre, a.inicioMs);
                  return antes.modo === ahora.modo && antes.lado === ahora.lado;
                })()}
              />
            ) : (
              <Aparicion
                a={a}
                entra={!seguida && a.inicioMs > 0}
                altoMedio={telefono ? Z.telefono.persona : Z.medio.alto}
                modo={p.entradaPersona}
              />
            )}
          </Sequence>
        );
      })}
      {/* La persona con su fondo, en un recuadro del color de la marca (abajo a la izquierda). */}
      {p.apariciones.length === 0 && p.avatar?.recuadro && (
        <div
          style={{
            position: "absolute",
            left:
              Z.recuadro.x +
              interpolate(frame, [0, 10], [-500, 0], {
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.cubic),
              }),
            bottom: Z.recuadro.abajo,
            height: Z.recuadro.alto,
            width: (Z.recuadro.alto * p.avatar.ancho) / p.avatar.alto,
            borderRadius: Z.recuadro.radio,
            border: `${Z.recuadro.borde}px solid ${p.acento}`,
            overflow: "hidden",
            boxShadow: "0 18px 50px rgba(0,0,0,0.45)",
            background: "#000",
          }}
        >
          <OffthreadVideo
            src={staticFile(p.avatar.ruta)}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      )}
      {/* El avatar sin fondo, abajo a la izquierda: habla todo el anuncio. */}
      {p.apariciones.length === 0 && p.avatar && !p.avatar.recuadro && (
        <div
          style={{
            position: "absolute",
            left:
              Z.avatar.x +
              interpolate(frame, [0, 10], [-400, 0], {
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.cubic),
              }),
            bottom: 0,
            height: Z.avatar.alto,
            width: (Z.avatar.alto * p.avatar.ancho) / p.avatar.alto,
          }}
        >
          {p.avatar.video ? (
            <OffthreadVideo
              src={staticFile(p.avatar.ruta)}
              transparent
              muted
              style={{ width: "100%", height: "100%" }}
            />
          ) : (
            <Img
              src={staticFile(p.avatar.ruta)}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          )}
        </div>
      )}
      {/* La portada del primer cuadro: el título grande, quieto desde el cuadro 0. */}
      {p.portada && ms < p.portada.hastaMs + 400 && (
        <Portada
          portada={p.portada}
          acento={p.acento}
          etiqueta={etiquetaDePortada(p.portada, p.etiquetaFija)}
        />
      )}
      {/* Subtítulos al estilo CapCut, encima de todo (también de la persona de cuerpo completo). */}
      {sub && !enCierre && !(p.portada && ms < p.portada.hastaMs) && (
        <div
          style={{
            position: "absolute",
            left: subtitulosEn.left,
            right: subtitulosEn.right,
            top: subtitulosEn.top,
            display: "flex",
            flexWrap: "wrap",
            gap: 14,
            justifyContent: "center",
          }}
        >
          {sub.palabras.map((w, i) =>
            i === sub.resaltada ? (
              <span
                key={i}
                style={{
                  background: p.acento,
                  color: textoSobre(p.acento),
                  fontSize: 76,
                  padding: "0 14px",
                  borderRadius: 10,
                }}
              >
                {w}
              </span>
            ) : (
              <span key={i} style={{ color: "#fff", fontSize: 76, textShadow: sombra }}>
                {w}
              </span>
            ),
          )}
        </div>
      )}
      {/* Sonido: la voz, la música bajita (sube al final) y un golpe en cada cambio de imagen. */}
      <Audio src={staticFile(p.audio)} />
      {p.musica && (
        <Audio
          src={staticFile(p.musica)}
          volume={(fr) => {
            const t = (fr / FPS) * 1000;
            const base = t >= p.cierre.inicioMs ? 0.35 : p.musicaVolumen;
            const entrada = Math.min(1, t / 800);
            const salida = Math.min(1, Math.max(0, (p.duracionMs - t) / 900));
            return base * entrada * salida;
          }}
        />
      )}
      {p.tramos.map((t, i) => {
        // Cada cambio de imagen suena (un corte); el tramo con su propio efecto suena con ese.
        if (i === 0 && !t.sonido) return null;
        const sfx = t.sonido ?? (t.imagen ? p.sfx.cortes[i % Math.max(1, p.sfx.cortes.length)] : undefined);
        return sfx ? (
          <Sequence
            key={`sfx-${i}`}
            from={Math.max(0, f(t.inicioMs) - 2)}
            durationInFrames={30}
            layout="none"
          >
            <Audio src={staticFile(sfx)} volume={t.sonido ? 0.5 : 0.35} />
          </Sequence>
        ) : null;
      })}
      {p.efectos.map((e, i) => {
        const largo = e.hastaMs === null ? undefined : Math.max(1, f(e.hastaMs - e.desdeMs));
        return (
          <Sequence key={`efecto-${i}`} from={f(e.desdeMs)} durationInFrames={largo} layout="none">
            <Audio
              src={staticFile(e.ruta)}
              volume={(fr) => {
                const entra = Math.min(1, fr / 8);
                const sale = largo === undefined ? 1 : Math.min(1, Math.max(0, (largo - fr) / 10));
                return e.volumen * entra * sale;
              }}
            />
          </Sequence>
        );
      })}
      {p.sfx.final && (
        <Sequence from={f(p.cierre.inicioMs)} durationInFrames={45} layout="none">
          <Audio src={staticFile(p.sfx.final)} volume={0.5} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
