# Integrazioni, modelli e accesso

**Stato:** specifica e adapter sperimentali della v0.1.0, matrice proposta per lo scambio di contesto · **Aggiornamento:** 10 dicembre 2026. Gli smoke della beta sono nel [report](evidence/implementation-2026-10-05.md).

## Separare cinque dimensioni

Provider di inferenza, modello, harness, account e telemetria sono componenti diversi. “Qwen” può identificare un modello cloud, un modello locale o l’harness Qwen Code; la UI deve conservare questa distinzione nel profilo. “Kimi” non implica che una subscription Kimi Code possa pagare richieste API Moonshot.

Ogni run registra harness/versione, endpoint, profilo account opaco, modello richiesto e risolto, modalità, permessi, finestra configurata, tokenizer e quantizzazione se noti. Se il modello effettivo non è riportato, rimane non verificato. Non sostituirlo silenziosamente dopo un errore.

| Percorso pianificato | Accesso | Responsabile dell’esecuzione | Gate |
| --- | --- | --- | --- |
| Codex | Login/sessione nel percorso ufficiale; API separata se configurata | Codex App Server su stdio | P00, P06 |
| Claude Code | Binario ufficiale con login nativo dell’utente | CLI ufficiale e stream documentato | P00, P06 |
| Qwen cloud | Piano/endpoint ModelStudio compatibile o API configurata | Qwen Code SDK dietro adapter | P00, P06 |
| Kimi cloud | API Moonshot con credenziale e piano propri | Qwen Code SDK dietro adapter | P00, P06 |
| Modello locale | Server Ollama e modello disponibile sul Mac | Qwen Code SDK + Ollama | P00, P06 |
| Endpoint personalizzato | Configurazione avanzata, credenziale vincolata alla destinazione | Adapter Qwen, solo combinazioni provate | Dopo gate specifico, senza garanzia universale |
| Cursor | Autenticazione CLI e ACP documentati | Adapter ACP stdio obbligatorio nella beta | P00, P10 |
| Kimi Code nativo / Grok multi-agent | Percorsi distinti da studiare se richiesti | Eventuale adapter futuro | Fuori dall’MVP iniziale |

Le fonti per i percorsi sopra sono nel [registro tecnico](sources.md). La [matrice di compatibilità](compatibility.md) conserva lo stato non verificato finché manca evidenza sulla combinazione esatta.

## Autenticazione e credenziali

Lagoto avvia i flussi ufficiali senza estrarre cookie o token da altri client. Le API key gestite dall’app sono salvate nel Keychain; database, log, Context Pack ed export contengono soltanto riferimenti opachi. I segreti dei login nativi restano al tool ufficiale. Il flusso deve distinguere accesso assente, scaduto, annullato e revocato.

Non ereditare tutte le variabili d’ambiente nei processi figli. L’adapter deve filtrare l’ambiente e provare l’isolamento anche quando lo SDK unisce le opzioni all’ambiente del processo chiamante. Configurazioni personali, MCP, plugin, permessi permissivi e comunicazioni fra sessioni dell’harness non devono diventare attivi implicitamente nel profilo Lagoto.

Account, segreto ed endpoint sono un insieme vincolato. Modificare destinazione o regione invalida la precedente associazione finché non viene confermata la nuova. Login fallito non autorizza fallback da subscription ad API, cambio account o acquisto. Il refresh di una stessa identità è coordinato per evitare race; il logout blocca nuove run e gestisce quelle attive con stop dichiarato.

