/**
 * Todo el contenido del portafolio de Richy Da Freitas en un solo archivo.
 * Los proyectos, tecnologías, enlaces de GitHub y correo son reales.
 */

export const profile = {
  name: 'Richy Da Freitas',
  shortName: 'RICHY',
  role: 'Estudiante de Ingeniería de Sistemas',
  location: 'Lima, Perú',
  timeZone: 'America/Lima',
  availability: 'Estudiante de Ingeniería de Sistemas',
  email: 'richyflowers18@gmail.com',
  githubUrl: 'https://github.com/jhonflo296-pixel',
  githubHandle: '@jhonflo296-pixel',
  avatarUrl: '/faces/base.webp?v=richy4',
  heroEyebrow: 'Ingeniería de Sistemas · IA · Web 3D',
  heroLead:
    'Estudiante de Ingeniería de Sistemas en Perú. Diseño y programo productos digitales completos: desde sistemas logísticos con rastreo GPS y automatizaciones con visión artificial hasta experiencias 3D que corren fluidas en cualquier navegador.',
  vibeLines: [
    'stickboom · Gemini Vision + audio → listo para WhatsApp',
    'solclean-app · Pedidos, almacén y rastreo GPS en vivo',
    'arbol-navidad · 120 adornos colaborativos en tiempo real',
    'galaxia-3d · Three.js desplegado en producción',
  ],
  metrics: [
    { value: '8', label: 'Repositorios públicos' },
    { value: '4', label: 'Sistemas en producción / demo' },
    { value: 'Full Stack · IA', label: 'Ingeniería de Sistemas' },
  ],
};

export const nav = [
  { label: 'Proyectos', href: '#proyectos' },
  { label: 'Proceso', href: '#proceso' },
  { label: 'Capacidades', href: '#capacidades' },
  { label: 'Contacto', href: '#contacto' },
];

export interface ProjectItem {
  index: string;
  name: string;
  category: string;
  year: string;
  summary: string;
  impact: string;
  highlights: string[];
  stack: string[];
  image: string;
  alt: string;
  repoUrl: string;
  demoUrl?: string;
  primaryAction?: 'repo' | 'demo';
  primaryLabel?: string;
}

