(documentText as nullable text, labels as list) as nullable date =>
let
    Raw = fxLabeledText(documentText, labels),
    Tokens = if Raw = null then {} else Text.SplitAny(Raw, " #(tab);,|–—"),
    Candidates = List.Transform(Tokens, each Text.Trim(_, {".", ":", "(" , ")"})),
    Dates = List.Transform(Candidates, each try Date.FromText(_, [Culture="da-DK"]) otherwise null),
    Result = List.First(List.RemoveNulls(Dates), null)
in
    Result
