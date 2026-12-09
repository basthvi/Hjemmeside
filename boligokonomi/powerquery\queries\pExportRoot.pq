let
    Source = Excel.CurrentWorkbook(){[Name="tblParametre"]}[Content],
    Match = Table.SelectRows(Source, each Text.Upper(Text.Trim(Text.From([Parameter]))) = "EXPORTFOLDER"),
    Value = if Table.RowCount(Match) = 0 then "C:\Boligøkonomi\Eksport" else Text.From(Match{0}[Vaerdi])
in
    Value
