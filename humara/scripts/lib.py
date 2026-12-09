import sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule

ICPS = ["Integrador / OEM", "Ingeniería / EPC", "Operador multiplanta"]
S, N = "Sí", "No"
NA = "—"

F_IN = PatternFill("solid", fgColor="FFF2CC")
F_SEC = PatternFill("solid", fgColor="0F6B5A")
F_HDR = PatternFill("solid", fgColor="DCEFE9")
F_KEY = PatternFill("solid", fgColor="E6EAF6")
F_GREY = PatternFill("solid", fgColor="EEEEEE")
WHITE_B = Font(bold=True, color="FFFFFF", size=12)
BOLD = Font(bold=True)
MUTED = Font(color="666666", italic=True, size=9)
THIN = Side(style="thin", color="D5DDD7")
BOX = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)
WRAP = Alignment(wrap_text=True, vertical="top")

FMT = {"int": "#,##0", "eur": '#,##0 "€"', "pct": "0%", "pct1": "0.0%",
       "dec": "0.0", "h": '#,##0 "h"', "x": '0.0 "x"', "mes": '0.0 "meses"'}

# id, dato, unidad, formato, aplica por ICP, orientativo por ICP, nota
DATA = [
    ("D1", "Ofertas o estudios de ingeniería al año", "nº/año", "int", (S, S, S), (8, 5, 3),
     "Operador: estudios de mejora o renovación que pasan por ingeniería."),
    ("D2", "Horas de ingeniería por oferta o estudio", "h", "int", (S, S, S), (700, 600, 400),
     "Todas las horas del equipo técnico en esa oferta."),
    ("D3", "Coste de una hora de ingeniería", "€/h", "eur", (S, S, S), (60, 60, 55),
     "Coste empresa por hora. 60 €/h es el supuesto del Revenue OS."),
    ("D4", "Parte de esas horas que toca Design", "%", "pct", (S, S, S), (0.5, 0.5, 0.5),
     "Balance de masas, dimensionado, escenarios, economía y layout 3D."),
    ("D5", "Gasto externo de ingeniería por oferta o estudio", "€", "eur", (S, S, S), (8000, 5000, 10000),
     "Subcontratas de cálculo, delineación o consultoría. Sin tasas ni avales."),
    ("D6", "Tasa de éxito en ofertas", "%", "pct", (S, S, N), (0.2, 0.2, NA),
     "Ofertas ganadas ÷ ofertas presentadas."),
    ("D7", "Margen bruto por contrato ganado", "€", "eur", (S, S, N), (400000, 150000, NA),
     "Lo que gana la empresa con el contrato, no su importe."),
    ("D8", "Inversión (CapEx) media por proyecto", "€", "eur", (S, S, S), (5000000, 5000000, 1500000),
     "Operador: inversión media de una renovación de planta."),
    ("D9", "Sobrecoste en obra por errores de diseño", "% CapEx", "pct1", (S, S, S), (0.03, 0.03, 0.03),
     "Cambios, recrecidos, equipos mal dimensionados descubiertos en obra."),
    ("D10", "Renovaciones que se ejecutan al año", "nº/año", "int", (N, N, S), (NA, NA, 1),
     "Solo operador. Integrador y EPC usan ofertas × tasa de éxito."),
    ("D11", "Número de plantas", "nº", "int", (N, N, S), (NA, NA, 5), ""),
    ("D12", "Toneladas que entran al año por planta", "t/año", "int", (N, N, S), (NA, NA, 20000), ""),
    ("D13", "Ingreso por tonelada de material recuperado", "€/t", "eur", (N, N, S), (NA, NA, 200),
     "Venta del material más incentivo por selección (p. ej. Ecoembes)."),
    ("D14", "Coste de una tonelada de rechazo", "€/t", "eur", (N, N, S), (NA, NA, 70),
     "Gestión + impuesto de vertedero (30-40 €/t según Ley 7/2022)."),
    ("D15", "Margen de explotación por tonelada", "€/t", "eur", (N, N, S), (NA, NA, 20), ""),
    ("D16", "Gasto de operación (OpEx) por tonelada", "€/t", "eur", (N, N, S), (NA, NA, 90),
     "Personal, energía, mantenimiento y recambios."),
    ("D17", "Horas liberadas que se dedicarán a ofertar más", "%", "pct", (S, S, N), (0, 0, NA),
     "Decisión del cliente. El resto se valora como horas ahorradas (L1); así no se cuentan dos veces."),
]

