# Boligøkonomi · Power Query-grundlag

Dette er første del af Personal Command Center. Excel Power Query (M) står for PDF-import, rensning, sammenlægning, månedlig fordeling og analysetabeller. Python opdaterer Excel og serialiserer forespørgslernes resultater til JSON; det udfører ikke boligøkonomiske beregninger.

## Indhold

- `Excel/Boligokonomi.xlsx`: tom Excel-model med inputtabeller, datavalidering og separate resultatfaner.
- `powerquery/functions/*.pq`: genanvendelige M-funktioner til rensning, parsing, leverandørmatch, PDF-rækker og fordelinger.
- `powerquery/queries/*.pq`: forespørgsler til kilder, fakturaer, beboere, forbrug, fordeling, budget, kontrol og eksportmanifest.
- `scripts/install_queries.ps1`: installerer M-funktioner og forespørgsler i Excel-filen og opretter resultatforbindelser. Scriptet opdaterer ikke data.
- `scripts/refresh_export.py`: valgfri, lokal Excel-opdatering og JSON-eksport.
- `data/*.json`: tomme eksempelkontrakter; de indeholder ingen husholdningsdata.
- `AUTOMATION.md`: begrænsninger og anbefalet vej til planlagt opdatering uden åbent Excel.

## Første opsætning

1. Installer Excel til Windows med Power Query og Python 3.
2. Installer Python-afhængigheder med `py -m pip install -r requirements.txt`.
3. Åbn den leverede `Excel/Boligokonomi.xlsx`; M-funktioner og forespørgsler er allerede lagt ind. Hvis du vil genskabe en tom fil, kør først `py scripts/build_workbook.py` og derefter `powershell -ExecutionPolicy Bypass -File scripts/install_queries.ps1`.
4. Tilpas fakturamappen i fanen **Indstillinger**. Standard er `C:\Boligøkonomi\Fakturaer`.
5. Udfyld leverandørmatch i **Leverandører**. `MatchTekst` skal kunne findes i filnavn eller udtrukket PDF-tekst. Sæt `Aktiv` til Ja eller Nej. Brug `Strøm`, `Vand`, `Fjernvarme` eller `Andre` som forsyningsart og en parserprofil fra listen.
6. Læg PDF'er i undermapperne `Stroem`, `Vand`, `Fjernvarme` eller `Andre`.
7. Vælg **Data → Opdater alle**. Kontrollér fanerne **Fakturaer**, **Importstatus** og **Kontrol** mod de oprindelige PDF'er.
8. Kopiér den viste `FakturaID` til **Godkendelse**, og vælg `Godkendt` først efter manuel kontrol.
9. Kun godkendte, ikke-dobbelte fakturaer med dato, periode og beløb går videre til **Forbrug**, **Fordeling** og **Dashboard**.

## Inputtabeller

| Excel-tabel | Brug |
|---|---|
| `tblParametre` | `InvoiceFolder` og lokal `ExportFolder` |
| `tblLeverandorer` | Matchtekst, forsyningsart, parserprofil og aktiv-status pr. leverandør |
| `tblBeboere` | ID, navn, ind-/fraflytning og relativ fordelingsandel |
| `tblHusleje` | Månedlige huslejeudgifter |
| `tblBudget` | Månedlige budgetbeløb pr. kategori |
| `tblFakturaKontrol` | Manuel Godkendt/Afvist beslutning pr. `FakturaID` |

## Beregningsregler

- Fakturaens beløb til analyse er inkl. moms, hvis det kan læses; ellers ekskl. moms. Delbeløb som aconto, gebyrer og efterregulering udtrækkes separat til kontrol og lægges ikke automatisk oven i totalen.
- Fakturaens beløb og mængde fordeles over forbrugsmåneder efter antal fakturadage i hver måned. Det er en gennemsnitsfordeling, ikke et måleraflæst dagsforbrug.
- Beboerfordeling anvender `Fordelingsandel × aktive dage`. Vægtene normaliseres blandt de beboere, der var aktive i den pågældende periode. Manglende/ugyldige vægte eller ingen aktive beboere vises som ikke fordelt.
- Dubletflag bruger leverandør-ID + fakturanummer. PDF-filer med identisk SHA-256-indhold blokerer også Python-eksporten.
- Alle parserresultater er forslag. Tomme, ukendte eller usikre værdier skal gennemgås i **Kontrol** og mod PDF før godkendelse.

## Parsernes nuværende grænse

Der er ikke leveret eksempel-PDF'er. Profilerne i `fxParseStroem`, `fxParseVand`, `fxParseFjernvarme` og `fxParseAndre` bruger derfor en generisk søgning efter fakturafelter og almindelige danske labels. De er ikke valideret mod bestemte leverandørers PDF-layouts. Modellen starter nye fakturaer som **Afventer**, og en ukendt parser markerer værdier til manuel kontrol. Når leverandørfakturaer er klar, kan profilerne udbygges leverandørspecifikt uden at ændre resten af datamodellen.

## JSON-kontrakt

Hver fil har formen `{ "schemaVersion": 1, "exportedAt": "UTC ISO-8601", "records": [] }`. Eksporten skriver til `ExportFolder` på samme computer. Ingen JSON publiceres automatisk til dette repository.

## Lokal JSON-eksport

Installer Windows COM-afhængigheden én gang med `py -m pip install pywin32`. Efter manuel kontrol kan du køre:

```powershell
py scripts/refresh_export.py
```

Det åbner Excel i baggrunden, opdaterer forespørgslerne, gemmer projektmappen og skriver fem lokale JSON-filer. Scriptet uploader ikke data.
