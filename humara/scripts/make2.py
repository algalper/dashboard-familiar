import sys
from lib import *

INE = "INFERENCIA: INE, sector de actividades profesionales y técnicas, 4.095 €/trabajador/mes (2T 2026) ≈ 29 €/h; un ingeniero cuesta ~1,5 veces la media."

CASO1 = {
    "cliente": "Pirineo Recycling Systems (ficticio)", "icp": "Integrador / OEM",
    "persona": "Director de ofertas", "fecha": "9-12-2026", "ae": "Alfonso",
    "D1": 30, "src_D1": "Supuesto",
    "nota_D1": "ESTIMADO. Escala de un integrador como Bianna: >1.100 proyectos en ~40 años (~27 al año), no todos plantas completas.",
    "D2": 800, "src_D2": "Humara",
    "nota_D2": "INFERENCIA de cifras de Humara: 162.086 h ÷ 250 plantas = 648 h ahorradas por planta; base de 810-926 h.",
    "D3": 45, "src_D3": "Dato público", "nota_D3": INE,
    "D4": 0.5, "src_D4": "Supuesto", "nota_D4": "ESTIMADO: la mitad de las horas son balance, dimensionado, layout y economía.",
    "D5": 5000, "src_D5": "Supuesto", "nota_D5": "ESTIMADO: delineación y cálculos subcontratados en ofertas punta.",
    "D6": 0.25, "src_D6": "Supuesto", "nota_D6": "ESTIMADO: gana 1 de cada 4.",
    "D7": 400000, "src_D7": "Supuesto",
    "nota_D7": "ESTIMADO: 8 M€ de planta × ~50 % de alcance del integrador (equipos y montaje) × 10 % de margen.",
    "D8": 8000000, "src_D8": "Dato público",
    "nota_D8": "INFERENCIA: nueva línea de envases en Alzira, 5 M€; renovación de Amorebieta (Bizkaia) a 40.000 t/año, 17 M€.",
    "D9": 0.03, "src_D9": "Supuesto", "nota_D9": "ESTIMADO.",
    "D17": 0.3, "src_D17": "Supuesto", "nota_D17": "Supuesto de decisión: dedica el 30 % de las horas liberadas a ofertar más.",
    "firma_L1": "Sí", "firma_L2": "Sí", "firma_L4": "Sí",
    "promesas": [
        {"palanca": "Menos horas de ingeniería por oferta", "base": "800 h por oferta", "obj": "≤ 680 h por oferta",
         "fecha": "Tras 5 ofertas", "quien": "Director técnico", "csm": "CSM asignado"},
        {"palanca": "Más tasa de éxito", "base": "25 %", "obj": "26 %", "fecha": "Fin del año 1",
         "quien": "Director de ofertas", "csm": "CSM asignado"},
        {"palanca": "Menos subcontratación de ingeniería", "base": "5.000 € por oferta", "obj": "≤ 4.000 € por oferta",
         "fecha": "Fin del año 1", "quien": "Director de ofertas", "csm": "CSM asignado"},
    ],
    "piloto": "Rehacer en paralelo una oferta de línea de envases de 8 t/h, 3 semanas",
    "criterio": "≥ 30 % menos horas en balance, dimensionado y layout frente a la oferta original",
}

CASO2 = {
    "cliente": "Ingeniería Meseta Sur (ficticio)", "icp": "Ingeniería / EPC",
    "persona": "Director técnico", "fecha": "9-12-2026", "ae": "Alfonso",
    "D1": 8, "src_D1": "Supuesto",
    "nota_D1": "ESTIMADO: ofertas de diseño, obra y explotación de centros de residuos, como la de Cuenca (nov 2026).",
    "D2": 1200, "src_D2": "Supuesto", "nota_D2": "ESTIMADO: ~5 ingenieros × 6 semanas para el anteproyecto de una planta grande.",
    "D3": 45, "src_D3": "Dato público", "nota_D3": INE,
    "D4": 0.4, "src_D4": "Supuesto", "nota_D4": "ESTIMADO: el resto es obra civil, estructuras y documentación.",
    "D5": 20000, "src_D5": "Supuesto", "nota_D5": "ESTIMADO: estudios y delineación subcontratados por oferta.",
    "D6": 0.2, "src_D6": "Supuesto", "nota_D6": "ESTIMADO: gana 1 de cada 5.",
    "D7": 1600000, "src_D7": "Supuesto", "nota_D7": "ESTIMADO: 4 % de margen sobre 40 M€ de proyecto.",
    "D8": 40000000, "src_D8": "Dato público",
    "nota_D8": "INFERENCIA: Cuenca licita 54 M€ (IVA incl.) de proyecto, obra y puesta en marcha para 63.000 t/año.",
    "D9": 0.03, "src_D9": "Supuesto", "nota_D9": "ESTIMADO.",
    "D17": 0, "src_D17": "Supuesto", "nota_D17": "Supuesto de decisión: usa las horas liberadas para no subcontratar en punta.",
    "firma_L1": "Sí", "firma_L2": "Sí",
    "promesas": [
        {"palanca": "Menos horas de ingeniería por oferta", "base": "1.200 h por oferta", "obj": "≤ 1.056 h por oferta",
         "fecha": "Tras 3 ofertas", "quien": "Director técnico", "csm": "CSM asignado"},
        {"palanca": "Menos subcontratación de ingeniería", "base": "20.000 € por oferta", "obj": "≤ 16.000 € por oferta",
         "fecha": "Fin del año 1", "quien": "Jefe de oferta", "csm": "CSM asignado"},
    ],
    "piloto": "Rehacer el balance y el layout del anteproyecto de su última oferta perdida, 3 semanas",
    "criterio": "Mismo balance con ±2 % y ≥ 30 % menos horas en proceso y layout",
}

