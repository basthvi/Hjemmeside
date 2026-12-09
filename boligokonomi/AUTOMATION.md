# Automatisk opdatering og driftsvalg

## Hvad kan køre, når Excel er lukket?

Power Query i Excel opdateres, når projektmappen åbnes eller når Excel kører en opdatering. GitHub Actions kan ikke læse `C:\Boligøkonomi\Fakturaer` på din computer; en cloud-runner har ikke adgang til den lokale disk.

Python-scriptet i `scripts/refresh_export.py` kan kaldes fra Windows Task Scheduler, men det starter Excel via COM. Microsoft fraråder unattended/ikke-interaktiv Office-automatisering, fordi Office kan hænge eller kræve interaktion. Brug derfor kun scriptet som en lokal, overvåget genvej — ikke som den langsigtede garanterede tjeneste.

## Anbefalet robust løsning

1. Hold fakturaer i en mappe, som en altid tændt Windows-maskine kan nå.
2. Brug Power BI Service med en standard on-premises data gateway til lokal mappe og planlagt semantisk modelopdatering. Gateway-maskinen skal være tændt og forbundet.
3. Hvis dashboardet fortsat skal hente JSON fra GitHub Pages, tilføj efter den understøttede opdatering et særskilt, godkendt eksporttrin, der læser modellen og skriver til et **privat** datalager. Offentlig GitHub Pages egner sig ikke til navne, fakturabeløb, beboerandele eller budgetter.
4. Hvis du vil bruge Power Query Online i stedet, flyt først PDF-mappen til OneDrive/SharePoint eller brug en gateway til den lokale mappe. Planlagt refresh afhænger af datakilde, gateway og licens.

Microsoft beskriver PDF-connectorens `Pdf.Tables` og folderconnectorens rekursive filindlæsning i Power Query-dokumentationen. Excel kan opdatere forbindelser ved åbning eller mens Excel kører. Office COM uden brugerinteraktion er ikke Microsofts anbefalede unattended-platform. Se kilderne:

- [PDF connector](https://learn.microsoft.com/en-us/power-query/connectors/pdf)
- [Folder connector](https://learn.microsoft.com/en-us/power-query/connectors/folder)
- [Unattended Office automation](https://learn.microsoft.com/en-us/office/client-developer/integration/considerations-unattended-automation-office-microsoft-365-for-unattended-rpa)
- [Refresh Excel files on a local drive via Power BI and gateway](https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-excel-file-local-drive)
- [Excel connection refresh properties](https://support.microsoft.com/en-us/excel/connection-properties)

## GitHub og fortrolighed

Dette repository er offentligt. Denne første leverance indeholder kun tomme skabeloner, M-kode og tomme JSON-kontrakter. Pythoneksportens JSON bør ikke commit'es eller publiceres på GitHub Pages, før løsningen er flyttet til et privat datalager med bevidst adgangskontrol. Workflowet til publicering udskydes, fordi GitHub Actions hverken kan nå din lokale disk eller bør modtage private boligdata i et offentligt repository.
