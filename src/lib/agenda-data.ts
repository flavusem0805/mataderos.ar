import { FERIA_2026_12_06_FLYERS, type AgendaFlyer } from './flyers';
import type { FotoId } from './notas/media';

export type EventBarrio = 'Mataderos' | 'Liniers' | 'Parque Avellaneda';

/**
 * Distingue actividades dentro de los límites de Mataderos de actividades
 * ubicadas en los otros dos barrios de la Comuna 9 (Liniers y Parque Avellaneda).
 */
export type EventAmbito = 'Mataderos' | 'Comuna 9';

export type EventCategory = 'Feria' | 'Cultura' | 'Comercio' | 'Comunidad';

export interface AgendaSource {
  label: string;
  url: string;
  /** Aviso editorial explícito cuando el dato proviene de una fuente única o red social. */
  note?: string;
}

export interface AgendaItem {
  id: string;
  venueId: string;
  venueName: string;
  title: string;
  description: string;
  category: EventCategory;
  barrio: EventBarrio;
  ambito: EventAmbito;
  place: string;
  mapsQuery: string;
  /** ISO 8601 con huso horario de Buenos Aires (-03:00). */
  startsAt: string;
  /** ISO 8601 con huso horario de Buenos Aires (-03:00). */
  endsAt: string;
  /** True para campañas o ciclos continuos de varios días (ej: SALE MATADEROS). */
  isMultiDay?: boolean;
  /** Etiqueta compacta para campañas continuas (ej: 'Hasta el dom 29/11'). */
  dateBadge?: string;
  /** Texto legible del horario publicado. */
  timeLabel: string;
  /** Condición de acceso o valor de localidad con fuente. */
  priceLabel: string;
  /** Indica si la actividad es de acceso libre y gratuito. */
  isFree: boolean;
  /** Etiqueta corta destacada en la ficha. */
  highlightTag: string;
  /** Enlace directo opcional (ej. formulario de inscripción o reinscripción). */
  actionLink?: {
    label: string;
    url: string;
  };
  source?: AgendaSource;
  /** Slug de nota relacionada en /notas/[slug]. */
  relatedNotaSlug?: string;
  /** Foto verificada local (solo si corresponde fielmente al lugar). */
  photoId?: FotoId;
  /** Imagen personalizada opcional para tarjetas de agenda (ej. mosaico de artistas). */
  coverImage?: {
    src: string;
    alt: string;
    author: string;
    license: string;
    licenseUrl: string;
    objectPosition?: string;
  };
  /** Colección opcional de flyers editados con la grilla del evento. */
  flyers?: AgendaFlyer[];
  /** Destacado editorial para la portada de /agenda. */
  featured?: boolean;
  /** Título opcional en inglés para /en y /en/agenda. */
  titleEn?: string;
  /** Descripción breve opcional en inglés para /en/agenda. */
  descriptionEn?: string;
  /** Etiqueta de entrada/precio opcional en inglés para /en/agenda. */
  priceLabelEn?: string;
  /** Si es false, se oculta en /en y /en/agenda (trámites vecinales, inscripciones, colonias). */
  touristRelevant?: boolean;
}

export function isTouristAgendaItem(item: AgendaItem): boolean {
  return item.touristRelevant !== false;
}

/**
 * Agenda verificada de cierre de noviembre, diciembre de 2026 y temporada de verano 2027.
 * Estructura alineada con la tabla `public.events` de Supabase para migrar sin refactor.
 */
