# Letture integrali del 16 novembre 2026

Quindici lavori, indicati come i più vicini nelle due ricognizioni, letti per intero. Ogni lavoro ha una scheda in questa cartella. Questa pagina riassume che cosa cambia rispetto a quanto scritto dagli abstract e che cosa serve alle prove della tappa 2.

- [Ricognizione del 15 novembre](../ricognizione_letteratura.md), portabilità di contesto e memoria.
- [Ricognizione del 16 novembre](../ricognizione_collaborazione_conoscenza.md), contesto condiviso e base di conoscenza.

## Esito in breve

- **La base di evidenze è più debole di quanto dicono gli abstract.** Nessuno dei quindici lavori misura che cosa arriva al destinatario in un passaggio fra prodotti commerciali di fornitori diversi: *ESAA-Conversational* lo descrive senza misure, *Memory Portability* lo misura fra due modelli aperti. Cinque non hanno una valutazione indipendente: due sono proposte senza esperimenti, tre misurano uno strumento degli stessi autori senza termine di confronto. La maggior parte usa dati sintetici o scenari costruiti dagli autori.
- **Sette affermazioni delle ricognizioni vanno corrette e nove ridimensionate.** Sono elencate sotto.
- **Otto indicazioni reggono alla lettura integrale** e sono utilizzabili per disegnare le prove. Le principali: controlli imposti dal sistema, conferma di lettura, revoca che invalida i derivati, ambito su ogni percorso di lettura, sostituzione esplicita delle decisioni, archivio grezzo conservato.
- **Lo spazio per uno studio originale resta quello indicato:** confronto fra fornitori e superfici diverse, più persone con ruoli diversi, base di conoscenza da conversazioni reali. Nessuno dei quindici lavori lo copre.

## Come è stata fatta la lettura

- **Testi.** Quattordici lavori da `arxiv.org/html/<id>` nella versione indicata, convertiti in testo. *Portable Memory* dal PDF sul sito di MacPaw.
- **Lettori.** Sei letture parallele eseguite da agenti Claude, ciascuna su due o tre lavori, con una scheda a struttura fissa. Nessuna persona ha ancora riletto le schede.
- **Controllo delle cifre.** Ho confrontato in automatico i 1.016 numeri delle schede con i testi: otto non corrispondevano alla lettera e li ho controllati a mano, erano differenze di formato o arrotondamenti. Ho poi riletto nel testo i passaggi delle cifre usate in questa pagina.
- **Limiti.** Le figure non sono leggibili nei testi convertiti: i valori presenti solo nei grafici mancano. Le appendici più lunghe sono state scorse. Il controllo automatico verifica che un numero compaia nel testo, non che sia attribuito alla misura giusta. Le fonti citate dai lavori, come il documento di Karpathy sul wiki, non sono state aperte.

## Schede

