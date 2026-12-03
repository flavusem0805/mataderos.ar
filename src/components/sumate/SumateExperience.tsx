import { NotaFrame } from '@/components/notas/NotaFrame';
import { EditorialIndependenceBand } from '@/components/sumate/EditorialIndependenceBand';
import { FaqAccordion } from '@/components/sumate/FaqAccordion';
import { HowItWorks } from '@/components/sumate/HowItWorks';
import { IdentityLayers } from '@/components/sumate/IdentityLayers';
import { LeadForm } from '@/components/sumate/LeadForm';
import { OptionalBuilderSection } from '@/components/sumate/OptionalBuilderSection';
import { PrimeraRondaBand } from '@/components/sumate/PrimeraRondaBand';
import { ProfileIdentityShowcase } from '@/components/sumate/ProfileIdentityShowcase';
import { SponsorBlock } from '@/components/sumate/SponsorBlock';
import {
  SumateHero,
  type SumateBreadcrumbItem,
  type SumateHeroVisualVariant
} from '@/components/sumate/SumateHero';
import { SumateViewTracker } from '@/components/sumate/SumateViewTracker';
import { TrustBar } from '@/components/sumate/TrustBar';
import { WhatsAppCta } from '@/components/sumate/WhatsAppCta';
import {
  SUMATE_HERO,
  SUMATE_TRUST_ITEMS,
  type SumateProfileKey
} from '@/content/sumate';
import type { SumateDesiredPlan } from '@/lib/slugs';

interface SumateExperienceProps {
  analyticsPage: 'sumate' | 'comercios' | 'emprendedores';
  initialProfile: SumateProfileKey;
  breadcrumbs: SumateBreadcrumbItem[];
  heroEyebrow?: string;
  heroTitle?: string;
  heroSubtitle?: string;
  heroVisualVariant?: SumateHeroVisualVariant;
  takenSlugs: string[];
  initialBuilderName?: string;
  defaultOpenBuilder?: boolean;
  jsonLd: Record<string, unknown>;
}

export function SumateExperience({
  analyticsPage,
  initialProfile,
  breadcrumbs,
  heroEyebrow = SUMATE_HERO.eyebrow,
  heroTitle = SUMATE_HERO.h1,
  heroSubtitle = SUMATE_HERO.sub,
  heroVisualVariant = 'main',
  takenSlugs,
  initialBuilderName = '',
  defaultOpenBuilder = false,
  jsonLd
}: SumateExperienceProps) {
  const builderMode = initialProfile === 'comercio' ? 'comercio' : 'emprendedor';
  const builderPlan: SumateDesiredPlan =
    initialProfile === 'comercio' ? 'ficha_gratuita' : 'gratis_verificado';

  return (
    <NotaFrame>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SumateViewTracker page={analyticsPage} />

      <SumateHero
        breadcrumbs={breadcrumbs}
        eyebrow={heroEyebrow}
        title={heroTitle}
        subtitle={heroSubtitle}
        primaryCtaLabel={SUMATE_HERO.primaryCtaLabel}
        primaryCtaHref={SUMATE_HERO.primaryCtaHref}
        primaryIsExternal={false}
        primaryPlanId={initialProfile}
        secondaryCtaLabel={SUMATE_HERO.secondaryCtaLabel}
        secondaryCtaHref={SUMATE_HERO.secondaryCtaHref}
        secondaryIsExternal={true}
        trustLine={SUMATE_HERO.trustLine}
        visualVariant={heroVisualVariant}
      />

      <TrustBar items={SUMATE_TRUST_ITEMS} />

      <ProfileIdentityShowcase initialProfile={initialProfile} />

      <IdentityLayers />

      <HowItWorks />

      <PrimeraRondaBand />

      <EditorialIndependenceBand />

      <FaqAccordion />

      <LeadForm initialProfile={initialProfile} />

      <OptionalBuilderSection
        mode={builderMode}
        takenSlugs={takenSlugs}
        initialName={initialBuilderName}
        initialPlan={builderPlan}
        defaultOpen={defaultOpenBuilder}
      />

      <SponsorBlock />

      <WhatsAppCta planId={initialProfile} />
    </NotaFrame>
  );
}
