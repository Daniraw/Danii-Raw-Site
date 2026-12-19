// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Dominio de la web (se usa para Google, el mapa del sitio y las vistas previas)
export default defineConfig({
  site: 'https://danirawphotography.com',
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