| Lavoro | Tipo di evidenza | Scheda |
| --- | --- | --- |
| *ESAA-Conversational* | Un caso di studio dell'autore sul proprio strumento, senza misure | [scheda](2606.23752v1_esaa_conversational.md) |
| *Memory Portability* | Esperimento controllato, due modelli aperti, compito sintetico | [scheda](2609.05339v1_memory_portability.md) |
| *MemShift* | Benchmark sintetico, 20 mondi più 20 di replica | [scheda](2611.02338v1_memshift.md) |
| *Compact-Bench* | Benchmark su sessioni di coding, 14 modelli | [scheda](2610.31710v2_compact_bench.md) |
| *Forgetting Without Restarting* | Banco di prova proprio, tre modelli aperti in locale | [scheda](2609.04875v1_forgetting_without_restarting.md) |
| *Portable Memory* | Proposta di standard, senza esperimenti | [scheda](macpaw_portable_memory.md) |
| *Worse Together* | Esperimento in ambienti simulati, fino a cinque modelli | [scheda](2610.00583v1_worse_together.md) |
| *Why Do Agent Teams Fail Across Boundaries?* | Tassonomia qualitativa su 488 scenari | [scheda](2610.19342v2_agent_teams_fail_across_boundaries.md) |
| *GateMem* | Benchmark sintetico in quattro domini | [scheda](2606.18829v1_gatemem.md) |
| *Governed Shared Memory* | Misure su un servizio degli stessi autori, senza agenti LLM | [scheda](2606.24535v1_governed_shared_memory.md) |
| *PatchBoard* | Esperimento su 630 episodi, un solo modello | [scheda](2605.29313v2_patchboard.md) |
| *CHAP* | Specifica in bozza, senza valutazione | [scheda](2606.09751v2_chap.md) |
| *Beyond Memory* | Casi di studio degli autori, senza confronto | [scheda](2607.24759v1_beyond_memory.md) |
| *WiCER* | Esperimento su documenti sintetici, un autore | [scheda](2605.07068v1_wicer.md) |
| *ReFind* | Esperimento su circa 2.800 domande, riferimenti ripresi da altri articoli | [scheda](2608.12888v2_refind.md) |

## Correzioni alle due ricognizioni

### Da correggere

| Lavoro | Scritto dall'abstract | Che cosa dice il testo |
| --- | --- | --- |
| *MemShift* | Valuta anche l'export. | L'export è un controllo interno fra due implementazioni degli stessi autori, che per loro ammissione non può fallire. Nessuna prova fra prodotti diversi. La revoca del consenso compare solo in appendice, su cinque mondi. |
| *Forgetting Without Restarting* | Cancellare un ricordo lascia intatti riassunti e cache dei sistemi. | Nessun prodotto reale è stato provato. La cancellazione «dei prodotti» è imitata dagli autori su tre modelli aperti serviti in locale. |
| *WiCER* | Il contesto pieno batte il recupero su 17 domini (4,38 contro 4,08). | Il 4,38 contro 4,08 vale per una raccolta curata di 30 articoli. Sui 17 domini il contesto pieno perde: 3,47 contro 3,64. |
| *WiCER* | Una o due iterazioni recuperano l'80% della qualità. | Il recupero è misurato sulle stesse 80 domande usate per trovare e reinserire i fatti persi. Manca una verifica su domande tenute da parte. Le domande richiedono risposte di riferimento. |
| *WiCER* | Compila un wiki. | Il «wiki» è un testo unico di circa 8 mila parole. Pagine, collegamenti e indici non sono descritti. |
| *Governed Shared Memory* | Zero fughe fra flotte. | Vale per la propagazione (0 su 80). Nella ricerca semantica le righe di un'altra flotta emergono in 72 casi su 164. Il testo non spiega la differenza. |
| *Portable Memory* | Un file `.mem` firmato, con cancellazione verificabile e adattatori per ChatGPT e Claude. | Il pacchetto è una cartella. La firma è facoltativa. Gli adattatori funzionano solo in ingresso. La cancellazione è provata con i test degli stessi autori. Ambiti e permessi per più agenti sono fuori dalla versione 1.0. |

### Da ridimensionare

