// Genera la guía SDR (Word) con un opener y las preguntas del caso de valor por ICP.
// Uso: node guia_sdr.js salida.docx
const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType,
  BorderStyle, AlignmentType, LevelFormat, PageBreak, Footer, PageNumber, HeadingLevel,
} = require("docx");

const OUT = process.argv[2] || "guia_sdr.docx";
const FONT = "Arial";
const GREEN = "0F6B5A";
const BLUE = "3A4F8F";
const CONTENT = 9026; // A4 con márgenes de 1"

// ---------- piezas ----------
const t = (text, o = {}) => new TextRun({ text, font: FONT, ...o });
const p = (children, o = {}) =>
  new Paragraph({ children: typeof children === "string" ? [t(children)] : children, spacing: { after: 120 }, ...o });
const h1 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [t(text)] });
const h2 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [t(text)] });
const h3 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [t(text)] });
const bullet = (children) =>
  new Paragraph({ numbering: { reference: "bullets", level: 0 }, spacing: { after: 60 },
    children: typeof children === "string" ? [t(children)] : children });
const num = (ref, children) =>
  new Paragraph({ numbering: { reference: ref, level: 0 }, spacing: { after: 60 },
    children: typeof children === "string" ? [t(children)] : children });
const pageBreak = () => new Paragraph({ children: [new PageBreak()] });

const border = { style: BorderStyle.SINGLE, size: 4, color: "C9D3CC" };
const borders = { top: border, bottom: border, left: border, right: border };

function cell(content, width, o = {}) {
  const paras = (Array.isArray(content) ? content : [content]).map((c) =>
    c instanceof Paragraph ? c : new Paragraph({ spacing: { after: 40 },
      children: [t(String(c), { size: 19, bold: !!o.bold, color: o.color })] }));
  return new TableCell({
    borders, width: { size: width, type: WidthType.DXA },
    shading: o.fill ? { fill: o.fill, type: ShadingType.CLEAR, color: "auto" } : undefined,
    margins: { top: 70, bottom: 70, left: 100, right: 100 },
    children: paras,
  });
}

function table(widths, header, rows) {
  return new Table({
    width: { size: CONTENT, type: WidthType.DXA },
    columnWidths: widths,
    rows: [
      new TableRow({ tableHeader: true,
        children: header.map((h, i) => cell(h, widths[i], { bold: true, fill: "DCEFE9" })) }),
      ...rows.map((r) => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, widths[i], { fill: i === 0 ? "F6F8F6" : undefined })) })),
    ],
  });
}

// Recuadro de una celda (para el opener y avisos)
function box(paras, fill = "EEF1F9", line = BLUE) {
  const b = { style: BorderStyle.SINGLE, size: 12, color: line };
  return new Table({
    width: { size: CONTENT, type: WidthType.DXA }, columnWidths: [CONTENT],
    rows: [new TableRow({ children: [new TableCell({
      borders: { top: b, bottom: b, left: b, right: b },
      width: { size: CONTENT, type: WidthType.DXA },
      shading: { fill, type: ShadingType.CLEAR, color: "auto" },
      margins: { top: 140, bottom: 140, left: 200, right: 200 },
      children: paras,
    })] })],
  });
}
const spacer = () => new Paragraph({ spacing: { after: 60 }, children: [] });

// ---------- contenido por ICP ----------
const Q_WIDTHS = [3200, 2450, 1150, 2226];
const Q_HEAD = ["Pregunta (dila así)", "Si no lo sabe, pregunta así", "En la hoja", "Por qué importa"];

