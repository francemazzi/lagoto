# Ricognizione della letteratura: cosa è già stato studiato

**15 novembre 2026 · ricognizione esplorativa, precede la calibrazione del protocollo**

Questa nota risponde a una domanda: quali lavori scientifici hanno già affrontato un obiettivo simile al nostro, cioè trasferire e riusare contesto di lavoro e memoria personale passando da un sistema LLM a un altro. Non è la revisione prevista dal protocollo: è la prima esplorazione che serve a calibrarlo. [Protocollo](README.md) · [Roadmap](ROADMAP.md)

> **Aggiornamento del 16 novembre 2026.** I lavori più vicini sono stati letti per intero. Alcune affermazioni di questa pagina, ricavate dagli abstract, vanno corrette o ridimensionate: vedi [letture integrali](letture/README.md).

## Esito in breve

- **Il tema esiste ed è recentissimo.** Quasi tutti i lavori più vicini sono preprint usciti fra marzo e novembre 2026. Non ho verificato se abbiano una sede con revisione tra pari.
- **L'handoff nel coding è già misurato**, ma quasi sempre dentro lo stesso harness o fra modelli della stessa API. Il lavoro più vicino a Lagoto è ESAA-Conversational, che propone un log condiviso fra Codex, Grok e Claude Code e lo valida con un solo caso di studio autoreferenziale.
- **Il passaggio fra modelli ha un costo misurabile** anche a contesto identico: la stessa cronologia, letta da un modello diverso, cambia gli esiti.
- **I riassunti perdono proprio ciò che vincola.** Più studi indipendenti mostrano che compattazione e handoff conservano i fatti e indeboliscono vincoli, blocchi, provenienza e confini d'uso. Le rappresentazioni strutturate e la conservazione dell'originale reggono meglio.
- **Per la memoria personale** esistono benchmark su aggiornamento, valori superati e oblio, e una proposta di formato aperto (Portable Memory di MacPaw). Manca una misura di cosa arriva davvero al destinatario quando si passa fra prodotti commerciali.
- **Spazio non coperto.** Non ho trovato uno studio che confronti, con la stessa fixture, ripresa nativa, riassunto e pacchetto strutturato attraverso superfici diverse (agente di coding, chat web, API) e fornitori diversi, misurando insieme integrità, revoca e continuità. È il disegno della tappa 2 della roadmap.

## Cosa è stato fatto e con quali limiti

| Voce | Dettaglio |
| --- | --- |
| Fonte interrogata | Solo arXiv, tramite API pubblica (`export.arxiv.org/api/query`), il 15 novembre 2026 fra le 21:07 e le 21:10 CET. |
| Query del protocollo | Primo gruppo in OR su titolo e abstract, in AND con un termine del secondo gruppo per volta, date dal 1° gennaio 2022. Ordinamento per rilevanza, primi 30 record per termine. **388 record unici** da 398 raccolti. |
| Ricerca supplementare | 21 termini esplorativi sulla portabilità, non previsti dal protocollo, primi 20 per termine. **136 record unici**, 133 nuovi. |
| Screening | Un solo revisore (Claude), su titolo e abstract. Nessuna lettura del testo integrale, salvo le prime tre pagine della proposta MacPaw. |
| Non eseguito | ACL Anthology, OpenReview, ACM Digital Library, IEEE Xplore. Nessun doppio screening, nessun inseguimento sistematico di bibliografie e citazioni. |
| Fuori dalla query | Survey, sistemi di memoria e studi HCI citati nelle ultime due sezioni vengono da ricerche web mirate. Gli identificativi arXiv sono stati verificati via API. |

Query effettive, conteggi per termine, elenco dei record e script sono in [`ricerca/`](ricerca/2026-11-15_registro_ricerche.md). Le cifre riportate sotto vengono dagli abstract delle versioni indicate e vanno ricontrollate sul testo integrale prima di usarle nel rapporto.

## Mappa dei lavori affini

### A. Handoff e presa in carico di un lavoro interrotto

È il filone più vicino alla continuità d'uso e allo scenario «task interrotto».