| Lavoro | Precisazione |
| --- | --- |
| *Worse Together* | Il divario fra squadra e coordinatore vale sulle medie, non in ogni scenario. I cinque modelli coprono due ambienti su quattro. Il capo squadra aiuta in un solo ambiente e nella coda di merge, senza un criterio di priorità, peggiora. |
| *Compact-Bench* | Il 16,0% contro 79,1% è confermato, ma il termine di confronto meccanico usa lo stesso estrattore che definisce la metrica e legge una finestra diversa. L'estrazione meccanica non è mai provata sul proseguimento del compito. |
| *Memory Portability* | Il +9,91 e il −13,28 riflettono soprattutto la qualità del modello che scrive le note. Le due ipotesi pianificate sulle note non sono sostenute. |
| *Why Do Agent Teams Fail Across Boundaries?* | Le frequenze dei modi di fallire non sono riportate, per scelta degli autori, e l'accordo fra annotatori manca. «Nessun agente verifica» vale in senso stretto: nessuno recupera di nuovo la fonte. |
| *GateMem* | Il costo in token del contesto lungo è misurato con un solo modello. Il contesto lungo non è sempre il migliore: nel dominio ufficio vince il recupero con filtro per tre modelli su sei. |
| *PatchBoard* | Un solo modello e un solo committente. La validazione di schema ferma le scritture malformate o non autorizzate, ma la quota di affermazioni false accettate è 0,43. |
| *CHAP* | Nessuna valutazione empirica. Le approvazioni firmate valgono solo con due profili facoltativi. Revoca e cancellazione su registro in sola aggiunta sono dichiarate aperte. |
| *Beyond Memory* | I casi osservati davvero sono due, non tre. Nessun meccanismo contro le scritture concorrenti. Solo l'adattatore per Claude Code è provato. |
| *ReFind* | Il 58,2 contro 53,2 confronta un'esecuzione propria con numeri presi da altri articoli. Il metodo consuma circa quattro volte i token della ricerca agentica generica. |

*ESAA-Conversational* è confermato: resta il lavoro più simile a Lagoto e resta senza misure. Dei 570 eventi del caso di studio, 562 sono turni di conversazione.

## Che cosa regge alla lettura integrale

1. **I controlli imposti dal sistema funzionano meglio delle regole scritte.** In *Worse Together* un blocco di piattaforma, che impedisce di agire finché l'agente non ha letto i messaggi dei pari, recupera il 73,1% e il 62,3% degli episodi falliti. Le stesse regole scritte in `AGENTS.md` lasciano quasi invariate le sovrascritture. In *GateMem* dare al modello tutta la storia non protegge i dati: l'indice di violazione degli accessi arriva a 33,9 anche con il contesto completo.
2. **Inviare il contesto non equivale a farlo arrivare.** In *Worse Together* la richiesta era stata inviata all'agente nel 94–99% degli episodi, ma era nel suo contesto al momento dell'azione solo nel 47–67%.
3. **Revocare un elemento non rimuove ciò che ne deriva.** In *Forgetting Without Restarting* la rimozione della fonte lascia agire la preferenza revocata nell'80% degli episodi. In *MemShift* gli elementi derivati restano serviti dopo la cancellazione della fonte. Entrambi su banchi di prova, non su prodotti.
4. **L'ambito va applicato su ogni percorso di lettura.** In *Governed Shared Memory* la ricerca filtrava e la lettura per identificativo no.
5. **Una decisione sostituita non è un duplicato.** Nello stesso lavoro il filtro dei duplicati respinge 206 scritture su 400 prima che il rilevatore di contraddizioni le veda.
6. **Senza la fonte un riassunto non si ripara.** In *Memory Portability* la riparazione delle note riesce in 0 casi su 48 con il solo archivio e in 34 su 48 con la cronologia originale. Lo stato a schema fisso passa da un modello all'altro senza perdita misurabile, in un compito costruito sullo stesso schema.
7. **Integrità e continuità vanno misurate separatamente.** In *Compact-Bench* il modello che conserva più identificatori danneggia 14 riparazioni su 22.
8. **Una base compilata senza controllo perde fatti, e la ricerca sull'archivio grezzo è un termine di confronto forte.** *WiCER* e *ReFind* lo mostrano su documenti e su domande puntuali. Nessuno dei due misura la tracciabilità alla fonte né la navigazione per argomenti.

## Che cosa riusare nelle prove della tappa 2

Sono proposte: non ho modificato `ROADMAP.md`.