const ICPS = [
  {
    name: "ICP 1 · Integrador u OEM de planta llave en mano",
    quien: "Empresas que diseñan, fabrican y montan plantas de reciclaje completas y ofertan muchas al año.",
    persona: "Jefe de oferta (bid manager). Si no existe el cargo: director técnico.",
    dolor: "Cada vez que cambia el pliego o un equipo, rehacen a mano el balance de masas, el layout y los costes. Eso se come las últimas semanas de cada oferta.",
    peso: "Lo que más mueve el precio: cuántas ofertas ganan de cada 10 y cuánto se queda la empresa de cada contrato (preguntas 6 y 7).",
    pbo: {
      es: [
        "«Hola, [nombre]. Soy [tu nombre], de Humara. Esta llamada no la esperabas: ¿me das 30 segundos para contarte por qué te llamo, y luego decides tú si seguimos?»",
        "[Si dice que sí] «Gracias. Hablo con jefes de oferta de integradores de plantas de reciclaje. Lo que más me cuentan es que, cuando cambia el pliego o un equipo, toca rehacer el balance de masas, el layout y los costes en Excel, y que eso se come las últimas semanas de cada oferta. ¿Os pasa algo parecido, o lo tenéis resuelto?»",
      ],
      en: "“Hi [name], it’s [your name] from Humara. This is a cold call: can I take 30 seconds to tell you why I’m calling, and then you decide if we keep talking? … I talk to bid managers at recycling-plant integrators. What I hear most is that when the tender or a machine changes, the team redoes the mass balance, layout and costs in spreadsheets, and it eats the last weeks of every bid. Does that sound familiar, or have you solved it?”",
    },
    preguntas: [
      ["1. ¿Cuántas ofertas de planta completa presentáis al año, más o menos?", "¿Más cerca de 10, de 30 o de 50?", "D1", "Cuantas más ofertas, más horas ahorra Design."],
      ["2. En una oferta típica, ¿cuántas horas de ingeniería metéis entre todo el equipo?", "¿Cuántas personas y cuántas semanas? (personas × semanas × 40 h)", "D2", "Es el coste principal de ofertar."],
      ["3. ¿Cuánto os cuesta una hora de ingeniero?", "¿Cuánto cobra al año un ingeniero de tu equipo? (sueldo bruto × 1,3 ÷ 1.700 h)", "D3", "Convierte horas en euros."],
      ["4. De esas horas, ¿qué parte se va en balance de masas, dimensionado de equipos, layout y costes?", "¿Menos de la mitad, la mitad o más?", "D4", "Es la parte que Design acelera."],
      ["5. ¿Subcontratáis algo en las ofertas, como cálculos o delineación? ¿Cuánto por oferta?", "¿Nada, unos pocos miles o más de 10.000 €?", "D5", "Ahorro directo en factura."],
      ["6. De cada 10 ofertas, ¿cuántas ganáis?", "¿1, 2, 3 o más?", "D6", "Cada contrato ganado paga las ofertas perdidas."],
      ["7. Cuando ganáis un contrato, ¿cuánto se queda la empresa, más o menos?", "¿Importe típico del contrato? ¿Margen del 5, 10 o 15 %?", "D7", "Da valor a ganar una oferta más."],
      ["8. ¿Cuánto cuesta una planta típica de las que ofertáis?", "¿Unos 5, 10 o 20 millones?", "D8", "Base para los errores en obra y el ahorro de inversión."],
      ["9. ¿Os ha pasado descubrir en obra un equipo mal dimensionado o una cinta que choca? ¿Cuánto costó arreglarlo?", "¿Un 1, 3 o 5 % de la obra?", "D9", "Errores caros que se evitan en el diseño."],
      ["10. Si una oferta os costara un 30 % menos de horas, ¿qué haríais con ese tiempo: más ofertas, o menos horas extra y subcontratas?", "¿Más o menos la mitad para cada cosa?", "D17", "Decide si el valor es ahorro o más contratos."],
    ],
  },
  {
    name: "ICP 2 · Ingeniería o EPC con negocio de residuos",
    quien: "Ingenierías y constructoras que licitan plantas de residuos, a menudo en UTE y en concursos de diseño, obra y explotación (como el de Cuenca).",
    persona: "Director técnico o responsable de ofertas.",
    dolor: "Pocos ingenieros para muchas ofertas. El anteproyecto se come semanas que no se cobran si pierden.",
    peso: "Lo que más valor tiene aquí son los errores de diseño que aparecen en obra (pregunta 9), porque los proyectos son grandes. Pide un ejemplo real.",
    pbo: {
      es: [
        "«Hola, [nombre]. Soy [tu nombre], de Humara. No me esperabas: ¿te puedo robar 30 segundos para decirte por qué te llamo, y tú decides si seguimos?»",
        "[Si dice que sí] «Gracias. Hablo con directores técnicos de ingenierías que licitan plantas de residuos, sobre todo concursos de diseño y obra. Me cuentan que tienen pocos ingenieros para muchas ofertas y que el anteproyecto se come semanas que luego no se cobran si pierden. ¿Te suena, o en vuestro caso no es así?»",
      ],
      en: "“Hi [name], it’s [your name] from Humara. You weren’t expecting me: can I have 30 seconds to explain why I’m calling, and you decide whether we continue? … I speak with technical directors at engineering firms that bid for waste plants, mostly design-and-build tenders. They tell me they have too few engineers for too many bids, and the preliminary design eats weeks they never recover if they lose. Does that ring a bell, or is it different for you?”",
    },
    preguntas: [
      ["1. ¿Cuántas ofertas de plantas de residuos presentáis al año (anteproyectos, diseño y obra)? ¿Vais solos o en UTE?", "¿Menos de 5, entre 5 y 10, o más?", "D1", "Cuantas más ofertas, más horas ahorra Design."],
      ["2. ¿Cuántas horas de ingeniería mete vuestro equipo en un anteproyecto para una oferta?", "¿Cuántas personas y cuántas semanas? (personas × semanas × 40 h)", "D2", "Es el coste principal de ofertar."],
      ["3. ¿Cuánto os cuesta una hora de ingeniero?", "¿Cuánto cobra al año un ingeniero? (sueldo bruto × 1,3 ÷ 1.700 h)", "D3", "Convierte horas en euros."],
      ["4. De esas horas, ¿qué parte es proceso (balance, equipos, layout) y qué parte es obra civil, estructuras y documentación?", "¿Un tercio, la mitad?", "D4", "Design acelera la parte de proceso."],
      ["5. ¿Cuánto subcontratáis por oferta (estudios, cálculos, delineación)?", "¿Menos de 10.000 €, unos 20.000 € o más?", "D5", "Ahorro directo en factura."],
      ["6. De cada 10 ofertas, ¿cuántas ganáis?", "¿1, 2, 3?", "D6", "Cada contrato ganado paga las ofertas perdidas."],
      ["7. En un proyecto ganado, ¿qué margen os queda sobre el importe?", "¿Importe típico? ¿Margen del 3, 5 u 8 %?", "D7", "Da valor a ganar una oferta más."],
      ["8. ¿De qué tamaño son los proyectos que ofertáis?", "¿10, 40 o más de 50 millones? (Cuenca: 54 M€ de obra)", "D8", "Base para los errores en obra y el ahorro de inversión."],
      ["9. En el último proyecto que construisteis, ¿qué cambios de diseño aparecieron en obra y cuánto costaron?", "¿Un 1, 3 o 5 % del presupuesto de obra?", "D9", "Es el valor más grande en este ICP."],
      ["10. Si el anteproyecto os costara un 30 % menos de horas, ¿qué haríais con ese tiempo?", "¿Más ofertas, o dejar de subcontratar en los picos?", "D17", "Decide si el valor es ahorro o más contratos."],
    ],
  },
  {
    name: "ICP 3 · Operador con varias plantas",
    quien: "Empresas que gestionan varias plantas (envases, residuo mezcla) y renuevan líneas cada pocos años. Usan Design como gemelo digital estático: modelan su planta y prueban escenarios antes de invertir.",
    persona: "Director de operaciones. Para los estudios de renovación: jefe de ingeniería.",
    dolor: "Antes de renovar una línea es difícil saber, con números, cuánta recuperación van a ganar y si la inversión compensa. El estudio tarda meses.",
    peso: "Lo que más mueve el precio: cuántas toneladas entran y cuánto vale cada tonelada que se recupera en vez de ir a rechazo (preguntas 2, 4 y 5).",
    pbo: {
      es: [
        "«Hola, [nombre]. Soy [tu nombre], de Humara. Te llamo sin avisar: ¿me das 30 segundos para contarte por qué, y luego decides si seguimos?»",
        "[Si dice que sí] «Gracias. Hablo con directores de operaciones de empresas que gestionan varias plantas. Me cuentan que antes de renovar una línea cuesta saber, con números, cuánta recuperación van a ganar y si la inversión compensa, y que el estudio tarda meses. ¿Cómo lo hacéis vosotros hoy?»",
      ],
      en: "“Hi [name], it’s [your name] from Humara. This is unannounced: can I have 30 seconds to tell you why I’m calling, and then you decide if we go on? … I speak with operations directors at companies running several plants. They tell me that before revamping a line it’s hard to know, in numbers, how much recovery they’ll gain and whether the investment pays off, and the study takes months. How do you handle that today?”",
    },
    preguntas: [
      ["1. ¿Cuántas plantas gestionáis?", "¿Menos de 3, entre 3 y 10, o más?", "D11", "El valor se multiplica por planta."],
      ["2. ¿Cuántas toneladas entran al año en una planta típica?", "¿Unas 10.000, 25.000 o 50.000?", "D12", "Todo el valor de operación se calcula por tonelada."],
      ["3. De lo que entra, ¿qué porcentaje sale en balas para reciclar?", "¿Más cerca del 50, del 60 o del 70 %?", "Sección 9 (línea base)", "Es el punto de partida de la mejora de recuperación."],
      ["4. ¿Cuánto ingresáis por cada tonelada recuperada (venta de material más pago de Ecoembes)? ¿Lo cobráis vosotros o la administración?", "¿Unos 100, 200 o 300 € por tonelada?", "D13", "Cada tonelada recuperada de más es dinero, si el contrato os lo paga."],
      ["5. ¿Cuánto os cuesta cada tonelada de rechazo, con el impuesto de vertedero?", "¿Unos 50, 70 o 100 € por tonelada?", "D14", "Recuperar más también ahorra rechazo."],
      ["6. ¿Cuánto os cuesta operar por tonelada (personal, energía, recambios)? ¿Y qué margen os queda por tonelada?", "¿Unos 80, 100 o 120 €? ¿Margen de 5, 10 o 20 €?", "D16 y D15", "Base para ahorro de operación y disponibilidad."],
      ["7. ¿Cuántas horas al año está parada la planta? ¿Se os acumula residuo esperando cuando para?", "¿Disponibilidad del 85, 90 o 95 %?", "Sección 9 (línea base)", "Más disponibilidad solo vale si hay residuo esperando."],
      ["8. ¿Cuántos estudios de mejora o renovación hacéis al año, y cuántas horas de ingeniería lleva cada uno?", "¿1, 3 o 5 estudios? ¿Personas × semanas?", "D1 y D2", "Horas que Design ahorra en cada estudio."],
      ["9. ¿Pagáis consultoras externas para esos estudios? ¿Cuánto por estudio?", "¿Nada, unos 10.000 € o más?", "D5", "Ahorro directo en factura."],
      ["10. ¿Cuánto invertís en una renovación típica y cuántas hacéis al año?", "¿Unos 5 o 15 millones? (Alzira: 5 M€; Amorebieta: 17 M€)", "D8 y D10", "Base para errores en obra y ahorro de inversión."],
    ],
  },
];