Per Claude Code, il percorso selezionato è il binario ufficiale con autenticazione propria dell’utente. La documentazione distingue questo utilizzo dalla raccolta o intermediazione di credenziali OAuth in applicazioni terze; verificare termini e distribuzione in P00, senza costruire un login alternativo. [Fonte Anthropic](https://code.claude.com/docs/en/legal-and-compliance), consultata il 28 settembre 2026.

## Vincoli specifici da verificare

**Qwen Code.** Lo SDK TypeScript è dichiarato sperimentale; documenta un CLI incluso e richiede Node.js almeno 22. Le superfici di interruzione, permessi, streaming e usage vanno provate nella versione fissata. Le modalità permissive e le allowlist di auto-approvazione non sono una sandbox. `interrupt` del turno e chiusura della sessione sono operazioni diverse. [SDK ufficiale](https://qwenlm.github.io/qwen-code-docs/en/developers/sdk-typescript/), consultato il 28 settembre 2026.

La pagina corrente di autenticazione segnala la fine del free tier Qwen OAuth dal 15 aprile 2026; alcune configurazioni/esempi conservano nomi OAuth. Per onboarding e piani prevale la pagina auth corrente, senza promettere un’offerta legacy. [Autenticazione](https://qwenlm.github.io/qwen-code-docs/en/users/configuration/auth/), consultata il 28 settembre 2026.

**Kimi.** Il servizio gestito Kimi Code usa un percorso distinto dall’API Moonshot: gli endpoint documentati includono `https://api.kimi.com/coding/v1` e `https://api.moonshot.ai/v1`. Credenziali, prodotto e quota non sono intercambiabili. La scelta iniziale di Lagoto riguarda Kimi tramite API; ACP del CLI nativo è un’alternativa futura. [Variabili di Kimi](https://www.kimi.com/code/docs/en/kimi-code-cli/configuration/env-vars.html) e [CLI](https://www.kimi.com/code/docs/en/kimi-code-cli/reference/kimi-command.html), consultati il 28 settembre 2026.

**Locale.** La compatibilità OpenAI di Ollama copre una parte dell’API. `localhost` non dimostra inferenza offline: il server può esporre anche modelli cloud. Il profilo “Locale” deve identificare modello e destinazione effettivi. Contesto e parallelismo aumentano l’uso di memoria; caricamento, coda e inferenza richiedono timeout distinti. [Compatibilità](https://docs.ollama.com/api/openai-compatibility) e [FAQ](https://docs.ollama.com/faq), consultate il 28 settembre 2026.

Default progettuale: una generazione locale attiva per profilo, senza scaricare modelli o avviare server installati altrove di nascosto. Se il server è esterno a Lagoto, non terminarlo globalmente per fermare una richiesta. Il test offline comprende inferenza, tool, embedding e telemetria; una tool call di rete resta un’operazione online anche con inferenza locale.

## Telemetria e batteria

`UsageProvider` è separato dall’esecuzione. L’assenza di una quota non deve impedire il recupero del task. I cataloghi modelli sono rilevati quando documentati, altrimenti configurati e validati; un nome inserito manualmente non certifica tool calling o dimensione del contesto.

Codex documenta `account/rateLimits/read`, con bucket in `rateLimitsByLimitId`, percentuale usata, durata della finestra e reset; `planType` può essere disponibile. Queste sono misure account. L’eventuale usage giornaliero non è un’entitlement di token. Login ChatGPT e API key non garantiscono la stessa telemetria. [App Server](https://learn.chatgpt.com/docs/app-server), consultato il 28 settembre 2026.

Per le altre integrazioni non si presume un endpoint quota utilizzabile: P00 verifica una fonte documentata. In assenza, la quota resta non disponibile e la batteria usa la politica personale descritta in [Batteria giornaliera](daily-battery.md). Nessuna dipendenza obbligatoria da scraping di dashboard o endpoint privati.

## Capability probe P00

Per ogni combinazione harness × versione × modello × endpoint, provare: autenticazione e revoca; messaggio/stream; lettura e modifica autorizzata della fixture; tool call e rifiuto permesso; cancellazione del turno e chiusura; figli osservabili; usage e semantica dei contatori; configurazione isolata; errore/restart e resume ove supportato; contesto ridotto e directory multiple. Un probe senza credenziali può provare l’errore di accesso, non l’integrazione riuscita.

Catalogo, piano o prezzo cambiati richiedono aggiornamento della fonte e riconciliazione esplicita. Le versioni non provate appaiono come tali. Il fallimento del gate Qwen blocca quel percorso e richiede revisione dell’ADR; non attiva un harness alternativo automaticamente.

## Scambio di contesto con altri agenti

Proposta dopo la v0.1.0. Un profilo di scambio associa un’identità e una superficie autorizzata a progetti espliciti. Per ogni combinazione si verificano separatamente lettura del contesto, proposta di aggiornamento, acquisizione di modifiche nate nella chat esterna e attivazione da parte di un altro agente. La matrice incrocia le [superfici documentate dai prodotti](sources.md#contesto-condiviso-e-nodo-autogestito) con le prove da fare in Lagoto. Gli smoke della [matrice della beta](compatibility.md) riguardano il rispettivo adapter e versione.

| Superficie | Percorso documentato o sperimentale | Prova di scambio in Lagoto |
| --- | --- | --- |
| Codex | App Server già usato per gli eventi dei turni gestiti da Lagoto. Hook per una chat desktop collegata e accesso da telefono tramite Codex Remote (T01, T28) | Da provare la pubblicazione automatica della revisione da un turno locale e da un turno avviato via Remote. Remote usa un host acceso e raggiungibile. |
| Cursor CLI | Adapter ACP della beta, con copertura parziale registrata per la versione provata (T15, T16) | Da provare lettura e proposta via MCP sulla configurazione effettiva e acquisizione da una sessione avviata fuori da Lagoto. |
| T3 Code | MCP per agenti esterni con accesso a thread e notifiche di turno documentate (T33) | Da provare il collegamento al progetto, la consegna da evento e il recupero dopo la perdita temporanea della sottoscrizione. |
| OpenMausBot | Connettori MCP personalizzati e server MCP `stdio` per consultare i thread e interagire con i bot (T34) | Da provare lettura e proposta in un bot collegato e l’acquisizione selettiva del risultato di un thread. |
| Grok Bot | MCP remoto per invocare strumenti e webhook per avviare le routine configurate (T30) | Da provare che il Bot legga la revisione, riporti un risultato correlato e possa chiedere una verifica a un altro agente. Registrare accettazione del trigger e risultato separatamente. |
| ChatGPT e Work | MCP personalizzati su web nei workspace abilitati. Le chat Work su web e Work Cloud su desktop possono sottoscrivere eventi del connettore (T29) | Da provare lettura e proposta in una chat abilitata. Per le chat ordinarie nell’app mobile, l’importazione selettiva è un percorso distinto e la cattura automatica resta da verificare. |
| Dot | Sottoscrizioni a eventi MCP per le configurazioni supportate da OpenAI. S.space documenta un proprio collegamento a stanze condivise (T29) | Da provare il recapito di un cambiamento rilevante al Dot collegato e il ritorno del risultato. |
| Meta Muse | Connettori personalizzati documentati da Meta. Un controllo periodico della casella è riportato da AgentMsgr (T31) | Da provare accesso al contesto e pubblicazione di un risultato per il progetto autorizzato. Misurare il ritardo con Muse inattiva. |
| Instinct | Casella Crosswalk interrogata dal runtime locale di Lagoto. | Un incarico autorizzato nel thread avvia una verifica Codex in sola lettura quando arriva l’email attesa. [Configurazione](#instinct-via-crosswalk) |

I modelli API e locali gestiti direttamente da Lagoto possono usare gli eventi del rispettivo adapter. I prodotti esterni mantengono le proprie identità, memoria e integrazioni. Per esempio, Grok Bot usa il proprio account e le relative routine, mentre Grok Build è una superficie di coding distinta. Contratti e fixture pubblici permettono ad altri connettori di aggiungere il supporto per capacità.

Per indicare una capacità come provata registrare versione, account o piano supportato, modalità di autorizzazione, direzione, data del test e una rilettura o ricevuta osservabile. Provare anche scadenza, revoca, fonte offline, retry e aggiornamento concorrente. Le notifiche di un servizio attestano il recapito solo nella misura osservata. Il risultato va verificato nel thread o nella revisione a cui si riferisce. [Contratto](memory-handoff.md#contesto-condiviso-del-progetto) · [Tappe e prove](../ROADMAP.md#tappe-proposte-per-il-contesto-di-progetto)


### Instinct via Crosswalk

1. In **Integrazioni → Instinct via Crosswalk**, collega la chiave di una casella Crosswalk dedicata e l’indirizzo `@mail.instinct.com` mostrato nel workspace di Instinct. Lagoto salva la chiave nel Portachiavi del Mac.
2. Apri **Incarichi da Instinct** nel thread Lagoto con i repository già preparati. Scegli un profilo Codex verificato, scrivi la verifica e premi **Autorizza un incarico**. Usa **Copia per Instinct** e invia quelle istruzioni nella chat con Instinct. Puoi spiegargli l’ambito della verifica usando i soli dettagli condivisibili.
3. Con Lagoto in esecuzione, l’email con mittente verificato e oggetto esatto avvia una sola run. Il testo autorizzato rimane in Lagoto. Puoi cambiare thread mentre Codex lavora. Quando riapri il thread originale, il risultato è nella sua cronologia.
4. **Rivedi risposta a Instinct** mostra testo e destinatario prima dell’invio. Se la conferma di Crosswalk va persa, **Verifica invio** cerca la stessa risposta nel thread email. Lagoto lascia l’esito incerto in attesa di conferma e conserva la risposta locale.

Gli incarichi in attesa di email vengono controllati anche al successivo avvio di Lagoto. Un turno Codex interrotto segue la riconciliazione delle run di Lagoto. Il ripristino di un backup conserva la cronologia e disattiva le autorizzazioni Crosswalk dell’archivio ripristinato. [API Crosswalk](https://crosswalk.to/docs/http)
