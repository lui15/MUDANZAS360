/**
 * Opiniones de clientes, publicadas completas y sin editar (texto y estrellas tal cual).
 * Solo se muestra el nombre y la inicial del apellido. No se marcan como Review en el schema.
 * `fecha` (mes y año) solo se muestra si se rellena; no se inventan fechas.
 */

export type CategoriaOpinion = 'pisos' | 'oficinas' | 'embalaje' | 'montaje' | 'portes';

export interface Opinion {
  estrellas: 1 | 2 | 3 | 4 | 5;
  /** Nombre completo, tal y como lo dio el cliente. En la web se muestra abreviado. */
  nombre: string;
  texto: string;
  /** Servicio que contrató, tal y como se muestra en la tarjeta. */
  servicio: string;
  /** Filtro de /opiniones/. Sin categoría: solo aparece en «Todas». */
  categoria?: CategoriaOpinion;
  /** Páginas donde se publica ('/' es la portada). */
  paginas: string[];
  fecha?: string;
}

export const OPINIONES: readonly Opinion[] = [
  {
    estrellas: 5,
    nombre: 'Estefany Cairazco',
    texto:
      'Excelente servicio! Quedé muy satisfecha con el trabajo realizado. Fueron muy profesionales, puntuales, cuidadosos y atentos en todo momento. La mudanza se realizó de manera rápida, organizada y sin ningún inconveniente. Cuidaron todas mis pertenencias como si fueran suyas. Sin duda, recomiendo esta empresa al 100 %. ¡Muchas gracias por hacer que todo fuera mucho más fácil!',
    servicio: 'Mudanza',
    paginas: ['/', '/opiniones/', '/mudanzas-madrid/'],
    fecha: 'noviembre de 2026',
  },
];

export const CATEGORIAS_OPINION: readonly { id: CategoriaOpinion | 'todas'; nombre: string }[] = [
  { id: 'todas', nombre: 'Todas' },
  { id: 'pisos', nombre: 'Pisos' },
  { id: 'oficinas', nombre: 'Oficinas' },
  { id: 'embalaje', nombre: 'Embalaje' },
  { id: 'montaje', nombre: 'Montaje' },
  { id: 'portes', nombre: 'Portes' },
];

export const NOTA_OPINIONES =
  'Reseñas que nuestros clientes han dejado en nuestra ficha de Google. Las copiamos completas, sin editar.';

/** «Ana Belén Rosa» → «Ana Belén R.»; «Víctor M.» se queda igual. */
export function nombreVisible(nombre: string): string {
  const partes = nombre.trim().split(/\s+/);
  if (partes.length < 2 || partes[partes.length - 1].endsWith('.')) return nombre.trim();
  const apellido = partes.pop()!;
  return `${partes.join(' ')} ${apellido.charAt(0).toUpperCase()}.`;
}

/** Media y número de opiniones, calculados siempre a partir de la lista. `texto`: «1 opinión», «3 opiniones». */
export function resumenOpiniones(lista: readonly Opinion[] = OPINIONES): { media: string; total: number; texto: string } {
  const total = lista.length;
  const media = total ? lista.reduce((s, o) => s + o.estrellas, 0) / total : 0;
  return {
    media: media.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
    total,
    texto: `${total} ${total === 1 ? 'opinión' : 'opiniones'}`,
  };
}

/**
 * Opiniones de una página ('/ruta/'). Si no tiene propias, hasta `generales` de la portada (las
 * últimas añadidas primero). Si la portada no tiene ninguna, cualquiera de la lista.
 */
export function opinionesDe(ruta: string, generales = 2): Opinion[] {
  const propias = OPINIONES.filter((o) => o.paginas.includes(ruta));
  if (propias.length) return propias;
  const portada = OPINIONES.filter((o) => o.paginas.includes('/'));
  const base = portada.length ? portada : [...OPINIONES];
  return base.slice(-generales).reverse();
}