CASO3 = {
    "cliente": "Ambiental del Cantábrico (ficticio)", "icp": "Operador multiplanta",
    "persona": "Director de operaciones", "fecha": "9-12-2026", "ae": "Alfonso",
    "D1": 3, "src_D1": "Supuesto", "nota_D1": "ESTIMADO: estudios de mejora o renovación al año en sus plantas.",
    "D2": 400, "src_D2": "Supuesto", "nota_D2": "ESTIMADO.",
    "D3": 45, "src_D3": "Dato público", "nota_D3": INE,
    "D4": 0.5, "src_D4": "Supuesto", "nota_D4": "ESTIMADO.",
    "D5": 15000, "src_D5": "Supuesto", "nota_D5": "ESTIMADO: consultoría externa por estudio.",
    "D8": 5000000, "src_D8": "Dato público", "nota_D8": "HECHO: nueva línea de clasificación de Alzira, 5 M€.",
    "D9": 0.03, "src_D9": "Supuesto", "nota_D9": "ESTIMADO.",
    "D10": 1, "src_D10": "Supuesto", "nota_D10": "ESTIMADO: una renovación al año entre sus 6 plantas.",
    "D11": 6, "src_D11": "Supuesto", "nota_D11": "ESTIMADO: operador con 6 plantas de envases ligeros (Ecoembes cuenta 97 en España).",
    "D12": 23000, "src_D12": "Dato público",
    "nota_D12": "HECHO: Amorebieta (Bizkaia) trataba 22.683 t/año de envases antes de ampliar.",
    "D13": 216, "src_D13": "Dato público",
    "nota_D13": "HECHO, pero de 2013: Ecoembes pagaba 216,01 €/t entregada en planta automática de 5 t/h. Quién lo cobra depende del contrato.",
    "D14": 70, "src_D14": "Dato público",
    "nota_D14": "Impuesto estatal de 30 €/t al rechazo de residuo municipal (Ley 7/2022) + ~40 €/t de gestión (ESTIMADO).",
    "D15": 10, "src_D15": "Supuesto", "nota_D15": "ESTIMADO.",
    "D16": 95, "src_D16": "Dato público",
    "nota_D16": "INFERENCIA: Cuenca paga 78,6 M€ por 12 años de gestión y 63.000 t/año ≈ 104 €/t.",
    "firma_L1": "Sí", "firma_O1": "Sí",
    "promesas": [
        {"palanca": "Más recuperación de material", "base": "Material recuperado medido en la planta piloto",
         "obj": "+0,5 puntos sobre la entrada", "fecha": "6 meses tras la renovación",
         "quien": "Director de operaciones", "csm": "CSM asignado"},
        {"palanca": "Menos horas de ingeniería por oferta", "base": "400 h por estudio", "obj": "≤ 340 h por estudio",
         "fecha": "Tras 2 estudios", "quien": "Jefe de ingeniería", "csm": "CSM asignado"},
    ],
    "piloto": "Modelar la planta con más rechazo y 3 escenarios de renovación, 3 semanas",
    "criterio": "El modelo reproduce la recuperación medida con ±2 puntos y propone una mejora de ≥ 0,5 puntos",
}