const CUALIFICAR = [
  ["¿Tenéis alguna licitación o renovación en los próximos 6 meses?", "Disparador (hasta 15 puntos)", "Sin un motivo para comprar ahora, la venta se alarga."],
  ["¿Quién más tiene que estar de acuerdo para seguir? Si la prueba funciona, ¿quién libera el presupuesto?", "Decisores (hasta 10 puntos)", "Un solo contacto no es una venta."],
  ["¿Usáis alguna herramienta de diseño de un fabricante de equipos?", "Atado a la suite de un OEM (−20 puntos)", "Si están atados, es difícil que cambien."],
  ["¿En qué países ofertáis u operáis?", "Geografía (hasta 15 puntos)", "España e Italia puntúan más."],
];

const PROMESA = [
  ["En una prueba de 3 semanas con una oferta o planta vuestra, ¿qué tendría que pasar para que dijerais que ha funcionado?", "Criterio de éxito del piloto (sección 9)"],
  ["De todo lo que hemos hablado, ¿qué dos o tres cosas os importan más?", "Palancas que se firman (sección 3)"],
  ["¿Quién en vuestro equipo podría medirlo dentro de un año?", "Quién mide (sección 9)"],
];

// ---------- documento ----------
const children = [];
children.push(new Paragraph({ heading: HeadingLevel.TITLE, children: [t("Guía SDR · Caso de valor y demo de Humara Design")] }));
children.push(p([t("Un opener con permiso y las preguntas para rellenar el caso de valor para cada tipo de cliente (ICP), y el guion de la demo de 45 minutos. Va con la hoja «Caso de valor v3».", { color: "555555" })]));

