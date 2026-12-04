/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com'
      },
      {
        protocol: 'https',
        hostname: '**.supabase.co'
      }
    ]
  },
  experimental: {
    inlineCss: true
  },
  async headers() {
    const langs = ['en', 'pt', 'fr', 'de', 'it', 'ja', 'ko'];
    const esRoutes = ['/', '/agenda', '/notas', '/notas/:path*', '/directorio', '/emprendedores'];
    return [
      ...esRoutes.map((source) => ({
        source,
        headers: [{ key: 'Content-Language', value: 'es-AR' }]
      })),
      ...langs.flatMap((lang) => [
        {
          source: `/${lang}`,
          headers: [{ key: 'Content-Language', value: lang }]
        },
        {
          source: `/${lang}/:path*`,
          headers: [{ key: 'Content-Language', value: lang }]
        }
      ])
    ];
  }
};

export default nextConfig;
