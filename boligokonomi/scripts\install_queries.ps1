[CmdletBinding()]
param([string]$WorkbookPath)
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
if ([string]::IsNullOrWhiteSpace($WorkbookPath)) { $WorkbookPath = Join-Path $projectRoot 'Excel\Boligokonomi.xlsx' }
$WorkbookPath = [System.IO.Path]::GetFullPath($WorkbookPath)
if (-not (Test-Path -LiteralPath $WorkbookPath)) { throw "Excel-skabelonen blev ikke fundet: $WorkbookPath" }
$excel = $null
$book = $null
try {
    $excel = New-Object -ComObject Excel.Application
    $excel.Visible = $false
    $excel.DisplayAlerts = $false
    $book = $excel.Workbooks.Open($WorkbookPath)
    $queryFiles = @(Get-ChildItem -LiteralPath (Join-Path $projectRoot 'powerquery\functions') -Filter '*.pq' | Sort-Object Name) + @(Get-ChildItem -LiteralPath (Join-Path $projectRoot 'powerquery\queries') -Filter '*.pq' | Sort-Object Name)
    foreach ($file in $queryFiles) {
        $name = [System.IO.Path]::GetFileNameWithoutExtension($file.Name)
        $formula = [System.IO.File]::ReadAllText($file.FullName, [System.Text.Encoding]::UTF8)
        $existing = $null
        try { $existing = $book.Queries.Item($name) } catch {}
        if ($existing -ne $null) {
            $existing.Formula = $formula
        } else {
            [void]$book.Queries.Add($name, $formula, "Boligøkonomi · $name")
        }
    }

    $outputs = [ordered]@{
        'Importstatus' = 'qImportStatus'
        'Fakturaer' = 'qFakturaer'
        'Fakturalinjer' = 'qFakturaLinjer'
        'Godkendte fakturaer' = 'qFakturaerGodkendt'
        'Beboerdata' = 'qBeboere'
        'HuslejeData' = 'qHusleje'
        'BudgetData' = 'qBudget'
        'Forbrug' = 'qForbrug'
        'Fordeling' = 'qFordeling'
        'Dashboard' = 'qDashboard'
        'Kontrol' = 'qKontrol'
        'Eksport' = 'qEksport'
    }
    foreach ($sheetName in $outputs.Keys) {
        $queryName = $outputs[$sheetName]
        $sheet = $book.Worksheets.Item($sheetName)
        for ($i = $sheet.QueryTables.Count; $i -ge 1; $i--) {
            $oldQuery = $sheet.QueryTables.Item($i)
            if ([string]$oldQuery.CommandText -match [regex]::Escape($queryName)) { $oldQuery.Delete() }
        }
        $connection = 'OLEDB;Provider=Microsoft.Mashup.OleDb.1;Data Source=$Workbook$;Location=' + $queryName + ';Extended Properties=""'
        $queryTable = $sheet.QueryTables.Add($connection, $sheet.Range('B7'))
        $queryTable.CommandType = 2
        $queryTable.CommandText = "SELECT * FROM [$queryName]"
        $queryTable.BackgroundQuery = $false
        $queryTable.RefreshOnFileOpen = $false
        $queryTable.AdjustColumnWidth = $true
        $queryTable.PreserveFormatting = $true
        $queryTable.SaveData = $true
    }
    $book.Save()
    Write-Output "Installeret $($queryFiles.Count) M-funktioner og forespørgsler i $WorkbookPath"
    Write-Output 'Forespørgslerne blev ikke opdateret under installationen. Åbn Excel og vælg Data → Opdater alle, når inputtabellerne er klar.'
}
finally {
    if ($book -ne $null) { try { $book.Close($true) } catch {} }
    if ($excel -ne $null) { try { $excel.Quit() } catch {} }
    [GC]::Collect(); [GC]::WaitForPendingFinalizers()
}