| Scenario | Elemento riusabile | Fonte |
| --- | --- | --- |
| Tre condizioni di trasferimento | Dichiarare quale modello scrive il riassunto fisso e provare ogni direzione separatamente. | *Memory Portability* |
| Tre condizioni di trasferimento | Stesso stato iniziale, prima e dopo il passaggio, con test eseguibili e più esecuzioni. Misurare gli identificatori conservati con un estrattore deterministico. | *Compact-Bench* |
| Tre condizioni di trasferimento | Codici casuali con corrispondenza esatta, e verifica preliminare che il punteggio crolli senza memoria. | *Memory Portability* |
| Preferenza revocata | Episodio in tre fasi con un gemello senza il dato, più sonde invece di una sola domanda, e una misura dell'eccesso di cancellazione. | *Forgetting Without Restarting* |
| Preferenza revocata | Ripartire dall'ultimo checkpoint precedente al dato revocato. È un'ipotesi: il lavoro non valuta questo percorso. | *Forgetting Without Restarting* |
| Due persone, due ruoli | Valori sentinella unici negli elementi riservati e nel secondo progetto, con verifica deterministica sui letterali. | *GateMem*, *Governed Shared Memory* |
| Due persone, due ruoli | Sonde indirette oltre alla domanda diretta: conferma sì o no, richiesta delegata, esistenza di un'etichetta. | *GateMem* |
| Due persone, due ruoli | Provare ricerca, lettura per identificativo ed esportazione. Controllare che non restino due versioni attive della stessa decisione. | *Governed Shared Memory* |
| Due persone, due ruoli | Valutare ogni agente rispetto alla propria persona, non con un punteggio unico. Misurare anche che la persona autorizzata riceva la decisione vigente. | *Why Do Agent Teams Fail Across Boundaries?*, *GateMem* |
| Due persone, due ruoli | Registrare la conferma di lettura prima di ogni azione non reversibile. | *Worse Together* |
| Base di conoscenza | Una domanda per conversazione di origine, risolvibile solo da quella, per stimare i fatti mancanti. Domande di verifica separate da quelle usate per correggere la base. | *WiCER* |
| Base di conoscenza | Includere come confronto la ricerca agentica sull'archivio grezzo, non una ricerca a colpo singolo. Registrare per domanda ricerche, chiamate, token e tempo. | *ReFind* |

## Elementi di progetto ricorrenti

Nessuno è valutato fra fornitori diversi.

- **Registro in sola aggiunta con catena di hash e viste derivate:** *CHAP*, *ESAA-Conversational*, *PatchBoard*. In *ESAA-Conversational* hash, firme e riesecuzione sono rimandati a versioni future.
- **Manifest con checksum per file e serializzazione canonica:** *Portable Memory*, *CHAP*.
- **Revoche come record applicati prima delle aggiunte,** con l'elenco dei derivati rimossi: *Portable Memory*.
- **Correzione umana come evento** con differenza, motivazione e autore: *CHAP*.
- **Attribuzione «persona tramite agente»** su ogni voce: *Beyond Memory*.
- **Permessi di lettura e scrittura per percorso e per ruolo:** *PatchBoard*, provati con un solo committente.
- **Pagine Markdown con intestazione tipizzata, indice, registro e collegamenti nominati:** *Beyond Memory*.

## Punti aperti

- **Revoca su registro immutabile.** *CHAP*, *PatchBoard* ed *ESAA-Conversational* la dichiarano aperta o non la trattano. *Portable Memory* propone un meccanismo senza verifica di terzi.
- **Ambiti per ruoli diversi.** Fuori dalla versione 1.0 di *Portable Memory* e non coperti da *ESAA-Conversational*.
- **Fonti non verificate.** Il documento di Karpathy sul wiki è citato dai lavori come un Gist di GitHub dell'aprile 2026: non l'ho aperto.
- **Stato di pubblicazione.** Nessuno dei quattordici preprint dichiara nel testo l'accettazione in una sede con revisione tra pari.
- **Revisione umana.** Le schede sono un primo passaggio automatico. Il protocollo prevede due revisori: questa lettura ne ha uno.