export const projects: ProjectItem[] = [
  {
    index: '01',
    name: 'StickBoom',
    category: 'IA & Multimedia',
    year: '2026',
    summary:
      'Aplicación web automatizada que analiza stickers, imágenes o videos con Gemini Vision, detecta el meme y busca efectos de sonido virales para generar paquetes listos para WhatsApp.',
    impact: 'Exporta .webp 512×512, video-stickers .mp4 con audio, notas de voz .ogg/.mp3 y .zip en un paso.',
    highlights: [
      'Detección automática de gesto, meme y texto con Gemini Vision (gemini-4-hydrogen) desde imagen, GIF, MP4 o pegado directo con Ctrl + V.',
      'Búsqueda automática de efectos de sonido en MyInstants y conversión multimedia respetando los límites oficiales de peso de WhatsApp.',
      'Exportación simultánea en WebP 512×512 transparente, MP4 H.264+AAC, audio Opus/MP3 y paquete ZIP descargable con un clic.',
    ],
    stack: ['Python', 'FastAPI', 'Gemini Vision', 'JavaScript', 'Docker'],
    image: '/projects/stickboom.jpg?v=2',
    alt: 'Portada oficial de StickBoom: personaje 3D con audífonos sosteniendo su celular rodeado de ondas de audio, stickers y emojis para WhatsApp.',
    repoUrl: 'https://github.com/jhonflo296-pixel/stickboom',
    demoUrl: 'https://stickboom.flores.loc.cc/',
    primaryAction: 'demo',
    primaryLabel: 'Abrir plataforma',
  },
  {
    index: '02',
    name: 'Sol Clean Perú',
    category: 'Logística & GPS en Vivo',
    year: '2026',
    summary:
      'Sistema web integral de pedidos, almacén, repartidores y rastreo GPS en tiempo real para eliminar los cuellos de botella de la toma de pedidos manual por WhatsApp.',
    impact: 'Conecta tienda con carrito, cálculo de impuestos y checkout geolocalizado con OpenStreetMap.',
    highlights: [
      'Flujo completo entre cliente, almacén y repartidor en una misma aplicación web tipada en TypeScript con Vite.',
      'Checkout geolocalizado sobre OpenStreetMap con selección precisa de dirección y cálculo automático de impuestos.',
      'Seguimiento GPS en vivo para reducir errores de despacho y acelerar la entrega de pedidos institucionales.',
    ],
    stack: ['TypeScript', 'Vite', 'OpenStreetMap', 'CSS'],
    image: '/projects/solclean.jpg',
    alt: 'Visual de Sol Clean Perú: mapa topográfico oscuro en 3D con rutas de entrega GPS iluminadas.',
    repoUrl: 'https://github.com/jhonflo296-pixel/solclean-app',
  },
  {
    index: '03',
    name: 'Árbol de Navidad Interactivo',
    category: 'Web Colaborativa',
    year: '2026',
    summary:
      'Experiencia interactiva en vivo donde cualquier invitado cuelga adornos y deja dedicatorias en 120 espacios disponibles, con apertura programada por cuenta regresiva.',
    impact: 'Incluye control de acceso mediante enlace privado para moderar y gestionar el árbol sin fricción.',
    highlights: [
      'Capacidad para 120 adornos simultáneos con nombre (28 caracteres) y dedicatoria (280 caracteres) sincronizados en Cloudflare Workers y Drizzle.',
      'Apertura automatizada con cuenta regresiva exacta a las 00:00 del 25 de diciembre (hora de Perú).',
      'Panel de administración protegido por llave privada en el enlace del propietario para moderar sin login complejo.',
    ],
    stack: ['HTML', 'JavaScript', 'Cloudflare Workers', 'Drizzle'],
    image: '/projects/arbol-navidad.jpg?v=2',
    alt: 'Escena 3D oficial del Árbol de Navidad Interactivo con Elsa, el Grinch, Sid, Olaf, el duende, Pikachu sobre el tren y el pingüino Mumble alrededor del árbol nevado.',
    repoUrl: 'https://github.com/jhonflo296-pixel/-rbol-de-Navidad',
    demoUrl: 'https://arbol-de-richy.jhonflo295.workers.dev/richy-da-freitas',
    primaryAction: 'demo',
    primaryLabel: 'Abrir plataforma',
  },
  {
    index: '04',
    name: 'Galaxia 3D de Flores Amarillas',
    category: 'Gráficos 3D · Three.js',
    year: '2026',
    summary:
      'Escena espacial interactiva en Three.js con agujero negro central, anillo luminoso, girasoles orbitando en 3D, más de 150 frases flotantes y audio integrado.',
    impact: 'Soporte fluido para órbita táctil, ratón y zoom desplegado en producción en Vercel.',
    highlights: [
      'Renderizado 3D en tiempo real con Three.js: agujero negro central con resplandor dorado, anillo tipo Saturno y campo de estrellas.',
      'Más de 150 frases flotantes orbitando junto a ramos de flores amarillas con controles de rotación táctil, mouse y zoom.',
      'Audio ambiental opcional activado por gesto del usuario, empaquetado con Docker y desplegado en producción en Vercel.',
    ],
    stack: ['Three.js', 'JavaScript', 'Docker', 'Vercel'],
    image: '/projects/galaxia-flores.jpg',
    alt: 'Visual de Galaxia 3D de Flores Amarillas: anillo cósmico dorado y flores luminosas orbitando en el espacio.',
    repoUrl: 'https://github.com/jhonflo296-pixel/flores-amarillas',
    demoUrl: 'https://flores-amarillas-sepia-zeta.vercel.app',
  },
];

