# Automatisk opdatering og driftsvalg

## Hvad kan køre, når Excel er lukket?

Power Query i Excel opdateres, når projektmappen åbnes eller når Excel kører en opdatering. GitHub Actions kan ikke læse C:\Boligøkonomi\Fakturaer på din computer; en cloud-runner har ikke adgang til den lokale disk.

scripts/refresh_export.py kan kaldes fra Windows Task Scheduler, men det starter Excel via COM. Microsoft fraråder og understøtter ikke Office-automatisering fra en unattended, ikke-interaktiv proces, fordi Office kan hænge eller låse. Brug derfor kun scriptet som en lokal genvej med overvågning — ikke som den langsigtede garanterede tjeneste.

## Mulig planlagt løsning

Microsofts aktuelt dokumenterede Power BI-vej er at publicere Excels datamodel som en Power BI-semantisk model og planlægge opdateringen af modellen. Direkte upload af en lokal Excel-projektmappe med planlagt refresh er ikke længere understøttet på samme måde. For lokale fil- og mappekilder skal en passende gateway være installeret og køre.

Der er en vigtig PDF-begrænsning: Power Querys PDF-connector har produkt- og gatewayforskelle, og Microsoft angiver, at PDF ikke understøttes i Power BI Premium. Derfor skal den konkrete kombination af PDF-kilde, gatewaytype, Power BI-licens og Excel-datamodel afklares, før man lover en stabil planlagt opdatering. Excel Desktop er den lokale startløsning; denne pakke sætter ikke automatisk et Power BI-miljø op.

Selv efter planlagt datamodelopdatering kræver hjemmesiden et særskilt eksporttrin for at skrive JSON. Hold eksporten privat. Offentlig GitHub Pages må ikke få navne, fakturabeløb, beboerandele eller budgetter.

Se Microsofts dokumentation:

- [PDF connector](https://learn.microsoft.com/en-us/power-query/connectors/pdf)
- [Folder connector](https://learn.microsoft.com/en-us/power-query/connectors/folder)
- [Unattended Office automation](https://learn.microsoft.com/en-us/office/client-developer/integration/considerations-unattended-automation-office-microsoft-365-for-unattended-rpa)
- [Refresh Excel data models from a local drive via Power BI](https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-excel-file-local-drive)
- [Excel connection refresh properties](https://support.microsoft.com/en-us/excel/connection-properties)

## GitHub og fortrolighed

Dette repository er offentligt. Denne første leverance indeholder kun tomme skabeloner, M-kode og tomme JSON-kontrakter. Pythoneksportens JSON bør ikke commit'es eller publiceres på GitHub Pages, før løsningen er flyttet til et privat datalager med bevidst adgangskontrol. Workflowet til publicering udskydes, fordi GitHub Actions hverken kan nå din lokale disk eller bør modtage private boligdata i et offentligt repository.
