export interface NativityBox {
  id: string;
  order: string;
  character: string;
  shortSubtitle: string;
  melodyTitle: string;
  originNote: string;
  durationLabel: string;
  toneName: string;
  image: string;
  /** Transparent background PNG cutout for the shared rotating starry stage */
  cutoutImage: string;
  /** Default ElevenLabs spoken narration audio segment */
  audioSrc: string;
  imageAlt: string;
  cardQuote: string;
  verse: string;
  verseRef: string;
  /** Exact narration script paragraphs matching the audio track */
  narration: string[];
  prayer: string;
  engraving: string;
  accentTint: string;
}

export const HERO_MUSIC_BOX_IMAGE =
  '/src/assets/images/muestra_ceramica_matte_tierna_1797880905342.jpg';

export const STAGE_BACKDROP_IMAGE =
  '/src/assets/images/stage_backdrop_belen_1797884567405.jpg';

export const WHATSAPP_NUMBER = '56976495242';

export function buildWhatsAppUrl(text: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export const NATIVITY_BOXES: NativityBox[] = [
  {
    id: 'angel',
    order: '01',
    character: 'El Ángel',
    shortSubtitle: 'Introducción · Dale cuerda a la historia',
    melodyTitle: 'Gloria in Excelsis Deo',
    originNote: 'Cántico navideño tradicional',
    durationLabel: '0:44',
    toneName: 'Crema, Oro & Azul Noche',
    image: '/src/assets/images/clay_angel_1797882028077.jpg',
    cutoutImage: '/src/assets/images/cutout_angel.png',
    audioSrc: '/audios/01-angel.mp3',
    imageAlt:
      'Caja musical azul en estilo arcilla mate con un ángel varón adulto de cabello corto y bigote, con un pequeño farol y el lema Jesús hace todo Nuevo.',
    cardQuote: 'Que esta Navidad te encuentre lleno de esperanza.',
    verse:
      'No temáis; porque he aquí os doy nuevas de gran gozo, que será para todo el pueblo.',
    verseRef: 'Lucas 2:10',
    narration: [
      'Dale cuerda a esta caja musical y revive una historia que lleva sonando más de dos mil años.',
    ],
    prayer:
      'Padre celestial, reemplaza nuestros temores por la paz y la esperanza de tu Palabra.',
    engraving: 'Dale cuerda a la esperanza.',
    accentTint: 'rgba(135, 184, 232, 0.24)',
  },
  {
    id: 'maria',
    order: '02',
    character: 'María',
    shortSubtitle: 'El anuncio y la fe',
    melodyTitle: 'Oh Santa Noche',
    originNote: 'Himno coral · 1847',
    durationLabel: '0:49',
    toneName: 'Azul Cielo & Marfil',
    image: '/src/assets/images/clay_maria_1797882027559.jpg',
    cutoutImage: '/src/assets/images/cutout_maria.png',
    audioSrc: '/audios/02-maria.mp3',
    imageAlt:
      'Caja musical azul en estilo arcilla mate con María embarazada de perfil sosteniendo su vientre con ternura y el lema Jesús hace todo Nuevo.',
    cardQuote: 'Que tu fe sea más grande que tus temores.',
    verse: 'No temas, porque has hallado gracia delante de Dios.',
    verseRef: 'Lucas 1:30',
    narration: [
      'Todo comienza en Nazaret, cuando una joven llamada María recibe una noticia que cambiaría su vida. Ella estaba comprometida con José.',
      'Un día, el ángel Gabriel llegó con una noticia difícil de imaginar: tendría un hijo, y lo llamaría Jesús. María preguntó cómo podía suceder algo así.',
      'Gabriel le dijo que el Espíritu Santo vendría sobre ella, y le recordó que para Dios nada es imposible. Quedaban preguntas por responder y una noticia difícil de contar. Aun así, María confió: «Que se cumpla en mí lo que has dicho», respondió.',
      'Desde ese momento, la joven que se preparaba para casarse comenzó también a prepararse para ser mamá.',
    ],
    prayer:
      'Dios de gracia, enséñame a confiar en tus planes incluso cuando el futuro parece incierto.',
    engraving: 'Antes de nacer, todo cambiaba.',
    accentTint: 'rgba(84, 152, 214, 0.24)',
  },
  {
    id: 'jose',
    order: '03',
    character: 'José',
    shortSubtitle: 'Amor, obediencia y fe',
    melodyTitle: 'Adeste Fideles',
    originNote: 'Himno clásico · Siglo XVIII',
    durationLabel: '0:39',
    toneName: 'Canela & Azul Noche',
    image: '/src/assets/images/clay_jose_1797882029080.jpg',
    cutoutImage: '/src/assets/images/cutout_jose.png',
    audioSrc: '/audios/03-jose.mp3',
    imageAlt:
      'Caja musical azul en estilo arcilla mate con José sosteniendo su cayado con sonrisa serena y el lema Jesús hace todo Nuevo.',
    cardQuote: 'Que el amor y la confianza abracen tu hogar.',
    verse:
      'Y llamarás su nombre JESÚS, porque él salvará a su pueblo de sus pecados.',
    verseRef: 'Mateo 1:21',
    narration: [
      'Cuando José supo que María esperaba un hijo, pensó en apartarse en silencio para cuidarla de la vergüenza pública.',
      'Pero una noche, mientras dormía, un ángel le dijo que recibiera a María como su esposa. El niño que ella esperaba venía del Espíritu Santo. Se llamaría Jesús, porque salvaría a su pueblo.',
      'Cuando despertó, José recibió a María. Ahora podían esperar juntos la llegada del niño.',
    ],
    prayer:
      'Señor, dame un corazón fiel para cuidar, perdonar y sostener a las personas que amo.',
    engraving: 'Amor, obediencia y fe.',
    accentTint: 'rgba(116, 152, 194, 0.22)',
  },
  {
    id: 'viaje',
    order: '04',
    character: 'El Viaje a Belén',
    shortSubtitle: 'Caminos de esperanza',
    melodyTitle: 'Oh Pequeño Pueblo de Belén',
    originNote: 'Himno tradicional · 1868',
    durationLabel: '0:41',
    toneName: 'Azul Medianoche & Farol',
    image: '/src/assets/images/clay_viaje_belen_1797882600697.jpg',
    cutoutImage: '/src/assets/images/cutout_viaje.png',
    audioSrc: '/audios/04-viaje.mp3',
    imageAlt:
      'Caja musical azul en estilo arcilla mate con María embarazada sobre un burrito junto a José sosteniendo un farol encendido camino a Belén y el lema Jesús hace todo Nuevo.',
    cardQuote: 'Que Dios ilumine cada uno de tus pasos.',
    verse:
      'Pero tú, Belén Efrata, pequeña para estar entre las familias de Judá, de ti me saldrá el que será Señor.',
    verseRef: 'Miqueas 5:2',
    narration: [
      'Tiempo después, llegó la orden de un censo. José tuvo que viajar desde Nazaret hasta Belén, la ciudad de su familia. María fue con él.',
      'Ya se acercaba el momento de que Jesús naciera.',
    ],
    prayer:
      'Acompáñame en cada paso de este nuevo año y recuérdame que contigo siempre hay esperanza.',
    engraving: 'Cuando Jesús nos acompaña, hay esperanza.',
    accentTint: 'rgba(223, 184, 107, 0.24)',
  },
  {
    id: 'nacimiento',
    order: '05',
    character: 'El Nacimiento',
    shortSubtitle: 'El milagro en el pesebre',
    melodyTitle: 'Noche de Paz',
    originNote: 'Himno tradicional · 1818',
    durationLabel: '0:42',
    toneName: 'Oro Cálido & Marfil',
    image: '/src/assets/images/clay_nino_jesus_1797882604158.jpg',
    cutoutImage: '/src/assets/images/cutout_nacimiento.png',
    audioSrc: '/audios/05-nacimiento.mp3',
    imageAlt:
      'Caja musical azul en estilo arcilla mate con el niño Jesús en su humilde pesebre junto a una ovejita dormida bajo un farol encendido y el lema Jesús hace todo Nuevo.',
    cardQuote: 'El amor de Dios tomó forma humana.',
    verse: 'Y dio a luz a su hijo primogénito, y lo envolvió en pañales, y lo acostó en un pesebre.',
    verseRef: 'Lucas 2:7',
    narration: [
      'Cuando llegaron, el lugar donde podían hospedarse estaba lleno. Allí, en Belén, María dio a luz a su primer hijo; lo envolvió en pañales y lo acostó en un pesebre.',
      'El niño que el ángel Gabriel había anunciado ya había nacido, aparentemente en secreto.',
    ],
    prayer:
      'Gracias, Jesús, por acercarte con humildad y mostrarnos cuánto nos ama el Padre.',
    engraving: 'Desde aquella noche, nada volvió a ser igual.',
    accentTint: 'rgba(235, 198, 120, 0.28)',
  },
  {
    id: 'pastor',
    order: '06',
    character: 'Los Pastores',
    shortSubtitle: '¡Gloria a Dios en las alturas!',
    melodyTitle: 'Campana sobre Campana',
    originNote: 'Villancico popular hispano',
    durationLabel: '0:38',
    toneName: 'Pizarra, Oliva & Azul',
    image: '/src/assets/images/clay_pastores_1797882029618.jpg',
    cutoutImage: '/src/assets/images/cutout_pastor.png',
    audioSrc: '/audios/06-pastor.mp3',
    imageAlt:
      'Caja musical azul en estilo arcilla mate con dos pastores en vestimentas distintas señalando hacia las estrellas junto a dos ovejitas y el lema Jesús hace todo Nuevo.',
    cardQuote: 'Que la alegría de Jesús llegue a tu corazón.',
    verse:
      '¡Gloria a Dios en las alturas, y en la tierra paz, buena voluntad para con los hombres!',
    verseRef: 'Lucas 2:14',
    narration: [
      'En los campos cercanos, unos pastores cuidaban a sus ovejas. De pronto, una luz los rodeó, y un ángel les dijo que había nacido el Salvador.',
      'Les dio una señal muy sencilla: encontrarían a un bebé envuelto en pañales y acostado en un pesebre. Entonces, el cielo se llenó de voces que alababan a Dios y anunciaban paz en la tierra.',
      'Cuando todo volvió a quedar en silencio, los pastores se dijeron unos a otros: «Vamos a Belén».',
    ],
    prayer:
      'Ayúdame a vivir con gratitud sencilla y a compartir con otros las buenas noticias de Jesús.',
    engraving: 'Nadie es insignificante para Dios.',
    accentTint: 'rgba(92, 140, 196, 0.24)',
  },
  {
    id: 'sabios',
    order: '07',
    character: 'Los Sabios de Oriente',
    shortSubtitle: 'La estrella que guió a los viajeros',
    melodyTitle: 'Desde el Oriente',
    originNote: 'Melodía clásica · 1857',
    durationLabel: '0:46',
    toneName: 'Índigo, Burdeo & Verde',
    image: '/src/assets/images/clay_sabios_1797882030721.jpg',
    cutoutImage: '/src/assets/images/cutout_sabios.png',
    audioSrc: '/audios/07-sabios.mp3',
    imageAlt:
      'Caja musical azul en estilo arcilla mate con tres sabios de Oriente de distintos tonos de piel, cabello y vestimentas con el lema Jesús hace todo Nuevo.',
    cardQuote: 'Que siempre encuentres una estrella que guíe tu camino.',
    verse: 'Al ver la estrella, se regocijaron con muy grande gozo.',
    verseRef: 'Mateo 2:10',
    narration: [
      'La estrella que guió a los viajeros. Tiempo después, unos sabios que venían de Oriente llegaron buscando a Jesús. Habían visto su estrella y querían encontrar al niño.',
      'Cuando la estrella se detuvo sobre el lugar donde él estaba, se llenaron de alegría. Entraron en la casa, vieron a Jesús con María y se arrodillaron. Habían traído oro, incienso y mirra.',
      'La estrella los había guiado durante el viaje. Al final del camino, los esperaba un niño.',
    ],
    prayer:
      'Guía mi mente y mi corazón para buscarte siempre y entregarte lo mejor de mi vida.',
    engraving: 'Al final del camino, nos esperaba un niño.',
    accentTint: 'rgba(72, 98, 174, 0.24)',
  },
  {
    id: 'pesebre',
    order: '08',
    character: 'El Pesebre Completo',
    shortSubtitle: 'El gran reencuentro · Jesús hace todo nuevo',
    melodyTitle: 'Noche de Paz (Reprise)',
    originNote: 'Cierre de la experiencia',
    durationLabel: '0:47',
    toneName: 'Arcilla Mate & Azul Noche',
    image: '/src/assets/images/muestra_ceramica_matte_tierna_1797880905342.jpg',
    cutoutImage: '/src/assets/images/cutout_pesebre.png',
    audioSrc: '/audios/08-pesebre.mp3',
    imageAlt:
      'Caja musical azul en estilo arcilla mate con el pesebre completo iluminado por un farol, ojitos tiernos y el lema Jesús hace todo Nuevo.',
    cardQuote: 'Que esta Navidad sea el comienzo de algo nuevo.',
    verse:
      'Y el que estaba sentado en el trono dijo: He aquí, yo hago nuevas todas las cosas.',
    verseRef: 'Apocalipsis 21:5',
    narration: [
      'El gran reencuentro. Cada Navidad volvemos a Belén. Nos detenemos junto al pesebre y recordamos que Dios quiso estar cerca de nosotros.',
      'Esa cercanía puede tomar una forma muy sencilla esta Navidad: puede ser una silla más en la mesa, una llamada a alguien que está solo, o el primer paso para volver a hablar con alguien a quien extrañamos.',
      'Y la historia de Jesús guarda una promesa: un día, Él volverá. Dios secará nuestras lágrimas y hará nuevas todas las cosas. Hasta ese gran reencuentro, cada vez que vuelva a sonar esta caja musical, recuerda la esperanza que comenzó en Belén: Jesús hace todo nuevo.',
    ],
    prayer:
      'Señor Jesús, hoy te abro mi corazón. Gracias por nacer para hacer nuevas todas las cosas.',
    engraving: 'Jesús hace todo nuevo.',
    accentTint: 'rgba(223, 184, 107, 0.28)',
  },
];

export interface StoryChapter {
  number: string;
  title: string;
  reference: string;
  summary: string;
  boxId: string;
}

export const BIBLICAL_STORY_CHAPTERS: StoryChapter[] = [
  {
    number: '01',
    title: 'Dale cuerda a la historia',
    reference: 'Introducción',
    summary:
      'Revive una historia que lleva sonando más de dos mil años y cambió para siempre el rumbo de la humanidad.',
    boxId: 'angel',
  },
  {
    number: '02',
    title: 'María y la promesa',
    reference: 'Lucas 1:26–38',
    summary:
      'Antes de nacer, Jesús ya estaba haciendo nuevas todas las cosas en la vida de María.',
    boxId: 'maria',
  },
  {
    number: '03',
    title: 'José acepta la misión',
    reference: 'Mateo 1:18–25',
    summary:
      'Con amor, obediencia y fe, José abrazó el desafío de cuidar a María y ser el padre terrenal de Jesús.',
    boxId: 'jose',
  },
  {
    number: '04',
    title: 'El viaje hacia Belén',
    reference: 'Lucas 2:1–5',
    summary:
      'Aunque el destino parezca incierto, cuando Jesús nos acompaña, siempre hay esperanza.',
    boxId: 'viaje',
  },
  {
    number: '05',
    title: 'El milagro en el pesebre',
    reference: 'Lucas 2:6–7',
    summary:
      'El cielo se acercó a la tierra, el amor de Dios tomó forma humana y nada volvió a ser igual.',
    boxId: 'nacimiento',
  },
  {
    number: '06',
    title: 'Los pastores oyen la noticia',
    reference: 'Lucas 2:8–20',
    summary:
      'Nadie es demasiado humilde ni insignificante para recibir el amor y la paz de Dios.',
    boxId: 'pastor',
  },
  {
    number: '07',
    title: 'Los sabios siguen la estrella',
    reference: 'Mateo 2:1–12',
    summary:
      'La verdadera sabiduría consiste en reconocer a Aquel que da un nuevo sentido a nuestra vida.',
    boxId: 'sabios',
  },
  {
    number: '08',
    title: 'Jesús hace todo nuevo en ti',
    reference: 'Apocalipsis 21:5',
    summary:
      'Más de dos mil años después, Él nació y todo puede comenzar de nuevo en tu corazón.',
    boxId: 'pesebre',
  },
];

export const GOLDEN_EMBLEM_IMAGE = '/src/assets/images/emblema_iasd_dorado.png';

export type ShareCardCategory = 'gracias' | 'bendicion' | 'esperanza';

export interface ShareCardItem {
  id: string;
  category: ShareCardCategory;
  scriptTitle: string;
  body: string;
  image: string;
  boxId: string;
}

export const SHARE_CARD_CATEGORIES: { id: ShareCardCategory | 'todas'; label: string }[] = [
  { id: 'todas', label: 'Todas (16)' },
  { id: 'gracias', label: 'Dar las gracias' },
  { id: 'bendicion', label: 'Bendecir a tu familia' },
  { id: 'esperanza', label: 'Esperanza de Jesús' },
];

export const SHARE_CARDS: ShareCardItem[] = [
  {
    id: 'conquistador',
    category: 'gracias',
    scriptTitle: 'A ti, Conquistador',
    body: 'por tu compromiso y esfuerzo junto a tu club. Recibe el mejor regalo.',
    image: '/src/assets/images/card_tejidoverde_conquistador.jpg',
    boxId: 'pesebre',
  },
  {
    id: 'corazon',
    category: 'bendicion',
    scriptTitle: 'A todos los que han nacido en mi corazón',
    body: 'que Dios bendiga su hogar con amor, paz y esperanza.',
    image: '/src/assets/images/card_tejidoverde_corazon.jpg',
    boxId: 'pesebre',
  },
  {
    id: 'gracias-1',
    category: 'gracias',
    scriptTitle: 'Gracias por este año',
    body: 'de bendiciones junto a ti. Una de las más lindas fue tenerte cerca.',
    image: '/src/assets/images/card_tejidoverde_gracias1.jpg',
    boxId: 'angel',
  },
  {
    id: 'tres-cositas',
    category: 'bendicion',
    scriptTitle: '3 cositas para ti',
    body: 'La paz que solo Cristo da, el gozo de vivir en su amor y la confianza que no te dejará.',
    image: '/src/assets/images/card_tejidoverde_tres_cositas.jpg',
    boxId: 'sabios',
  },
  {
    id: 'ovejita',
    category: 'esperanza',
    scriptTitle: 'Gracias Jesús por no dejarme',
    body: 'por no desistir de esta ovejita revoltosa. Gracias por la nueva oportunidad.',
    image: '/src/assets/images/card_tejidoverde_ovejita.jpg',
    boxId: 'nacimiento',
  },
  {
    id: 'gracias-4',
    category: 'gracias',
    scriptTitle: 'Pienso en tu valentía',
    body: 'Esta Navidad gracias por enseñarme a seguir confiando en Dios aun cuando hay preguntas.',
    image: '/src/assets/images/card_tejidoverde_gracias4.jpg',
    boxId: 'maria',
  },
  {
    id: 'redil',
    category: 'esperanza',
    scriptTitle: 'Unidos en este redil',
    body: 'Mi deseo es que estemos juntos, alabando al Salvador y anunciando su regreso.',
    image: '/src/assets/images/card_tejidoverde_redil.jpg',
    boxId: 'pastor',
  },
  {
    id: 'camino',
    category: 'gracias',
    scriptTitle: 'Gracias por caminar conmigo',
    body: 'Para ti que me acompañaste cuando todo se puso difícil, gracias por estar ahí.',
    image: '/src/assets/images/card_tejidoverde_camino.jpg',
    boxId: 'viaje',
  },
  {
    id: 'bendicion-2',
    category: 'bendicion',
    scriptTitle: 'Que Dios provea',
    body: 'lo que tú y tu familia necesitan. Y que, mientras esperan, encuentren ánimo y manos dispuestas a ayudar.',
    image: '/src/assets/images/card_tejidoverde_bendicion2.jpg',
    boxId: 'jose',
  },
  {
    id: 'promesa',
    category: 'esperanza',
    scriptTitle: 'No olvides la promesa',
    body: 'Deseo que estés cerca y junto a todos los que amas esta Navidad.',
    image: '/src/assets/images/card_tejidoverde_promesa.jpg',
    boxId: 'pesebre',
  },
  {
    id: 'gracias-3',
    category: 'gracias',
    scriptTitle: 'Gracias por hacerme reír',
    body: 'por escucharme y por acordarte de mí. Esas cosas hicieron más bonito mi año.',
    image: '/src/assets/images/card_tejidoverde_gracias3.jpg',
    boxId: 'pastor',
  },
  {
    id: 'bendicion-1',
    category: 'bendicion',
    scriptTitle: 'Lo mejor para tu familia',
    body: 'Deseo de corazón que Dios les regale paz en casa, salud y muchos momentos juntos.',
    image: '/src/assets/images/card_tejidoverde_bendicion1.jpg',
    boxId: 'pesebre',
  },
  {
    id: 'gracias-2',
    category: 'gracias',
    scriptTitle: 'Cuando el camino se puso difícil',
    body: 'Gracias por caminar conmigo. Me hizo bien saber que podía contar contigo.',
    image: '/src/assets/images/card_tejidoverde_gracias2.jpg',
    boxId: 'viaje',
  },
  {
    id: 'bendicion-3',
    category: 'bendicion',
    scriptTitle: 'Un abrazo esta Navidad',
    body: 'Mientras llega ese día, le pido a Dios que te cuide y llene tu hogar de paz.',
    image: '/src/assets/images/card_tejidoverde_bendicion3.jpg',
    boxId: 'sabios',
  },
  {
    id: 'bendicion-4',
    category: 'bendicion',
    scriptTitle: 'Te abrazo con cariño',
    body: 'Si esta Navidad extrañas a alguien, que Jesús te acompañe en los recuerdos y en los momentos de silencio.',
    image: '/src/assets/images/card_tejidoverde_bendicion4.jpg',
    boxId: 'nacimiento',
  },
  {
    id: 'esperanza-1',
    category: 'esperanza',
    scriptTitle: 'Que Jesús nazca en ti',
    body: 'esta Navidad y renueve tu esperanza para todo lo que está por venir.',
    image: '/src/assets/images/card_tejidoverde_esperanza1.jpg',
    boxId: 'pesebre',
  },
];
