import { Composition } from "remotion";
import { Portada } from "./Portada";
import {
  duracionEnFrames,
  esquemaPortada,
  esquemaPropsVideo,
  FPS,
  framesDe,
  type PropsPortada,
  type PropsVideo,
} from "./props";
import { Miniatura } from "./Miniatura";
import { Cancion } from "./Cancion";
import { TechExplainer } from "./TechExplainer";
import { Monigotes, esquemaMonigotes, type PropsMonigotes } from "./Monigotes";
import { Publicidad, esquemaPublicidad, type PropsPublicidad } from "./Publicidad";
import { Campana, type PropsCampana } from "./Campana";
import { Explicador, type PropsExplicador } from "./Explicador";
import { FPS_BLOQUES, TutorialBloques, type PropsTutorialBloques } from "./TutorialBloques";

// Formato «Tutorial en bloques» (docs/TUTORIAL-BLOQUES.md): el plan entero llega en las props.
const tutorialVacio: PropsTutorialBloques = {
  medir: false,
  plan: {
    duracion: 3,
    colores: { marca: "#F20D20", oscuro: "#101010", exito: "#14A44D", resalte: "#FFD400" },
    coloresCaptura: {},
    palabras: [],
    sinSubtitulos: [],
    portada: { hasta: 0, etiqueta: "", lineas: [], logo: "", remate: "", sello: { t: 99, texto: "" } },
    escenas: [],
    progresos: [],
    cierre: {
      desde: 99,
      logo: "",
      titulo: "",
      insignia: "",
      toque: 99,
      remate: { t: 99, texto: "" },
      legal: "",
    },
  },
};

// Formato «Explicador» (docs/EXPLICADOR.md): vertical u horizontal según las props.
const explicadorVacio: PropsExplicador = {
  ancho: 1080,
  alto: 1920,
  duracionMs: 3000,
  acento: "#F20D20",
  oscuro: "#101010",
  logo: "",
  audio: "",
  musica: null,
  musicaVolumen: 0.1,
  musicaSubeMs: 99_000,
  palabras: [],
  momentos: [],
  efectos: [],
};

const publicidadVacia: PropsPublicidad = {
  marca: "",
  acento: "#ff2a2a",
  logo: "",
  tema: "claro",
  diseno: "centro",
  paleta: null,
  portada: null,
  etiquetaFija: null,
  tarjetaOpaca: false,
  entradaPersona: "deslizar",
  avatar: null,
  apariciones: [],
  audio: "",
  musica: null,
  musicaVolumen: 0.13,
  efectos: [],
  duracionMs: 3000,
  tramos: [],
  subtitulos: [],
  cierre: { inicioMs: 3000, lineas: [], imagen: null, insignia: null },
  sfx: { cortes: [], final: null },
};

// Versión de campaña (docs/CAMPANA.md): el tamaño (9:16 o 4:5) llega en las props.
const campanaVacia: PropsCampana = {
  ancho: 1080,
  alto: 1920,
  acento: "#F20D20",
  fondo: ["#140608", "#2a0407"],
  logo: "",
  audio: "",
  musica: null,
  musicaVolumen: { conVoz: 0.08, sinVoz: 0.2, cierre: 0.3 },
  vozTramos: [],
  whoosh: null,
  presentador: { video: "", ancho: 1080, alto: 1920, cara: { x: 540, y: 1100, lado: 700 } },
  completos: [],
  escenas: [],
  subtitulos: [],
  cierre: {
    desdeMs: 2000,
    pasos: "",
    pasosAncho: 1800,
    pasosAlto: 1200,
    insignia: { imagen: "", ancho: 646, alto: 250, legal: "" },
    qr: "",
    qrTexto: [],
  },
  duracionMs: 3000,
};

const monigotesVacio: PropsMonigotes = {
  titulo: ["", ""],
  marca: "",
  acento: "#ff2a2a",
  audio: "",
  duracionMs: 3000,
  escenas: [],
  subtitulos: [],
};

const portadaVacia: PropsPortada = {
  formato: "horizontal",
  sujeto: null,
  fondoFoto: null,
  objeto: null,
  etiqueta: "",
  cifra: "",
  linea: "",
  remate: "",
  chips: [],
  logo: null,
  fondo: ["#d00000", "#14000a"],
  acento: "#ffd60a",
  trama: "puntos",
};

const vacio: PropsVideo = {
  titulo: "Escenia",
  audio: "",
  duracionMs: 3000,
  palabras: [],
  escenas: [
    {
      parte: "gancho",
      inicioMs: 0,
      finMs: 3000,
      textoEnPantalla: "",
      estilo: "clip",
      clip: null,
      foto: null,
      fotos: [],
      recorte: null,
      interludio: false,
      cancion: null,
      fondoFoto: null,
      planos: [],
      diagrama: null,
    },
  ],
  producto: null,
  vozDePrueba: false,
  tema: "tech",
  idioma: "es",
  artista: "",
  estilo: "clasico",
  sfx: { whoosh: [], pop: null, riser: null, ding: null, boom: null, corte: [] },
  musica: null,
  marca: null,
  presentador: null,
  ventana: null,
  portada: null,
  cierre: null,
};

