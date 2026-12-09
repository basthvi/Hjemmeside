(value as any) as logical =>
let
    Result = if Value.Is(value, type logical) then value else List.Contains({"TRUE", "SAND", "JA", "YES", "1"}, Text.Upper(Text.Trim(try Text.From(value) otherwise "")))
in
    Result
