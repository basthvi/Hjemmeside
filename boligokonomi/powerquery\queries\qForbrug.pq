let
    Source = qFakturaMaaned,
    Grouped = Table.Group(Source, {"Maaned", "Kategori", "Enhed"}, {{"Belob", each List.Sum(List.RemoveNulls([Belob])), type nullable number}, {"Maengde", each List.Sum(List.RemoveNulls([MaengdeFordelt])), type nullable number}, {"AntalFakturaer", each List.Count(List.Distinct([FakturaID])), Int64.Type}}),
    Sorted = Table.Sort(Grouped, {{"Maaned", Order.Descending}, {"Kategori", Order.Ascending}})
in
    Sorted
