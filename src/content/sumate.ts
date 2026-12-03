import { whatsappUrl } from '@/lib/contact';
import { FOTOS, type Foto } from '@/lib/notas/media';

export type SumateProfileKey = 'emprendedor' | 'feriante' | 'comercio';
export type IdentityLayerKey = 'vitrina' | 'catalogo' | 'agenda' | 'nota';

export const SUMATE_PROFILE_ORDER: SumateProfileKey[] = ['emprendedor', 'feriante', 'comercio'];

export function resolveSumateProfile(value?: string | null): SumateProfileKey {
  if (value === 'feriante' || value === 'feriantes' || value === 'feria') return 'feriante';
  if (value === 'comercio' || value === 'comercios') return 'comercio';
  return 'emprendedor';
}

export const SUMATE_HERO = {
  eyebrow: 'Primera Ronda · Comunidad Mataderos.ar',
  h1: 'Tu lugar en el barrio, vivo todo el año.',
  sub: 'Emprendedores, feriantes y comercios de Mataderos: armamos gratis tu identidad digital donde el barrio decide qué hacer y a quién comprarle.',
  primaryCtaLabel: 'Sumarme a la Primera Ronda',
  primaryCtaHref: '#perfil-selector',
  secondaryCtaLabel: 'Escribir directo por WhatsApp',
  secondaryCtaHref: whatsappUrl(
    'Hola, quiero sumar mi proyecto a la Primera Ronda de Mataderos.ar.'
  ),
  trustLine:
    'Gratis todo el primer año · Ficha viva (catálogo, eventos y notas) · Sin contratos'
};

export const SUMATE_TRUST_ITEMS: string[] = [
  'Gratis para empezar',
  'Primera Ronda abierta',
  'Fotos y datos reales',
  'Sin contrato ni letra chica'
];

export interface ProfileShowcaseConfig {
  key: SumateProfileKey;
  tabLabel: string;
  mobileTabLabel: string;
  audienceTag: string;
  headline: string;
  summary: string;
  corridors: string[];
  bullets: string[];
  mainPhoto: Foto;
  secondaryPhoto: Foto;
  ctaLabel: string;
  sampleName: string;
  sampleCategory: string;
  sampleZone: string;
  sampleAddressLabel: string;
  sampleHours: string;
  sampleUrl: string;
  layers: Record<
    IdentityLayerKey,
    {
      label: string;
      shortLabel: string;
      kicker: string;
      title: string;
      body: string;
      items: Array<{ title: string; meta: string; tag: string }>;
      ctaText: string;
    }
  >;
}

