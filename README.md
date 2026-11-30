# Morgenbrief

En responsiv, statisk dansk morgenbrief uden build-trin. Alle sidefiler ligger i repository-roden, og CSS/JavaScript indlæses med relative stier, så siden virker på `https://<bruger>.github.io/<repo>/`.

## Publicér med GitHub Pages

1. Åbn repositoryets **Settings → Pages**.
2. Under **Build and deployment** vælg **Deploy from a branch**.
3. Vælg branch **`main`** og mappe **`/(root)`**, og gem.
4. Vent på GitHub Pages-udgivelsen. Siden vil være tilgængelig på `https://basthvi.github.io/Hjemmeside/`.

Der kræves ikke et build-trin eller en workflow-fil. Repositoryet indeholder en almindelig `index.html` i roden. Pages skal være slået til for repositoryet; ændringen af denne indstilling skal foretages af en repository-administrator.

## Kurser og privatliv

Aktuelle og historiske dagskurser samt instrumentsøgning hentes fra Yahoo Finance Chart/Search-endpoints gennem `corsproxy.io`. Det er en uofficiel datakilde, og kurser kan være forsinkede eller utilgængelige. Siden viser en fejl i stedet for at opfinde en kurs. Proxy og Yahoo-kald er samlet i funktionen `yahooRequest` i `app.js`, så datakilden kan udskiftes ét sted.

Portefølje og køb gemmes i browserens `localStorage` på den lokale enhed. Data sendes ikke til repositoryet. Beregninger foretages pr. instrument i dets handelsvaluta; beløb i forskellige valutaer lægges ikke sammen. Kurtage, skat og valutaomkostninger indgår ikke.

Nyhedslisten henter aktuelle overskrifter fra DR, TV 2 og Finans' RSS-feeds gennem den samme browserkompatible proxy. Den samler artikler fra de seneste 36 timer; kategorier tilordnes automatisk ud fra overskrift og resumé. RSS-kilder og proxy kan være utilgængelige; i så fald vises en fejl i nyhedskolonnen.
