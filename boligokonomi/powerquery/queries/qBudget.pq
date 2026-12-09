let
    Source = Excel.CurrentWorkbook(){[Name="tblBudget"]}[Content],
    Clean = Table.TransformColumns(Source, {{"BudgetID", each fxCleanText(_), type nullable text}, {"Maaned", each fxParseDateDK(_), type nullable date}, {"Kategori", each fxCleanText(_), type nullable text}, {"Budgetbelob", each fxParseNumberDK(_), type nullable number}}),
    Valid = Table.SelectRows(Clean, each [Maaned] <> null and [Kategori] <> null and [Budgetbelob] <> null),
    Month = Table.TransformColumns(Valid, {{"Maaned", each Date.StartOfMonth(_), type date}})
in
    Month