export const SUMATE_PROFILES: Record<SumateProfileKey, ProfileShowcaseConfig> = {
  emprendedor: {
    key: 'emprendedor',
    tabLabel: 'Emprendedores y oficios',
    mobileTabLabel: 'Emprendedor',
    audienceTag: 'Desde casa, taller o a domicilio',
    headline: 'No necesitás local a la calle para que te elija todo el barrio.',
    summary:
      'Si producís desde tu casa, tenés un taller o hacés arreglos y servicios a domicilio, dejás de depender solo del algoritmo de Instagram y ganás una casa propia en Mataderos.ar.',
    corridors: ['Barrio Naón', 'Los Perales', 'Entregas en Comuna 9'],
    bullets: [
      'Página verificada en mataderos.ar/emprendedores/tu-nombre sin publicar tu dirección exacta si trabajás a puertas cerradas.',
      'Catálogo o lista de servicios con botón directo a tu WhatsApp.',
      'Espacio para lanzar combos, contar tu oficio en una nota o anunciar talleres.'
    ],
    mainPhoto: FOTOS.formacionProfesionalTaller,
    secondaryPhoto: FOTOS.escuelaMusica6,
    ctaLabel: 'Sumar mi emprendimiento gratis',
    sampleName: 'Taller Naón · Pastelería y Oficio',
    sampleCategory: 'Dulces y panadería · A pedido',
    sampleZone: 'Barrio Naón · Entregas en Mataderos',
    sampleAddressLabel: 'Entregas en Mataderos y Liniers (sin local a la calle)',
    sampleHours: 'Pedidos lun a sáb · Retiros coordinados',
    sampleUrl: 'mataderos.ar/emprendedores/taller-naon',
    layers: {
      vitrina: {
        label: 'Vitrina en el barrio',
        shortLabel: 'Vitrina',
        kicker: 'Identidad verificada · Primera Ronda',
        title: 'Presentación clara, fotos reales y WhatsApp en un toque',
        body: 'El vecino ve qué hacés, en qué zona entregás y te escribe directo sin buscar entre historias viejas.',
        items: [
          { title: 'Tortas y mesas dulces artesanales', meta: 'Por encargo con 48 hs', tag: 'Producción local' },
          { title: 'Envíos sin cargo en Barrio Naón', meta: 'Miércoles a domingos', tag: 'Zona' }
        ],
        ctaText: 'Pedir por WhatsApp'
      },
      catalogo: {
        label: 'Catálogo y ofertas',
        shortLabel: 'Catálogo',
        kicker: 'Vitrina dinámica · Lanzamientos',
        title: 'Promos del mes y catálogo PDF listo para reenviar',
        body: 'Actualizás tus precios o lanzamientos de temporada sin pagar tienda ni armar una web desde cero.',
        items: [
          { title: 'Caja degustación fin de semana', meta: '6 porciones · Edición limitada', tag: 'Lanzamiento' },
          { title: 'Catálogo de fiestas en PDF', meta: 'Descarga directa o envío por chat', tag: 'Catálogo' }
        ],
        ctaText: 'Ver catálogo completo'
      },
      agenda: {
        label: 'Eventos en Agenda',
        shortLabel: 'Agenda',
        kicker: 'Cruce con /agenda y Modo Finde',
        title: 'Si das un taller o hacés feria americana, salís en cartelera',
        body: 'Cualquier actividad abierta al barrio se suma a la agenda semanal donde los vecinos buscan plan.',
        items: [
          { title: 'Taller abierto de masa madre', meta: 'Sábado 16:00 hs · Cupos limitados', tag: 'En Agenda' },
          { title: 'Showroom de verano en taller', meta: 'Domingo 11 a 18 hs', tag: 'Finde' }
        ],
        ctaText: 'Ver en Agenda del barrio'
      },
      nota: {
        label: 'Tu historia en Notas',
        shortLabel: 'Historia',
        kicker: 'Periodismo barrial · /notas',
        title: 'Contamos quién está detrás de cada proyecto',
        body: 'Las entrevistas de "Oficios del barrio" muestran tu trabajo con respeto editorial y enlazan directo a tu perfil.',
        items: [
          { title: '«Empecé con un horno chico en Naón y hoy entrego en todo Mataderos»', meta: 'Crónica local · Lectura 3 min', tag: 'Nota' }
        ],
        ctaText: 'Leer entrevista completa'
      }
    }
  },
  feriante: {
    key: 'feriante',
    tabLabel: 'Feriantes y artesanos',
    mobileTabLabel: 'Feriante',
    audienceTag: 'Feria de Mataderos · La Recova · Parques',
    headline: 'El domingo te ven en el predio. En la semana te siguen comprando.',
    summary:
      'Quien pasa por tu puesto el domingo suele sacarte una foto o perder tu tarjeta. Con tu espacio en Mataderos.ar te encuentran por rubro, escanean tu QR en la mesa y te encargan toda la semana.',
    corridors: ['Lisandro de la Torre', 'Av. de los Corrales', 'Parque Alberdi'],
    bullets: [
      'Ubicación de referencia en la Feria o La Recova + días y horarios reales.',
      'QR listo para imprimir y apoyar en el puesto directo a tu catálogo.',
      'Difusión cuando hay fechas especiales, peñas o festivales en el predio.'
    ],
    mainPhoto: FOTOS.feriaMazza,
    secondaryPhoto: FOTOS.baile,
    ctaLabel: 'Sumar mi puesto gratis',
    sampleName: 'Talabartería Los Corrales',
    sampleCategory: 'Cuero y talabartería · Feria de Mataderos',
    sampleZone: 'Pasillo central · La Recova',
    sampleAddressLabel: 'Domingos en la Feria · Envíos en la semana',
    sampleHours: 'Dom y feriados 11 a 19 hs',
    sampleUrl: 'mataderos.ar/emprendedores/los-corrales',
    layers: {
      vitrina: {
        label: 'Vitrina en la Feria',
        shortLabel: 'Vitrina',
        kicker: 'Puesto verificado · Primera Ronda',
        title: 'Dónde encontrarte el domingo y cómo encargarte el martes',
        body: 'Referencia exacta en la Feria de Mataderos, fotos de tus piezas reales y acceso en 1 toque al chat.',
        items: [
          { title: 'Cintos, materas y billeteras en cuero vacuno', meta: 'Cosido a mano con hilo encerado', tag: 'Artesanía' },
          { title: 'Arreglos y grabados a pedido', meta: 'Se retiran el domingo siguiente', tag: 'Encargo' }
        ],
        ctaText: 'Escribir al puesto'
      },
      catalogo: {
        label: 'QR y catálogo',
        shortLabel: 'QR + Catálogo',
        kicker: 'Del puesto al celular del visitante',
        title: 'Cartelito con QR para tu mesa + catálogo en WhatsApp',
        body: 'El visitante escanea en dos segundos, guarda tu contacto y te pide cuando llega a su casa.',
        items: [
          { title: 'QR imprimible con identidad Mataderos.ar', meta: 'Listo para plastificar en tu mesa', tag: 'Incluido' },
          { title: 'Lanzamiento colección otoño en cuero crudo', meta: 'Stock limitado de domingo', tag: 'Novedad' }
        ],
        ctaText: 'Escanear y guardar'
      },
      agenda: {
        label: 'Fechas de Feria',
        shortLabel: 'Agenda',
        kicker: 'Modo Finde · Domingos en el barrio',
        title: 'Presencia conectada con la grilla de cada domingo',
        body: 'Cuando el barrio entra a ver qué artistas tocan el domingo en la Feria, descubre los puestos y rubros del predio.',
        items: [
          { title: 'Presente este domingo en la Feria de Mataderos', meta: 'De 11 a 19 hs · Entrada libre', tag: 'Confirmado' },
          { title: 'Demostración de trenzado en vivo', meta: '15:30 hs en el pasillo central', tag: 'Actividad' }
        ],
        ctaText: 'Ver grilla del domingo'
      },
      nota: {
        label: 'Tu oficio en Notas',
        shortLabel: 'Historia',
        kicker: 'Cultura de la Feria · /notas',
        title: 'El valor de tu oficio contado con memoria del barrio',
        body: 'Historias de artesanos, generaciones en La Recova y procesos hechos a mano que enamoran a quien visita Mataderos.',
        items: [
          { title: '«Treinta años armando el puesto frente a La Recova»', meta: 'Perfil artesanal · Fotos reales', tag: 'Entrevista' }
        ],
        ctaText: 'Leer historia del puesto'
      }
    }
  },
  comercio: {
    key: 'comercio',
    tabLabel: 'Comercios a la calle',
    mobileTabLabel: 'Comercio',
    audienceTag: 'Av. Alberdi · Emilio Castro · Eva Perón · Casco',
    headline: 'Que el vecino te elija antes de salir de su casa o ir a una cadena.',
    summary:
      'Tu local ya tiene historia en la cuadra. Lo conectamos con el pulso semanal del barrio: horarios claros, ofertas para vecinos, eventos en tu local y presencia en el corredor comercial.',
    corridors: ['Av. Alberdi', 'Polo Emilio Castro', 'Casco Histórico'],
    bullets: [
      'Ficha completa con estado "Abierto ahora", mapa, medios de pago y WhatsApp.',
      'Espacio para comunicar ofertas semanales, lanzamientos, noches temáticas o degustaciones.',
      'Cruce natural con las notas históricas y "El plan del domingo" de tu corredor.'
    ],
    mainPhoto: FOTOS.elCedron,
    secondaryPhoto: FOTOS.laEsperanzaMataderos,
    ctaLabel: 'Sumar mi comercio gratis',
    sampleName: 'Almacén & Café de Alberdi',
    sampleCategory: 'Gastronomía · Corredor Av. Alberdi',
    sampleZone: 'Av. Juan B. Alberdi 6140',
    sampleAddressLabel: 'Av. Alberdi 6140 · A 2 cuadras de Murguiondo',
    sampleHours: 'Lun a Sáb 8:30 a 20:30 hs · Abierto ahora',
    sampleUrl: 'mataderos.ar/comercio/almacendealberdi',
    layers: {
      vitrina: {
        label: 'Vitrina del local',
        shortLabel: 'Vitrina',
        kicker: 'Comercio verificado · Corredor Alberdi',
        title: 'Horarios reales, fotos del local y botón directo para consultas',
        body: 'Sin teléfonos viejos ni horarios mal cargados: el vecino sabe si estás abierto y cómo llegar.',
        items: [
          { title: 'Café de especialidad, panadería y fiambrería', meta: 'Todos los medios de pago', tag: 'Abierto ahora' },
          { title: 'Retiro en puerta y envíos en el barrio', meta: 'Consultas en el día por WhatsApp', tag: 'Cercanía' }
        ],
        ctaText: 'Consultar por WhatsApp'
      },
      catalogo: {
        label: 'Ofertas y lanzamientos',
        shortLabel: 'Ofertas',
        kicker: 'Movimiento semanal del local',
        title: 'Promos del mes, menú del día o ingresos nuevos de temporada',
        body: 'Tu ficha no queda congelada: cuando traés algo nuevo o sacás una promo barrial, la comunicás acá.',
        items: [
          { title: 'Combo merienda de fin de semana', meta: 'Válido sábados y domingos en salón', tag: 'Promo barrio' },
          { title: 'Llegaron panificados de masa madre', meta: 'Horneado fresco desde las 9 hs', tag: 'Lanzamiento' }
        ],
        ctaText: 'Ver carta y promos'
      },
      agenda: {
        label: 'Eventos en el local',
        shortLabel: 'Agenda',
        kicker: 'Antes y después del plan del finde',
        title: 'Noches de música, catas, aniversarios o ferias en tu vereda',
        body: 'Si organizás algo en tu comercio, entra a la cartelera del barrio junto al Cine El Plata, clubes y peñas.',
        items: [
          { title: 'Acústico de folklore y vermú', meta: 'Viernes 20:30 hs · Entrada sin cargo', tag: 'En Agenda' },
          { title: 'Degustación de quesos regionales', meta: 'Sábado 18 hs · Cupos por WhatsApp', tag: 'Finde' }
        ],
        ctaText: 'Ver en Agenda'
      },
      nota: {
        label: 'Historia del local',
        shortLabel: 'Historia',
        kicker: 'Identidad comercial · /notas',
        title: 'Tu trayectoria y tu esquina contadas en las crónicas del barrio',
        body: 'Mostramos la historia detrás de cada persiana que levanta todos los días en Mataderos.',
        items: [
          { title: '«Tres generaciones atendiendo sobre Avenida Alberdi»', meta: 'Entrevista barrial · Archivo vivo', tag: 'Crónica' }
        ],
        ctaText: 'Leer nota del comercio'
      }
    }
  }
};