FUENTES = [
    ("Planta de envases de Amorebieta (Bizkaia)", "17 M€ de inversión; de 23.000 a 40.000 t/año; trataba 22.683 t/año", "HECHO",
     "Interempresas / Ecoticias, enero 2026",
     "https://www.interempresas.net/Logistica/620538-Bizkaiko-Zabor-Berziklategia-amplia-planta-Amorebieta-Etxano-erige-referente-estatal.html"),
    ("Planta de envases de Alzira (Valencia)", "5 M€ para una nueva línea; +266 % de capacidad", "HECHO",
     "Interempresas",
     "https://www.interempresas.net/Reciclaje/567525-La-planta-de-reciclaje-de-envases-de-Alzira-Valencia-aumentara-su-capacidad-un-266-por.html"),
    ("Licitación de Cuenca", "132,6 M€: 54 M€ de proyecto, obra y puesta en marcha y 78,6 M€ de 12 años de gestión; 63.000 t/año", "HECHO (prensa)",
     "Enciende Cuenca, 17-11-2026",
     "https://www.enciendecuenca.com/2026/11/17/a-licitacion-la-nueva-planta-de-residuos-de-cuenca-que-tratara-hasta-63-000-toneladas-al-ano/"),
    ("Coste laboral", "26,18 €/h efectiva (toda la economía); 4.095,13 €/trabajador/mes en actividades profesionales y técnicas (2T 2026)", "HECHO",
     "INE, Encuesta Trimestral de Coste Laboral", "https://www.ine.es/dyngs/Prensa/ETCL2T26.pdf"),
    ("Bianna Recycling (referencia de escala)", "50-100 M€ de facturación, 100-500 empleados (2024); >300 ingenieros; >1.100 proyectos", "HECHO (autodeclarado)",
     "Directorio de proveedores de Cataluña; web de Bianna", "https://suppliers.catalonia.com/detail/bianna-recycling-sl/3089"),
    ("Horas de ingeniería por planta", "162.086 h liberadas en 250 plantas ≈ 648 h por planta", "HECHO (cifra de Humara, sin método)",
     "humara.tech", "https://www.humara.tech"),
    ("Pago de Ecoembes por tonelada", "216,01 €/t (planta automática de 5 t/h); incentivo hasta 12 €/t con efectividad ≥ 90 %", "HECHO (importes base 2013)",
     "Diputación de Palencia, anexos del convenio con Ecoembes",
     "https://www.diputaciondepalencia.es/system/files/25_anexos_convenio_ecoembes.pdf"),
    ("Impuesto de vertedero (Ley 7/2022)", "40 €/t residuo municipal; 30 €/t rechazo de tratamiento de residuo municipal (tipos estatales)", "HECHO",
     "Ley 7/2022 (lecciones 9 y 12 del preboarding)", "https://www.boe.es/buscar/act.php?id=BOE-A-2022-5809"),
    ("Plantas de selección en España", "97 plantas de selección de envases", "HECHO",
     "Ecoembes, infografía 2024",
     "https://www.ecoembes.com/sites/default/files/inline-files/recursos/infografia-tarifas-punto-verde-2024.pdf"),
    ("Lo que no es público", "Ofertas al año, horas por oferta, tasa de éxito, margen por contrato y mejoras reales", "ESTIMADO",
     "Son datos internos de cada empresa: se piden en el discovery", ""),
]