# id, palanca, tipo, unidad de mejora, formato, (prudente, medio, alto), en total, indicador, cálculo, aplica
LEVERS = [
    ("L1", "Menos horas de ingeniería por oferta", "Capacidad", "% menos horas en la parte que toca Design", "pct",
     (0.3, 0.5, 0.7), S, "Horas por oferta", "Horas liberadas × (1 − % para ofertar más) × €/h. Capacidad: es dinero si contratan o subcontratan menos.", (S, S, S)),
    ("L2", "Menos subcontratación de ingeniería", "Ahorro", "% menos gasto externo", "pct",
     (0.2, 0.4, 0.6), S, "€ de subcontratas por oferta", "Ofertas × gasto externo × mejora.", (S, S, S)),
    ("L3", "Más ofertas con las horas liberadas", "Crecimiento", "ofertas extra al año (se calcula con D17)", "dec",
     None, S, "Ofertas presentadas al año", "Ofertas extra × (tasa de éxito × margen − gasto externo por oferta).", (S, S, N)),
    ("L4", "Más tasa de éxito", "Crecimiento", "puntos más de tasa de éxito", "pct1",
     (0.01, 0.02, 0.03), S, "Tasa de éxito (%)", "Ofertas × puntos más × margen por contrato.", (S, S, N)),
    ("L5", "Menos errores de diseño en obra", "Ahorro", "% menos sobrecoste en obra", "pct",
     (0.2, 0.35, 0.5), S, "Sobrecoste en obra (% del CapEx)", "Proyectos en obra × CapEx × sobrecoste × mejora.", (S, S, S)),
    ("L6", "CapEx más ajustado", "Crecimiento", "% menos CapEx", "pct1",
     (0.01, 0.03, 0.05), N, "CapEx frente al diseño de referencia", "Proyectos en obra × CapEx × mejora. Fuera del total por defecto: solapa con L4 y es la cifra menos probada (la web dice «hasta 15 %»).", (S, S, S)),
    ("O1", "Más recuperación de material", "Crecimiento", "puntos más de material recuperado sobre la entrada", "pct1",
     (0.005, 0.01, 0.02), S, "Material recuperado (% de la entrada)", "Toneladas × puntos más × (ingreso por t + rechazo evitado por t).", (N, N, S)),
    ("O2", "Más disponibilidad de planta", "Crecimiento", "puntos más de disponibilidad", "pct1",
     (0.005, 0.01, 0.02), S, "Disponibilidad (%)", "Toneladas × puntos más × margen por t. Solo si hay residuo esperando a entrar.", (N, N, S)),
    ("O3", "Menos OpEx por tonelada", "Ahorro", "% menos OpEx por tonelada", "pct1",
     (0.01, 0.02, 0.04), S, "OpEx por tonelada (€/t)", "Toneladas × OpEx por t × mejora.", (N, N, S)),
]

SCEN = ["Prudente", "Medio", "Alto"]
MCOL = ["E", "F", "G"]   # mejora por escenario
VCOL = ["H", "I", "J"]   # € por escenario

# ---------------------------------------------------------------- Supuestos
SUP_ROW = {}


def build_supuestos(wb):
    ws = wb.create_sheet("Supuestos")
    ws["A1"] = "Supuestos y listas · no hace falta tocar esta hoja en la demo"
    ws["A1"].font = Font(bold=True, size=14)
    ws["A2"] = "Qué datos y palancas aplican a cada ICP, y valores orientativos. Todos los orientativos son SUPUESTOS sin validar con clientes."
    ws["A2"].font = MUTED
    hdr = 4
    ws.cell(hdr, 1, "ID"); ws.cell(hdr, 2, "Concepto")
    for i, icp in enumerate(ICPS):
        ws.cell(hdr, 3 + i, icp)
        ws.cell(hdr, 7 + i, icp)
    ws.cell(hdr - 1, 3, "¿Aplica a este ICP?")
    ws.cell(hdr - 1, 7, "Valor orientativo (supuesto)")
    for c in range(1, 10):
        ws.cell(hdr, c).font = BOLD
        ws.cell(hdr, c).fill = F_HDR
    ws.cell(hdr - 1, 3).font = BOLD
    ws.cell(hdr - 1, 7).font = BOLD
    r = hdr + 1
    for d in DATA:
        did, label, unit, fmt, ap, orient, note = d
        ws.cell(r, 1, did); ws.cell(r, 2, f"{label} ({unit})")
        for i in range(3):
            ws.cell(r, 3 + i, ap[i])
            c = ws.cell(r, 7 + i, orient[i])
            if orient[i] != NA:
                c.number_format = FMT[fmt]
        SUP_ROW[did] = r
        r += 1
    for lv in LEVERS:
        lid, label, *_rest = lv
        ap = lv[9]
        ws.cell(r, 1, lid); ws.cell(r, 2, label)
        for i in range(3):
            ws.cell(r, 3 + i, ap[i])
        SUP_ROW[lid] = r
        r += 1
    SUP_ROW["_hdr"] = hdr

    r += 2
    ws.cell(r, 1, "Reglas de Humara usadas en la hoja").font = Font(bold=True, size=12); r += 1
    rules = [
        ("Precio", "Por empresa y año (Design). Usuarios y proyectos ilimitados."),
        ("Regla de precio (MVP)", "15 % del valor firmado en escenario prudente, con suelo de 20.000 €. Se cambia en la sección 4 de cada caso."),
        ("Descuentos", "Comercial (AE) hasta 10 %; director comercial hasta 20 %; más, con el CEO (Revenue OS, 28-9-2026)."),
        ("Piloto", "Hasta 3 semanas, con criterio de éxito firmado antes de empezar (Revenue OS)."),
        ("Escenarios", "Prudente 30 %, medio 50 %, alto 70 % de horas. El 70 % es el techo que publica Humara («hasta»), nunca la base."),
        ("Horas", "Hora liberada ≠ euro: solo es dinero si el cliente contrata o subcontrata menos, o la usa para ofertar más."),
        ("Coste por hora", "60 €/h es una hipótesis. Referencia INE: coste laboral medio de toda la economía 26,18 €/h efectiva (2T 2026)."),
    ]
    for k, v in rules:
        ws.cell(r, 1, k).font = BOLD
        ws.cell(r, 2, v)
        r += 1
    ws.column_dimensions["A"].width = 22
    ws.column_dimensions["B"].width = 60
    for col in "CDEGHI":
        ws.column_dimensions[col].width = 20
    ws.column_dimensions["F"].width = 3
    return ws


# ---------------------------------------------------------------- Caso
def sec(ws, r, text):
    for c in range(1, 16):
        ws.cell(r, c).fill = F_SEC
    ws.cell(r, 1, text).font = WHITE_B
    ws.row_dimensions[r].height = 22


def hdr_row(ws, r, cols):
    for col, text in cols.items():
        c = ws[f"{col}{r}"]
        c.value = text
        c.font = BOLD
        c.fill = F_HDR
        c.alignment = Alignment(wrap_text=True, vertical="center")
        c.border = BOX


def inp(c, fmt=None):
    c.fill = F_IN
    c.border = BOX
    if fmt:
        c.number_format = fmt