export const Root: React.FC = () => (
  <>
    <Composition
      id="Monigotes"
      component={Monigotes}
      schema={esquemaMonigotes}
      defaultProps={monigotesVacio}
      fps={FPS}
      width={1080}
      height={1920}
      durationInFrames={Math.ceil((monigotesVacio.duracionMs / 1000) * FPS)}
      // Justo lo que dura la voz: sin cola en negro al final (el formato no termina en negro).
      calculateMetadata={({ props }) => ({
        durationInFrames: Math.max(1, Math.ceil((props.duracionMs / 1000) * FPS)),
      })}
    />
    <Composition
      id="Campana"
      component={Campana}
      defaultProps={campanaVacia}
      fps={FPS}
      width={1080}
      height={1920}
      durationInFrames={Math.ceil((campanaVacia.duracionMs / 1000) * FPS)}
      calculateMetadata={({ props }) => ({
        durationInFrames: Math.max(1, Math.ceil((props.duracionMs / 1000) * FPS)),
        width: props.ancho,
        height: props.alto,
      })}
    />
    <Composition
      id="Explicador"
      component={Explicador}
      defaultProps={explicadorVacio}
      fps={FPS}
      width={1080}
      height={1920}
      durationInFrames={90}
      calculateMetadata={({ props }) => ({
        durationInFrames: Math.max(1, Math.ceil((props.duracionMs / 1000) * FPS)),
        width: props.ancho,
        height: props.alto,
      })}
    />
    <Composition
      id="Publicidad"
      component={Publicidad}
      schema={esquemaPublicidad}
      defaultProps={publicidadVacia}
      fps={FPS}
      width={1080}
      height={1920}
      durationInFrames={Math.ceil((publicidadVacia.duracionMs / 1000) * FPS)}
      calculateMetadata={({ props }) => ({
        durationInFrames: Math.max(1, Math.ceil((props.duracionMs / 1000) * FPS)),
      })}
    />
    <Composition
      id="TechExplainer"
      component={TechExplainer}
      schema={esquemaPropsVideo}
      defaultProps={vacio}
      fps={FPS}
      width={1920}
      height={1080}
      durationInFrames={duracionEnFrames(vacio.duracionMs)}
      calculateMetadata={({ props }) => ({ durationInFrames: framesDe(props) })}
    />
    <Composition
      id="MiniDocumental"
      component={TechExplainer}
      schema={esquemaPropsVideo}
      defaultProps={{ ...vacio, tema: "documental" }}
      fps={FPS}
      width={1920}
      height={1080}
      durationInFrames={duracionEnFrames(vacio.duracionMs)}
      calculateMetadata={({ props }) => ({ durationInFrames: framesDe(props) })}
    />
    <Composition
      id="Miniatura"
      component={Miniatura}
      schema={esquemaPropsVideo}
      defaultProps={vacio}
      fps={FPS}
      width={1280}
      height={720}
      durationInFrames={1}
    />
    <Composition
      id="Portada"
      component={Portada}
      schema={esquemaPortada}
      defaultProps={portadaVacia}
      fps={FPS}
      width={1280}
      height={720}
      durationInFrames={1}
    />
    <Composition
      id="PortadaVertical"
      component={Portada}
      schema={esquemaPortada}
      defaultProps={{ ...portadaVacia, formato: "vertical" }}
      fps={FPS}
      width={1080}
      height={1920}
      durationInFrames={1}
    />
    {/* Formato Canción: Richard cantando con su fondo real y un boceto a lápiz por verso (vertical). */}
    <Composition
      id="Cancion"
      component={Cancion}
      schema={esquemaPropsVideo}
      defaultProps={{ ...vacio, estilo: "cancion" }}
      fps={FPS}
      width={1080}
      height={1920}
      durationInFrames={duracionEnFrames(vacio.duracionMs)}
      calculateMetadata={({ props }) => ({ durationInFrames: framesDe(props) })}
    />
    <Composition
      id="TechExplainerShort"
      component={TechExplainer}
      schema={esquemaPropsVideo}
      defaultProps={vacio}
      fps={FPS}
      width={1080}
      height={1920}
      durationInFrames={duracionEnFrames(vacio.duracionMs)}
      calculateMetadata={({ props }) => ({ durationInFrames: framesDe(props) })}
    />
    <Composition
      id="TutorialBloques"
      component={TutorialBloques}
      defaultProps={tutorialVacio}
      fps={FPS_BLOQUES}
      width={1080}
      height={1920}
      durationInFrames={90}
      calculateMetadata={({ props }) => ({
        durationInFrames: Math.max(1, Math.round(props.plan.duracion * FPS_BLOQUES)),
      })}
    />
  </>
);
