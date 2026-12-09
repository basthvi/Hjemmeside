(value as any) as nullable date =>
let
    Clean = fxCleanText(value),
    Parsed = if Clean = null then null else try Date.From(value) otherwise try Date.From(DateTime.FromText(Clean, [Culture="da-DK"])) otherwise try Date.FromText(Clean, [Culture="da-DK"]) otherwise null
in
    Parsed
