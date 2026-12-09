$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$outDir = Join-Path $root 'Excel'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
$path = Join-Path $outDir 'Boligokonomi.xlsx'
$excel = $null
$book = $null
function Color([int]$r,[int]$g,[int]$b) { return [int]($r + 256*$g + 65536*$b) }
function ColLetter([int]$n) {
    $s = ''
    while ($n -gt 0) { $n--; $s = [char](65 + ($n % 26)) + $s; $n = [math]::Floor($n / 26) }
    return $s
}
function InitSheet($ws, [string]$title, [string]$subtitle, [string]$description) {
    $ws.Cells.Clear()
    $ws.Activate()
    $ws.Application.ActiveWindow.DisplayGridlines = $false
    $ws.Range('A1:K40').Interior.Color = Color 246 243 233
    $ws.Range('A1:A80').ColumnWidth = 2.83
    $ws.Range('B2:K2').Font.Name = 'Helvetica Neue'
    $ws.Range('B2:K2').Font.Size = 18
    $ws.Range('B2:K2').Font.Bold = $true
    $ws.Range('B2:K2').Font.Color = Color 23 62 52
    $ws.Range('B2:K2').Borders.Item(9).LineStyle = 1
    $ws.Range('B2:K2').Borders.Item(9).Color = Color 217 223 212
    $ws.Range('B2:K2').RowHeight = 32
    $ws.Range('B2').Value2 = $title
    $ws.Range('B3:K3').Font.Name = 'Helvetica Neue'
    $ws.Range('B3:K3').Font.Size = 9
    $ws.Range('B3:K3').Font.Bold = $true
    $ws.Range('B3:K3').Font.Color = Color 102 129 118
    $ws.Range('B3').Value2 = $subtitle
    $ws.Range('B5:K5').Font.Name = 'Helvetica Neue'
    $ws.Range('B5:K5').Font.Size = 10
    $ws.Range('B5:K5').Font.Color = Color 23 62 52
    $ws.Range('B5:K5').WrapText = $true
    $ws.Range('B5').Value2 = $description
    $ws.Rows.Item(5).RowHeight = 32
    $ws.Application.ActiveWindow.SplitRow = 7
    $ws.Application.ActiveWindow.FreezePanes = $true
}
function AddInputTable($ws, [string]$name, [string[]]$headers, [object[]]$rows) {
    $endCol = ColLetter ($headers.Count + 1)
    $dataCount = [math]::Max(1, $rows.Count)
    $values = New-Object 'object[,]' ($dataCount + 1), $headers.Count
    for ($c=0; $c -lt $headers.Count; $c++) { $values[0,$c] = $headers[$c] }
    if ($rows.Count -gt 0) {
        for ($r=0; $r -lt $rows.Count; $r++) { for ($c=0; $c -lt $headers.Count; $c++) { $values[$r+1,$c] = $rows[$r][$c] } }
    }
    $ws.Range('B7').Resize($dataCount + 1, $headers.Count).Value2 = $values
    $tableRange = $ws.Range('B7', $ws.Cells.Item(7 + $dataCount, $headers.Count + 1))
    $table = $ws.ListObjects.Add(1, $tableRange, $null, 1)
    $table.Name = $name
    $ws.Range('B7', $ws.Cells.Item(7, $headers.Count + 1)).Interior.Color = Color 23 62 52
    $ws.Range('B7', $ws.Cells.Item(7, $headers.Count + 1)).Font.Color = Color 255 255 255
    $ws.Range('B7', $ws.Cells.Item(7, $headers.Count + 1)).Font.Bold = $true
    $ws.Range('B7', $ws.Cells.Item(7, $headers.Count + 1)).Font.Name = 'Helvetica Neue'
    $ws.Range('B7', $ws.Cells.Item(7, $headers.Count + 1)).WrapText = $true
    $ws.Range('B7', $ws.Cells.Item(7, $headers.Count + 1)).RowHeight = 30
    $ws.Range('B8', $ws.Cells.Item(108, $headers.Count + 1)).Interior.Color = Color 255 249 232
    $ws.Range('B8', $ws.Cells.Item(108, $headers.Count + 1)).Font.Color = Color 36 78 106
    $ws.Range('B8', $ws.Cells.Item(108, $headers.Count + 1)).Font.Name = 'Helvetica Neue'
    $ws.Range('B8', $ws.Cells.Item(108, $headers.Count + 1)).Font.Size = 10
    for ($c=2; $c -le $headers.Count+1; $c++) { $ws.Columns.Item($c).ColumnWidth = 21 }
    $ws.Range('B7', $ws.Cells.Item(108, $headers.Count + 1)).WrapText = $true
}
try {
    $excel = New-Object -ComObject Excel.Application
    $excel.Visible = $false
    $excel.DisplayAlerts = $false
    $book = $excel.Workbooks.Add()
    $sheetNames = @('Start her','Indstillinger','Leverandører','Beboere','Husleje','Budget','Godkendelse','Importstatus','Fakturaer','Fakturalinjer','Godkendte fakturaer','Beboerdata','HuslejeData','BudgetData','Forbrug','Fordeling','Dashboard','Kontrol','Eksport')
    while ($book.Worksheets.Count -gt 1) { $book.Worksheets.Item($book.Worksheets.Count).Delete() }
    $book.Worksheets.Item(1).Name = $sheetNames[0]
    for ($i=1; $i -lt $sheetNames.Count; $i++) { $newSheet = $book.Worksheets.Add(); $newSheet.Name = $sheetNames[$i] }
    $cream = Color 246 243 233
    $ws = $book.Worksheets.Item('Start her')
    InitSheet $ws 'Boligøkonomi' 'POWER QUERY · LOKAL DATAMODEL' 'Kom godt i gang — Power Query er transformationsmotoren; Python opdaterer Excel og skriver de færdige tabeller som JSON.'
    $ws.Range('B2:K2').Font.Size = 22
    $ws.Range('B5:D5').Merge()
    $ws.Range('B5').Value2 = 'Kom godt i gang'
    $ws.Range('B5:D5').Font.Size = 14
    $ws.Range('B5:D5').Font.Bold = $true
    $ws.Range('B7:D13').Value2 = @(
        @('1','Installér Power Query-forespørgsler','Kør scripts\install_queries.ps1 med Excel-skabelonens sti.'),
        @('2','Udfyld inputtabeller','Tilføj leverandørregler, beboere, husleje og budget.'),
        @('3','Læg PDF-fakturaer lokalt','C:\Boligøkonomi\Fakturaer\Stroem, Vand, Fjernvarme eller Andre.'),
        @('4','Opdatér Power Query','Vælg Data → Opdater alle. Gennemgå fanen Kontrol.'),
        @('5','Godkend fakturaer manuelt','Kopiér FakturaID til fanen Godkendelse, og sæt Status til Godkendt.'),
        @('6','Eksportér kun lokalt','Python skriver JSON til den lokale eksportmappe; kontrollér privatliv før deling.'),
        @('','VIGTIGT','Ingen faktura tæller med, før udtræk er kontrolleret og manuelt godkendt.')
    )
    $ws.Range('B7:B13').Font.Color = Color 200 167 91
    $ws.Range('B7:B13').Font.Bold = $true
    $ws.Range('C7:C13').Font.Color = Color 23 62 52
    $ws.Range('C7:C13').Font.Bold = $true
    $ws.Range('D7:D13').Font.Color = Color 23 62 52
    $ws.Range('B7:D13').Font.Name = 'Helvetica Neue'
    $ws.Range('B7:D13').Font.Size = 10
    $ws.Range('B7:D13').WrapText = $true
    $ws.Range('B7:D13').Rows.RowHeight = 34
    $ws.Columns.Item('B').ColumnWidth = 12
    $ws.Columns.Item('C').ColumnWidth = 29
    $ws.Columns.Item('D').ColumnWidth = 82
    $ws.Range('B15:D17').Merge()
    $ws.Range('B15').Value2 = 'Fortrolighed: Eksporten indeholder potentielt personlige navne og boligøkonomi. Gem den lokalt. Offentliggør ikke JSON på GitHub Pages.'
    $ws.Range('B15:D17').Interior.Color = Color 238 232 215
    $ws.Range('B15:D17').Font.Name = 'Helvetica Neue'
    $ws.Range('B15:D17').Font.Size = 10
    $ws.Range('B15:D17').Font.Color = Color 23 62 52
    $ws.Range('B15:D17').WrapText = $true
    $ws.Range('B15:D17').VerticalAlignment = -4108

    $inputDefs = @(
        @{Sheet='Indstillinger';Name='tblParametre';Headers=@('Parameter','Vaerdi','Beskrivelse');Rows=@(@('InvoiceFolder','C:\Boligøkonomi\Fakturaer','Lokal rodmappe; undermapperne Stroem, Vand, Fjernvarme og Andre læses rekursivt.'),@('ExportFolder','C:\Boligøkonomi\Eksport','Lokalt eksportmål. JSON indeholder private husholdningsdata.'));Desc='Redigér sti-værdierne her. Power Query læser tabellen ved opdatering.'},
        @{Sheet='Leverandører';Name='tblLeverandorer';Headers=@('LeverandorID','LeverandorNavn','MatchTekst','Forsyningsart','ParserProfil','Aktiv');Rows=@();Desc='Tilføj én regel pr. leverandør. MatchTekst skal stå i filnavn eller PDF-tekst; parseren er generisk og kræver kontrol.'},
        @{Sheet='Beboere';Name='tblBeboere';Headers=@('BeboerID','Navn','Indflytningsdato','Fraflytningsdato','Fordelingsandel');Rows=@();Desc='Fordelingsandel er en relativ vægt. Udgifter fordeles efter vægt × aktive dage i den relevante periode.'},
        @{Sheet='Husleje';Name='tblHusleje';Headers=@('PostID','Maaned','Belob','Notat');Rows=@();Desc='Indtast husleje som månedlige beløb. Flere poster i samme måned summeres.'},
        @{Sheet='Budget';Name='tblBudget';Headers=@('BudgetID','Maaned','Kategori','Budgetbelob');Rows=@();Desc='Kategorier: Husleje, Strøm, Vand, Fjernvarme, Andre. Datoen normaliseres til månedens start.'},
        @{Sheet='Godkendelse';Name='tblFakturaKontrol';Headers=@('FakturaID','Status','KontrolleretDato','KontrolleretAf','Notat');Rows=@();Desc='Godkend kun efter visuel kontrol mod PDF. Godkendte fakturaer uden dubletflag indgår i analyser.'}
    )
    foreach ($def in $inputDefs) {
        $ws = $book.Worksheets.Item($def.Sheet)
        InitSheet $ws $def.Sheet ($def.Sheet.ToUpper() + ' · BOLIGØKONOMI') $def.Desc
        AddInputTable $ws $def.Name $def.Headers $def.Rows
    }
    $book.Worksheets.Item('Indstillinger').Columns.Item('C').ColumnWidth=42
    $book.Worksheets.Item('Indstillinger').Columns.Item('D').ColumnWidth=82
    $book.Worksheets.Item('Beboere').Range('D8:E108').NumberFormat='yyyy-mm-dd'
    $book.Worksheets.Item('Beboere').Range('F8:F108').NumberFormat='0.00'
    $book.Worksheets.Item('Husleje').Range('C8:C108').NumberFormat='yyyy-mm-dd'
    $book.Worksheets.Item('Budget').Range('C8:C108').NumberFormat='yyyy-mm-dd'
    $book.Worksheets.Item('Godkendelse').Range('D8:D108').NumberFormat='yyyy-mm-dd'

    $outputs = @{
        'Importstatus'='qImportStatus'; 'Fakturaer'='qFakturaer'; 'Fakturalinjer'='qFakturaLinjer';
        'Godkendte fakturaer'='qFakturaerGodkendt'; 'Beboerdata'='qBeboere'; 'HuslejeData'='qHusleje';
        'BudgetData'='qBudget'; 'Forbrug'='qForbrug'; 'Fordeling'='qFordeling'; 'Dashboard'='qDashboard';
        'Kontrol'='qKontrol'; 'Eksport'='qEksport'
    }
    foreach ($sheetName in $outputs.Keys) {
        $ws = $book.Worksheets.Item($sheetName)
        InitSheet $ws $sheetName 'POWER QUERY · OPDATERES VED DATA → OPDATER ALLE' 'Resultatet indlæses af Power Query, når forespørgslerne er installeret.'
    }
    $excel.ActiveWindow.DisplayGridlines = $false
    $book.Worksheets.Item('Start her').Activate()
    $book.SaveAs($path, 51)
    $book.Close($true)
    Write-Output "Oprettet $path"
}
finally {
    if ($book -ne $null) { try { $book.Close($false) } catch {} }
    if ($excel -ne $null) { try { $excel.Quit() } catch {} }
    [GC]::Collect(); [GC]::WaitForPendingFinalizers()
}
