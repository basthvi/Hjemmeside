let
    Source = Excel.CurrentWorkbook(){[Name="tblHusleje"]}[Content],
    Clean = Table.TransformColumns(Source, {{"PostID", each fxCleanText(_), type nullable text}, {"Maaned", each fxParseDateDK(_), type nullable date}, {"Belob", each fxParseNumberDK(_), type nullable number}, {"Notat", each fxCleanText(_), type nullable text}}),
    Valid = Table.SelectRows(Clean, each [Maaned] <> null and [Belob] <> null),
    Month = Table.TransformColumns(Valid, {{"Maaned", each Date.StartOfMonth(_), type date}})
in
    Month
