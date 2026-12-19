/**
 * CONTENIDO DE LA WEB
 * Todo el contenido editable está aquí: galerías, jugadores, servicios,
 * escudos y relaciones. Cada texto va en pareja: ['español', 'english'].
 *
 * REGLA: solo nombres, logos y relaciones reales y verificados.
 */
import type { T2 } from './site';

/* ---------- Jugadores del Marbella FC (pies de foto de partidos) ---------- */
export const MATCH_NAMES: Record<string, string> = {
  mf1: 'Adri', mf2: 'Adri', mf3: 'Jaime Santos', mf4: 'Jaime Santos',
  mf5: 'Florentin Bloch', mf6: 'Ohemeng', mf7: 'Haruna Moro',
};

/* ---------- Sesiones individuales (solo jugadores con permiso) ---------- */
export type Player = { slug: string; name: string; club?: string; photos: string[] };
export const PLAYERS: Player[] = [
  { slug: 'alvaro-valles', name: 'Álvaro Valles', club: 'Real Betis', photos: ['mmav34', 'mmav8', 'mmav18', 'mmav74', 'mmav89'] },
  { slug: 'dean-huijsen', name: 'Dean Huijsen', club: 'Real Madrid', photos: ['mmdh39', 'mmdh36', 'mmdh4', 'mmdh24', 'mmdh5'] },
  { slug: 'orel-mangala', name: 'Orel Mangala', club: 'Getafe CF', photos: ['mmom35', 'mmom51', 'mmom29', 'mmom14', 'mmom43'] },
];

export function playerOf(key: string): string {
  if (key.startsWith('mmav')) return 'Álvaro Valles';
  if (key.startsWith('mmdh')) return 'Dean Huijsen';
  if (key.startsWith('mmom')) return 'Orel Mangala';
  return '';
}

const YOUTH: Record<string, string> = {
  yf1: 'CD Estepona', yf2: 'CD Puerto Malagueño', yf3: 'Atlético Marbella Paraíso', yf4: 'Vázquez Cultural',
};

/** Pie de foto automático según la foto */
export function caption(key: string): string {
  if (MATCH_NAMES[key]) return `${MATCH_NAMES[key]} · Marbella FC`;
  if (YOUTH[key]) return YOUTH[key];
  return playerOf(key);
}

/* ---------- Galerías (cada una tiene su propia página) ---------- */
export type Gallery = { slug: string; title: T2; desc: T2; photos: string[]; inIndex: boolean };
export const GALLERIES: Gallery[] = [
  { slug: 'partidos', inIndex: true, title: ['Partidos', 'Matches'],
    desc: ['Marbella FC desde la banda, con acreditación de temporada.', 'Marbella FC from the touchline, with a season accreditation.'],
    photos: ['mf6', 'mf2', 'mf1', 'mf3', 'mf7', 'mf4', 'mf5'] },
  { slug: 'sesiones-individuales', inIndex: true, title: ['Sesiones individuales', 'Player sessions'],
    desc: ['Retrato y acción con futbolistas profesionales.', 'Portraits and action with professional footballers.'],
    photos: ['mmav34', 'mmdh39', 'mmom35', 'mmav8', 'mmom51', 'mmdh36', 'mmav18', 'mmav74', 'mmom54', 'mmdh4', 'mmav89', 'mmom29'] },
  { slug: 'entrenamientos', inIndex: true, title: ['Entrenamientos', 'Training'],
    desc: ['Preparación física, técnica y gimnasio.', 'Physical, technical and gym sessions.'],
    photos: ['mmom14', 'mmdh24', 'mmdh5', 'mmom43', 'mmdh15', 'mmom5', 'mmom8', 'mmav59'] },
  { slug: 'futbol-base', inIndex: true, title: ['Fútbol base', 'Youth football'],
    desc: ['Partidos de cantera en la Costa del Sol.', 'Youth football matches on the Costa del Sol.'],
    photos: ['yf2', 'yf1', 'yf3', 'yf4'] },
  { slug: 'detalles', inIndex: true, title: ['Detalles', 'Details'],
    desc: ['Botas, guantes, balones: lo que cuenta sin cara.', 'Boots, gloves, balls: storytelling without faces.'],
    photos: ['mmav42', 'mmav76', 'mmav94', 'mmav36', 'mmdh24', 'mmav59'] },
  ...PLAYERS.map((p): Gallery => ({
    slug: p.slug, inIndex: false, title: [p.name, p.name],
    desc: [`Sesión individual${p.club ? ' · ' + p.club : ''}. Para Magno Marbella.`, `One-to-one session${p.club ? ' · ' + p.club : ''}. For Magno Marbella.`],
    photos: p.photos,
  })),
];

