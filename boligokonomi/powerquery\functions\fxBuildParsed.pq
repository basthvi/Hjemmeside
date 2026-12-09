(documentText as nullable text, unit as text) as record =>
[
    Fakturanummer = fxLabeledText(documentText, {"Fakturanummer", "Faktura nr.", "Faktura nr", "Invoice number", "Invoice no"}),
    Fakturadato = fxDateAfterLabels(documentText, {"Fakturadato", "Invoice date", "Dato for faktura"}),
    PeriodeStart = fxDateAfterLabels(documentText, {"Forbrugsperiode fra", "Periode fra", "Startdato", "Forbrug fra", "Start of period"}),
    PeriodeSlut = fxDateAfterLabels(documentText, {"Forbrugsperiode til", "Periode til", "Slutdato", "Forbrug til", "End of period"}),
    Maengde = fxNumberAfterLabels(documentText, {"Forbrug", "Forbrug i perioden", "Mængde", "Maengde", "Forbrugt", "Consumption"}),
    Enhed = unit,
    BelobExMoms = fxNumberAfterLabels(documentText, {"Beløb ekskl. moms", "Beløb eksklusive moms", "Subtotal ekskl. moms", "Netto"}),
    BelobInklMoms = fxNumberAfterLabels(documentText, {"Beløb inkl. moms", "Beløb inklusive moms", "Total inkl. moms", "At betale", "I alt"}),
    Aconto = fxNumberAfterLabels(documentText, {"Aconto", "A conto", "Betalt aconto"}),
    Gebyrer = fxNumberAfterLabels(documentText, {"Gebyr", "Gebyrer", "Administrationsgebyr"}),
    Efterregulering = fxNumberAfterLabels(documentText, {"Efterregulering", "Regulering", "Korrektion"})
]
