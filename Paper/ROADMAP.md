# Roadmap di ricerca e integrazione in Lagoto

La prima consegna è il protocollo scientifico con questa roadmap. Le tappe successive producono, nell’ordine, una revisione riproducibile, prove di trasferimento e una decisione di integrazione per Lagoto. [Protocollo scientifico](README.md)

## 1. Fissare il protocollo e produrre la revisione

- **Calibrazione.** Eseguire la ricerca pilota su 20 record unici. Verificare come emergono le quattro letture iniziali e chiarire i casi ambigui. Registrare le modifiche ai criteri e la revisione del protocollo in Git prima dello screening definitivo.
- **Raccolta.** Salvare in `Paper/` il registro delle ricerche con le query effettive, gli export o i riferimenti ai risultati, il registro di screening e la bibliografia con le versioni consultate. Registrare anche eventuali limiti di accesso alle fonti.
- **Sintesi.** Pubblicare in `Paper/` un rapporto con diagramma PRISMA, limiti di copertura, mappa degli approcci e matrice delle capacità dei prodotti. Ogni riga della matrice deve riportare superficie, versione, data, fonte e condizioni di accesso. La tappa si chiude quando ogni conteggio è ricostruibile dal registro e ogni affermazione tecnica ha un riferimento verificabile.

## 2. Provare il trasferimento con dati sintetici

Usare la stessa scheda e gli stessi scenari su agenti di coding, chat web e API. Prendere come riferimento Codex, ChatGPT e OpenAI Responses nelle rispettive superfici. Per ogni controparte applicabile indicata nel protocollo, provare entrambe le direzioni. Registrare eventuali vincoli di account, regione o interfaccia che impediscono un’operazione. Dove l’import nativo è indisponibile, provare l’avvio di una nuova sessione con testo e allegati consentiti tramite l’interfaccia pubblica e registrare il percorso effettivamente usato.

| Scenario | Stato di riferimento ed esito atteso |
| --- | --- |
| Conversazione con allegato | Più turni con fatti collegati e un file sintetico. Verificare ordine e ruoli, checksum del file e uso del fatto pertinente nella risposta successiva. |
| Preferenza personale aggiornata e revocata | Definire una preferenza con un valore sintetico univoco, correggerla, poi revocarla. La risposta usa la versione vigente prima della revoca. I Context Pack e le risposte successive rispettano la revoca e l’ambito, anche quando un secondo progetto contiene un valore sintetico di controllo. |
| Task interrotto | Definire un vincolo, una decisione, un artefatto, un test e un’azione dall’esito incerto. Il destinatario riprende dal punto previsto, verifica il criterio e tratta l’azione incerta come da riconciliare prima di eseguirla nuovamente. Usare un repository sintetico nel coding e gli stessi elementi di stato e artefatti in chat e API. |

Per la stessa fixture confrontare tre condizioni. La **ripresa nativa** parte da una sessione equivalente già costruita nel prodotto destinatario. Il **riassunto** avvia una sessione nuova con un riepilogo fissato prima delle prove. Il **Context Pack** avvia la sessione con stato strutturato e riferimenti recuperabili. Tenere fissi istruzione finale, modello, configurazione e budget del destinatario per quanto l’interfaccia consente di controllarli. Registrare il budget effettivamente osservabile e le interruzioni del protocollo.

Conservare fixture, stato atteso e risultati riproducibili in `Paper/`. Per ogni run annotare origine e destinazione, direzione, versione di modello e interfaccia, prompt e regole, operazione eseguita, evidenze e interventi umani. Usare dati sintetici anche per la memoria personale. Conservare le correzioni alle valutazioni con motivo e revisore.

## 3. Prototipare e decidere l’integrazione

1. **Acquisizione e archivio.** Estendere checkpoint e persistenza locali con un archivio versionato dei dati acquisiti e un manifest con provenienza, copertura, checksum e omissioni motivate. Verificare import ripetuti, dati parziali e recupero dopo interruzione. Collegare i riferimenti ad allegati, decisioni, correzioni e prove alla revisione da cui provengono.
2. **Consegna e recupero.** Generare il Context Pack dal task e dalle fonti autorizzate secondo le capacità del destinatario. Mostrare in anteprima cosa sarà consegnato e con quale ambito. Se il nucleo obbligatorio supera il budget, mostrarne le dimensioni e richiedere la revisione del perimetro prima del passaggio.
3. **Memoria personale.** Misurare con la stessa fixture la selezione manuale dei ricordi a ogni passaggio e il recupero automatico dei ricordi pertinenti nei progetti o nelle conversazioni abilitati dalla persona. Applicare l’ambito prima della selezione, usare la revisione vigente ed escludere dagli invii futuri gli elementi revocati. Verificare la revoca sul sistema destinatario mediante i controlli che espone.
4. **Adozione.** Registrare la scelta di prodotto e le evidenze che la motivano. Integrare archivio e Context Pack in P07, la ripresa in P08 e le regressioni deterministiche e per versione di provider in P12. Verificare anche la lettura dei checkpoint e degli export già creati da Lagoto. [P07](../ROADMAP.md#p07--checkpoint-memoria-e-context-pack) · [P08](../ROADMAP.md#p08--handoff-e-recupero) · [P12](../ROADMAP.md#p12--affidabilità-e-prima-beta-macos)

## Criteri di verifica

| Misura | Controllo |
| --- | --- |
| Copertura della fonte | Inventariare gli elementi attesi per la fixture. Registrare per ciascuno se è esposto, acquisito, parziale o escluso, con il motivo. |
| Integrità dell’archivio | Ricostruire il **100% dei dati acquisiti e autorizzati** nel pilota. Confrontare ordine, ruoli, testo, revisioni e riferimenti. Verificare byte e checksum degli allegati. |
| Ambito e revoca | Ottenere **zero richiami di ricordi revocati o fuori ambito**. Controllare sia il Context Pack effettivamente inviato sia le risposte del destinatario. |
| Continuità | Contare per scenario fatti e vincoli usati correttamente, riferimenti alle prove, omissioni e uso di dati superati. Per il coding verificare l’esito del task con test ripetibili. Annotare quante istruzioni l’utente ha dovuto ripetere. |
| Risorse | Misurare tempo alla ripresa, riletture, token e costo quando osservabili. Registrare fonte e unità di misura, con il motivo delle osservazioni indisponibili. |

Per la consegna iniziale verificare i due Markdown, i link e la tracciabilità fra domanda, criteri, fonti e tappe. Per le tappe applicative, usare integrità, ambito e revoca come condizioni di accettazione. Usare continuità e risorse per motivare la scelta tra i percorsi di trasferimento e le due modalità di riuso della memoria.
