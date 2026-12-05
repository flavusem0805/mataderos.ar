export type RadarSourceCategory =
  | 'cartelera_ticketera'
  | 'gcba_oficial'
  | 'sede_barrial'
  | 'prensa_radar'
  | 'red_social';

export type RadarAccessMode = 'http_public' | 'meta_api_or_manual' | 'radar_interno';

export interface RadarSource {
  id: string;
  slug: string;
  name: string;
  category: RadarSourceCategory;
  url: string;
  socialHandle?: string;
  accessMode: RadarAccessMode;
  frequency: string;
  coverageNotes: string;
  editorialRule?: string;
  isActive: boolean;
  isCustom?: boolean;
  lastCheckedAt?: string | null;
  lastStatus?: string | null;
}

export const RADAR_CATEGORY_LABELS: Record<RadarSourceCategory, string> = {
  cartelera_ticketera: 'Carteleras y ticketeras',
  gcba_oficial: 'GCBA y organismos oficiales',
  sede_barrial: 'Sedes e instituciones del barrio',
  red_social: 'Instagram / Facebook (Meta)',
  prensa_radar: 'Prensa local (solo radar interno)'
};

export const RADAR_ACCESS_LABELS: Record<RadarAccessMode, string> = {
  http_public: 'HTTP público (automático)',
  meta_api_or_manual: 'IG/FB (Meta API o revisión manual)',
  radar_interno: 'Radar interno (citar fuente primaria)'
};

export const META_GRAPH_GUIDE = {
  title: 'Cómo resolver Instagram y Facebook en el Radar de Agenda',
  summary:
    'Meta bloquea el scraping anónimo con login wall. Para no perder fechas de El Plata, Feria de Mataderos o Centro Comercial Alberdi, el portal combina tres capas:',
  layers: [
    {
      label: '1. Espejos públicos automáticos (sin API ni costo)',
      detail:
        'La mayoría de las fechas de bares, teatros y organismos también salen en endpoints HTTP abiertos: Alternativa Teatral, Pogo, Passline, Complejo Teatral (CTBA), Linda BA y el blog de la Escuela de Música N° 6.'
    },
    {
      label: '2. Meta Graph API oficial (Business Discovery / oEmbed)',
      detail:
        'Si querés leer captions y fechas directo de @feriademataderos o @cineteatroelplata de forma automática: creá una App gratuita en developers.facebook.com (producto Instagram Graph API + oEmbed Read), vinculá la cuenta IG profesional de Mataderos.ar a una Página de Facebook y generá un User Access Token de larga duración (60 días) con permiso instagram_basic y pages_read_engagement para consultar ig_business_discovery.'
    },
    {
      label: '3. Puente RSS o envío de link desde WhatsApp / Admin',
      detail:
        'Cuando una cuenta barrial no es Business o publica solo en Stories/flyers, podés copiar la URL del post o flyer en el radar manual o usar un puente RSS (RSS.app / FetchRSS) cargado como fuente HTTP aquí mismo.'
    }
  ]
} as const;

