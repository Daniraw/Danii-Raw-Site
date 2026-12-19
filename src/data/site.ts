/**
 * DATOS GENERALES DE LA WEB
 * Cambia aquí el email, Instagram, dominio o la clave del formulario.
 */
export const SITE = {
  name: 'Daniraw Photography',
  owner: 'Daniel Villilo Coronado',
  email: 'danirawphotography@gmail.com',
  instagram: 'danii.raw',
  instagramUrl: 'https://www.instagram.com/danii.raw/',
  location: 'Marbella, Málaga',
  camera: 'Canon EOS R8',
  /**
   * Clave pública de Web3Forms (gratis, 250 envíos/mes).
   * Consíguela en https://web3forms.com escribiendo tu email; llega al momento.
   * Mientras esté vacía, el formulario abre la aplicación de correo con el mensaje preparado.
   */
  web3formsKey: 'c3999635-f2ac-4d0b-9c04-9d3a5811afad',
};

export type Lang = 'es' | 'en';
/** Texto bilingüe: [español, inglés] */
export type T2 = [string, string];
export const t = (lang: Lang, v: T2 | string) => (typeof v === 'string' ? v : lang === 'en' ? v[1] : v[0]);
export const url = (lang: Lang, path = '') => (lang === 'en' ? `/en/${path}` : `/${path}`).replace(/\/+$/, '/') ;