export interface IdentityLayerCard {
  id: IdentityLayerKey;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  exampleTag: string;
  photo: Foto;
}

export const SUMATE_IDENTITY_LAYERS: {
  eyebrow: string;
  title: string;
  subtitle: string;
  items: IdentityLayerCard[];
} = {
  eyebrow: 'Mucho más que una ficha estática',
  title: 'Construí una identidad digital que habla con el barrio',
  subtitle:
    'Estar en la guía es gratis para siempre, pero tu espacio no queda quieto en un renglón. Podés mostrar lo que hacés en cuatro capas concretas.',
  items: [
    {
      id: 'vitrina',
      number: '01',
      title: 'Tu vitrina visual en el barrio',
      subtitle: 'Fotos reales, horarios y contacto directo',
      description:
        'Dejá atrás los links rotos o las capturas viejas: te armamos una página prolija con tu propuesta, tu corredor o puesto y botón directo a WhatsApp.',
      exampleTag: 'Identidad base · Gratis',
      photo: FOTOS.laEsperanzaMataderos
    },
    {
      id: 'catalogo',
      number: '02',
      title: 'Catálogo, ofertas y lanzamientos',
      subtitle: 'Mostrá lo nuevo y compartilo con QR',
      description:
        'Cargá productos destacados, menú, promos para vecinos o un PDF descargable. Te damos el link corto y el QR listo para el mostrador, la bolsa o el puesto.',
      exampleTag: 'Novedades y QR',
      photo: FOTOS.feriaMazza
    },
    {
      id: 'agenda',
      number: '03',
      title: 'Eventos comunicados en la Agenda',
      subtitle: 'El plan del fin de semana en Mataderos',
      description:
        '¿Hacés un taller, una cata, música en vivo, liquidación o fecha especial? Se suma a la cartelera donde el barrio busca qué hacer el finde.',
      exampleTag: 'Cruce con /agenda',
      photo: FOTOS.elPlataSala
    },
    {
      id: 'nota',
      number: '04',
      title: 'Entrevistas e historias en Notas',
      subtitle: 'Periodismo local, no publicidad fría',
      description:
        'Contamos quién está detrás de cada comercio, taller o puesto. Las notas de oficios del barrio generan confianza real y se enlazan directo a tu espacio.',
      exampleTag: 'Cruce con /notas',
      photo: FOTOS.barOviedo
    }
  ]
};

