'use client';

import { useEffect } from 'react';

interface HtmlLangSyncProps {
  lang: string;
}

/**
 * Syncs <html lang="..."> on the client and headless-rendered DOM (Googlebot WRS,
 * Chrome Translate, screen readers) without sacrificing 100% static generation (SSG)
 * or root-level not-found/icon inheritance in Next.js App Router.
 */
export function HtmlLangSync({ lang }: HtmlLangSyncProps) {
  useEffect(() => {
    const html = document.documentElement;
    const prev = html.lang;
    html.lang = lang;
    return () => {
      html.lang = prev || 'es-AR';
    };
  }, [lang]);

  return null;
}
