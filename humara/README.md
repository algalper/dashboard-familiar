# Humara Design · Caso de valor (MVP)

Hojas para medir con el cliente, durante la demo, el valor de Humara Design, poner el precio según ese valor
y dejar la promesa por escrito para el Customer Success Manager. No forma parte del panel familiar
(`docs/`): vive aparte y GitHub Pages no la publica.

| Archivo | Qué es |
|---|---|
| `v1 - Caso de valor (plantilla y ejemplos).xlsx` | Plantilla vacía, un ejemplo de licitar y otro de operar |
| `v2 - Caso de valor (3 casos).xlsx` | 3 casos ficticios con datos públicos y comparación de modelos de precio |
| `v3 - Caso de valor (estrategia de precio y embudo).xlsx` | v2 + estrategia «entrar fácil, cobrar lo medido» y pestaña «Embudo 30 %» |
| `Guía SDR - Preguntas del caso de valor por ICP.docx` | Para los SDR: opener con permiso y preguntas del caso de valor por ICP, con la casilla de la hoja donde va cada respuesta, y guion de la demo de 45 minutos |

Para usarlas en Google Sheets: subir el `.xlsx` a Drive y abrirlo con Hojas de cálculo de Google
(Archivo → Guardar como Hojas de cálculo de Google).

## Regenerar las hojas

Necesita Python 3 con `openpyxl`. Desde `humara/scripts/`:

```
python3 make1.py v1.xlsx
python3 make2.py v2.xlsx
python3 make3.py v3.xlsx
node guia_sdr.js guia.docx   # necesita el paquete npm docx
```

`lib.py` construye la pestaña de caso (datos, palancas, precio, resultados y promesa); `make2.py` tiene los
3 casos y sus fuentes; `make3.py` añade la estrategia de precio, el resumen y el embudo.

Las empresas de los casos son ficticias. Los datos marcados «Dato público» citan su fuente en la nota de
cada fila y en la pestaña Fuentes; el resto son supuestos sin validar.
