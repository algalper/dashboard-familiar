// Datos incluidos en la app: productos de la compra, consejos para mantener hábitos y textos del tiempo.

// Categorías de "Se acabó…". El nombre debe coincidir con la sección del proyecto "Compra" en Todoist.
export const DEFAULT_PRODUCTS = [
  { cat: 'Fruta', tone: 'green', items: ['Plátanos', 'Manzanas', 'Fresas', 'Limones', 'Aguacates', 'Naranjas', 'Mandarinas', 'Uvas'] },
  { cat: 'Verdura', tone: 'lime', items: ['Tomates', 'Cebollas', 'Lechuga', 'Zanahorias', 'Calabacín', 'Espinacas', 'Pimientos', 'Patatas', 'Ajos'] },
  { cat: 'Salchichonería y quesos', tone: 'orange', items: ['Jamón york', 'Pavo', 'Jamón serrano', 'Queso fresco', 'Queso curado', 'Chorizo'] },
  { cat: 'Lácteos y huevo', tone: 'blue', items: ['Leche', 'Huevos', 'Yogures', 'Mantequilla', 'Nata'] },
  { cat: 'Pan y tortillas', tone: 'amber', items: ['Pan', 'Pan de molde', 'Tortillas de trigo', 'Picos'] },
  { cat: 'Despensa', tone: 'purple', items: ['Arroz', 'Pasta', 'Garbanzos', 'Lentejas', 'Cereales', 'Aceite de oliva', 'Café', 'Tomate frito', 'Atún'] },
  { cat: 'Bebidas', tone: 'slate', items: ['Agua', 'Zumo de naranja', 'Cerveza', 'Refrescos'] },
  { cat: 'Carne y pollo', tone: 'red', items: ['Pechuga de pollo', 'Carne picada', 'Filetes de ternera', 'Lomo', 'Salchichas'] },
  { cat: 'Limpieza y casa', tone: 'teal', items: ['Papel higiénico', 'Detergente', 'Lavavajillas', 'Servilletas', 'Bolsas de basura', 'Papel de cocina'] },
  { cat: 'Bebé', tone: 'pink', items: ['Pañales', 'Toallitas', 'Crema del pañal'] },
];

export const TONES = {
  green: ['#E7F4E8', '#2F7D3A'], lime: ['#EEF5E2', '#58781F'], orange: ['#FBEDE4', '#B4532A'],
  blue: ['#E5EEFB', '#2459A8'], amber: ['#FBF0DF', '#A8640F'], purple: ['#EFEAFA', '#6447A8'],
  slate: ['#ECEEF1', '#4C5664'], red: ['#FAE6E6', '#B03636'], teal: ['#E2F3F3', '#1F7A7A'], pink: ['#FBE9EB', '#A4485A'],
};

