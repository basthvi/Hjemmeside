let
    Source = Excel.CurrentWorkbook(){[Name="tblLeverandorer"]}[Content],
    Clean = Table.TransformColumns(Source, {{"LeverandorID", each fxCleanText(_), type nullable text}, {"LeverandorNavn", each fxCleanText(_), type nullable text}, {"MatchTekst", each fxCleanText(_), type nullable text}, {"Forsyningsart", each fxCleanText(_), type nullable text}, {"ParserProfil", each fxCleanText(_), type nullable text}, {"Aktiv", each fxToBool(_), type logical}}),
    Active = Table.SelectRows(Clean, each [Aktiv] = true and [MatchTekst] <> null and [LeverandorID] <> null)
in
    Active