children.push(h1("Cómo usar esta guía"));
children.push(p("No tienes que saber de finanzas. Tu trabajo es preguntar y apuntar los números del cliente; la hoja hace las cuentas."));
[
  ["Pide permiso antes de vender. ", "Usa el opener de su ICP. Si dice que no, agradece y cuelga: no insistas."],
  ["Pregunta con sus palabras y apunta sus números. ", "Cada pregunta dice en qué casilla de la hoja va (columna «En la hoja»: D1, D2…, sección 2 de la hoja)."],
  ["Si no sabe un número, ofrece un rango. ", "«¿Más cerca de 10 o de 30?». Apunta lo que diga y marca «Origen = Supuesto» en la hoja."],
  ["No hace falta hacerlas todas en la primera llamada. ", "En la llamada en frío basta con 2 o 3 y conseguir la demo. El resto se completa en la demo, con la hoja delante."],
  ["No prometas cifras. ", "Humara publica «hasta un 70 %» de ahorro: es el mejor caso, no la media. Di: «lo medimos con vuestros números»."],
].forEach(([b, rest]) => children.push(num("reglas", [t(b, { bold: true }), t(rest)])));

children.push(h2("Cómo es una llamada"));
children.push(table([2000, 7026], ["Paso", "Qué haces"], [
  ["1 · Opener", "Pides 30 segundos y permiso para seguir."],
  ["2 · Problema", "Cuentas en una frase lo que les pasa a otros como él y preguntas si le pasa."],
  ["3 · Preguntas", "2 o 3 preguntas de su ICP para entender el tamaño del problema."],
  ["4 · Siguiente paso", "«¿Te parece que en una demo de 45 minutos metamos vuestros números y veas cuánto os sale?»"],
]));
children.push(spacer());

children.push(h2("Si te dicen…"));
children.push(table([3000, 6026], ["Objeción", "Respuesta"], [
  ["«No tengo tiempo.»", "«Lo entiendo. ¿Te va mejor 15 minutos el jueves o el viernes?»"],
  ["«Mándame información.»", "«Claro. Para mandarte algo útil y no un folleto: ¿cuántas ofertas presentáis al año, más o menos?»"],
  ["«Ya lo hacemos en Excel.»", "«Es lo más habitual. ¿Cuánto tardáis en rehacer el balance cuando cambia algo?»"],
  ["«¿Cuánto cuesta?»", "«Depende del valor que os dé. Para eso es la demo: metemos vuestros números y lo vemos juntos.»"],
]));

// ICPs
ICPS.forEach((icp) => {
  children.push(pageBreak());
  children.push(h1(icp.name));
  children.push(p([t("Quién es: ", { bold: true }), t(icp.quien)]));
  children.push(p([t("A quién llamas: ", { bold: true }), t(icp.persona)]));
  children.push(p([t("Su problema en una frase: ", { bold: true }), t(icp.dolor)]));

  children.push(h2("Opener con permiso (PBO)"));
  children.push(box([
    ...icp.pbo.es.map((s) => new Paragraph({ spacing: { after: 120 }, children: [t(s, { size: 22 })] })),
    new Paragraph({ spacing: { before: 60, after: 0 }, children: [t("En inglés: ", { bold: true, color: BLUE, size: 20 }), t(icp.pbo.en, { color: BLUE, italics: true, size: 20 })] }),
  ]));
  children.push(spacer());
  children.push(p([t("Después, calla y escucha. ", { bold: true }), t("Si cuenta un problema, pasa a las preguntas. Si dice que no le pasa, pregunta: «¿Cómo lo tenéis resuelto?».")]));

  children.push(h2("Preguntas para el caso de valor"));
  children.push(table(Q_WIDTHS, Q_HEAD, icp.preguntas));
  children.push(spacer());
  children.push(box([new Paragraph({ spacing: { after: 0 }, children: [t("El dato que más pesa. ", { bold: true, color: GREEN }), t(icp.peso)] })], "E8F4F0", GREEN));
});

