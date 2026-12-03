/**
 * Modelo del formulario de presupuesto: opciones de cada paso, precio orientativo (solo para la
 * Central y Analytics, nunca se muestra al cliente) y textos de resumen. No depende de Angular, así que lo pueden usar otras páginas (calculadora).
 */
import { Servicio } from '../datos/catalogo-servicios';
import {
  Rango,
  RUTAS_PRECIO,
  TARIFAS,
  TIPOS_VIVIENDA,
  TipoViviendaId,
  medio,
  rangoNacional,
  rutaPorDestino,
  tamanoRuta,
  textoRango,
  vivienda,
} from '../datos/precios';
import { ETIQUETAS, RUTAS_ZONAS } from '../landing/rutas';

/**
 * Acceso de cada dirección: una sola pregunta con tres respuestas. La planta solo se pide
 * «sin ascensor», que es cuando cambia el trabajo. La calculadora usa los mismos valores.
 */
export type Ascensor = 'ascensor' | 'sin-ascensor' | 'bajo' | '';
/** Formatos antiguos (sesiones guardadas con el formulario de 5 pasos). */
type AscensorAntiguo = 'no' | 'pequeno' | 'grande' | 'no-aplica';
type TipoAntiguo = 'piso' | 'casa' | 'local' | 'trastero' | '';
export type Cuando = 'pronto' | 'semana' | 'mes' | 'fecha' | '';
export type ExtraForm = 'embalaje' | 'montaje' | 'guardamuebles';
/** Cómo quiere que le contactemos: puede marcar una, varias o todas. */
export type Contacto = 'whatsapp' | 'llamada' | 'correo';

export interface EstadoPresupuesto {
  servicio: Servicio | '';
  tamano: string;
  origen: string;
  destino: string;
  accesoOrigen: Ascensor;
  plantaOrigen: string;
  accesoDestino: Ascensor;
  plantaDestino: string;
  cuando: Cuando;
  fecha: string;
  extras: ExtraForm[];
  nombre: string;
  contacto: Contacto[];
  /** Solo las cifras nacionales, sin el prefijo +34. */
  telefono: string;
  email: string;
  notas: string;
}

/**
 * Lo que otra página (o una sesión antigua) puede dejar relleno al abrir el formulario.
 * La calculadora envía `ascensorOrigen`/`ascensorDestino`; `adaptarPrevios` lo traduce.
 */
export type DatosPrevios = Partial<EstadoPresupuesto> & {
  ascensorOrigen?: Ascensor | AscensorAntiguo | '';
  ascensorDestino?: Ascensor | AscensorAntiguo | '';
  tipoOrigen?: TipoAntiguo;
  tipoDestino?: TipoAntiguo;
};

export const estadoVacio = (): EstadoPresupuesto => ({
  servicio: '',
  tamano: '',
  origen: '',
  destino: '',
  accesoOrigen: '',
  plantaOrigen: '',
  accesoDestino: '',
  plantaDestino: '',
  cuando: '',
  fecha: '',
  extras: [],
  nombre: '',
  contacto: [],
  telefono: '',
  email: '',
  notas: '',
});

/* ----------------------------- Paso 2: tamaño ----------------------------- */

export interface OpcionTamano {
  id: string;
  nombre: string;
}

const TAMANOS_VIVIENDA: OpcionTamano[] = TIPOS_VIVIENDA.map((t) => ({ id: t.id, nombre: t.corto }));
const NO_LO_SE: OpcionTamano = { id: 'no-lo-se', nombre: 'No lo sé' };

const TAMANOS_PORTES: OpcionTamano[] = [
  { id: 'muebles-1-3', nombre: '1-3 muebles' },
  { id: 'muebles-4-10', nombre: '4-10 muebles' },
  { id: 'furgoneta-llena', nombre: 'Furgoneta llena' },
];

/** Puestos de oficina: [mínimo, máximo] de cada opción (null: sin máximo). */
const PUESTOS: Record<string, [number, number | null]> = {
  'puestos-1-5': [1, 5],
  'puestos-6-15': [6, 15],
  'puestos-16-30': [16, 30],
  'puestos-31': [31, null],
};

const TAMANOS_OFICINA: OpcionTamano[] = [
  { id: 'puestos-1-5', nombre: 'Hasta 5 puestos' },
  { id: 'puestos-6-15', nombre: '6-15 puestos' },
  { id: 'puestos-16-30', nombre: '16-30 puestos' },
  { id: 'puestos-31', nombre: 'Más de 30 puestos' },
];

