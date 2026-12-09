let
    Root = Text.From(pInvoiceRoot),
    FolderAttempt = try Folder.Files(Root),
    FolderOk = not FolderAttempt[HasError],
    Pdfs = if FolderOk then Table.SelectRows(FolderAttempt[Value], each Text.Lower([Extension]) = ".pdf") else #table({"Extension"}, {}),
    Failed = Table.SelectRows(qPDF_Import, each [ImportFejl] <> null),
    Status = if not FolderOk then "Mappe ikke fundet" else if Table.RowCount(Pdfs) = 0 then "Ingen PDF-filer" else if Table.RowCount(Failed) > 0 then "Kontrollér importfejl" else "PDF-filer fundet",
    Message = if not FolderOk then "Kontrollér fakturamappens sti i tblParametre." else if Table.RowCount(Pdfs) = 0 then "Læg PDF-fakturaer i undermapperne Stroem, Vand, Fjernvarme eller Andre." else if Table.RowCount(Failed) > 0 then "Nogle PDF-filer kræver manuel kontrol; se qKontrol." else "PDF-filerne er indlæst som kandidater og afventer manuel kontrol.",
    Columns = {"Kontrolleret", "Mappe", "Forsyningsart", "Status", "AntalPDF", "AntalImportfejl", "Besked"},
    Summary = #table(Columns, {{DateTime.LocalNow(), Root, null, Status, Table.RowCount(Pdfs), Table.RowCount(Failed), Message}}),
    Categories = List.Transform({"Strøm", "Vand", "Fjernvarme", "Andre"}, (category) =>
        let
            CatRows = Table.SelectRows(qPDF_Import, each [Forsyningsart] = category),
            CountFiles = List.Count(List.Distinct(List.RemoveNulls(CatRows[Filsti]))),
            CountErrors = Table.RowCount(Table.SelectRows(CatRows, each [ImportFejl] <> null)),
            CatStatus = if CountFiles = 0 then "Tom kategori" else if CountErrors > 0 then "Kontrollér importfejl" else "PDF-filer fundet",
            CatMessage = if CountFiles = 0 then "Ingen PDF-fakturaer fundet i denne kategori." else if CountErrors > 0 then "En eller flere PDF-filer kunne ikke læses; se fanen Kontrol." else "Filerne afventer parserkontrol og manuel godkendelse."
        in
            [Kontrolleret=DateTime.LocalNow(), Mappe=null, Forsyningsart=category, Status=CatStatus, AntalPDF=CountFiles, AntalImportfejl=CountErrors, Besked=CatMessage]
    ),
    CategoryTable = Table.FromRecords(Categories, Columns),
    Result = Table.Combine({Summary, CategoryTable})
in
    Result