export const processSection = {
  eyebrow: 'Método de trabajo',
  headingPrefix: 'De la idea al sistema en ',
  headingSerif: 'producción',
  steps: [
    {
      code: 'FASE 01',
      title: 'Diagnóstico del problema real',
      body: 'Antes de escribir código, identifico dónde está el cuello de botella: pedidos lentos, procesos manuales o interfaces que no convierten.',
    },
    {
      code: 'FASE 02',
      title: 'Arquitectura y prototipo rápido',
      body: 'Defino modelos de datos, endpoints limpios y una interfaz clara pensada tanto para escritorio como para celular desde el primer día.',
    },
    {
      code: 'FASE 03',
      title: 'Ingeniería Full Stack & IA',
      body: 'Construyo frontend reactivo en TypeScript y backends sólidos en Python o Node, integrando modelos de visión, mapas GPS o escenas 3D.',
    },
    {
      code: 'FASE 04',
      title: 'Despliegue y rendimiento verificado',
      body: 'Contenerizo con Docker, publico en Vercel, Firebase o Cloudflare Workers y valido tiempos de carga y comportamiento en móvil.',
    },
  ],
};

export const services = [
  {
    number: '01',
    title: 'Aplicaciones Web Full Stack',
    body: 'Sistemas a medida con paneles de control, carritos, gestión de almacén, autenticación y seguimiento en tiempo real.',
    deliverables: ['React / TypeScript', 'APIs REST en Python y Node', 'Bases de datos SQL y Edge'],
  },
  {
    number: '02',
    title: 'Automatización e Inteligencia Artificial',
    body: 'Herramientas prácticas que combinan modelos multimodales, procesamiento multimedia y flujos automáticos para ahorrar horas de trabajo.',
    deliverables: ['Integración Gemini Vision', 'Pipelines multimedia (FFmpeg / WebP)', 'Bots y utilidades web'],
  },
  {
    number: '03',
    title: 'Interfaces Interactivas y 3D',
    body: 'Landing pages memorables, escenas WebGL/Three.js y animaciones guiadas por scroll que elevan la percepción de cualquier marca.',
    deliverables: ['Three.js y shaders WebGL2', 'Microinteracciones y física', 'Optimización móvil y SEO'],
  },
];

export const stackGroups = [
  {
    group: 'Lenguajes',
    items: ['TypeScript', 'JavaScript', 'Python', 'Java', 'HTML5 / CSS3'],
  },
  {
    group: 'Frontend & 3D',
    items: ['React', 'Vite', 'Tailwind CSS', 'Three.js', 'WebGL2'],
  },
  {
    group: 'Backend & Datos',
    items: ['FastAPI', 'Uvicorn', 'Node.js', 'Drizzle ORM', 'SQL'],
  },
  {
    group: 'Infraestructura & IA',
    items: ['Gemini Vision', 'Docker', 'Cloudflare Workers', 'Vercel', 'Firebase'],
  },
];

export interface StackDetail {
  role: string;
  project: string;
  repoUrl: string;
}