/* ---------- Portada: columnas de fotos en movimiento ---------- */
export const HERO_COLUMNS = [
  ['mf6', 'mmav34', 'mmdh39', 'mf7', 'mmom51', 'yf2'],
  ['mmom35', 'mf2', 'mmav89', 'mmdh36', 'mmav42', 'mf3'],
  ['mmav18', 'mmom14', 'mf1', 'yf3', 'mmdh4', 'mmav94'],
  ['mf5', 'mmdh24', 'mmom29', 'mmav8', 'yf4', 'mf4'],
];
export const HERO_HUD: [string, string][] = [
  ['OHEMENG · MARBELLA FC', 'mf6'], ['ÁLVARO VALLES · SESIÓN', 'mmav34'], ['DEAN HUIJSEN · SESIÓN', 'mmdh39'],
  ['ADRI · MARBELLA FC', 'mf2'], ['OREL MANGALA · SESIÓN', 'mmom35'], ['CD PUERTO MALAGUEÑO', 'yf2'],
];

/* ---------- Entrenamientos y detalles (3 columnas) ---------- */
export const TRAINING_COLUMNS = [
  ['mmom14', 'mmav76', 'mmav42', 'mmdh5'],
  ['mmdh24', 'mmom43', 'mmdh15', 'mmav94'],
  ['mmav59', 'mmom5', 'mmom8', 'mmav36'],
];

/* ---------- Servicios ---------- */
export type Service = { name: T2; en: string; desc: T2; photo: string };
export const SERVICES: Service[] = [
  { en: 'Football Match Photography', name: ['Fotografía de partidos', 'Football Match Photography'], photo: 'mf2',
    desc: ['Cobertura de partidos de fútbol: acción, celebraciones, banquillo y ambiente de grada.', 'Football match coverage: action, celebrations, the bench and the atmosphere in the stands.'] },
  { en: 'Individual Player Photography', name: ['Sesiones individuales', 'Individual Player Photography'], photo: 'mmav34',
    desc: ['Sesiones fotográficas con futbolistas: retrato, acción y contenido para su imagen personal y sus redes.', 'Photo sessions with footballers: portraits, action and content for their personal brand and social media.'] },
  { en: 'Training Sessions', name: ['Entrenamientos', 'Training Sessions'], photo: 'mmom14',
    desc: ['Fotografía de entrenamientos y sesiones de preparación: campo, técnica y gimnasio.', 'Training and preparation sessions: on the pitch, technical work and the gym.'] },
  { en: 'Club & Team Photography', name: ['Clubes y equipos', 'Club & Team Photography'], photo: 'mf7',
    desc: ['Contenido fotográfico para clubes y equipos: jornada, plantilla y día a día para su comunicación.', 'Photographic content for clubs and teams: matchday, squad and day-to-day material for their communications.'] },
  { en: 'Sports Events', name: ['Eventos deportivos', 'Sports Events'], photo: 'yf3',
    desc: ['Cobertura de eventos deportivos: torneos, campus, presentaciones y jornadas especiales.', 'Sports event coverage: tournaments, camps, presentations and special days.'] },
  { en: 'Editorial & Media Photography', name: ['Editorial y medios', 'Editorial & Media Photography'], photo: 'mmav89',
    desc: ['Fotografías para medios de comunicación, publicaciones y reportajes.', 'Photography for media outlets, publications and features.'] },
  { en: 'Social Media Content', name: ['Contenido para redes', 'Social Media Content'], photo: 'mmdh39',
    desc: ['Creación de contenido visual para clubes, jugadores, agencias y marcas, pensado para cada plataforma.', 'Visual content for clubs, players, agencies and brands, designed for each platform.'] },
  { en: 'Brand Collaborations', name: ['Colaboraciones con marcas', 'Brand Collaborations'], photo: 'mmav42',
    desc: ['Proyectos fotográficos y colaboraciones con empresas y marcas.', 'Photography projects and collaborations with companies and brands.'] },
];

