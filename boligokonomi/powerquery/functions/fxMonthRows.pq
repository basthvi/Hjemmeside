(invoice as record) as table =>
let
    Start = try Date.From(invoice[PeriodeStart]) otherwise null,
    Finish = try Date.From(invoice[PeriodeSlut]) otherwise null,
    Amount = try Number.From(invoice[BelobTilAnalyse]) otherwise null,
    Quantity = try Number.From(invoice[Maengde]) otherwise null,
    Valid = Start <> null and Finish <> null and Finish >= Start,
    Months = if not Valid then {} else List.Generate(() => Date.StartOfMonth(Start), each _ <= Date.StartOfMonth(Finish), each Date.AddMonths(_, 1)),
    Records = List.Transform(Months, (MonthStart) =>
        let
            MonthEnd = Date.EndOfMonth(MonthStart),
            SliceStart = if Start > MonthStart then Start else MonthStart,
            SliceEnd = if Finish < MonthEnd then Finish else MonthEnd,
            Days = Duration.Days(SliceEnd - SliceStart) + 1,
            PeriodDays = Duration.Days(Finish - Start) + 1,
            Fraction = if PeriodDays <= 0 then null else Number.From(Days) / Number.From(PeriodDays)
        in
            [Maaned = MonthStart, PeriodeStart = SliceStart, PeriodeSlut = SliceEnd, Dage = Days, Periodedage = PeriodDays, Belob = if Amount = null then null else Amount * Fraction, MaengdeFordelt = if Quantity = null then null else Quantity * Fraction]
    ),
    Result = if List.IsEmpty(Records) then #table({"Maaned", "PeriodeStart", "PeriodeSlut", "Dage", "Periodedage", "Belob", "MaengdeFordelt"}, {}) else Table.FromRecords(Records)
in
    Result