def out(c, fmt=None, bold=False):
    c.border = BOX
    if fmt:
        c.number_format = fmt
    if bold:
        c.font = BOLD


def build_case(wb, name, ex=None, strategy=False):
    ex = ex or {}
    ws = wb.create_sheet(name)
    widths = {"A": 6, "B": 46, "C": 12, "D": 24, "E": 14, "F": 14, "G": 14, "H": 14, "I": 14,
              "J": 14, "K": 10, "L": 10, "M": 9, "N": 30, "O": 60}
    for k, v in widths.items():
        ws.column_dimensions[k].width = v
    dv_icp = DataValidation(type="list", formula1='"' + ",".join(ICPS) + '"', allow_blank=True)
    dv_src = DataValidation(type="list", formula1='"Cliente,Humara,Dato público,Supuesto"', allow_blank=True)
    dv_yn = DataValidation(type="list", formula1='"Sí,No"', allow_blank=True)
    dv_tipo = DataValidation(type="list", formula1='"Suelo,Fijo + %"', allow_blank=True)
    for dv in (dv_icp, dv_src, dv_yn, dv_tipo):
        ws.add_data_validation(dv)

    ws["A1"] = "Caso de valor · Humara Design"
    ws["A1"].font = Font(bold=True, size=18)
    ws["A2"] = ("MVP para rellenar en la demo con el cliente. Celdas amarillas = se escriben; el resto se calcula. "
                "Duplica la pestaña «Caso (plantilla)» para cada cliente.")
    ws["A2"].font = MUTED

    # 1 · Cliente
    r = 4
    sec(ws, r, "1 · Cliente"); r += 1
    cli = {}
    for key, label, val in [("cliente", "Cliente", ex.get("cliente")),
                            ("icp", "Tipo de cliente (ICP)", ex.get("icp")),
                            ("persona", "Con quién se rellena (nombre y cargo)", ex.get("persona")),
                            ("fecha", "Fecha", ex.get("fecha")),
                            ("ae", "Responsable de Humara (AE)", ex.get("ae"))]:
        ws[f"B{r}"] = label
        c = ws[f"D{r}"]
        c.value = val
        inp(c)
        cli[key] = f"$D${r}"
        if key == "icp":
            dv_icp.add(c)
            ws[f"E{r}"] = "Elige el ICP: las filas que no aplican se ven en gris y no suman."
            ws[f"E{r}"].font = MUTED
        r += 1
    ICP = cli["icp"]
    sup_h = SUP_ROW["_hdr"]

    def aplica_f(item_id):
        sr = SUP_ROW[item_id]
        return (f'=IF({ICP}="","Sí",IFERROR(INDEX(Supuestos!$C${sr}:$E${sr},'
                f'MATCH({ICP},Supuestos!$C${sup_h}:$E${sup_h},0)),"Sí"))')

    # 2 · Datos del cliente
    r += 1
    sec(ws, r, "2 · Datos del cliente (situación de hoy)"); r += 1
    hdr_row(ws, r, {"A": "ID", "B": "Dato", "C": "Unidad", "D": "Valor del cliente",
                    "E": "Orientativo (supuesto)", "F": "Origen del dato", "G": "¿Aplica?", "H": "Nota"})
    ws.row_dimensions[r].height = 30
    r += 1
    D = {}
    data_first = r
    for d in DATA:
        did, label, unit, fmt, ap, orient, note = d
        sr = SUP_ROW[did]
        ws[f"A{r}"] = did
        ws[f"B{r}"] = label
        ws[f"C{r}"] = unit
        c = ws[f"D{r}"]
        c.value = ex.get(did)
        inp(c, FMT[fmt])
        e = ws[f"E{r}"]
        e.value = (f'=IF({ICP}="","",IFERROR(INDEX(Supuestos!$G${sr}:$I${sr},'
                   f'MATCH({ICP},Supuestos!$G${sup_h}:$I${sup_h},0)),""))')
        out(e, FMT[fmt])
        e.font = Font(color="666666")
        f = ws[f"F{r}"]
        f.value = ex.get("src_" + did, "Cliente" if ex.get(did) is not None and ex else None)
        inp(f)
        dv_src.add(f)
        g = ws[f"G{r}"]
        g.value = aplica_f(did)
        out(g)
        ws[f"H{r}"] = ex.get("nota_" + did, note)
        ws[f"H{r}"].font = MUTED
        D[did] = f"$D${r}"
        D["ap_" + did] = f"$G${r}"
        r += 1
    data_last = r - 1
    ws.conditional_formatting.add(
        f"A{data_first}:O{data_last}",
        FormulaRule(formula=[f'$G{data_first}="No"'], fill=F_GREY, font=Font(color="AAAAAA")))

    # 3 · Palancas
    r += 1
    sec(ws, r, "3 · Palancas de valor (mejora acordada con el cliente en cada escenario)"); r += 1
    hdr_row(ws, r, {"A": "ID", "B": "Palanca", "C": "Tipo de valor", "D": "Mejora medida en…",
                    "E": "Mejora prudente", "F": "Mejora media", "G": "Mejora alta",
                    "H": "€/año prudente", "I": "€/año medio", "J": "€/año alto",
                    "K": "¿En el total?", "L": "¿Se firma?", "M": "¿Aplica?",
                    "N": "Indicador para medirlo", "O": "Cómo se calcula"})
    ws.row_dimensions[r].height = 32
    r += 1
    lev_first = r
    LROW = {lv[0]: lev_first + i for i, lv in enumerate(LEVERS)}
    lev_last = lev_first + len(LEVERS) - 1
    aux = lev_last + 3  # filas auxiliares
    X = {"horas_tocables": f"$E${aux + 1}", "horas_lib": [f"${c}${aux + 2}" for c in MCOL],
         "pct_ofertar": f"$E${aux + 3}", "proy_obra": f"$E${aux + 4}", "toneladas": f"$E${aux + 5}"}

    for lv in LEVERS:
        lid, label, tipo, unidad, fmt, mej, en_total, indicador, como, ap = lv
        r = LROW[lid]
        ws[f"A{r}"] = lid
        ws[f"B{r}"] = label
        ws[f"C{r}"] = tipo
        ws[f"D{r}"] = unidad
        ws[f"D{r}"].alignment = WRAP
        for i in range(3):
            m = ws[f"{MCOL[i]}{r}"]
            if mej is None:  # L3: ofertas extra calculadas
                hl = X["horas_lib"][i]
                l1m = f"${MCOL[i]}${LROW['L1']}"
                m.value = f"=IFERROR({hl}*{X['pct_ofertar']}/({D['D2']}*(1-{D['D4']}*{l1m})),0)"
                out(m, FMT[fmt])
            else:
                m.value = ex.get(f"m_{lid}", mej)[i] if ex.get(f"m_{lid}") else mej[i]
                inp(m, FMT[fmt])
        ap_ref = f"$M${r}"
        for i in range(3):
            mc = f"{MCOL[i]}{r}"
            if lid == "L1":
                body = f"{X['horas_lib'][i]}*(1-{X['pct_ofertar']})*{D['D3']}"
            elif lid == "L2":
                body = f"{D['D1']}*{D['D5']}*{mc}"
            elif lid == "L3":
                body = f"{mc}*({D['D6']}*{D['D7']}-{D['D5']})"
            elif lid == "L4":
                body = f"{D['D1']}*{mc}*{D['D7']}"
            elif lid == "L5":
                body = f"{X['proy_obra']}*{D['D8']}*{D['D9']}*{mc}"
            elif lid == "L6":
                body = f"{X['proy_obra']}*{D['D8']}*{mc}"
            elif lid == "O1":
                body = f"{X['toneladas']}*{mc}*({D['D13']}+{D['D14']})"
            elif lid == "O2":
                body = f"{X['toneladas']}*{mc}*{D['D15']}"
            elif lid == "O3":
                body = f"{X['toneladas']}*{D['D16']}*{mc}"
            v = ws[f"{VCOL[i]}{r}"]
            v.value = f'=IF({ap_ref}="Sí",IFERROR({body},0),0)'
            out(v, FMT["eur"])
        k = ws[f"K{r}"]; k.value = ex.get(f"tot_{lid}", en_total); inp(k); dv_yn.add(k)
        l = ws[f"L{r}"]; l.value = ex.get(f"firma_{lid}", N); inp(l); dv_yn.add(l)
        m = ws[f"M{r}"]; m.value = aplica_f(lid); out(m)
        ws[f"N{r}"] = indicador
        ws[f"N{r}"].alignment = WRAP
        ws[f"O{r}"] = como
        ws[f"O{r}"].alignment = WRAP
        ws[f"O{r}"].font = Font(size=9, color="444444")
        ws.row_dimensions[r].height = 42
    ws.conditional_formatting.add(
        f"A{lev_first}:O{lev_last}",
        FormulaRule(formula=[f'$M{lev_first}="No"'], fill=F_GREY, font=Font(color="AAAAAA")))
    ws[f"B{lev_last + 1}"] = ("Mejoras por defecto = supuestos (escenario alto = techo publicado por Humara). "
                              "Cámbialas con el cliente: el precio sale solo de las palancas firmadas, en escenario prudente.")
    ws[f"B{lev_last + 1}"].font = MUTED

    # auxiliares
    r = aux
    ws[f"B{r}"] = "Cálculos auxiliares (no tocar)"
    ws[f"B{r}"].font = Font(bold=True, color="666666")
    ws[f"B{r + 1}"] = "Horas al año que toca Design (D1 × D2 × D4)"
    ws[f"E{r + 1}"] = f"=IFERROR({D['D1']}*{D['D2']}*{D['D4']},0)"
    out(ws[f"E{r + 1}"], FMT["h"])
    ws[f"B{r + 2}"] = "Horas liberadas al año (por escenario)"
    for i in range(3):
        c = ws[f"{MCOL[i]}{r + 2}"]
        c.value = f"={X['horas_tocables']}*${MCOL[i]}${LROW['L1']}"
        out(c, FMT["h"])
    ws[f"B{r + 3}"] = "% de horas liberadas que va a más ofertas (0 si no aplica)"
    ws[f"E{r + 3}"] = f'=IF({D["ap_D17"]}="Sí",N({D["D17"]}),0)'
    out(ws[f"E{r + 3}"], FMT["pct"])
    ws[f"B{r + 4}"] = "Proyectos que llegan a obra al año"
    ws[f"E{r + 4}"] = f'=IF({ICP}="Operador multiplanta",N({D["D10"]}),IFERROR({D["D1"]}*{D["D6"]},0))'
    out(ws[f"E{r + 4}"], FMT["dec"])
    ws[f"B{r + 5}"] = "Toneladas al año, todas las plantas (D11 × D12)"
    ws[f"E{r + 5}"] = f"=IFERROR({D['D11']}*{D['D12']},0)"
    out(ws[f"E{r + 5}"], FMT["int"])
    for rr in range(r + 1, r + 6):
        ws[f"B{rr}"].font = Font(color="666666")

    VR = {i: f"${VCOL[i]}${lev_first}:${VCOL[i]}${lev_last}" for i in range(3)}
    KR = f"$K${lev_first}:$K${lev_last}"
    LR = f"$L${lev_first}:$L${lev_last}"
    MR = f"$M${lev_first}:$M${lev_last}"
    CR = f"$C${lev_first}:$C${lev_last}"

    # 4 · Precio
    r = aux + 7
    sec(ws, r, "4 · Precio basado en valor (por empresa y año)"); r += 1
    P = {}
    rows = [
        ("vf", "Valor firmado al año, escenario prudente", f'=SUMPRODUCT(({LR}="Sí")*({MR}="Sí")*{VR[0]})', "eur", False),
        ("pct", "Parte del valor para Humara", ex.get("p_pct", 0.15), "pct", True),
        ("pv", "Precio según valor", None, "eur", False),
        ("suelo", "Suelo de precio", ex.get("p_suelo", 20000), "eur", True),
        ("techo", "Techo de precio (opcional, vacío = sin techo)", ex.get("p_techo"), "eur", True),
        ("lista", "Precio de lista propuesto", None, "eur", False),
        ("dto", "Descuento", ex.get("p_dto", 0), "pct", True),
        ("aviso", "¿Quién aprueba el descuento?", None, None, False),
        ("neto", "Precio neto anual (licencia)", None, "eur", False),
        ("mult", "Por cada € de licencia, valor firmado que recibe el cliente", None, "x", False),
    ]
    for key, label, val, fmt, is_in in rows:
        P[key] = f"$E${r}"
        ws[f"B{r}"] = label
        r += 1
    formulas = {
        "pv": f"={P['vf']}*{P['pct']}",
        "lista": f'=IF({P["techo"]}="",MAX({P["suelo"]},{P["pv"]}),MIN({P["techo"]},MAX({P["suelo"]},{P["pv"]})))',
        "aviso": f'=IF({P["dto"]}>0.2,"Necesita al CEO",IF({P["dto"]}>0.1,"Necesita al director comercial","Dentro del margen del AE"))',
        "neto": f"={P['lista']}*(1-{P['dto']})",
        "mult": f"=IFERROR({P['vf']}/{P['neto']},0)",
    }
    for key, label, val, fmt, is_in in rows:
        c = ws[P[key].replace("$", "")]
        if is_in:
            c.value = val
            inp(c, FMT[fmt] if fmt else None)
        else:
            c.value = val if val is not None else formulas[key]
            out(c, FMT[fmt] if fmt else None, bold=key in ("lista", "neto"))
    ws[P["lista"].replace("$", "")].fill = F_KEY
    ws[P["neto"].replace("$", "")].fill = F_KEY
    ws[f"F{r - 10}"] = "Marca «¿Se firma? = Sí» en las palancas acordadas. Sin palancas firmadas, el precio es el suelo."
    ws[f"F{r - 10}"].font = MUTED

    # inversión
    r += 1
    sec(ws, r, "5 · Inversión del cliente"); r += 1
    I = {}
    ws[f"B{r}"] = "Licencia anual (precio neto)"; I["lic"] = f"$E${r}"
    ws[f"E{r}"] = f"={P['neto']}"; out(ws[f"E{r}"], FMT["eur"]); r += 1
    ws[f"B{r}"] = "Horas de adopción (formación y primeras ofertas)"; I["h"] = f"$E${r}"
    ws[f"E{r}"] = ex.get("i_horas", 80); inp(ws[f"E{r}"], FMT["h"]); r += 1
    ws[f"B{r}"] = "Coste de adopción (horas × coste por hora)"; I["ad"] = f"$E${r}"
    ws[f"E{r}"] = f"=IFERROR({I['h']}*{D['D3']},0)"; out(ws[f"E{r}"], FMT["eur"]); r += 1
    ws[f"B{r}"] = "Coste total del año 1"; I["c1"] = f"$E${r}"
    ws[f"E{r}"] = f"={I['lic']}+{I['ad']}"; out(ws[f"E{r}"], FMT["eur"], bold=True); r += 1

    # 6 · Comparar modelos de precio
    r += 1
    sec(ws, r, "6 · Comparar modelos de precio (sobre el valor firmado prudente)"); r += 1
    hdr_row(ws, r, {"B": "Modelo", "C": "Tipo", "D": "Fijo o suelo (€)", "E": "% del valor",
                    "F": "Precio anual", "G": "Múltiplo valor ÷ precio", "H": "ROI año 1 del cliente",
                    "I": "Plazo de recuperación"})
    ws.row_dimensions[r].height = 32
    r += 1
    CMP = {}
    vf = P["vf"]
    for key, label, tipo, fijo, pct in [
            ("A", "A · Regla actual", "Suelo", ex.get("cmp_A", (20000, 0.15))[0], ex.get("cmp_A", (20000, 0.15))[1]),
            ("B", "B · Suelo más alto y 20 %", "Suelo", 25000, 0.20),
            ("C", "C · Fee fijo + 20 % del valor", "Fijo + %", 25000, 0.20)]:
        ws[f"B{r}"] = label
        c = ws[f"C{r}"]; c.value = tipo; inp(c)
        dv_tipo.add(c)
        d = ws[f"D{r}"]; d.value = fijo; inp(d, FMT["eur"])
        e = ws[f"E{r}"]; e.value = pct; inp(e, FMT["pct"])
        f = ws[f"F{r}"]
        f.value = f'=IF(C{r}="Fijo + %",D{r}+E{r}*{vf},MAX(D{r},E{r}*{vf}))'
        out(f, FMT["eur"], bold=True); f.fill = F_KEY
        g = ws[f"G{r}"]; g.value = f"=IFERROR({vf}/F{r},0)"; out(g, FMT["x"])
        h = ws[f"H{r}"]; h.value = f"=IFERROR(({vf}-F{r}-{I['ad']})/(F{r}+{I['ad']}),0)"; out(h, FMT["pct"])
        i_ = ws[f"I{r}"]
        i_.value = f'=IF({vf}>0,(F{r}+{I["ad"]})/({vf}/12),"No se recupera")'
        out(i_, FMT["mes"])
        CMP[key] = f"$F${r}"
        CMP[key + "_mult"] = f"$G${r}"
        CMP[key + "_roi"] = f"$H${r}"
        r += 1
    ws[f"B{r}"] = ("«Suelo»: se cobra lo mayor entre el suelo y el % del valor. «Fijo + %»: se suman. "
                   "El precio que usan los resultados de abajo es el de la sección 4 (modelo A).")
    ws[f"B{r}"].font = MUTED
    r += 1
    CMP["pct15"] = f"=0.15*{vf}"
    CMP["pct20"] = f"=0.2*{vf}"

    ST = {}
    nsec = 7
    if strategy:
        r += 1
        sec(ws, r, "7 · Estrategia de precio: entrar fácil, cobrar lo medido"); r += 1
        ws[f"B{r}"] = ("Piloto pagado (se descuenta del año 1) → año 1 con suelo → renovación según el valor medido por el CSM. "
                       "Regla: el valor firmado debe ser al menos N veces el precio del año 1.")
        ws[f"B{r}"].font = MUTED
        r += 1

        def srow(key, label, val, fmt, is_in, note="", bold=False, key_fill=False):
            nonlocal r
            ws[f"B{r}"] = label
            if bold:
                ws[f"B{r}"].font = BOLD
            c = ws[f"E{r}"]
            c.value = val
            if is_in:
                inp(c, FMT[fmt] if fmt else None)
            else:
                out(c, FMT[fmt] if fmt else None, bold=bold)
            if key_fill:
                c.fill = F_KEY
            ws[f"F{r}"] = note
            ws[f"F{r}"].font = MUTED
            ST[key] = f"$E${r}"
            r += 1

        ws[f"B{r}"] = "Piloto (hasta 3 semanas)"; ws[f"B{r}"].font = Font(bold=True, color="0F6B5A"); r += 1
        srow("piloto", "Precio del piloto", ex.get("s_piloto", 5000), "eur", True,
             "Lo paga al empezar. Si firma, se descuenta del año 1; si no, Humara se lo queda.")
        ws[f"B{r}"] = "Año 1"; ws[f"B{r}"].font = Font(bold=True, color="0F6B5A"); r += 1
        srow("s1", "Suelo del año 1", ex.get("s_suelo", 25000), "eur", True)
        srow("p1", "% del valor firmado prudente", ex.get("s_pct1", 0.20), "pct", True)
        srow("y1", "Precio del año 1", f"=MAX({ST['s1']},{ST['p1']}*{vf})", "eur", False,
             "El mayor entre el suelo y el % del valor firmado.", bold=True, key_fill=True)
        srow("y1cash", "   · a pagar tras descontar el piloto", f"=MAX(0,{ST['y1']}-{ST['piloto']})", "eur", False)
        srow("regla", "Regla: valor firmado ÷ precio del año 1 de al menos", ex.get("s_regla", 5), "x", True)
        srow("m1", "Valor firmado ÷ precio del año 1", f"=IFERROR({vf}/{ST['y1']},0)", "x", False)
        srow("ok", "¿Cumple la regla?",
             f'=IF({ST["m1"]}>={ST["regla"]},"Cumple","No cumple: firma otra palanca o baja el precio")', None, False,
             bold=True)
        srow("pmax", "Precio máximo del año 1 que cumple la regla", f"=IFERROR({vf}/{ST['regla']},0)", "eur", False,
             "Si queda por debajo del suelo, el valor firmado es poco para este precio.")
        ws[f"B{r}"] = "Año 2 (renovación)"; ws[f"B{r}"].font = Font(bold=True, color="0F6B5A"); r += 1
        srow("med", "Valor medido por el CSM al final del año 1", ex.get("s_medido", f"={vf}"), "eur", True,
             "Por defecto = valor firmado. Escribe aquí lo que se mida de verdad.")
        srow("cumpl", "% de la promesa cumplida", f"=IFERROR({ST['med']}/{vf},0)", "pct", False)
        srow("f2", "Fijo del año 2", ex.get("s_fijo2", 25000), "eur", True)
        srow("p2", "% del valor medido", ex.get("s_pct2", 0.20), "pct", True)
        srow("t2", "Techo del año 2 (vacío = sin techo)", ex.get("s_techo2"), "eur", True)
        srow("y2", "Precio del año 2",
             (f'=IF({ST["med"]}>={vf},IF({ST["t2"]}="",{ST["f2"]}+{ST["p2"]}*{ST["med"]},'
              f'MIN({ST["t2"]},{ST["f2"]}+{ST["p2"]}*{ST["med"]})),{ST["y1"]})'), "eur", False,
             "Si se cumple la promesa: fijo + % del valor medido. Si no: se renueva al precio del año 1.",
             bold=True, key_fill=True)
        srow("m2", "Valor medido ÷ precio del año 2", f"=IFERROR({ST['med']}/{ST['y2']},0)", "x", False)
        srow("tot3", "Cobro total en 3 años (año 3 = año 2)", f"={ST['y1']}+2*{ST['y2']}", "eur", False,
             "El piloto ya va dentro del año 1.", bold=True)
        nsec = 8

    # 7 · Resultados
    r += 1
    sec(ws, r, f"{nsec} · Resultados"); r += 1
    hdr_row(ws, r, {"B": "Ratio", "E": "Prudente", "F": "Medio", "G": "Alto", "H": "Cómo leerlo"})
    r += 1
    R = {}

    def res(key, label, f_by_i, fmt, note="", bold=False, key_fill=False):
        nonlocal r
        ws[f"B{r}"] = label
        if bold:
            ws[f"B{r}"].font = BOLD
        R[key] = [f"${MCOL[i]}${r}" for i in range(3)]
        for i in range(3):
            c = ws[f"{MCOL[i]}{r}"]
            c.value = f_by_i(i)
            out(c, FMT[fmt] if fmt else None, bold=bold)
            if key_fill:
                c.fill = F_KEY
        ws[f"H{r}"] = note
        ws[f"H{r}"].font = MUTED
        r += 1

    res("tot", "Valor total al año (palancas en el total)",
        lambda i: f'=SUMPRODUCT(({KR}="Sí")*({MR}="Sí")*{VR[i]})', "eur",
        "Todo lo que aplica a este ICP y cuenta en el total.", bold=True)
    for tipo, nota in [("Ahorro", "Euros que el cliente deja de pagar."),
                       ("Capacidad", "Horas liberadas: dinero solo si contrata o subcontrata menos."),
                       ("Crecimiento", "Más contratos, más recuperación, más disponibilidad: lo menos probado.")]:
        res("t_" + tipo, f"   · de ello, {tipo}",
            lambda i, t=tipo: f'=SUMPRODUCT(({KR}="Sí")*({MR}="Sí")*({CR}="{t}")*{VR[i]})', "eur", nota)
    res("vf", "Valor firmado al año", lambda i: f'=SUMPRODUCT(({LR}="Sí")*({MR}="Sí")*{VR[i]})', "eur",
        "Solo las palancas con «¿Se firma? = Sí». Es la promesa al cliente.", bold=True, key_fill=True)
    res("c1", "Coste del año 1 (licencia + adopción)", lambda i: f"={I['c1']}", "eur")
    res("neto1", "Neto del año 1 (valor firmado − coste)", lambda i: f"={R['vf'][i]}-{R['c1'][i]}", "eur")
    res("roi", "ROI del año 1", lambda i: f"=IFERROR({R['neto1'][i]}/{R['c1'][i]},0)", "pct",
        "Neto ÷ coste. 300 % = recupera 4 veces lo invertido.", bold=True)
    res("pb", "Plazo de recuperación", lambda i: f'=IF({R["vf"][i]}>0,{R["c1"][i]}/({R["vf"][i]}/12),"No se recupera")',
        "mes", "Meses de valor firmado para pagar el año 1.", bold=True)
    res("v3", "Valor neto a 3 años", lambda i: f"=3*{R['vf'][i]}-{R['c1'][i]}-2*{I['lic']}", "eur",
        "3 años de valor firmado − año 1 − 2 renovaciones de licencia.")
    res("mul", "Múltiplo: valor firmado ÷ licencia", lambda i: f"=IFERROR({R['vf'][i]}/{I['lic']},0)", "x")
    res("heq", "Horas de equilibrio del año 1", lambda i: f"=IFERROR({I['c1']}/{D['D3']},0)", "h",
        "Horas que hay que ahorrar para pagar el año 1.")
    res("heqp", "   · % de las horas que toca Design", lambda i: f"=IFERROR({I['c1']}/{D['D3']}/{X['horas_tocables']},0)",
        "pct", "Si es pequeño, la licencia se paga sola con poco ahorro. Si pasa del 100 %, las horas solas no la pagan.")
    r += 1
    ws[f"B{r}"] = "Indicador principal"; ws[f"B{r}"].font = BOLD; r += 1
    opr = f'{ICP}="Operador multiplanta"'
    hoy_cc = f"({D['D2']}*{D['D3']}+{D['D5']})/{D['D6']}"
    res("cc_hoy", "Licitar · Coste por contrato ganado hoy",
        lambda i: f'=IF({opr},"No aplica",IFERROR({hoy_cc},0))', "eur",
        "(horas × €/h + gasto externo) ÷ tasa de éxito. Cada contrato ganado paga las ofertas perdidas.")
    res("cc_new", "Licitar · Coste por contrato ganado con Design",
        lambda i: (f'=IF({opr},"No aplica",IFERROR(({D["D2"]}*{D["D3"]}*(1-{D["D4"]}*${MCOL[i]}${LROW["L1"]})'
                   f'+{D["D5"]}*(1-${MCOL[i]}${LROW["L2"]}))/({D["D6"]}+${MCOL[i]}${LROW["L4"]}),0))'), "eur",
        "Con las mejoras de L1, L2 y L4 del escenario.", bold=True)
    res("mt_hoy", "Operar · Margen por tonelada hoy",
        lambda i: f'=IF({opr},N({D["D15"]}),"No aplica")', "eur")
    res("mt_new", "Operar · Margen por tonelada con Design",
        lambda i: (f'=IF({opr},IFERROR({D["D15"]}+(${VCOL[i]}${LROW["O1"]}+${VCOL[i]}${LROW["O2"]}+${VCOL[i]}${LROW["O3"]})'
                   f'/{X["toneladas"]},0),"No aplica")'), "eur",
        "Con las mejoras de O1, O2 y O3 del escenario.", bold=True)
    for key in ("cc_hoy", "cc_new", "mt_hoy", "mt_new"):
        for ref in R[key]:
            ws[ref.replace("$", "")].number_format = '#,##0 "€";-#,##0 "€";0 "€";@'
    ws[R["mt_hoy"][0].replace("$", "")].number_format = '#,##0.00 "€/t";-#,##0.00 "€/t";0 "€/t";@'
    for ref in R["mt_hoy"] + R["mt_new"]:
        ws[ref.replace("$", "")].number_format = '#,##0.00 "€/t";-#,##0.00 "€/t";0 "€/t";@'

    # 7 · Promesa de valor para CSM
    r += 1
    sec(ws, r, f"{nsec + 1} · Promesa de valor acordada (se entrega al Customer Success Manager)"); r += 1
    hdr_row(ws, r, {"B": "Palanca firmada", "C": "Línea base (hoy)", "D": "Objetivo", "E": "Fecha de medición",
                    "F": "Quién mide (cliente)", "G": "Responsable Humara", "H": "€/año comprometidos (prudente)",
                    "I": "Indicador"})
    ws.row_dimensions[r].height = 32
    r += 1
    dv_lev = DataValidation(type="list", formula1=f"=$B${lev_first}:$B${lev_last}", allow_blank=True)
    ws.add_data_validation(dv_lev)
    promesas = ex.get("promesas", [])
    for k in range(3):
        pr = promesas[k] if k < len(promesas) else {}
        b = ws[f"B{r}"]; b.value = pr.get("palanca"); inp(b); dv_lev.add(b)
        for col, key in (("C", "base"), ("D", "obj"), ("E", "fecha"), ("F", "quien"), ("G", "csm")):
            c = ws[f"{col}{r}"]; c.value = pr.get(key); inp(c)
        h = ws[f"H{r}"]
        h.value = f'=IF(B{r}="","",IFERROR(INDEX($H${lev_first}:$H${lev_last},MATCH(B{r},$B${lev_first}:$B${lev_last},0)),""))'
        out(h, FMT["eur"])
        i_ = ws[f"I{r}"]
        i_.value = f'=IF(B{r}="","",IFERROR(INDEX($N${lev_first}:$N${lev_last},MATCH(B{r},$B${lev_first}:$B${lev_last},0)),""))'
        out(i_)
        r += 1
    r += 1
    for key, label in (("piloto", "Piloto (hasta 3 semanas): qué se prueba"),
                       ("criterio", "Criterio de éxito del piloto (firmado antes de empezar)"),
                       ("firma", "Acordado por (nombre, cargo y fecha)")):
        ws[f"B{r}"] = label
        c = ws[f"C{r}"]; c.value = ex.get(key); inp(c)
        for col in "DEFGHIJ":
            inp(ws[f"{col}{r}"])
        r += 1
    ws.sheet_view.zoomScale = 90
    ws.freeze_panes = "C4"
    return {"ws": ws, "P": P, "R": R, "CMP": CMP, "I": I, "ST": ST, "icp": ICP, "cliente": cli["cliente"]}


