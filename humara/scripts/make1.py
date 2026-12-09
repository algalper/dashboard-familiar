import sys
from lib import *
EX_LICITAR = {
    "cliente": "Integra Meseta (ficticio)", "icp": "Integrador / OEM", "persona": "Jefe de oferta",
    "fecha": "9-12-2026", "ae": "Alfonso",
    "D1": 6, "D2": 600, "D3": 55, "D4": 0.5, "D5": 10000, "D6": 0.25, "D7": 400000, "D8": 8000000, "D9": 0.03,
    "D17": 0.5,
    "src_D3": "Supuesto", "src_D7": "Supuesto", "src_D9": "Supuesto",
    "firma_L1": "Sí", "firma_L2": "Sí", "firma_L4": "Sí",
    "promesas": [
        {"palanca": "Menos horas de ingeniería por oferta", "base": "600 h por oferta", "obj": "≤ 510 h por oferta",
         "fecha": "Tras 3 ofertas", "quien": "Director técnico", "csm": "CSM asignado"},
        {"palanca": "Menos subcontratación de ingeniería", "base": "10.000 € por oferta", "obj": "≤ 8.000 € por oferta",
         "fecha": "Fin del año 1", "quien": "Jefe de oferta", "csm": "CSM asignado"},
        {"palanca": "Más tasa de éxito", "base": "25 %", "obj": "26 %", "fecha": "Fin del año 1",
         "quien": "Dirección general", "csm": "CSM asignado"},
    ],
    "piloto": "Rehacer la última oferta con Design en paralelo, 3 semanas",
    "criterio": "≥ 30 % menos horas en balance, dimensionado y layout frente a la oferta original",
}
EX_OPERAR = {
    "cliente": "Reciclajes del Sur (ficticio)", "icp": "Operador multiplanta", "persona": "Director de operaciones",
    "fecha": "9-12-2026", "ae": "Alfonso",
    "D1": 3, "D2": 400, "D3": 55, "D4": 0.5, "D5": 10000, "D8": 1500000, "D9": 0.03,
    "D10": 1, "D11": 6, "D12": 30000, "D13": 200, "D14": 70, "D15": 20, "D16": 90,
    "src_D13": "Supuesto", "src_D15": "Supuesto",
    "firma_L1": "Sí", "firma_O1": "Sí",
    "promesas": [
        {"palanca": "Más recuperación de material", "base": "Recuperado: 55 % de la entrada", "obj": "55,5 %",
         "fecha": "6 meses tras la renovación", "quien": "Director de operaciones", "csm": "CSM asignado"},
        {"palanca": "Menos horas de ingeniería por oferta", "base": "400 h por estudio", "obj": "≤ 340 h por estudio",
         "fecha": "Tras 2 estudios", "quien": "Jefe de ingeniería", "csm": "CSM asignado"},
    ],
    "piloto": "Modelar la planta de mayor rechazo y 3 escenarios de renovación, 3 semanas",
    "criterio": "El modelo reproduce la recuperación medida con ±2 puntos y propone una mejora de ≥ 0,5 puntos",
}


wb = Workbook()
build_howto(wb)
build_supuestos(wb)
build_case(wb, "Caso (plantilla)")
build_case(wb, "Ejemplo Licitar", EX_LICITAR)
build_case(wb, "Ejemplo Operar", EX_OPERAR)
wb.move_sheet(wb["Supuestos"], offset=len(wb.sheetnames) - 1 - wb.sheetnames.index("Supuestos"))
wb.active = 1
wb.save(sys.argv[1])
print("ok", wb.sheetnames)
