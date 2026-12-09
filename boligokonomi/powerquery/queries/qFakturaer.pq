let
    Source = qPDF_Import,
    Grouped = Table.Group(Source, {"Filsti", "Filnavn", "Kildemappe", "Forsyningsart"}, {{"Dokumenttekst", each Text.Combine(List.RemoveNulls([Raekketekst]), "#(lf)"), type text}, {"ImportFejl", each List.First(List.RemoveNulls([ImportFejl]), null), type nullable text}}),
    Supplier = Table.AddColumn(Grouped, "LeverandorMatch", each fxFindSupplier([Filnavn], [Dokumenttekst], qLeverandorer)),
    SupplierExpanded = Table.ExpandRecordColumn(Supplier, "LeverandorMatch", {"LeverandorID", "LeverandorNavn", "Forsyningsart", "ParserProfil"}, {"LeverandorID", "Leverandor", "MatchetForsyningsart", "ParserProfil"}),
    Utility = Table.AddColumn(SupplierExpanded, "Kategori", each if [MatchetForsyningsart] <> null then [MatchetForsyningsart] else [Forsyningsart], type text),
    Parsed = Table.AddColumn(Utility, "Udtraek", each fxParseInvoice([Dokumenttekst], [ParserProfil]), type record),
    Expanded = Table.ExpandRecordColumn(Parsed, "Udtraek", {"Fakturanummer", "Fakturadato", "PeriodeStart", "PeriodeSlut", "Maengde", "Enhed", "BelobExMoms", "BelobInklMoms", "Aconto", "Gebyrer", "Efterregulering", "ParserNote"}, {"Fakturanummer", "Fakturadato", "PeriodeStart", "PeriodeSlut", "Maengde", "Enhed", "BelobExMoms", "BelobInklMoms", "Aconto", "Gebyrer", "Efterregulering", "ParserNote"}),
    Amount = Table.AddColumn(Expanded, "BelobTilAnalyse", each if [BelobInklMoms] <> null then [BelobInklMoms] else [BelobExMoms], type nullable number),
    ID = Table.AddColumn(Amount, "FakturaID", each if [Fakturanummer] <> null and [LeverandorID] <> null then [LeverandorID] & "|" & Text.Trim([Fakturanummer]) else [Filsti], type text),
    Duplicates = Table.AddColumn(ID, "Dublet", (current) => if current[Fakturanummer] = null or current[LeverandorID] = null then false else Table.RowCount(Table.SelectRows(ID, (candidate) => candidate[LeverandorID] = current[LeverandorID] and candidate[Fakturanummer] = current[Fakturanummer])) > 1, type logical),
    Joined = Table.NestedJoin(Duplicates, {"FakturaID"}, qGodkendelser, {"FakturaID"}, "Kontrol", JoinKind.LeftOuter),
    Approval = Table.ExpandTableColumn(Joined, "Kontrol", {"Godkendelsesstatus", "KontrolleretDato", "KontrolleretAf", "Kontrolnotat"}, {"Godkendelsesstatus", "KontrolleretDato", "KontrolleretAf", "Kontrolnotat"}),
    DefaultApproval = Table.ReplaceValue(Approval, null, "Afventer", Replacer.ReplaceValue, {"Godkendelsesstatus"}),
    Typed = Table.TransformColumnTypes(DefaultApproval, {{"Fakturadato", type date}, {"PeriodeStart", type date}, {"PeriodeSlut", type date}, {"Maengde", type number}, {"BelobExMoms", type number}, {"BelobInklMoms", type number}, {"Aconto", type number}, {"Gebyrer", type number}, {"Efterregulering", type number}, {"BelobTilAnalyse", type number}})
in
    Typed