export const SUMATE_HOW_IT_WORKS = {
  eyebrow: 'Sin burocracia ni formularios eternos',
  title: 'En tres pasos simples, a tu ritmo',
  subtitle:
    'No tenés que saber diseño ni marketing. Nos contás qué hacés y nosotros te ayudamos a dejar tu identidad lista y viva en el portal.',
  ctaLabel: 'Arrancar por WhatsApp',
  ctaHref: whatsappUrl(
    'Hola, quiero sumar mi proyecto a la Primera Ronda de Mataderos.ar.'
  ),
  steps: [
    {
      number: '01',
      title: 'Nos escribís 2 minutos.',
      body: 'Completás el formulario corto o nos mandás un audio por WhatsApp contándonos si sos emprendedor, feriante o comercio.'
    },
    {
      number: '02',
      title: 'Armamos tu espacio con fotos reales.',
      body: 'Con tus fotos (o sacándolas en tu local/puesto) dejamos lista tu ficha, catálogo o QR y te la mostramos antes de publicar.'
    },
    {
      number: '03',
      title: 'La mantenés viva todo el año.',
      body: 'Cuando tengas un lanzamiento, promo, evento en tu espacio o historia para contar, nos avisás y lo movemos en el portal.'
    }
  ]
};

export const SUMATE_PRIMERA_RONDA = {
  eyebrow: 'Primera Ronda · Construcción de comunidad',
  title: 'Estamos abriendo con los primeros del barrio.',
  body: 'El primer año de Mataderos.ar es 100% para construir comunidad: no queremos venderte un paquete de marketing ni cobrarte por estar. Sumate a la Primera Ronda para armar juntos tu identidad digital, probar ofertas, eventos y notas, y hacer crecer el mapa vivo de Mataderos.',
  commitmentsLabel: 'Qué significa sumarte en la Primera Ronda',
  commitments: [
    'Tu ficha e identidad base son gratuitas para siempre',
    'Te ayudamos a armar fotos, texto y QR sin cargo',
    'Prioridad para comunicar eventos en la Agenda y el Modo Finde',
    'Invitación abierta a participar de las entrevistas en Notas'
  ],
  ctaLabel: 'Quiero estar en la Primera Ronda',
  ctaHref: whatsappUrl(
    'Hola, quiero sumarme a la Primera Ronda de Mataderos.ar para armar mi identidad en el barrio.'
  )
};