export function opcionesTamano(servicio: Servicio | ''): OpcionTamano[] {
  switch (servicio) {
    case 'Portes o pocos muebles':
      return TAMANOS_PORTES;
    case 'Mudanza de oficina':
      return TAMANOS_OFICINA;
    default:
      return [...TAMANOS_VIVIENDA, NO_LO_SE];
  }
}

export const nombreTamano = (servicio: Servicio | '', id: string): string =>
  opcionesTamano(servicio).find((o) => o.id === id)?.nombre ?? '';

const esVivienda = (id: string): id is TipoViviendaId => TIPOS_VIVIENDA.some((t) => t.id === id);

/* ----------------------------- Precio en vivo ----------------------------- */

export interface PrecioOrientativo {
  /** Frase para el cliente: «Una mudanza así suele costar entre 400 y 750 €». */
  frase: string;
  /** Texto corto para el resumen y para la Central: «400-750 €». */
  texto: string;
  /** Rango en euros, si lo hay. */
  rango: Rango | null;
  /** Valor de la conversión: el punto medio del rango o el precio de partida. */
  valor: number | null;
}

const entre = (r: Rango, unidad = '€') =>
  `entre ${r.min.toLocaleString('es-ES')} y ${r.max.toLocaleString('es-ES')} ${unidad}`;

const a50 = (n: number) => Math.round(n / 50) * 50;

export function precioOrientativo(e: Pick<EstadoPresupuesto, 'servicio' | 'tamano' | 'destino'>): PrecioOrientativo | null {
  const { servicio, tamano } = e;
  if (!servicio || !tamano || tamano === NO_LO_SE.id) return null;

  if (servicio === 'Portes o pocos muebles') {
    if (tamano === 'muebles-1-3') {
      return {
        frase: `Un porte así suele costar desde ${TARIFAS.portes.min} € (furgoneta con conductor y 1 operario, hasta 2 horas).`,
        texto: `desde ${TARIFAS.portes.min} €`,
        rango: null,
        valor: TARIFAS.portes.min,
      };
    }
    const f = TARIFAS.furgonetaHora;
    const o = TARIFAS.operarioHora;
    return {
      frase: `Se calcula por horas: furgoneta con conductor ${f.min}-${f.max} €/h y cada operario extra ${o.min}-${o.max} €/h.`,
      texto: `${f.min}-${f.max} €/h + ${o.min}-${o.max} €/h por operario`,
      rango: null,
      valor: null,
    };
  }

  if (servicio === 'Mudanza de oficina') {
    const [desde, hasta] = PUESTOS[tamano] ?? [0, null];
    const p = TARIFAS.oficinaPuesto;
    if (hasta === null) {
      return { frase: `Una oficina así suele costar ${entre(p)} por puesto de trabajo.`, texto: `${p.min}-${p.max} € por puesto`, rango: null, valor: null };
    }
    const r = { min: a50(desde * p.min), max: a50(hasta * p.max) };
    return { frase: `Una oficina así suele costar ${entre(r)} (${p.min}-${p.max} € por puesto).`, texto: textoRango(r), rango: r, valor: medio(r) };
  }

  if (!esVivienda(tamano)) return null;

  if (servicio === 'Guardamuebles') {
    const g = TARIFAS.guardamueblesMes;
    return { frase: `El guardamuebles suele costar ${entre(g, '€ al mes')}, según el espacio.`, texto: `${g.min}-${g.max} €/mes`, rango: g, valor: medio(g) };
  }

  if (servicio === 'Mudanza nacional') {
    const t = tamanoRuta(tamano);
    const ruta = rutaPorDestino(e.destino);
    if (ruta) {
      const r = ruta.precios[t];
      return { frase: `Una mudanza así de Madrid a ${ruta.destino} suele costar ${entre(r)}.`, texto: textoRango(r), rango: r, valor: medio(r) };
    }
    const r = rangoNacional(t);
    return {
      frase: `A las ciudades más pedidas desde Madrid, una mudanza así suele costar ${entre(r)}.`,
      texto: textoRango(r),
      rango: r,
      valor: medio(r),
    };
  }

  const r = vivienda(tamano).precio;
  return { frase: `Una mudanza así suele costar ${entre(r)}.`, texto: textoRango(r), rango: r, valor: medio(r) };
}

/* ----------------------------- Paso 3: recorrido ----------------------------- */

const DISTRITOS = new Set(['mudanzas-chamberi', 'mudanzas-salamanca', 'mudanzas-retiro', 'mudanzas-carabanchel', 'mudanzas-vallecas', 'mudanzas-tetuan']);

