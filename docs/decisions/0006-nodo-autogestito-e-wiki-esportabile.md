# ADR 0006 — Nodo autogestito e wiki esportabile

- **Tipo:** architettura
- **Stato:** proposta, rinviata il 14 dicembre 2026 a dopo la v0.1.0 e la tappa «Contesto locale e wiki»
- **Data:** 10 dicembre 2026
- **Decide:** da approvare
- **Ambito:** milestone «Contesto di progetto», accesso da telefono, distribuzione su NAS e pubblicazione della wiki

## Contesto

La [decisione 0004](0004-posizionamento-contesto-di-progetto.md) prevede file di progetto versionati e un’app locale. La richiesta di produrre aggiornamenti da telefono a Mac spento richiede un punto di ingresso e un writer raggiungibili durante l’assenza del desktop. Un NAS è uno degli host possibili. Uno stesso progetto open source deve poter funzionare sul solo computer oppure usare un host sempre acceso scelto dall’utente.

## Decisione proposta

1. **Due modalità con lo stesso formato.** In modalità locale il runtime del computer è il writer. In modalità autogestita, attivata esplicitamente, il nodo è l’unico writer dello stato condiviso per quello spazio. Desktop, web da telefono e connettori inviano aggiornamenti al nodo e leggono le sue revisioni. Git, file e processi locali restano accessibili tramite il rispettivo host autorizzato. Un incarico che richiede l’host offline è mostrato in attesa. [Architettura](../architecture.md#modalità-locale-e-nodo-autogestito)
2. **Distribuzione portabile.** Il nodo è un servizio distribuibile con Docker Compose su Linux `amd64` e `arm64`, da verificare su entrambe le architetture. La stessa distribuzione può girare su un NAS compatibile, un computer dedicato o un server dell’utente. Mantiene stato e coda su un volume persistente e usa credenziali revocabili per client e connettore. La UI web è protetta da autenticazione. Le integrazioni cloud ricevono accesso agli endpoint autorizzati con HTTPS secondo il loro percorso documentato. [Docker, build multipiattaforma](https://docs.docker.com/build/building/multi-platform/)
3. **Pubblicazione della wiki.** La generazione di `Stato.md`, `Decisioni.md` e `Cronologia.md` è decisa in [ADR 0005, punto 6](0005-contesto-condiviso-tra-chat-e-agenti.md#decisione) per la modalità locale. In modalità autogestita è il nodo a rigenerarla dalla revisione confermata.
4. **Sincronizzazione e ripristino a scelta dell’utente.** In locale Obsidian può aprire i file generati. Per accesso mobile a computer spento, documentare Obsidian Headless Sync come opzione su un vault dedicato fuori dalle cartelle già sincronizzate via iCloud o servizi analoghi. Headless Sync richiede un abbonamento. Per migrare da una modalità all’altra, acquisire un backup e un export, verificare l’import e assegnare la scrittura al nuovo host. [Archiviazione di Obsidian](https://obsidian.md/help/data-storage) · [Headless Sync](https://obsidian.md/help/sync/headless) · [Uso con altri servizi di sync](https://obsidian.md/help/sync/switch)

## Alternative considerate

| Alternativa | Vantaggio | Compromesso |
| --- | --- | --- |
| Pubblicazione dal solo desktop | Installazione semplice | I nuovi aggiornamenti dipendono dalla disponibilità del computer |
| Usare il vault come sistema di scrittura condiviso | Usa file immediatamente leggibili | Richiede un meccanismo separato per l’autorità sugli aggiornamenti e i permessi per agente |
| Nodo autogestito facoltativo con export aperti | Accesso continuo e controllo della destinazione | Richiede gestione di accessi, volumi, disponibilità e backup |

## Conseguenze

La proposta non è compatibile con i punti 4 e 5 della [decisione 0004](0004-posizionamento-contesto-di-progetto.md#decisione) (nessun server di Lagoto, app nativa senza server). Se approvata, deve dichiarare di sostituire quei punti per il solo profilo autogestito, come richiede il [registro](README.md#come-si-usa). Si valuta dopo la v0.1.0 e dopo la prova della tappa «Contesto locale e wiki». Il formato del contesto definito in [ADR 0005](0005-contesto-condiviso-tra-chat-e-agenti.md) è comune alle due modalità. Il ripristino comprende stato, revisioni e pubblicazioni in attesa. Dopo un guasto, il publisher può ricostruire le pagine dalla revisione confermata.

## Verifica

- A Mac spento, avviare un turno dalla chat web del nodo e verificare che revisione, Markdown e risposta di un connettore autorizzato riportino lo stesso aggiornamento.
- Ripetere lo stesso evento dopo un riavvio e verificare una sola revisione. Simulare una pubblicazione interrotta e ricostruire la wiki dallo stato confermato.
- Ripristinare un backup su un’istanza di prova, verificando revisioni, riferimenti e revoche. Esporre le garanzie di disponibilità soltanto sulle combinazioni di host e connettore collaudate. [Roadmap delle prove](../../ROADMAP.md#tappe-proposte-per-il-contesto-di-progetto)

## Revisioni

| Data | Modifica |
| --- | --- |
| 10 dicembre 2026 | Prima stesura |
| 14 dicembre 2026 | Revisione approvata da Francesco insieme a 0005: la wiki passa in ADR 0005; esplicitato il conflitto con 0004 punti 4 e 5; valutazione rinviata a dopo la tappa locale |
