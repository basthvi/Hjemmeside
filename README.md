# Morgenbrief

Den statiske udgave bruger kun almindelig HTML, CSS og JavaScript. Alle links til CSS, JavaScript og data er relative, så projektet også virker på en GitHub Pages-adresse med repository-sti.

Temaknappen i topbjælken skifter mellem lyst og mørkt tema. Valget gemmes lokalt i browseren.

Velkomstillustrationen viser aktuelle vejrforhold for Kalundborg via Open-Meteo. Den opdateres hvert kvarter, og vejrkilden er angivet i siden.

## GitHub Pages

I repositoryets **Settings → Pages** vælges **Deploy from a branch**, branch **`main`** og mappe **`/(root)`**. Der er ikke et build-trin. Siden ligger i `index.html` i roden.

Workflowet `.github/workflows/update-news.yml` henter RSS fra DR, Børsen og Version2 hver fjerde time og kan også startes med **Actions → Opdatér Morgenbrief-nyheder → Run workflow**. Det skriver `data/nyheder.json` og committer kun den fil på `main`. Workflowet skal have lov til at skrive repository-indhold (Settings → Actions → General → Workflow permissions: **Read and write permissions**).

Scriptet `scripts/update_news.py` bruger kun Python-standardbiblioteket. Hver RSS-kilde hentes uafhængigt; fejl fra én kilde stopper ikke behandling af de andre. Nyhedskort viser overskrift, kilde, dato og et link til originalartiklen. Korte RSS-resuméer bruges kun til kategorisering og til mulige tematiske aktiekoblinger.

På højre side ligger en personlig aktieliste med de syv selskaber fra briefet. Søg efter selskab eller ticker, tilføj/fjern aktier, eller indtast en anden ticker. Listen gemmes lokalt i browseren. Hvert selskab kan åbnes i TradingViews diagramvisning; siden henter ikke kurser.

Under nyhederne og aktielisten samler et lille nyhedsbaseret segment op til tre unikke selskaber fra de nyeste overskrifter og viser overskrift, kilde og den mulige tematiske forbindelse.

## Manuel opdatering

Kør `python scripts/update_news.py` fra repository-roden. JSON-filen er tom fra start og fyldes, når scriptet eller workflowet har kørt med mindst én tilgængelig feedkilde.
