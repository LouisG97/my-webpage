// Lista privada de proyectos para /proyectos.
// GET con el encabezado x-clave -> { groups: [...] }
// Variable de entorno en Vercel (la pone el dueño, nunca va en el código):
//   PROYECTOS_PASSWORD  contraseña de la página
// Ojo: el repo es público. No pongas aquí claves, datos de clientes ni notas privadas.
// Para agregar un proyecto, copia un renglón de GROUPS. `image` (captura), `icon` (logo) y `status` son opcionales.
const crypto = require('crypto');

const GROUPS = [
  {
    name: 'Paneles y herramientas',
    items: [
      { title: 'Nova Space', text: 'Escuela: alumnos, pagos, gastos y recordatorios. Pide su propio inicio de sesión.', url: 'https://www.jenyan.com.mx/nova/' },
      { title: 'Captura de precios', text: 'Precios de Mercado Libre para LudoTracker. Pide su propia contraseña.', url: '/preciosjuegos/' },
    ],
  },
  {
    name: 'Sitios propios',
    items: [
      { title: 'LudoTracker', text: 'Precios de juegos de mesa en México.', url: 'https://ludotracker.com.mx/' },
      { title: 'Water Balance Lab', text: 'Calculadoras para albercas y jacuzzis, en inglés.', url: 'https://waterbalancelab.com/', image: '/img/proyectos/waterbalancelab.jpg' },
      { title: 'Nopal Pixels', text: 'Estudio de juegos y apps en pixel art.', url: 'https://nopalpixels.com/' },
      { title: 'Magic Coffee Island', text: 'Página del juego de la cafetería.', url: 'https://magic-coffe-island.vercel.app/' },
      { title: 'SEO de IA', text: 'Página de venta del servicio para negocios locales.', url: '/seo-ia/' },
    ],
  },
  {
    name: 'Sitios para clientes y colaboraciones',
    items: [
      { title: 'Balance Bike & Yoga', text: 'Estudio de spinning y yoga en Guadalajara.', url: '/balancebike/', image: '/img/proyectos/balancebike.jpg' },
      { title: 'Jenyan Fotografía', text: 'Estudio de fotografía en Tlaquepaque.', url: 'https://www.jenyan.com.mx/', image: '/img/proyectos/jenyan.jpg' },
      { title: 'Ecos de Apolo', text: 'Compañía de teatro musical.', url: 'https://ecosdeapolo.com/', image: '/img/proyectos/ecosdeapolo.jpg' },
      { title: 'Mar Guardado', text: 'Portafolio de actriz y bailarina.', url: 'https://mar-guardado.vercel.app/', image: '/img/proyectos/marguardado.jpg' },
      { title: 'Mantenimiento FAC', text: 'Servicios de mantenimiento. El enlace abre el código en GitHub.', url: 'https://github.com/LouisG97/fac', image: '/img/proyectos/fac.jpg', status: 'Fuera de línea' },
    ],
  },
  {
    name: 'Demos para consultorios dentales',
    items: [
      { title: 'Dentofes', text: 'Consultorio dental en Guadalajara, abierto también en domingo.', url: '/demos/dentofes/', icon: '/demos/dentofes/img/icono.svg' },
      { title: 'Dental Implant Studio', text: 'Implantes y coronas con escaneo en 3D.', url: '/demos/dental-implant-studio/', icon: '/demos/dental-implant-studio/img/icono.svg' },
      { title: 'Dra. Carla Balbuena', text: 'Consultorio dental en Guadalajara.', url: '/demos/carla-balbuena/', icon: '/demos/carla-balbuena/img/icono.svg' },
      { title: 'Dra. Kenia Barrera', text: 'Salud de las encías.', url: '/demos/kenia-barrera/', icon: '/demos/kenia-barrera/img/icono.svg' },
      { title: 'Dra. Luly Mata', text: 'Diseño de sonrisa.', url: '/demos/luly-mata/', icon: '/demos/luly-mata/img/icono.svg' },
      { title: 'Dra. Vanessa Romero', text: 'Carillas dentales.', url: '/demos/vanessa-romero/', icon: '/demos/vanessa-romero/img/icono.svg' },
    ],
  },
  {
    name: 'Demos para veterinarias',
    items: [
      { title: 'Centro Veterinario Valles', text: 'Cáncer en perros y gatos, en Zapopan.', url: '/demos/centro-veterinario-valles/', icon: '/demos/centro-veterinario-valles/img/icono.svg' },
      { title: 'Clínica Veterinaria Ghene', text: 'Consulta y estética desde 1990.', url: '/demos/veterinaria-ghene/', icon: '/demos/veterinaria-ghene/img/icono.svg' },
      { title: 'Dogtor Care', text: 'Hospital 24 horas para perros y gatos.', url: '/demos/dogtor-care/', icon: '/demos/dogtor-care/img/icono.svg' },
      { title: 'Happy Animals Veterinary', text: 'Hospital 24 horas, también para exóticos.', url: '/demos/happy-animals/', icon: '/demos/happy-animals/img/icono.svg' },
      { title: 'Hospital Veterinario Arboledas', text: 'Hospital 24 horas con tomografía y resonancia.', url: '/demos/hospital-arboledas/', icon: '/demos/hospital-arboledas/img/icono.svg' },
      { title: 'Hospital Veterinario La Granja', text: 'Hospital de pequeñas especies con electrocardiograma.', url: '/demos/la-granja/', icon: '/demos/la-granja/img/icono.svg' },
    ],
  },
  {
    name: 'Demos para cirujanos plásticos',
    items: [
      { title: 'Dr. Antonio Rojas Macedo', text: 'Cirugía de rostro y mama, en Zapopan.', url: '/demos/antonio-rojas/', icon: '/demos/antonio-rojas/img/icono.svg' },
      { title: 'Dr. Carlos Ramírez', text: 'Cirugía plástica en Guadalajara, con explicación de medidas de implantes.', url: '/demos/carlos-ramirez/', icon: '/demos/carlos-ramirez/img/icono.svg' },
      { title: 'Dra. Andrea Domínguez', text: 'Cirugía plástica en Guadalajara, con preguntas para llevar a la cita.', url: '/demos/andrea-dominguez/', icon: '/demos/andrea-dominguez/img/icono.svg' },
      { title: 'Dra. Carmen Contreras', text: 'Contorno corporal, en Zapopan.', url: '/demos/carmen-contreras/', icon: '/demos/carmen-contreras/img/icono.svg' },
      { title: 'Dra. Claudia Romero', text: 'Contorno corporal y mama, en Zapopan.', url: '/demos/claudia-romero/', icon: '/demos/claudia-romero/img/icono.svg' },
      { title: 'Dra. Eli Márquez', text: 'Opciones con cirugía y sin cirugía.', url: '/demos/eli-marquez/', icon: '/demos/eli-marquez/img/icono.svg' },
      { title: 'Dra. Estefanía García', text: 'Cirugía plástica en el Hospital San Javier, Guadalajara.', url: '/demos/estefania-garcia/', icon: '/demos/estefania-garcia/img/icono.svg' },
    ],
  },
  {
    name: 'Versiones viejas y pruebas',
    items: [
      { title: 'Portafolio de pixel art', text: 'Prueba de portafolio.', url: '/index3.html' },
      { title: 'Portafolio anterior', text: 'Versión anterior de la página de inicio.', url: '/index-old.html' },
      { title: 'Ecos de Apolo, página de obra', text: 'Copia vieja que sigue publicada en este dominio.', url: '/tgwdlm.html' },
    ],
  },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function sameText(a, b) {
  const x = crypto.createHash('sha256').update(String(a)).digest();
  const y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}

function send(res, status, body) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.status(status).json(body);
}

module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return send(res, 405, { error: 'Método no permitido.' });
  }
  const { PROYECTOS_PASSWORD } = process.env;
  if (!PROYECTOS_PASSWORD) return send(res, 500, { error: 'Falta configurar PROYECTOS_PASSWORD en Vercel.' });
  // La página manda la clave con encodeURIComponent porque los encabezados no aceptan acentos ni ñ.
  let clave = '';
  try { clave = decodeURIComponent(req.headers['x-clave'] || ''); } catch { /* clave mal codificada: cuenta como incorrecta */ }
  if (!sameText(clave, PROYECTOS_PASSWORD)) {
    await sleep(1000);
    return send(res, 401, { error: 'Contraseña incorrecta.' });
  }
  return send(res, 200, { groups: GROUPS });
};
