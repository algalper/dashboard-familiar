// Datos incluidos en la app: productos de la compra, datos curiosos, hábitos y textos del tiempo.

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

// ¿Sabías que…? Uno por día.
export const FACTS = [
  ['Espacio', 'Saturno flotaría en una bañera', 'Es tan ligero para su tamaño que es menos denso que el agua.'],
  ['Espacio', 'Un día en Venus dura más que su año', 'Venus tarda unos 243 días terrestres en girar sobre sí mismo y unos 225 en dar la vuelta al Sol.'],
  ['Espacio', 'La luz del Sol tarda 8 minutos', 'La luz que ves ahora salió del Sol hace unos 8 minutos y 20 segundos.'],
  ['Espacio', 'Las huellas de la Luna siguen ahí', 'En la Luna no hay viento ni lluvia, así que las pisadas de los astronautas pueden durar millones de años.'],
  ['Espacio', 'Júpiter tiene una tormenta gigante', 'La Gran Mancha Roja es una tormenta más grande que la Tierra que dura siglos.'],
  ['Espacio', 'Marte tiene el volcán más alto conocido', 'El Monte Olimpo mide unas tres veces la altura del Everest.'],
  ['Espacio', 'La Estación Espacial da 16 vueltas al día', 'Viaja a unos 28.000 km/h, así que sus astronautas ven unos 16 amaneceres diarios.'],
  ['Espacio', 'El Sol es casi toda la masa del sistema solar', 'Concentra más del 99 % de toda la masa del sistema solar.'],
  ['Espacio', 'Siempre vemos la misma cara de la Luna', 'La Luna tarda lo mismo en girar sobre sí misma que en dar la vuelta a la Tierra.'],
  ['Espacio', 'Neptuno tiene los vientos más rápidos', 'Allí se han medido vientos de más de 2.000 km/h.'],
  ['Animales', 'Los pulpos tienen tres corazones', 'Dos bombean sangre a las branquias y uno al resto del cuerpo. Además, su sangre es azul.'],
  ['Animales', 'Las vacas tienen mejores amigas', 'Los estudios muestran que se estresan menos cuando están con una compañera preferida.'],
  ['Animales', 'Los flamencos son rosas por lo que comen', 'Su color viene de los pigmentos de las algas y gambas que comen.'],
  ['Animales', 'Las nutrias se dan la mano al dormir', 'Las nutrias marinas se agarran entre ellas para que la corriente no las separe.'],
  ['Animales', 'El colibrí puede volar hacia atrás', 'Es una de las pocas aves capaces de hacerlo, y bate las alas decenas de veces por segundo.'],
  ['Animales', 'Los caracoles pueden dormir mucho tiempo', 'Cuando hace mucho calor o seco, pueden pasar meses aletargados dentro de su concha.'],
  ['Animales', 'Las jirafas duermen muy poco', 'En libertad suelen dormir menos de dos horas al día, en siestas cortas.'],
  ['Animales', 'Los delfines tienen nombre', 'Cada delfín tiene un silbido propio que los demás usan para llamarlo.'],
  ['Animales', 'Las abejas bailan para dar direcciones', 'Con la "danza del meneo" indican a las demás dónde están las flores.'],
  ['Animales', 'El corazón de la ballena azul es enorme', 'Pesa varios cientos de kilos, como un coche pequeño.'],
  ['Animales', 'Los gatos no notan el sabor dulce', 'Les falta el receptor del gusto que detecta el azúcar.'],
  ['Animales', 'Las cebras tienen rayas únicas', 'No hay dos cebras con el mismo dibujo, como nuestras huellas dactilares.'],
  ['Animales', 'Los pingüinos regalan piedras', 'Algunos machos buscan la piedra más lisa para ofrecerla a su pareja y hacer el nido.'],
  ['Animales', 'Los koalas duermen casi todo el día', 'Pueden dormir unas 18 a 20 horas diarias porque el eucalipto da muy poca energía.'],
  ['Animales', 'El camaleón mueve cada ojo por separado', 'Puede mirar en dos direcciones distintas a la vez.'],
  ['Animales', 'Los elefantes se reconocen en el espejo', 'Son de los pocos animales que entienden que el reflejo es su propio cuerpo.'],
  ['Animales', 'Las hormigas no tienen pulmones', 'Respiran a través de pequeños agujeros en los costados del cuerpo.'],
  ['Animales', 'El búho no puede mover los ojos', 'Por eso gira tanto la cabeza: hasta unos 270 grados.'],
  ['Bebés', 'Los bebés nacen con unos 300 huesos', 'Con el tiempo muchos se fusionan; un adulto tiene 206.'],
  ['Bebés', 'Los recién nacidos ven mejor de cerca', 'Al nacer enfocan mejor a unos 20 o 30 cm: la distancia a la cara de quien los sostiene.'],
  ['Bebés', 'Los bebés reconocen la voz de su madre', 'Ya la han oído durante meses antes de nacer.'],
  ['Bebés', 'Los bebés no tienen rótulas de hueso', 'Al nacer son cartílago y se van endureciendo durante la infancia.'],
  ['Bebés', 'El llanto cambia según el idioma', 'Hay estudios que sugieren que el llanto de los recién nacidos imita la melodía de la lengua de sus padres.'],
  ['Bebés', 'Los bebés tienen más papilas gustativas', 'Tienen papilas también en el paladar y las mejillas, que se van perdiendo al crecer.'],
  ['Bebés', 'Sonríen dormidos desde muy pronto', 'Las primeras sonrisas aparecen durante el sueño; la sonrisa social llega hacia las 6 semanas.'],
  ['Cuerpo', 'Tu nariz recuerda miles de olores', 'Las personas pueden distinguir una cantidad enorme de olores distintos.'],
  ['Cuerpo', 'Eres más alto por la mañana', 'Durante el día los discos de la columna se comprimen y perdemos alrededor de un centímetro.'],
  ['Cuerpo', 'El hueso más pequeño está en el oído', 'El estribo mide unos 3 milímetros.'],
  ['Cuerpo', 'El corazón late unas 100.000 veces al día', 'En una vida entera supera los 2.500 millones de latidos.'],
  ['Cuerpo', 'Las uñas de las manos crecen más rápido', 'Crecen más deprisa que las de los pies, y más en la mano que más usas.'],
  ['Cuerpo', 'El estómago se renueva por dentro', 'Su capa interior se regenera cada pocos días para no digerirse a sí misma.'],
  ['Cuerpo', 'Parpadeamos unas 15 veces por minuto', 'Eso son miles de parpadeos cada día.'],
  ['Cuerpo', 'El cerebro usa mucha energía', 'Pesa alrededor del 2 % del cuerpo, pero gasta cerca del 20 % de la energía.'],
  ['Cuerpo', 'Cada persona tiene una huella de lengua', 'Igual que las huellas dactilares, el dibujo de la lengua es único.'],
  ['Comida', 'La miel no caduca', 'Bien cerrada puede durar muchísimo: se ha encontrado miel comestible en tumbas egipcias.'],
  ['Comida', 'El aguacate es una baya', 'Botánicamente es una baya con una sola semilla grande.'],
  ['Comida', 'Las fresas no son bayas', 'En cambio, los plátanos, los tomates y las berenjenas sí lo son.'],
  ['Comida', 'España es el mayor productor de aceite de oliva', 'Produce cerca de la mitad del aceite de oliva del mundo, sobre todo en Andalucía.'],
  ['Comida', 'Las zanahorias no siempre fueron naranjas', 'Antes eran sobre todo moradas o amarillas; las naranjas se popularizaron en los Países Bajos.'],
  ['Comida', 'El pimiento rojo es un pimiento verde maduro', 'Si se deja madurar en la planta, cambia de color y se vuelve más dulce.'],
  ['Comida', 'Las manzanas flotan', 'Una buena parte de su volumen es aire, por eso flotan en el agua.'],
  ['Comida', 'Los cacahuetes no son frutos secos', 'Son legumbres, como los garbanzos y las lentejas.'],
  ['Comida', 'El chocolate venía de América', 'Los mayas y aztecas ya bebían cacao; llegó a Europa a través de España en el siglo XVI.'],
  ['Comida', 'La patata llegó de los Andes', 'Se cultivaba en Perú hace miles de años y llegó a Europa en el siglo XVI.'],
  ['Comida', 'El gazpacho es anterior al tomate en España', 'Las primeras versiones andaluzas eran de pan, aceite, ajo y vinagre; el tomate llegó después de América.'],
  ['Málaga', 'Rincón de la Victoria tiene una cueva con arte prehistórico', 'La Cueva del Tesoro es una de las pocas cuevas marinas visitables de Europa.'],
  ['Málaga', 'Málaga es una de las ciudades más antiguas de Europa', 'La fundaron los fenicios hace unos 2.800 años con el nombre de Malaka.'],
  ['Málaga', 'Picasso nació en Málaga', 'Nació en 1881 en la plaza de la Merced, donde hoy está su casa natal.'],
  ['Málaga', 'Los espetos se asan en barcas', 'Las sardinas se ensartan en cañas y se asan junto al fuego, a menudo en una barca con arena.'],
  ['Málaga', 'La Axarquía cultiva frutas tropicales', 'Su clima suave permite cultivar mangos y aguacates en Europa.'],
  ['Málaga', 'El Caminito del Rey fue el más peligroso', 'Hoy es una pasarela segura sobre el desfiladero de los Gaitanes.'],
  ['Málaga', 'La catedral de Málaga es "la Manquita"', 'Le falta terminar la torre sur, por eso la llaman así.'],
  ['Naturaleza', 'Los árboles se comunican bajo tierra', 'Mediante redes de hongos en sus raíces pueden intercambiar nutrientes.'],
  ['Naturaleza', 'Un rayo está más caliente que el Sol', 'Puede alcanzar unos 30.000 °C, varias veces la temperatura de la superficie del Sol.'],
  ['Naturaleza', 'Los girasoles jóvenes siguen al Sol', 'De pequeños giran durante el día; de adultos suelen quedarse mirando al este.'],
  ['Naturaleza', 'El bambú crece muy rápido', 'Algunas especies crecen casi un metro en un solo día.'],
  ['Naturaleza', 'La Tierra no es una esfera perfecta', 'Está un poco achatada por los polos y ensanchada en el ecuador.'],
  ['Naturaleza', 'El océano produce gran parte del oxígeno', 'Las algas y el plancton marino producen alrededor de la mitad del oxígeno que respiramos.'],
  ['Naturaleza', 'Los copos de nieve tienen seis puntas', 'La forma de la molécula de agua hace que los cristales crezcan en simetría hexagonal.'],
  ['Naturaleza', 'Hay más árboles que estrellas en la Vía Láctea', 'Se calcula que en la Tierra hay unos tres billones de árboles.'],
  ['Naturaleza', 'El arcoíris es un círculo', 'Desde el suelo vemos solo un arco, pero desde un avión puede verse completo.'],
  ['Historia', 'Cleopatra vivió más cerca de nosotros que de las pirámides', 'La Gran Pirámide ya tenía unos 2.500 años cuando ella nació.'],
  ['Historia', 'Las gafas se inventaron en Italia', 'Las primeras aparecieron hacia el siglo XIII.'],
  ['Historia', 'El Quijote es de los libros más traducidos', 'La novela de Cervantes se ha traducido a más de 140 lenguas.'],
  ['Historia', 'Los romanos usaban hormigón', 'Su cemento con ceniza volcánica ha aguantado dos mil años en puertos y edificios.'],
  ['Historia', 'La Alhambra significa "la roja"', 'Se llama así por el color de sus muros.'],
  ['Historia', 'La fregona es un invento español', 'La patentó Manuel Jalón en 1964.'],
  ['Historia', 'El chupa-chups nació en Barcelona', 'Lo creó Enric Bernat en 1958, y Dalí diseñó su logotipo.'],
  ['Historia', 'El submarino de Isaac Peral', 'Este marino español botó en 1888 uno de los primeros submarinos eléctricos.'],
  ['Ciencia', 'El agua caliente puede congelarse antes', 'Se llama efecto Mpemba y aún se estudia por qué ocurre a veces.'],
  ['Ciencia', 'El vidrio viene de la arena', 'Se fabrica fundiendo arena de sílice a muy alta temperatura.'],
  ['Ciencia', 'El sonido no viaja por el espacio', 'Necesita aire, agua u otro material para moverse.'],
  ['Ciencia', 'Los diamantes son carbono', 'Igual que la mina de un lápiz, pero con los átomos ordenados de otra manera.'],
  ['Ciencia', 'El cielo es azul por la luz dispersada', 'El aire dispersa más la luz azul que la roja.'],
  ['Ciencia', 'Las bananas son un poco radiactivas', 'Contienen potasio, que tiene un isótopo radiactivo natural, aunque inofensivo.'],
  ['Ciencia', 'El ADN de una célula mide unos 2 metros', 'Está enrollado de forma tan compacta que cabe en el núcleo.'],
  ['Ciencia', 'Un trozo de imán siempre tiene dos polos', 'Si partes un imán por la mitad, cada trozo tiene polo norte y polo sur.'],
  ['Idiomas', 'El español es la segunda lengua materna', 'Unos 500 millones de personas lo tienen como lengua materna.'],
  ['Idiomas', '"Ojalá" viene del árabe', 'Significa algo así como "si Dios quiere".'],
  ['Idiomas', 'Muchas palabras empiezan por "al-"', 'Almohada, aceite, azúcar o alcalde llegaron del árabe andalusí.'],
  ['Idiomas', '"Chocolate" viene del náhuatl', 'También "tomate", "aguacate" y "cacahuete".'],
  ['Idiomas', 'La ñ nació de abreviar "nn"', 'Los copistas medievales ponían una rayita encima para ahorrar espacio.'],
  ['Deporte', 'Las pelotas de golf tienen hoyuelos', 'Los hoyuelos ayudan a que la bola vuele más lejos.'],
  ['Deporte', 'El pádel se inventó en México', 'Lo creó Enrique Corcuera en 1969 y se hizo muy popular en España.'],
  ['Deporte', 'Un maratón mide 42,195 km', 'La distancia se fijó en los Juegos de Londres de 1908.'],
  ['Música', 'La guitarra española dio origen a la moderna', 'Antonio de Torres fijó en el siglo XIX la forma de la guitarra clásica actual.'],
  ['Música', 'El piano es de percusión y cuerda', 'Sus martillos golpean cuerdas cuando pulsas las teclas.'],
  ['Hogar', 'La lavadora gasta menos en frío', 'La mayor parte de su energía se va en calentar el agua.'],
  ['Hogar', 'El limón quita la cal', 'Su ácido cítrico disuelve la cal de grifos y hervidores.'],
  ['Hogar', 'Los plátanos maduran a los demás', 'Desprenden etileno, un gas que acelera la maduración de la fruta cercana.'],
  ['Hogar', 'El pan se endurece más en la nevera', 'El frío acelera que el almidón se reorganice; mejor congelarlo.'],
];

