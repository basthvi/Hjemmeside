let
    Source = qFakturaerGodkendt,
    AddSlices = Table.AddColumn(Source, "Maanedsrækker", each fxMonthRows(_), type table),
    WithoutOriginalPeriod = Table.RemoveColumns(AddSlices, {"PeriodeStart", "PeriodeSlut"}),
    Expanded = Table.ExpandTableColumn(WithoutOriginalPeriod, "Maanedsrækker", {"Maaned", "PeriodeStart", "PeriodeSlut", "Dage", "Periodedage", "Belob", "MaengdeFordelt"}, {"Maaned", "PeriodeStart", "PeriodeSlut", "Dage", "Periodedage", "Belob", "MaengdeFordelt"})
in
    Expanded