export const AGENDA_ITEMS: AgendaItem[] = [
  {
    id: 'sale-mataderos-2026',
    venueId: 'sale-mataderos',
    venueName: 'Alberdi, De los Corrales y Directorio',
    title: 'SALE MATADEROS: semana de descuentos en el comercio barrial',
    description:
      'Primera edición de la semana de promociones, descuentos y financiación organizada por el Centro Comercial Alberdi, ampliada a unos 30 locales adheridos sobre las avenidas Juan B. Alberdi, De los Corrales y Directorio. Los comercios participantes se identifican con flyers en vidriera y el listado se difunde en @centrocomercialalberdi.',
    category: 'Comercio',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Juan B. Alberdi, Av. de los Corrales y Av. Directorio',
    mapsQuery: 'Av. Juan B. Alberdi y Murguiondo, Mataderos, CABA, Argentina',
    startsAt: '2026-11-23T09:00:00-03:00',
    endsAt: '2026-11-29T21:00:00-03:00',
    isMultiDay: true,
    dateBadge: 'Hasta el dom 29/11',
    timeLabel: 'Del lunes 23 al domingo 29/11 · Horario comercial',
    priceLabel: 'Unos 30 locales adheridos',
    isFree: true,
    highlightTag: 'Comercio barrial',
    source: {
      label: 'Centro Comercial Alberdi (@centrocomercialalberdi)',
      url: 'https://www.instagram.com/centrocomercialalberdi/'
    },
    relatedNotaSlug: 'sale-mataderos-noviembre-2026',
    photoId: 'corrales'
  },
  {
    id: 'milonga-el-plata-2026-11-27',
    venueId: 'el-plata',
    venueName: 'Cine Teatro El Plata',
    title: 'Milonga en El Plata',
    description:
      'Velada de tango en el hall del Cine Teatro El Plata con la Orquesta del Plata en vivo, artistas invitados, parejas de exhibición, DJ de milonga y clase abierta coordinada por Poly Pérez.',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Hall del Cine Teatro El Plata · Av. Juan B. Alberdi 5765',
    mapsQuery: 'Cine Teatro El Plata, Av. Juan B. Alberdi 5765, CABA, Argentina',
    startsAt: '2026-11-27T19:00:00-03:00',
    endsAt: '2026-11-27T22:00:00-03:00',
    timeLabel: '19:00 hs',
    priceLabel: 'Entrada libre y gratuita',
    isFree: true,
    highlightTag: 'Entrada libre',
    source: {
      label: 'Linda BA',
      url: 'https://linda.buenosaires.gob.ar/eventos/milonga-en-el-plata'
    },
    relatedNotaSlug: 'que-hacer-este-finde-en-mataderos-noviembre-2026',
    photoId: 'elPlata'
  },
  {
    id: 'milonga-el-plata-2026-12-11',
    venueId: 'el-plata',
    venueName: 'Cine Teatro El Plata',
    title: 'Milonga en El Plata',
    description:
      'Points of Tango anuncia una milonga el viernes 11 de diciembre en el Cine Teatro El Plata, de 19 a 22, con precio 0. El aviso no detalla orquesta, clase ni coordinación. Al 1/12/2026, Linda BA da el ciclo por finalizado tras la fecha del 27/11 y el Complejo Teatral no lista funciones para diciembre. Queda a revisar contra confirmación oficial.',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Cine Teatro El Plata · Av. Juan B. Alberdi 5765',
    mapsQuery: 'Cine Teatro El Plata, Av. Juan B. Alberdi 5765, CABA, Argentina',
    startsAt: '2026-12-11T19:00:00-03:00',
    endsAt: '2026-12-11T22:00:00-03:00',
    timeLabel: '19:00 a 22:00 hs',
    priceLabel: 'Precio 0 en Points of Tango',
    isFree: true,
    highlightTag: 'A revisar',
    source: {
      label: 'Points of Tango',
      url: 'https://web.pointsoftango.app/event/ARG-11122026_MEEP44619',
      note: 'Verificación del 1/12/2026: Linda BA marca el evento del 27/11 como finalizado y la ficha del Complejo Teatral no lista el 11 de diciembre. El horario se tomó del reloj que publica el aviso (19 a 22), no de una conversión del huso Z del schema.'
    },
    relatedNotaSlug: 'cine-teatro-el-plata',
    photoId: 'elPlata'
  },
  {
    id: 'paraiso-el-plata-2026-11-28',
    venueId: 'el-plata',
    venueName: 'Cine Teatro El Plata',
    title: 'Paraíso, con Luciano Cáceres',
    description:
      'Unipersonal de Inmaculada Alvear (versión de Dany Mañas y dirección de Ignacio Rodríguez de Anca) en la programación del Complejo Teatral de Buenos Aires. Duración: 70 minutos. Recomendada para mayores de 13 años. No se permite el ingreso una vez iniciada la función.',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Cine Teatro El Plata · Av. Juan B. Alberdi 5765',
    mapsQuery: 'Cine Teatro El Plata, Av. Juan B. Alberdi 5765, CABA, Argentina',
    startsAt: '2026-11-28T19:00:00-03:00',
    endsAt: '2026-11-28T20:10:00-03:00',
    timeLabel: '19:00 hs (70 min)',
    priceLabel: 'Platea $22.500 · Pullman $15.000',
    isFree: false,
    highlightTag: 'Platea $22.500',
    source: {
      label: 'Complejo Teatral',
      url: 'https://complejoteatral.gob.ar/produccion/paraiso/'
    },
    relatedNotaSlug: 'que-hacer-este-finde-en-mataderos-noviembre-2026',
    photoId: 'elPlata'
  },
  {
    id: 'feria-mataderos-2026-11-29',
    venueId: 'feria',
    venueName: 'Feria de Mataderos',
    title: 'Feria de Artesanías y Tradiciones Populares',
    description:
      'Puestos de artesanías, patio de comidas regionales, música y danza folklórica frente a La Recova y El Resero. Anteúltimo mes de la temporada 2026 (quedan los domingos 29/11, 6, 13 y 20/12). Entrada libre; se suspende por lluvia.',
    category: 'Feria',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Lisandro de la Torre y Av. de los Corrales',
    mapsQuery: 'Feria de Mataderos, Av. Lisandro de la Torre y Av. de los Corrales, CABA, Argentina',
    startsAt: '2026-11-29T11:00:00-03:00',
    endsAt: '2026-11-29T19:00:00-03:00',
    timeLabel: '11:00 a 18:00 / 19:00 hs',
    priceLabel: 'Entrada libre · Se suspende por lluvia',
    isFree: true,
    highlightTag: 'Temporada 2026',
    source: {
      label: 'Turismo BA',
      url: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/feria-de-mataderos'
    },
    relatedNotaSlug: 'que-hacer-este-finde-en-mataderos-noviembre-2026',
    photoId: 'baile'
  },
  {
    id: 'mural-chicago-pinta-2026-11-29',
    venueId: 'feria',
    venueName: 'Feria de Mataderos',
    title: 'Estreno del mural de Chicago Pinta',
    description:
      'Presentación anunciada del nuevo mural de Chicago Pinta en el ámbito de la Feria de Mataderos. Este aviso se carga únicamente a partir de la publicación de la propia cuenta en X, sin gacetilla oficial adicional.',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Feria de Mataderos · Av. Lisandro de la Torre y Av. de los Corrales',
    mapsQuery: 'Feria de Mataderos, Av. Lisandro de la Torre y Av. de los Corrales, CABA, Argentina',
    startsAt: '2026-11-29T12:00:00-03:00',
    endsAt: '2026-11-29T14:00:00-03:00',
    timeLabel: '12:00 hs',
    priceLabel: 'Actividad abierta en la Feria',
    isFree: true,
    highlightTag: 'Fuente única (X)',
    source: {
      label: '@ChicagoPinta en X',
      url: 'https://x.com/ChicagoPinta/status/2123539602090950686',
      note: 'Fuente única: la convocatoria figura solo en el posteo de @ChicagoPinta en X.'
    },
    relatedNotaSlug: 'que-hacer-este-finde-en-mataderos-noviembre-2026',
    photoId: 'baile'
  },
  {
    id: 'paraiso-el-plata-2026-11-29',
    venueId: 'el-plata',
    venueName: 'Cine Teatro El Plata',
    title: 'Paraíso, con Luciano Cáceres',
    description:
      'Segunda función del unipersonal protagonizado por Luciano Cáceres, de Inmaculada Alvear, con dirección de Ignacio Rodríguez de Anca (CTBA). Duración: 70 minutos. Recomendada para mayores de 13 años.',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Cine Teatro El Plata · Av. Juan B. Alberdi 5765',
    mapsQuery: 'Cine Teatro El Plata, Av. Juan B. Alberdi 5765, CABA, Argentina',
    startsAt: '2026-11-29T19:00:00-03:00',
    endsAt: '2026-11-29T20:10:00-03:00',
    timeLabel: '19:00 hs (70 min)',
    priceLabel: 'Platea $22.500 · Pullman $15.000',
    isFree: false,
    highlightTag: 'Platea $22.500',
    source: {
      label: 'Complejo Teatral',
      url: 'https://complejoteatral.gob.ar/produccion/paraiso/'
    },
    relatedNotaSlug: 'que-hacer-este-finde-en-mataderos-noviembre-2026',
    photoId: 'elPlata'
  },
  {
    id: 'macedonio-2026-12-01',
    venueId: 'macedonio',
    venueName: 'Centro Cultural Macedonio Fernández',
    title: 'Muestra de fin de año: Ritmos y huellas',
    description:
      'Clase abierta de cierre de año de los talleres de Freedance, Salsa, Bachata, Danzas Folclóricas Argentinas, Rock y Danzas Flamencas, junto con exposición del taller de Grabado en Relieve. Programa Cultural en Barrios.',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Centro Cultural Macedonio Fernández · Martiniano Leguizamón 1470',
    mapsQuery: 'Centro Cultural Macedonio Fernandez, Martiniano Leguizamon 1470, Mataderos, CABA, Argentina',
    startsAt: '2026-12-01T18:00:00-03:00',
    endsAt: '2026-12-01T20:45:00-03:00',
    timeLabel: '18:00 a 20:45 hs',
    priceLabel: 'Entrada libre y gratuita',
    isFree: true,
    highlightTag: 'Muestras PCB · Gratis',
    source: {
      label: 'GCBA',
      url: 'https://buenosaires.gob.ar/noticias/los-barrios-se-llenan-de-arte-y-cultura'
    },
    relatedNotaSlug: 'cierre-de-ano-macedonio-fernandez-diciembre-2026'
  },
  {
    id: 'feria-mataderos-2026-12-06',
    touristRelevant: true,
    titleEn: 'Feria de Mataderos · Sunday Dec 6 Live Folk Lineup',
    descriptionEn:
      'Live folklore stage featuring Las Nuevas Voces, Luz Pedrosa, Orquesta El Tambo, Luciano Trulenque, Sangre Salamanquera, Cía. Danzares and Semillas Pampeanas, plus free workshops, regional food court and handicrafts.',
    priceLabelEn: 'Free admission',
    venueId: 'feria',
    venueName: 'Feria de Mataderos',
    title: 'Feria de Mataderos · Artistas invitados del domingo 6/12',
    description:
      'Primer domingo de diciembre frente a La Recova y El Resero (11 a 19 hs) con artesanías, comidas regionales y talleres gratuitos de danzas folklóricas, guitarra, telar y sikus. Artistas invitados: Las Nuevas Voces, Luz Pedrosa, Orquesta El Tambo, Luciano Trulenque, Sangre Salamanquera, Compañía Danzares Buenos Aires y Semillas Pampeanas. Colectivos: 55, 63, 80, 92, 97, 103, 117, 126, 145, 155, 180 y 185. Entrada libre; se suspende por lluvia. Agradecemos a la Feria de Mataderos por la difusión de la grilla en su Facebook oficial.',
    category: 'Feria',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Lisandro de la Torre y Av. de los Corrales',
    mapsQuery: 'Feria de Mataderos, Av. Lisandro de la Torre y Av. de los Corrales, CABA, Argentina',
    startsAt: '2026-12-06T11:00:00-03:00',
    endsAt: '2026-12-06T19:00:00-03:00',
    timeLabel: '11:00 a 19:00 hs',
    priceLabel: 'Entrada libre · Se suspende por lluvia',
    isFree: true,
    highlightTag: 'Destacado del finde · 7 artistas invitados',
    actionLink: {
      label: 'Facebook oficial · Feria de Mataderos',
      url: 'https://www.facebook.com/share/1EydZpX7Vh/'
    },
    source: {
      label: 'Grilla 6/12 en Facebook · Feria de Mataderos',
      url: 'https://www.facebook.com/share/p/1EC9uVezaC/'
    },
    relatedNotaSlug: 'feria-de-mataderos-domingo-6-diciembre-2026',
    photoId: 'baile',
    coverImage: {
      src: '/flyers/feria-2026-12-06/mosaico-artistas-6-dic.jpg',
      alt: 'Mosaico con los 7 artistas invitados y talleres gratuitos de la Feria de Mataderos para el domingo 6 de diciembre.',
      author: 'Feria de Mataderos (Facebook oficial)',
      license: 'Difusión oficial · Feria de Mataderos',
      licenseUrl: 'https://www.facebook.com/share/p/1EC9uVezaC/',
      objectPosition: '50% 50%'
    },
    flyers: FERIA_2026_12_06_FLYERS,
    featured: true
  },
  {
    id: 'macedonio-2026-12-09',
    touristRelevant: true,
    titleEn: 'Year-End Cultural Showcase · C.C. Macedonio Fernández',
    descriptionEn:
      'Free open-doors community arts showcase at Mataderos\' public cultural center.',
    priceLabelEn: 'Free admission',
    venueId: 'macedonio',
    venueName: 'Centro Cultural Macedonio Fernández',
    title: 'Muestra de fin de año: Crear, jugar y compartir',
    description:
      'Jornada de cierre abierta a familias y vecinos para compartir el recorrido anual de los talleres infantiles, con participación de los talleres de Maquillaje Artístico y Caracterización Teatral. Programa Cultural en Barrios.',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Centro Cultural Macedonio Fernández · Martiniano Leguizamón 1470',
    mapsQuery: 'Centro Cultural Macedonio Fernandez, Martiniano Leguizamon 1470, Mataderos, CABA, Argentina',
    startsAt: '2026-12-09T18:00:00-03:00',
    endsAt: '2026-12-09T20:45:00-03:00',
    timeLabel: '18:00 a 20:45 hs',
    priceLabel: 'Entrada libre y gratuita',
    isFree: true,
    highlightTag: 'Muestras PCB · Gratis',
    source: {
      label: 'GCBA',
      url: 'https://buenosaires.gob.ar/noticias/los-barrios-se-llenan-de-arte-y-cultura'
    },
    relatedNotaSlug: 'cierre-de-ano-macedonio-fernandez-diciembre-2026'
  },
  {
    id: 'macedonio-2026-12-10',
    touristRelevant: true,
    titleEn: 'Year-End Music Showcase · C.C. Macedonio Fernández',
    descriptionEn:
      'Free live music evening by local neighborhood workshops at C.C. Macedonio Fernández.',
    priceLabelEn: 'Free admission',
    venueId: 'macedonio',
    venueName: 'Centro Cultural Macedonio Fernández',
    title: 'Muestra de fin de año: Música, encuentro y celebración',
    description:
      'Presentación de cierre anual de los talleres de Música y Canto, junto con una muestra de los trabajos realizados durante el año. Actividad abierta al barrio del Programa Cultural en Barrios.',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Centro Cultural Macedonio Fernández · Martiniano Leguizamón 1470',
    mapsQuery: 'Centro Cultural Macedonio Fernandez, Martiniano Leguizamon 1470, Mataderos, CABA, Argentina',
    startsAt: '2026-12-10T18:00:00-03:00',
    endsAt: '2026-12-10T20:45:00-03:00',
    timeLabel: '18:00 a 20:45 hs',
    priceLabel: 'Entrada libre y gratuita',
    isFree: true,
    highlightTag: 'Muestras PCB · Gratis',
    source: {
      label: 'GCBA',
      url: 'https://buenosaires.gob.ar/noticias/los-barrios-se-llenan-de-arte-y-cultura'
    },
    relatedNotaSlug: 'cierre-de-ano-macedonio-fernandez-diciembre-2026'
  },
  {
    id: 'macedonio-2026-12-11',
    touristRelevant: true,
    titleEn: 'Year-End Theater Night · C.C. Macedonio Fernández',
    descriptionEn:
      'Free community theater showcase at C.C. Macedonio Fernández in Mataderos.',
    priceLabelEn: 'Free admission',
    venueId: 'macedonio',
    venueName: 'Centro Cultural Macedonio Fernández',
    title: 'Muestra de fin de año: El teatro toma la escena',
    description:
      'Escenas, obras ensayadas e improvisaciones a cargo de quienes participaron durante el año del taller de Teatro para Adultos. Cierre de las muestras del Programa Cultural en Barrios en Mataderos.',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Centro Cultural Macedonio Fernández · Martiniano Leguizamón 1470',
    mapsQuery: 'Centro Cultural Macedonio Fernandez, Martiniano Leguizamon 1470, Mataderos, CABA, Argentina',
    startsAt: '2026-12-11T18:00:00-03:00',
    endsAt: '2026-12-11T20:45:00-03:00',
    timeLabel: '18:00 a 20:45 hs',
    priceLabel: 'Entrada libre y gratuita',
    isFree: true,
    highlightTag: 'Muestras PCB · Gratis',
    source: {
      label: 'GCBA',
      url: 'https://buenosaires.gob.ar/noticias/los-barrios-se-llenan-de-arte-y-cultura'
    },
    relatedNotaSlug: 'cierre-de-ano-macedonio-fernandez-diciembre-2026'
  },
  {
    id: 'feria-mataderos-2026-12-13',
    touristRelevant: true,
    titleEn: 'Feria de Mataderos · Handicrafts & Argentine Traditions',
    descriptionEn:
      'Traditional Sunday fair in front of La Recova: regional food stands (empanadas, locro, parrilla), artisan stalls, live folklore music and street dancing.',
    priceLabelEn: 'Free admission',
    venueId: 'feria',
    venueName: 'Feria de Mataderos',
    title: 'Feria de Artesanías y Tradiciones Populares',
    description:
      'Anteúltimo domingo de la temporada 2026 en Lisandro de la Torre y Av. de los Corrales: artesanías, patio gastronómico y escenario folklórico. Entrada libre; se suspende por lluvia.',
    category: 'Feria',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Lisandro de la Torre y Av. de los Corrales',
    mapsQuery: 'Feria de Mataderos, Av. Lisandro de la Torre y Av. de los Corrales, CABA, Argentina',
    startsAt: '2026-12-13T11:00:00-03:00',
    endsAt: '2026-12-13T19:00:00-03:00',
    timeLabel: '11:00 a 18:00 / 19:00 hs',
    priceLabel: 'Entrada libre · Se suspende por lluvia',
    isFree: true,
    highlightTag: 'Temporada 2026',
    source: {
      label: 'Turismo BA',
      url: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/feria-de-mataderos'
    },
    relatedNotaSlug: 'ultimos-domingos-de-la-feria-de-mataderos',
    photoId: 'baile',
    featured: true
  },
  {
    id: 'feria-mataderos-2026-12-20',
    touristRelevant: true,
    titleEn: 'Feria de Mataderos · Season Closing Sunday',
    descriptionEn:
      'Final Sunday of the 2026 season before the January–February summer break. Live folk stage, regional cooking, handicrafts and traditional dancing in front of La Recova.',
    priceLabelEn: 'Free admission',
    venueId: 'feria',
    venueName: 'Feria de Mataderos',
    title: 'Feria de Mataderos · Último domingo de la temporada',
    description:
      'Último domingo de la temporada 2026 de la Feria de las Artesanías y Tradiciones Populares Argentinas frente a La Recova y El Resero. Entrada libre; se suspende por lluvia.',
    category: 'Feria',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Lisandro de la Torre y Av. de los Corrales',
    mapsQuery: 'Feria de Mataderos, Av. Lisandro de la Torre y Av. de los Corrales, CABA, Argentina',
    startsAt: '2026-12-20T11:00:00-03:00',
    endsAt: '2026-12-20T19:00:00-03:00',
    timeLabel: '11:00 a 18:00 / 19:00 hs',
    priceLabel: 'Entrada libre · Se suspende por lluvia',
    isFree: true,
    highlightTag: 'Cierre de temporada',
    source: {
      label: 'Turismo BA',
      url: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/feria-de-mataderos'
    },
    relatedNotaSlug: 'ultimos-domingos-de-la-feria-de-mataderos',
    photoId: 'gauchos',
    featured: true
  },
  // Nuevas fechas verificadas en Mataderos (noviembre–diciembre 2026). El orden cronológico lo resuelven TopRail, AgendaStrip y AgendaExplorer según startsAt.
  {
    id: 'noche-templos-san-vicente-2026-11-28',
    venueId: 'san-vicente',
    venueName: 'Parroquia San Vicente de Paúl',
    title: 'La Noche de los Templos en San Vicente de Paúl',
    description:
      '10ª edición de La Noche de los Templos en Mataderos. A las 20 hs concierto de apertura de Red Coral Argentina (dir. Hugo Castro); a las 21 hs muestra de arte religioso en mosaico (María del Carmen Dany), veneración de reliquias y visita guiada por la historia y los altares del templo; desde las 21:30 hs canciones para la meditación cada 30 min.',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Manuel Artigas 6150',
    mapsQuery: 'Parroquia San Vicente de Paúl, Manuel Artigas 6150, Mataderos, CABA, Argentina',
    startsAt: '2026-11-28T20:00:00-03:00',
    endsAt: '2026-11-28T23:30:00-03:00',
    timeLabel: 'Desde las 20:00 hs',
    priceLabel: 'Entrada libre y gratuita',
    isFree: true,
    highlightTag: 'La Noche de los Templos',
    source: {
      label: 'La Noche de los Templos',
      url: 'https://www.lanochedelostemplos.com/'
    },
    relatedNotaSlug: 'san-vicente-de-paul-y-la-noche-de-los-templos'
  },
  {
    id: 'antirrabica-salaberry-2026-11-29',
    venueId: 'plaza-salaberry',
    venueName: 'Plaza Salaberry',
    title: 'Vacunación antirrábica gratuita para perros y gatos',
    description:
      'Operativo móvil de Animales BA (GCBA) para perros y gatos mayores de 3 meses que no se hayan vacunado contra la rabia en el último año. Atención sin turno previo, por orden de llegada (llevar correa/bozal o transportadora).',
    category: 'Comunidad',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Juan B. Alberdi y Pilar',
    mapsQuery: 'Plaza Salaberry, Av. Juan B. Alberdi y Pilar, Mataderos, CABA, Argentina',
    startsAt: '2026-11-29T09:00:00-03:00',
    endsAt: '2026-11-29T12:30:00-03:00',
    timeLabel: '09:00 a 12:30 hs',
    priceLabel: 'Gratuita · Sin turno previo (orden de llegada)',
    isFree: true,
    highlightTag: 'Animales BA · Salud animal',
    source: {
      label: 'Animales BA (GCBA)',
      url: 'https://buenosaires.gob.ar/atencion-veterinaria-y-castraciones-gratuitas'
    }
  },
  {
    id: 'manualistas-alberdi-2026-11-29',
    venueId: 'parque-alberdi',
    venueName: 'Feria de Manualistas · Parque Alberdi',
    title: 'Feria de Manualistas en Parque Alberdi',
    description:
      'Feria oficial de interés social de la Ciudad con puestos de artesanías y manualidades en cuero, cerámica, madera, tejido, bijouterie, mates y decoración sobre el Parque Juan Bautista Alberdi.',
    category: 'Feria',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Lisandro de la Torre y Av. Directorio',
    mapsQuery: 'Parque Alberdi, Av. Lisandro de la Torre y Av. Directorio, Mataderos, CABA, Argentina',
    startsAt: '2026-11-29T10:00:00-03:00',
    endsAt: '2026-11-29T20:00:00-03:00',
    timeLabel: '10:00 a 20:00 hs',
    priceLabel: 'Acceso libre y gratuito',
    isFree: true,
    highlightTag: 'Feria barrial · GCBA',
    source: {
      label: 'Vamos Feria / GCBA',
      url: 'https://www.vamosferia.com/feria/oficial-5be24bfe-77c2-4f45-903a-489276b750b9-29112026'
    }
  },
  {
    id: 'fiab-mataderos-2026-12-01',
    venueId: 'fiab-mataderos',
    venueName: 'FIAB 10 · Mataderos',
    title: 'Feria Itinerante de Abastecimiento Barrial (FIAB 10)',
    description:
      'Puestos móviles oficiales de alimentos frescos, frutas, verduras, carnes, lácteos y panificados con precios de referencia acordados por el Gobierno porteño.',
    category: 'Feria',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Basualdo 800 (entre Manuel Artigas y Av. Juan B. Alberdi)',
    mapsQuery: 'Basualdo 800, Mataderos, CABA, Argentina',
    startsAt: '2026-12-01T08:00:00-03:00',
    endsAt: '2026-12-01T14:00:00-03:00',
    timeLabel: '08:00 a 14:00 hs',
    priceLabel: 'Acceso libre · Abastecimiento GCBA',
    isFree: true,
    highlightTag: 'FIAB · Todos los martes',
    source: {
      label: 'Ferias de la Ciudad (GCBA)',
      url: 'https://buenosaires.gob.ar/gcaba_historico/ubicaciones-y-horarios'
    },
    relatedNotaSlug: 'la-fiab-en-mataderos',
    photoId: 'fiabCiudad'
  },
  {
    id: 'arjona-bar-del-glorias-2026-12-03',
    venueId: 'bar-del-glorias',
    venueName: 'El Bar del Glorias',
    title: 'Arjona en Mataderos (show tributo)',
    description:
      'Recital tributo a Ricardo Arjona en el histórico bar notable del Club Glorias Argentinas. Entradas anticipadas a la venta a través de Passline.',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Andalgalá 1982',
    mapsQuery: 'El Bar del Glorias, Andalgalá 1982, Mataderos, CABA, Argentina',
    startsAt: '2026-12-03T20:30:00-03:00',
    endsAt: '2026-12-03T23:00:00-03:00',
    timeLabel: '20:30 hs',
    priceLabel: 'Entradas desde $10.000 (Passline)',
    isFree: false,
    highlightTag: 'Música en vivo · Bar Notable',
    source: {
      label: 'Eleven Flow / Pogo',
      url: 'https://elevenflow.app/events/arjona-en-mataderos-20261203-c0o5'
    }
  },
  {
    id: 'antes-de-entrar-cultural-republica-2026-12-05',
    touristRelevant: true,
    titleEn: 'Antes de entrar, dejen salir · Independent Theater',
    descriptionEn:
      'Local independent theater performance at Cultural de la República in Mataderos (in Spanish).',
    priceLabelEn: 'Pay-what-you-can (a la gorra)',
    venueId: 'cultural-republica',
    venueName: 'Cultural de la República',
    title: 'Antes de entrar, dejen salir',
    description:
      'Comedia dramática de 60 minutos dirigida por Laura Montes de Oca: dos hermanos distanciados vuelven a encontrarse frente al enigma del paradero de su padre. Función presencial para adultos en sala independiente.',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Larrazábal 1346',
    mapsQuery: 'Cultural de la República, Av. Larrazábal 1346, Mataderos, CABA, Argentina',
    startsAt: '2026-12-05T20:00:00-03:00',
    endsAt: '2026-12-05T21:15:00-03:00',
    timeLabel: '20:00 hs (60 min)',
    priceLabel: 'A la gorra consciente · Reserva sin cargo',
    isFree: true,
    highlightTag: 'Teatro independiente',
    source: {
      label: 'Alternativa Teatral',
      url: 'https://www.alternativateatral.com/obra97759-antes-de-entrar-dejen-salir'
    },
    relatedNotaSlug: 'teatro-en-mataderos-este-mes',
    featured: true
  },
  {
    id: 'alfredo-silva-glorias-2026-12-05',
    touristRelevant: true,
    titleEn: 'Alfredo Silva · Dinner & Comedy Show at El Bar del Glorias',
    descriptionEn:
      'Classic neighborhood dinner show at El Bar del Glorias in Mataderos (in Spanish).',
    priceLabelEn: 'Cover / dinner show',
    venueId: 'bar-del-glorias',
    venueName: 'El Bar del Glorias',
    title: 'Alfredo Silva · Cena show de humor',
    description:
      'El humorista Alfredo Silva presenta su espectáculo de humor en formato cena show en Mataderos, en la previa de su temporada de verano.',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Andalgalá 1982',
    mapsQuery: 'El Bar del Glorias, Andalgalá 1982, Mataderos, CABA, Argentina',
    startsAt: '2026-12-05T20:30:00-03:00',
    endsAt: '2026-12-05T23:30:00-03:00',
    timeLabel: '20:30 hs',
    priceLabel: 'Cena show · Consultar reserva en el bar',
    isFree: false,
    highlightTag: 'Humor · Bar Notable',
    source: {
      label: 'Vive Click',
      url: 'https://vive.click/alfredo-silva-se-prepara-para-conquistar-la-costa-atlantica-con-una-nueva-propuesta-de-humor-y-revelo-los-detalles-de-su-espectaculo/'
    },
    featured: true
  },
  {
    id: 'manualistas-alberdi-2026-12-06',
    touristRelevant: true,
    titleEn: 'Parque Alberdi Artisans & Makers Fair',
    descriptionEn:
      'Open-air neighborhood crafts fair in Parque Alberdi (just blocks from Feria de Mataderos), featuring local makers, ceramics, textiles and gifts.',
    priceLabelEn: 'Free admission',
    venueId: 'parque-alberdi',
    venueName: 'Feria de Manualistas · Parque Alberdi',
    title: 'Feria de Manualistas en Parque Alberdi',
    description:
      'Feria permanente de manualistas y emprendimientos artesanales de la Ciudad sobre el Parque Alberdi. Funciona domingos y feriados de 10 a 20 hs.',
    category: 'Feria',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Lisandro de la Torre y Av. Directorio',
    mapsQuery: 'Parque Alberdi, Av. Lisandro de la Torre y Av. Directorio, Mataderos, CABA, Argentina',
    startsAt: '2026-12-06T10:00:00-03:00',
    endsAt: '2026-12-06T20:00:00-03:00',
    timeLabel: '10:00 a 20:00 hs',
    priceLabel: 'Acceso libre y gratuito',
    isFree: true,
    highlightTag: 'Feria barrial · GCBA',
    source: {
      label: 'Espacio Público (GCBA)',
      url: 'https://buenosaires.gob.ar/tramites/permiso-de-uso-precario-en-las-ferias-de-manualistas'
    }
  },
  {
    id: 'palmeras-bar-del-glorias-2026-12-06',
    touristRelevant: true,
    titleEn: 'Los Palmeras Tribute · Sunday Lunch Show & Dancing',
    descriptionEn:
      'Festive Argentine cumbia tribute lunch show and dancing at El Bar del Glorias.',
    priceLabelEn: 'Cover / lunch show',
    venueId: 'bar-del-glorias',
    venueName: 'El Bar del Glorias',
    title: 'Tributo a Los Palmeras · Almuerzo show y baile',
    description:
      'Mediodía de almuerzo show, imitaciones y baile en vivo con tributo a Los Palmeras (Producciones marianshow).',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Andalgalá 1982',
    mapsQuery: 'El Bar del Glorias, Andalgalá 1982, Mataderos, CABA, Argentina',
    startsAt: '2026-12-06T13:00:00-03:00',
    endsAt: '2026-12-06T16:30:00-03:00',
    timeLabel: '13:00 hs (mediodía)',
    priceLabel: 'Entrada $10.000 (Passline)',
    isFree: false,
    highlightTag: 'Música y baile · Bar Notable',
    source: {
      label: 'Passline',
      url: 'https://www.passline.com/eventos/tributo-a-los-palmeras-en-bar-del-glorias'
    },
    photoId: 'losPalmerasLive'
  },
  {
    id: 'manualistas-alberdi-2026-12-08',
    touristRelevant: true,
    titleEn: 'Parque Alberdi Artisans Fair (National Holiday)',
    descriptionEn:
      'Special holiday edition of the Parque Alberdi local makers and handicrafts fair.',
    priceLabelEn: 'Free admission',
    venueId: 'parque-alberdi',
    venueName: 'Feria de Manualistas · Parque Alberdi',
    title: 'Feria de Manualistas en Parque Alberdi (Feriado 8/12)',
    description:
      'Edición por feriado nacional (Inmaculada Concepción de María) de la feria de manualistas del GCBA sobre Parque Alberdi, de 10 a 20 hs.',
    category: 'Feria',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Lisandro de la Torre y Av. Directorio',
    mapsQuery: 'Parque Alberdi, Av. Lisandro de la Torre y Av. Directorio, Mataderos, CABA, Argentina',
    startsAt: '2026-12-08T10:00:00-03:00',
    endsAt: '2026-12-08T20:00:00-03:00',
    timeLabel: '10:00 a 20:00 hs',
    priceLabel: 'Acceso libre y gratuito',
    isFree: true,
    highlightTag: 'Feriado · Feria GCBA',
    source: {
      label: 'Espacio Público (GCBA)',
      url: 'https://buenosaires.gob.ar/tramites/permiso-de-uso-precario-en-las-ferias-de-manualistas'
    },
    photoId: 'feriaArtesanosBa'
  },
  {
    id: 'camilo-sesto-glorias-2026-12-10',
    touristRelevant: true,
    titleEn: 'Camilo Sesto Tribute · Live at El Bar del Glorias',
    descriptionEn:
      'Live tribute concert to Spanish ballad icon Camilo Sesto at the historic El Bar del Glorias in Mataderos.',
    priceLabelEn: 'Tickets from ARS $10,000 (Passline)',
    venueId: 'bar-del-glorias',
    venueName: 'El Bar del Glorias',
    title: 'Camilo Sesto en Mataderos (tributo)',
    description:
      'Show tributo a Camilo Sesto en El Bar del Glorias de Mataderos. Entradas anticipadas a la venta mediante Passline.',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Andalgalá 1982',
    mapsQuery: 'El Bar del Glorias, Andalgalá 1982, Mataderos, CABA, Argentina',
    startsAt: '2026-12-10T20:30:00-03:00',
    endsAt: '2026-12-10T23:00:00-03:00',
    timeLabel: '20:30 hs',
    priceLabel: 'Entradas desde $10.000 (Passline)',
    isFree: false,
    highlightTag: 'Música en vivo · Bar Notable',
    source: {
      label: 'Eleven Flow / Pogo',
      url: 'https://elevenflow.app/events/camilo-sesto-en-mataderos-20261210-z019'
    },
    coverImage: {
      src: '/agenda/camilo-sesto-glorias.jpg',
      alt: 'Flyer oficial del show tributo a Camilo Sesto en El Bar del Glorias (Mataderos).',
      author: 'Difusión oficial del evento (Passline)',
      license: 'Material promocional del evento',
      licenseUrl: 'https://elevenflow.app/events/camilo-sesto-en-mataderos-20261210-z019',
      objectPosition: '50% 50%'
    }
  },
  {
    id: 'manualistas-alberdi-2026-12-13',
    touristRelevant: true,
    titleEn: 'Parque Alberdi Artisans & Makers Fair',
    descriptionEn:
      'Open-air Sunday crafts fair in Parque Alberdi, easy to combine with Feria de Mataderos.',
    priceLabelEn: 'Free admission',
    venueId: 'parque-alberdi',
    venueName: 'Feria de Manualistas · Parque Alberdi',
    title: 'Feria de Manualistas en Parque Alberdi',
    description:
      'Edición dominical de la feria oficial de manualidades, textiles, cerámica, madera y decoración en Parque Alberdi.',
    category: 'Feria',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Lisandro de la Torre y Av. Directorio',
    mapsQuery: 'Parque Alberdi, Av. Lisandro de la Torre y Av. Directorio, Mataderos, CABA, Argentina',
    startsAt: '2026-12-13T10:00:00-03:00',
    endsAt: '2026-12-13T20:00:00-03:00',
    timeLabel: '10:00 a 20:00 hs',
    priceLabel: 'Acceso libre y gratuito',
    isFree: true,
    highlightTag: 'Feria barrial · GCBA',
    source: {
      label: 'Espacio Público (GCBA)',
      url: 'https://buenosaires.gob.ar/tramites/permiso-de-uso-precario-en-las-ferias-de-manualistas'
    }
  },
  {
    id: 'fiab-mataderos-2026-12-15',
    touristRelevant: false,
    venueId: 'fiab-mataderos',
    venueName: 'FIAB 10 · Mataderos',
    title: 'Feria Itinerante de Abastecimiento Barrial (FIAB 10)',
    description:
      'Feria itinerante semanal de abastecimiento de alimentos frescos en Basualdo al 800, con precios concertados por la Ciudad.',
    category: 'Feria',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Basualdo 800 (entre Manuel Artigas y Av. Juan B. Alberdi)',
    mapsQuery: 'Basualdo 800, Mataderos, CABA, Argentina',
    startsAt: '2026-12-15T08:00:00-03:00',
    endsAt: '2026-12-15T14:00:00-03:00',
    timeLabel: '08:00 a 14:00 hs',
    priceLabel: 'Acceso libre · Abastecimiento GCBA',
    isFree: true,
    highlightTag: 'FIAB · Todos los martes',
    source: {
      label: 'Ferias de la Ciudad (GCBA)',
      url: 'https://buenosaires.gob.ar/gcaba_historico/ubicaciones-y-horarios'
    },
    relatedNotaSlug: 'la-fiab-en-mataderos',
    photoId: 'fiabCiudad'
  },
  {
    id: 'dyango-bar-del-glorias-2026-12-17',
    touristRelevant: true,
    titleEn: 'Dyango Tribute · Live at El Bar del Glorias',
    descriptionEn:
      'Evening tribute concert to Dyango inside the historic Bar Notable at Club Glorias Argentinas.',
    priceLabelEn: 'Tickets from ARS $10,000 (Passline)',
    venueId: 'bar-del-glorias',
    venueName: 'El Bar del Glorias',
    title: 'Tributo a Dyango en Mataderos',
    description:
      'Recital tributo a Dyango en el bar notable del Club Glorias Argentinas. Entradas anticipadas disponibles vía Passline.',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Andalgalá 1982',
    mapsQuery: 'El Bar del Glorias, Andalgalá 1982, Mataderos, CABA, Argentina',
    startsAt: '2026-12-17T20:30:00-03:00',
    endsAt: '2026-12-17T23:00:00-03:00',
    timeLabel: '20:30 hs',
    priceLabel: 'Entradas desde $10.000 (Passline)',
    isFree: false,
    highlightTag: 'Música en vivo · Bar Notable',
    source: {
      label: 'Pogo / Passline',
      url: 'https://pogo.ar/evento/tributo-a-dyango-caba-2026-12-17/'
    },
    photoId: 'dyangoRetrato'
  },
  {
    id: 'manualistas-alberdi-2026-12-20',
    touristRelevant: true,
    titleEn: 'Parque Alberdi Artisans & Makers Fair',
    descriptionEn:
      'Sunday local artisans fair in Parque Alberdi, great for handmade holiday gifts.',
    priceLabelEn: 'Free admission',
    venueId: 'parque-alberdi',
    venueName: 'Feria de Manualistas · Parque Alberdi',
    title: 'Feria de Manualistas en Parque Alberdi',
    description:
      'Paseo dominical de manualistas, emprendimientos artesanales y regalos de fin de año en Parque Alberdi.',
    category: 'Feria',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Lisandro de la Torre y Av. Directorio',
    mapsQuery: 'Parque Alberdi, Av. Lisandro de la Torre y Av. Directorio, Mataderos, CABA, Argentina',
    startsAt: '2026-12-20T10:00:00-03:00',
    endsAt: '2026-12-20T20:00:00-03:00',
    timeLabel: '10:00 a 20:00 hs',
    priceLabel: 'Acceso libre y gratuito',
    isFree: true,
    highlightTag: 'Feria barrial · GCBA',
    source: {
      label: 'Espacio Público (GCBA)',
      url: 'https://buenosaires.gob.ar/tramites/permiso-de-uso-precario-en-las-ferias-de-manualistas'
    }
  },
  {
    id: 'fiab-mataderos-2026-12-22',
    touristRelevant: false,
    venueId: 'fiab-mataderos',
    venueName: 'FIAB 10 · Mataderos',
    title: 'Feria Itinerante de Abastecimiento Barrial (FIAB 10)',
    description:
      'Edición previa a las fiestas de la feria oficial de abastecimiento en Basualdo al 800, con venta de alimentos frescos de 8 a 14 hs.',
    category: 'Feria',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Basualdo 800 (entre Manuel Artigas y Av. Juan B. Alberdi)',
    mapsQuery: 'Basualdo 800, Mataderos, CABA, Argentina',
    startsAt: '2026-12-22T08:00:00-03:00',
    endsAt: '2026-12-22T14:00:00-03:00',
    timeLabel: '08:00 a 14:00 hs',
    priceLabel: 'Acceso libre · Abastecimiento GCBA',
    isFree: true,
    highlightTag: 'FIAB · Semana navideña',
    source: {
      label: 'Ferias de la Ciudad (GCBA)',
      url: 'https://buenosaires.gob.ar/gcaba_historico/ubicaciones-y-horarios'
    },
    relatedNotaSlug: 'la-fiab-en-mataderos',
    photoId: 'fiabCiudad'
  },
  {
    id: 'manualistas-alberdi-2026-12-27',
    touristRelevant: true,
    titleEn: 'Parque Alberdi Artisans Fair · Last Sunday of the Year',
    descriptionEn:
      'Year-end Sunday edition of the Parque Alberdi crafts and makers fair.',
    priceLabelEn: 'Free admission',
    venueId: 'parque-alberdi',
    venueName: 'Feria de Manualistas · Parque Alberdi',
    title: 'Feria de Manualistas en Parque Alberdi · Último domingo del año',
    description:
      'Último domingo de 2026 de la feria de manualistas del GCBA sobre Parque Alberdi, con puestos artesanales de 10 a 20 hs.',
    category: 'Feria',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Lisandro de la Torre y Av. Directorio',
    mapsQuery: 'Parque Alberdi, Av. Lisandro de la Torre y Av. Directorio, Mataderos, CABA, Argentina',
    startsAt: '2026-12-27T10:00:00-03:00',
    endsAt: '2026-12-27T20:00:00-03:00',
    timeLabel: '10:00 a 20:00 hs',
    priceLabel: 'Acceso libre y gratuito',
    isFree: true,
    highlightTag: 'Último domingo del año',
    source: {
      label: 'Espacio Público (GCBA)',
      url: 'https://buenosaires.gob.ar/tramites/permiso-de-uso-precario-en-las-ferias-de-manualistas'
    }
  },
  {
    id: 'veterinaria-salaberry-2026-12-28',
    touristRelevant: false,
    venueId: 'plaza-salaberry',
    venueName: 'Plaza Salaberry',
    title: 'Atención veterinaria gratuita para perros y gatos',
    description:
      'El cronograma de Animales BA anota atención veterinaria en Plaza Salaberry el lunes 28 y el martes 29 y miércoles 30 de diciembre. No es el operativo de vacunación antirrábica. La atención clínica se pide con turno online.',
    category: 'Comunidad',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Juan B. Alberdi y Pilar',
    mapsQuery: 'Plaza Salaberry, Av. Juan B. Alberdi y Pilar, Mataderos, CABA, Argentina',
    startsAt: '2026-12-28T09:00:00-03:00',
    endsAt: '2026-12-30T17:00:00-03:00',
    isMultiDay: true,
    dateBadge: '28 al 30 dic',
    timeLabel: 'Lun 28, mar 29 y mié 30/12',
    priceLabel: 'Gratuita · Atención clínica con turno online',
    isFree: true,
    highlightTag: 'Animales BA · Turno previo',
    source: {
      label: 'Animales BA (GCBA)',
      url: 'https://buenosaires.gob.ar/atencion-veterinaria-y-castraciones-gratuitas'
    }
  },
  {
    id: 'fiab-mataderos-2026-12-29',
    touristRelevant: false,
    venueId: 'fiab-mataderos',
    venueName: 'FIAB 10 · Mataderos',
    title: 'Feria Itinerante de Abastecimiento Barrial (FIAB 10)',
    description:
      'Último martes del año de la feria móvil oficial de abastecimiento en Mataderos sobre Basualdo al 800, de 8 a 14 hs.',
    category: 'Feria',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Basualdo 800 (entre Manuel Artigas y Av. Juan B. Alberdi)',
    mapsQuery: 'Basualdo 800, Mataderos, CABA, Argentina',
    startsAt: '2026-12-29T08:00:00-03:00',
    endsAt: '2026-12-29T14:00:00-03:00',
    timeLabel: '08:00 a 14:00 hs',
    priceLabel: 'Acceso libre · Abastecimiento GCBA',
    isFree: true,
    highlightTag: 'FIAB · Último martes 2026',
    source: {
      label: 'Ferias de la Ciudad (GCBA)',
      url: 'https://buenosaires.gob.ar/gcaba_historico/ubicaciones-y-horarios'
    },
    relatedNotaSlug: 'la-fiab-en-mataderos',
    photoId: 'fiabCiudad'
  },
  {
    id: 'primeros-auxilios-mascotas-2026-12-01',
    venueId: 'comuna-9-mataderos',
    venueName: 'Comuna 9 · Mataderos',
    title: 'Taller de primeros auxilios para perros y gatos',
    description:
      'Encuentro dictado por especialistas para reconocer situaciones de urgencia en mascotas (dificultad respiratoria, hemorragias, traumatismos o intoxicaciones) y saber cómo asistirlas hasta llegar a la consulta veterinaria. Organizado por la Comuna 9 con cupos limitados; el GCBA informa la dirección exacta en Mataderos y el horario de ingreso al confirmar la inscripción.',
    category: 'Comunidad',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Mataderos (sede exacta confirmada por GCBA al asignar cupo)',
    mapsQuery: 'Mataderos, Comuna 9, CABA, Argentina',
    startsAt: '2026-12-01T15:00:00-03:00',
    endsAt: '2026-12-01T18:00:00-03:00',
    timeLabel: 'Martes 1/12 por la tarde (horario exacto por confirmación)',
    priceLabel: 'Gratuito · Inscripción online previa (cupos limitados)',
    isFree: true,
    highlightTag: 'Mascotas · Inscripción previa',
    source: {
      label: 'Formulario oficial GCBA',
      url: 'https://www.formulariosgcba.gob.ar/lVPmwqM1YvLv7QepbBZ5/canal/facebook',
      note: 'Convocatoria de la Comuna 9 con inscripción online en formulario oficial del GCBA. Dirección exacta y hora de inicio se informan al confirmar el cupo.'
    },
    photoId: 'animalesBaMovil'
  },
  {
    id: 'escuela-musica-6-inscripcion-2026-12-01',
    touristRelevant: false,
    venueId: 'escuela-musica-6',
    venueName: 'Escuela de Música N° 6 (D.E. 13)',
    title: 'Inscripción 2027 a la Escuela de Música gratuita de Mataderos',
    description:
      'Inscripción presencial al ciclo lectivo 2027 para chicos y chicas de 7 años (cumplidos al 30/6/2027) a 13 años en la Escuela de Música de Gestión Estatal de Mataderos (funciona en el edificio de la Escuela N° 3, turno vespertino a contraturno). Se enseñan instrumentos (piano, guitarra, violín, vientos, bandoneón, percusión), canto coral, orquesta y danzas folklóricas. Para alumnos regulares 2026, la reinscripción 2027 se realiza mediante el formulario online publicado por la escuela. Consultas: 4641-0679.',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Larrazábal 1556 (entre Tapalqué y José E. Rodó) · Escuela N° 3',
    mapsQuery: 'Av. Larrazabal 1556, Mataderos, CABA, Argentina',
    startsAt: '2026-12-01T17:00:00-03:00',
    endsAt: '2026-12-11T19:00:00-03:00',
    isMultiDay: true,
    dateBadge: '1 al 11 dic',
    timeLabel: 'Lunes a viernes de 17:00 a 19:00 hs (del 1 al 11/12)',
    priceLabel: 'Gratuita · Presencial (nuevos) / Online (regulares)',
    isFree: true,
    highlightTag: 'Educación musical · 7 a 13 años',
    actionLink: {
      label: 'Formulario reinscripción 2027 (regulares)',
      url: 'https://forms.gle/mp4JKp66nQie2fNz6'
    },
    source: {
      label: 'Blog oficial · Escuela de Música N° 6',
      url: 'https://escuelademusica6de13.blogspot.com/2026/12/inscripcion-2027-alumnos-regulares-2026.html?m=1'
    },
    photoId: 'escuelaMusica6'
  },
  {
    id: 'vantage-carina-plena-2026-12-04',
    touristRelevant: true,
    titleEn: 'Carina Plena · Live Music Night at VANTAGE',
    descriptionEn:
      'Live music evening on the Av. Emilio Castro dining corridor in neighboring Barrio Naón.',
    priceLabelEn: 'Table reservation / cover',
    venueId: 'vantage',
    venueName: 'VANTAGE Resto Bar',
    title: 'Carina Plena en vivo',
    description:
      'Show en vivo de Carina Plena en el escenario de VANTAGE Resto Bar, sobre Av. Emilio Castro en Barrio Naón (Mataderos). Producción de La Boheme Live.',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Emilio Castro 7614 · Barrio Naón',
    mapsQuery: 'Av. Emilio Castro 7614, Mataderos, CABA, Argentina',
    startsAt: '2026-12-04T21:00:00-03:00',
    endsAt: '2026-12-04T23:30:00-03:00',
    timeLabel: '21:00 hs',
    priceLabel: 'Con entrada · Ver disponibilidad en Passline',
    isFree: false,
    highlightTag: 'Música en vivo · Barrio Naón',
    source: {
      label: 'Passline',
      url: 'https://www.passline.com/eventos/carina-plena-vantage-583695'
    },
    coverImage: {
      src: '/agenda/carina-plena-vantage.jpg',
      alt: 'Flyer oficial del show de Carina Plena en VANTAGE Resto Bar (Barrio Naón).',
      author: 'La Boheme Live / Passline',
      license: 'Material promocional del evento',
      licenseUrl: 'https://www.passline.com/eventos/carina-plena-vantage-583695',
      objectPosition: '50% 50%'
    }
  },
  {
    id: 'vantage-kawsay-2026-12-05',
    touristRelevant: true,
    titleEn: 'Kawsay Rock · Live Band at VANTAGE',
    descriptionEn:
      'Live rock band performance by Kawsay at VANTAGE Resto Bar on Av. Emilio Castro.',
    priceLabelEn: 'Tickets ARS $10,000 (Passline)',
    venueId: 'vantage',
    venueName: 'VANTAGE Resto Bar',
    title: 'Kawsay en vivo',
    description:
      'Recital de Kawsay en el escenario de VANTAGE Resto Bar, en el corredor gastronómico de Av. Emilio Castro (Barrio Naón, Mataderos).',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Emilio Castro 7614 · Barrio Naón',
    mapsQuery: 'Av. Emilio Castro 7614, Mataderos, CABA, Argentina',
    startsAt: '2026-12-05T21:30:00-03:00',
    endsAt: '2026-12-05T23:00:00-03:00',
    timeLabel: '21:30 hs',
    priceLabel: 'Entrada $10.000 (Passline)',
    isFree: false,
    highlightTag: 'Música en vivo · Barrio Naón',
    source: {
      label: 'Passline',
      url: 'https://www.passline.com/eventos/kawsay-vantage'
    },
    coverImage: {
      src: '/agenda/kawsay-vantage.jpg',
      alt: 'Flyer oficial del show de Kawsay Rock en VANTAGE Resto Bar (Barrio Naón).',
      author: 'La Boheme Live / Passline',
      license: 'Material promocional del evento',
      licenseUrl: 'https://www.passline.com/eventos/kawsay-vantage',
      objectPosition: '50% 50%'
    }
  },
  {
    id: 'vantage-la-35-band-2026-12-05',
    touristRelevant: true,
    titleEn: 'La 35 Band · Late-Night Live Show at VANTAGE',
    descriptionEn:
      'Live rock and covers set in English and Spanish at VANTAGE Resto Bar on Av. Emilio Castro.',
    priceLabelEn: 'Advance ARS $10,000 · Door ARS $15,000',
    venueId: 'vantage',
    venueName: 'VANTAGE Resto Bar',
    title: 'La 35 Band en vivo',
    description:
      'Noche de banda en vivo en VANTAGE Resto Bar (Av. Emilio Castro 7614, Barrio Naón). Entradas anticipadas en Passline con opción en puerta.',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Emilio Castro 7614 · Barrio Naón',
    mapsQuery: 'Av. Emilio Castro 7614, Mataderos, CABA, Argentina',
    startsAt: '2026-12-05T22:30:00-03:00',
    endsAt: '2026-12-06T01:00:00-03:00',
    timeLabel: '22:30 hs',
    priceLabel: 'Anticipada $10.000 · Puerta $15.000 (Passline)',
    isFree: false,
    highlightTag: 'Música en vivo · Barrio Naón',
    source: {
      label: 'Passline',
      url: 'https://www.passline.com/eventos/la-35-band-vantage'
    },
    coverImage: {
      src: '/agenda/la-35-band-vantage.jpg',
      alt: 'Flyer oficial de La 35 Band en vivo en VANTAGE Resto Bar (Barrio Naón).',
      author: 'La Boheme Live / Passline',
      license: 'Material promocional del evento',
      licenseUrl: 'https://www.passline.com/eventos/la-35-band-vantage',
      objectPosition: '50% 50%'
    }
  },
  {
    id: 'vantage-escuela-matices-2026-12-06',
    touristRelevant: true,
    titleEn: 'Matices Vocal Showcase · Afternoon Live Music',
    descriptionEn:
      'Afternoon live vocal showcase at VANTAGE Resto Bar on Av. Emilio Castro.',
    priceLabelEn: 'Table reservation / cover',
    venueId: 'vantage',
    venueName: 'VANTAGE Resto Bar',
    title: 'Escuela Matices Canto · Muestra en vivo',
    description:
      'Presentación de tarde de alumnos y cantantes de Escuela Matices Canto en el escenario de VANTAGE Resto Bar (Av. Emilio Castro 7614, Barrio Naón).',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Emilio Castro 7614 · Barrio Naón',
    mapsQuery: 'Av. Emilio Castro 7614, Mataderos, CABA, Argentina',
    startsAt: '2026-12-06T15:00:00-03:00',
    endsAt: '2026-12-06T18:00:00-03:00',
    timeLabel: '15:00 hs',
    priceLabel: 'Con entrada · Ver disponibilidad en Passline',
    isFree: false,
    highlightTag: 'Muestra de canto · Barrio Naón',
    source: {
      label: 'Passline',
      url: 'https://www.passline.com/eventos/escuela-matices-canto'
    },
    coverImage: {
      src: '/agenda/escuela-matices-vantage.jpg',
      alt: 'Flyer oficial de Escuela Matices Canto en vivo en VANTAGE Resto Bar.',
      author: 'La Boheme Live / Passline',
      license: 'Material promocional del evento',
      licenseUrl: 'https://www.passline.com/eventos/escuela-matices-canto',
      objectPosition: '50% 50%'
    }
  },
  {
    id: 'vantage-rock-en-vantage-2026-12-07',
    touristRelevant: true,
    titleEn: 'Rock Night at VANTAGE: 3 Live Local Bands',
    descriptionEn:
      'Holiday-eve rock showcase featuring Fuego Cruzado, Dr Cover and Ascensor on Av. Emilio Castro.',
    priceLabelEn: 'Tickets ARS $10,000 (Passline)',
    venueId: 'vantage',
    venueName: 'VANTAGE Resto Bar',
    title: 'Rock en VANTAGE: Fuego Cruzado, Dr Cover y Ascensor',
    description:
      'Fecha triple de rock en víspera del feriado del 8 de diciembre en Barrio Naón: Fuego Cruzado (pop rock), Dr Cover (clásicos de los 80 y 90) y Ascensor (power rock). Produce 27 Records Shows.',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Emilio Castro 7614 · Barrio Naón',
    mapsQuery: 'Av. Emilio Castro 7614, Mataderos, CABA, Argentina',
    startsAt: '2026-12-07T21:00:00-03:00',
    endsAt: '2026-12-07T23:30:00-03:00',
    timeLabel: '21:00 hs (víspera de feriado)',
    priceLabel: 'Entrada general $10.000 (Passline)',
    isFree: false,
    highlightTag: 'Rock · Víspera feriado',
    source: {
      label: 'Passline',
      url: 'https://www.passline.com/eventos/rock-en-vantage'
    },
    coverImage: {
      src: '/agenda/rock-en-vantage.jpg',
      alt: 'Flyer oficial de Rock en VANTAGE con Ascensor, Sr. Gómez y Dr. Cover.',
      author: '27 Records Shows / Passline',
      license: 'Material promocional del evento',
      licenseUrl: 'https://www.passline.com/eventos/rock-en-vantage',
      objectPosition: '50% 50%'
    }
  },
  {
    id: 'vantage-abye-2026-12-11',
    touristRelevant: true,
    titleEn: 'ABYE Live · Evening Concert at VANTAGE',
    descriptionEn:
      'Live music set by ABYE at VANTAGE Resto Bar on Av. Emilio Castro in Barrio Naón, Mataderos.',
    priceLabelEn: 'Tickets ARS $12,000 (Passline)',
    venueId: 'vantage',
    venueName: 'VANTAGE Resto Bar',
    title: 'ABYE en vivo',
    description:
      'Presentación de ABYE en vivo en VANTAGE Resto Bar, sobre Av. Emilio Castro 7614 (Barrio Naón, Mataderos).',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Emilio Castro 7614 · Barrio Naón',
    mapsQuery: 'Av. Emilio Castro 7614, Mataderos, CABA, Argentina',
    startsAt: '2026-12-11T20:00:00-03:00',
    endsAt: '2026-12-11T22:00:00-03:00',
    timeLabel: '20:00 hs',
    priceLabel: 'Entrada $12.000 (Passline)',
    isFree: false,
    highlightTag: 'Música en vivo · Barrio Naón',
    source: {
      label: 'Passline',
      url: 'https://www.passline.com/eventos/abye-vantage'
    },
    coverImage: {
      src: '/agenda/abye-vantage.jpg',
      alt: 'Flyer oficial de ABYE en vivo en VANTAGE Resto Bar.',
      author: 'La Boheme Live / Passline',
      license: 'Material promocional del evento',
      licenseUrl: 'https://www.passline.com/eventos/abye-vantage',
      objectPosition: '50% 50%'
    }
  },
  {
    id: 'vantage-ultra-disco-funk-2026-12-11',
    touristRelevant: true,
    titleEn: 'Ultra Disco Funk Night at VANTAGE',
    descriptionEn:
      'Late-night disco and funk party at VANTAGE Resto Bar in Barrio Naón, produced by La Boheme Live.',
    priceLabelEn: 'Ticketed · Check availability on Passline',
    venueId: 'vantage',
    venueName: 'VANTAGE Resto Bar',
    title: 'Fiesta Ultra Disco Funk',
    description:
      'Noche de disco y funk en VANTAGE Resto Bar (Av. Emilio Castro 7614, Barrio Naón). Producción de La Boheme Live.',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Emilio Castro 7614 · Barrio Naón',
    mapsQuery: 'Av. Emilio Castro 7614, Mataderos, CABA, Argentina',
    startsAt: '2026-12-11T21:00:00-03:00',
    endsAt: '2026-12-12T01:00:00-03:00',
    timeLabel: '21:00 hs',
    priceLabel: 'Con entrada · Ver disponibilidad en Passline',
    isFree: false,
    highlightTag: 'Fiesta · Disco & Funk',
    source: {
      label: 'Passline',
      url: 'https://www.passline.com/eventos/fiesta-ultra-disco-funk-vantage'
    },
    coverImage: {
      src: '/agenda/ultra-disco-funk-vantage.jpg',
      alt: 'Flyer oficial de Fiesta Ultra Disco Funk 70s/80s en VANTAGE Resto Bar.',
      author: 'La Boheme Live / Passline',
      license: 'Material promocional del evento',
      licenseUrl: 'https://www.passline.com/eventos/fiesta-ultra-disco-funk-vantage',
      objectPosition: '50% 50%'
    }
  },
  {
    id: 'vantage-a-viva-voz-2026-12-12',
    touristRelevant: true,
    titleEn: 'A Viva Voz · Live Music at VANTAGE',
    descriptionEn:
      'Live musical show by A Viva Voz on stage at VANTAGE Resto Bar in Barrio Naón, Mataderos.',
    priceLabelEn: 'Ticketed · Check availability on Passline',
    venueId: 'vantage',
    venueName: 'VANTAGE Resto Bar',
    title: 'A Viva Voz en vivo',
    description:
      'Show musical de A Viva Voz en el escenario de VANTAGE Resto Bar (Av. Emilio Castro 7614, Barrio Naón, Mataderos).',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Emilio Castro 7614 · Barrio Naón',
    mapsQuery: 'Av. Emilio Castro 7614, Mataderos, CABA, Argentina',
    startsAt: '2026-12-12T21:00:00-03:00',
    endsAt: '2026-12-12T23:30:00-03:00',
    timeLabel: '21:00 hs',
    priceLabel: 'Con entrada · Ver disponibilidad en Passline',
    isFree: false,
    highlightTag: 'Música en vivo · Barrio Naón',
    source: {
      label: 'Passline',
      url: 'https://www.passline.com/eventos/a-viva-voz-vantage'
    },
    coverImage: {
      src: '/agenda/a-viva-voz-vantage.jpg',
      alt: 'Flyer oficial de A Viva Voz en vivo en VANTAGE Resto Bar.',
      author: 'La Boheme Live / Passline',
      license: 'Material promocional del evento',
      licenseUrl: 'https://www.passline.com/eventos/a-viva-voz-vantage',
      objectPosition: '50% 50%'
    }
  },
  {
    id: 'vantage-henry-pasion-2026-12-17',
    touristRelevant: true,
    titleEn: 'Henry Pasión · Live Night at VANTAGE',
    descriptionEn:
      'Evening live concert by Henry Pasión at VANTAGE Resto Bar on Av. Emilio Castro in Barrio Naón.',
    priceLabelEn: 'Ticketed · Check availability on Passline',
    venueId: 'vantage',
    venueName: 'VANTAGE Resto Bar',
    title: 'Henry Pasión en vivo',
    description:
      'Presentación nocturna de Henry Pasión en VANTAGE Resto Bar (Av. Emilio Castro 7614, Barrio Naón).',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Emilio Castro 7614 · Barrio Naón',
    mapsQuery: 'Av. Emilio Castro 7614, Mataderos, CABA, Argentina',
    startsAt: '2026-12-17T20:00:00-03:00',
    endsAt: '2026-12-17T22:30:00-03:00',
    timeLabel: '20:00 hs',
    priceLabel: 'Con entrada · Ver disponibilidad en Passline',
    isFree: false,
    highlightTag: 'Música en vivo · Barrio Naón',
    source: {
      label: 'Passline',
      url: 'https://www.passline.com/eventos/henry-pasion-vantage'
    },
    coverImage: {
      src: '/agenda/henry-pasion-vantage.jpg',
      alt: 'Flyer oficial de Henry Pasión en VANTAGE Resto Bar.',
      author: 'La Boheme Live / Passline',
      license: 'Material promocional del evento',
      licenseUrl: 'https://www.passline.com/eventos/henry-pasion-vantage',
      objectPosition: '50% 50%'
    }
  },
  {
    id: 'vantage-cantentodos-2026-12-18',
    touristRelevant: true,
    titleEn: 'Cantentodos · Live Sing-Along Show at VANTAGE',
    descriptionEn:
      'Interactive live music night and sing-along show with Cantentodos at VANTAGE Resto Bar in Barrio Naón.',
    priceLabelEn: 'Ticketed · Check availability on Passline',
    venueId: 'vantage',
    venueName: 'VANTAGE Resto Bar',
    title: 'Cantentodos en VANTAGE',
    description:
      'Encuentro musical y show en vivo de Cantentodos en VANTAGE Resto Bar (Av. Emilio Castro 7614, Barrio Naón). Produce La Boheme Live.',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Emilio Castro 7614 · Barrio Naón',
    mapsQuery: 'Av. Emilio Castro 7614, Mataderos, CABA, Argentina',
    startsAt: '2026-12-18T20:00:00-03:00',
    endsAt: '2026-12-18T22:30:00-03:00',
    timeLabel: '20:00 hs',
    priceLabel: 'Con entrada · Ver disponibilidad en Passline',
    isFree: false,
    highlightTag: 'Música en vivo · Barrio Naón',
    source: {
      label: 'Passline',
      url: 'https://www.passline.com/eventos/cantentodos-vantage'
    },
    coverImage: {
      src: '/agenda/cantentodos-vantage.jpg',
      alt: 'Flyer oficial de Cantentodos en VANTAGE Resto Bar.',
      author: 'La Boheme Live / Passline',
      license: 'Material promocional del evento',
      licenseUrl: 'https://www.passline.com/eventos/cantentodos-vantage',
      objectPosition: '50% 50%'
    }
  },
  {
    id: 'lamadrid-fantasia-ruedas-2026-12-19',
    touristRelevant: true,
    titleEn: 'Fantasy on Wheels: Movie Night · Artistic Roller Skating Show',
    descriptionEn:
      'Annual family-friendly artistic roller skating show at Club Social y Deportivo Lamadrid, featuring choreography inspired by classic cinema.',
    priceLabelEn: 'Advance tickets ARS $12,000',
    venueId: 'lamadrid-mataderos',
    venueName: 'Club Social y Deportivo Lamadrid',
    title: 'Fantasía sobre ruedas: Noche de películas',
    description:
      'Nueva edición de Fantasía sobre ruedas, el show de patín artístico del Club Social y Deportivo Lamadrid. Las patinadoras del club recorren el mundo del cine con música y movimiento. Una noche para ir en familia.',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Carhué 2049',
    mapsQuery: 'Club Social y Deportivo Lamadrid, Carhué 2049, Mataderos, CABA, Argentina',
    startsAt: '2026-12-19T20:00:00-03:00',
    endsAt: '2026-12-19T20:00:00-03:00',
    timeLabel: '20:00 hs',
    priceLabel: 'Entrada anticipada $12.000',
    isFree: false,
    highlightTag: 'Patín artístico',
    source: {
      label: 'Instagram del club',
      url: 'https://www.instagram.com/p/DgV2k0vvpJM/'
    },
    photoId: 'lamadridFantasia',
    featured: true
  },
  {
    id: 'vantage-hugo-bistolfi-2026-12-19',
    touristRelevant: true,
    titleEn: 'Hugo Bistolfi (ex-Rata Blanca) · Live Rock Concert',
    descriptionEn:
      'Special live performance by Argentine rock keyboardist Hugo Bistolfi y Los Viajeros al Cosmos at VANTAGE.',
    priceLabelEn: 'Tickets ARS $15,000 (Passline)',
    venueId: 'vantage',
    venueName: 'VANTAGE Resto Bar',
    title: 'Hugo Bistolfi y Los Viajeros al Cosmos',
    description:
      'El histórico tecladista y compositor (ex Rata Blanca) se presenta junto a Los Viajeros al Cosmos en el escenario de VANTAGE Resto Bar, sobre Av. Emilio Castro 7614 (Barrio Naón, Mataderos).',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Emilio Castro 7614 · Barrio Naón',
    mapsQuery: 'Av. Emilio Castro 7614, Mataderos, CABA, Argentina',
    startsAt: '2026-12-19T21:00:00-03:00',
    endsAt: '2026-12-19T23:30:00-03:00',
    timeLabel: '21:00 hs',
    priceLabel: 'Entrada $15.000 (Passline)',
    isFree: false,
    highlightTag: 'Destacado · Rock en Barrio Naón',
    source: {
      label: 'Passline',
      url: 'https://www.passline.com/eventos/hugo-bistolfi-vantage'
    },
    coverImage: {
      src: '/agenda/hugo-bistolfi-vantage.jpg',
      alt: 'Flyer oficial de Hugo Bistolfi y Los Viajeros al Cosmos (ex tecladista de Rata Blanca) en VANTAGE Resto Bar.',
      author: 'La Boheme Live / Passline',
      license: 'Material promocional del evento',
      licenseUrl: 'https://www.passline.com/eventos/hugo-bistolfi-vantage',
      objectPosition: '50% 50%'
    },
    featured: true
  },
  {
    id: 'vantage-fuerza-stereo-2026-12-26',
    touristRelevant: true,
    titleEn: 'Fuerza Stereo · Soda Stereo Tribute Show',
    descriptionEn:
      'Live tribute to legendary Argentine rock band Soda Stereo at VANTAGE Resto Bar.',
    priceLabelEn: 'Tickets ARS $20,000 (Passline)',
    venueId: 'vantage',
    venueName: 'VANTAGE Resto Bar',
    title: 'Fuerza Stereo · Tributo a Soda Stereo',
    description:
      'Cierre del último sábado del año en Barrio Naón con el show tributo a Soda Stereo de Fuerza Stereo en VANTAGE Resto Bar (Av. Emilio Castro 7614).',
    category: 'Cultura',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Emilio Castro 7614 · Barrio Naón',
    mapsQuery: 'Av. Emilio Castro 7614, Mataderos, CABA, Argentina',
    startsAt: '2026-12-26T23:00:00-03:00',
    endsAt: '2026-12-27T01:30:00-03:00',
    timeLabel: '23:00 hs',
    priceLabel: 'Entrada $20.000 (Passline)',
    isFree: false,
    highlightTag: 'Destacado · Tributo Soda Stereo',
    source: {
      label: 'Passline',
      url: 'https://www.passline.com/eventos/fuerza-stereo-vantage'
    },
    photoId: 'sodaStereoCerati'
  },
  {
    id: 'cesac-4-testeo-vih-salaberry-2026-12-01',
    venueId: 'plaza-salaberry',
    venueName: 'CeSAC N° 4 · Plaza Salaberry',
    title: 'Test rápido gratuito de VIH y sífilis (Día Mundial del VIH)',
    description:
      'Jornada de prevención, consejería y test rápido gratuito de VIH y sífilis en el CeSAC N° 4 sobre Plaza Salaberry, dentro de la campaña porteña por el Día Mundial de la Respuesta al VIH. El test rápido brinda resultado orientativo en unos 15 minutos con atención gratuita y confidencial.',
    category: 'Comunidad',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Pilar y Av. Juan B. Alberdi (Plaza Salaberry)',
    mapsQuery: 'CeSAC 4, Pilar y Av. Juan B. Alberdi, Mataderos, CABA, Argentina',
    startsAt: '2026-12-01T10:00:00-03:00',
    endsAt: '2026-12-01T13:00:00-03:00',
    timeLabel: 'Martes 1/12 · 10:00 a 13:00 hs',
    priceLabel: 'Gratuito · Sin turno previo (atención abierta)',
    isFree: true,
    highlightTag: 'Salud pública · Plaza Salaberry',
    source: {
      label: 'Ministerio de Salud (GCBA)',
      url: 'https://buenosaires.gob.ar/noticias/dia-mundial-del-vih-la-ciudad-impulsa-actividades-de-prevencion-y-testeo-en-hospitales-y'
    },
    photoId: 'testeoVihCiudad'
  },
  {
    id: 'nueva-chicago-colonia-verano-2026-12-21',
    touristRelevant: false,
    venueId: 'nueva-chicago-polideportivo',
    venueName: 'Polideportivo Nueva Chicago',
    title: 'Colonia de Verano 2026-2027 de Nueva Chicago',
    description:
      'Temporada de colonia recreativa y deportiva para chicas y chicos de 3 a 14 años en el Polideportivo de Nueva Chicago, con natación, fútbol, vóley, handball, hockey y básquet. Opciones de turno mañana (9 a 13 hs), tarde (13 a 17 hs) o jornada completa (9 a 17 hs). Inscripción presencial diaria de 13 a 20 hs con DNI y apto físico.',
    category: 'Comunidad',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Lisandro de la Torre 2288',
    mapsQuery: 'Polideportivo Nueva Chicago, Av. Lisandro de la Torre 2288, Mataderos, CABA, Argentina',
    startsAt: '2026-12-21T09:00:00-03:00',
    endsAt: '2027-02-12T17:00:00-03:00',
    isMultiDay: true,
    dateBadge: '21 dic al 12 feb',
    timeLabel: 'Mañana 9–13 hs · Tarde 13–17 hs · Completa 9–17 hs',
    priceLabel: 'Arancelada · Temp. completa desde $515.000 (socios/deportistas)',
    isFree: false,
    highlightTag: 'Verano 2027 · 3 a 14 años',
    source: {
      label: 'Club Atlético Nueva Chicago',
      url: 'https://nuevachicago.com.ar/novedades/inscripciones-abiertas-para-la-colonia-de-verano-2026-2027'
    }
  },
  {
    id: 'nueva-chicago-pileta-2026-12-22',
    touristRelevant: false,
    venueId: 'nueva-chicago-polideportivo',
    venueName: 'Polideportivo Nueva Chicago',
    title: 'Temporada de Pileta 2026-2027 en Nueva Chicago',
    description:
      'Apertura del natatorio del Polideportivo de Nueva Chicago para la temporada de verano, del 22 de diciembre al 28 de febrero de 2027, con horario diario de 10 a 20 hs en Av. Lisandro de la Torre 2288.',
    category: 'Comunidad',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Av. Lisandro de la Torre 2288',
    mapsQuery: 'Polideportivo Nueva Chicago, Av. Lisandro de la Torre 2288, Mataderos, CABA, Argentina',
    startsAt: '2026-12-22T10:00:00-03:00',
    endsAt: '2027-02-28T20:00:00-03:00',
    isMultiDay: true,
    dateBadge: '22 dic al 28 feb',
    timeLabel: 'Apertura 10:00 hs · Cierre 20:00 hs',
    priceLabel: 'Consultar aranceles e ingreso en el Polideportivo',
    isFree: false,
    highlightTag: 'Natatorio · Temporada de verano',
    source: {
      label: '@NuevaChicago en X (web oficial)',
      url: 'https://x.com/NuevaChicago/status/2125602655510683868',
      note: 'Fechas y horario confirmados por el aviso de @NuevaChicago embebido en nuevachicago.com.ar (30/11/2026); valores de ingreso para socios e invitados se consultan en el Polideportivo.'
    }
  },
  {
    id: 'colonias-ba-dorrego-2027-01-04',
    touristRelevant: false,
    venueId: 'polideportivo-dorrego',
    venueName: 'Polideportivo Manuel Dorrego',
    title: 'Colonias Deportivas de Verano 2027 · Sede Dorrego',
    description:
      'Colonia deportiva, recreativa y cultural gratuita del Gobierno de la Ciudad para chicas y chicos de 4 a 12 años residentes en CABA, con desayuno, almuerzo y merienda incluidos bajo supervisión de profesores, médicos, nutricionistas y guardavidas. Preinscripción online abierta desde el 2/11 hasta agotar cupos.',
    category: 'Comunidad',
    barrio: 'Mataderos',
    ambito: 'Mataderos',
    place: 'Monte 6637',
    mapsQuery: 'Polideportivo Manuel Dorrego, Monte 6637, Mataderos, CABA, Argentina',
    startsAt: '2027-01-04T09:00:00-03:00',
    endsAt: '2027-01-29T16:00:00-03:00',
    isMultiDay: true,
    dateBadge: '4 al 29 ene 2027',
    timeLabel: 'Lunes a viernes de 9:00 a 16:00 hs',
    priceLabel: 'Gratuita · Preinscripción online GCBA (hasta agotar cupos)',
    isFree: true,
    highlightTag: 'Colonia GCBA · 4 a 12 años',
    source: {
      label: 'Deportes (GCBA)',
      url: 'https://buenosaires.gob.ar/jefatura-de-gabinete/deportes/polideportivo-dorrego'
    },
    featured: true
  }
];

