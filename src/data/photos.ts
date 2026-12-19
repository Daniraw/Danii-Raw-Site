/**
 * FOTOS
 * Cada foto vive en src/assets/photos/<clave>.jpg (lado largo máx. 2400 px).
 * Para añadir una foto nueva: copia el .jpg a esa carpeta y, si quieres,
 * añade sus datos de disparo abajo (velocidad, apertura, ISO, focal).
 * Astro genera automáticamente las versiones AVIF/WebP en varios tamaños.
 */
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/*.{jpg,jpeg,png,webp}', { eager: true });

export const photos: Record<string, ImageMetadata> = Object.fromEntries(
  Object.entries(files).map(([path, mod]) => [path.split('/').pop()!.replace(/\.[^.]+$/, ''), mod.default])
);

export function photo(key: string): ImageMetadata {
  const p = photos[key];
  if (!p) throw new Error(`Foto no encontrada: src/assets/photos/${key}.jpg`);
  return p;
}

/** Datos reales de disparo leídos de los archivos originales: [velocidad, apertura, ISO, focal mm] */
export const exif: Record<string, [string, number, number, number] | []> = {
  mf1: ['1/2500', 5.6, 800, 250],
  mf2: ['1/2500', 5.6, 800, 400],
  mf3: ['1/2500', 5.0, 800, 135],
  mf4: ['1/2500', 5.0, 800, 250],
  mf5: ['1/1250', 5.6, 640, 375],
  mf6: ['1/1250', 5.6, 1250, 100],
  mf7: ['1/1600', 5.6, 320, 105],
  mmav18: ['1/2000', 5.6, 400, 250],
  mmav34: ['1/800', 5.6, 400, 300],
  mmav36: ['1/640', 5.6, 400, 300],
  mmav42: ['1/1000', 5.6, 800, 300],
  mmav59: ['1/1000', 5.6, 800, 300],
  mmav74: ['1/1000', 5.6, 800, 300],
  mmav76: ['1/1000', 5.6, 800, 300],
  mmav8: ['1/1250', 5.6, 400, 300],
  mmav89: ['1/1000', 5.6, 1250, 130],
  mmav94: ['1/1600', 5.6, 320, 300],
  mmdh15: ['1/60', 16.0, 125, 35],
  mmdh24: ['1/1600', 2.8, 100, 35],
  mmdh36: ['1/1600', 2.8, 100, 35],
  mmdh39: ['1/1250', 2.8, 100, 35],
  mmdh4: ['1/60', 16.0, 160, 35],
  mmdh5: ['1/60', 16.0, 100, 35],
  mmom14: ['1/60', 1.8, 400, 35],
  mmom29: ['1/1000', 5.6, 1000, 285],
  mmom35: ['1/1250', 5.6, 1250, 250],
  mmom43: ['1/25', 16.0, 100, 35],
  mmom5: ['1/5', 1.8, 100, 35],
  mmom51: ['1/1000', 3.5, 400, 35],
  mmom54: ['1/1000', 4.5, 200, 35],
  mmom8: ['1/15', 1.8, 125, 35],
  sm2: [],
  yf1: [],
  yf2: ['1/800', 5.6, 16000, 365],
  yf3: ['1/1000', 5.6, 800, 120],
  yf4: ['1/640', 4.5, 12800, 115],
};

export function exifText(key: string): string {
  const e = exif[key];
  if (!e || !e.length) return '';
  const f = Number.isInteger(e[1]) ? e[1] : e[1].toFixed(1).replace('.0', '');
  return `${e[0]} · f/${f} · ISO ${e[2]} · ${e[3]}MM`;
}

export const isWide = (key: string) => photo(key).width > photo(key).height;
