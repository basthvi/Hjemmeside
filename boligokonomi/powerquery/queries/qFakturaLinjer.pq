let
    Source = qPDF_Import,
    Rows = Table.SelectRows(Source, each [Raekketekst] <> null and Text.Trim([Raekketekst]) <> ""),
    Columns = Table.SelectColumns(Rows, {"Filnavn", "Filsti", "Forsyningsart", "TabelId", "Raekketekst"})
in
    Columns
