# Memory Belongs to the User: Portable Memory, an Open Standard Proposal for Cross-Vendor AI Memory

- **Riferimento:** non su arXiv; https://github.com/MacPaw/portable-memory (URL indicato nel testo); Kryvoblotskyi et al. (MacPaw AI&Research); luglio 2026; stato dichiarato: proposta di standard, preprint per revisione della comunità.
- **Letto:** testo integrale (6 pagine, 9 sezioni, bibliografia), leggibile e non troncato. La specifica completa e il codice stanno nei repository e non sono stati letti.

## Che cosa studia

È un documento di posizione che presenta un formato, non uno studio sperimentale. Sostiene che la memoria degli assistenti AI resta chiusa presso i singoli fornitori, in forme incompatibili e senza prova delle cancellazioni. Propone Portable Memory, un formato aperto e locale per esportare, importare e cancellare la memoria in modo verificabile, con due implementazioni di riferimento e un programma di conformità.

## Metodo

- **Tipo di lavoro:** specifica + implementazioni. Nessun dataset, nessun modello valutato, nessuna metrica, nessun confronto sperimentale.
- **Formato:** il bundle `.mem` è una cartella con `manifest.json`, `manifest.sig` opzionale, flussi JSONL per tipo di record, log di audit, `tombstones.jsonl` e un file `CHECKSUMS` con sha256 per file (Listing 1).
- **Modello dati:** 15 tipi di record predefiniti (episodi, entità, archi e fatti bi-temporali, risorse, blocchi di profilo sempre iniettati, procedure, scope, riferimenti a segreti); campi e tipi sconosciuti conservati tali e quali (sez. 3.1).
- **Serializzazione:** JSON canonico sullo spirito di RFC 8785, con vettori di riferimento input → byte → SHA-256 (sez. 3.2).
- **Cancellazione:** tombstone con "proof-of-reach" (identificativi degli artefatti derivati rimossi), applicate all'import prima delle aggiunte; variante "redact" (sez. 3.3).
- **Autenticità:** firma Ed25519 opzionale sul manifest, tombstone firmabili, verifica che fallisce in chiusura (sez. 3.4).
- **Conformità:** livelli L0–L3; il distintivo richiede L2, la propagazione della cancellazione (Tabella 1).
- **Implementazioni:** SDK Swift e Python, test in integrazione continua su macOS e Linux; adattatori di ingestione per mem0, export di ChatGPT (`conversations.json`) e file di memoria di Claude (`MEMORY.md`); integrazione in Mnemos, sistema interno a MacPaw (sez. 4).

## Risultati

Nessun risultato quantitativo di studio. Affermazioni verificabili:

- I due SDK riproducono byte per byte una fixture condivisa e tutti i 26 vettori canonici; un bundle esportato da uno, anche firmato, è validato, importato e ri-esportato identico dall'altro (sez. 4).
- L'import con tombstone applicate per prime, senza resurrezione, è coperto da test in entrambi gli SDK, incluso un bundle vecchio che contiene ancora righe cancellate (sez. 4).
- I tre adattatori contano in media "qualche centinaio di righe" (sez. 7); i dati senza record corrispondente restano come metadati (sez. 4).
- La v1.0 ha ricevuto due audit indipendenti e una revisione avversaria (sez. 7); autori ed esiti: non riportato.
- Esiti numerici dei test, prestazioni, perdita di informazione negli adattatori: non riportato.

## Limiti dichiarati dagli autori

Adozione non dimostrata: due implementazioni con un solo autore e una sola integrazione in produzione. Governance non ancora neutrale e mai messa alla prova. Rinviati nella v1.0: embedding inline, archivio a file singolo, mappatura delle relazioni a grafo negli adattatori. Identità al byte garantita solo entro un dominio testato (eccezioni: chiavi non-BMP, interi oltre 64 bit). Questioni aperte: conflitti tra modifiche concorrenti sulla stessa chiave, controllo d'accesso a privilegio minimo per più agenti, provenienza indirizzata per contenuto, banco di certificazione L2 (sez. 8).

## Limiti osservati nella lettura

- Conflitto di interessi: gli autori verificano il proprio formato con implementazioni proprie e un prodotto interno; nessuna verifica di terzi documentata.
- L'interoperabilità dimostrata è tra due SDK dello stesso autore: nessun fornitore terzo importa o esporta il formato, nonostante il "cross-vendor" del titolo.
- Adattatori a senso unico (verso il formato); il ritorno verso ChatGPT o Claude non è descritto.
- La tombstone attesta ciò che il sistema dichiara di aver rimosso e impedisce la ricomparsa all'import; non prova l'eliminazione di copie esterne (backup, indici altrui). Come un terzo controlli la proof-of-reach: non riportato.
- Nessuna valutazione della qualità della memoria dopo il trasferimento.
- Il testo parla di v1.0, mentre MemShift cita una specifica v1.1: formato in evoluzione.

## Confronto con quanto scritto dall'abstract

- Bundle `.mem`, JSON canonico, checksum: **confermato** (è una cartella di file, non un file singolo).
- Firme Ed25519: **confermato, ma opzionali**; tombstone firmate previste al livello L3.
- Tombstone e cancellazione verificabile: **confermato come progetto e test interni**; nessuna misura indipendente.
- Adattatori mem0/ChatGPT/Claude: **da precisare**: sola ingestione da formati di export.
- Non ancora adottato da terzi: **confermato** dagli autori (sez. 6 e 8).

## Che cosa serve a Lagoto

- (a) **proposta** — Context Pack come cartella leggibile con manifest, sha256 per file e serializzazione canonica controllata da vettori di riferimento.
- (a) **proposta** — Firma Ed25519 opzionale sul manifest con verifica che fallisce in chiusura, utile nel passaggio tra agenti di persone diverse.
- (b) **proposta** — Revoche come record monotoni applicati prima delle aggiunte, con elenco dei derivati rimossi: un checkpoint vecchio non reintroduce contenuto revocato.
- (c, e) **proposta** — Conservare campi e tipi sconosciuti; separare i blocchi "sempre iniettati" dal materiale da indicizzare.
- (d) **proposta, lacuna dichiarata** — Ambiti e controllo d'accesso per ruoli diversi non sono coperti dalla v1.0: Lagoto deve progettarli da sé.
- (e) **proposta** — Gli adattatori per `conversations.json` e `MEMORY.md` indicano una via di ingestione da più assistenti, senza misura di quanto sopravviva.