export const SUMATE_INDEPENDENCE = {
  eyebrow: 'Compromiso con el barrio',
  title: 'La guía, la agenda y las notas no se venden.',
  body: 'Ningún aporte, sponsor ni aviso compra una recomendación ni altera el lugar de un comercio, un feriante o un evento. Cuando hay un contenido patrocinado, se aclara de frente. Eso es lo que hace que los vecinos confíen en lo que leen y que tu presencia en Mataderos.ar valga en serio.'
};

export interface SumateFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const SUMATE_FAQ: SumateFaqItem[] = [
  {
    id: 'faq-gratis',
    question: '¿Es realmente gratis? ¿Me van a cobrar después?',
    answer:
      'Sí, estar en la guía con tu ficha completa es gratuito todo el primer año y la ficha básica no se cobra ni se da de baja nunca. Más adelante, si el proyecto crece, podremos ofrecer espacios auspiciados para marcas o producciones a medida, pero siempre optativos.'
  },
  {
    id: 'faq-viva',
    question: '¿En qué se diferencia de una guía común o de tener solo Instagram?',
    answer:
      'Instagram te muestra a quien ya te sigue y una guía común es un renglón muerto. En Mataderos.ar el vecino entra a decidir su fin de semana o buscar en su corredor: ahí ve tu vitrina, tus lanzamientos u ofertas, los eventos que organizás e incluso entrevistas sobre tu oficio.'
  },
  {
    id: 'faq-sin-local',
    question: 'Trabajo desde casa o a domicilio, sin local ni puesto. ¿Puedo estar?',
    answer:
      'Sí. Justamente creamos el perfil de Emprendedores y Oficios para quien produce desde su taller/casa o atiende a domicilio en Mataderos. No hace falta publicar tu dirección exacta: mostramos tu zona de cobertura y tu botón directo de WhatsApp.'
  },
  {
    id: 'faq-feria',
    question: '¿Sirve si solo armo puesto los domingos en la Feria de Mataderos?',
    answer:
      'Totalmente. Te damos tu referencia en la Feria y un QR listo para imprimir y apoyar en tu mesa, para que quien te vio el domingo pueda volver a escribirte y encargarte durante toda la semana.'
  },
  {
    id: 'faq-contenido',
    question: '¿Cómo hago para avisar ofertas, lanzamientos o un evento mío?',
    answer:
      'Por WhatsApp, sin paneles complicados. Si sacás una promo para el barrio, hacés un taller o una fecha en tu local, nos escribís y lo conectamos con tu ficha y la Agenda.'
  },
  {
    id: 'faq-independencia',
    question: '¿Un sponsor puede tapar a mi comercio o cambiar el orden editorial?',
    answer:
      'No. Nuestra regla de independencia editorial es estricta: las notas, la cartelera y la verificación barrial nunca se compran ni cambian de lugar por pauta.'
  }
];

