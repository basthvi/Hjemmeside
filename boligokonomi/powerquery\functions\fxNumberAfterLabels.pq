(documentText as nullable text, labels as list) as nullable number =>
let
    Raw = fxLabeledText(documentText, labels),
    Result = fxParseNumberDK(Raw)
in
    Result
