from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Border, Side, Alignment
from openpyxl.worksheet.table import Table, TableStyleInfo
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "Excel" / "Boligokonomi.xlsx"
CREAM, GREEN, MUTED, GOLD, INPUT, BLUE, RULE = "F6F3E9", "173E34", "668176", "C8A75B", "FFF9E8", "244E6A", "D9DFD4"
SHEETS = ["Start her", "Indstillinger", "Leverandører", "Beboere", "Husleje", "Budget", "Godkendelse", "Importstatus", "Fakturaer", "Fakturalinjer", "Godkendte fakturaer", "Beboerdata", "HuslejeData", "BudgetData", "Forbrug", "Fordeling", "Dashboard", "Kontrol", "Eksport"]


def base_sheet(ws, title, subtitle, note):
    ws.sheet_view.showGridLines = False
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.freeze_panes = "B8"
    ws.column_dimensions["A"].width = 2.83
    for col in range(2, 12):
        ws.column_dimensions[get_column_letter(col)].width = 22
        for row in range(1, 41):
            c = ws.cell(row, col)
            c.fill = PatternFill("solid", fgColor=CREAM)
            c.font = Font(name="Helvetica Neue", size=10, color=GREEN)
    ws["B2"] = title
    ws["B2"].font = Font(name="Helvetica Neue", size=18, bold=True, color=GREEN)
    for col in range(2, 12):
        ws.cell(2, col).fill = PatternFill("solid", fgColor=CREAM)
        ws.cell(2, col).border = Border(bottom=Side(style="thin", color=RULE))
    ws.row_dimensions[2].height = 32
    ws["B3"] = subtitle
    ws["B3"].font = Font(name="Helvetica Neue", size=9, bold=True, color=MUTED)
    ws["B5"] = note
    ws["B5"].font = Font(name="Helvetica Neue", size=10, color=GREEN)
    ws["B5"].alignment = Alignment(wrap_text=True, vertical="top")
    ws.row_dimensions[5].height = 32


def add_table(wb, sheet_name, table_name, headers, rows, description):
    ws = wb[sheet_name]
    base_sheet(ws, sheet_name, f"{sheet_name.upper()} · BOLIGØKONOMI", description)
    for idx, header in enumerate(headers, 2):
        cell = ws.cell(7, idx, header)
        cell.fill = PatternFill("solid", fgColor=GREEN)
        cell.font = Font(name="Helvetica Neue", size=10, bold=True, color="FFFFFF")
        cell.alignment = Alignment(wrap_text=True, vertical="center")
        cell.border = Border(bottom=Side(style="thin", color=GOLD))
    ws.row_dimensions[7].height = 30
    data_rows = rows if rows else [[None] * len(headers)]
    for r_idx, row in enumerate(data_rows, 8):
        for c_idx, value in enumerate(row, 2):
            cell = ws.cell(r_idx, c_idx, value)
            cell.fill = PatternFill("solid", fgColor=INPUT)
            cell.font = Font(name="Helvetica Neue", size=10, color=BLUE)
            cell.alignment = Alignment(wrap_text=True, vertical="top")
            cell.border = Border(bottom=Side(style="thin", color=RULE))
    end_col = get_column_letter(len(headers) + 1)
    table = Table(displayName=table_name, ref=f"B7:{end_col}{7 + len(data_rows)}")
    table.tableStyleInfo = TableStyleInfo(name="TableStyleMedium4", showFirstColumn=False, showLastColumn=False, showRowStripes=False, showColumnStripes=False)
    ws.add_table(table)
    for idx in range(2, len(headers) + 2):
        ws.column_dimensions[get_column_letter(idx)].width = max(18, min(32, max(len(str(h)) for h in headers) + 3))
    return ws


wb = Workbook()
first = wb.active
first.title = SHEETS[0]
for name in SHEETS[1:]:
    wb.create_sheet(name)

start = wb["Start her"]
base_sheet(start, "Boligøkonomi", "POWER QUERY · LOKAL DATAMODEL", "Kom godt i gang — Power Query er transformationsmotoren; Python opdaterer Excel og skriver de færdige tabeller som JSON.")
start.column_dimensions["B"].width = 12
start.column_dimensions["C"].width = 30
start.column_dimensions["D"].width = 82
start.merge_cells("B5:D5")
start["B5"] = "Kom godt i gang"
start["B5"].font = Font(name="Helvetica Neue", size=14, bold=True, color=GREEN)
steps = [
    ("1", "Installér Power Query-forespørgsler", r"Kør scripts\install_queries.ps1 med Excel-skabelonens sti."),
    ("2", "Udfyld inputtabeller", "Tilføj leverandørregler, beboere, husleje og budget."),
    ("3", "Læg PDF-fakturaer lokalt", r"C:\Boligøkonomi\Fakturaer\Stroem, Vand, Fjernvarme eller Andre."),
    ("4", "Opdatér Power Query", "Vælg Data → Opdater alle. Gennemgå fanen Kontrol."),
    ("5", "Godkend fakturaer manuelt", "Kopiér FakturaID til fanen Godkendelse, og sæt Status til Godkendt."),
    ("6", "Eksportér kun lokalt", "Python skriver JSON til den lokale eksportmappe; kontrollér privatliv før deling."),
    ("", "VIGTIGT", "Ingen faktura tæller med, før udtræk er kontrolleret og manuelt godkendt."),
]
for row, item in enumerate(steps, 7):
    for col, value in enumerate(item, 2):
        c = start.cell(row, col, value)
        c.font = Font(name="Helvetica Neue", size=10, color=GREEN, bold=(col < 4))
        if col == 2:
            c.font = Font(name="Helvetica Neue", size=10, color=GOLD, bold=True)
        c.alignment = Alignment(wrap_text=True, vertical="center")
    start.row_dimensions[row].height = 34