// Comunes
children.push(pageBreak());
children.push(h1("Para todos los ICP"));
children.push(h2("Preguntas para cualificar la cuenta"));
children.push(p("Sirven para la puntuación de la cuenta (de 0 a 100). Por debajo de 55, no se hace propuesta."));
children.push(table([4200, 2400, 2426], ["Pregunta", "Qué puntúa", "Por qué importa"], CUALIFICAR));
children.push(spacer());
children.push(h2("Preguntas para acordar la promesa (en la demo)"));
children.push(p("Con estas se rellena la promesa que recibe el Customer Success Manager."));
children.push(table([5600, 3426], ["Pregunta", "En la hoja"], PROMESA));
children.push(spacer());

children.push(h2("Cuentas rápidas (por si te preguntan)"));
[
  ["Coste de una oferta = ", "horas × coste por hora + subcontratas. Ejemplo: 800 h × 45 € + 5.000 € = 41.000 €."],
  ["Coste por contrato ganado = ", "coste de una oferta ÷ tasa de éxito. Ejemplo: 41.000 € ÷ 25 % = 164.000 €."],
  ["Coste de una hora = ", "sueldo bruto anual × 1,3 ÷ 1.700 h. Ejemplo: 45.000 € × 1,3 ÷ 1.700 ≈ 34 €/h."],
].forEach(([b, rest]) => children.push(bullet([t(b, { bold: true }), t(rest)])));

children.push(h2("Lo que nunca debes decir"));
[
  ["«Ahorraréis un 70 %.» ", "Es el máximo que publica Humara, no la media."],
  ["«Hemos construido 250 plantas.» ", "Son plantas diseñadas con la herramienta, no construidas."],
  ["«La IA diseña la planta.» ", "La herramienta propone opciones; el ingeniero decide y firma."],
  ["Un precio. ", "El precio sale del caso de valor, después de la demo."],
].forEach(([b, rest]) => children.push(bullet([t(b, { bold: true }), t(rest)])));

// ---------- Guion de la demo de 45 minutos ----------
const DEMO_TRAMOS = [
  ["0–3", "Marco", "Agenda, objetivo y próximo paso pactado desde el principio.", "Ninguna", "AE"],
  ["3–10", "Discovery", "Sobre su última oferta o su planta: horas, quién, qué se rehace, qué duele. Confirma los datos de la llamada.", "Ninguna", "AE pregunta; SDR apunta en la hoja"],
  ["10–13", "Resultado primero", "El final antes del cómo: el balance cerrado de una planta como la suya.", "Lienzo completo", "AE"],
  ["13–25", "3 momentos «cambia una caja»", "Tres cambios en directo, cada uno ligado a un dolor que él ha dicho. Mueves una caja y el balance se recalcula.", "Design", "AE"],
  ["25–37", "Su caso de valor", "Rellenáis juntos las secciones 2, 3 y 9 de la hoja con SUS números. Él elige las palancas.", "Hoja v3", "SDR escribe; AE pregunta"],
  ["37–42", "Límites y dudas", "Qué sabes, qué no y cómo lo probáis. Dejas hablar.", "Ninguna", "AE"],
  ["42–45", "Cierre", "Piloto de 3 semanas con criterio firmado, quién decide y fecha.", "Ninguna", "AE"],
];

const DEMO_FRASES = [
  ["Marco (0–3)", "«Tenemos 45 minutos. Primero te hago unas preguntas sobre vuestra última oferta, luego te enseño cómo cambia con Design y al final metemos vuestros números. Acabamos acordando un siguiente paso, aunque sea un no. ¿Te parece?»", "“We have 45 minutes. First a few questions about your last bid, then I’ll show how it changes with Design, and we’ll finish with your numbers. We’ll end by agreeing one next step, even if it’s a no. Does that work?”"],
  ["Discovery (3–10)", "«En la última oferta que presentasteis, ¿cuántas horas fueron, quién las hizo y qué tuvisteis que rehacer?»", "“On the last bid you submitted, how many hours did it take, who did the work and what did you have to redo?”"],
  ["Resultado primero (10–13)", "«Esto es una planta parecida a la vuestra, ya cerrada: balance, equipos y costes. Ahora te enseño qué pasa cuando cambia algo.»", "“This is a plant like yours, finished: balance, equipment and costs. Now let me show you what happens when something changes.”"],
  ["Cambia una caja (13–25)", "«Me dijiste que cuando cambia [lo que dijo] lo rehacéis todo. Mira: lo cambio aquí… y el balance ya está recalculado. ¿Cuánto os lleva esto hoy?»", "“You said that when [what he said] changes, you redo everything. Watch: I change it here… and the balance is already updated. How long does that take you today?”"],
  ["Su caso (25–37)", "«No te voy a convencer yo con números: los pones tú. Con vuestros datos y el escenario prudente sale esto. ¿Qué cifra no te cuadra?»", "“I won’t convince you with my numbers: you put in yours. With your data and the prudent case, this is the result. Which number doesn’t look right to you?”"],
  ["Límites (37–42)", "«Te digo lo que sé, lo que no sé y cómo lo podemos probar con una oferta vuestra ya cerrada.»", "“Here’s what I know, what I don’t, and how we could test it on one of your closed bids.”"],
  ["Cierre (42–45)", "«No te pido que te fíes del modelo. Te propongo probarlo 3 semanas con una oferta de la que ya sabéis el resultado. ¿Qué número tendría que salir para que digas que funciona?»", "“I’m not asking you to trust the model. Let’s test it for three weeks on a bid you already know the answer to. What number would tell you it works?”"],
];

