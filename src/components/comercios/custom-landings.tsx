import type { ComponentType } from 'react';
import type { Business } from '@/lib/data';
import type { Emprendedor } from '@/lib/emprendedores';

export interface CustomTenantLandingProps {
  slug: string;
  portalBase: string | null;
  business: Business | null;
  emprendedor: Emprendedor | null;
}

/**
 * Registro de diseños a medida por subdominio (`slug.mataderos.ar`) construidos desde Antigravity.
 *
 * Cómo sumar un diseño personalizado para un cliente:
 * 1) Creá su componente en `src/components/comercios/custom/<slug>.tsx`
 * 2) Guardá sus fotos optimizadas en `public/comercios/<slug>/` (o `public/emprendedores/<slug>/`)
 * 3) Registralo en este mapa bajo su slug en minúsculas.
 *
 * Si el slug no figura acá, `src/app/comercio/[slug]/page.tsx` usa automáticamente la plantilla editorial base.
 */
export const CUSTOM_TENANT_LANDINGS: Record<string, ComponentType<CustomTenantLandingProps>> = {};

export function getCustomTenantLanding(
  slug: string
): ComponentType<CustomTenantLandingProps> | null {
  const key = slug.toLowerCase().trim();
  return CUSTOM_TENANT_LANDINGS[key] ?? null;
}
