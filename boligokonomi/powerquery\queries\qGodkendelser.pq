let
    Source = Excel.CurrentWorkbook(){[Name="tblFakturaKontrol"]}[Content],
    Clean = Table.TransformColumns(Source, {{"FakturaID", each fxCleanText(_), type nullable text}, {"Status", each fxCleanText(_), type nullable text}, {"KontrolleretAf", each fxCleanText(_), type nullable text}, {"Notat", each fxCleanText(_), type nullable text}}),
    Dated = Table.TransformColumns(Clean, {{"KontrolleretDato", each fxParseDateDK(_), type nullable date}}),
    Valid = Table.SelectRows(Dated, each [FakturaID] <> null and List.Contains({"Godkendt", "Afvist"}, [Status])),
    Grouped = Table.Group(Valid, {"FakturaID"}, {{"Latest", each Table.FirstN(Table.Sort(_, {{"KontrolleretDato", Order.Descending}}), 1), type table}}),
    Expanded = Table.ExpandTableColumn(Grouped, "Latest", {"Status", "KontrolleretDato", "KontrolleretAf", "Notat"}, {"Godkendelsesstatus", "KontrolleretDato", "KontrolleretAf", "Kontrolnotat"})
in
    Expanded