export const stackDetails: Record<string, StackDetail> = {
  TypeScript: {
    role: 'Tipado estricto de extremo a extremo para la tienda, gestión de almacén, estados de reparto y checkout geolocalizado.',
    project: 'Sol Clean Perú',
    repoUrl: 'https://github.com/jhonflo296-pixel/solclean-app',
  },
  JavaScript: {
    role: 'Lógica interactiva de cliente, controles 3D orbitales, sincronización de eventos y automatización del navegador.',
    project: 'StickBoom · Galaxia 3D',
    repoUrl: 'https://github.com/jhonflo296-pixel/stickboom',
  },
  Python: {
    role: 'Motor principal de procesamiento de imágenes, audio y video, integración con IA y generación de paquetes ZIP.',
    project: 'StickBoom',
    repoUrl: 'https://github.com/jhonflo296-pixel/stickboom',
  },
  Java: {
    role: 'Utilidades de soporte y lógica multiplataforma dentro del ecosistema de herramientas de StickBoom.',
    project: 'StickBoom',
    repoUrl: 'https://github.com/jhonflo296-pixel/stickboom',
  },
  'HTML5 / CSS3': {
    role: 'Maquetación semántica, diseño responsivo móvil-primero y escenas interactivas ligeras de carga rápida.',
    project: 'Árbol de Navidad Interactivo',
    repoUrl: 'https://github.com/jhonflo296-pixel/-rbol-de-Navidad',
  },
  React: {
    role: 'Arquitectura modular de componentes reactivos, hooks de estado y animaciones sincronizadas sin re-renders costosos.',
    project: 'Portafolio · Sol Clean',
    repoUrl: 'https://github.com/jhonflo296-pixel/solclean-app',
  },
  Vite: {
    role: 'Empaquetado ultrarrápido y recarga instantánea para aplicaciones web modernas en TypeScript.',
    project: 'Sol Clean Perú',
    repoUrl: 'https://github.com/jhonflo296-pixel/solclean-app',
  },
  'Tailwind CSS': {
    role: 'Sistema de diseño utilitario con tokens coherentes, espaciado limpio y contraste verificado en escritorio y móvil.',
    project: 'Portafolio Richy Da Freitas',
    repoUrl: 'https://github.com/jhonflo296-pixel',
  },
  'Three.js': {
    role: 'Escenas espaciales 3D con agujero negro, partículas, órbita de flores y controles táctiles suaves a 60 fps.',
    project: 'Galaxia 3D de Flores Amarillas',
    repoUrl: 'https://github.com/jhonflo296-pixel/flores-amarillas',
  },
  WebGL2: {
    role: 'Shaders GLSL personalizados con ondas aurora, cuadrícula de perspectiva y grano cinematográfico de bajo consumo.',
    project: 'Portafolio Richy Da Freitas',
    repoUrl: 'https://github.com/jhonflo296-pixel',
  },
  FastAPI: {
    role: 'API local asíncrona de alta velocidad para subir stickers, analizar contenido con IA y descargar archivos procesados.',
    project: 'StickBoom',
    repoUrl: 'https://github.com/jhonflo296-pixel/stickboom',
  },
  Uvicorn: {
    role: 'Servidor ASGI ligero que ejecuta el backend de FastAPI en tiempo real con baja latencia.',
    project: 'StickBoom',
    repoUrl: 'https://github.com/jhonflo296-pixel/stickboom',
  },
  'Node.js': {
    role: 'Scripts de construcción, servidores web ligeros y tooling de despliegue para aplicaciones JavaScript y Workers.',
    project: 'Árbol de Navidad · Galaxia 3D',
    repoUrl: 'https://github.com/jhonflo296-pixel/flores-amarillas',
  },
  'Drizzle ORM': {
    role: 'Esquema y persistencia tipada para almacenar los adornos y dedicatorias colaborativas en el edge.',
    project: 'Árbol de Navidad Interactivo',
    repoUrl: 'https://github.com/jhonflo296-pixel/-rbol-de-Navidad',
  },
  SQL: {
    role: 'Modelado relacional de usuarios, pedidos, mensajes y estados con integridad referencial para aplicaciones reales.',
    project: 'Árbol de Navidad Interactivo',
    repoUrl: 'https://github.com/jhonflo296-pixel/-rbol-de-Navidad',
  },
  'Gemini Vision': {
    role: 'Análisis multimodal de imágenes y frames de video para identificar memes, gestos y contexto antes de buscar audio.',
    project: 'StickBoom',
    repoUrl: 'https://github.com/jhonflo296-pixel/stickboom',
  },
  Docker: {
    role: 'Contenerización reproducible de entornos Python y web para desplegar sin conflictos de dependencias.',
    project: 'StickBoom · Galaxia 3D',
    repoUrl: 'https://github.com/jhonflo296-pixel/stickboom',
  },
  'Cloudflare Workers': {
    role: 'Backend serverless en el edge con baja latencia global para atender la experiencia colaborativa de fin de año.',
    project: 'Árbol de Navidad Interactivo',
    repoUrl: 'https://github.com/jhonflo296-pixel/-rbol-de-Navidad',
  },
  Vercel: {
    role: 'Despliegue continuo y CDN global para demos web interactivas y experiencias 3D públicas.',
    project: 'Galaxia 3D de Flores Amarillas',
    repoUrl: 'https://github.com/jhonflo296-pixel/flores-amarillas',
  },
  Firebase: {
    role: 'Alojamiento estático y servicios en la nube para publicar aplicaciones web rápidas con HTTPS automático.',
    project: 'Galaxia 3D de Flores Amarillas',
    repoUrl: 'https://github.com/jhonflo296-pixel/flores-amarillas',
  },
};