start.merge_cells("B15:D17")
start["B15"] = "Fortrolighed: Eksporten indeholder potentielt personlige navne og boligøkonomi. Gem den lokalt. Offentliggør ikke JSON på GitHub Pages."
start["B15"].fill = PatternFill("solid", fgColor="EEE8D7")
start["B15"].font = Font(name="Helvetica Neue", size=10, color=GREEN)
start["B15"].alignment = Alignment(wrap_text=True, vertical="center")

add_table(wb, "Indstillinger", "tblParametre", ["Parameter", "Vaerdi", "Beskrivelse"], [
    ["InvoiceFolder", r"C:\Boligøkonomi\Fakturaer", "Lokal rodmappe; undermapperne Stroem, Vand, Fjernvarme og Andre læses rekursivt."],
    ["ExportFolder", r"C:\Boligøkonomi\Eksport", "Lokalt eksportmål. JSON indeholder private husholdningsdata."],
], "Redigér sti-værdierne her. Power Query læser tabellen ved opdatering.")
add_table(wb, "Leverandører", "tblLeverandorer", ["LeverandorID", "LeverandorNavn", "MatchTekst", "Forsyningsart", "ParserProfil", "Aktiv"], [], "Tilføj én regel pr. leverandør. MatchTekst skal stå i filnavn eller PDF-tekst; parseren er generisk og kræver kontrol.")
add_table(wb, "Beboere", "tblBeboere", ["BeboerID", "Navn", "Indflytningsdato", "Fraflytningsdato", "Fordelingsandel"], [], "Fordelingsandel er en relativ vægt. Udgifter fordeles efter vægt × aktive dage i den relevante periode.")
add_table(wb, "Husleje", "tblHusleje", ["PostID", "Maaned", "Belob", "Notat"], [], "Indtast husleje som månedlige beløb. Flere poster i samme måned summeres.")
add_table(wb, "Budget", "tblBudget", ["BudgetID", "Maaned", "Kategori", "Budgetbelob"], [], "Kategorier: Husleje, Strøm, Vand, Fjernvarme, Andre. Datoen normaliseres til månedens start.")
add_table(wb, "Godkendelse", "tblFakturaKontrol", ["FakturaID", "Status", "KontrolleretDato", "KontrolleretAf", "Notat"], [], "Godkend kun efter visuel kontrol mod PDF. Godkendte fakturaer uden dubletflag indgår i analyser.")

for name in ["Importstatus", "Fakturaer", "Fakturalinjer", "Godkendte fakturaer", "Beboerdata", "HuslejeData", "BudgetData", "Forbrug", "Fordeling", "Dashboard", "Kontrol", "Eksport"]:
    base_sheet(wb[name], name, "POWER QUERY · OPDATERES VED DATA → OPDATER ALLE", "Resultatet indlæses af Power Query, når forespørgslerne er installeret.")

for ws_name, widths in {
    "Indstillinger": {"C": 42, "D": 82},
    "Leverandører": {"B": 18, "C": 26, "D": 28, "E": 18, "F": 24, "G": 12},
    "Beboere": {"B": 18, "C": 26, "D": 20, "E": 20, "F": 20},
    "Husleje": {"B": 18, "C": 18, "D": 20, "E": 46},
    "Budget": {"B": 18, "C": 18, "D": 22, "E": 20},
    "Godkendelse": {"B": 34, "C": 18, "D": 20, "E": 24, "F": 50},
}.items():
    for col, width in widths.items():
        wb[ws_name].column_dimensions[col].width = width

for sheet, cell_range, formula in [
    ("Leverandører", "E8:E108", '"Strøm,Vand,Fjernvarme,Andre"'),
    ("Leverandører", "F8:F108", '"Stroem_DK,Vand_DK,Fjernvarme_DK,Andre_Generic,Manuel"'),
    ("Leverandører", "G8:G108", '"Ja,Nej"'),
    ("Godkendelse", "C8:C208", '"Godkendt,Afvist"'),
    ("Budget", "D8:D208", '"Husleje,Strøm,Vand,Fjernvarme,Andre"'),
]:
    dv = DataValidation(type="list", formula1=formula, allow_blank=True)
    wb[sheet].add_data_validation(dv)
    dv.add(cell_range)
share = DataValidation(type="decimal", operator="greaterThan", formula1="0", allow_blank=True)
wb["Beboere"].add_data_validation(share)
share.add("F8:F108")
for rng in ["D8:E108"]:
    wb["Beboere"][rng.split(":")[0]].number_format = "yyyy-mm-dd"
    for row in range(8, 109):
        for col in (4, 5): wb["Beboere"].cell(row, col).number_format = "yyyy-mm-dd"
for sheet, col in [("Husleje", 3), ("Budget", 3), ("Godkendelse", 4)]:
    for row in range(8, 209): wb[sheet].cell(row, col).number_format = "yyyy-mm-dd"
for row in range(8, 109): wb["Beboere"].cell(row, 6).number_format = "0.00"

wb.calculation.fullCalcOnLoad = True
wb.calculation.forceFullCalc = True
wb.calculation.calcMode = "auto"
OUT.parent.mkdir(parents=True, exist_ok=True)
wb.save(OUT)
print(f"Oprettet: {OUT}")
