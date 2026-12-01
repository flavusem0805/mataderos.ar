import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Mataderos.ar',
    short_name: 'Mataderos.ar',
    description:
      'El portal de Mataderos, Comuna 9 (CABA). Noticias, agenda y guía de comercios del barrio.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F3E9D2',
    theme_color: '#1E5631',
    lang: 'es-AR',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png'
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png'
      }
    ]
  };
}
