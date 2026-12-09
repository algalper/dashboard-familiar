import sys
from lib import *
from make2 import CASO1, CASO2, CASO3, build_fuentes

CASES = [("Caso 1 · Integrador", CASO1), ("Caso 2 · Ingeniería", CASO2), ("Caso 3 · Operador", CASO3)]


def q(name):
    return "'" + name + "'!"


def build_howto3(wb):
    ws = wb.active
    ws.title = "Cómo usar"
    lines = [
        ("Caso de valor · Humara Design · v3", "title"),
        ("Novedad de la v3: la estrategia de precio «entrar fácil, cobrar lo medido» (sección 7 de cada caso) "
         "y la pestaña «Embudo 30 %», que calcula la tasa de cierre.", ""),
        ("", ""),
        ("La estrategia de precio", "h"),
        ("1. Piloto pagado de hasta 3 semanas (5.000 € por defecto), con criterio de éxito firmado antes. Si firma, se descuenta del año 1.", ""),
        ("2. Año 1: el mayor entre 25.000 € y el 20 % del valor firmado prudente.", ""),
        ("3. Regla: el valor firmado tiene que ser al menos 5 veces el precio del año 1. Si no, se firma otra palanca o se baja el precio.", ""),
        ("4. Año 2: si el CSM mide que se cumplió la promesa, 25.000 € fijos + 20 % del valor medido (con techo opcional). Si no, se renueva al precio del año 1.", ""),
        ("5. Descuentos solo a cambio de algo: contrato de 2 años, cliente de referencia o caso publicable.", ""),
        ("", ""),
        ("Pasos en la demo", "h"),
        ("1. Duplica «Caso (plantilla)» y ponle el nombre del cliente.", ""),
        ("2. Secciones 1 a 3: ICP, datos del cliente (celdas amarillas) y palancas. Marca «¿Se firma? = Sí» en 2 o 3.", ""),
        ("3. Sección 7: mira el precio del año 1 y si cumple la regla de 5 veces.", ""),
        ("4. Sección 9: deja escrita la promesa y el piloto para el CSM.", ""),
        ("5. Al final del año 1, escribe en la sección 7 el valor medido: sale el precio de renovación.", ""),
        ("", ""),
        ("Pestañas", "h"),
        ("Resumen: los 3 casos con la estrategia y los modelos de precio.", ""),
        ("Embudo 30 %: oportunidades → cualificadas → pilotos → contratos, frente a hoy (8 % de cierre).", ""),
        ("Caso 1, 2 y 3: empresas ficticias con datos públicos donde los hay (ver Fuentes).", ""),
        ("Caso (plantilla): vacía, para duplicar.", ""),
        ("Fuentes y Supuestos: de dónde sale cada dato y qué aplica a cada ICP.", ""),
        ("", ""),
        ("Pendiente de validar al llegar a Humara", "h"),
        ("Tasa de cierre (8 %) y precio medio (< 20.000 €): de una reunión con Humara, sin documento.", ""),
        ("Embudo: cuántas oportunidades pasan el filtro ICP, cuántas aceptan un piloto pagado y cuántos pilotos acaban en contrato.", ""),
        ("Si Humara acepta un precio de renovación ligado al valor medido, y quién lo mide.", ""),
        ("Hasta qué importe puede aprobar un director técnico sin pasar por el consejo.", ""),
    ]
    for i, (t, kind) in enumerate(lines, start=1):
        c = ws.cell(i, 1, t)
        if kind == "title":
            c.font = Font(bold=True, size=18)
        elif kind == "h":
            c.font = Font(bold=True, size=12, color="0F6B5A")
        c.alignment = Alignment(wrap_text=True, vertical="top")
    ws.column_dimensions["A"].width = 130


