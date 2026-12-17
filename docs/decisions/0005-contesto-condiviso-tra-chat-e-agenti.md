# ADR 0005 — Contesto condiviso tra chat e agenti

- **Tipo:** architettura e prodotto
- **Stato:** proposta
- **Data:** 10 dicembre 2026
- **Decide:** da approvare
- **Ambito:** milestone «Contesto di progetto», chat di progetto, Pensiero libero, Context Pack e integrazioni esterne

## Contesto

La [decisione 0004](0004-posizionamento-contesto-di-progetto.md) attribuisce a Lagoto la responsabilità del contesto di progetto. Il runtime costruisce già un [Context Pack per incarico](../../runtime/checkpoint.ts) con decisioni, criteri, verifiche e checkpoint. Quando il lavoro prosegue in una chat diversa o in un altro prodotto, serve un modo per sapere qual è lo stato vigente e aggiungere i cambiamenti senza ricostruire il lavoro a mano.

Il [flusso di T3 Code](https://github.com/pingdotgg/t3code/blob/main/docs/user/README.md) offre un riferimento per la navigazione fra progetti, chat e modelli. Le superfici di integrazione dei vari prodotti espongono capacità diverse. La [matrice delle integrazioni](../integrations.md#scambio-di-contesto-con-altri-agenti) indica quali percorsi studiare e quali prove servono.

## Decisione proposta

1. **Una chat di progetto con un obiettivo persistente.** Il thread conserva progetto, obiettivo e riferimenti al lavoro quando si riapre o cambia modello. Il composer permette di scegliere un modello o rivolgersi a un agente. Un agente autorizzato può chiedere a un altro una verifica e riprendere il lavoro quando arriva il risultato. La richiesta e la risposta compaiono nel thread di origine con il relativo autore. [Prodotto e UX](../product-ux.md#chat-di-progetto-e-pensiero-libero)
2. **Pensiero libero come spazio privato.** Una nuova chat senza progetto parte in Pensiero libero nel suo spazio autorizzato, con raggruppamento giornaliero nel fuso dell’utente. Lagoto può trovare un’idea pertinente e suggerire un collegamento nella vista privata. La persona conferma ogni idea e il progetto di destinazione. Il progetto riceve il passaggio selezionato con un riferimento alla fonte. Fuori dallo spazio privato, il riferimento mostra solo informazioni accessibili al destinatario. [Memoria e handoff](../memory-handoff.md#contesto-condiviso-del-progetto)
3. **La lavagna pubblica le revisioni del progetto.** Ogni revisione raccoglie visione, decisioni vigenti, lavori, blocchi, prossimi passi e riferimenti verificabili. Per i canali abilitati il connettore acquisisce gli eventi documentati di fine turno o cambio stato e registra automaticamente le novità pertinenti. Una proposta rimane riconoscibile come tale fino alla conferma. Un esito tecnico riporta la prova del sistema che lo ha osservato.
4. **Un contratto comune, adattato al canale.** Versionare il formato JSON di contesto e aggiornamenti. Esporre lettura, proposta di modifica e delega via MCP dove supportato. Gli adapter possono usare eventi, webhook o controlli periodici documentati. Per le superfici con acquisizione incompleta, indicare la copertura e offrire l’importazione selettiva dove disponibile. L’autorizzazione è verificata al momento della lettura, dell’aggiornamento e della delega. [Contratto del contesto condiviso](../memory-handoff.md#contesto-condiviso-del-progetto)
5. **Contesto selettivo e riusabile.** Il Context Pack consegna l’obiettivo, le decisioni vigenti, le novità e le prove pertinenti all’incarico e al destinatario. L’archivio autorizzato rimane consultabile per i dettagli. Identificativi, revisioni e riferimenti permettono di riusare i risultati, evitare duplicati e distinguere un aggiornamento consegnato da uno ancora in attesa.

## Alternative considerate

| Alternativa | Vantaggio | Compromesso |
| --- | --- | --- |
| Una memoria per ogni prodotto | Usa le funzioni native | Visione e avanzamento devono essere ricostruiti a ogni passaggio |
| Replicare le conversazioni complete in uno spazio comune | Rende il testo disponibile per la ricerca | Aumenta il contesto da elaborare e il perimetro di dati da autorizzare |
| Pubblicare lo stato per progetto con riferimenti alle fonti | Lo stesso lavoro è riprendibile da ambienti diversi | Richiede mappatura dei thread, aggiornamenti tracciabili e prove di compatibilità |

## Conseguenze

Le tappe proposte partono dopo la v0.1.0 dalla lavagna locale, poi aggiungono la collaborazione tra agenti. Il [nodo autogestito](0006-nodo-autogestito-e-wiki-esportabile.md) è una proposta separata. Il lavoro osservato in GitHub o in un altro sistema conserva il riferimento al record originale. I progetti e gli spazi privati hanno perimetri distinti, compresi ricerca, export e accesso degli agenti.

La [navigazione per bot, progetti e file](0007-sidebar-bot-progetti-e-file.md) propone come raggiungere chat e fonti. I [bot collegati e la regia facoltativa](0008-bot-collegati-e-regia-facoltativa.md) specificano identità, assegnazione e ritorno dell'esito usando il contratto di contesto di questo ADR.

Il collegamento Instinct–Crosswalk autorizzato nel thread è disciplinato da [ADR 0009](0009-instinct-crosswalk.md).

## Verifica

- Riaprire una chat da un altro modello e recuperare obiettivo, decisione vigente e prossimo passo dalla stessa revisione.
- Pubblicare un aggiornamento Codex, farlo leggere a un agente su un’altra superficie e verificare una risposta che faccia uso dell’aggiornamento. Ripetere il giro con una richiesta fra agenti nello stesso thread.
- Mostrare un suggerimento privato e verificare l’accesso al solo estratto approvato dopo conferma. Confrontare sulla stessa fixture i token del Context Pack e quelli del transcript completo.

## Revisioni

| Data | Modifica |
| --- | --- |
| 10 dicembre 2026 | Prima stesura |
| 11 dicembre 2026 | Collegamento alle proposte per navigazione, bot e regia |
| 17 dicembre 2026 | Collegamento alla decisione specifica per Instinct via Crosswalk |
