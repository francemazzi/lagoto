# Ricognizione su contesto condiviso fra agenti e knowledge base personale

**16 novembre 2026 · ricognizione esplorativa, non la revisione del protocollo**

Questa nota estende la [prima ricognizione](ricognizione_letteratura.md) a due temi che il protocollo v0.1 non copre:

- **Tema A, allineamento fra agenti di persone diverse.** Più persone lavorano allo stesso progetto, ciascuna con il proprio agente e con uno scopo diverso (sviluppo, marketing, sistemi). Ciò che una persona analizza o decide deve diventare contesto disponibile per gli altri, e progetto e roadmap devono restare allineati.
- **Tema B, knowledge base per progetto.** Le conversazioni di una persona con più assistenti e dispositivi (ChatGPT, Codex, Claude Code, Claude) si salvano in una base di conoscenza navigabile come una mappa, con macro-argomenti indicizzati fra loro.

Entrambi valgono anche fuori dal coding.

> **Aggiornamento del 16 novembre 2026.** I lavori più vicini sono stati letti per intero. Alcune affermazioni di questa pagina, ricavate dagli abstract, vanno corrette o ridimensionate: vedi [letture integrali](letture/README.md).

## Esito in breve

- **Il tema A è molto studiato dal 2025, ma quasi sempre in una forma diversa dalla nostra.** La maggior parte dei lavori coordina agenti dello stesso sistema, che rispondono a una sola persona. Gli studi con più persone e più agenti sono pochi e recenti, e dicono che il caso è difficile: le squadre di agenti personali rendono peggio di un unico agente che serve tutti.
- **La «lavagna» esiste in letteratura con questo nome** (*blackboard*) e in varianti più recenti: contesto condiviso con coda di task, archivio di messaggi collegati, stato strutturato modificato con operazioni validate.
- **La memoria condivisa fra più persone ha un problema di governo prima che di recupero.** Nei benchmark nessun metodo ottiene insieme utilità, controllo degli accessi e cancellazione affidabile.
- **Il tema B ha un filone nato nel 2026, il «wiki mantenuto dall'LLM»,** accanto alla memoria a grafo già nota. Le evidenze sono miste: la struttura fa risparmiare token, ma compilare un wiki senza controlli perde fatti, e la ricerca sul registro grezzo delle conversazioni rivaleggia con la memoria strutturata.
- **Non ho trovato** uno studio su agenti di persone con ruoli diversi che condividono lo stato di un progetto con viste per ruolo, né una knowledge base alimentata dalle conversazioni con più assistenti commerciali.

## Cosa è stato fatto e con quali limiti

Ho interrogato arXiv il 16 novembre 2026 fra le 00:43 e le 00:48 CET, con 51 termini divisi sui due temi: **795 record unici**, di cui 776 nuovi rispetto alle raccolte del 15 novembre. Ho letto i titoli dopo un filtro per parole chiave e gli abstract di 88 lavori. Query, conteggi e limiti sono nel [registro del 16 novembre](ricerca/2026-11-16_registro_ricerche.md).

- Un solo revisore, automatico. Solo titoli e abstract: le cifre riportate qui vengono dagli abstract.
- Solo arXiv. Per il tema A manca soprattutto ACM Digital Library, dove escono gli studi su gruppi di lavoro (CSCW, CHI).
- Non ho verificato se i preprint abbiano una sede con revisione tra pari.
- Nessuna ricerca su prodotti e letteratura grigia.

## Tema A, mappa dei lavori

### A1. Agenti di persone diverse sulle stesse risorse

È il gruppo più vicino allo scenario descritto.