/** Nombre de la zona de una página: «Leganés», «Chamberí (Madrid)». */
export function nombreZona(path: string): string {
  const base = (ETIQUETAS as Record<string, string>)[path]?.replace(/^Mudanzas en (el barrio de )?/, '') ?? '';
  return DISTRITOS.has(path) ? `${base} (Madrid)` : base;
}

/** Sugerencias para origen y destino: Madrid, las zonas con página y los destinos nacionales. */
export const SUGERENCIAS_LUGAR: readonly string[] = [
  'Madrid',
  ...RUTAS_ZONAS.map(nombreZona),
  ...RUTAS_PRECIO.map((r) => r.destino),
];

/** Opciones de la calculadora (no se usan en el formulario). */
export const ASCENSORES: readonly { id: Exclude<Ascensor, ''>; nombre: string }[] = [
  { id: 'ascensor', nombre: 'Hay ascensor' },
  { id: 'sin-ascensor', nombre: 'Sin ascensor' },
  { id: 'bajo', nombre: 'Bajo / casa' },
];

export const PLANTAS: readonly string[] = ['1ª', '2ª', '3ª', '4ª', '5ª', '6ª o más'];

/** Las tres respuestas de acceso del formulario. */
export const ACCESOS_FORM: readonly { id: Exclude<Ascensor, ''>; nombre: string; texto: string }[] = [
  { id: 'ascensor', nombre: 'Con ascensor', texto: 'con ascensor' },
  { id: 'sin-ascensor', nombre: 'Sin ascensor', texto: 'sin ascensor' },
  { id: 'bajo', nombre: 'Bajo o casa', texto: 'bajo o casa' },
];

export const textoAcceso = (a: Ascensor): string => ACCESOS_FORM.find((x) => x.id === a)?.texto ?? '';

/** La planta solo se pregunta cuando no hay ascensor. */
export const preguntaPlanta = (a: Ascensor): boolean => a === 'sin-ascensor';

type Lugar = 'Origen' | 'Destino';

/** Acceso a partir de lo que llegue: el de ahora, el de la calculadora o el del formulario antiguo. */
function accesoDesde(datos: DatosPrevios, lugar: Lugar): Ascensor {
  const actual = datos[`acceso${lugar}`];
  if (actual) return actual;
  const a = datos[`ascensor${lugar}`];
  if (a === 'ascensor' || a === 'pequeno' || a === 'grande') return 'ascensor';
  if (a === 'sin-ascensor' || a === 'no') return 'sin-ascensor';
  if (a === 'bajo' || a === 'no-aplica') return 'bajo';
  return datos[`tipo${lugar}`] === 'casa' ? 'bajo' : '';
}

/** Traduce lo que llega de otras páginas o de una sesión antigua al formato del formulario. */
export function adaptarPrevios(datos: DatosPrevios): Partial<EstadoPresupuesto> {
  const { ascensorOrigen, ascensorDestino, tipoOrigen, tipoDestino, ...resto } = datos;
  const fuera: Partial<EstadoPresupuesto> = { ...resto };
  for (const lugar of ['Origen', 'Destino'] as const) {
    const traido =
      datos[`acceso${lugar}`] !== undefined ||
      datos[`ascensor${lugar}`] !== undefined ||
      datos[`tipo${lugar}`] !== undefined ||
      datos[`planta${lugar}`] !== undefined;
    if (!traido) continue;
    const acceso = accesoDesde(datos, lugar);
    const planta = datos[`planta${lugar}`] ?? '';
    fuera[`acceso${lugar}`] = acceso;
    fuera[`planta${lugar}`] = preguntaPlanta(acceso) && PLANTAS.includes(planta) ? planta : '';
  }
  return fuera;
}

/** El guardamuebles no tiene destino: lo guardamos nosotros. */
export const pideDestino = (servicio: Servicio | '') => servicio !== 'Guardamuebles';

/* ----------------------------- Paso 4: cuándo ----------------------------- */

export const CUANDO: readonly { id: Exclude<Cuando, ''>; nombre: string }[] = [
  { id: 'pronto', nombre: 'Lo antes posible' },
  { id: 'semana', nombre: 'Esta semana' },
  { id: 'mes', nombre: 'Este mes' },
  { id: 'fecha', nombre: 'Tengo fecha' },
];

/** Las que se ofrecen en el formulario: tres bastan («Esta semana» queda para sesiones antiguas). */
export const CUANDO_FORM = CUANDO.filter((c) => c.id !== 'semana');

