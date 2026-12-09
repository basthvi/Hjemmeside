let
    FolderAttempt = try Folder.Files(pInvoiceRoot),
    Files = if FolderAttempt[HasError] then #table({"Name", "Folder Path", "Extension", "Content"}, {}) else FolderAttempt[Value],
    PdfFiles = Table.SelectRows(Files, each Text.Lower([Extension]) = ".pdf"),
    FileRecords = Table.ToRecords(PdfFiles),
    OutputRecords = List.Combine(List.Transform(FileRecords, (file) =>
        let
            FileName = Text.From(file[Name]),
            FilePath = Text.From(file[Folder Path]) & FileName,
            Utility = fxUtilityFromPath(Text.From(file[Folder Path])),
            PdfAttempt = try Pdf.Tables(file[Content], [Implementation="1.3", MultiPageTables=true]),
            PdfTables = if PdfAttempt[HasError] then {} else Table.ToRecords(PdfAttempt[Value]),
            Extracted = List.Combine(List.Transform(PdfTables, (pdfTable) =>
                let
                    DataAttempt = try Table.ToRecords(pdfTable[Data]),
                    DataRows = if DataAttempt[HasError] then {} else DataAttempt[Value],
                    TableName = try Text.From(pdfTable[Id]) otherwise try Text.From(pdfTable[Name]) otherwise "PDF-tabel"
                in
                    List.Transform(DataRows, (row) => [Filnavn=FileName, Filsti=FilePath, Kildemappe=Text.From(file[Folder Path]), Forsyningsart=Utility, TabelId=TableName, Raekketekst=fxRowText(row), ImportFejl=null])
            )),
            FailedRecord = if PdfAttempt[HasError] then {[Filnavn=FileName, Filsti=FilePath, Kildemappe=Text.From(file[Folder Path]), Forsyningsart=Utility, TabelId=null, Raekketekst=null, ImportFejl=try PdfAttempt[Error][Message] otherwise "PDF kunne ikke læses"]} else {},
            EmptyRecord = if not PdfAttempt[HasError] and List.IsEmpty(Extracted) then {[Filnavn=FileName, Filsti=FilePath, Kildemappe=Text.From(file[Folder Path]), Forsyningsart=Utility, TabelId=null, Raekketekst=null, ImportFejl="PDF.Tables fandt ingen læsbare tabeller"]} else {}
        in
            List.Combine({Extracted, FailedRecord, EmptyRecord})
    )),
    Result = if List.IsEmpty(OutputRecords) then #table({"Filnavn", "Filsti", "Kildemappe", "Forsyningsart", "TabelId", "Raekketekst", "ImportFejl"}, {}) else Table.FromRecords(OutputRecords)
in
    Result
