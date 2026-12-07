# Concorrenti: T3 Code e Orca

**Data:** 7 dicembre 2026 · **Stato:** analisi; la proposta B in fondo è stata approvata il 7 dicembre 2026 come [decisione 0004](../decisions/0004-posizionamento-contesto-di-progetto.md).

Schede dettagliate con percorsi nel codice: [T3 Code](t3code.md) · [Orca](orca.md). Entrambi i repository sono stati letti e non eseguiti; i punti decisivi sono stati ricontrollati nel sorgente.

## In breve

T3 Code e Orca fanno già, in grande, gran parte di ciò che la roadmap di Lagoto prevede per v0.1 e v0.2: guidano Codex, Claude Code e gli agenti ACP; cambiano agente a metà lavoro; usano worktree, checkpoint e PR; leggono quote e consumi; coordinano più agenti. Hanno decine di migliaia di stelle, milioni di righe, migliaia di test e rilasci quotidiani. Lagoto oggi ha circa 10.000 righe, 71 requisiti chiusi su 117 e la milestone Cowork (P13–P16) non iniziata.

Competere sulla stessa superficie non ha senso. Restano però scoperti, in entrambi, alcuni punti che coincidono con le decisioni più distintive di Lagoto e con la direzione della ricerca in `Paper/`.

## Confronto

| Tema | T3 Code | Orca | Lagoto (previsto o fatto) |
| --- | --- | --- | --- |
| Forma | Server Node + web, Electron, mobile, CLI | Electron, mobile, cloud | App nativa SwiftUI, coordinatore su stdio |
| Server locale | Sì, HTTP/WebSocket porta 3773 | Sì, WebSocket 6768 e server per gli hook | No |
| Harness | Codex, Claude Code, OpenCode, Grok, ACP | Codex, Claude, Pi, ~22 ACP, CLI in terminale | Codex, Claude Code, Cursor ACP, Qwen SDK |
| Modelli locali | No (FAQ) | Tramite agenti ACP che li supportano | Sì, Ollama tramite Qwen Code |
| Cambio di modello | Messaggi verbatim entro 16k token | Estratto di transcript entro 36.000 caratteri | Context Pack strutturato del task |
| A chi appartiene il contesto | Al thread | Alla chat o al bot | Al task |
| Checkpoint | Ref Git nascosti | Shadow commit, solo chat strutturate | Checkpoint del task |
| Budget | Mostra consumi e limiti, nessun budget imposto | Mostra quote, cambia account, nessun budget imposto | Batteria giornaliera per modello |
| Un solo writer per worktree | No | No | Sì |
| Più agenti | Padre → figli, ~100 tool MCP, workflow | Coordinatore/worker maturo, mailbox, bot | Cowork: leader e fino a 3 compagni (da fare) |
| Persone | Un proprietario; ospiti per 24 ore | Organizzazioni con ruoli, bot condivisi | Personale; multiutenza esclusa dal MVP |
| Memoria e conoscenza | Ricerca nei thread | `MEMORY.md` per bot, ricerca nelle sessioni | Nessuna; base di conoscenza solo nella ricerca |
| Import da ChatGPT o claude.ai | No | No | Escluso dal MVP |
| Permessi predefiniti | Full access | Full access | Conferma umana |
| Modifiche a `~/.claude`, `~/.codex` | Limitate | Hook, skill, CLI nel PATH | Nessuna prevista |
| Italiano | No | Non verificato | Sì |

## Che senso ha Lagoto

**Dove non ha senso inseguire.** Squadre di agenti, bot con trigger, app mobile, accesso remoto, molti host Git, tracker di issue: Orca e T3 Code li hanno già, con risorse molto superiori. La milestone Cowork (ADR 0003) porterebbe Lagoto a una versione ridotta di ciò che Orca offre da mesi.

**Dove nessuno dei due arriva.**

1. **Il contesto appartiene al lavoro, non alla chat.** Entrambi passano da un agente all'altro copiando testo della conversazione. Nessuno produce un artefatto strutturato con obiettivo, vincoli, decisioni, file toccati, stato dei test e budget, verificabile e riusabile. È il Context Pack di Lagoto, ed è anche l'oggetto del protocollo di ricerca.
2. **Contesto condiviso fra persone con ruoli diversi.** Orca ha organizzazioni e bot condivisi, T3 Code ha ospiti temporanei, ma nessuno dei due tiene allineati sviluppatore, marketing e informatico sullo stesso progetto. È la «lavagna».
3. **Conoscenza di progetto che arriva da più assistenti, anche fuori dal coding.** Nessuno importa conversazioni da ChatGPT o claude.ai, nessuno costruisce una base di conoscenza per progetto. Entrambi sono strumenti per il codice.
4. **Budget deciso prima, non letto dopo.** Entrambi misurano consumi e limiti; nessuno pianifica una quota e sceglie il modello in base a ciò che resta.
5. **Prudenza come impostazione predefinita.** Entrambi partono in full access e Orca modifica le configurazioni degli agenti. Un solo writer per worktree, conferma umana e nessun server locale sono una scelta diversa, utile a chi lavora su dati o progetti di clienti.

I punti 2 e 3 sono proprio quelli che la roadmap esclude dal primo MVP ([Q1](../decisions/questioni-aperte.md)).

## Proposta di posizionamento (approvata: decisione 0004)

Lagoto diventa **il proprietario del contesto di progetto**, non un altro orchestratore di agenti di coding:

- Il Context Pack diventa un formato aperto e versionato, scritto nel repository o nella cartella di progetto, che qualunque agente può leggere, anche dentro T3 Code o Orca.
- La lavagna di progetto e la base di conoscenza, con importazione selettiva di conversazioni da più assistenti, diventano la funzione principale dopo v0.1.
- Restano come tratti distintivi la batteria giornaliera, un solo writer per worktree, la conferma umana, l'app nativa senza server.
- Cowork (P13–P16) passa da milestone a ipotesi da rivalutare; dove serve una squadra di agenti, Lagoto può fornire il contesto a chi la gestisce già.

Alternative:

| Alternativa | Vantaggio | Rischio |
| --- | --- | --- |
| A. Proseguire la roadmap attuale, Cowork incluso | Nessun cambio di piano | Arriva tardi e in piccolo su un terreno già occupato |
| B. Proprietario del contesto di progetto (proposta) | Spazio scoperto, coerente con la ricerca, utilizzabile insieme ai concorrenti | Richiede decisioni su multiutenza e importazione oggi escluse |
| C. Fermare il prodotto e tenere solo la ricerca | Nessuna spesa di sviluppo | Perde il banco di prova per il protocollo |

La proposta B è stata approvata il 7 dicembre 2026: [decisione 0004](../decisions/0004-posizionamento-contesto-di-progetto.md), che chiude Q1 e Q2.
