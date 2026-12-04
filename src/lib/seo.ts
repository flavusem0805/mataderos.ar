import { agendaStatus, agendaTimestamps } from './agenda';
import { AGENDA_SPOTS, type AgendaItem } from './agenda-data';
import { PORTAL_EMAIL, PORTAL_SOCIAL_LINKS, portalUrl } from './contact';
import { FOTOS } from './notas/media';

export const PORTAL_SITE_NAME = 'Mataderos.ar';

export const DEFAULT_OG_IMAGE = {
  url: '/og-image.jpg',
  width: 1024,
  height: 571,
  alt: 'Mataderos.ar — Emblema Oficial del Barrio'
} as const;

export const PORTAL_LOGO_JSON_LD = {
  '@type': 'ImageObject',
  url: portalUrl('/icons/icon-512.png'),
  width: 512,
  height: 512
} as const;

export function portalOrganizationJsonLd() {
  return {
    '@type': 'NewsMediaOrganization',
    '@id': portalUrl('/#organization'),
    name: PORTAL_SITE_NAME,
    url: portalUrl(),
    description:
      'Portal editorial independiente, agenda verificada con fuente y guía de comercios y emprendedores de Mataderos, Comuna 9 (Ciudad Autónoma de Buenos Aires).',
    logo: PORTAL_LOGO_JSON_LD,
    email: PORTAL_EMAIL,
    publishingPrinciples: portalUrl('/redaccion#criterios'),
    ...(PORTAL_SOCIAL_LINKS.length > 0 ? { sameAs: PORTAL_SOCIAL_LINKS } : {}),
    knowsAbout: [
      'Mataderos',
      'Comuna 9 de la Ciudad Autónoma de Buenos Aires',
      'Feria de Mataderos',
      'La Recova de Mataderos',
      'Cine Teatro El Plata',
      'Club Atlético Nueva Chicago',
      'Museo Criollo de los Corrales',
      'Agenda cultural de Mataderos',
      'Comercios y emprendedores de Mataderos'
    ],
    areaServed: {
      '@type': 'AdministrativeArea',
      name: 'Mataderos, Comuna 9, Ciudad Autónoma de Buenos Aires'
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'editorial',
      email: PORTAL_EMAIL,
      areaServed: 'Mataderos, Comuna 9, Ciudad Autónoma de Buenos Aires',
      availableLanguage: ['es-AR', 'en', 'pt', 'fr', 'de', 'it', 'ja', 'ko']
    }
  };
}

export function homeJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': portalUrl('/#website'),
        url: portalUrl(),
        name: PORTAL_SITE_NAME,
        alternateName: ['Mataderos', 'Portal Mataderos.ar'],
        description:
          'El portal de Mataderos, Comuna 9 (CABA). Noticias, agenda verificada de la Feria y La Recova, historia viva y guía de comercios y emprendedores del barrio.',
        inLanguage: ['es-AR', 'en', 'pt', 'fr', 'de', 'it', 'ja', 'ko'],
        publisher: {
          '@id': portalUrl('/#organization')
        }
      },
      portalOrganizationJsonLd()
    ]
  };
}

function resolveAgendaEventImageUrl(item: AgendaItem): string {
  if (item.coverImage?.src) {
    return item.coverImage.src.startsWith('http')
      ? item.coverImage.src
      : portalUrl(item.coverImage.src);
  }
  const spot = AGENDA_SPOTS.find((s) => s.match(item));
  const photoId = item.photoId ?? spot?.photoId;
  const foto = photoId ? FOTOS[photoId] : undefined;
  return foto ? portalUrl(foto.src) : portalUrl('/notas/baile-feria.jpg');
}

export function buildAgendaJsonLd(items: AgendaItem[], now: number) {
  const activeConfirmed = items
    .filter(
      (item) =>
        agendaStatus(item, now) !== 'past' &&
        item.highlightTag.trim().toLowerCase() !== 'a revisar'
    )
    .sort((a, b) => agendaTimestamps(a).startTs - agendaTimestamps(b).startTs)
    .slice(0, 25);

  const eventEntries = activeConfirmed.map((item, index) => {
    const eventUrl = portalUrl(`/agenda#${item.id}`);
    const imageUrl = resolveAgendaEventImageUrl(item);
    const organizerName = item.source?.label || item.venueName;

    return {
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Event',
        name: item.title,
        description: item.description,
        startDate: item.startsAt,
        endDate: item.endsAt,
        eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        inLanguage: 'es-AR',
        url: eventUrl,
        image: [imageUrl],
        isAccessibleForFree: item.isFree,
        location: {
          '@type': 'Place',
          name: item.venueName,
          address: {
            '@type': 'PostalAddress',
            streetAddress: item.place,
            addressLocality: item.barrio,
            addressRegion: 'Ciudad Autónoma de Buenos Aires',
            addressCountry: 'AR'
          }
        },
        organizer: {
          '@type': 'Organization',
          name: organizerName,
          ...(item.source?.url ? { url: item.source.url } : {})
        },
        ...(item.isFree
          ? {
              offers: {
                '@type': 'Offer',
                price: 0,
                priceCurrency: 'ARS',
                availability: 'https://schema.org/InStock',
                url: item.actionLink?.url ?? item.source?.url ?? eventUrl
              }
            }
          : {})
      }
    };
  });

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Agenda de Mataderos · Cartelera con fuente',
        description:
          'Actividades verificadas con fecha, horario y fuente en Mataderos, Comuna 9: Feria de Mataderos, teatros, clubes, peñas y operativos gratuitos.',
        url: portalUrl('/agenda'),
        inLanguage: 'es-AR',
        isPartOf: {
          '@id': portalUrl('/#website')
        },
        ...(eventEntries.length > 0
          ? {
              mainEntity: {
                '@type': 'ItemList',
                numberOfItems: eventEntries.length,
                itemListElement: eventEntries
              }
            }
          : {})
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: portalUrl() },
          { '@type': 'ListItem', position: 2, name: 'Agenda', item: portalUrl('/agenda') }
        ]
      }
    ]
  };
}