const DEMO_MOMENTOS = [
  { icp: "ICP 1 · Integrador u OEM", filas: [
    ["Cambia la composición de entrada. Ejemplo: film del 8 % al 12 % en una línea de 20 t/h.", "El balance se recalcula al momento: el film pasa de 1,6 a 2,4 t/h y el separador de 2,0 t/h queda corto un 20 %. Cuello de botella a la vista.", "«Cuando cambia el pliego, rehacemos el balance a mano.»"],
    ["Cambia una máquina por una de su catálogo (base de equipos propia del cliente).", "El dimensionado y el balance se actualizan con su equipo, no con uno genérico.", "«Rehacemos todo cuando cambia un equipo.» «Mis equipos no están.»"],
    ["Abre el módulo económico del escenario.", "Inversión y coste por tonelada del escenario, y documentación exportable para la oferta.", "«Los costes se hacen al final, a contrarreloj.»"],
  ]},
  { icp: "ICP 2 · Ingeniería o EPC", filas: [
    ["Mete la capacidad y la composición del pliego (por ejemplo, el de su próxima licitación).", "Balance y layout de anteproyecto en minutos, no en semanas.", "«El anteproyecto se come semanas que no se cobran si perdemos.»"],
    ["Pasa al 3D: rutado de cintas y detección de colisiones. Exporta a IFC.", "La cinta que choca aparece en pantalla, antes de la obra. El IFC va a obra civil y estructuras.", "«Los cambios de diseño nos aparecen en obra.» (pregunta 9)"],
    ["Compara dos alternativas de proceso como escenarios en el económico.", "Dos opciones lado a lado con inversión y coste de operación. Elige la oferta con números.", "«Somos pocos ingenieros para muchas ofertas.»"],
  ]},
  { icp: "ICP 3 · Operador multiplanta", filas: [
    ["Modela su planta actual con sus toneladas y su composición (gemelo digital estático).", "La recuperación calculada frente a la real que te dio (pregunta 3). Si se parecen, empieza a fiarse.", "«No sabemos con números qué ganaríamos al renovar.»"],
    ["Escenario de renovación: añade o cambia un separador óptico.", "Cambian la recuperación y el rechazo. Toneladas recuperadas de más × (ingreso + rechazo evitado) = euros al año.", "«No sabemos si la inversión compensa.»"],
    ["Cambia la composición futura (más film, una recogida nueva).", "Si la línea aguanta o dónde se atasca, en minutos.", "«El estudio de renovación tarda meses.»"],
  ]},
];

const DEMO_OBJECIONES = [
  ["«No me fío del balance.»", "Valida: «Pregunta justa.» Aísla: «¿Es la precisión lo único que te frena?» Prueba: «Lo comprobamos con una oferta vuestra ya cerrada. Si no coincide, has perdido media hora.»"],
  ["«Si el modelo falla, el que firma soy yo.»", "«Tienes razón: firmas tú. La herramienta propone opciones; tú revisas, decides y firmas. ¿Qué tendrías que ver para fiarte de una opción?»"],
  ["«Es una caja negra.»", "«Elige una cifra y la abrimos juntos para ver de dónde sale. ¿Cuál comprobarías primero?»"],
  ["«Mis equipos no están.»", "«Se pueden cargar vuestras propias bases de equipos. ¿Qué dos máquinas metemos en el piloto?»"],
  ["«Mi Excel ya funciona.»", "«Seguro que sí. Misma oferta, cambiamos una caja: ¿cuánto tarda cada uno?»"],
  ["«¿Un 70 % menos de horas? ¿Basado en qué?»", "«Es el máximo que publica Humara, no la media. Por eso tu caso lo hemos hecho al 30 %, con tus números. ¿Te parece prudente?»"],
  ["«Ofertamos una o dos plantas al año. ¿Para qué una herramienta?»", "«Puede que no os compense, y es mejor saberlo ya. ¿Cuánto os costó la última oferta y cuánto valía el contrato?» Si el valor no llega a 5 veces el precio, no fuerces la venta."],
];

