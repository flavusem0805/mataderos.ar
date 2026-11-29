import type { MetadataRoute } from 'next';
import { portalUrl } from '@/lib/contact';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/admin/', '/panel/', '/onboarding/', '/entrar/']
    },
    sitemap: portalUrl('/sitemap.xml')
  };
}