export interface AgendaSpotGroup {
  id: string;
  label: string;
  kicker: string;
  barrioNote: string;
  ambito: EventAmbito;
  photoId?: FotoId;
  /** Coincide contra `item.venueId` o, para 'comuna-9', contra `item.ambito === 'Comuna 9'`. */
  match: (item: AgendaItem) => boolean;
}

export const AGENDA_SPOTS: AgendaSpotGroup[] = [
  {
    id: 'el-plata',
    label: 'El Plata',
    kicker: 'Av. Juan B. Alberdi 5765 · Mataderos',
    barrioNote: 'Mataderos',
    ambito: 'Mataderos',
    photoId: 'elPlata',
    match: (item) => item.venueId === 'el-plata'
  },
  {
    id: 'feria',
    label: 'Feria de Mataderos',
    kicker: 'Lisandro de la Torre y Av. de los Corrales · Mataderos',
    barrioNote: 'Mataderos',
    ambito: 'Mataderos',
    photoId: 'baile',
    match: (item) => item.venueId === 'feria'
  },
  {
    id: 'san-vicente',
    label: 'San Vicente de Paúl',
    kicker: 'Manuel Artigas 6150 · Mataderos',
    barrioNote: 'Mataderos',
    ambito: 'Mataderos',
    photoId: 'nocheTemplosCiudad',
    match: (item) => item.venueId === 'san-vicente'
  },
  {
    id: 'bar-del-glorias',
    label: 'El Bar del Glorias',
    kicker: 'Andalgalá 1982 · Club Glorias Argentinas · Mataderos',
    barrioNote: 'Mataderos',
    ambito: 'Mataderos',
    photoId: 'glorias',
    match: (item) => item.venueId === 'bar-del-glorias'
  },
  {
    id: 'vantage',
    label: 'VANTAGE Resto Bar',
    kicker: 'Av. Emilio Castro 7614 · Barrio Naón · Mataderos',
    barrioNote: 'Mataderos',
    ambito: 'Mataderos',
    photoId: 'escenarioMusicaVivo',
    match: (item) => item.venueId === 'vantage'
  },
  {
    id: 'cultural-republica',
    label: 'Cultural de la República',
    kicker: 'Av. Larrazábal 1346 · Mataderos',
    barrioNote: 'Mataderos',
    ambito: 'Mataderos',
    photoId: 'teatroTelon',
    match: (item) => item.venueId === 'cultural-republica'
  },
  {
    id: 'sale-mataderos',
    label: 'SALE MATADEROS',
    kicker: 'Alberdi, De los Corrales y Directorio · Mataderos',
    barrioNote: 'Mataderos',
    ambito: 'Mataderos',
    photoId: 'corrales',
    match: (item) => item.venueId === 'sale-mataderos'
  },
  {
    id: 'macedonio',
    label: 'Macedonio Fernández',
    kicker: 'Martiniano Leguizamón 1470 · Mataderos',
    barrioNote: 'Mataderos',
    ambito: 'Mataderos',
    photoId: 'macedonioLeguizamon',
    match: (item) => item.venueId === 'macedonio'
  },
  {
    id: 'parque-alberdi',
    label: 'Parque Alberdi',
    kicker: 'Av. Lisandro de la Torre y Av. Directorio · Mataderos',
    barrioNote: 'Mataderos',
    ambito: 'Mataderos',
    photoId: 'jacarandaAlberdi',
    match: (item) => item.venueId === 'parque-alberdi'
  },
  {
    id: 'plaza-salaberry',
    label: 'Plaza Salaberry',
    kicker: 'Av. Juan B. Alberdi y Pilar · Mataderos',
    barrioNote: 'Mataderos',
    ambito: 'Mataderos',
    photoId: 'animalesBaMovil',
    match: (item) => item.venueId === 'plaza-salaberry'
  },
  {
    id: 'polideportivo-dorrego',
    label: 'Polideportivo Manuel Dorrego',
    kicker: 'Monte 6637 · Mataderos',
    barrioNote: 'Mataderos',
    ambito: 'Mataderos',
    photoId: 'polideportivoPiletas',
    match: (item) => item.venueId === 'polideportivo-dorrego'
  },
  {
    id: 'nueva-chicago-polideportivo',
    label: 'Polideportivo Nueva Chicago',
    kicker: 'Av. Lisandro de la Torre 2288 · Mataderos',
    barrioNote: 'Mataderos',
    ambito: 'Mataderos',
    photoId: 'estadioChicago',
    match: (item) => item.venueId === 'nueva-chicago-polideportivo'
  }
];
