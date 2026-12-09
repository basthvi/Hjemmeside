let
    Rows = #table({"Filnavn", "Forespørgsel", "Dataklassifikation", "Omfang"}, {
        {"fakturaer.json", "qFakturaerGodkendt", "Fortrolig", "Godkendte fakturaer uden lokale filstier"},
        {"forbrug.json", "qForbrug", "Fortrolig", "Månedligt forbrug og udgifter"},
        {"beboere.json", "qBeboere", "Persondata", "Beboeridentitet og fordelingsandele"},
        {"fordeling.json", "qFordeling", "Persondata/økonomi", "Fordelt beløb pr. beboer"},
        {"budget.json", "qBudget", "Fortrolig", "Budget pr. måned og kategori"}
    }),
    Note = Table.AddColumn(Rows, "Standard", each "schemaVersion, exportedAt, records"),
    Safety = Table.AddColumn(Note, "Sikkerhed", each "Eksportér kun lokalt. Offentlig GitHub Pages kan vise disse data til alle.")
in
    Safety