children.push(pageBreak());
children.push(h1("Guion de la demo de 45 minutos"));
children.push(p("Para quien lleva la demo (normalmente el AE) y para el SDR que la acompaña. No es un texto para leer: es un libro de jugadas. Sabes adónde vas y recalculas si el cliente gira, como un GPS."));
children.push(box([
  new Paragraph({ spacing: { after: 80 }, children: [t("El objetivo. ", { bold: true, color: GREEN }), t("Que un ingeniero que desconfía vea cómo cambia SU oferta (o SU planta), que el caso de valor salga con SUS números y que la reunión acabe con un piloto con fecha.")] }),
  new Paragraph({ spacing: { after: 0 }, children: [t("Los papeles. ", { bold: true, color: GREEN }), t("El AE pregunta y enseña Design. El SDR escribe en la hoja «Caso de valor v3», controla el tiempo y apunta las frases exactas del cliente.")] }),
], "E8F4F0", GREEN));
children.push(spacer());

children.push(p([t("Fuente: lección 20 del preboarding (demo de 20 min) ampliada a 45 con la hoja v3. El reparto de minutos es una propuesta, no una norma.", { size: 17, color: "777777" })]));
children.push(h2("Antes de la demo"));
[
  ["Prepara la hoja. ", "Copia la pestaña «Caso (plantilla)», elige su ICP y rellena la sección 1 y los datos de la llamada en la sección 2 (Origen = Supuesto)."],
  ["Prepara una planta parecida a la suya ", "en Design, ya cerrada, para el «resultado primero»: mismo tipo de residuo y tamaño."],
  ["Elige los 3 momentos ", "de su ICP (tablas de abajo) según el dolor que contó en la llamada. Si puedes, carga una o dos máquinas de su proveedor habitual."],
  ["Confirma quién viene. ", "Lo ideal: el técnico y quien decide. Si no viene quien decide, pregunta antes quién es y cuándo lo veréis."],
  ["Comprueba en el producto ", "que cada función que vas a enseñar está en la versión de la demo. Si no la has probado, no la enseñes."],
].forEach(([b, rest]) => children.push(bullet([t(b, { bold: true }), t(rest)])));

children.push(h2("Minuto a minuto"));
children.push(table([800, 1700, 3926, 1250, 1350], ["Min", "Tramo", "Qué haces", "Pantalla", "Quién"], DEMO_TRAMOS));
children.push(spacer());
children.push(p([t("Regla de los 9 minutos. ", { bold: true }), t("Si llevas 9 minutos seguidos enseñando sin preguntar nada, para y pregunta: «¿Esto os pasa?». Tras una pregunta, calla: quien rellena el silencio pierde el dato.")]));

children.push(h2("Qué decir en cada tramo"));
children.push(table([1700, 3900, 3426], ["Tramo", "Dilo así", "In English"], DEMO_FRASES));

children.push(h2("Los 3 momentos «cambia una caja» por ICP"));
children.push(p("Cada momento empieza con algo que el cliente ha dicho. Si no ha dicho ese dolor, cambia de momento. Tres cambios ligados a un dolor valen más que veinte funciones."));
DEMO_MOMENTOS.forEach((m) => {
  children.push(h3(m.icp));
  children.push(table([3000, 3500, 2526], ["Cambias en pantalla", "Qué ve el cliente", "Dolor que toca"], m.filas));
});
children.push(spacer());
children.push(p([t("No enseñes Operate ni Duplantis: ", { bold: true }), t("no son parte de una demo de diseño. Y no digas «37 minutos» (Nostián) sin decir que fue una optimización y que la web no explica cómo se midió.")]));

children.push(h2("Su caso de valor en directo (minutos 25–37)"));
[
  ["Sección 2 · Datos. ", "Repasa con él los datos de la llamada: «¿Sigue siendo así?». Donde lo confirme, cambia Origen a «Cliente». Pregunta los que faltan con las preguntas de su ICP."],
  ["Sección 3 · Palancas. ", "Lee cada palanca en una frase y pregunta «¿Esto os pasa?». Elige con él dos o tres y marca «¿Se firma?» = Sí. Solo las que él diga."],
  ["Sección 8 · Resultados. ", "Enseña el valor en el escenario prudente (30 %): «Con vuestros números sale esto al año. ¿Qué cifra no te cuadra?». Si discute una cifra, no la defiendas: cámbiala con él."],
  ["Sección 9 · Promesa. ", "Usa las 3 preguntas de la promesa: criterio de éxito, palancas que importan y quién lo mide. Apunta la línea base que te dé."],
].forEach(([b, rest]) => children.push(num("demo", [t(b, { bold: true }), t(rest)])));
children.push(spacer());
children.push(box([
  new Paragraph({ spacing: { after: 80 }, children: [t("Aquí no se demuestra el ROI ni se negocia el precio. ", { bold: true, color: BLUE }), t("Se pregunta con sus números y él construye el caso. Intentar demostrar el ROI durante la venta se asocia a menos cierres. El precio va en la propuesta al comprador económico, después del piloto. No enseñes las secciones 4, 6 y 7.")] }),
  new Paragraph({ spacing: { after: 0 }, children: [t("Si pregunta «¿cuánto cuesta?»: ", { bold: true, color: BLUE }), t("«Sale de una regla fija sobre el valor prudente que acabamos de ver: el 20 % de ese valor al año, con un mínimo de 25.000 €. Antes hay un piloto de 3 semanas por 5.000 €, que se descuenta si seguís.»")] }),
]));