def build_resumen(wb, cases):
    ws = wb.create_sheet("Resumen", 0)
    ws["A1"] = "¿Cuánto podemos cobrar? · 3 casos ficticios con datos públicos"
    ws["A1"].font = Font(bold=True, size=18)
    ws["A2"] = ("Empresas ficticias. Tamaños de planta, inversiones, impuestos y costes laborales salen de fuentes públicas (pestaña Fuentes); "
                "ofertas al año, tasa de éxito, márgenes y mejoras son supuestos, porque no son públicos.")
    ws["A2"].font = MUTED
    ws["A2"].alignment = Alignment(wrap_text=True)
    ws.merge_cells("A2:E2")
    ws.row_dimensions[2].height = 45
    widths = {"A": 52, "B": 24, "C": 24, "D": 24, "E": 40}
    for k, v in widths.items():
        ws.column_dimensions[k].width = v
    r = 4
    cols = ["B", "C", "D"]
    hdr_row(ws, r, {"A": "Todo en € al año, escenario prudente", "B": "Caso 1 · Integrador", "C": "Caso 2 · Ingeniería",
                    "D": "Caso 3 · Operador", "E": "Cómo leerlo"})
    r += 1

    def q(name):
        return "'" + name + "'!"

    rows = [
        ("Cliente", lambda c: f"={q(c['name'])}{c['ref']['cliente']}", None, ""),
        ("Valor total que encontramos", lambda c: f"={q(c['name'])}{c['ref']['R']['tot'][0]}", "eur",
         "Todas las palancas que aplican, aunque no se firmen."),
        ("Valor firmado (lo que se promete)", lambda c: f"={q(c['name'])}{c['ref']['P']['vf']}", "eur",
         "Solo 2-3 palancas acordadas con el cliente."),
        ("15 % del valor firmado", lambda c: f"=0.15*{q(c['name'])}{c['ref']['P']['vf']}", "eur", ""),
        ("20 % del valor firmado", lambda c: f"=0.2*{q(c['name'])}{c['ref']['P']['vf']}", "eur", ""),
        ("A · Regla actual: el mayor entre 20.000 € y el 15 %", lambda c: f"={q(c['name'])}{c['ref']['CMP']['A']}", "eur",
         "Precio por empresa y año."),
        ("B · El mayor entre 25.000 € y el 20 %", lambda c: f"={q(c['name'])}{c['ref']['CMP']['B']}", "eur", ""),
        ("C · 25.000 € fijos + 20 % del valor", lambda c: f"={q(c['name'])}{c['ref']['CMP']['C']}", "eur", ""),
        ("Precio medio actual de Humara (referencia)", lambda c: "=20000", "eur",
         "Por debajo de 20.000 € según la reunión con Humara."),
        ("C frente al precio actual", lambda c: f"=IFERROR({q(c['name'])}{c['ref']['CMP']['C']}/20000,0)", "x",
         "Cuántas veces el precio medio de hoy."),
        ("Múltiplo para el cliente con A (valor ÷ precio)", lambda c: f"={q(c['name'])}{c['ref']['CMP']['A_mult']}", "x", ""),
        ("Múltiplo para el cliente con C (valor ÷ precio)", lambda c: f"={q(c['name'])}{c['ref']['CMP']['C_mult']}", "x",
         "Por encima de 3 suele ser defendible."),
        ("ROI del año 1 del cliente con A", lambda c: f"={q(c['name'])}{c['ref']['CMP']['A_roi']}", "pct", ""),
        ("ROI del año 1 del cliente con C", lambda c: f"={q(c['name'])}{c['ref']['CMP']['C_roi']}", "pct",
         "Incluye las horas de adopción."),
    ]
    for label, f, fmt, note in rows:
        ws[f"A{r}"] = label
        for i, c in enumerate(cases):
            cell = ws[f"{cols[i]}{r}"]
            cell.value = f(c)
            out(cell, FMT[fmt] if fmt else None, bold=label.startswith(("A ·", "B ·", "C ·")))
            if label.startswith(("A ·", "B ·", "C ·")):
                cell.fill = F_KEY
            if fmt is None:
                cell.alignment = Alignment(wrap_text=True)
        ws[f"E{r}"] = note
        ws[f"E{r}"].font = MUTED
        r += 1
    r += 1
    ws[f"A{r}"] = "Qué se firma en cada caso"
    ws[f"A{r}"].font = BOLD
    r += 1
    for txt in ["Caso 1: menos horas por oferta, menos subcontratación y +1 punto de tasa de éxito.",
                "Caso 2: menos horas por oferta y menos subcontratación. Los errores en obra (el mayor valor) quedan sin firmar.",
                "Caso 3: +0,5 puntos de recuperación en sus plantas y menos horas en estudios de renovación.",
                "Cambia «¿Se firma?» o las mejoras en cada pestaña y el resumen se recalcula."]:
        ws[f"A{r}"] = txt
        r += 1
    ws.sheet_view.zoomScale = 100


def build_fuentes(wb):
    ws = wb.create_sheet("Fuentes")
    ws["A1"] = "Fuentes de los datos públicos"
    ws["A1"].font = Font(bold=True, size=14)
    ws["A2"] = "Consultadas el 9-12-2026. HECHO = publicado; INFERENCIA = cálculo a partir de un dato publicado; ESTIMADO = supuesto."
    ws["A2"].font = MUTED
    hdr_row(ws, 4, {"A": "Dato", "B": "Valor", "C": "Tipo", "D": "Fuente", "E": "Enlace"})
    for i, row in enumerate(FUENTES, start=5):
        for j, v in enumerate(row):
            c = ws.cell(i, j + 1, v)
            c.alignment = WRAP
    for k, v in {"A": 34, "B": 60, "C": 22, "D": 36, "E": 60}.items():
        ws.column_dimensions[k].width = v



if __name__ == "__main__":
    wb = Workbook()
    build_howto(wb)
    build_supuestos(wb)
    cases = []
    for name, data in [("Caso 1 · Integrador", CASO1), ("Caso 2 · Ingeniería", CASO2), ("Caso 3 · Operador", CASO3)]:
        cases.append({"name": name, "ref": build_case(wb, name, data)})
    build_resumen(wb, cases)
    build_fuentes(wb)
    order = ["Resumen", "Caso 1 · Integrador", "Caso 2 · Ingeniería", "Caso 3 · Operador", "Fuentes", "Supuestos", "Cómo usar"]
    wb._sheets = [wb[n] for n in order]
    wb.active = 0
    wb.save(sys.argv[1])
    print("ok", wb.sheetnames)
