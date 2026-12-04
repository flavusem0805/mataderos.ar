export interface Foto {
  src: string;
  alt: string;
  author: string;
  taken: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  changes: string;
  objectPosition?: string;
}

export const FOTOS = {
  baile: {
    src: '/notas/baile-feria.jpg',
    alt: 'Pareja bailando folklore en la Feria de Mataderos, en el cruce de Lisandro de la Torre y la avenida de los Corrales.',
    author: 'Roberto Fiadone',
    taken: 'noviembre de 2007',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Baile_Feria_Mataderos.jpg',
    changes: 'Copia reducida para la web.'
  },
  sortija: {
    src: '/notas/sortija.jpg',
    alt: 'Sortija armada para la corrida, sobre Lisandro de la Torre, en la Feria de Mataderos.',
    author: 'Roberto Fiadone',
    taken: 'noviembre de 2007',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Detalle_Corrida_de_sortija.jpg',
    changes: 'Copia reducida para la web. El archivo original también ofrece GFDL 1.2 y CC BY-SA 2.5; acá se usa CC BY-SA 3.0.'
  },
  frente: {
    src: '/notas/frente-recova.jpg',
    alt: 'Frente de la antigua administración de los Mataderos, con arquerías y cuerpo central.',
    author: 'Camila Mazza',
    taken: '20 de agosto de 2015',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Frente_de_la_antigua_adminitraci%C3%B3n.jpg',
    changes: 'Copia reducida para la web.'
  },
  torre: {
    src: '/notas/torre-mercado.jpg',
    alt: 'Torre del ex Mercado Nacional de Hacienda, en Lisandro de la Torre y la avenida de los Corrales.',
    author: 'Roberto Fiadone',
    taken: '18 de noviembre de 2007',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Torre_del_ex_Mercado_Nacional_de_Hacienda.jpg',
    changes: 'Copia reducida para la web.'
  },
  corrales: {
    src: '/notas/vista-corrales.jpg',
    alt: 'Avenida de los Corrales un domingo de feria, con la administración de los Mataderos al fondo.',
    author: 'Ch nch',
    taken: '2 de octubre de 2011',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Vista_desde_Av._De_los_Corrales,_domingo_dia_de_Feria.jpg',
    changes: 'Copia reducida para la web. Subida a Wikimedia en el marco de Wiki Loves Monuments 2012.'
  },
  elPlata: {
    src: '/notas/el-plata.jpg',
    alt: 'Fachada del Cine Teatro El Plata sobre la avenida Juan B. Alberdi, con el nombre EL PLATA en el frente.',
    author: 'Gobierno de la Ciudad de Buenos Aires',
    taken: 'octubre de 2021',
    license: 'Nota oficial del GCBA',
    licenseUrl: 'https://buenosaires.gob.ar/gcaba_historico/noticias/la-ciudad-reabre-el-cine-teatro-el-plata-un-icono-cultural-de-mataderos',
    sourceUrl: 'https://buenosaires.gob.ar/gcaba_historico/noticias/la-ciudad-reabre-el-cine-teatro-el-plata-un-icono-cultural-de-mataderos',
    changes: 'Copia JPEG de la imagen publicada en esa nota. Archivo original: https://static.buenosaires.gob.ar/sites/default/files/media/image/2021/10/15/1ee37c06a4d00fbcf73555e0a4c19a6ae2919424.png'
  },
  gauchos: {
    src: '/notas/gauchos-feria.jpg',
    alt: 'Jinetes en la Feria de Mataderos, sobre la avenida Lisandro de la Torre.',
    author: 'Roberto Fiadone',
    taken: '18 de noviembre de 2007',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Gauchos_en_la_Feria_de_Mataderos.jpg',
    changes: 'Copia reducida para la web.'
  },
  resero: {
    src: '/notas/resero.jpg',
    alt: 'El Resero, escultura ecuestre de Emilio Jacinto Sarniguet, frente a la antigua administración.',
    author: 'Roberto Fiadone',
    taken: '14 de diciembre de 2014',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Monumento_ecuestre_El_Gaucho_Resero_01.JPG',
    changes: 'Copia reducida para la web.',
    objectPosition: '50% 10%'
  },
  estadioChicago: {
    src: '/notas/estadio-chicago.jpg',
    alt: 'Tribuna del estadio de Nueva Chicago llena, con banderas verdes y negras y el campo de juego adelante.',
    author: 'mat4',
    taken: '2006',
    license: 'Dominio público',
    licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Estadio_Nueva_Chicago.jpg',
    changes: 'Copia reducida para la web.'
  },
  tribunaChicago: {
    src: '/notas/tribuna-chicago.jpg',
    alt: 'Cancha de Nueva Chicago con la tribuna República de Mataderos y el escudo del club pintado en las plateas.',
    author: 'Herjherrera',
    taken: '16 de agosto de 2010',
    license: 'Dominio público',
    licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Tribuna_Rep_de_Mataderos.jpg',
    changes: 'Copia reducida para la web.'
  },
  jacarandaAlberdi: {
    src: '/notas/jacaranda-alberdi.jpg',
    alt: 'Jacarandás en flor en Parque Alberdi, con la torre del ex Mercado de Hacienda al fondo.',
    author: 'Roberto Fiadone',
    taken: '18 de noviembre de 2007',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Jacarand%C3%A1_Parque_Alberdi.jpg',
    changes: 'Copia reducida para la web.'
  },
  casaFenk: {
    src: '/notas/casa-fenk-alberdi.jpg',
    alt: 'Local Casa FENK sobre la avenida Alberdi, en Mataderos, con el cartel vertical en la fachada.',
    author: 'Just a Man',
    taken: '22 de enero de 2026',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Casa_FENK_en_Avenida_Alberdi,_Mataderos,_Ciudad_de_Buenos_Aires.jpg',
    changes: 'Copia reducida para la web.'
  },
  avenidaMataderos: {
    src: '/notas/barrio-defensoria.jpg',
    alt: 'Avenida comercial de Mataderos con el escudo del barrio en un cartel de la vereda, entre edificios y locales.',
    author: 'Defensoría del Pueblo de la Ciudad de Buenos Aires',
    taken: '12 de diciembre de 2012',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:DefPuebloCABA_-_Barrio_de_Mataderos.jpg',
    changes: 'Copia reducida para la web.'
  },
  bustoSuarez: {
    src: '/notas/busto-suarez.jpg',
    alt: 'Busto de Justo Suárez en Mataderos.',
    author: 'Fma12',
    taken: '18 de agosto de 2011',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Busto_suarez_mataderos.jpg',
    changes: 'Copia reducida para la web.'
  },
  cartelMataderos: {
    src: '/notas/cartel-mataderos.jpg',
    alt: 'Cartel del barrio de Mataderos.',
    author: 'Camila Mazza',
    taken: '20 de agosto de 2015',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Cartel_Mataderos.jpg',
    changes: 'Copia reducida para la web.'
  },
  museoCriollo: {
    src: '/notas/museo-criollo.jpg',
    alt: 'Museo Criollo de los Corrales, en la recova de Mataderos.',
    author: 'Camila Mazza',
    taken: '20 de agosto de 2015',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Museo_Criollo_de_los_Corrales.jpg',
    changes: 'Copia reducida para la web.'
  },
  feriaMazza: {
    src: '/notas/feria-mazza.jpg',
    alt: 'Puestos de la Feria de Mataderos.',
    author: 'Camila Mazza',
    taken: '20 de agosto de 2015',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Feria_de_Mataderos.jpg',
    changes: 'Copia reducida para la web.'
  },
  corridaSortija: {
    src: '/notas/corrida-sortija.jpg',
    alt: 'Corrida de sortija en la Feria de Mataderos.',
    author: 'Roberto Fiadone',
    taken: 'noviembre de 2007',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Corrida_de_Sortija.jpg',
    changes: 'Copia reducida para la web.'
  },
  preparandoSortija: {
    src: '/notas/preparando-sortija.jpg',
    alt: 'Preparativos de la corrida de sortija en la Feria de Mataderos.',
    author: 'Roberto Fiadone',
    taken: 'noviembre de 2007',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Preparando_corrida_de_sortija.jpg',
    changes: 'Copia reducida para la web.'
  },
  plaza17: {
    src: '/notas/plaza-17-mayo.jpg',
    alt: 'Plaza 17 de Mayo, en Mataderos.',
    author: 'Nestor Dinatale',
    taken: '21 de febrero de 2015',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Inauguraci%C3%B3n_Plaza_17_de_Mayo,_Mataderos,_Ciudad_de_Buenos_Aires.jpg',
    changes: 'Copia reducida para la web.'
  },
  cartelAdministracion: {
    src: '/notas/cartel-administracion.jpg',
    alt: 'Cartel de la antigua administración de los Mataderos.',
    author: 'Camila Mazza',
    taken: '20 de agosto de 2015',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Cartel_de_la_antigua_administracion.jpg',
    changes: 'Copia reducida para la web.'
  },
  antiguoEdificio: {
    src: '/notas/antiguo-edificio.jpg',
    alt: 'Antiguo edificio de la administración de los Mataderos.',
    author: 'Camila Mazza',
    taken: '20 de agosto de 2015',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Antiguo_edificio_de_la_administraci%C3%B3n.jpg',
    changes: 'Copia reducida para la web.'
  },
  corralesViejos: {
    src: '/notas/corrales-viejos.jpg',
    alt: 'Los corrales de Mataderos hacia 1899.',
    author: 'Autor desconocido',
    taken: 'circa 1899',
    license: 'Dominio público',
    licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Corrales_viejos_en_mataderos.jpg',
    changes: 'Copia reducida para la web.'
  },
  reseroInduni: {
    src: '/notas/resero-induni.jpg',
    alt: 'El Resero, monumento ecuestre frente a la antigua administración.',
    author: 'Noelia Induni',
    taken: '21 de agosto de 2015',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Resero.jpg',
    changes: 'Copia reducida para la web.'
  },
  barOviedo: {
    src: '/notas/bar-oviedo.jpg',
    alt: 'Bar Oviedo, en Mataderos.',
    author: 'Roberto Fiadone',
    taken: '14 de diciembre de 2014',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Bar_Oviedo_Mataderos_01.JPG',
    changes: 'Copia reducida para la web.'
  },
  tribunaPerales: {
    src: '/notas/tribuna-perales.jpg',
    alt: 'Tribuna del estadio de Nueva Chicago que da al barrio Los Perales.',
    author: 'Herjherrera',
    taken: '16 de agosto de 2010',
    license: 'Dominio público',
    licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Tribuna_que_da_al_barrio_Los_Perales.jpg',
    changes: 'Copia reducida para la web.'
  },
  adampolBaile: {
    src: '/notas/adampol-baile.jpg',
    alt: 'Pareja de baile frente al cartel de la Feria de Mataderos.',
    author: 'Carlos Adampol Galindo',
    taken: '13 de diciembre de 2009',
    license: 'CC BY-SA 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Feria_de_Mataderos,_Buenos_Aires,_Argentina_(4188165517).jpg',
    changes: 'Copia reducida para la web.'
  },
  adampolNino: {
    src: '/notas/adampol-nino.jpg',
    alt: 'Nene a caballo en la Feria de Mataderos.',
    author: 'Carlos Adampol Galindo',
    taken: '13 de diciembre de 2009',
    license: 'CC BY-SA 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Feria_de_Mataderos,_Buenos_Aires,_Argentina_(4188927458).jpg',
    changes: 'Copia reducida para la web.'
  },
  glorias: {
    src: '/notas/glorias.jpg',
    alt: 'Club Glorias Argentinas, en Mataderos.',
    author: 'Dubstar',
    taken: '23 de octubre de 2021',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Club_Glorias_Argentinas.jpg',
    changes: 'Copia reducida para la web.'
  },
  elCedron: {
    src: '/notas/el-cedron.jpg',
    alt: 'Puerta vidriada de la pizzería El Cedrón, en avenida Juan B. Alberdi y Murguiondo, con el fileteado «El Rey de la Pizza» y el nombre del bar.',
    author: 'Gobierno de la Ciudad de Buenos Aires',
    taken: 'junio de 2013',
    license: 'CC BY 2.5 AR',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.5/ar/',
    sourceUrl:
      'https://buenosaires.gob.ar/gcaba_historico/noticias/historias-de-mi-comuna-el-cedron-la-pizza-y-la-impronta-de-mataderos',
    changes:
      'Redimensionada a 1600x1200 en JPEG desde el archivo original https://static.buenosaires.gob.ar/sites/default/files/media/image/2014/07/08/1f9ad9acaeece94b27e745a1a08c60d303ca8ba1.jpg'
  },
  muestraPcb: {
    src: '/notas/muestra-pcb.jpg',
    alt: 'Intérpretes de danza folklórica sobre el escenario durante una presentación del Programa Cultural en Barrios de la Ciudad.',
    author: 'Gobierno de la Ciudad de Buenos Aires',
    taken: 'noviembre de 2026',
    license: 'CC BY 2.5 AR',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.5/ar/',
    sourceUrl: 'https://buenosaires.gob.ar/cultura/programa-cultural-en-barrios',
    changes:
      'Copia JPEG de la imagen publicada en https://buenosaires.gob.ar/sites/default/files/2026-11/Programa%20Cultural%20en%20Barrios.jpg'
  },
  nocheTemplosCiudad: {
    src: '/notas/noche-templos-ciudad.jpg',
    alt: 'Vecinos y visitantes recorriendo la nave iluminada de un templo porteño durante La Noche de los Templos.',
    author: 'Gobierno de la Ciudad de Buenos Aires',
    taken: 'noviembre de 2026',
    license: 'CC BY 2.5 AR',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.5/ar/',
    sourceUrl:
      'https://buenosaires.gob.ar/noticias/los-imperdibles-para-disfrutar-la-noche-de-los-templos-en-la-ciudad-mas-linda-del-mundo',
    changes:
      'Copia JPEG de la imagen publicada en https://buenosaires.gob.ar/sites/default/files/2026-11/noche%20templos%202.jpg'
  },
  fiabCiudad: {
    src: '/notas/fiab-ciudad.jpg',
    alt: 'Puestos callejeros de las Ferias Itinerantes de Abastecimiento Barrial con vecinos haciendo compras sobre una vereda arbolada.',
    author: 'Gobierno de la Ciudad de Buenos Aires',
    taken: 'agosto de 2026',
    license: 'CC BY 2.5 AR',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.5/ar/',
    sourceUrl: 'https://buenosaires.gob.ar/gcaba_historico/ferias-itinerantes',
    changes:
      'Redimensionada a 1600x1067 en JPEG desde el archivo original https://static.buenosaires.gob.ar/sites/default/files/2026-08/ferias%20itinerantes.jpg'
  },
  elPlataSala: {
    src: '/notas/el-plata-sala.jpg',
    alt: 'Escenario iluminado y primeras filas de butacas rojas de la sala principal del Cine Teatro El Plata, en Mataderos.',
    author: 'Gobierno de la Ciudad de Buenos Aires',
    taken: 'octubre de 2021',
    license: 'CC BY 2.5 AR',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.5/ar/',
    sourceUrl:
      'https://buenosaires.gob.ar/gcaba_historico/noticias/la-ciudad-reabre-el-cine-teatro-el-plata-un-icono-cultural-de-mataderos',
    changes:
      'Copia JPEG de la imagen publicada en https://static.buenosaires.gob.ar/sites/default/files/media/image/2021/10/15/93e80245b21428963cefcfffcf3ccaaa32f42e00.jpg'
  },
  laEsperanzaMataderos: {
    src: '/notas/la-esperanza-mataderos.jpg',
    alt: 'Fachada en esquina de la confitería y panadería La Esperanza, en avenida de los Corrales 6602 esquina Timoteo Gordillo, Mataderos.',
    author: 'Roberto Fiadone (Wikimedia Commons)',
    taken: 'diciembre de 2014',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Confiter%C3%ADa_panader%C3%ADa_La_Esperanza_Mataderos.JPG',
    changes:
      'Recorte horizontal 3:2 y redimensión a 1600x1067 en JPEG desde el original 2975x2781 de Wikimedia Commons.'
  },
  consejoConsultivoComuna9: {
    src: '/notas/consejo-consultivo-comuna-9.jpg',
    alt: 'Reunión abierta de vecinos en mesas de trabajo e intercambio del Consejo Consultivo Comunal.',
    author: 'Gobierno de la Ciudad de Buenos Aires',
    taken: 'octubre de 2026',
    license: 'CC BY 2.5 AR',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.5/ar/',
    sourceUrl:
      'https://buenosaires.gob.ar/gobierno-y-vinculo-ciudadano/gestion-comunal/comunas/comuna-9',
    changes:
      'Copia JPEG de la imagen publicada en https://buenosaires.gob.ar/sites/default/files/2026-10/Consejo%20consultivo%20comunal%209.jpg'
  },
  macedonioLeguizamon: {
    src: '/notas/macedonio-leguizamon.jpg',
    alt: 'Frente de la Escuela N.° 16 Dr. Martiniano Leguizamón, en Martiniano Leguizamón 1470, donde funciona por la tarde el Centro Cultural Macedonio Fernández.',
    author: 'Gobierno de la Ciudad de Buenos Aires',
    taken: 'mayo de 2022',
    license: 'CC BY 2.5 AR',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.5/ar/',
    sourceUrl:
      'https://buenosaires.gob.ar/gcaba_historico/escuelas-centenarias-1922-2022/escuela-ndeg-16-de-20-dr-martiniano-leguizamon',
    changes:
      'Recorte horizontal 4:3 del original vertical 3120x4160 y redimensión a 1600x1200 en JPEG desde https://static.buenosaires.gob.ar/sites/default/files/media/image/2022/06/27/eadf8c12e80632a184598d28ea86b8c89e21f84f.jpg'
  },
  transitoCiudad: {
    src: '/notas/transito-ciudad.jpg',
    alt: 'Vehículos oficiales del Cuerpo de Agentes de Tránsito de la Ciudad de Buenos Aires en Villa Lugano, imagen temática de los operativos porteños de tránsito.',
    author: 'Just a Man',
    taken: '14 de marzo de 2026',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Veh%C3%ADculos_de_Tr%C3%A1nsito_de_la_Ciudad_de_Buenos_Aires.jpg',
    changes:
      'Redimensionada a 1600x900 en JPEG desde el original 4385x2466 de Wikimedia Commons.'
  },
  parqueAlberdiObras: {
    src: '/notas/parque-alberdi-obras.jpg',
    alt: 'Operarios trabajando en obra dentro del Parque Doctor Juan Bautista Alberdi, con el césped, la arboleda y la reja perimetral del parque de Mataderos al fondo.',
    author: 'Gobierno de la Ciudad de Buenos Aires',
    taken: 'julio de 2015',
    license: 'CC BY 2.5 AR',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.5/ar/',
    sourceUrl:
      'https://buenosaires.gob.ar/gcaba_historico/noticias/avanzan-las-obras-del-skatepark-en-el-parque-alberdi',
    changes:
      'Recorte horizontal 3:2 y redimensión a 1600x1067 en JPEG desde el archivo original 2048x1536 https://static.buenosaires.gob.ar/sites/default/files/media/image/2015/07/28/8d7308630c0d84265b59bae805ee118ac0fcd7d1.jpg',
    objectPosition: '50% 42%'
  },
  formacionProfesionalTaller: {
    src: '/notas/formacion-profesional-taller.jpg',
    alt: 'Manos trabajando con un téster sobre una práctica de circuito eléctrico con portalámparas en un taller de Formación Profesional de la Ciudad, imagen temática.',
    author: 'Gobierno de la Ciudad de Buenos Aires',
    taken: 'febrero de 2022',
    license: 'CC BY 2.5 AR',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.5/ar/',
    sourceUrl:
      'https://buenosaires.gob.ar/gcaba_historico/educacion/noticias/termina-la-secundaria-con-orientacion-en-formacion-profesional-0',
    changes:
      'Redimensionada a 1600x1067 en JPEG desde el archivo original 5472x3648 https://static.buenosaires.gob.ar/sites/default/files/media/image/2022/02/07/fe0f303b4704896d999c2df3fbb8b436111dc773.jpg',
    objectPosition: '50% 56%'
  },
  poloEducativoMataderos: {
    src: '/notas/polo-educativo-mataderos.jpg',
    alt: 'Fachada de hormigón y franjas verticales de colores del edificio de la Escuela Técnica del Polo Educativo Mataderos, sobre Murguiondo.',
    author: 'Gobierno de la Ciudad de Buenos Aires',
    taken: 'marzo de 2019',
    license: 'CC BY 2.5 AR',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.5/ar/',
    sourceUrl:
      'https://buenosaires.gob.ar/gcaba_historico/noticias/nueva-escuela-tecnica-del-polo-educativo-mataderos',
    changes:
      'Copia JPEG de la imagen publicada en https://static.buenosaires.gob.ar/sites/default/files/media/image/2019/03/20/7fe21b4672244f0a14f788ce30439e697fa7b70f.jpg',
    objectPosition: '50% 56%'
  },
  lamadridFantasia: {
    src: '/notas/lamadrid-fantasia-ruedas.jpg',
    alt: 'Flyer de Fantasía sobre ruedas, Noche de películas: show de patín artístico del Club Social y Deportivo Lamadrid, sábado 19 de diciembre a las 20, Carhué 2049.',
    author: 'Club Social y Deportivo Lamadrid Mataderos (Instagram)',
    taken: '2026',
    license: 'Imagen del club',
    licenseUrl: 'https://www.instagram.com/p/DgV2k0vvpJM/',
    sourceUrl: 'https://www.instagram.com/p/DgV2k0vvpJM/',
    changes: 'Copia del flyer publicado por el club en ese post.',
    objectPosition: 'center 42%'
  },
  polideportivoPiletas: {
    src: '/notas/polideportivo-piletas-ciudad.jpg',
    alt: 'Natatorio al aire libre de un polideportivo porteño rodeado de palmeras y pérgolas en verano, imagen temática de las colonias y piletas de la Ciudad.',
    author: 'Gobierno de la Ciudad de Buenos Aires',
    taken: 'diciembre de 2018',
    license: 'CC BY 2.5 AR',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.5/ar/',
    sourceUrl: 'https://buenosaires.gob.ar/gcaba_historico/noticias/como-son-las-12-piletas-de-los-polideportivos-portenos',
    changes:
      'Copia JPEG optimizada (960x720) desde https://static.buenosaires.gob.ar/sites/default/files/media/image/2018/12/10/2b9a7e6cb3f3a48f6db7f8174348d20e5cea4190.jpg',
    objectPosition: '50% 45%'
  },
  animalesBaMovil: {
    src: '/notas/animales-ba-movil.jpg',
    alt: 'Veterinario del programa Animales BA atendiendo a un perro junto a la unidad móvil de atención gratuita en una plaza porteña, imagen temática.',
    author: 'Gobierno de la Ciudad de Buenos Aires',
    taken: 'octubre de 2026',
    license: 'CC BY 2.5 AR',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.5/ar/',
    sourceUrl: 'https://buenosaires.gob.ar/vicejefatura/animales-ba-perros-y-gatos',
    changes:
      'Redimensionada a 1400x933 en JPEG desde el archivo original 7008x4672 https://buenosaires.gob.ar/sites/default/files/2026-10/DSC03146.JPG',
    objectPosition: '50% 35%'
  },
  escuelaMusica6: {
    src: '/notas/escuela-musica-6.jpg',
    alt: 'Primer plano de manos ejecutando una guitarra criolla, imagen publicada por la Ciudad para la presentación de la Escuela de Música N° 6.',
    author: 'Gobierno de la Ciudad de Buenos Aires',
    taken: 'octubre de 2026',
    license: 'CC BY 2.5 AR',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.5/ar/',
    sourceUrl:
      'https://buenosaires.gob.ar/gcaba_historico/noticias/sala-de-ensayo-con-la-escuela-de-musica-ndeg-6-en-el-museo-saavedra',
    changes:
      'Copia JPEG optimizada (739x415) desde https://static.buenosaires.gob.ar/sites/default/files/2026-10/guitarra.jpg',
    objectPosition: '55% 50%'
  },
  testeoVihCiudad: {
    src: '/notas/testeo-vih-ciudad.jpg',
    alt: 'Mesa con folletería informativa y test rápido de diagnóstico de VIH y sífilis en un operativo gratuito del Ministerio de Salud porteño, imagen temática.',
    author: 'Gobierno de la Ciudad de Buenos Aires',
    taken: 'noviembre de 2026',
    license: 'CC BY 2.5 AR',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.5/ar/',
    sourceUrl:
      'https://buenosaires.gob.ar/noticias/dia-mundial-del-vih-la-ciudad-impulsa-actividades-de-prevencion-y-testeo-en-hospitales-y',
    changes:
      'Redimensionada a 1400x781 en JPEG desde el archivo original 2752x1536 https://buenosaires.gob.ar/sites/default/files/2026-11/PORTADA%20%2BVIH%20CIUDAD%201.jpg',
    objectPosition: '45% 50%'
  },
  teatroTelon: {
    src: '/notas/teatro-telon-escenario.jpg',
    alt: 'Telón rojo de escenario iluminado antes de una función, imagen temática de sala teatral independiente.',
    author: 'tommybuddy (Wikimedia Commons)',
    taken: 'septiembre de 2015',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Curtain-939464.jpg',
    changes: 'Redimensionada a 1400x933 en JPEG desde el original 3504x2336 de Wikimedia Commons.',
    objectPosition: '50% 60%'
  },
  escenarioMusicaVivo: {
    src: '/notas/escenario-musica-vivo.jpg',
    alt: 'Micrófono de escenario en primer plano frente a luces desenfocadas de sala, imagen temática de música en vivo.',
    author: 'A S M Jobaer (Wikimedia Commons)',
    taken: 'julio de 2026',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Gooseneck_microphone_on_podium_with_stage_bokeh_lights_01.jpg',
    changes: 'Redimensionada a 1400x933 en JPEG desde el original 6000x4000 de Wikimedia Commons.',
    objectPosition: '50% 50%'
  },
  feriaArtistas6Dic: {
    src: '/flyers/feria-2026-12-06/mosaico-artistas-6-dic.jpg',
    alt: 'Mosaico de los siete artistas invitados de la Feria de Mataderos para el domingo 6 de diciembre de 2026.',
    author: 'Feria de Mataderos (Facebook oficial)',
    taken: 'diciembre de 2026',
    license: 'Difusión oficial con crédito',
    licenseUrl: 'https://www.facebook.com/share/p/1EC9uVezaC/',
    sourceUrl: 'https://www.facebook.com/share/p/1EC9uVezaC/',
    changes: 'Mosaico editorial adaptado a la paleta de Mataderos.ar a partir de los flyers oficiales.',
    objectPosition: '50% 50%'
  },
  losPalmerasLive: {
    src: '/agenda/los-palmeras-live.jpg',
    alt: 'Los Palmeras en vivo sobre el escenario con luces de concierto.',
    author: 'Ministerio de Cultura de la Nación',
    taken: '1 de junio de 2022',
    license: 'CC BY-SA 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Los_Palmeras.jpg',
    changes: 'Recorte 16:9 y reducción a 1200 px de ancho.',
    objectPosition: '50% 35%'
  },
  feriaArtesanosBa: {
    src: '/agenda/feria-artesanos-buenos-aires.jpg',
    alt: 'Puestos de feria de artesanos y manualistas al aire libre bajo los árboles.',
    author: 'Ramon Belozo',
    taken: '24 de diciembre de 2011',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Feria_de_artesanos..JPG',
    changes: 'Recorte 16:9 y reducción a 1200 px de ancho.',
    objectPosition: '50% 50%'
  },
  sodaStereoCerati: {
    src: '/agenda/soda-stereo-cerati.jpg',
    alt: 'Gustavo Cerati tocando la guitarra eléctrica en vivo durante la gira Me Verás Volver de Soda Stereo.',
    author: 'Tomás J. Sepúlveda',
    taken: '24 de octubre de 2007',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Gustavo_cerati_(1746885839).jpg',
    changes: 'Recorte 16:9 y reducción a 1200 px de ancho.',
    objectPosition: '50% 25%'
  },
  dyangoRetrato: {
    src: '/agenda/dyango-tributo.jpg',
    alt: 'Retrato del cantante español Dyango junto a Marcos e Izan Llunas.',
    author: 'Nelly Aristo',
    taken: '26 de diciembre de 2016',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Dyango,_Izan_y_Marcos_Llunas.jpg',
    changes: 'Recorte 16:9 y reducción a 1200 px de ancho.',
    objectPosition: '50% 25%'
  }
} as const satisfies Record<string, Foto>;

export type FotoId = keyof typeof FOTOS;

/**
 * Nota interna. No se publica en /notas ni en /notas/creditos.
 * Archivo presente en el repo cuya ficha exacta no pudo confirmarse.
 */
export const FOTO_SIN_FICHA = {
  file: 'public/notas/feria-puestos.jpg',
  what: 'Primer plano de pastelitos fritos, 1200×800 px, sin metadatos de autor.',
  why: 'El tamaño coincide con varias fotos de Carlos Adampol Galindo tomadas el 13 de diciembre de 2009 en la Feria y publicadas en Flickr bajo CC BY-SA 2.0 (archivos de Wikimedia Commons 4188164021, 4188164713 y 4188927458), pero no se pudo confirmar cuál de esas tomas es esta. Hasta cruzar el archivo, la imagen no ilustra ninguna nota.'
};
