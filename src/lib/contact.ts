export const PORTAL_WHATSAPP_NUMBER = '5491135605731';
export const PORTAL_WHATSAPP_DISPLAY = '+54 9 11 3560-5731';
export const PORTAL_EMAIL = 'info@mataderos.ar';
export const PORTAL_DOMAIN = 'mataderos.ar';
export const PORTAL_URL = 'https://www.mataderos.ar';
export const OPERATOR_NAME = 'Atipika Digital';
export const OPERATOR_URL = 'https://atipikadigital.com';
export const PORTAL_SOCIAL_LINKS: string[] = ['https://www.instagram.com/mataderos.ar/'];

export function portalUrl(path = ''): string {
  const clean = path.trim();
  if (!clean || clean === '/') return `${PORTAL_URL}/`;
  return `${PORTAL_URL}${clean.startsWith('/') ? clean : `/${clean}`}`;
}

export function whatsappUrl(message?: string): string {
  const base = `https://wa.me/${PORTAL_WHATSAPP_NUMBER}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function mailtoUrl(subject?: string, body?: string): string {
  const params: string[] = [];
  if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
  if (body) params.push(`body=${encodeURIComponent(body)}`);
  const query = params.length > 0 ? `?${params.join('&')}` : '';
  return `mailto:${PORTAL_EMAIL}${query}`;
}

export function agendaSubmissionWhatsappUrl(): string {
  const lines = [
    'Hola Mataderos.ar, quiero proponer un evento para la Agenda del barrio:',
    '• Nombre del evento:',
    '• Fecha y horario:',
    '• Lugar y dirección:',
    '• Entrada (gratis / valor):',
    '• Fuente o link verificable (web / Instagram / flyer):'
  ];
  return whatsappUrl(lines.join('\n'));
}

export function agendaSubmissionMailtoUrl(): string {
  const body = [
    'Hola equipo editorial de Mataderos.ar,',
    '',
    'Quiero proponer un evento para evaluar en la Agenda de Mataderos:',
    '',
    '- Nombre del evento:',
    '- Fecha y horario:',
    '- Lugar y dirección en Mataderos / Comuna 9:',
    '- Entrada (libre / valor):',
    '- Breve descripción:',
    '- Fuente o enlace verificable (web, Instagram oficial o contacto):',
    '- Adjunto flyer/foto propia con permiso de publicación (sí/no):',
    '',
    'Entiendo que cada publicación se verifica previamente según el criterio editorial del portal.'
  ].join('\n');
  return mailtoUrl('Propuesta de evento para la Agenda · Mataderos.ar', body);
}

export function newsTipWhatsappUrl(contextTitle?: string): string {
  const intro = contextTitle
    ? `Hola Mataderos.ar, quiero compartir un dato o propuesta de nota del barrio (a partir de "${contextTitle}"):`
    : 'Hola Mataderos.ar, quiero compartir un dato o propuesta de nota del barrio:';
  const lines = [
    intro,
    '• Tema / Qué pasa:',
    '• Dónde y cuándo:',
    '• Fuente, contacto o documento verificable:',
    '• ¿Tengo foto propia para adjuntar? (sí/no):'
  ];
  return whatsappUrl(lines.join('\n'));
}

export function newsTipMailtoUrl(contextTitle?: string): string {
  const intro = contextTitle
    ? `Quiero acercar un dato o propuesta de nota a partir de "${contextTitle}":`
    : 'Quiero acercar un dato, reclamo vecinal o historia de Mataderos para que evalúe la redacción:';
  const body = [
    'Hola redacción de Mataderos.ar,',
    '',
    intro,
    '',
    '- Tema / Qué sucede:',
    '- Dirección, esquina o zona del barrio:',
    '- Fecha / contexto:',
    '- Fuente, enlace o documentación verificable:',
    '- ¿Preferís reserva de fuente? (sí/no):',
    '',
    'Entiendo que el portal verifica la información antes de publicar.'
  ].join('\n');
  return mailtoUrl('Dato o propuesta de nota · Mataderos.ar', body);
}
