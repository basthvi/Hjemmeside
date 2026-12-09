(documentText as nullable text) as record =>
let
    KWh = fxBuildParsed(documentText, "kWh"),
    GJ = fxNumberAfterLabels(documentText, {"GJ", "Forbrug GJ", "Energi GJ"}),
    M3 = fxNumberAfterLabels(documentText, {"m³", "m3", "Forbrug m³", "Forbrug m3"}),
    Result = if KWh[Maengde] <> null then KWh else if GJ <> null then Record.TransformFields(KWh, {{"Maengde", each GJ}, {"Enhed", each "GJ"}}) else if M3 <> null then Record.TransformFields(KWh, {{"Maengde", each M3}, {"Enhed", each "m³"}}) else KWh
in
    Result