def build_resumen3(wb, cases):
    ws = wb.create_sheet("Resumen", 0)
    ws["A1"] = "¿Cuánto cobrar y cómo? · 3 casos ficticios con datos públicos"
    ws["A1"].font = Font(bold=True, size=18)
    ws["A2"] = ("Empresas ficticias. Tamaños de planta, inversiones, impuestos y costes laborales salen de fuentes públicas; "
                "ofertas al año, tasa de éxito, márgenes y mejoras son supuestos. Todo en € al año, escenario prudente.")
    ws["A2"].font = MUTED
    ws["A2"].alignment = Alignment(wrap_text=True)
    ws.merge_cells("A2:E2")
    ws.row_dimensions[2].height = 45
    for k, v in {"A": 54, "B": 26, "C": 26, "D": 26, "E": 44}.items():
        ws.column_dimensions[k].width = v
    cols = ["B", "C", "D"]
    r = 4
    hdr_row(ws, r, {"A": "", "B": "Caso 1 · Integrador", "C": "Caso 2 · Ingeniería", "D": "Caso 3 · Operador",
                    "E": "Cómo leerlo"})
    r += 1

    def block(title):
        nonlocal r
        for c in "ABCDE":
            ws[f"{c}{r}"].fill = F_HDR
        ws[f"A{r}"] = title
        ws[f"A{r}"].font = BOLD
        r += 1

    def row(label, f, fmt, note="", key=False):
        nonlocal r
        ws[f"A{r}"] = label
        if key:
            ws[f"A{r}"].font = BOLD
        for i, c in enumerate(cases):
            cell = ws[f"{cols[i]}{r}"]
            cell.value = f(c)
            out(cell, FMT[fmt] if fmt else None, bold=key)
            if key:
                cell.fill = F_KEY
            if fmt is None:
                cell.alignment = Alignment(wrap_text=True)
        ws[f"E{r}"] = note
        ws[f"E{r}"].font = MUTED
        r += 1

    S = lambda c, k: f"={q(c['name'])}{c['ref']['ST'][k]}"
    row("Cliente", lambda c: f"={q(c['name'])}{c['ref']['cliente']}", None)
    row("Valor total que encontramos", lambda c: f"={q(c['name'])}{c['ref']['R']['tot'][0]}", "eur",
        "Todas las palancas que aplican, aunque no se firmen.")
    row("Valor firmado (lo que se promete)", lambda c: f"={q(c['name'])}{c['ref']['P']['vf']}", "eur",
        "Solo 2-3 palancas acordadas con el cliente.", key=True)
    block("Estrategia v3: entrar fácil, cobrar lo medido")
    row("Piloto pagado (se descuenta del año 1)", lambda c: S(c, "piloto"), "eur")
    row("Precio del año 1", lambda c: S(c, "y1"), "eur", "El mayor entre 25.000 € y el 20 % del valor firmado.", key=True)
    row("Valor firmado ÷ precio del año 1", lambda c: S(c, "m1"), "x", "La regla pide al menos 5 veces.")
    row("¿Cumple la regla?", lambda c: S(c, "ok"), None)
    row("Precio máximo que cumple la regla", lambda c: S(c, "pmax"), "eur")
    row("Precio del año 2 si se cumple la promesa", lambda c: S(c, "y2"), "eur",
        "25.000 € + 20 % del valor medido (aquí, medido = firmado).", key=True)
    row("Cobro total en 3 años", lambda c: S(c, "tot3"), "eur")
    row("Año 1 frente al precio medio de hoy (20.000 €)", lambda c: f"=IFERROR({q(c['name'])}{c['ref']['ST']['y1']}/20000,0)", "x")
    block("Otros modelos, para comparar")
    row("A · Regla actual: el mayor entre 20.000 € y el 15 %", lambda c: f"={q(c['name'])}{c['ref']['CMP']['A']}", "eur")
    row("C · 25.000 € fijos + 20 % desde el año 1", lambda c: f"={q(c['name'])}{c['ref']['CMP']['C']}", "eur",
        "Cobra más el primer año, pero el cliente recibe solo 2-3,4 veces lo que paga: frena el cierre.")
    row("Valor ÷ precio con C", lambda c: f"={q(c['name'])}{c['ref']['CMP']['C_mult']}", "x")
    r += 1
    ws[f"A{r}"] = "Lectura"
    ws[f"A{r}"].font = BOLD
    r += 1
    for t in ["Casos 1 y 3: el año 1 sube 2-2,6 veces sobre el precio de hoy y cumple la regla de 5 veces.",
              "Caso 2: no cumple la regla; con lo firmado, el precio defendible queda por debajo del suelo. "
              "Usa el piloto para probar los errores en obra y fírmalos antes de dar precio.",
              "El salto grande llega en el año 2, cuando el valor ya está medido."]:
        ws[f"A{r}"] = t
        ws[f"A{r}"].alignment = Alignment(wrap_text=True)
        ws.merge_cells(f"A{r}:E{r}")
        r += 1
    return ws


