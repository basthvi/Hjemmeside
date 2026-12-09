(value as any) as nullable number =>
let
    Raw = if value = null then null else if Value.Is(value, type number) then value else fxCleanText(value),
    Lower = if Raw = null or Value.Is(Raw, type number) then null else Text.Lower(Raw),
    Stripped = if Lower = null then null else List.Accumulate({"dkk", "kr.", "kr", "kwh", "m³", "m3", "stk."}, Lower, (state, token) => Text.Replace(state, token, "")),
    Characters = if Stripped = null then {} else Text.ToList(Stripped),
    NumericText = if Stripped = null then null else Text.Combine(List.Select(Characters, each _ = "," or _ = "." or _ = "-" or (_ >= "0" and _ <= "9")), ""),
    HasComma = if NumericText = null then false else Text.Contains(NumericText, ","),
    HasDot = if NumericText = null then false else Text.Contains(NumericText, "."),
    CommaPosition = if HasComma then Text.PositionOf(NumericText, ",", Occurrence.Last) else -1,
    DotPosition = if HasDot then Text.PositionOf(NumericText, ".", Occurrence.Last) else -1,
    Normalized = if NumericText = null then null else if HasComma and HasDot and CommaPosition > DotPosition then Text.Replace(Text.Replace(NumericText, ".", ""), ",", ".") else if HasComma and HasDot then Text.Replace(NumericText, ",", "") else if HasComma then Text.Replace(NumericText, ",", ".") else NumericText,
    SignAdjusted = if Stripped <> null and Text.Contains(Stripped, "(") and Text.Contains(Stripped, ")") and Normalized <> null and not Text.StartsWith(Normalized, "-") then "-" & Normalized else Normalized,
    Result = if Value.Is(Raw, type number) then Number.From(Raw) else if SignAdjusted = null or SignAdjusted = "" or SignAdjusted = "-" then null else try Number.FromText(SignAdjusted, "en-US") otherwise null
in
    Result