export const RADAR_SOURCES: RadarSource[] = [
  // Sección 2: Carteleras, ticketeras y directorios filtrables
  {
    id: 'builtin-alternativa-cultural',
    slug: 'alternativa-cultural-de-la-republica',
    name: 'Alternativa Teatral · Cultural de la República',
    category: 'cartelera_ticketera',
    url: 'https://www.alternativateatral.com/espacio7658-cultural-de-la-republica',
    accessMode: 'http_public',
    frequency: 'Semanal',
    coverageNotes:
      'Cartelera oficial, reservas y modalidad de entrada (a la gorra consciente / arancelada) de Av. Larrazábal 1346.',
    isActive: true
  },
  {
    id: 'builtin-alternativa-vecchia',
    slug: 'alternativa-vecchia-republica',
    name: 'Alternativa Teatral · Vecchia República',
    category: 'cartelera_ticketera',
    url: 'https://www.alternativateatral.com/espacio7786-vecchia-republica',
    accessMode: 'http_public',
    frequency: 'Quincenal',
    coverageNotes: 'Archivo y funciones programadas en Av. Larrazábal 1251.',
    isActive: true
  },
  {
    id: 'builtin-quehacemos',
    slug: 'que-hacemos-cultural-republica',
    name: 'Qué Hacemos (Metabuscador)',
    category: 'cartelera_ticketera',
    url: 'https://www.quehacemos.com.ar/venues/cultural-de-la-republica',
    accessMode: 'http_public',
    frequency: 'Semanal',
    coverageNotes:
      'Espejo cronológico útil para detectar funciones en salas independientes de Mataderos y en El Plata.',
    isActive: true
  },
  {
    id: 'builtin-pogo-glorias',
    slug: 'pogo-bar-de-glorias',
    name: 'Pogo · Bar de Glorias',
    category: 'cartelera_ticketera',
    url: 'https://pogo.ar/lugar/bar-de-glorias/',
    accessMode: 'http_public',
    frequency: 'Semanal',
    coverageNotes: 'Recitales, fechas y shows en El Bar del Glorias (Andalgalá 1982).',
    isActive: true
  },
  {
    id: 'builtin-pogo-vantage',
    slug: 'pogo-vantage-mataderos',
    name: 'Pogo · VANTAGE Resto Bar',
    category: 'cartelera_ticketera',
    url: 'https://pogo.ar/lugar/vantage/',
    accessMode: 'http_public',
    frequency: 'Semanal',
    coverageNotes:
      'Shows en vivo en VANTAGE (Av. Emilio Castro 7614, Barrio Naón). Pogo lo etiqueta Liniers pero vereda par es Mataderos.',
    editorialRule: 'Confirmar vereda par (7614 = Mataderos).',
    isActive: true
  },
  {
    id: 'builtin-eleven-flow',
    slug: 'eleven-flow-mataderos',
    name: 'Eleven Flow',
    category: 'cartelera_ticketera',
    url: 'https://elevenflow.app/',
    accessMode: 'http_public',
    frequency: 'Semanal',
    coverageNotes:
      'Fichas de recitales con precio base verificado contra Passline para shows en El Bar del Glorias y VANTAGE.',
    isActive: true
  },
  {
    id: 'builtin-passline',
    slug: 'passline-mataderos',
    name: 'Passline (Mataderos / Glorias / VANTAGE)',
    category: 'cartelera_ticketera',
    url: 'https://www.passline.com/',
    accessMode: 'http_public',
    frequency: 'Semanal',
    coverageNotes:
      'Ticketera de shows musicales y cenas show en El Bar del Glorias y VANTAGE (La Boheme Live / 27 Records Shows).',
    isActive: true
  },
  {
    id: 'builtin-vamos-feria',
    slug: 'vamos-feria-mataderos',
    name: 'Vamos Feria',
    category: 'cartelera_ticketera',
    url: 'https://www.vamosferia.com/ferias/guia/feria-de-mataderos',
    accessMode: 'http_public',
    frequency: 'Quincenal',
    coverageNotes:
      'Guía práctica de la Feria de Mataderos y listado con fechas confirmadas de Ferias de Manualistas — Parque Alberdi.',
    isActive: true
  },
  {
    id: 'builtin-ez-ferias',
    slug: 'ez-ferias-emprenzona',
    name: 'EZ Ferias (EmprenZona)',
    category: 'cartelera_ticketera',
    url: 'https://ferias.emprenzona.com.ar/',
    accessMode: 'http_public',
    frequency: 'Mensual',
    coverageNotes:
      'Directorio actualizado de ferias de emprendedores, artesanías y ediciones navideñas en CABA.',
    isActive: true
  },
  {
    id: 'builtin-vamos-eventos',
    slug: 'vamos-eventos-mataderos',
    name: 'Vamos Eventos · Feria de Mataderos',
    category: 'cartelera_ticketera',
    url: 'https://www.vamoseventos.com/venue/feria-de-mataderos-buenos-aires',
    accessMode: 'http_public',
    frequency: 'Quincenal',
    coverageNotes:
      'Registro por sede de fechas pasadas y próximas de Feria de Mataderos y Cine Teatro El Plata.',
    isActive: true
  },
  {
    id: 'builtin-tuentrada',
    slug: 'tuentrada-el-plata',
    name: 'TuEntrada / Índice Cultural',
    category: 'cartelera_ticketera',
    url: 'https://tuentrada.com/',
    accessMode: 'http_public',
    frequency: 'Mensual',
    coverageNotes: 'Venta alternativa y gacetillas de obras en gira que hacen función en Cine Teatro El Plata.',
    isActive: true
  },

  // Sección 3: Subportales específicos del GCBA y organismos públicos
  {
    id: 'builtin-linda-ba',
    slug: 'linda-ba-mataderos',
    name: 'Linda BA',
    category: 'gcba_oficial',
    url: 'https://linda.buenosaires.gob.ar/',
    accessMode: 'http_public',
    frequency: 'Semanal',
    coverageNotes:
      'Eventos destacados por barrio (Mataderos), ciclos de tango (Milonga en El Plata), teatro y ferias.',
    isActive: true
  },
  {
    id: 'builtin-turismo-semana',
    slug: 'turismo-ba-que-hacer',
    name: 'Turismo BA · Qué hacer esta semana',
    category: 'gcba_oficial',
    url: 'https://turismo.buenosaires.gob.ar/es/article/que-hacer-esta-semana',
    accessMode: 'http_public',
    frequency: 'Semanal (mar/jue)',
    coverageNotes:
      'Programación semanal curada de CABA (incluye El Plata, Feria de Mataderos y noches temáticas).',
    isActive: true
  },
  {
    id: 'builtin-turismo-feria',
    slug: 'turismo-ba-feria-de-mataderos',
    name: 'Turismo BA · Feria de Mataderos',
    category: 'gcba_oficial',
    url: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/feria-de-mataderos',
    accessMode: 'http_public',
    frequency: 'Mensual / feriados',
    coverageNotes:
      'Temporada oficial (marzo a diciembre, domingos 11 a 19 h), feriados patrios especiales y suspensión por lluvia.',
    isActive: true
  },
  {
    id: 'builtin-ctba-el-plata',
    slug: 'ctba-cine-teatro-el-plata',
    name: 'CTBA · Cine Teatro El Plata',
    category: 'gcba_oficial',
    url: 'https://complejoteatral.gob.ar/teatro/cine-teatro-el-plata/',
    accessMode: 'http_public',
    frequency: 'Quincenal / cambio de mes',
    coverageNotes: 'Obras teatrales en cartel, precios (platea / pullman), descuentos y links de boletería oficial.',
    isActive: true
  },
  {
    id: 'builtin-boletin-gcba',
    slug: 'boletin-oficial-gcba',
    name: 'Boletín Oficial GCBA (Anexos CTBA)',
    category: 'gcba_oficial',
    url: 'https://boletinoficial.buenosaires.gob.ar/',
    accessMode: 'http_public',
    frequency: 'Estacional / anual',
    coverageNotes: 'Resoluciones de programación del Complejo Teatral y licitaciones/obras en Mataderos.',
    isActive: true
  },
  {
    id: 'builtin-animales-ba',
    slug: 'animales-ba-plaza-salaberry',
    name: 'Animales BA (Móviles veterinarios)',
    category: 'gcba_oficial',
    url: 'https://buenosaires.gob.ar/atencion-veterinaria-y-castraciones-gratuitas',
    accessMode: 'http_public',
    frequency: 'Semanal / mensual',
    coverageNotes:
      'Cronograma de operativos en Plaza Salaberry: vacunación antirrábica sin turno y castración/atención con turno vía miBA.',
    isActive: true
  },
  {
    id: 'builtin-manualistas-alberdi',
    slug: 'manualistas-parque-alberdi',
    name: 'Espacio Público · Manualistas Parque Alberdi',
    category: 'gcba_oficial',
    url: 'https://buenosaires.gob.ar/tramites/permiso-de-uso-precario-en-las-ferias-de-manualistas',
    accessMode: 'http_public',
    frequency: 'Estacional',
    coverageNotes: 'Días y horarios vigentes de la Feria de Manualistas de Parque Alberdi (domingos y feriados 10 a 20 h).',
    isActive: true
  },
  {
    id: 'builtin-fiab-10',
    slug: 'fiab-10-mataderos',
    name: 'Espacio Público · FIAB 10 Mataderos',
    category: 'gcba_oficial',
    url: 'https://buenosaires.gob.ar/gcaba_historico/ubicaciones-y-horarios',
    accessMode: 'http_public',
    frequency: 'Mensual',
    coverageNotes: 'Día, cuadra y horario de FIAB 10 — Mataderos (Basualdo 800, martes de 8 a 14 h).',
    isActive: true
  },
  {
    id: 'builtin-polideportivo-dorrego',
    slug: 'polideportivo-dorrego-gcba',
    name: 'Deportes GCBA · Polideportivo Dorrego',
    category: 'gcba_oficial',
    url: 'https://buenosaires.gob.ar/jefatura-de-gabinete/deportes/polideportivo-dorrego',
    accessMode: 'http_public',
    frequency: 'Estacional (oct-feb)',
    coverageNotes: 'Colonias Deportivas de Verano (Monte 6637) y temporada de piletas en sede Mataderos.',
    editorialRule: 'No confundir con Polideportivo Santojanni (Liniers) ni Avellaneda.',
    isActive: true
  },
  {
    id: 'builtin-pcb-macedonio',
    slug: 'pcb-macedonio-fernandez',
    name: 'Programa Cultural en Barrios (PCB)',
    category: 'gcba_oficial',
    url: 'https://buenosaires.gob.ar/noticias/los-barrios-se-llenan-de-arte-y-cultura',
    accessMode: 'http_public',
    frequency: 'Marzo, julio y nov-dic',
    coverageNotes: 'Muestras de fin de año, talleres e intervenciones del C.C. Macedonio Fernández.',
    isActive: true
  },
  {
    id: 'builtin-bibliotecas-gcba',
    slug: 'bibliotecas-gcba-benito-lynch',
    name: 'Red de Bibliotecas Públicas GCBA',
    category: 'gcba_oficial',
    url: 'https://buenosaires.gob.ar/gcaba_historico/node/bibliotecas-en-verano',
    accessMode: 'http_public',
    frequency: 'Estacional',
    coverageNotes: 'Horarios regulares y de verano de la Biblioteca Benito Lynch (Pje. Yrupé 6714).',
    isActive: true
  },
  {
    id: 'builtin-festivales-ba',
    slug: 'festivales-ba-noches',
    name: 'Festivales BA / La Noche de los Templos',
    category: 'gcba_oficial',
    url: 'https://festivalesba.org/',
    accessMode: 'http_public',
    frequency: 'Anual (oct-nov)',
    coverageNotes: 'Sedes habilitadas en Mataderos durante La Noche de los Museos y La Noche de los Templos.',
    isActive: true
  },
  {
    id: 'builtin-legislatura',
    slug: 'legislatura-portena-cultura',
    name: 'Legislatura Porteña (Cultura)',
    category: 'gcba_oficial',
    url: 'https://www.legislatura.gob.ar/',
    accessMode: 'http_public',
    frequency: 'Mensual',
    coverageNotes: 'Declaraciones de interés cultural, aniversarios barriales (Los Perales, clubes, escuelas).',
    isActive: true
  },

  // Sección 4: Canales directos, sedes e instituciones + Redes Instagram/Facebook
  {
    id: 'builtin-ig-el-plata',
    slug: 'instagram-cine-teatro-el-plata',
    name: 'Cine Teatro El Plata (Instagram)',
    category: 'red_social',
    url: 'https://www.instagram.com/cineteatroelplata/',
    socialHandle: '@cineteatroelplata',
    accessMode: 'meta_api_or_manual',
    frequency: 'Semanal',
    coverageNotes: 'Av. Juan B. Alberdi 5765. Grilla mensual, funciones gratuitas y anuncios de última hora.',
    editorialRule: 'IG exige login en scraping automatizado; cruzar con CTBA/Linda BA o consultar con Meta Graph API.',
    isActive: true
  },
  {
    id: 'builtin-ig-fb-feria',
    slug: 'redes-feria-de-mataderos',
    name: 'Feria de Mataderos (Instagram y Facebook)',
    category: 'red_social',
    url: 'https://www.facebook.com/feriademataderos',
    socialHandle: '@feriademataderos',
    accessMode: 'meta_api_or_manual',
    frequency: 'Jue-Dom semanal',
    coverageNotes:
      'Av. Lisandro de la Torre y Av. de los Corrales. Grilla artística de cada domingo, flyers y avisos de lluvia.',
    editorialRule: 'FB/IG redirigen a login sin sesión; requiere revisión manual o Meta Graph API.',
    isActive: true
  },
  {
    id: 'builtin-ig-cc-alberdi',
    slug: 'instagram-centro-comercial-alberdi',
    name: 'Centro Comercial Alberdi (Instagram)',
    category: 'red_social',
    url: 'https://www.instagram.com/centrocomercialalberdi/',
    socialHandle: '@centrocomercialalberdi',
    accessMode: 'meta_api_or_manual',
    frequency: 'Semanal',
    coverageNotes:
      'Impulsa Sale Mataderos, La Oferta Imposible, Semana de la Tradición y movidas comerciales en Alberdi y De los Corrales.',
    isActive: true
  },
  {
    id: 'builtin-ig-cultural-republica',
    slug: 'instagram-cultural-de-la-republica',
    name: 'Cultural de la República (Instagram)',
    category: 'red_social',
    url: 'https://www.instagram.com/culturaldelarepublicateatro/',
    socialHandle: '@culturaldelarepublicateatro',
    accessMode: 'meta_api_or_manual',
    frequency: 'Semanal',
    coverageNotes: 'Av. Larrazábal 1346 (80 butacas). Complementa la cartelera de Alternativa Teatral.',
    isActive: true
  },
  {
    id: 'builtin-ig-macedonio',
    slug: 'instagram-cc-macedonio-fernandez',
    name: 'C.C. Macedonio Fernández (Instagram)',
    category: 'red_social',
    url: 'https://www.instagram.com/ccmacedonio/',
    socialHandle: '@ccmacedonio',
    accessMode: 'meta_api_or_manual',
    frequency: 'Quincenal',
    coverageNotes: 'Martiniano Leguizamón 1470. Talleres gratuitos PCB y muestras abiertas de diciembre.',
    isActive: true
  },
  {
    id: 'builtin-sede-escuela-musica-6',
    slug: 'escuela-musica-6-de13',
    name: 'Escuela de Música N° 6 (D.E. 13)',
    category: 'sede_barrial',
    url: 'https://escuelademusica6de13.blogspot.com/',
    accessMode: 'http_public',
    frequency: 'Estacional (nov-dic / feb-mar)',
    coverageNotes:
      'Av. Larrazábal 1556. Educación musical gratuita GCBA (7 a 13 años), inscripciones y conciertos de cierre.',
    isActive: true
  },
  {
    id: 'builtin-sede-nueva-chicago',
    slug: 'club-atletico-nueva-chicago',
    name: 'Club Atlético Nueva Chicago',
    category: 'sede_barrial',
    url: 'https://nuevachicago.com.ar/',
    accessMode: 'http_public',
    frequency: 'Semanal',
    coverageNotes:
      'Estadio (Justo Suárez 6900) y Polideportivo (Av. Lisandro de la Torre 2288). Colonia, pileta, futsal y disciplinas.',
    isActive: true
  },
  {
    id: 'builtin-sede-glorias',
    slug: 'el-bar-del-glorias',
    name: 'El Bar del Glorias (Club Glorias Argentinas)',
    category: 'sede_barrial',
    url: 'https://pogo.ar/lugar/bar-de-glorias/',
    accessMode: 'http_public',
    frequency: 'Semanal',
    coverageNotes: 'Andalgalá 1982. Cenas show de humor, tributos y bailes (vía Pogo/Passline).',
    isActive: true
  },
  {
    id: 'builtin-sede-vantage',
    slug: 'vantage-barrio-naon',
    name: 'VANTAGE Resto Bar (Barrio Naón)',
    category: 'sede_barrial',
    url: 'https://pogo.ar/lugar/vantage/',
    accessMode: 'http_public',
    frequency: 'Semanal',
    coverageNotes: 'Av. Emilio Castro 7614 (vereda par = Mataderos). Música en vivo semanal vía Passline y Pogo.',
    isActive: true
  },
  {
    id: 'builtin-sede-vecchia-republica',
    slug: 'vecchia-republica-mataderos',
    name: 'Vecchia República',
    category: 'sede_barrial',
    url: 'https://www.alternativateatral.com/espacio7786-vecchia-republica',
    accessMode: 'http_public',
    frequency: 'Mensual',
    coverageNotes: 'Av. Larrazábal 1251. Bar cultural y archivo barrial (Noche de los Museos, milonga).',
    isActive: true
  },
  {
    id: 'builtin-sede-cesac4',
    slug: 'cesac-4-plaza-salaberry',
    name: 'CeSAC N° 4 · Plaza Salaberry',
    category: 'sede_barrial',
    url: 'https://buenosaires.gob.ar/salud',
    accessMode: 'http_public',
    frequency: 'Semanal',
    coverageNotes: 'Pilar y Av. Juan B. Alberdi. Jornadas de testeo rápido de VIH/sífilis, vacunación y prevención.',
    isActive: true
  },
  {
    id: 'builtin-sede-foro-memoria',
    slug: 'foro-de-la-memoria-mataderos',
    name: 'Foro de la Memoria de Mataderos',
    category: 'sede_barrial',
    url: 'mailto:foromataderos@gmail.com',
    accessMode: 'meta_api_or_manual',
    frequency: 'Mensual',
    coverageNotes: 'Recorridos por el Casco Histórico, aniversario del barrio (abril) y Día de la Tradición.',
    isActive: true
  },
  {
    id: 'builtin-sede-museo-criollo',
    slug: 'museo-criollo-de-los-corrales',
    name: 'Museo Criollo de los Corrales',
    category: 'sede_barrial',
    url: 'https://buenosaires.gob.ar/cultura',
    accessMode: 'meta_api_or_manual',
    frequency: 'Mensual',
    coverageNotes: 'Av. de los Corrales 6436. Exposiciones temporarias y charlas frente a la Feria.',
    isActive: true
  },
  {
    id: 'builtin-sede-bibliotecas',
    slug: 'bibliotecas-benito-lynch-y-rodo',
    name: 'Bibliotecas Benito Lynch y Popular José E. Rodó',
    category: 'sede_barrial',
    url: 'https://buenosaires.gob.ar/gcaba_historico/node/bibliotecas-en-verano',
    accessMode: 'http_public',
    frequency: 'Mensual',
    coverageNotes: 'Pje. Yrupé 6714 y Andalgalá 2051. Ciclos de lectura, narración y actividades infantojuveniles.',
    isActive: true
  },
  {
    id: 'builtin-sede-parroquias',
    slug: 'parroquias-san-vicente-y-misericordia',
    name: 'Parroquias San Vicente de Paúl y Ntra. Sra. de la Misericordia',
    category: 'sede_barrial',
    url: 'https://www.lanochedelostemplos.com/',
    accessMode: 'meta_api_or_manual',
    frequency: 'Estacional',
    coverageNotes: 'Manuel Artigas 6150 y Av. Larrazábal 2394. Conciertos corales, patronales y ferias solidarias.',
    isActive: true
  },
  {
    id: 'builtin-sede-consejo-consultivo',
    slug: 'consejo-consultivo-comuna-9',
    name: 'Consejo Consultivo Comuna 9',
    category: 'sede_barrial',
    url: 'mailto:mesacoordinadoraccc9@gmail.com',
    accessMode: 'meta_api_or_manual',
    frequency: 'Mensual',
    coverageNotes: 'Asamblea mensual rotativa: incluir en /agenda solo los meses que sesione en Mataderos.',
    editorialRule: 'Publicar solo cuando la sede confirmada sea Mataderos (ej. Club Cárdenas).',
    isActive: true
  },

  // Sección 1: Prensa local y agendas de proximidad (solo radar interno)
  {
    id: 'builtin-radar-aqui-mataderos',
    slug: 'aqui-mataderos-agenda',
    name: 'Aquí Mataderos (Agenda)',
    category: 'prensa_radar',
    url: 'https://aquimataderosonline.com.ar/agenda/',
    accessMode: 'radar_interno',
    frequency: 'Semanal',
    coverageNotes:
      'Programación mensual de El Plata, Noche de los Templos, campañas comerciales y Foro de la Memoria.',
    editorialRule: 'Solo detección interna. No enlazar en público; buscar siempre fuente primaria GCBA/organizador.',
    isActive: true
  },
  {
    id: 'builtin-radar-barrioscomuna9',
    slug: 'barrios-comuna-9-mataderos',
    name: 'BarriosComuna9 (Mataderos)',
    category: 'prensa_radar',
    url: 'https://barrioscomuna9.com.ar/mataderos-noticias/',
    accessMode: 'radar_interno',
    frequency: 'Semanal',
    coverageNotes: 'Recorridos patrimoniales, agenda parroquial y reseñas culturales.',
    editorialRule: 'Solo detección interna. Filtrar Liniers/Parque Avellaneda y respaldar contra fuente oficial.',
    isActive: true
  },
  {
    id: 'builtin-radar-cosas-de-barrio',
    slug: 'cosas-de-barrio',
    name: 'Cosas de Barrio',
    category: 'prensa_radar',
    url: 'https://cosasdebarrioweb.com.ar/',
    accessMode: 'radar_interno',
    frequency: 'Quincenal',
    coverageNotes: 'Cobertura de comercios de Av. Alberdi, escuelas y grillas barriales.',
    editorialRule: 'Solo detección interna. Confirmar sede en Mataderos y enlazar al organismo oficial.',
    isActive: true
  },
  {
    id: 'builtin-radar-linea-oeste',
    slug: 'linea-oeste',
    name: 'Línea Oeste',
    category: 'prensa_radar',
    url: 'https://www.lineaoeste.com.ar/noticias.php',
    accessMode: 'radar_interno',
    frequency: 'Quincenal',
    coverageNotes: 'Campañas comerciales, talleres abiertos de El Plata, escuelas y clubes del oeste porteño.',
    editorialRule: 'Solo detección interna. Cubre Comunas 9 y 10; verificar dirección en Mataderos.',
    isActive: true
  },
  {
    id: 'builtin-radar-avispados',
    slug: 'avispados-comuna9',
    name: 'Avispados',
    category: 'prensa_radar',
    url: 'https://avispados.com.ar/',
    accessMode: 'radar_interno',
    frequency: 'Quincenal',
    coverageNotes: 'Actividades vecinales, patrimonio de Los Perales, clubes y temas de Comuna 9.',
    editorialRule: 'Solo detección interna. Enlazar directo al GCBA o al organizador.',
    isActive: true
  },
  {
    id: 'builtin-radar-info-mataderos',
    slug: 'info-mataderos',
    name: 'Info Mataderos',
    category: 'prensa_radar',
    url: 'http://infomataderos.com.ar/',
    accessMode: 'radar_interno',
    frequency: 'Quincenal',
    coverageNotes: 'Novedades locales, convocatorias culturales y notas de servicio del barrio.',
    editorialRule: 'Solo detección interna. Usar la URL original de buenosaires.gob.ar cuando replique gacetillas.',
    isActive: true
  },
  {
    id: 'builtin-radar-prensa-libre',
    slug: 'prensa-libre-online-caba',
    name: 'Prensa Libre Online (CABA)',
    category: 'prensa_radar',
    url: 'https://prensalibreonline.com.ar/',
    accessMode: 'radar_interno',
    frequency: 'Estacional',
    coverageNotes: 'Desgloses por barrio de eventos masivos porteños (templos, museos, ferias).',
    editorialRule: 'Solo detección interna; suele confundir Parque Avellaneda con Mataderos. Verificar esquina.',
    isActive: true
  },
  {
    id: 'builtin-radar-barriada',
    slug: 'barriada-mataderos',
    name: 'Barriada',
    category: 'prensa_radar',
    url: 'https://www.barriada.com.ar/',
    accessMode: 'radar_interno',
    frequency: 'Mensual',
    coverageNotes: 'Notas históricas, bares y pizzerías notables, parroquias y patrimonio porteño.',
    editorialRule: 'Útil para contexto y fichas estables; corroborar vigencia con fuentes oficiales.',
    isActive: true
  }
];

export function formatRadarSourceMarkdownRow(source: {
  name: string;
  url: string;
  category: RadarSourceCategory;
  frequency: string;
  coverageNotes: string;
  editorialRule?: string;
  socialHandle?: string;
}): string {
  const clean = (value: string) => value.replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
  const name = clean(source.name);
  const url = clean(source.url);
  const notes = clean(source.coverageNotes);
  const freq = clean(source.frequency || 'Semanal');
  const rule = clean(source.editorialRule || 'Verificar fecha, dirección en Mataderos y fuente primaria.');

  if (source.category === 'prensa_radar') {
    return `| **${name}** | ${url} | ${notes} | ${rule} |`;
  }
  if (source.category === 'cartelera_ticketera') {
    return `| **${name}** | ${url} | ${notes} |`;
  }
  if (source.category === 'gcba_oficial') {
    return `| **${name}** | ${url} | ${notes} | ${freq} |`;
  }
  const channel = source.socialHandle ? `${clean(source.socialHandle)} · ${url}` : url;
  return `| **${name}** | ${channel} | ${notes} |`;
}
