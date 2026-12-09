(value as any) as nullable text =>
let
    Raw = try Text.From(value, "da-DK") otherwise null,
    Clean = if Raw = null then null else Text.Trim(Text.Clean(Text.Replace(Raw, Character.FromNumber(160), " ")))
in
    if Clean = "" then null else Clean
