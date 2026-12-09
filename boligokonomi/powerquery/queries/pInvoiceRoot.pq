let
    Source = Excel.CurrentWorkbook(){[Name="tblParametre"]}[Content],
    Match = Table.SelectRows(Source, each Text.Upper(Text.Trim(Text.From([Parameter]))) = "INVOICEFOLDER"),
    Value = if Table.RowCount(Match) = 0 then "C:\Boligøkonomi\Fakturaer" else Text.From(Match{0}[Vaerdi])
in
    Value