export const SUMATE_LEAD_FORM_COPY = {
  eyebrow: 'Sumate sin vueltas',
  title: 'Dejanos tus datos y armamos tu espacio',
  subtitle:
    'Sin contraseñas ni trámites largos. Elegí cómo participás del barrio y te escribimos hoy por WhatsApp para coordinar fotos y contenido.',
  submitLabel: 'Enviar por WhatsApp y registrar',
  submittingLabel: 'Preparando tu solicitud...',
  successPrefix: 'Listo. Ya registramos tu pedido:',
  errorPrefix: 'Si preferís, escribinos directo por WhatsApp:',
  legalPrefix: 'Acepto la',
  firstActivations: [
    'Armar mi ficha e identidad visual completa',
    'Mostrar catálogo, ofertas o lanzamientos',
    'Comunicar un evento o taller en la Agenda',
    'Contar mi historia en una entrevista / Nota',
    'Todo eso · Quiero que me orienten'
  ]
};

export const SUMATE_FINAL_CTA = {
  eyebrow: 'Charlamos 15 minutos',
  title: '¿Construimos tu lugar en el barrio?',
  body: 'Escribinos por WhatsApp contándonos qué hacés y en qué parte de Mataderos estás. Te respondemos hoy.',
  ctaLabel: 'Escribir por WhatsApp',
  ctaHref: whatsappUrl(
    'Hola, quiero sumarme a la Primera Ronda de Mataderos.ar. Mi proyecto es [NOMBRE] y estoy en [ZONA/CORREDOR].'
  )
};

export const SUMATE_SPONSORS = {
  eyebrow: 'Para marcas, instituciones y pauta local',
  title: 'Tu marca, donde Mataderos decide qué hacer este fin de semana',
  body: 'No vendemos impresiones vacías ni banners invasivos: conectamos tu marca con el momento en que el vecino elige su salida, su compra o su servicio por corredor.',
  ctaLabel: 'Conversar por WhatsApp',
  ctaHref: whatsappUrl(
    'Hola, quiero consultar por formatos de pauta y patrocinio en Mataderos.ar.'
  ),
  secondaryLinkLabel: 'Ver propuesta para sponsors',
  secondaryLinkHref: '/sumate/sponsors',
  formats: [
    {
      title: 'Patrocinio del parte semanal de los jueves',
      badge: 'Formato estrella · Exclusivo',
      body: 'Un solo anunciante por envío en el parte de WhatsApp y boletín del finde, sin competencia en pantalla.'
    },
    {
      title: '«El plan del domingo» por corredor',
      badge: 'Segmentación geográfica',
      body: 'Qué hacer y dónde comer o comprar cerca, segmentado por Av. Alberdi, Polo Emilio Castro, Av. Eva Perón o Casco Histórico.'
    },
    {
      title: 'Sección presentada por una marca',
      badge: 'Presencia editorial',
      body: 'Auspicio limpio en Agenda, Oficios y Empleo o Historia del barrio con mención clara y sostenida.'
    },
    {
      title: 'Nota patrocinada señalizada',
      badge: 'Contenido útil',
      body: 'Crónica o guía útil vinculada al barrio (vivienda, salud, educación, servicios) explícitamente identificada como espacio patrocinado.'
    },
    {
      title: 'Módulo en el directorio y ficha',
      badge: 'Visibilidad en búsquedas',
      body: 'Presencia destacada dentro del explorador de comercios y corredores sin alterar el orden orgánico editorial.'
    }
  ]
};