children.push(h2("Límites y dudas (minutos 37–42)"));
children.push(p([t("Método para cada duda: ", { bold: true }), t("valida («pregunta justa»), aísla («¿es lo único que te frena?»), reencuadra (lo que sí sabes y lo que no) y propón una prueba. Termina siempre con una pregunta.")]));
children.push(table([2700, 6326], ["Si te dicen…", "Responde así"], DEMO_OBJECIONES));

children.push(h2("Cierre (minutos 42–45)"));
children.push(p("Antes de colgar necesitas cuatro cosas:"));
[
  ["El piloto. ", "3 semanas con una oferta suya ya cerrada (o su planta, si es operador). 5.000 €, que se descuentan del primer año."],
  ["El criterio de éxito, firmado. ", "Un número que decidís juntos antes de empezar: por ejemplo, que el balance coincida con su oferta cerrada dentro de un margen que fija él, o las horas que tarda en rehacerla tras un cambio. No inventes una precisión que no tienes."],
  ["Quién decide. ", "Quién libera el presupuesto si el piloto sale bien, y cuándo lo veréis."],
  ["La fecha. ", "El inicio del piloto, en el calendario, antes de colgar."],
].forEach(([b, rest]) => children.push(bullet([t(b, { bold: true }), t(rest)])));
children.push(p([t("Si dice que no: ", { bold: true }), t("«¿Qué tendrías que ver para decir que sí?». Apunta la respuesta y acuerda igualmente una fecha o un no claro. Un «ya te diré» no es un siguiente paso.")]));

children.push(h2("Después de la demo (SDR, en 24 horas)"));
[
  "Correo de resumen con los números que confirmó, las palancas firmadas y una captura de la sección 8 (escenario prudente).",
  "La hoja guardada con su nombre y los Orígenes actualizados (Cliente o Supuesto).",
  "La invitación del inicio del piloto y, si hace falta, la reunión con quien decide.",
  "Si se firma el piloto, la sección 9 pasa al Customer Success Manager.",
].forEach((s) => children.push(bullet(s)));

children.push(h2("Lo que nunca debes hacer en la demo"));
[
  ["Recorrer funciones. ", "Enseña su oferta, no el producto."],
  ["Defender una cifra que él discute. ", "Cámbiala con él y sigue."],
  ["Esconder lo que no sabes. ", "Enseña tú la grieta primero: así se fía del resto."],
  ["Acabar sin fecha. ", "El siguiente paso se pacta en el minuto 0 y se cierra en el 45."],
].forEach(([b, rest]) => children.push(bullet([t(b, { bold: true }), t(rest)])));

children.push(pageBreak());
children.push(h2("Glosario mínimo"));
children.push(table([2400, 6626], ["Palabra", "Qué significa"], [
  ["Oferta, licitación", "La propuesta que presenta una empresa para ganar un contrato."],
  ["Pliego", "El documento de la administración con lo que pide la licitación."],
  ["Tasa de éxito", "Ofertas ganadas ÷ ofertas presentadas."],
  ["Margen", "Lo que gana la empresa con un contrato, después de sus costes."],
  ["CapEx", "La inversión para construir o renovar la planta."],
  ["OpEx", "Lo que cuesta cada año hacer funcionar la planta."],
  ["Balance de masas", "La cuenta de cuánto material entra y sale de cada máquina."],
  ["Recuperación", "La parte del material que se separa para reciclar."],
  ["Rechazo", "Lo que no se recupera y va a vertedero o a incineración."],
  ["Comprador económico", "La persona que aprueba el presupuesto."],
  ["UTE", "Varias empresas que se juntan para presentar una oferta."],
  ["Piloto", "Prueba corta (3 semanas) con un caso del cliente y un criterio de éxito."],
  ["Criterio de éxito", "El número que decide, antes de empezar, si el piloto ha funcionado."],
  ["Prueba retrospectiva", "Probar la herramienta con una oferta ya cerrada, de resultado conocido (back-test)."],
  ["Escenario prudente", "El valor calculado con el 30 % de mejora, no con el máximo publicado."],
]));

const doc = new Document({
  creator: "Humara",
  title: "Guía SDR · Preguntas para el caso de valor",
  styles: {
    default: { document: { run: { font: FONT, size: 21 } } },
    paragraphStyles: [
      { id: "Title", name: "Title", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: 40, bold: true, color: "1B2420" },
        paragraph: { spacing: { before: 0, after: 160 }, keepNext: true } },
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: 30, bold: true, color: GREEN },
        paragraph: { spacing: { before: 280, after: 140 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: 25, bold: true, color: "1B2420" },
        paragraph: { spacing: { before: 220, after: 100 }, keepNext: true, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: 22, bold: true },
        paragraph: { spacing: { before: 160, after: 80 }, keepNext: true, outlineLevel: 2 } },
    ],
  },
  numbering: {
    config: [
      { reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 540, hanging: 280 } } } }] },
      { reference: "demo", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 540, hanging: 320 } } } }] },
      { reference: "reglas", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 540, hanging: 320 } } } }] },
    ],
  },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT,
      children: [t("Humara · Guía SDR del caso de valor · ", { size: 16, color: "777777" }),
        new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: "777777" })] })] }) },
    children,
  }],
});

Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(OUT, buf); console.log("ok", OUT); });
