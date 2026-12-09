(documentText as nullable text, labels as list) as nullable text =>
let
    Lines = if documentText = null then {} else List.Select(List.Transform(Text.SplitAny(documentText, "#(cr)#(lf)"), each Text.Trim(_)), each _ <> ""),
    FindForLabel = (label as text) as nullable text =>
        let
            LowerLines = List.Transform(Lines, each Text.Lower(_)),
            Index = List.PositionOf(List.Transform(LowerLines, each Text.Contains(_, Text.Lower(label))), true),
            Line = if Index < 0 then null else Lines{Index},
            Pos = if Line = null then -1 else Text.PositionOf(Text.Lower(Line), Text.Lower(label)),
            Tail = if Pos < 0 then null else Text.TrimStart(Text.Range(Line, Pos + Text.Length(label)), {" ", ":", "=", "-"}),
            Candidate = if Tail <> null and Tail <> "" then Tail else if Index >= 0 and Index + 1 < List.Count(Lines) then Lines{Index + 1} else null
        in
            Candidate,
    Matches = List.Transform(labels, each FindForLabel(Text.From(_))),
    Result = List.First(List.RemoveNulls(Matches), null)
in
    Result