export interface SponsorProofItem {
  kicker: string;
  title: string;
  body: string;
  photo: Foto;
}

export const SUMATE_SPONSORS_KIT: {
  proofs: SponsorProofItem[];
  reasons: Array<{ number: string; title: string; body: string }>;
  corridors: Array<{ name: string; detail: string }>;
  consultativeNote: string;
} = {
  proofs: [
    {
      kicker: 'Pulso de los jueves',
      title: 'El parte del finde antes de que armen el plan',
      body: 'Los vecinos reciben qué pasa el viernes, sábado y domingo en Mataderos y Comuna 9 en un formato corto y accionable.',
      photo: FOTOS.corrales
    },
    {
      kicker: 'Plan del domingo',
      title: 'Feria, teatro, peñas y gastronomía de la cuadra',
      body: 'Quien va al Cine El Plata, a la Feria o a un club busca dónde almorzar, tomar un café o resolver una compra cerca.',
      photo: FOTOS.elPlataSala
    },
    {
      kicker: 'Corredores reales',
      title: 'Hablale a tu zona exacta sin pagar de más',
      body: 'Av. Alberdi, Emilio Castro, Eva Perón y el Casco Histórico tienen identidades distintas: tu mensaje llega donde atiende tu local.',
      photo: FOTOS.casaFenk
    },
    {
      kicker: 'Archivo y notas',
      title: 'Periodismo local que se guarda y se reenvía',
      body: 'Notas con fuentes verificadas sobre clubes, escuelas, obras y memoria barrial que generan lectura atenta y confianza.',
      photo: FOTOS.torre
    }
  ],
  reasons: [
    {
      number: '01',
      title: 'Vendemos el momento, no el tráfico',
      body: 'Quien entra a Mataderos.ar está decidiendo su próxima salida o compra en el barrio. No te prometemos miles de impresiones abstractas: ubicamos tu marca cuando el vecino está por elegir.'
    },
    {
      number: '02',
      title: 'Segmentación real por corredor',
      body: 'La guía y los recorridos se navegan por zona (Alberdi, Emilio Castro, Eva Perón, La Recova). Un comercio o sucursal le habla directo al público que camina sus cuadras.'
    },
    {
      number: '03',
      title: 'Un solo sponsor por envío, sin ruido',
      body: 'Cero pop-ups, cero grilla saturada de avisos. Cada formato cuida la lectura del vecino y hace que tu marca destaque por claridad.'
    }
  ],
  corridors: [
    {
      name: 'Av. Juan B. Alberdi',
      detail: 'Eje comercial, gastronomía, servicios, bancos, clínicas y el Cine Teatro El Plata.'
    },
    {
      name: 'Polo Emilio Castro',
      detail: 'Bares, cafeterías, cervecerías, diseño y movimiento nocturno de Barrio Naón.'
    },
    {
      name: 'Casco Histórico y Feria',
      detail: 'La Recova, Av. de los Corrales y Lisandro de la Torre: polo turístico y tradicional.'
    },
    {
      name: 'Av. Eva Perón',
      detail: 'Corredor barrial de cercanía, clubes, escuelas, ferreterías y vida cotidiana.'
    }
  ],
  consultativeNote:
    'No publicamos tarifarios fijos en pantalla: cotizamos según el corredor, el formato y la duración de tu campaña para que tenga sentido tanto para un local del barrio como para una institución.'
};

/**
 * Compatibilidad con módulos legacy de planes (mantenidos para enlaces históricos).
 */
export const FOUNDERS_LIVE_COUNT = 0;

export const SUMATE_PLANS_COPY = {
  eyebrow: 'Primera Ronda · Comunidad',
  title: 'Sumate gratis. Construí identidad.',
  subtitle: 'Estar en la guía es gratuito para siempre. Sin letra chica ni paquetes obligatorios.',
  especialHeading: 'Feria y marcas',
  microcopy: ['Sin contrato de permanencia. Tus datos y fotos son tuyos.']
};
