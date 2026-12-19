# Daniraw Photography · web

Web portfolio de Daniel Villilo Coronado (fotografía deportiva, Marbella).
Hecha con [Astro](https://astro.build). Es tuya: puedes alojarla donde quieras.

## Dónde está cada cosa

| Quiero cambiar… | Archivo |
|---|---|
| Email, Instagram, ciudad, clave del formulario | `src/data/site.ts` |
| Textos, servicios, jugadores, galerías, clubes | `src/data/content.ts` |
| Fotos | `src/assets/photos/` (y nombrarlas en `content.ts`) |
| Escudos de clubes | `public/logos/` |
| Colores, letras, espacios | `src/styles/global.css` |
| Animaciones y menú | `src/scripts/main.ts` |
| Cabecera, menú, pie de página, SEO | `src/layouts/Base.astro` |
| Cada sección de la portada | `src/components/` |
| Dominio de la web | `astro.config.mjs` (`site`) y `public/robots.txt` |

Todos los textos van en pares `['español', 'english']`.

## Añadir una foto a una galería

1. Copia la foto en `src/assets/photos/` con un nombre corto sin espacios, por ejemplo `partido12.jpg` (mejor a 2400 px de lado largo).
2. En `src/data/content.ts`, busca la galería en `GALLERIES` y añade `'partido12'` a su lista de fotos.
3. Guarda. Al subir el cambio a GitHub, la web se actualiza sola en 1–2 minutos.

## Formulario de contacto

Pide una clave gratis en https://web3forms.com (escribes tu email y te llega).
Pégala en `src/data/site.ts`, en `web3formsKey: 'tu-clave'`.
Sin clave, el botón abre el correo del visitante con el mensaje preparado.

## Probarla en tu ordenador (opcional)

Necesitas [Node.js](https://nodejs.org) 22 o superior.

```
npm install
npm run dev
```

Abre http://localhost:4321. Para generar la versión final: `npm run build` (sale en la carpeta `dist`).

## Publicación

Cloudflare Pages, conectado a este repositorio de GitHub:

- Framework: Astro
- Comando de compilación: `npm run build`
- Carpeta de salida: `dist`
- Variable de entorno: `NODE_VERSION` = `24`

Cada cambio que subas a GitHub se publica solo. Si algo sale mal, en Cloudflare puedes volver a una versión anterior desde "Deployments".
