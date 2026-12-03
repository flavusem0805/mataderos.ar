import Image from 'next/image';
import { AGENDA_SPOTS, type AgendaItem } from '@/lib/agenda-data';
import { FOTOS, type Foto } from '@/lib/notas/media';

export function resolveAgendaPhoto(item: AgendaItem): Foto | undefined {
  if (item.coverImage) {
    return {
      src: item.coverImage.src,
      alt: item.coverImage.alt,
      author: item.coverImage.author,
      taken: 'diciembre de 2026',
      license: item.coverImage.license,
      licenseUrl: item.coverImage.licenseUrl,
      sourceUrl: item.coverImage.licenseUrl,
      changes: 'Mosaico adaptado a la paleta editorial de Mataderos.ar.',
      objectPosition: item.coverImage.objectPosition ?? '50% 50%'
    };
  }
  const spot = AGENDA_SPOTS.find((s) => s.match(item));
  const photoId = item.photoId ?? spot?.photoId;
  return photoId ? FOTOS[photoId] : undefined;
}

export function AgendaThumb({
  photo,
  category,
  desktop = false
}: {
  photo?: Foto;
  category: string;
  desktop?: boolean;
}) {
  const sizeClass = desktop ? 'h-14 w-14' : 'h-[52px] w-[52px]';
  if (!photo) {
    return (
      <span
        aria-hidden="true"
        className={`flex ${sizeClass} shrink-0 items-center justify-center border border-carbon/20 bg-chicago-dark font-display text-lg font-semibold uppercase text-pampa`}
      >
        {category.slice(0, 2)}
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`relative block ${sizeClass} shrink-0 overflow-hidden border border-carbon/20 bg-carbon`}
    >
      <Image
        src={photo.src}
        alt=""
        fill
        sizes={desktop ? '56px' : '52px'}
        quality={60}
        className="object-cover"
        style={{ objectPosition: photo.objectPosition ?? 'center' }}
      />
    </span>
  );
}
