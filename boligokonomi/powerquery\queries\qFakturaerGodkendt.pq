let
    Source = qFakturaer,
    Approved = Table.SelectRows(Source, each [Godkendelsesstatus] = "Godkendt" and [Dublet] = false and [Fakturadato] <> null and [PeriodeStart] <> null and [PeriodeSlut] <> null and [BelobTilAnalyse] <> null and [PeriodeSlut] >= [PeriodeStart])
in
    Approved
