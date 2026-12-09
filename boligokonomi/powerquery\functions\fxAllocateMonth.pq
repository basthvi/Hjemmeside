(expense as record, residents as table) as table =>
let
    Start = try Date.From(expense[PeriodeStart]) otherwise null,
    Finish = try Date.From(expense[PeriodeSlut]) otherwise null,
    Amount = try Number.From(expense[Belob]) otherwise null,
    ResidentRecords = Table.ToRecords(residents),
    Active = if Start = null or Finish = null then {} else List.RemoveNulls(List.Transform(ResidentRecords, (r) =>
        let
            MoveIn = try Date.From(r[Indflytningsdato]) otherwise null,
            MoveOut = try Date.From(r[Fraflytningsdato]) otherwise null,
            Share = try Number.From(r[Fordelingsandel]) otherwise null,
            From = if MoveIn = null or MoveIn < Start then Start else MoveIn,
            To = if MoveOut = null or MoveOut > Finish then Finish else MoveOut,
            Days = if To < From then 0 else Duration.Days(To - From) + 1,
            Weight = if Share = null or Share <= 0 or Days = 0 then 0 else Share * Days
        in
            if Days = 0 then null else [BeboerID = try r[BeboerID] otherwise null, Navn = try r[Navn] otherwise null, Dage = Days, Vaegt = Weight]
    )),
    TotalWeight = List.Sum(List.Transform(Active, each [Vaegt])),
    Allocated = if TotalWeight <= 0 then {[BeboerID = null, Navn = "Ikke fordelt", Dage = null, Vaegt = null, BelobFordelt = Amount, Fordelingsstatus = if List.IsEmpty(Active) then "Ingen aktive beboere" else "Mangler gyldig fordelingsandel"]} else List.Transform(Active, each [BeboerID = [BeboerID], Navn = [Navn], Dage = [Dage], Vaegt = [Vaegt], BelobFordelt = if Amount = null then null else Amount * [Vaegt] / TotalWeight, Fordelingsstatus = "Fordelt efter andel × aktive dage"]),
    InvoiceID = try expense[FakturaID] otherwise null,
    Month = try expense[Maaned] otherwise null,
    Category = try expense[Kategori] otherwise null,
    Rows = List.Transform(Allocated, each Record.Combine({[FakturaID = InvoiceID, Maaned = Month, Kategori = Category], _})),
    Result = if List.IsEmpty(Rows) then #table({"FakturaID", "Maaned", "Kategori", "BeboerID", "Navn", "Dage", "Vaegt", "BelobFordelt", "Fordelingsstatus"}, {}) else Table.FromRecords(Rows)
in
    Result