/* ---------- Escudos y logotipos (public/logos/<clave>.webp y <clave>-m.webp) ---------- */
export type Logo = { key: string; name: string; rel: T2; word?: string; more?: boolean };
export const LOGOS: Logo[] = [
  { key: 'marbellafc', name: 'Marbella FC', rel: ['Acreditación de temporada', 'Season accreditation'] },
  { key: 'magno', name: 'Magno Marbella', rel: ['Cliente', 'Client'] },
  { key: 'rfef', name: 'Segunda Federación · RFEF', rel: ['Competición cubierta', 'Competition covered'] },
  { key: 'scm', name: 'SCM Sports Agency', rel: ['Agencia colaboradora', 'Collaborating agency'] },
  { key: 'estepona', name: 'CD Estepona', rel: ['Equipo fotografiado', 'Team photographed'] },
  { key: 'paraiso', name: 'Atlético Marbella Paraíso', rel: ['Equipo fotografiado', 'Team photographed'] },
  { key: 'compadres', name: 'CD Peña Los Compadres', rel: ['Equipo fotografiado', 'Team photographed'] },
  { key: 'puerto', name: 'CD Puerto Malagueño', rel: ['Equipo fotografiado', 'Team photographed'] },
  { key: 'vazquez', name: 'CD Vázquez Cultural', rel: ['Equipo fotografiado', 'Team photographed'] },
  { key: 'marbelli', name: 'FC Marbellí', rel: ['Equipo fotografiado', 'Team photographed'] },
  { key: 'picasso', name: 'AD Pablo Picasso CF', rel: ['Equipo fotografiado', 'Team photographed'] },
  { key: 'promesas', name: 'Marbella Promesas', rel: ['Equipo fotografiado', 'Team photographed'] },
  { key: 'more', name: '', more: true, rel: ['Otros clubes y equipos', 'Other clubs & teams'] },
];

/* ---------- Relaciones explicadas ---------- */
export const RELATIONS: { title: T2; tag: T2; text: T2 }[] = [
  { title: ['Marbella FC', 'Marbella FC'], tag: ['Acreditación de temporada', 'Season accreditation'], text: ['Cobertura de partidos con acreditación para toda la temporada.', 'Match coverage with an accreditation for the whole season.'] },
  { title: ['Magno Marbella', 'Magno Marbella'], tag: ['Cliente', 'Client'], text: ['Creación de contenido, gestión de redes sociales y fotografía de sesiones individuales con jugadores.', 'Content creation, social media management and photography of one-to-one player sessions.'] },
  { title: ['SCM Sports', 'SCM Sports'], tag: ['Agencia colaboradora', 'Collaborating agency'], text: ['Colaboración en contenido para la agencia.', 'Content collaboration with the agency.'] },
  { title: ['Segunda Federación', 'Segunda Federación'], tag: ['Competición cubierta', 'Competition covered'], text: ['Partidos de la categoría fotografiados desde la banda.', 'Matches in this division photographed from the touchline.'] },
  { title: ['Jugadores', 'Players'], tag: ['Sesiones individuales', 'One-to-one sessions'], text: ['Álvaro Valles, Dean Huijsen y Orel Mangala, entre otros.', 'Álvaro Valles, Dean Huijsen and Orel Mangala, among others.'] },
  { title: ['Fútbol base', 'Youth football'], tag: ['Equipos fotografiados', 'Teams photographed'], text: ['CD Estepona, Atlético Marbella Paraíso, CD Peña Los Compadres, CD Puerto Malagueño, CD Vázquez Cultural, FC Marbellí, AD Pablo Picasso CF y Marbella Promesas.', 'CD Estepona, Atlético Marbella Paraíso, CD Peña Los Compadres, CD Puerto Malagueño, CD Vázquez Cultural, FC Marbellí, AD Pablo Picasso CF and Marbella Promesas.'] },
  { title: ['Y más', 'And more'], tag: ['Otros clubes', 'Other clubs'], text: ['La lista sigue creciendo: hay más clubes y equipos fotografiados que no aparecen aquí.', 'The list keeps growing: there are more clubs and teams I have photographed that are not shown here.'] },
  { title: ['Tu proyecto', 'Your project'], tag: ['Próxima colaboración', 'Next collaboration'], text: ['¿Club, marca o agencia? Escríbeme y hablamos.', 'Club, brand or agency? Drop me a line.'] },
];

export const WORK_WITH: T2[] = [['Clubes', 'Clubs'], ['Jugadores', 'Players'], ['Agencias', 'Agencies'], ['Marcas', 'Brands'], ['Medios', 'Media'], ['Eventos', 'Events']];

/* ---------- Menú ---------- */
export const MENU: { id: string; label: T2; photo: string }[] = [
  { id: 'portfolio', label: ['Portfolio', 'Portfolio'], photo: 'mf2' },
  { id: 'matchday', label: ['Matchday', 'Matchday'], photo: 'mf6' },
  { id: 'jugadores', label: ['Jugadores', 'Players'], photo: 'mmav34' },
  { id: 'sobre-mi', label: ['Sobre mí', 'About'], photo: 'sm2' },
  { id: 'experiencia', label: ['Experiencia', 'Experience'], photo: 'mf7' },
  { id: 'servicios', label: ['Servicios', 'Services'], photo: 'mmdh39' },
  { id: 'contacto', label: ['Contacto', 'Contact'], photo: 'mmom35' },
];