def build_howto(wb):
    ws = wb.active
    ws.title = "Cómo usar"
    lines = [
        ("Caso de valor · Humara Design (MVP)", "title"),
        ("Para qué sirve: medir con el cliente, durante la demo, cuánto valor le da Design; poner el precio según ese valor; "
         "y dejar por escrito la promesa que seguirá el Customer Success Manager.", ""),
        ("", ""),
        ("Pasos en la demo (10-15 minutos)", "h"),
        ("1. Duplica la pestaña «Caso (plantilla)» y ponle el nombre del cliente.", ""),
        ("2. Sección 1: elige el ICP. Las filas que no aplican se ponen en gris y no suman.", ""),
        ("3. Sección 2: escribe los datos del cliente en las celdas amarillas. Si no los sabe, usa el orientativo y marca «Origen = Supuesto».", ""),
        ("4. Pregunta qué hará con las horas liberadas (D17): ¿más ofertas o menos horas? Así no se cuenta dos veces.", ""),
        ("5. Sección 3: revisa con él las mejoras de cada escenario. El alto es el techo que publica Humara, nunca la base.", ""),
        ("6. Acordad 2 o 3 palancas y marca «¿Se firma? = Sí». El precio sale solo de ellas, en escenario prudente.", ""),
        ("7. Secciones 4 a 7: lee el precio, compara modelos de precio (actual, suelo de 25.000 € + 20 %, fijo de 25.000 € + 20 %), el ROI, el plazo de recuperación y el indicador principal.", ""),
        ("8. Sección 8: deja escrita la promesa (línea base, objetivo, fecha, quién mide) y el piloto. Se entrega al CSM.", ""),
        ("", ""),
        ("Los tres ICP", "h"),
        ("Integrador / OEM llave en mano: Design para ofertar más, más rápido y ganar más. Indicador: coste por contrato ganado.", ""),
        ("Ingeniería / EPC: las mismas palancas; cambian los valores orientativos. Indicador: coste por contrato ganado.", ""),
        ("Operador multiplanta: Design como gemelo digital estático para estudiar renovaciones y escenarios de su planta. Indicador: margen por tonelada.", ""),
        ("", ""),
        ("Reglas", "h"),
        ("Los números son del cliente. Las cifras de la web («hasta 70 %», «15 % de CapEx») son techos, no medias.", ""),
        ("Hora liberada ≠ euro: solo es dinero si el cliente contrata o subcontrata menos, o la usa para ofertar más.", ""),
        ("Tres tipos de valor, siempre por separado: Ahorro (euros que deja de pagar), Capacidad (horas), Crecimiento (más contratos, recuperación, disponibilidad).", ""),
        ("CapEx más ajustado (L6) queda fuera del total por defecto: es la cifra más grande y la menos probada.", ""),
        ("Precio: 15 % del valor firmado prudente, suelo de 20.000 €, por empresa y año. Descuento: AE hasta 10 %, director comercial hasta 20 %.", ""),
        ("", ""),
        ("Pestañas", "h"),
        ("Caso (plantilla): vacía, para duplicar.", ""),
        ("Ejemplo Licitar e Ejemplo Operar: clientes ficticios para ver la hoja funcionando.", ""),
        ("Supuestos: qué aplica a cada ICP, valores orientativos y reglas. No hace falta tocarla en la demo.", ""),
        ("", ""),
        ("Pendiente de validar al llegar a Humara", "h"),
        ("Tasa de cierre actual (8 %) y precio medio (< 20.000 €): de una reunión con Humara, sin documento.", ""),
        ("Datos reales de clientes: ofertas al año, horas por oferta, coste por hora, tasa de éxito, margen por contrato.", ""),
        ("Mejoras reales medidas en clientes o pilotos, para sustituir los porcentajes supuestos.", ""),
        ("Regla de precio: si el 15 % y el suelo de 20.000 € se mantienen.", ""),
        ("Valores orientativos de la hoja Supuestos: todos son hipótesis para practicar.", ""),
    ]
    for i, (t, kind) in enumerate(lines, start=1):
        c = ws.cell(i, 1, t)
        if kind == "title":
            c.font = Font(bold=True, size=18)
        elif kind == "h":
            c.font = Font(bold=True, size=12, color="0F6B5A")
        c.alignment = Alignment(wrap_text=True, vertical="top")
    ws.column_dimensions["A"].width = 130


