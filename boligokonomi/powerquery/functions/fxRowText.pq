(row as record) as nullable text =>
let
    Values = List.RemoveNulls(List.Transform(Record.FieldValues(row), each fxCleanText(_))),
    Result = if List.IsEmpty(Values) then null else Text.Combine(Values, " | ")
in
    Result