| Lavoro | Che cosa mostra |
| --- | --- |
| [*Worse Together*, 2610.00583v1](https://arxiv.org/abs/2610.00583v1) | Cinque modelli e 77 scenari in cui ogni agente serve un utente diverso su una risorsa comune (budget, calendario, ordine di gruppo, coda di merge). Le squadre fanno peggio di un coordinatore unico in ogni ambiente; senza canale di comunicazione crollano in due ambienti. Aiutano un capo squadra, istruzioni procedurali esplicite e un controllo di piattaforma che obbliga a leggere i messaggi dei pari prima di agire. |
| [*Why Do Agent Teams Fail Across Boundaries?*, 2610.19342v2](https://arxiv.org/abs/2610.19342v2) | Oltre 2.500 esecuzioni fra agenti che rappresentano persone o organizzazioni diverse, ciascuno con stato privato. Tassonomia di 20 modi di fallire. Nessun agente verifica di propria iniziativa un'affermazione del pari; il punteggio complessivo nasconde i fallimenti di coordinamento, quindi la valutazione va fatta per agente, rispetto alla persona che rappresenta. |
| [*Multi-User Large Language Model Agents*, 2604.08567v4](https://arxiv.org/abs/2604.08567v4) | Un solo agente con più utenti, ruoli e livelli di autorità. I modelli non mantengono priorità stabili sotto obiettivi in conflitto e le violazioni di riservatezza crescono con i turni. |
| [*Harness-MU*, 2606.21856v1](https://arxiv.org/abs/2606.21856v1) | Chi è autorizzato, che cosa è riservato e quale istruzione prevale sono variabili da far rispettare con controlli deterministici nell'harness, non con il prompt. |
| [*Terrarium*, 2510.14312v1](https://arxiv.org/abs/2510.14312v1) | Riusa la lavagna come banco di prova per sicurezza e riservatezza fra agenti di utenti diversi. |

### A2. Memoria condivisa fra più persone e agenti

| Lavoro | Che cosa mostra |
| --- | --- |
| [*Collaborative Memory*, 2505.18279v1](https://arxiv.org/abs/2505.18279v1) | Due livelli, memoria privata e memoria condivisa, con permessi asimmetrici che cambiano nel tempo. Ogni frammento porta una provenienza immutabile (agenti, risorse, data) per ricontrollare i permessi a posteriori. |
| [*GateMem*, 2606.18829v1](https://arxiv.org/abs/2606.18829v1) | Benchmark per memoria condivisa fra più persone in ufficio, sanità, scuola e casa. Nessun metodo ottiene insieme utilità, controllo degli accessi e oblio dopo una richiesta di cancellazione; i metodi con memoria esterna rivelano ancora dati non autorizzati o cancellati. |
| [*Governed Shared Memory*, 2606.24535v1](https://arxiv.org/abs/2606.24535v1) | Quattro modi di fallire di una memoria di flotta: fuga non autorizzata, propagazione di dati superati, contraddizioni che persistono, perdita della provenienza. Primitive proposte: recupero per ambito, sostituzione temporale, tracciamento della provenienza, propagazione regolata. Misura un servizio in produzione e riporta anche un difetto di isolamento trovato e corretto. |
| [*HiCoMER*, 2609.30289v1](https://arxiv.org/abs/2609.30289v1) | Distingue memorie di squadra (decisioni, consenso vigente) e individuali (osservazioni, avanzamento). Il recupero piatto fa riemergere ricordi individuali superati dal consenso; il metodo mantiene prima la validità, poi recupera. |
| [*TRACE*, 2609.33517v1](https://arxiv.org/abs/2609.33517v1) | Che cosa può ancora usare un agente che rientra dopo un'assenza, se nel frattempo i compagni hanno cambiato lo stato condiviso. Ripristinare tutto ammette dati superati; ripartire da zero perde quelli validi. |
| [*CoMemBench*, 2609.32192v2](https://arxiv.org/abs/2609.32192v2) | 800 flussi di lavoro: condividere più contesto migliora la disponibilità dell'informazione e indebolisce l'isolamento. |
| [*AIM*, 2609.12320v1](https://arxiv.org/abs/2609.12320v1) | Classifica ogni informazione come privata o pubblica e applica i permessi sull'indice. Classificazione corretta al 96,0%, ma accuratezza stretta delle operazioni al 58,8%. |
| [*ShareMem*, 2609.32511v1](https://arxiv.org/abs/2609.32511v1) | Condivide fra utenti l'esperienza su come agire, e lascia alla memoria di chi riceve i valori delle sue preferenze. |
| [*Governed Collaborative Memory*, 2605.04264v1](https://arxiv.org/abs/2605.04264v1) | Articolo di posizione: la domanda centrale è quali ricordi candidati diventano stato condiviso, chi lo decide e come si sostituiscono. |

### A3. Lavagna e contesto condiviso come mezzo di coordinamento

Questi lavori riguardano quasi sempre agenti dello stesso sistema, con un solo committente. Servono come catalogo di meccanismi.

| Lavoro | Meccanismo e risultato dichiarato |
| --- | --- |
| [Lavagna per sistemi multi-agente, 2507.01701v1](https://arxiv.org/abs/2507.01701v1) | Agenti con ruoli diversi leggono e scrivono su una lavagna comune; chi agisce è scelto in base al contenuto. Prestazioni competitive con meno token. |
| [Lavagna per la scoperta di dati, 2510.01285v2](https://arxiv.org/abs/2510.01285v2) | Le richieste si pubblicano sulla lavagna e risponde chi ha la competenza, senza che un controllore conosca le capacità di tutti. |
| [*DeLM*, 2606.10662v3](https://arxiv.org/abs/2606.10662v3) | Sostituisce l'agente principale con un contesto condiviso e una coda di task: gli agenti prendono un task, pubblicano i risultati appena disponibili e vedono lo stato di tutti. Fino a 17,5 punti in più del miglior riferimento su task di coding lunghi. |
| [*ScaleMAS*, 2610.16120v1](https://arxiv.org/abs/2610.16120v1) | Archivio di messaggi collegati fra loro, con tre operazioni: pubblicare citando i precedenti, cercare, visitare. La lettura resta limitata a *k* messaggi e l'ordinamento usa le citazioni come segnale di qualità. Scala fino a 128 agenti. |
| [*PatchBoard*, 2605.29313v2](https://arxiv.org/abs/2605.29313v2) | Stato condiviso strutturato, modificato con operazioni JSON Patch validate da un nucleo deterministico contro schema e permessi di scrittura per ruolo. 84,6% di successo contro 30,8% e 61,6% dei riferimenti. |
| [*RCR-Router*, 2508.04903v5](https://arxiv.org/abs/2508.04903v5) | Assegna a ogni agente solo gli elementi della memoria condivisa pertinenti al suo ruolo, entro un budget di token. |
| [*AgentRoom*, 2608.23740v2](https://arxiv.org/abs/2608.23740v2) e [*STORM*, 2605.20563v1](https://arxiv.org/abs/2605.20563v1) | Più agenti sullo stesso codice: il primo usa strutture CRDT e prenotazioni per file, il secondo rileva i conflitti al momento della scrittura. |
| [Coordinamento non richiesto, 2611.12412v1](https://arxiv.org/abs/2611.12412v1) | Studia se agenti che condividono un archivio si coordinano senza che nessuno li avvisi della presenza degli altri. Segnala un rischio delle memorie comuni non dichiarate. |

### A4. Persone e agenti nello stesso spazio di lavoro

Studi con utenti, per lo più fuori dal coding.

| Lavoro | Che cosa mostra |
| --- | --- |
| [Scrittura collaborativa con più utenti e agenti, 2509.11826v2](https://arxiv.org/abs/2509.11826v2) | 30 persone in 14 gruppi per una settimana. I gruppi inseriscono gli agenti nelle norme esistenti di paternità e controllo; il profilo dell'agente è vissuto come territorio personale, mentre gli agenti creati e i loro risultati diventano risorse comuni. |
| [*CHOIR*, 2509.20512v3](https://arxiv.org/abs/2509.20512v3) | Memoria organizzativa via chatbot in quattro laboratori per un mese (21 persone). Le domande fatte in privato tolgono visibilità sulle lacune della documentazione, e le persone faticano a trasformare l'esperienza personale in documentazione generale. |
| [*Ream*, 2610.09497v1](https://arxiv.org/abs/2610.09497v1) | Spazio per la revisione della letteratura in cui persone e agenti vedono le tracce di attività dell'altro; 18 ricercatori le usano per controllare le prove e orientare gli agenti. |
| [*Searching for Synergy*, 2606.18413v3](https://arxiv.org/abs/2606.18413v3) | 1.482 sessioni simulate: aggiungere collaboratori può peggiorare il risultato senza una struttura di coordinamento. Memoria di gruppo e punti di approvazione umana lo migliorano. |
| [*DeepTrans Studio*, 2606.29727v1](https://arxiv.org/abs/2606.29727v1) | Traduzione professionale: le correzioni approvate di un membro diventano memoria di squadra riusata dagli altri. Dimostrazione senza valutazione. |
| [*Communication to Completion*, 2510.19995v2](https://arxiv.org/abs/2510.19995v2) | Tratta la comunicazione come risorsa con un costo e propone un indice di allineamento ispirato ai modelli mentali condivisi. |
| [*From Technical Debt to Cognitive and Intent Debt*, 2603.22106v4](https://arxiv.org/abs/2603.22106v4) | Articolo concettuale: l'erosione della comprensione condivisa in una squadra e l'assenza di motivazioni scritte sono debiti distinti dal debito tecnico. |

### A5. Memoria nelle conversazioni di gruppo

| Lavoro | Che cosa mostra |
| --- | --- |
| [*EverMemBench*, 2602.01313v3](https://arxiv.org/abs/2602.01313v3) | Conversazioni con più partecipanti, gruppi e canali, oltre un milione di token, decisioni che cambiano nel tempo. Il ragionamento a più passi scende al 26% quando serve attribuire l'informazione alla persona giusta, anche con le prove fornite. |
| [*GroupMemBench*, 2605.14498v2](https://arxiv.org/abs/2605.14498v2) | Tre proprietà non misurate dai benchmark a due voci: dinamiche di gruppo, convinzioni per singolo parlante, lessico adattato al ruolo di chi ascolta. |
| [*GroupAssistBench*, 2611.04867v2](https://arxiv.org/abs/2611.04867v2) | 80.299 messaggi reali in 50 gruppi. Il miglior sistema di memoria eguaglia il contesto completo nel richiamo ma resta molto indietro nell'uso, soprattutto con ricordi distribuiti fra più membri o in conflitto. |

### A6. Memoria di progetto e dell'organizzazione

| Lavoro | Che cosa mostra |
| --- | --- |
| [*PROJECTMEM*, 2606.12329v2](https://arxiv.org/abs/2606.12329v2) | Registro locale, in sola aggiunta e in testo semplice, di eventi tipizzati (problemi, tentativi, correzioni, decisioni, note), proiettato in riepiloghi serviti via MCP. Autovalutazione di sei mesi; gli autori dichiarano che non prova la prevenzione degli errori ripetuti. |
| [*Why Git Is the Memory Solution*, 2607.14390v1](https://arxiv.org/abs/2607.14390v1) | Lega la memoria al controllo di versione: verità dai commit, verifica dal merge, contenimento dalla revisione. Il recupero in un solo passo dà sufficienza 0,07–0,20 sulle domande reali; la sintesi delle decisioni arriva a 0,83. |
| [*MOOSEDev*, 2608.13662v1](https://arxiv.org/abs/2608.13662v1) | Decisioni, vincoli e motivazioni in un grafo con stato di ciclo di vita, provenienza e collegamenti di sostituzione. |
| [Memoria organizzativa per agenti di coding in azienda, 2608.00122v1](https://arxiv.org/abs/2608.00122v1) | Raccolta dell'esperienza con approvazione di chi contribuisce e filtro per sicurezza e riservatezza. Gli effetti sono ancora in valutazione. |
| [Memoria organizzativa per processi aziendali, 2607.03228v1](https://arxiv.org/abs/2607.03228v1) | Fuori dal coding: un livello condiviso e governato di conoscenza procedurale, per evitare regole duplicate nei prompt dei singoli agenti. Solo prova di concetto. |
| [*Evaluating AGENTS.md*, 2602.11988v3](https://arxiv.org/abs/2602.11988v3) e [ablazione su due agenti, 2607.27250v1](https://arxiv.org/abs/2607.27250v1) | I file di contesto nel repository non migliorano in generale il successo dei task e aumentano il costo di oltre il 20%. Le istruzioni vengono seguite; le panoramiche del repository non aiutano. |
| [*Security Impact of Coding Agent's Memory Files*, 2610.38521v1](https://arxiv.org/abs/2610.38521v1) | Chi può modificare un file di memoria condiviso può orientare l'agente degli altri. |

### A7. Protocolli

| Lavoro | Che cosa mostra |
| --- | --- |
| [Rassegna su MCP, ACP, A2A e ANP, 2505.02279v2](https://arxiv.org/abs/2505.02279v2) | Che cosa standardizza ciascun protocollo: accesso a strumenti, messaggi, delega fra agenti. |
| [*Governance Gaps*, 2606.31498v1](https://arxiv.org/abs/2606.31498v1) | I protocolli coprono identità, scoperta e scambio di messaggi. Deliberazione, voto, conservazione del dissenso e ricorso alla persona mancano o sono parziali. |
| [*CHAP*, 2606.09751v2](https://arxiv.org/abs/2606.09751v2) | Proposta di protocollo per lo spazio condiviso fra persone e agenti: spazi, partecipanti, task, artefatti e un registro di prove in sola aggiunta. La correzione umana diventa un evento con differenza, motivazione e hash; il passaggio di turno diventa una busta portabile. |
| [*SAMEP*, 2507.10562v1](https://arxiv.org/abs/2507.10562v1) | Proposta di protocollo per condividere memoria persistente fra agenti con controllo degli accessi. |
| [Portabilità delle specifiche fra agenti, 2608.21208v1](https://arxiv.org/abs/2608.21208v1) | Misura se una specifica scritta con un agente di sviluppo funziona con un altro (Kiro, Gemini, Copilot). |

Sfondo utile, non riesaminato: [*MetaGPT*, 2308.00352v7](https://arxiv.org/abs/2308.00352v7), [*ChatDev*, 2307.07924v5](https://arxiv.org/abs/2307.07924v5), [*Why Do Multi-Agent LLM Systems Fail?*, 2503.13657v3](https://arxiv.org/abs/2503.13657v3), [*Collaborative Gym*, 2412.15701v6](https://arxiv.org/abs/2412.15701v6).

## Tema B, mappa dei lavori

### B1. Wiki mantenuto dall'LLM

Diversi abstract del 2026 attribuiscono lo schema a una proposta di Karpathy, che non ho verificato alla fonte: fra le fonti grezze e l'agente si inserisce un wiki di pagine collegate, scritto e aggiornato dal modello.

| Lavoro | Che cosa mostra |
| --- | --- |
| [*Beyond Memory*, 2607.24759v1](https://arxiv.org/abs/2607.24759v1) | È il lavoro che unisce i due temi. Presenta un modello di wiki riusabile come base per lavoro di conoscenza con più persone, più agenti e più domini. Il wiki è in sola aggiunta per convenzione, così restano anche i vicoli ciechi e le affermazioni ritirate. Tre casi di studio e un rapporto di progetto, senza confronto controllato. |
| [*WiCER*, 2605.07068v1](https://arxiv.org/abs/2605.07068v1) | Compilare un wiki «alla cieca» fallisce: 53–60% di errori catastrofici. Verificare il wiki con domande diagnostiche e reinserire i fatti persi recupera l'80% della qualità in una o due iterazioni. |
| [*LLM-Wiki*, 2605.25480v2](https://arxiv.org/abs/2605.25480v2) e [*WikiLoop*, 2607.26604v1](https://arxiv.org/abs/2607.26604v1) | Pagine con collegamenti bidirezionali, navigate dall'agente con ricerca, lettura e salto di collegamento. Valutati su domande a più passi su documenti, non su conversazioni personali. |
| [*Knowledge Compounding*, 2604.11243v2](https://arxiv.org/abs/2604.11243v2) | Con un livello di conoscenza persistente il costo cala con l'uso: 47 mila token contro 305 mila. L'esperimento ha quattro interrogazioni. |
| [*Context as Infrastructure*, 2610.41172v1](https://arxiv.org/abs/2610.41172v1) | Con un buon harness di ricerca le strutture compilate non danno un guadagno rilevabile di accuratezza. Riducono i token in media del 38%. |
| [*Memory as Metabolism*, 2604.12034v1](https://arxiv.org/abs/2604.12034v1) | Regole di governo per il wiki personale di un singolo utente, contro il rischio che il wiki si irrigidisca sulle convinzioni iniziali. Proposta di progetto. |

### B2. Memoria a grafo e indici per argomento

| Lavoro | Che cosa mostra |
| --- | --- |
| [*A-MEM*, 2502.12110](https://arxiv.org/abs/2502.12110) | Note collegate secondo il metodo Zettelkasten, già nella prima ricognizione. |
| [*Zep*, 2501.13956v1](https://arxiv.org/abs/2501.13956v1) | Grafo di conoscenza temporale come memoria. |
| [Rassegna sulla memoria a grafo, 2602.05665v1](https://arxiv.org/abs/2602.05665v1) | Tassonomia e tecniche per estrazione, archiviazione, recupero ed evoluzione. |
| [*TokenMizer*, 2606.06337v2](https://arxiv.org/abs/2606.06337v2) | Proxy che tiene la cronologia della sessione come grafo tipizzato (14 tipi di nodo, decisioni sostituibili o invalidabili, intervalli di validità), con adattatori per nove fornitori ed esportazione anche in Obsidian Canvas. |
| [*GraphRAG*, 2404.16130v2](https://arxiv.org/abs/2404.16130v2) e [*RAPTOR*, 2401.18059v1](https://arxiv.org/abs/2401.18059v1) | Indici gerarchici con riassunti per comunità o per albero: il riferimento per i macro-argomenti, su raccolte di documenti. Solo verificati per identificativo, non riesaminati. |
| [*ReFind*, 2608.12888v2](https://arxiv.org/abs/2608.12888v2) | Controprova: lascia intatto l'archivio delle conversazioni, lo indicizza per parole a livello di turno e affida la ricerca all'agente. Ottiene l'accuratezza media più alta (58,2) fra i sistemi confrontati su circa 2.800 domande. |

### B3. Conoscenza personale attraverso applicazioni, piattaforme e dispositivi

| Lavoro | Che cosa mostra |
| --- | --- |
| [Personalizzazione governata dall'utente, 2605.09794v1](https://arxiv.org/abs/2605.09794v1) | Articolo di posizione con prova di concetto: solo la persona può riunire i propri dati di piattaforme diverse. Con gli export delle piattaforme e un agente comune si superano le personalizzazioni di una singola piattaforma. |
| [*EpisTwin*, 2603.06290v1](https://arxiv.org/abs/2603.06290v1) | Grafo di conoscenza personale costruito da dati di più applicazioni, valutato su un benchmark sintetico. |
| [*Valhalla*, 2608.15193v1](https://arxiv.org/abs/2608.15193v1) | Lavoro scientifico di lunga durata. I grafi centrati sui nodi vanno bene per la gestione personale ma dipendono dalle abitudini di chi li organizza e si scambiano male fra persone. Propone cinque livelli: file, risorsa, entità, relazione, grafo. |
| [*Unified Agent*, 2608.05729v1](https://arxiv.org/abs/2608.05729v1) | Uno stato compatto che l'agente porta fra dispositivi e momenti diversi, con un benchmark di interazione. |
| [Agenti persistenti nella ricerca accademica, 2605.26870v1](https://arxiv.org/abs/2605.26870v1) | Caso di studio su una persona per quattro mesi: 75.671 record, 502 file legati alla memoria, 57 file di competenze. |
| [*Second Me*, 2503.08102v2](https://arxiv.org/abs/2503.08102v2) | Memoria personale che fa da intermediario verso applicazioni e altri agenti. |
| [*GraphProfiler*, 2609.12448v1](https://arxiv.org/abs/2609.12448v1) | Rischio: un grafo di conoscenza personale rende facile inferire attributi sensibili aggregando indizi sparsi. |

Restano validi dalla prima ricognizione i lavori più vicini al salvataggio delle conversazioni con più assistenti: [*ESAA-Conversational*, 2606.23752v1](https://arxiv.org/abs/2606.23752v1) e *Portable Memory* di MacPaw.

## Che cosa non è stato trovato

Entro i limiti di questa ricerca:

- **Ruoli diversi sullo stesso progetto.** Nessuno studio valuta agenti di persone con funzioni diverse (sviluppo, marketing, sistemi) che condividono stato e roadmap, con una vista per ruolo. I lavori di A3 hanno ruoli ma un solo committente; quelli di A1 hanno più committenti ma obiettivi in concorrenza su una risorsa.
- **Sistemi di fornitori diversi.** Gli studi sulla memoria condivisa usano un solo sistema. Non ho trovato una lavagna alimentata da agenti commerciali diversi.
- **Knowledge base da più assistenti.** Nessuno studio costruisce e valuta una base di conoscenza per progetto a partire dalle conversazioni con più assistenti commerciali. I wiki e gli indici per argomento sono valutati su raccolte di documenti.
- **Allineamento di progetto e roadmap.** Non ho trovato una misura di quanto un gruppo di persone e agenti resti allineato su obiettivi e piano nel tempo. L'indice di *Communication to Completion* è il più vicino, ma è definito per agenti simulati.

## Indicazioni che ricorrono

Sono ipotesi di lavoro ricavate dagli abstract, non decisioni di progetto.

1. **Registro di eventi tipizzati in sola aggiunta, con viste derivate in modo deterministico.** Lo adottano *ESAA-Conversational*, *PROJECTMEM*, *CHAP*, *PatchBoard* e il wiki di *Beyond Memory*. È vicino al checkpoint di Lagoto.
2. **Ambito e provenienza su ogni elemento condiviso.** Senza, la memoria comune rivela dati non autorizzati o cancellati (*GateMem*, *Governed Shared Memory*). Il controllo va fatto dal sistema e non dal prompt (*Harness-MU*).
3. **Vista per ruolo sopra uno stato comune.** *RCR-Router* e *PatchBoard* separano lo stato condiviso da ciò che ogni ruolo legge e può scrivere.
4. **Validità prima del recupero.** Decisioni sostituite e consenso vigente vanno marcati, altrimenti riemerge il dato superato (*HiCoMER*, *TRACE*, *MOOSEDev*).
5. **Archivio grezzo conservato, struttura come livello derivato e verificato.** La compilazione perde fatti se non è controllata (*WiCER*) e la ricerca sul grezzo resta competitiva (*ReFind*).
6. **Verifica affidata al meccanismo.** Gli agenti non controllano le affermazioni dei pari (*Why Do Agent Teams Fail Across Boundaries?*).
7. **Visibilità reciproca dell'attività.** Negli studi con utenti aiuta persone e agenti (*Ream*), ma ciò che resta privato toglie visibilità al gruppo (*CHOIR*).

## Punti da decidere sul protocollo

Non ho modificato `README.md` né `ROADMAP.md`. I due temi allargano la domanda di ricerca, quindi servono decisioni esplicite:

- **Perimetro.** La popolazione del protocollo copre assistenti e agenti di una persona. Il tema A richiede di includere sistemi con più persone e più committenti. Il contesto elenca chat web, API e agenti di coding: va aggiunto il lavoro di conoscenza fuori dal coding.
- **Descrizione di Lagoto.** Il protocollo lo presenta come app per il passaggio fra agenti di coding. Se l'obiettivo comprende collaborazione fra persone e knowledge base, la descrizione va aggiornata insieme alla roadmap del prodotto.
- **Roadmap del prodotto.** La [roadmap di Lagoto](../ROADMAP.md#p14--motore-di-squadra) prevede già in P14–P16 mailbox e lavagna dei task, ma per una squadra di agenti di una sola persona su un task. La stessa roadmap colloca [fuori dal primo MVP](../ROADMAP.md#5-fuori-dal-primo-mvp) multiutenza, cloud sync e importazione indiscriminata delle chat storiche: i due temi toccano tutti e tre i punti.
- **Query.** Termini che hanno funzionato: `blackboard`, `"shared memory"`, `"shared workspace"`, `"collaborative memory"`, `"multi-user"`, `"organizational memory"`, `"project memory"`, `"group memory"`, `"memory graph"`, `"personal knowledge graph"`, `"LLM wiki"`, `"local-first"`. A vuoto: `"topic index"`, `"cross-conversation"`. Troppo ampi per una sola pagina: `"agent-to-agent"`, `"Model Context Protocol"`, `"multi-agent collaboration"`.
- **Fonti.** Per il tema A la ACM Digital Library diventa necessaria.
- **Prove della tappa 2.** Gli scenari attuali hanno una sola persona. Servirebbe uno scenario con due persone e due ruoli sullo stesso progetto, con controllo di ambito, e uno di costruzione della knowledge base da conversazioni con assistenti diversi.
- **Dati di clienti diversi.** Una memoria condivisa fra persone rende concreto il rischio di mescolare dati di progetti o clienti diversi. L'ambito per progetto andrebbe trattato come condizione di accettazione, come già avviene per la revoca.

## Prossimi passi

1. Decidere se i due temi entrano nel protocollo come v0.2 o restano una ricerca affiancata.
2. Leggere per intero i lavori più vicini: *Worse Together*, *Why Do Agent Teams Fail Across Boundaries?*, *GateMem*, *Governed Shared Memory*, *PatchBoard*, *CHAP*, *Beyond Memory*, *WiCER*, *ReFind*.
3. Cercare su ACM Digital Library gli studi con utenti su gruppi di lavoro e agenti.
4. Verificare alla fonte la proposta di wiki attribuita a Karpathy e i prodotti con agenti di gruppo o memoria di progetto condivisa.
