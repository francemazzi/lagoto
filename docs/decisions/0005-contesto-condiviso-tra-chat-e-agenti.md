# ADR 0005 — Contesto condiviso tra chat e agenti

- **Tipo:** architettura e prodotto
- **Stato:** accettata
- **Data:** 10 dicembre 2026
- **Decide:** Francesco, 14 dicembre 2026, sulla versione con le revisioni del 14 dicembre
- **Ambito:** milestone «Contesto di progetto», chat di progetto, Pensiero libero, Context Pack e integrazioni esterne

## Contesto

La [decisione 0004](0004-posizionamento-contesto-di-progetto.md) attribuisce a Lagoto la responsabilità del contesto di progetto. Il runtime costruisce già un [Context Pack per incarico](../../runtime/checkpoint.ts) con decisioni, criteri, verifiche e checkpoint. Quando il lavoro prosegue in una chat diversa o in un altro prodotto, serve un modo per sapere qual è lo stato vigente e aggiungere i cambiamenti senza ricostruire il lavoro a mano.

Il [flusso di T3 Code](https://github.com/pingdotgg/t3code/blob/main/docs/user/README.md) offre un riferimento per la navigazione fra progetti, chat e modelli. Le superfici di integrazione dei vari prodotti espongono capacità diverse. La [matrice delle integrazioni](../integrations.md#scambio-di-contesto-con-altri-agenti) indica quali percorsi studiare e quali prove servono.

## Decisione

1. **Una chat di progetto con un obiettivo persistente.** Il thread conserva progetto, obiettivo e riferimenti al lavoro quando si riapre o cambia modello. Il composer permette di scegliere il modello o l’harness che prosegue il lavoro. Le deleghe fra agenti nello stesso thread (un agente che chiede una verifica a un altro e riprende al suo arrivo) restano fuori da questa decisione: coincidono con la parte di squadra sospesa dalla [decisione 0004, punto 6](0004-posizionamento-contesto-di-progetto.md#decisione) e richiedono una proposta propria. [Prodotto e UX](../product-ux.md#chat-di-progetto-e-pensiero-libero)
2. **Pensiero libero come spazio privato.** Una nuova chat senza progetto parte in Pensiero libero nel suo spazio autorizzato, con raggruppamento giornaliero nel fuso dell’utente. Lagoto può trovare un’idea pertinente e suggerire un collegamento nella vista privata. La persona conferma ogni idea e il progetto di destinazione. Il progetto riceve il passaggio selezionato con un riferimento alla fonte. Fuori dallo spazio privato, il riferimento mostra solo informazioni accessibili al destinatario. [Memoria e handoff](../memory-handoff.md#contesto-condiviso-del-progetto)
3. **La lavagna pubblica le revisioni del progetto.** Ogni revisione raccoglie visione, decisioni vigenti, lavori, blocchi, prossimi passi e riferimenti verificabili. Per i canali abilitati il connettore acquisisce gli eventi documentati di fine turno o cambio stato e ne ricava proposte di aggiornamento. Una proposta entra nella revisione solo dopo la conferma umana, come prevede la [decisione 0004, punto 5](0004-posizionamento-contesto-di-progetto.md#decisione), e rimane riconoscibile come tale fino ad allora. Un esito tecnico riporta la prova del sistema che lo ha osservato.
4. **Un contratto comune, adattato al canale.** Versionare il formato JSON di contesto e aggiornamenti. Esporre lettura e proposta di modifica via MCP locale dove supportato. Gli adapter usano eventi documentati, file o controlli periodici avviati dall’app; nessun endpoint in ascolto e nessun webhook in ingresso, coerentemente con la [decisione 0004, punto 4](0004-posizionamento-contesto-di-progetto.md#decisione). Per le superfici con acquisizione incompleta, indicare la copertura e offrire l’importazione selettiva dove disponibile. L’autorizzazione è verificata al momento della lettura e dell’aggiornamento. [Contratto del contesto condiviso](../memory-handoff.md#contesto-condiviso-del-progetto)
5. **Contesto selettivo e riusabile.** Il Context Pack consegna l’obiettivo, le decisioni vigenti, le novità e le prove pertinenti all’incarico e al destinatario. L’archivio autorizzato rimane consultabile per i dettagli. Identificativi, revisioni e riferimenti permettono di riusare i risultati, evitare duplicati e distinguere un aggiornamento consegnato da uno ancora in attesa.
6. **Wiki Markdown esportabile.** Ogni revisione confermata rigenera `Stato.md`, `Decisioni.md` e `Cronologia.md` in una cartella dedicata scelta dall’utente, fuori dalle cartelle mantenute da altri generatori. Le note riportano revisione, ora, fonti e collegamenti; le note curate a mano possono essere fonti collegate. Il contenuto si apre in Obsidian e in qualunque editor Markdown; l’export JSON versionato consente riuso e migrazione. Il punto era nella [proposta 0006](0006-nodo-autogestito-e-wiki-esportabile.md) e funziona già in modalità locale.

## Alternative considerate

| Alternativa | Vantaggio | Compromesso |
| --- | --- | --- |
| Una memoria per ogni prodotto | Usa le funzioni native | Visione e avanzamento devono essere ricostruiti a ogni passaggio |
| Replicare le conversazioni complete in uno spazio comune | Rende il testo disponibile per la ricerca | Aumenta il contesto da elaborare e il perimetro di dati da autorizzare |
| Pubblicare lo stato per progetto con riferimenti alle fonti | Lo stesso lavoro è riprendibile da ambienti diversi | Richiede mappatura dei thread, aggiornamenti tracciabili e prove di compatibilità |

## Conseguenze

Le tappe proposte partono dopo la v0.1.0 dalla lavagna locale con la wiki Markdown, poi aggiungono lettura e proposte di aggiornamento da altre superfici attraverso il contratto condiviso. La delega fra agenti resta fuori perimetro finché una decisione propria non rivaluta la parte di squadra sospesa da 0004. Il [nodo autogestito](0006-nodo-autogestito-e-wiki-esportabile.md) è una proposta separata. Il lavoro osservato in GitHub o in un altro sistema conserva il riferimento al record originale. I progetti e gli spazi privati hanno perimetri distinti, compresi ricerca, export e accesso degli agenti.

## Verifica

- Riaprire una chat da un altro modello e recuperare obiettivo, decisione vigente e prossimo passo dalla stessa revisione.
- Pubblicare un aggiornamento Codex, farlo leggere a un agente su un’altra superficie e verificare una risposta che faccia uso dell’aggiornamento.
- Confermare una decisione e verificare che `Decisioni.md` riporti la stessa revisione; un evento non confermato non compare nella wiki.
- Mostrare un suggerimento privato e verificare l’accesso al solo estratto approvato dopo conferma. Confrontare sulla stessa fixture i token del Context Pack e quelli del transcript completo.

## Revisioni

| Data | Modifica |
| --- | --- |
| 10 dicembre 2026 | Prima stesura |
| 14 dicembre 2026 | Approvata da Francesco con le revisioni: tolte delega fra agenti e webhook in ingresso, acquisizione automatica limitata a proposte confermate, aggiunta la wiki Markdown da 0006 |