export const contact = {
  eyebrow: 'Hablemos',
  headingPrefix: 'Construyamos tu próximo ',
  headingSerif: 'proyecto',
  body: 'Abierto a prácticas y puestos de desarrollo de software, colaboraciones freelance y proyectos con impacto real. Respondo directamente por correo.',
  email: 'richyflowers18@gmail.com',
  githubUrl: 'https://github.com/jhonflo296-pixel',
  githubLabel: 'github.com/jhonflo296-pixel',
  note: 'Disponible para prácticas, empleos de desarrollo y proyectos freelance desde Lima, Perú.',
};

/**
 * 14 expresiones faciales registradas al mismo encuadre 2:3 (padded a cuadrado)
 * para el motor elástico WebGL2 de la tarjeta de perfil.
 */
export const faceExpressions = {
  base: { src: '/faces/base.webp?v=richy4', mood: 'tranquilo' },
  l_left: { src: '/faces/l_left.webp?v=richy4', mood: 'observando' },
  l_right: { src: '/faces/l_right.webp?v=richy4', mood: 'observando' },
  x_cross: { src: '/faces/x_cross.webp?v=richy4', mood: 'sospechoso' },
  x_tongue: { src: '/faces/x_tongue.webp?v=richy4', mood: 'burlón' },
  x_shock: { src: '/faces/x_shock.webp?v=richy4', mood: 'sorprendido' },
  x_laugh: { src: '/faces/x_laugh.webp?v=richy4', mood: 'riendo' },
  x_skeptic: { src: '/faces/x_skeptic.webp?v=richy4', mood: 'escéptico' },
  x_whistle: { src: '/faces/x_whistle.webp?v=richy4', mood: 'inocente' },
  x_smug: { src: '/faces/x_smug.webp?v=richy4', mood: 'presumido' },
  x_dizzy: { src: '/faces/x_dizzy.webp?v=richy4', mood: 'viendo estrellas' },
  g_grimace: { src: '/faces/g_grimace.webp?v=richy4', mood: 'aplastado' },
  g_ouch: { src: '/faces/g_ouch.webp?v=richy4', mood: 'AUCH' },
  g_squish: { src: '/faces/g_squish.webp?v=richy4', mood: 'pellizcado' },
} as const;

export type FaceKey = keyof typeof faceExpressions;

/** Secuencia completa para recorrer las 14 expresiones al hacer clic repetidamente. */
export const clickCycleFaces: FaceKey[] = [
  'base',
  'x_shock',
  'x_tongue',
  'x_laugh',
  'x_skeptic',
  'x_smug',
  'x_whistle',
  'x_cross',
  'l_left',
  'l_right',
  'g_squish',
  'g_grimace',
  'g_ouch',
  'x_dizzy',
];

/** Expresiones al soltar un jalón elástico (mismo pool expresivo que Otis). */
export const releaseFaces: FaceKey[] = [
  'x_tongue',
  'x_laugh',
  'x_skeptic',
  'x_whistle',
  'x_smug',
  'x_cross',
];

/** Puntos de referencia en espacio UV (0–1, v desde arriba), calibrados al busto 1024×1024 de Richy. */
export const faceRig = {
  disc: { x: 0.5, y: 0.58, r: 0.41 },
  nose: { x: 0.495, y: 0.506, r: 0.044 },
  cheeks: [
    { x: 0.386, y: 0.522 },
    { x: 0.604, y: 0.522 },
  ],
  face: { x: 0.5, y: 0.51, rx: 0.175, ry: 0.23 },
  hairLine: 0.34,
  sides: 0.175,
};