// Hábito del día: consejos breves y prácticos, uno por día, alternando categorías.
// Sin promesas médicas: ideas sencillas que encajan en un día normal con bebé.
export const HABITS = [
  ['Ejercicio', 'Camina 10 minutos después de comer', 'Un paseo corto tras la comida ayuda a moverse y a despejarse. Con el carrito también cuenta.'],
  ['Alimentación', 'Medio plato de verdura', 'Llena la mitad del plato con verdura u hortaliza y reparte el resto entre proteína y cereal.'],
  ['Relaciones', 'Pregunta por lo mejor del día', 'En la cena, que cada uno cuente lo mejor que le ha pasado hoy.'],
  ['Mentalidad', 'Tres cosas buenas', 'Antes de dormir, piensa en tres cosas que han salido bien hoy, aunque sean pequeñas.'],
  ['Salud', 'Ten el agua a la vista', 'Deja una botella o un vaso de agua donde pasas más rato. Se bebe más cuando se ve.'],
  ['Ejercicio', 'Usa las escaleras', 'Si son pocos pisos, sube andando. Son minutos de ejercicio sin buscar tiempo extra.'],
  ['Alimentación', 'Fruta entera mejor que zumo', 'La fruta entera tiene fibra y sacia más que el zumo. Déjala a mano en la encimera.'],
  ['Relaciones', 'Un mensaje sin motivo', 'Escribe hoy a alguien a quien hace tiempo que no ves, solo para saber cómo está.'],
  ['Mentalidad', 'Una cosa cada vez', 'Elige una tarea y hazla sin mirar el móvil. Terminar algo da más calma que empezar cinco.'],
  ['Salud', 'Pantallas fuera de la cama', 'Deja el móvil fuera del dormitorio o lejos de la mano. Es más fácil dormirse sin él.'],
  ['Ejercicio', 'Levántate cada hora', 'Si pasas mucho rato sentado, ponte de pie y estírate un par de minutos cada hora.'],
  ['Alimentación', 'Legumbres varias veces por semana', 'Lentejas, garbanzos o alubias aportan proteína y fibra. Una olla da para varios días.'],
  ['Relaciones', 'Escucha sin arreglar', 'Cuando alguien te cuente un problema, pregunta "¿quieres consejo o solo contarlo?".'],
  ['Mentalidad', 'Respira en 4 tiempos', 'Inspira contando 4, aguanta 4, suelta 4. Repite unas cuantas veces cuando notes tensión.'],
  ['Salud', 'Luz de la mañana', 'Sal o asómate a la luz natural un rato por la mañana. Ayuda a marcar el ritmo del día.'],
  ['Ejercicio', 'Fuerza dos días por semana', 'Sentadillas, flexiones apoyadas o subir escalones. Unos minutos en casa ya suman.'],
  ['Alimentación', 'Aceite de oliva para cocinar y aliñar', 'Es la grasa base de la dieta mediterránea. Mejor que la mantequilla para el día a día.'],
  ['Relaciones', 'Un abrazo largo', 'Un abrazo de unos segundos más de lo normal es una forma sencilla de reconectar.'],
  ['Mentalidad', 'Apunta lo que te ronda', 'Si algo te da vueltas, escríbelo en una lista. Fuera de la cabeza pesa menos.'],
  ['Salud', 'Misma hora para acostarse', 'Ir a la cama a una hora parecida cada día, también el fin de semana, ayuda a descansar.'],
  ['Ejercicio', 'Estira al levantarte', 'Dos minutos de estiramientos suaves antes de empezar el día despiertan el cuerpo.'],
  ['Alimentación', 'Agua como bebida principal', 'Para acompañar las comidas, el agua es la mejor opción. Los refrescos, mejor de forma ocasional.'],
  ['Relaciones', 'Da las gracias concretas', 'Di "gracias por…" y nombra lo que hizo la otra persona. Se nota mucho más que un gracias suelto.'],
  ['Mentalidad', 'Habla contigo con cariño', 'Si te equivocas, háblate como le hablarías a un amigo: con calma y sin insultos.'],
  ['Salud', 'Lávate las manos al llegar a casa', 'Agua y jabón unos 20 segundos al entrar. Es de lo más sencillo para evitar contagios.'],
  ['Ejercicio', 'Pasea al aire libre', 'Un paseo por el paseo marítimo o el parque combina movimiento, luz y aire fresco.'],
  ['Alimentación', 'Frutos secos en vez de bollería', 'Un puñado de frutos secos naturales sin sal es un buen picoteo entre horas.'],
  ['Relaciones', 'Plan en pareja, aunque sea en casa', 'Reservad un rato a la semana para vosotros dos: una película, una cena tranquila, un paseo.'],
  ['Mentalidad', 'Lo que sí depende de ti', 'Ante un problema, separa lo que puedes cambiar de lo que no, y céntrate en lo primero.'],
  ['Salud', 'Protégete del sol', 'Incluso en invierno, si vas a estar fuera mucho rato, usa crema solar y gafas de sol.'],
  ['Ejercicio', 'Pon una canción y muévete', 'Una canción entera bailando en el salón ya es movimiento, y a los bebés les encanta.'],
  ['Alimentación', 'Pescado dos o tres veces por semana', 'Alterna pescado blanco y azul, como sardinas, boquerones o salmón.'],
  ['Relaciones', 'Comed juntos sin pantallas', 'Al menos una comida al día sin móvil ni tele en la mesa, solo conversación.'],
  ['Mentalidad', 'Celebra lo pequeño', 'Terminaste algo pendiente o dormiste algo más: date cuenta y celébralo un poco.'],
  ['Salud', 'Pausa para la vista', 'Si miras pantallas mucho rato, cada 20 minutos mira algo lejano durante unos segundos.'],
  ['Ejercicio', 'Equilibrio a la pata coja', 'Mientras te lavas los dientes, aguanta sobre un pie y luego sobre el otro.'],
  ['Alimentación', 'Cena temprano y ligera', 'Dejar un rato entre la cena y la hora de dormir suele sentar mejor.'],
  ['Relaciones', 'Llama a los abuelos', 'Una videollamada corta para que vean a Sofía alegra el día a todos.'],
  ['Mentalidad', 'Diez minutos sin hacer nada', 'Siéntate, mira por la ventana y no hagas nada. Descansar también es productivo.'],
  ['Salud', 'Siestas cortas', 'Si puedes echar una siesta, que sea corta, de unos 20 minutos, para no levantarte aturdido.'],
  ['Ejercicio', 'Postura al coger a Sofía', 'Dobla las rodillas y mantén la espalda recta al cogerla del suelo o de la cuna.'],
  ['Alimentación', 'Cocina de más y congela', 'Haz doble cantidad de un guiso y congela la mitad para un día sin tiempo.'],
  ['Relaciones', 'Reparte y reconoce', 'Repasad juntos las tareas de la semana y decid quién hace qué. Y reconoced lo que hace el otro.'],
  ['Mentalidad', 'Baja el listón hoy', 'No todo tiene que salir perfecto. Hecho es mejor que perfecto, sobre todo con un bebé.'],
  ['Salud', 'Pide ayuda cuando haga falta', 'Si el cansancio o el ánimo pesan mucho varios días, habladlo y consultad con el médico.'],
  ['Ejercicio', 'Aparca un poco más lejos', 'Dejar el coche algo más lejos o bajarte una parada antes suma pasos sin darte cuenta.'],
  ['Alimentación', 'Cereales integrales', 'Elige pan, arroz o pasta integral de vez en cuando. Llenan más y aportan fibra.'],
  ['Relaciones', 'Pide perdón pronto', 'Si una discusión se ha torcido, un "perdona, me he pasado" a tiempo arregla mucho.'],
  ['Mentalidad', 'Prepara mañana hoy', 'Deja preparada la bolsa, la ropa o el desayuno por la noche. Las mañanas van más tranquilas.'],
  ['Salud', 'Ventila la casa cada día', 'Abre las ventanas unos 10 minutos al día para renovar el aire.'],
  ['Ejercicio', 'Activa el cuerpo con Sofía', 'Hacer sentadillas o pasear con ella en brazos o en la mochila es ejercicio y juego a la vez.'],
  ['Alimentación', 'Lee la etiqueta', 'Mira el azúcar y la sal en los productos procesados. Cuanto más corta la lista de ingredientes, mejor.'],
  ['Relaciones', 'Un detalle inesperado', 'Un café preparado, una nota o encargarte de algo que suele hacer el otro.'],
  ['Mentalidad', 'Mira atrás un mes', 'Piensa en algo que hace un mes te costaba y hoy ya llevas mejor. Avanzas más de lo que parece.'],
  ['Salud', 'Menos alcohol, mejor descanso', 'Beber menos o nada por la noche ayuda a dormir mejor, aunque cueste notarlo al principio.'],
  ['Ejercicio', 'El deporte que te guste', 'El mejor ejercicio es el que te apetece repetir. Pádel, nadar, andar: elige uno y agéndalo.'],
  ['Alimentación', 'Desayuna algo sencillo', 'Tostada con tomate y aceite, fruta y un lácteo: rápido, sencillo y saciante.'],
  ['Relaciones', 'Tiempo con amigos', 'Quedar con amigos, aunque sea un rato corto, cuida también de vosotros.'],
  ['Mentalidad', 'Aprende algo nuevo', 'Diez minutos con un libro, un podcast o una receta nueva mantienen la cabeza activa.'],
  ['Salud', 'Revisa el botiquín', 'Una vez al mes, mira caducidades y que haya lo básico: termómetro, tiritas y suero.'],
  ['Ejercicio', 'Camina mientras hablas', 'Si tienes una llamada sin pantalla, hazla caminando por casa o por la calle.'],
  ['Alimentación', 'Come despacio', 'Deja los cubiertos entre bocado y bocado. Comer despacio ayuda a notar cuándo ya estás lleno.'],
  ['Relaciones', 'Mira a los ojos al hablar', 'Deja lo que estés haciendo y mira a la otra persona. Se siente escuchada.'],
  ['Mentalidad', 'Sal a por aire', 'Si el día se hace cuesta arriba, cinco minutos fuera pueden cambiar cómo lo ves.'],
  ['Salud', 'Cuida la espalda al dormir', 'Una almohada a la altura adecuada y un colchón cómodo ayudan a levantarte sin dolores.'],
];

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
