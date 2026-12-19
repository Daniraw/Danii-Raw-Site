// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Cambia "site" por tu dominio cuando lo tengas (p. ej. https://danirawphotography.com)
export default defineConfig({
  site: 'https://daniraw.pages.dev',
  trailingSlash: 'ignore',
  compressHTML: true,
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  image: { responsiveStyles: false },
  integrations: [
    sitemap({ i18n: { defaultLocale: 'es', locales: { es: 'es-ES', en: 'en-GB' } } }),
  ],
  vite: { build: { cssTarget: ['chrome100', 'safari15', 'firefox100'] } },
});