def build_embudo(wb, cases):
    ws = wb.create_sheet("Embudo 30 %", 1)
    ws["A1"] = "Embudo: ¿cómo se llega a más del 30 % de cierre?"
    ws["A1"].font = Font(bold=True, size=18)
    ws["A2"] = ("Tasa de cierre = % de cualificadas que aceptan el piloto × % de pilotos que acaban en contrato. "
                "Todos los porcentajes del embudo nuevo son hipótesis: hay que medirlos.")
    ws["A2"].font = MUTED
    for k, v in {"A": 58, "B": 18, "C": 60}.items():
        ws.column_dimensions[k].width = v
    E = {}
    r = 4

    def head(t):
        nonlocal r
        r += 1 if r > 4 else 0
        for c in "ABC":
            ws[f"{c}{r}"].fill = F_SEC
        ws[f"A{r}"] = t
        ws[f"A{r}"].font = WHITE_B
        r += 1

    def line(key, label, val, fmt, is_in, note="", bold=False, key_fill=False):
        nonlocal r
        ws[f"A{r}"] = label
        if bold:
            ws[f"A{r}"].font = BOLD
        c = ws[f"B{r}"]
        c.value = val
        if is_in:
            inp(c, FMT[fmt] if fmt else None)
        else:
            out(c, FMT[fmt] if fmt else None, bold=bold)
        if key_fill:
            c.fill = F_KEY
        ws[f"C{r}"] = note
        ws[f"C{r}"].font = MUTED
        E[key] = f"$B${r}"
        r += 1

    avg = lambda k: "=AVERAGE(" + ",".join(f"{q(c['name'])}{c['ref']['ST'][k]}" for c in cases) + ")"
    head("Datos de partida")
    line("opp", "Oportunidades con demo al año", 50, "int", True, "Supuesto. Cámbialo por el dato real de Humara.")
    line("cierre_hoy", "Tasa de cierre actual", 0.08, "pct", True, "Reunión con Humara, sin documento.")
    line("precio_hoy", "Precio medio actual (año 1)", 20000, "eur", True, "«Por debajo de 20.000 €»: se usa el máximo.")
    line("renov_hoy", "Renovación actual", 0.85, "pct", True, "Supuesto.")
    head("Embudo nuevo (hipótesis)")
    line("q", "% de oportunidades que pasan el filtro ICP (55 o más)", 0.6, "pct", True,
         "Las que no pasan no reciben propuesta: se nutren o se descartan.")
    line("a", "% de cualificadas que aceptan el piloto pagado", 0.55, "pct", True)
    line("c", "% de pilotos que acaban en contrato", 0.6, "pct", True, "Criterio de éxito prudente y comprador económico dentro.")
    line("piloto", "Precio del piloto", avg("piloto"), "eur", True, "Media de los 3 casos.")
    line("y1", "Precio medio del año 1", avg("y1"), "eur", True, "Media de los 3 casos (sección 7).")
    line("y2", "Precio medio del año 2", avg("y2"), "eur", True, "Media de los 3 casos si se cumple la promesa.")
    line("renov", "Renovación con la promesa medida", 0.85, "pct", True, "Supuesto.")
    head("Resultado")
    line("cual", "Oportunidades cualificadas", f"={E['opp']}*{E['q']}", "dec", False)
    line("pil", "Pilotos", f"={E['cual']}*{E['a']}", "dec", False)
    line("con", "Contratos nuevos", f"={E['pil']}*{E['c']}", "dec", False, bold=True)
    line("tasa", "Tasa de cierre sobre oportunidades con propuesta (cualificadas)", f"=IFERROR({E['con']}/{E['cual']},0)",
         "pct", False, "Es la que compara con el 8 % de hoy si hoy se hace propuesta a todas.", bold=True, key_fill=True)
    line("ok", "¿Más del 30 %?", f'=IF({E["tasa"]}>0.3,"Sí","No: sube la aceptación del piloto o su conversión")', None, False, bold=True)
    line("tasa_all", "Tasa de cierre sobre todas las oportunidades con demo", f"=IFERROR({E['con']}/{E['opp']},0)", "pct", False)
    line("pil_ing", "Ingresos de pilotos que no firman", f"=({E['pil']}-{E['con']})*{E['piloto']}", "eur", False,
         "Los que firman lo descuentan del año 1.")
    line("arr1", "Ingresos nuevos del año 1", f"={E['con']}*{E['y1']}+{E['pil_ing']}", "eur", False, bold=True, key_fill=True)
    line("arr2", "Ingresos del año 2 de esos clientes", f"={E['con']}*{E['renov']}*{E['y2']}", "eur", False, bold=True)
    head("Hoy, para comparar")
    line("con_hoy", "Contratos nuevos hoy", f"={E['opp']}*{E['cierre_hoy']}", "dec", False)
    line("arr1_hoy", "Ingresos nuevos del año 1 hoy", f"={E['con_hoy']}*{E['precio_hoy']}", "eur", False, bold=True)
    line("arr2_hoy", "Ingresos del año 2 de esos clientes hoy", f"={E['con_hoy']}*{E['renov_hoy']}*{E['precio_hoy']}", "eur", False)
    line("x1", "Ingresos del año 1: nuevo ÷ hoy", f"=IFERROR({E['arr1']}/{E['arr1_hoy']},0)", "x", False, bold=True)
    return ws


if __name__ == "__main__":
    wb = Workbook()
    build_howto3(wb)
    build_supuestos(wb)
    cases = []
    for name, data in CASES:
        cases.append({"name": name, "ref": build_case(wb, name, data, strategy=True)})
    build_case(wb, "Caso (plantilla)", strategy=True)
    build_resumen3(wb, cases)
    build_embudo(wb, cases)
    build_fuentes(wb)
    order = ["Resumen", "Embudo 30 %", "Caso 1 · Integrador", "Caso 2 · Ingeniería", "Caso 3 · Operador",
             "Caso (plantilla)", "Fuentes", "Supuestos", "Cómo usar"]
    wb._sheets = [wb[n] for n in order]
    wb.active = 0
    wb.save(sys.argv[1])
    print("ok", wb.sheetnames)
