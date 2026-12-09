let
    UtilityBase = Table.SelectColumns(qFakturaMaaned, {"FakturaID", "Maaned", "Kategori", "PeriodeStart", "PeriodeSlut", "Belob"}),
    RentA = Table.AddColumn(qHusleje, "FakturaID", each "HUSLEJE|" & (if [PostID] = null then Date.ToText([Maaned], "yyyy-MM") else [PostID]), type text),
    RentB = Table.AddColumn(RentA, "Kategori", each "Husleje", type text),
    RentC = Table.AddColumn(RentB, "PeriodeStart", each Date.StartOfMonth([Maaned]), type date),
    RentD = Table.AddColumn(RentC, "PeriodeSlut", each Date.EndOfMonth([Maaned]), type date),
    Rent = Table.SelectColumns(RentD, {"FakturaID", "Maaned", "Kategori", "PeriodeStart", "PeriodeSlut", "Belob"}),
    Expenses = Table.Combine({UtilityBase, Rent}),
    Records = Table.ToRecords(Expenses),
    Allocations = List.Combine(List.Transform(Records, each Table.ToRecords(fxAllocateMonth(_, qBeboere)))),
    Result = if List.IsEmpty(Allocations) then #table({"FakturaID", "Maaned", "Kategori", "BeboerID", "Navn", "Dage", "Vaegt", "BelobFordelt", "Fordelingsstatus"}, {}) else Table.FromRecords(Allocations),
    Sorted = Table.Sort(Result, {{"Maaned", Order.Descending}, {"Kategori", Order.Ascending}, {"Navn", Order.Ascending}})
in
    Sorted
