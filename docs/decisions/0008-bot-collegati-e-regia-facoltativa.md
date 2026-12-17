# ADR 0008 — Bot collegati e regia facoltativa

- **Tipo:** architettura e prodotto
- **Stato:** proposta
- **Data:** 11 dicembre 2026
- **Decide:** da approvare
- **Ambito:** bot creati in Lagoto, assistenti esterni, delega dal progetto dopo la v0.1.0

Il percorso nativo per gli incarichi Instinct via Crosswalk è stato approvato e collaudato separatamente in [ADR 0009](0009-instinct-crosswalk.md).

## Contesto

Orca crea bot persistenti che usano un harness supportato. Un bot può passare un lavoro di codice a un worker in un workspace dedicato. Le chat di gruppo permettono menzioni fra bot Orca, anche su host abbinati. L'orchestrazione CLI aggiunge run, assegnazioni, worker supervisionati, messaggi e punti di decisione. L'importazione locale esaminata cerca OpenClaw, Hermes e OpenBot e mappa l'origine al bot Orca creato dall'importazione. Questo codice riguarda quelle tre origini. [Bot Orca](https://orca.dev/docs/bots) · [Orchestrazione Orca](https://orca.dev/docs/cli/orchestration) · [Importazione nel sorgente](https://github.com/stablyai/orca/blob/4717e18fea1cf4d745d7a015728a66132c3d861b/src/main/bots/bot-import-sources.ts)

Lagoto ha già profili e adapter runtime. L'[ADR 0005](0005-contesto-condiviso-tra-chat-e-agenti.md) propone il Context Pack e lo scambio autorizzato nel thread. L'[ADR 0004](0004-posizionamento-contesto-di-progetto.md) sospende la milestone Cowork di [ADR 0003](0003-cowork.md). La proposta riguarda la sola delega di incarichi su contesto di progetto.

## Decisione proposta

1. **Creare o collegare un bot.** Un bot creato in Lagoto ha nome, istruzioni e un profilo runtime scelto dall'utente. Un bot esterno mantiene identità e memoria nel suo servizio. La voce in Lagoto registra il collegamento, i progetti autorizzati e le capacità verificate per quell'account e canale: apertura nel servizio, invio, ricezione dell'esito ed eventuale annullamento. Se è disponibile solo l'apertura esterna, la voce offre quella funzione. Importare una configurazione e collegare il bot esistente sono operazioni distinte.
2. **Assegnazione diretta e regia su richiesta.** L'utente può dare un incarico a un bot direttamente. Se sceglie la Regia per un lavoro di progetto, un bot coordinatore selezionato dall'utente propone o assegna un incarico a un bot abilitato entro il mandato ricevuto. Il primo incremento prevede un incarico a un solo destinatario, con ritorno del risultato nel thread originale. Lagoto applica autorizzazioni e tracciamento. I poteri del coordinatore derivano dal mandato per quel progetto, anche quando il destinatario dispone di altre integrazioni.
3. **Richiesta ed esito correlati.** Ogni invio identifica progetto, incarico, mittente, destinatario, revisione del Context Pack e riferimento all'autorizzazione. Trasmettere solo i passaggi e i file pertinenti. Mostrare consegna, eventuale attesa, risultato verificato e fonte come stati distinti. Se l'esito è incerto, riconciliare prima di ripetere l'invio. Un risultato può proporre un aggiornamento secondo l'ADR 0005. Gli effetti esterni passano dalle conferme applicabili e le scritture sui worktree rispettano il vincolo di un solo writer.
4. **Scegliere i componenti dopo la prova dei canali.** Usare inizialmente gli adapter Lagoto e un solo percorso esterno. Il precedente Orca per correlare richieste e risposte è utile come riferimento. Il suo codice di gruppo risolve destinatari e chat Orca e usa la sua infrastruttura di messaggistica, quindi il collegamento ai bot personali richiede adapter specifici anche se si porta una parte del codice MIT. [Instradamento chat Orca nel sorgente](https://github.com/stablyai/orca/blob/4717e18fea1cf4d745d7a015728a66132c3d861b/src/main/runtime/rpc/methods/orchestration/messaging/bot-group-request-chat.ts) · [Adapter Lagoto](../../runtime/adapters.ts)

## Una chat di progetto, più interlocutori

La conversazione rimane aperta al centro mentre cambia il destinatario. In alto nella sidebar bastano i bot scelti dall'utente, per esempio Giada, Dot, Muse, Instinct e i bot creati in Lagoto. Il menu `@` mostra i destinatari disponibili nel progetto, con servizio e modalità di consegna. Sotto Giada si può espandere il team collegato senza aggiungere una riga principale per ogni agente. La conversazione privata di ciascun bot rimane separata come previsto dall'[ADR 0007](0007-sidebar-bot-progetti-e-file.md).

### Cosa riprendere da Orca

- Orca risolve le [menzioni](https://github.com/stablyai/orca/blob/4717e18fea1cf4d745d7a015728a66132c3d861b/src/shared/bots/bot-group-mentions.ts#L169-L219) fra i membri della stanza. Senza menzioni può rivolgersi a tutti, a un bot predefinito o a nessuno. Blocca omonimi ambigui e destinatari iniziali sconosciuti.
- Prima della [consegna](https://github.com/stablyai/orca/blob/4717e18fea1cf4d745d7a015728a66132c3d861b/src/main/bots/bot-group-delivery.ts#L55-L120) verifica la revisione del gruppo e registra un messaggio con i turni dei destinatari. La [delega fra bot](https://github.com/stablyai/orca/blob/4717e18fea1cf4d745d7a015728a66132c3d861b/src/main/bots/bot-group-mention-handoffs.ts#L74-L133) conserva la richiesta iniziale e scarta attivazioni duplicate. Le [menzioni nelle risposte](https://github.com/stablyai/orca/blob/4717e18fea1cf4d745d7a015728a66132c3d861b/src/shared/bots/bot-group-mentions.ts#L142-L168) attivano solo membri locali. Questo meccanismo da solo non raggiunge un assistente esterno.
- In Lagoto il [registro della conversazione](../../runtime/migrations/003-conversation.sql) è legato al lavoro e alle esecuzioni. Per una chat di progetto serve conservare separatamente il thread visibile, il messaggio di origine e ciascun incarico, anche quando il servizio esterno cambia sessione. Riprendere da Orca la risoluzione dei destinatari e i controlli sulla consegna. Lasciare a ciascun connettore il trasporto.

### Comportamento proposto

| Messaggio nella stessa chat | Consegna e risposta |
| --- | --- |
| `@Dot riassumi il brief` | Se abilitato, riceve solo Dot. La risposta cita il messaggio e la versione del brief. |
| `@Giada verifica le scadenze` | Riceve Giada. Può coordinare il team solo entro il mandato concesso. |
| `@Giada/Analista controlla i costi` | «Analista» è un esempio di membro selezionabile. Lagoto mostra «via Giada» prima dell'invio. Il servizio riceve un incarico con destinatario esplicito. |
| `@Muse confronta le due proposte` | L'utente seleziona i due contributi da condividere. Muse non riceve automaticamente la cronologia né gli altri file. |
| Nessuna menzione | Mostrare il destinatario predefinito della chat, se scelto. Altrimenti chiedere di selezionarlo prima dell'invio. |

Nel primo incremento si alternano più bot nello stesso thread, con un destinatario per messaggio. «Rispondi» preseleziona l'autore raggiungibile attraverso il percorso originale. Con più destinatari espliciti il composer richiede di sceglierne uno. In seguito si potrà inviare a più bot con un incarico separato per ciascuno e una sintesi facoltativa. Una menzione nel testo generato, citato o allegato non avvia altri incarichi.

### Giada come unico collegamento a Grok Bot

Distinguere il collegamento autenticato, il membro richiesto e chi ha effettivamente risposto. Risolvere la selezione in identificativi stabili e ricontrollare appartenenza e permessi all'invio. Se il team cambia o due nomi coincidono, fermare l'invio finché il destinatario è certo. Associare ogni risposta alla richiesta salvata localmente, anche se arriva fuori ordine.

Grok documenta [chat di gruppo con bot cloud](https://docs.grok.com/grok-bot/create-a-team-bot) e [trigger di routine](https://docs.grok.com/grok-bot/routine-triggers). Resta da dimostrare che una routine di Giada possa indirizzare un membro specifico e ottenere una ricevuta che ne identifichi l'autore. Abilitare il tag del membro solo dopo questa prova. Se si riceve solo un resoconto di Giada, mostrarlo a suo nome. Per raggiungere direttamente un membro privo di delega verificata si potrà valutare una routine dedicata.

## Fattibilità per bot esistenti

| Bot | Percorso documentato | Quanto è verificato |
| --- | --- | --- |
| Grok Bot | Webhook per avviare una routine configurata sul bot esistente, MCP remoto per fargli leggere il contesto e proporre un risultato | Primo candidato esterno. La risposta HTTP del trigger attesta l'accettazione della richiesta. Il 12 dicembre un bot isolato dell'account ha restituito il risultato nel thread sintetico. Restano da provare la chat nativa e la delega di Giada. Grok Build via ACP è un prodotto distinto. [Routine](https://docs.grok.com/grok-bot/routine-triggers#webhooks) · [MCP](https://docs.grok.com/grok-bot/mcp) · [Grok Build](https://docs.grok.com/build/overview) |
| Dot | Sottoscrizione a eventi MCP per i Dot supportati e abilitati nel workspace | Da verificare collegamento dell'istanza, recapito dell'evento, restituzione del risultato e controlli dello spazio. [OpenAI MCP Events](https://developers.openai.com/plugins/build/mcp-events) |
| Meta Muse | [Connettore personalizzato](https://www.meta.com/en-gb/help/superintelligence/1687253048996149/) | Da verificare se Muse può ricevere un incarico da inattiva, con quale ritardo e come restituisce il risultato. [Fonti T31](../sources.md) |
| Instinct | Casella Crosswalk interrogata dal runtime locale di Lagoto | Verificato il giro nativo su un incarico in sola lettura e il ritorno dopo la riapertura del thread. [ADR 0009](0009-instinct-crosswalk.md) |

Per una prova cloud serve un endpoint autorizzato e raggiungibile quando il connettore deve leggere il contesto o restituire l'esito. La prova locale parte con un profilo già supportato e mantiene indipendente la modalità desktop. Il nodo autogestito è una scelta separata in [ADR 0006](0006-nodo-autogestito-e-wiki-esportabile.md). [Matrice delle integrazioni](../integrations.md#scambio-di-contesto-con-altri-agenti)

### Verifica Grok Bot dell'11 dicembre 2026

| Passaggio | Evidenza | Esito |
| --- | --- | --- |
| Accesso al bot dell'utente | L'app desktop era autenticata e mostrava il bot principale con le sue routine. Dalla ricerca nell'app non è emersa una configurazione Lagoto già utilizzabile per la prova. | Accesso all'istanza confermato dalla UI. Nessuna routine di prova invocata. |
| Avvio da Lagoto | Grok documenta un POST autenticato al webhook di **una routine già configurata**. La routine riceve il JSON dell'incarico. HTTP 200 indica accettazione del trigger. Un eventuale filtro può escludere l'evento. Il deep link apre il composer di Grok Bot con una bozza da inviare a mano. | Trasporto di avvio documentato. Da provare su una routine dedicata con un incarico sintetico. [Webhook](https://docs.grok.com/grok-bot/routine-triggers#webhooks) · [Deep link](https://docs.grok.com/grok-bot/deep-links) |
| Ritorno nello stesso thread di Lagoto | La documentazione colloca l'esito della routine nella chat di Grok Bot. Grok Bot può chiamare tool su un server MCP remoto, mentre le sottoscrizioni MCP Events risultano ancora indisponibili. Il webhook di avvio non restituisce il risultato del lavoro. | Percorso proposto tramite una chiamata MCP esplicita di Grok Bot a un endpoint Lagoto autorizzato. Esito nello stesso thread ancora da provare. [Routine](https://docs.grok.com/grok-bot/skills-routines-and-automations) · [MCP](https://docs.grok.com/grok-bot/mcp) |

Per la prova end-to-end, Lagoto registra l'ID dell'incarico e il thread di partenza prima dell'invio. Il webhook riceve l'ID e un incarico sintetico, ad esempio restituire una parola di controllo. La routine invoca il tool MCP di ritorno con l'ID e il testo prodotto. Il ricevitore autentica il connettore, verifica che l'incarico sia assegnato a quel bot e appende il risultato al thread attraverso l'associazione salvata da Lagoto. La prova riesce quando si rileggono lo stesso thread e lo stesso risultato dopo aver riaperto la chat, e un secondo invio dello stesso risultato lascia una sola risposta. Servono un webhook dedicato e un ricevitore MCP raggiungibile. Durante questa verifica non sono stati configurati e il repository non espone ancora il flusso di invio e ritorno per Grok Bot.

### Prova programmata del 12 dicembre 2026

Alle 02:00 CET, il Mac era bloccato e lo sblocco automatico è fallito. La prova si è fermata prima della creazione della routine, del collegamento MCP e dell'invio al webhook. L'esecuzione sul bot e il ritorno nella chat reale di Lagoto rimangono da verificare.

La parte di ritorno è stata provata in locale con un ricevitore temporaneo Streamable HTTP su loopback e un client dell'SDK Python MCP 1.30.0. Il ricevitore ha restituito HTTP 401 senza credenziale. Con la credenziale temporanea sono riuscite l'inizializzazione, la scoperta del tool e la chiamata con ID e risultato sintetici. Riaprendo il database di prova, il thread associato all'ID conteneva il risultato una sola volta dopo un secondo invio, il thread di controllo era vuoto e un ID estraneo era stato rifiutato. Il ricevitore è stato chiuso e il database temporaneo eliminato.

### Secondo tentativo del 12 dicembre 2026 con Grok Bot

| Passaggio | Osservazione |
| --- | --- |
| Avvio dal mittente di prova | Un solo POST autenticato al webhook della routine isolata «Lagoto test richiesta» ha restituito HTTP 200. La routine era configurata con il solo trigger webhook. |
| Esecuzione e ritorno MCP | Il bot di prova creato nell'account personale ha chiamato una volta il tool `restituisci_esito` del connettore temporaneo HTTPS Streamable HTTP. Il ricevitore ha osservato la chiamata e ha restituito «ricevuto». Grok Bot ha riportato nella propria chat lo stesso ID sintetico e la stessa ricevuta. |
| Rilettura del thread di partenza | Il ricevitore ha associato l'ID `LGT-1212-Q7M4` al thread di prova registrato prima del POST. Riaprendo il database, il thread originale conteneva una sola risposta «QUARZO» e quello di controllo era vuoto. La deduplicazione a fronte di un secondo invio è coperta dalla precedente prova locale. |
| Chiusura | La routine risulta sospesa e il connettore di prova è stato disinstallato. Ricevitore, mittente di prova e tunnel sono stati chiusi. |

Il giro webhook → Grok Bot → MCP → thread sorgente è riuscito con il servizio Grok Bot reale e un thread sintetico fuori dal repository. La chat nativa di Lagoto resta da verificare quando disporrà di un ingresso per correlare e registrare la risposta nel thread autorizzato.

## Conseguenze

La sidebar può rendere raggiungibili bot con capacità diverse. La prima regia usa assegnazioni tracciate per un singolo lavoro. Gruppi persistenti, grafo di dipendenze, automazioni e team di worker restano nella valutazione di un'eventuale ripresa di Cowork. Il cambio di portata richiede una decisione sulla sospensione in [ADR 0004](0004-posizionamento-contesto-di-progetto.md).

## Verifica

- Eseguire un incarico diretto con un profilo locale, poi assegnare dallo stesso thread un incarico in Regia. Verificare che il risultato riporti autore, incarico e revisione del contesto.
- Ripetere il flusso con un Grok Bot collegato. Osservare prima l'accettazione del trigger, poi un risultato leggibile associato alla stessa richiesta. Provare revoca, contesto di un progetto diverso, ritardi, invio ripetuto e fallimento della riconciliazione.
- Abilitare la delega a Dot o Muse quando la stessa prova riesce per la superficie e l’account interessati. Per Instinct si applica [ADR 0009](0009-instinct-crosswalk.md). Per i bot con sola apertura esterna, verificare che la UI apra l'istanza prevista.
- Nello stesso thread inviare due richieste sintetiche a bot diversi e far rientrare gli esiti in ordine inverso. Dopo la riapertura verificare autore, messaggio di origine, assenza di duplicati e thread di controllo vuoto.
- Provare due membri distinti tramite il solo collegamento a Giada. Verificare dai rispettivi registri chi ha eseguito ogni incarico. Ripetere con membro rimosso e con un tag citato in una risposta, verificando che nessuno dei due casi produca un nuovo invio.

## Revisioni

| Data | Modifica |
| --- | --- |
| 11 dicembre 2026 | Prima stesura |
| 11 dicembre 2026 | Riscontro sull'istanza Grok Bot e criteri per verificare il ritorno nello stesso thread |
| 12 dicembre 2026 | Documentati il blocco all'accesso a Grok Bot e l'esito della prova locale di correlazione MCP |
| 12 dicembre 2026 | Verificato il giro con Grok Bot reale e rilettura nel thread sintetico |
| 13 dicembre 2026 | Chat unica, menzioni e verifica della delega al team tramite Giada |
| 17 dicembre 2026 | Collegamento al percorso Instinct–Crosswalk approvato in ADR 0009 |
