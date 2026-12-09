let
    Source = Excel.CurrentWorkbook(){[Name="tblBeboere"]}[Content],
    Clean = Table.TransformColumns(Source, {{"BeboerID", each fxCleanText(_), type nullable text}, {"Navn", each fxCleanText(_), type nullable text}, {"Indflytningsdato", each fxParseDateDK(_), type nullable date}, {"Fraflytningsdato", each fxParseDateDK(_), type nullable date}, {"Fordelingsandel", each fxParseNumberDK(_), type nullable number}}),
    Valid = Table.SelectRows(Clean, each [BeboerID] <> null and [Navn] <> null and [Indflytningsdato] <> null and ([Fraflytningsdato] = null or [Fraflytningsdato] >= [Indflytningsdato])),
    Today = Date.From(DateTime.LocalNow()),
    WithActive = Table.AddColumn(Valid, "AktivNu", each [Indflytningsdato] <= Today and ([Fraflytningsdato] = null or [Fraflytningsdato] >= Today), type logical)
in
    WithActive
