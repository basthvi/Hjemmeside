(fileName as nullable text, documentText as nullable text, supplierTable as table) as nullable record =>
let
    Haystack = Text.Lower(Text.Combine(List.RemoveNulls({fileName, documentText}), " ")),
    Prepared = Table.SelectRows(supplierTable, each [Aktiv] = true and [MatchTekst] <> null and Text.Trim(Text.From([MatchTekst])) <> ""),
    Matched = Table.SelectRows(Prepared, each Text.Contains(Haystack, Text.Lower(Text.From([MatchTekst])))),
    WithLength = Table.AddColumn(Matched, "_MatchLength", each Text.Length(Text.From([MatchTekst])), Int64.Type),
    Sorted = Table.Sort(WithLength, {{"_MatchLength", Order.Descending}}),
    Result = if Table.RowCount(Sorted) = 0 then null else Record.RemoveFields(Sorted{0}, {"_MatchLength"})
in
    Result