// Códigos del tiempo de Open-Meteo (WMO) → texto e icono.
// Página Hábitos: consejos cortos para mantener hábitos, uno por día (alternando categorías) y otro con el botón de refrescar.
export const HABIT_TIPS = [
  ['Empezar', 'Hazlo muy pequeño', 'Dos minutos bastan para empezar: una flexión, una página. Lo importante es aparecer.'],
  ['Constancia', 'Nunca falles dos veces', 'Un día malo lo tiene cualquiera. Lo que cuenta es volver al día siguiente.'],
  ['Entorno', 'Engánchalo a algo que ya haces', '«Después del café, estiro dos minutos.» El hábito de siempre avisa del nuevo.'],
  ['Motivación', 'Celébralo al momento', 'Un «¡bien!» o marcarlo aquí. Repetimos lo que nos deja buen sabor.'],
  ['Empezar', 'Qué, cuándo y dónde', '«Leer 10 páginas a las 22:00 en el sofá» se cumple más que «leer más».'],
  ['Constancia', 'Hacer un poco también cuenta', 'Un paseo corto vale. Mejor la versión mínima que saltárselo.'],
  ['Entorno', 'Misma hora, mismo sitio', 'Cuanto menos haya que decidir, más fácil es repetirlo.'],
  ['Motivación', 'Hazlo con alguien', 'En pareja o en familia cuesta más saltárselo, y es más divertido.'],
  ['Empezar', 'Uno cada vez', 'Mejor un hábito que se queda que cinco que se abandonan en una semana.'],
  ['Constancia', 'Ten un plan B', 'Si llueve, 10 minutos de ejercicio en casa. Decide antes qué harás si falla el plan.'],
  ['Entorno', 'Déjalo a la vista', 'Las zapatillas junto a la puerta, el libro sobre la almohada.'],
  ['Motivación', 'Piensa en quién quieres ser', '«Soy de los que se mueven» empuja más que «tengo que correr».'],
  ['Empezar', 'Prepáralo la noche antes', 'Deja lista la ropa de deporte o la fiambrera; por la mañana solo queda hacerlo.'],
  ['Constancia', 'Si cuesta mucho, hazlo más fácil', 'Baja el listón en vez de dejarlo. Ya lo subirás más adelante.'],
  ['Entorno', 'Quita pasos a lo bueno', 'Agua en la mesa, fruta lavada a mano: que lo bueno sea lo más cómodo.'],
  ['Motivación', 'Júntalo con algo que te guste', 'Ese pódcast, solo mientras caminas. Así apetece más.'],
  ['Empezar', 'Empieza por la parte fácil', 'Ponerse las zapatillas ya es medio paseo.'],
  ['Constancia', 'Repasa la semana el domingo', 'Mira qué salió y qué no, y ajusta sin culparte.'],
  ['Entorno', 'Ponle pegas a lo que quieres dejar', 'El móvil en otra habitación cuesta más de coger.'],
  ['Motivación', 'Mira lo que ya llevas', 'Ver los puntos de la semana anima a no dejar huecos.'],
  ['Empezar', 'No esperes al lunes', 'Cualquier día es bueno para empezar. Hoy también cuenta.'],
  ['Constancia', 'Con bebé, sé flexible', 'Hay días imposibles. Hacer la versión mínima ya es un éxito.'],
  ['Entorno', 'Un recordatorio que se vea', 'Una nota en la nevera o este panel en el salón ayudan más que la memoria.'],
  ['Constancia', 'Dale tiempo', 'Un hábito tarda semanas en salir solo. Al principio cuesta, y es normal.'],
  ['Motivación', 'Compárate contigo', 'Mira tu semana pasada, no la de los demás.'],
];

export function weatherInfo(code, isDay = true) {
  const c = Number(code);
  if (c === 0) return { text: isDay ? 'Despejado' : 'Noche despejada', icon: isDay ? 'sun' : 'moon' };
  if (c === 1) return { text: 'Casi despejado', icon: isDay ? 'sun' : 'moon' };
  if (c === 2) return { text: 'Parcialmente nublado', icon: isDay ? 'cloudsun' : 'cloudmoon' };
  if (c === 3) return { text: 'Nublado', icon: 'cloud' };
  if (c === 45 || c === 48) return { text: 'Niebla', icon: 'fog' };
  if (c >= 51 && c <= 57) return { text: 'Llovizna', icon: 'rain' };
  if (c === 61) return { text: 'Lluvia débil', icon: 'rain' };
  if (c === 63) return { text: 'Lluvia', icon: 'rain' };
  if (c >= 65 && c <= 67) return { text: 'Lluvia fuerte', icon: 'rain' };
  if (c >= 71 && c <= 77) return { text: 'Nieve', icon: 'snow' };
  if (c >= 80 && c <= 82) return { text: 'Chubascos', icon: 'rain' };
  if (c === 85 || c === 86) return { text: 'Chubascos de nieve', icon: 'snow' };
  if (c >= 95) return { text: 'Tormenta', icon: 'storm' };
  return { text: '—', icon: 'cloud' };
}

// Índice europeo de calidad del aire.
export function aqiInfo(v) {
  if (v == null) return null;
  if (v <= 20) return { text: 'buena', color: '#3BA55C' };
  if (v <= 40) return { text: 'razonable', color: '#8BC34A' };
  if (v <= 60) return { text: 'moderada', color: '#E0B000' };
  if (v <= 80) return { text: 'mala', color: '#E07A00' };
  if (v <= 100) return { text: 'muy mala', color: '#D33F3F' };
  return { text: 'extremadamente mala', color: '#7E2A8C' };
}
