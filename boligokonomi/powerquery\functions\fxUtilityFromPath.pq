(path as nullable text) as text =>
let
    P = if path = null then "" else Text.Lower(path),
    Segments = Text.SplitAny(P, "\/"),
    Result = if List.Contains(Segments, "stroem") or List.Contains(Segments, "strøm") then "Strøm" else if List.Contains(Segments, "vand") then "Vand" else if List.Contains(Segments, "fjernvarme") then "Fjernvarme" else "Andre"
in
    Result
