(documentText as nullable text, parserProfile as nullable text) as record =>
let
    Profile = if parserProfile = null then "Manuel" else Text.Trim(parserProfile),
    Parsed = if Profile = "Stroem_DK" then fxParseStroem(documentText) else if Profile = "Vand_DK" then fxParseVand(documentText) else if Profile = "Fjernvarme_DK" then fxParseFjernvarme(documentText) else fxParseAndre(documentText),
    Note = if Profile = "Manuel" or Profile = "" or Profile = "Andre_Generic" then "Generisk udtræk — kontrollér alle felter mod PDF." else "Generisk labelparser — kontrollér alle felter mod PDF."
in
    Record.AddField(Parsed, "ParserNote", Note)
