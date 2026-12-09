let
    UtilityActual = Table.SelectColumns(qForbrug, {"Maaned", "Kategori", "Belob", "Maengde", "Enhed", "AntalFakturaer"}),
    RentGrouped = Table.Group(qHusleje, {"Maaned"}, {{"Belob", each List.Sum(List.RemoveNulls([Belob])), type nullable number}, {"AntalFakturaer", each 0, Int64.Type}}),
    RentA = Table.AddColumn(RentGrouped, "Kategori", each "Husleje", type text),
    RentB = Table.AddColumn(RentA, "Maengde", each null, type nullable number),
    Rent = Table.AddColumn(RentB, "Enhed", each null, type nullable text),
    Actual = Table.Combine({UtilityActual, Table.SelectColumns(Rent, {"Maaned", "Kategori", "Belob", "Maengde", "Enhed", "AntalFakturaer"})}),
    ActualGrouped = Table.Group(Actual, {"Maaned", "Kategori"}, {{"Faktisk", each List.Sum(List.RemoveNulls([Belob])), type nullable number}, {"Maengde", each List.Sum(List.RemoveNulls([Maengde])), type nullable number}, {"Enhed", each List.First(List.RemoveNulls([Enhed]), null), type nullable text}, {"AntalFakturaer", each List.Sum([AntalFakturaer]), Int64.Type}}),
    BudgetGrouped = Table.Group(qBudget, {"Maaned", "Kategori"}, {{"Budget", each List.Sum(List.RemoveNulls([Budgetbelob])), type nullable number}}),
    Keys = Table.Distinct(Table.Combine({Table.SelectColumns(ActualGrouped, {"Maaned", "Kategori"}), Table.SelectColumns(BudgetGrouped, {"Maaned", "Kategori"})})),
    WithActual = Table.NestedJoin(Keys, {"Maaned", "Kategori"}, ActualGrouped, {"Maaned", "Kategori"}, "Actual", JoinKind.LeftOuter),
    ExpandActual = Table.ExpandTableColumn(WithActual, "Actual", {"Faktisk", "Maengde", "Enhed", "AntalFakturaer"}),
    WithBudget = Table.NestedJoin(ExpandActual, {"Maaned", "Kategori"}, BudgetGrouped, {"Maaned", "Kategori"}, "BudgetData", JoinKind.LeftOuter),
    ExpandBudget = Table.ExpandTableColumn(WithBudget, "BudgetData", {"Budget"}),
    Variance = Table.AddColumn(ExpandBudget, "Afvigelse", each if [Faktisk] = null or [Budget] = null then null else [Faktisk] - [Budget], type nullable number),
    Sorted = Table.Sort(Variance, {{"Maaned", Order.Descending}, {"Kategori", Order.Ascending}})
in
    Sorted
