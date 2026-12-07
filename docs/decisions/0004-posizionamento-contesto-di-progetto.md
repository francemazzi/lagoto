# 0004 — Lagoto come proprietario del contesto di progetto

- **Tipo:** prodotto
- **Stato:** accettata
- **Data:** 7 dicembre 2026
- **Decide:** Francesco, 7 dicembre 2026, sulla proposta B dell'[analisi dei concorrenti](../competitors/README.md)
- **Ambito:** posizionamento, ROADMAP §1, §2, §3 e §5, milestone dopo la v0.1.0, ADR 0003 per la parte di squadra

## Contesto

T3 Code (`pingdotgg/t3code`) e Orca (`stablyai/orca`), letti nel codice il 7 dicembre 2026, offrono già, su scala molto maggiore, gran parte della superficie prevista da Lagoto: guida di Codex, Claude Code e agenti ACP, cambio di agente a metà lavoro, worktree, checkpoint, PR, lettura di quote e consumi, coordinamento di più agenti. Orca ha un'orchestrazione coordinatore/worker con mailbox e bot; T3 Code ha deleghe fra provider e circa cento strumenti MCP. Lagoto ha circa 10.000 righe e la milestone Cowork (P13–P16, [ADR 0003](0003-cowork.md)) non è iniziata.

Nessuno dei due, invece:

- produce un artefatto strutturato del lavoro quando cambia agente: entrambi copiano testo della conversazione (T3 Code fino a 16.000 token, Orca fino a 36.000 caratteri);
- tiene allineate persone con ruoli diversi sullo stesso progetto;
- costruisce una base di conoscenza di progetto o importa conversazioni da ChatGPT o claude.ai;
- impone un budget deciso prima;
- parte con permessi prudenti: entrambi usano full access come predefinito.

Il secondo e il terzo punto coincidono con la direzione del protocollo di ricerca [Paper/README.md](../../Paper/README.md) v0.2 ed erano esclusi da ROADMAP §5 ([Q1](questioni-aperte.md)).

## Decisione

1. Lagoto si posiziona come **proprietario del contesto di progetto**, non come un altro orchestratore di agenti di coding.
2. Il **Context Pack** diventa un formato aperto e versionato, salvato nel repository o nella cartella di progetto, leggibile da qualunque agente, anche dentro T3 Code o Orca.
3. Dopo la v0.1.0 la funzione principale diventa il **contesto di progetto**: una lavagna condivisa fra persone e ruoli e una base di conoscenza per progetto, alimentata da importazioni selettive di conversazioni da più assistenti, anche per lavoro che non è coding.
4. La forma minima resta coerente con ADR 0002: file versionati condivisi con gli strumenti che il team già usa (per esempio Git), nessun server di Lagoto, nessun account, nessuna sincronizzazione cloud propria.
5. Restano tratti distintivi la batteria giornaliera, un solo writer per worktree, la conferma umana come predefinita e l'app nativa senza server.
6. La milestone **Cowork (P13–P16) è sospesa** e diventa un'ipotesi da rivalutare. Dove serve una squadra di agenti, Lagoto fornisce il contesto a chi la gestisce già. I requisiti di ADR 0003 già entrati nella v0.1.0 (P02.7, P02.8, P09.10) restano.
7. La v0.1.0 non cambia perimetro.

## Alternative considerate

| Alternativa | Vantaggio | Motivo per cui non è stata scelta |
| --- | --- | --- |
| A. Proseguire la roadmap attuale, Cowork incluso | Nessun cambio di piano | Arriva tardi e in piccolo su un terreno che Orca e T3 Code coprono già |
| C. Fermare il prodotto e tenere solo la ricerca | Nessuna spesa di sviluppo | Perde il banco di prova per il protocollo |

## Conseguenze

- ROADMAP: §1 e §2 descrivono il nuovo posizionamento; §3 segna P13–P16 come sospese; §5 ammette la lavagna su file e l'importazione selettiva, mentre restano esclusi server, account, sincronizzazione cloud propria e importazione indiscriminata.
- I requisiti e i gate della milestone «Contesto di progetto» sono **da scrivere**: formato del Context Pack, struttura della lavagna e della base di conoscenza, importazione selettiva, privacy e separazione dei dati di clienti diversi. Ogni scelta di architettura che ne deriva diventa una decisione propria.
- ADR 0003 resta valida per la parte di UI già realizzata; la parte di squadra è sospesa da questa decisione.
- Diventa più difficile: la collaborazione fra persone senza server richiede regole chiare su conflitti, provenienza e permessi dei file condivisi.

## Verifica

- Un Context Pack scritto da Lagoto viene usato con successo da un agente avviato fuori da Lagoto, senza adattamenti.
- Due persone con ruoli diversi lavorano sullo stesso progetto e leggono la stessa lavagna senza un server di Lagoto.
- Da rivedere se T3 Code o Orca introducono un artefatto di contesto strutturato o una base di conoscenza di progetto: in quel caso si valuta l'interoperabilità invece della concorrenza.

## Revisioni

| Data | Modifica |
| --- | --- |
| 7 dicembre 2026 | Prima stesura e approvazione |
