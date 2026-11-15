# Portabilità del contesto tra sistemi LLM

**Protocollo v0.1 · 15 novembre 2026 · preparazione del pilota**

## Domanda di ricerca

Quali informazioni di lavoro e ricordi personali si possono acquisire, trasferire e riutilizzare passando da un sistema LLM a un altro, e con quale fedeltà? La revisione cerca evidenze su come i sistemi conservano la cronologia, costruiscono il contesto per una richiesta, riprendono le sessioni e rendono portabili dati e preferenze.

- **Integrità dei dati.** Per «senza perdere dati» si intende poter ricostruire tutti i dati osservabili e autorizzati effettivamente acquisiti, compresi ordine, ruoli, versioni e riferimenti agli allegati. La copertura dell’acquisizione indica anche quali elementi della fonte erano disponibili, parziali, indisponibili o esclusi dalle autorizzazioni.
- **Continuità d’uso.** Il destinatario recupera e usa il fatto, il vincolo o la prova pertinente quando serve. La misura comprende l’aggiornamento di conoscenze superate, il rispetto della revoca e la capacità di proseguire un lavoro interrotto.

Lagoto è un’app desktop local-first per macOS che gestisce task, worktree Git, decisioni e verifiche mentre si passa fra agenti di coding e modelli cloud o locali. Al commit `aa141d2` l’handoff crea un checkpoint e consegna un **Context Pack** con stato del task e messaggi recenti entro un limite in caratteri. L’import di un task ricrea obiettivo, criteri da verificare e decisioni attive. Il collaudo dell’intero percorso eterogeneo è aperto in P08.6. [Architettura](../docs/architecture.md) · [Context Pack](../runtime/checkpoint.ts#L160) · [Import](../runtime/export.ts#L54) · [Roadmap P08](../ROADMAP.md#p08--handoff-e-recupero)

## Metodo e criteri di inclusione

Condurre una *scoping review* secondo JBI. Usare PRISMA-ScR per il rapporto e PRISMA-S per documentare la ricerca. Il perimetro segue PCC. [Metodo JBI](https://jbi-global.atlassian.net/wiki/spaces/MANUAL/pages/355862687/10.2.3%2BDefining%2Band%2Baligning%2Bthe%2Bobjective%2Bs%2Band%2Bquestion%2Bs) · [PRISMA-ScR](https://www.prisma-statement.org/scoping) · [PRISMA-S](https://www.prisma-statement.org/prisma-search)

| Elemento | Criterio |
| --- | --- |
| Popolazione | Assistenti LLM e agenti che operano su più turni o sessioni, compresi i sistemi di ricerca con implementazione o valutazione descritta. |
| Concetto | Persistenza, recupero, compattazione o trasferimento di cronologia, stato del task, artefatti o memoria personale. Il lavoro deve descrivere un meccanismo concreto o riportare una valutazione pertinente. |
| Contesto | Chat web, API per modelli e agenti di coding, in locale o in cloud. L’unità di confronto dei prodotti è la singola superficie con modello, versione e configurazione identificabili. |

Includere pubblicazioni con revisione tra pari, preprint versionati, studi di sistemi e benchmark con metodo disponibile. Per i prodotti usare documentazione ufficiale, note di versione e codice pubblico pertinente. Applicare l’intervallo dal **1° gennaio 2022** alla data dell’ultima ricerca. Usare come motivi di esclusione al testo integrale il sistema fuori perimetro, l’assenza di un meccanismo o di una valutazione pertinente e il materiale esclusivamente promozionale. Registrare i testi irreperibili con il relativo esito di recupero.

### Ricerca e screening

Interrogare arXiv, ACL Anthology, OpenReview, ACM Digital Library e IEEE Xplore. Cercare nei titoli, negli abstract e nelle parole chiave secondo i campi disponibili. Applicare la query seguente e salvare la sintassi effettiva per ciascuna fonte. Se mancano gli operatori booleani, cercare le espressioni del secondo gruppo una per volta e applicare il primo gruppo ai metadati raccolti.

```text
("large language model" OR "large language models" OR LLM OR LLMs
 OR "coding agent" OR "coding agents" OR "chat assistant" OR "chat assistants")
AND
("context management" OR "conversation state" OR "chat history"
 OR "long-term memory" OR "conversational memory" OR "personal memory"
 OR compaction OR "context compression" OR "memory retrieval"
 OR handoff OR takeover OR "context portability" OR "session migration"
 OR "memory transfer" OR "cross-provider" OR interoperability)
```

Per ogni ricerca registrare piattaforma, data e fuso orario, filtri, ordinamento, pagine consultate, conteggio riportato e numero di record raccolti. Per ogni studio incluso seguire le bibliografie e le citazioni successive disponibili. Per i prodotti ripetere la ricerca nei siti ufficiali con nome della superficie e termini `session`, `memory`, `compaction`, `export`, `import` e `delete`, conservando versione e data di consultazione.

1. Provare i criteri su 20 record unici e documentare gli eventuali chiarimenti prima di fissare il protocollo in Git. Usare le quattro letture iniziali per controllare se la strategia intercetta studi di handoff, gestione del contesto e memoria conversazionale.
2. Identificare duplicati con DOI e identificativo arXiv. Controllare i casi candidati tramite titolo e autori. Collegare preprint e pubblicazione dello stesso studio a un’unica scheda, conservando le revisioni e specificando quale sostiene ogni dato estratto.
3. Esaminare titolo e abstract, poi il testo integrale. Prevedere due revisori indipendenti e risolvere i disaccordi per consenso. Registrare decisione, revisore e motivo principale di esclusione al testo integrale. Ricavare il diagramma PRISMA dal registro di screening e riportare il numero effettivo di revisori e gli eventuali scostamenti. [Selezione delle evidenze secondo JBI](https://jbi-global.atlassian.net/wiki/spaces/MANUAL/pages/355862769/10.2.7%2BSelecting%2Bthe%2Bevidence)

### Scheda di estrazione

Per ogni fonte registrare riferimento persistente, data, versione, stato di pubblicazione, passaggio o sezione di supporto e limiti del risultato. Per gli studi annotare dataset, modelli, comparatore, metrica e condizioni di prova. Usare la scheda seguente per ogni combinazione di prodotto e superficie.

- Versione del modello, prodotto e interfaccia, tipo di account, regione e data della prova.
- Costruzione del contesto attivo, budget osservabile, troncamento o compattazione, persistenza della cronologia e momento del recupero.
- Stato e dati accessibili, inclusi messaggi e ruoli, allegati, chiamate e risultati degli strumenti, artefatti, decisioni e ricordi personali.
- Lettura, ripresa, export e import, formati e campi preservati, condizioni di accesso e riscontro sul destinatario.
- Correzione, revoca, ambito di accesso, fonte dell’affermazione e riferimento alla prova riproducibile quando disponibile.

## Superfici da verificare

| Famiglia | Agente di coding | Chat web | API |
| --- | --- | --- | --- |
| OpenAI | [Codex App Server](https://learn.chatgpt.com/docs/app-server#api-overview) | [ChatGPT](https://learn.chatgpt.com/docs/customization/memories) | [Responses API](https://developers.openai.com/api/docs/guides/conversation-state) |
| Anthropic | [Claude Code](https://code.claude.com/docs/en/memory) | [Claude](https://support.claude.com/en/articles/12123587-import-and-export-your-memory-from-claude) | [Messages API](https://platform.claude.com/docs/en/build-with-claude/working-with-messages) |
| xAI | [Grok Build](https://docs.x.ai/build/cli/reference) | [Grok](https://x.ai/legal/faq) | [Grok API](https://docs.x.ai/developers/advanced-api-usage/context-compaction) |
| Google | [Antigravity CLI](https://developers.googleblog.com/an-important-update-transitioning-gemini-cli-to-antigravity-cli/) | [Gemini](https://support.google.com/gemini/answer/16868299?hl=it) | [Gemini Interactions API](https://ai.google.dev/gemini-api/docs/interactions-overview) |
| Cursor | [Cursor CLI](https://cursor.com/docs/cli/overview) | — | — |

Nella ricognizione iniziale, Codex documenta ripresa e compattazione dei thread e Grok Build documenta l’export della trascrizione in Markdown. Claude descrive un flusso per trasferire la memoria personale. La guida di Gemini indica che l’import nativo da altre piattaforme è indisponibile nel SEE alla data di consultazione. Le prove registreranno cosa arriva effettivamente al destinatario. [Codex](https://learn.chatgpt.com/docs/app-server#api-overview) · [Grok Build](https://docs.x.ai/build/cli/reference) · [Claude](https://support.claude.com/en/articles/12123587-import-and-export-your-memory-from-claude) · [Gemini](https://support.google.com/gemini/answer/16868299?hl=it)

## Letture iniziali per il pilota

| Lettura | Evidenza di partenza e uso nel protocollo |
| --- | --- |
| [*Handoff Debt*, arXiv v2, 2026](https://arxiv.org/abs/2606.02875v2) | Il preprint studia la ripresa di lavori di coding interrotti. Misurare anche il costo di riscoprire lo stato lasciato dal predecessore, tramite riletture, token e interventi umani. |
| [*The Complexity Trap*, arXiv v3, DL4C 2025](https://arxiv.org/abs/2508.21433v3) | Confronta il mascheramento delle osservazioni con il riassunto nelle traiettorie di agenti di coding. Usare il riassunto come riferimento per misurare i compromessi tra contesto fornito e successo del task. |
| [*LoCoMo*, ACL 2024](https://aclanthology.org/2024.acl-long.747/) | Valuta la memoria su dialoghi lunghi e distribuiti su più sessioni. Riprendere la verifica di fatti e relazioni temporali tra conversazioni. |
| [*LongMemEval*, ICLR 2025, arXiv v2](https://arxiv.org/abs/2410.10813v2) | Valuta memoria interattiva, aggiornamento di conoscenze e astensione. Derivare casi sintetici in cui una preferenza cambia e la risposta deve usare la versione vigente. |

La ricerca già raccolta in Lagoto fornisce altre letture da verificare durante il pilota. Le prove e i criteri di integrazione sono nella roadmap. [Ricerca di Lagoto](../docs/research.md) · [Roadmap di Paper](ROADMAP.md)
