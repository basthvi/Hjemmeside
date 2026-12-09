let
    Invoices = Table.ToRecords(qFakturaer),
    Issues = List.Combine(List.Transform(Invoices, (r) => List.RemoveNulls({
        if r[ImportFejl] <> null then [FakturaID=r[FakturaID], Filnavn=r[Filnavn], Kontrolpunkt="PDF-import", Detalje=r[ImportFejl], Alvorlighed="Fejl"] else null,
        if r[LeverandorID] = null then [FakturaID=r[FakturaID], Filnavn=r[Filnavn], Kontrolpunkt="Leverandør", Detalje="Ingen leverandørregel matchede. Tilføj en regel i tblLeverandorer.", Alvorlighed="Kontrol"] else null,
        if r[Fakturanummer] = null then [FakturaID=r[FakturaID], Filnavn=r[Filnavn], Kontrolpunkt="Fakturanummer", Detalje="Fakturanummer kunne ikke udtrækkes sikkert.", Alvorlighed="Kontrol"] else null,
        if r[Fakturadato] = null then [FakturaID=r[FakturaID], Filnavn=r[Filnavn], Kontrolpunkt="Fakturadato", Detalje="Fakturadato mangler eller kunne ikke læses.", Alvorlighed="Kontrol"] else null,
        if r[PeriodeStart] = null or r[PeriodeSlut] = null then [FakturaID=r[FakturaID], Filnavn=r[Filnavn], Kontrolpunkt="Forbrugsperiode", Detalje="Start eller slut på forbrugsperioden skal kontrolleres.", Alvorlighed="Kontrol"] else null,
        if r[BelobTilAnalyse] = null then [FakturaID=r[FakturaID], Filnavn=r[Filnavn], Kontrolpunkt="Beløb", Detalje="Beløb kunne ikke udtrækkes sikkert.", Alvorlighed="Kontrol"] else null,
        if r[Dublet] then [FakturaID=r[FakturaID], Filnavn=r[Filnavn], Kontrolpunkt="Dublet", Detalje="Samme leverandør og fakturanummer findes mere end én gang.", Alvorlighed="Fejl"] else null,
        if r[Godkendelsesstatus] = "Afventer" then [FakturaID=r[FakturaID], Filnavn=r[Filnavn], Kontrolpunkt="Godkendelse", Detalje="Fakturaen tæller først med efter manuel godkendelse i tblFakturaKontrol.", Alvorlighed="Afventer"] else null,
        if r[ParserNote] <> null then [FakturaID=r[FakturaID], Filnavn=r[Filnavn], Kontrolpunkt="Parser", Detalje=r[ParserNote], Alvorlighed="Manuel kontrol"] else null
    }))),
    Result = if List.IsEmpty(Issues) then #table({"FakturaID", "Filnavn", "Kontrolpunkt", "Detalje", "Alvorlighed"}, {}) else Table.FromRecords(Issues)
in
    Result