| Studio | Cosa riporta l'abstract | Rilevanza per Lagoto |
| --- | --- | --- |
| [Handoff Debt](https://arxiv.org/abs/2606.02875v2), v2, 2026 | 181 punti di handoff da 75 task, quattro viste per il successore: solo repository, traccia grezza, note riassuntive, note strutturate. Gli handoff con contesto riducono gli eventi mediani del 20–59% e i token cumulativi del 42–63%. L'effetto sul tasso di soluzione è minore e dipende dal modello. | Già lettura iniziale. Fornisce il disegno a viste e le misure di riscoperta. |
| [The Handoff Tax](https://arxiv.org/abs/2608.24358v1), v1, 2026 | Passaggio fra modello economico e modello capace, famiglie Claude e GPT. Confronta traiettoria completa, compattazione e rimozione a parità di repository. L'escalation con traiettoria completa recupera meno di metà del divario di qualità. L'interfaccia migliore dipende dalla direzione. | Mostra che la direzione del passaggio conta: giustifica la prova in entrambe le direzioni. |
| [AgentBaton](https://arxiv.org/abs/2610.35959v1), v1, 2026 | Handoff fra modelli dentro un task lungo, 11 coppie di modelli. Un solo passaggio dal modello capace a quello efficiente, al momento giusto, riduce il costo API del 65,9% in media conservando gran parte dell'accuratezza. | Evidenza sul momento del passaggio e sul contesto trasferito. |
| [Take It From Here](https://arxiv.org/abs/2611.07307v1), v1, 2026 | Presa in carico di un progetto a partire dalla cronologia delle interazioni. Con cronologia completa la consegna completa media è 4,95% su 37 obiettivi e sei configurazioni. Nessuna configurazione ricostruisce correttamente lo stato dei requisiti. Introduce ReqMemBench. | Diagnostica per «atomi di requisito»: utile per contare vincoli recuperati e omessi. |
| [Switch-SWE](https://arxiv.org/abs/2611.02017v1), v1, 2026 | 200 task in 19 repository Python, sessioni con lavori incompiuti intercalati. Divario medio di 11,5 punti percentuali rispetto alla sessione ininterrotta, su 7 agenti. | Ripresa dopo interruzione nello stesso agente: controllo utile per separare il costo dell'interruzione da quello del cambio di sistema. |
| [When "Must" Becomes "Maybe"](https://arxiv.org/abs/2608.24569v2), v2, 2026 | Negli handoff un requisito bloccante diventa un'avvertenza. La compressione multi-passo disattiva il blocco nel 97,2% dei casi. Ripristinare la descrizione completa porta le azioni vietate dall'85,2% a 0%. | Sostiene la scelta di consegnare vincoli e blocchi come stato esplicito e non dentro un riassunto. |
| [Facts Without Rules](https://arxiv.org/abs/2608.29028v1), v1, 2026 | I riassunti di handoff conservano i fatti operativi e perdono i metadati di confine che ne regolano l'uso. Con un limite di 25 parole la sopravvivenza dei marcatori scende da circa 0,80 a circa 0,57. | Tocca direttamente ambito e revoca: l'ambito deve viaggiare come campo, non come prosa. |
| [Signed but Not Safe](https://arxiv.org/abs/2611.07483v1), v1, 2026 | Studio preregistrato: handoff in testo libero, JSON strutturato e manifest firmato dei requisiti. Il manifest firmato riduce i commit non sicuri sotto attacco dal 69,4% al 9,0%. Il verificatore deterministico rileva più violazioni di un controllore LLM con meno falsi allarmi. | Vicino al manifest con checksum previsto nella tappa 3. |
| [The Replay Gap](https://arxiv.org/abs/2608.08239v1), v1, 2026 | Sostituire il modello a metà traiettoria riscrive il 61–94% delle azioni successive. La valutazione per replay dei log sbaglia ogni esito rilevante. | Avvertenza di metodo: il trasferimento va provato con esecuzioni reali, non stimato dai log. |

### B. Portabilità di cronologia, stato e memoria fra modelli e fornitori

È il filone che coincide con la domanda di ricerca.

| Studio | Cosa riporta l'abstract | Rilevanza per Lagoto |
| --- | --- | --- |
| [ESAA-Conversational](https://arxiv.org/abs/2606.23752v1), v1, 2026 | Memoria condivisa fra agenti di coding eterogenei (Codex, Grok, Claude Code). Hook e watcher catturano i turni visibili in un log append-only e ne derivano in modo deterministico `handoff.md`, `state.md`, `decisions.md`, `tasks.json`. Validazione: un caso di studio autoreferenziale con 570 eventi. | **Il lavoro più simile a Lagoto.** Stessa idea di stato proiettato da un archivio locale. Non misura fedeltà né continuità sul destinatario. |
| [Memory Portability](https://arxiv.org/abs/2609.05339v1), v1, 2026 | La memoria sopravvive a un cambio di modello? 48 cronologie sintetiche con codici di risposta casuali e punteggio esatto. Il grafo a schema fisso si trasferisce quasi senza variazioni. Le note compresse variano di +9,91 o −13,28 punti secondo la direzione. Riparando le sole note non si raggiunge il 90% di recupero in nessuno dei 48 casi; conservando la cronologia originale ci si riesce in 34 su 48 per una direzione. | Disegno molto vicino alle nostre fixture. Evidenza diretta a favore di archivio dell'originale e stato strutturato. Limite: due modelli aperti sotto i 10 miliardi di parametri. |
| [Performance Drift from Model Switching](https://arxiv.org/abs/2603.03111v1), v1, 2026 | Matrice di scambio: un modello scrive i primi turni, un altro l'ultimo. Un solo passaggio sposta gli esiti da −8 a +13 punti percentuali su Multi-IF e di ±4 F1 su CoQA. | Il destinatario reagisce alla cronologia «altrui»: va tenuto fisso il modello nei confronti fra condizioni. |
| [ContinuityBench](https://arxiv.org/abs/2607.15899v1), v1, 2026 | Failover fra fornitori con inoltro della cronologia. Definisce Continuity Preservation Rate e Continuity Latency Overhead. Il proxy con stato raggiunge 99,20% di CPR su 750 eventi, contro circa 0% del failover senza stato. | Metriche riusabili per la superficie API. Copre solo l'inoltro dei messaggi. |
| [LLM-Rosetta](https://arxiv.org/abs/2604.09360v1), v1, 2026 | Rappresentazione intermedia fra OpenAI Chat Completions, OpenAI Responses, Anthropic Messages e Google GenAI: messaggi, parti di contenuto, chiamate a strumenti, tracce di ragionamento. Dichiara fedeltà senza perdite nel round-trip. | Riferimento per i campi da preservare nella scheda di estrazione (ruoli, tool call, risultati). |
| [Hydration Proxy Pattern](https://arxiv.org/abs/2609.01834v1), v1, 2026 | Schema architetturale che separa la persistenza della sessione dal motore di ragionamento per le API senza stato. | Inquadramento, senza valutazione dichiarata. |
| [MemCollab](https://arxiv.org/abs/2603.23234v2), v2, 2026 | Il trasferimento ingenuo di memoria fra modelli diversi può peggiorare le prestazioni, perché i ricordi mescolano conoscenza del task e abitudini del modello che li ha scritti. | Avvertenza per il riuso automatico di ricordi scritti da un altro modello. |
| [Memory Transfer Learning](https://arxiv.org/abs/2604.14004v1), v1, 2026 | Sei benchmark di coding, quattro rappresentazioni della memoria. Le intuizioni astratte si trasferiscono, le tracce di basso livello producono trasferimento negativo. | Indicazione su cosa consegnare: sintesi verificate più che tracce grezze. |
| [PromptBridge](https://arxiv.org/abs/2512.01420v1), v1, 2025 | Un prompt ottimizzato per un modello rende peggio su un altro («model drifting»). | Le istruzioni del Context Pack possono richiedere un adattamento al destinatario. |
| [Portable Memory](https://research.macpaw.com/publications/portable-memory/portable-memory.pdf), MacPaw, luglio 2026 | Proposta di standard aperto, non su arXiv: bundle `.mem` con JSON canonico riproducibile al byte, checksum, firma Ed25519 opzionale, lapidi di cancellazione con prova di portata, adattatori di ingestione per mem0, ChatGPT e Claude. Due implementazioni (Python, Swift) interoperabili al byte. | **Candidato concreto come formato o termine di confronto** per archivio, manifest e revoca. Gli autori dichiarano che non è ancora implementato da terzi né governato in modo neutrale. |
| [SocialGenPod](https://arxiv.org/abs/2403.10408v1), v1, 2024 | Cronologia di chat e documenti nel Pod Solid dell'utente, separati dal fornitore del modello. | Precedente dell'approccio «i dati restano alla persona». |
| [ACCT](https://arxiv.org/abs/2610.42116v1) e [LatComm](https://arxiv.org/abs/2610.26840), 2026 | Trasferimento di KV cache o di contesto compresso latente fra modelli. | Fuori perimetro per i servizi chiusi, coerente con la decisione R10 in [research.md](../docs/research.md). |

### C. Compattazione: che cosa si perde

| Studio | Cosa riporta l'abstract | Rilevanza per Lagoto |
| --- | --- | --- |
| [Compact-Bench](https://arxiv.org/abs/2610.31710v2), v2, 2026 | Continuazioni con cronologia completa e con solo riassunto dallo stesso stato del repository. Il danno stabile va dal 5 al 64% dei successi secondo il modello che riassume. I riassunti LLM conservano al massimo il 16,0% dei dettagli ricorrenti, l'estrazione meccanica il 79,1%. | Riferimento diretto per la condizione «riassunto» della tappa 2. |
| [Compaction as Epistemic Failure](https://arxiv.org/abs/2607.13071v2), v2, 2026 | In Claude Code l'output parziale di comandi terminati per timeout entra nel riassunto come risultato confermato e si propaga alle sessioni successive. | Coincide con il nostro elemento «azione dall'esito incerto». |
| [Compaction Laundering](https://arxiv.org/abs/2610.29869v1), v1, 2026 | Gli harness che appiattiscono la conversazione in una stringa distruggono la provenienza dei messaggi: un turno utente falsificato sopravvive alla compattazione nell'87–100% dei casi in cinque harness, mai in quattro harness con ruoli tipizzati. | Conservare ruoli e provenienza è anche una condizione di sicurezza. |
| [Compress the Context, Keep the Commitments](https://arxiv.org/abs/2605.17304v1), v1, 2026 | Stato del dialogo come atomi tipizzati con evidenza di origine. Metriche: Critical Atom Recall, Weighted Atom Recall, recuperabilità nel round-trip. | Vocabolario di misura vicino alla nostra «integrità». |
| [LCM](https://arxiv.org/abs/2605.04050v1), v1, 2026 | Compressione gerarchica che mantiene puntatori senza perdita a ogni messaggio originale. | Stesso principio di «stato strutturato e riferimenti recuperabili». |
| [Measure Before You Manage](https://arxiv.org/abs/2608.31057v1), v1, 2026 | 55 traiettorie: istruzioni, artefatti, output degli strumenti e stato generato hanno profili di conservazione diversi. A parità di token non corrisponde pari contesto consegnato. | Avvertenza sul budget: registrare il contesto effettivamente consegnato. |
| [LoCoEval](https://arxiv.org/abs/2603.06358v1), v1, 2026 | Benchmark di gestione del contesto per conversazioni lunghe orientate al repository. | Possibile fonte di scenari. |
| [The Complexity Trap](https://arxiv.org/abs/2508.21433v3), v3, 2025 | Già lettura iniziale e scheda R03. | — |

### D. Memoria personale: aggiornamento, valori superati, revoca

| Studio | Cosa riporta l'abstract | Rilevanza per Lagoto |
| --- | --- | --- |
| [LoCoMo](https://aclanthology.org/2024.acl-long.747/) e [LongMemEval](https://arxiv.org/abs/2410.10813v2) | Già letture iniziali. | — |
| [MemShift](https://arxiv.org/abs/2611.02338v1), v1, 2026 | Cinque variazioni: revisione della fonte, cancellazione, ridefinizione, cambio di scrittore, **export**. Valori attesi fissati prima del testo e punteggio deterministico al posto del giudice LLM. Separa il rilevare un cambiamento dal ripararlo. | Molto vicino allo scenario «preferenza aggiornata e revocata», export compreso. Da leggere per intero. |
| [Stale, Misattributed, or Late](https://arxiv.org/abs/2610.10265v1), v1, 2026 | Misura gli errori prima della generazione. Senza risoluzione degli aggiornamenti il 70,3% dei prompt espone un valore superato; servire solo il valore attivo elimina l'esposizione osservata. | Sostiene il controllo sul Context Pack inviato oltre che sulla risposta. |
| [STALE](https://arxiv.org/abs/2605.06527v1), v1, 2026 | 400 scenari di conflitto implicito. Il modello migliore arriva al 55,2%. | Casi difficili per «usa la versione vigente». |
| [Forgetting Without Restarting](https://arxiv.org/abs/2609.04875v1), v1, 2026 | Dopo una revoca, cancellare il ricordo in chiaro lascia intatti riassunti, piani e cache derivati. La sola cancellazione non riduce la fuga misurata; con la redazione della fonte l'agente agisce ancora sulla preferenza revocata nell'80% degli episodi. | Evidenza forte per il criterio «zero richiami di ricordi revocati»: la revoca va verificata sugli artefatti derivati. |
| [PersistBench](https://arxiv.org/abs/2602.01146v2), v2, 2026 | 18 modelli. Fallimento mediano del 53% sui casi di fuga fra domini. | Riferimento per i controlli di ambito fra progetti. |
| [EvalMem](https://arxiv.org/abs/2609.22231v2), v2, 2026 | Diagnosi per operazione: il fatto è stato salvato, recuperato, usato? | Schema utile per attribuire gli errori di continuità. |
| [RealMem](https://arxiv.org/abs/2601.06966v1), v1, 2026 | Oltre 2.000 dialoghi fra sessioni su progetti di lunga durata con obiettivi che evolvono. | Più vicino al lavoro per progetti che alla conversazione casuale. |

### E. Controllo della persona e portabilità come questione di diritto

| Studio | Contenuto | Nota |
| --- | --- | --- |
| [Memory Sandbox](https://arxiv.org/abs/2308.01542), 2023 | Memoria della conversazione resa visibile e manipolabile dall'utente. | Precedente per l'anteprima di ciò che viene consegnato. |
| [Mutable Transcripts](https://arxiv.org/abs/2609.31354v1) e [ContextBranch](https://arxiv.org/abs/2512.13914v1) | Cronologia modificabile; checkpoint, rami e iniezione selettiva. | Vicini al modello a checkpoint di Lagoto. |
| ["Ghost of the past"](https://arxiv.org/abs/2410.14931v1), 2024, e [Privacy Perceptions Towards RAG-based Memory](https://arxiv.org/abs/2508.07664v1), 2025 | Studi con utenti su consapevolezza e controllo della memoria. | Solo titolo e riassunto di ricerca consultati. |
| *AI Never Forgets*, CHI 2026, DOI 10.1145/3772318.3791635 | Interviste a 20 utenti di ChatGPT sulla funzione di memoria. | **Non verificato alla fonte**: la pagina ACM ha rifiutato l'accesso, dati da una [pagina universitaria](https://grady.uga.edu/research/ai-never-forgets-exploring-users-perceptions-of-ai-memory-and-chatgpts-memory-feature/). |
| [The Memory Wars](https://arxiv.org/abs/2508.05867v1), [Memory as Asset](https://arxiv.org/abs/2603.14212v1), [LLM Agents Are the Antidote to Walled Gardens](https://arxiv.org/abs/2506.23978v3) | Lavori di posizione su lock-in, proprietà della memoria e interoperabilità. | Motivazione, senza misure. |

### F. Sfondo: survey e sistemi di memoria

Servono a inquadrare i meccanismi, non rispondono alla domanda di trasferimento.

- Survey: [Memory in the Age of AI Agents](https://arxiv.org/abs/2512.13564v2), [Rethinking Memory in LLM based Agents](https://arxiv.org/abs/2505.00675v3), [Memory for Autonomous LLM Agents](https://arxiv.org/abs/2603.07670v1), [Memory in the LLM Era](https://arxiv.org/abs/2604.01707v3), [A Survey of Context Engineering](https://arxiv.org/abs/2507.13334).
- Sistemi: [MemGPT](https://arxiv.org/abs/2310.08560), [Mem0](https://arxiv.org/abs/2504.19413v1), [A-MEM](https://arxiv.org/abs/2502.12110), [Zep](https://arxiv.org/abs/2501.13956v1), [MemOS](https://arxiv.org/abs/2507.03724), [Memori](https://arxiv.org/abs/2603.19935v1).
- Confronto indipendente: [Cost and Accuracy of Long-Term Memory](https://arxiv.org/abs/2601.07978v5) riporta su LoCoMo mem0, RAG e contesto completo fra 77% e 81%, Graphiti e cognee fra 55% e 56%.

## Che cosa non è stato trovato

1. **Nessun confronto fra superfici.** Gli studi lavorano su un harness di coding oppure su API. Chat web e relative funzioni di import ed export della memoria non compaiono in alcuna valutazione sperimentale.
2. **Nessuna misura congiunta.** Integrità dell'archivio, rispetto della revoca e continuità d'uso sono misurate in lavori separati, mai sulla stessa fixture.
3. **Destinatario commerciale poco osservato.** Lo studio più vicino sulla portabilità della memoria usa due modelli aperti di piccola taglia. Quello sul log condiviso fra agenti commerciali non riporta misure di esito.
4. **Copertura dell'acquisizione.** Nessun lavoro inventaria cosa una superficie espone, cosa è acquisibile e cosa resta escluso. È la prima misura della roadmap.

Queste assenze valgono entro i limiti della ricerca descritta sopra: una sola fonte, primi risultati per rilevanza, solo abstract.

## Indicazioni per la calibrazione del protocollo

Segnalo senza modificare il protocollo: le scelte spettano alla revisione prevista in roadmap.

- **Le quattro letture iniziali.** Tre emergono fra i primi risultati: *Handoff Debt* (1° per `handoff`), *LongMemEval* (1° per `"chat history"` e `"long-term memory"`), *LoCoMo* (6° per `"conversational memory"`). *The Complexity Trap* soddisfa la query ma resta oltre il 30° posto su 212 risultati di `"context management"`: lo screening definitivo non può fermarsi ai primi risultati per rilevanza.
- **Termini senza risultati.** `"context portability"` e `"session migration"` danno zero record. La letteratura usa «memory portability», «model switching», «project takeover», «stateful failover», «context transfer».
- **Termini rumorosi.** `compaction` riporta 2.436 risultati e raccoglie lavori sulla compressione dei modelli; `interoperability`, `takeover` e `"cross-provider"` portano soprattutto sanità, guida autonoma e valutazione di giudici LLM.
- **Termini da valutare in aggiunta.** `"memory portability"`, `"model switching"`, `"context transfer"`, `"session continuity"`, `"cross-session"`, `"memory deletion"`. Con i termini supplementari sono emersi, fra gli altri, lo studio sulla portabilità della memoria, *The Replay Gap*, *AgentBaton* e *Forgetting Without Restarting*.
- **Perimetro.** Vanno decisi due casi ambigui: gli studi su handoff fra sub-agenti dello stesso sistema (*When "Must" Becomes "Maybe"*, *Facts Without Rules*, *Signed but Not Safe*) e le proposte di standard senza valutazione (Portable Memory).
- **Letteratura grigia.** La proposta più concreta di formato portabile non è indicizzata su arXiv. Conviene prevedere una ricerca esplicita di specifiche e standard.

## Prossimi passi

1. Leggere per intero i sei lavori più vicini: ESAA-Conversational, Memory Portability, MemShift, Compact-Bench, Forgetting Without Restarting, Portable Memory.
2. Usare questa raccolta come base dei 20 record della calibrazione e fissare la revisione del protocollo.
3. Estendere la ricerca alle quattro fonti non interrogate e avviare il doppio screening.