export const EXTRAS_FORM: readonly { id: ExtraForm; nombre: string }[] = [
  { id: 'embalaje', nombre: 'Necesito embalaje' },
  { id: 'montaje', nombre: 'Desmontar y montar muebles' },
  { id: 'guardamuebles', nombre: 'Guardamuebles' },
];

export const CONTACTO_FORM: readonly { id: Contacto; nombre: string }[] = [
  { id: 'whatsapp', nombre: 'WhatsApp' },
  { id: 'llamada', nombre: 'Llamada' },
  { id: 'correo', nombre: 'Correo' },
];

/** «WhatsApp y llamada» · «WhatsApp, llamada y correo». */
export function textoContacto(contacto: readonly Contacto[]): string {
  const nombres = CONTACTO_FORM.filter((c) => contacto.includes(c.id)).map((c, i) =>
    i === 0 ? c.nombre : c.nombre === 'WhatsApp' ? c.nombre : c.nombre.toLowerCase(),
  );
  return nombres.length > 1
    ? `${nombres.slice(0, -1).join(', ')} y ${nombres[nombres.length - 1]}`
    : (nombres[0] ?? '');
}

/** Teléfono solo si quiere WhatsApp o llamada. */
export const pideTelefono = (c: readonly Contacto[]) => c.includes('whatsapp') || c.includes('llamada');

/* ----------------------------- Validación ----------------------------- */

/** Cifras de un teléfono español sin prefijo. Acepta que peguen «+34» o «0034». */
export function cifrasTelefono(texto: string): string {
  return texto.replace(/\D/g, '').replace(/^(0034|34)(?=\d{9}$)/, '');
}

export function errorTelefono(texto: string): string {
  const c = cifrasTelefono(texto);
  if (!c) return 'Escribe tu teléfono para poder enviarte el presupuesto.';
  if (c.length < 9) return 'Revisa el teléfono: faltan cifras.';
  if (c.length > 9) return 'Revisa el teléfono: sobran cifras.';
  if (!/^[6789]/.test(c)) return 'Revisa el teléfono: debe empezar por 6, 7, 8 o 9.';
  return '';
}

export const telefonoVisible = (texto: string): string => {
  const c = cifrasTelefono(texto);
  return `+34 ${c.slice(0, 3)} ${c.slice(3, 6)} ${c.slice(6)}`.trim();
};

export function errorEmail(texto: string, obligatorio = false): string {
  const t = texto.trim();
  if (!t && obligatorio) return 'Escribe tu correo para poder enviarte el presupuesto.';
  return !t || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t) ? '' : 'Revisa el correo: parece incompleto.';
}

/* ----------------------------- Resúmenes ----------------------------- */

/** «Chamberí, sin ascensor, 4ª» · «Getafe, con ascensor» · «Las Rozas, bajo o casa». */
export function textoLugar(lugar: string, acceso: Ascensor, planta: string): string {
  if (!lugar.trim()) return '';
  return [lugar.trim(), textoAcceso(acceso), preguntaPlanta(acceso) ? planta : ''].filter(Boolean).join(', ');
}

export function textoCuando(e: Pick<EstadoPresupuesto, 'cuando' | 'fecha'>): string {
  if (e.cuando === 'fecha' && e.fecha) {
    const [a, m, d] = e.fecha.split('-');
    return `El ${d}/${m}/${a}`;
  }
  return CUANDO.find((c) => c.id === e.cuando)?.nombre ?? '';
}

export const textoExtras = (extras: readonly ExtraForm[]): string =>
  extras.map((x) => EXTRAS_FORM.find((e) => e.id === x)?.nombre ?? x).join(', ');

/**
 * Líneas «Etiqueta: valor» con todo lo rellenado (vacías fuera). Sin precio: el cliente no lo ve. Una línea por dirección.
 */
export function lineasResumen(e: EstadoPresupuesto): [string, string][] {
  const origen = textoLugar(e.origen, e.accesoOrigen, e.plantaOrigen);
  const destino = pideDestino(e.servicio) ? textoLugar(e.destino, e.accesoDestino, e.plantaDestino) : '';
  const lineas: [string, string][] = [
    ['Servicio', e.servicio],
    ['Tamaño', nombreTamano(e.servicio, e.tamano)],
    ['Origen', origen],
    ['Destino', destino],
    ['Cuándo', textoCuando(e)],
    ['Extras', textoExtras(e.extras)],
    ['Descripción', e.notas.trim()],
    ['Contactar por', textoContacto(e.contacto)],
  ];
  return lineas.filter(([, v]) => !!v);
}
