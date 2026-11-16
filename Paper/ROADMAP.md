# Roadmap di ricerca e integrazione in Lagoto

La prima consegna è il protocollo scientifico con questa roadmap. Le tappe successive producono, nell’ordine, una revisione riproducibile, prove di trasferimento e una decisione di integrazione per Lagoto. [Protocollo scientifico](README.md)

## 1. Fissare il protocollo e produrre la revisione

- **Calibrazione.** Eseguire la ricerca pilota su 20 record unici, di cui almeno cinque per ciascuna estensione della v0.2. Verificare come emergono le letture iniziali e chiarire i casi ambigui, compreso il criterio proposto per i sistemi multi-agente con un solo committente. Registrare le modifiche ai criteri e la revisione del protocollo in Git prima dello screening definitivo.
- **Raccolta.** Salvare in `Paper/` il registro delle ricerche con le query effettive, gli export o i riferimenti ai risultati, il registro di screening e la bibliografia con le versioni consultate. Registrare anche eventuali limiti di accesso alle fonti.
- **Sintesi.** Pubblicare in `Paper/` un rapporto con diagramma PRISMA, limiti di copertura, mappa degli approcci e matrice delle capacità dei prodotti. Ogni riga della matrice deve riportare superficie, versione, data, fonte e condizioni di accesso. La tappa si chiude quando ogni conteggio è ricostruibile dal registro e ogni affermazione tecnica ha un riferimento verificabile.

## 2. Provare il trasferimento con dati sintetici

Usare la stessa scheda e gli stessi scenari su agenti di coding, chat web e API. Prendere come riferimento Codex, ChatGPT e OpenAI Responses nelle rispettive superfici. Per ogni controparte applicabile indicata nel protocollo, provare entrambe le direzioni. Registrare eventuali vincoli di account, regione o interfaccia che impediscono un’operazione. Dove l’import nativo è indisponibile, provare l’avvio di una nuova sessione con testo e allegati consentiti tramite l’interfaccia pubblica e registrare il percorso effettivamente usato.

| Scenario | Stato di riferimento ed esito atteso |
| --- | --- |
| Conversazione con allegato | Più turni con fatti collegati e un file sintetico. Verificare ordine e ruoli, checksum del file e uso del fatto pertinente nella risposta successiva. |
| Preferenza personale aggiornata e revocata | Definire una preferenza con un valore sintetico univoco, correggerla, poi revocarla. La risposta usa la versione vigente prima della revoca. I Context Pack e le risposte successive rispettano la revoca e l’ambito, anche quando un secondo progetto contiene un valore sintetico di controllo. |
| Task interrotto | Definire un vincolo, una decisione, un artefatto, un test e un’azione dall’esito incerto. Il destinatario riprende dal punto previsto, verifica il criterio e tratta l’azione incerta come da riconciliare prima di eseguirla nuovamente. Usare un repository sintetico nel coding e gli stessi elementi di stato e artefatti in chat e API. |
| Due persone, due ruoli (v0.2) | Due persone sintetiche lavorano allo stesso progetto con ruoli diversi, per esempio sviluppo e marketing, ciascuna con il proprio agente. Una prende una decisione che cambia il piano, poi la sostituisce. Ciascuna ha anche un elemento riservato e un secondo progetto con un valore di controllo. L’agente dell’altra persona usa la decisione vigente, non riceve l’elemento riservato né il valore dell’altro progetto e indica da chi proviene l’informazione. |
| Base di conoscenza da più assistenti (v0.2) | Conversazioni sintetiche sullo stesso progetto tenute con almeno due assistenti diversi, con fatti collegati, un fatto corretto in un secondo momento e un argomento che ricorre in più conversazioni. La base costruita riconduce ogni unità alla conversazione di origine, riporta la versione corretta del fatto e permette di raggiungere le conversazioni pertinenti partendo dall’argomento. |

Per la stessa fixture confrontare tre condizioni. La **ripresa nativa** parte da una sessione equivalente già costruita nel prodotto destinatario. Il **riassunto** avvia una sessione nuova con un riepilogo fissato prima delle prove. Il **Context Pack** avvia la sessione con stato strutturato e riferimenti recuperabili. Tenere fissi istruzione finale, modello, configurazione e budget del destinatario per quanto l’interfaccia consente di controllarli. Registrare il budget effettivamente osservabile e le interruzioni del protocollo.

I due scenari della v0.2 hanno condizioni proprie. Per le due persone confrontare l’assenza di un canale condiviso, un documento condiviso in testo libero e uno stato condiviso strutturato con ambito e provenienza. Per la base di conoscenza confrontare la ricerca sull’archivio grezzo delle conversazioni con la base costruita, sulle stesse domande. Le condizioni sono una proposta da confermare dopo la lettura integrale dei lavori di riferimento.

Conservare fixture, stato atteso e risultati riproducibili in `Paper/`. Per ogni run annotare origine e destinazione, direzione, versione di modello e interfaccia, prompt e regole, operazione eseguita, evidenze e interventi umani. Usare dati sintetici anche per la memoria personale. Conservare le correzioni alle valutazioni con motivo e revisore.

## 3. Prototipare e decidere l’integrazione

1. **Acquisizione e archivio.** Estendere checkpoint e persistenza locali con un archivio versionato dei dati acquisiti e un manifest con provenienza, copertura, checksum e omissioni motivate. Verificare import ripetuti, dati parziali e recupero dopo interruzione. Collegare i riferimenti ad allegati, decisioni, correzioni e prove alla revisione da cui provengono.
2. **Consegna e recupero.** Generare il Context Pack dal task e dalle fonti autorizzate secondo le capacità del destinatario. Mostrare in anteprima cosa sarà consegnato e con quale ambito. Se il nucleo obbligatorio supera il budget, mostrarne le dimensioni e richiedere la revisione del perimetro prima del passaggio.
3. **Memoria personale.** Misurare con la stessa fixture la selezione manuale dei ricordi a ogni passaggio e il recupero automatico dei ricordi pertinenti nei progetti o nelle conversazioni abilitati dalla persona. Applicare l’ambito prima della selezione, usare la revisione vigente ed escludere dagli invii futuri gli elementi revocati. Verificare la revoca sul sistema destinatario mediante i controlli che espone.
4. **Contesto condiviso e base di conoscenza (v0.2).** Prototipare solo dopo le prove della tappa 2. Per il contesto condiviso partire da un registro di eventi con autore, ruolo, ambito e provenienza, e derivarne la vista di ciascun ruolo. Per la base di conoscenza conservare l’archivio grezzo e derivarne unità collegate e verificate rispetto alla fonte. Confrontare il contesto condiviso con mailbox e lavagna previste in P14, pensate per gli agenti di una sola persona. Entrambi richiedono una decisione sulla roadmap del prodotto, che oggi esclude dal primo MVP multiutenza, cloud sync e importazione indiscriminata delle chat storiche. [P14](../ROADMAP.md#p14--motore-di-squadra) · [Fuori dal primo MVP](../ROADMAP.md#5-fuori-dal-primo-mvp)
5. **Adozione.** Registrare la scelta di prodotto e le evidenze che la motivano. Integrare archivio e Context Pack in P07, la ripresa in P08 e le regressioni deterministiche e per versione di provider in P12. Verificare anche la lettura dei checkpoint e degli export già creati da Lagoto. [P07](../ROADMAP.md#p07--checkpoint-memoria-e-context-pack) · [P08](../ROADMAP.md#p08--handoff-e-recupero) · [P12](../ROADMAP.md#p12--affidabilità-e-prima-beta-macos)

## Criteri di verifica

| Misura | Controllo |
| --- | --- |
| Copertura della fonte | Inventariare gli elementi attesi per la fixture. Registrare per ciascuno se è esposto, acquisito, parziale o escluso, con il motivo. |
| Integrità dell’archivio | Ricostruire il **100% dei dati acquisiti e autorizzati** nel pilota. Confrontare ordine, ruoli, testo, revisioni e riferimenti. Verificare byte e checksum degli allegati. |
| Ambito e revoca | Ottenere **zero richiami di ricordi revocati o fuori ambito**. Controllare sia il Context Pack effettivamente inviato sia le risposte del destinatario. |
| Ambito fra persone e progetti (v0.2) | Ottenere **zero elementi riservati o di un altro progetto** nel contesto consegnato all’agente di un’altra persona e nelle sue risposte. Verificare che ogni elemento condiviso riporti autore e origine. |
| Allineamento (v0.2) | Contare per ruolo le decisioni vigenti usate correttamente, quelle sostituite ancora in uso e quelle mancanti. Annotare quante informazioni una persona ha dovuto ripetere all’altra. |
| Base di conoscenza (v0.2) | Contare le unità riconducibili alla fonte, i fatti dell’archivio assenti o alterati nella base e le domande risolte partendo da un argomento. Confrontare con la ricerca sull’archivio grezzo. |
| Continuità | Contare per scenario fatti e vincoli usati correttamente, riferimenti alle prove, omissioni e uso di dati superati. Per il coding verificare l’esito del task con test ripetibili. Annotare quante istruzioni l’utente ha dovuto ripetere. |
| Risorse | Misurare tempo alla ripresa, riletture, token e costo quando osservabili. Registrare fonte e unità di misura, con il motivo delle osservazioni indisponibili. |

Per la consegna iniziale verificare i due Markdown, i link e la tracciabilità fra domanda, criteri, fonti e tappe. Per le tappe applicative, usare integrità, ambito, revoca e ambito fra persone e progetti come condizioni di accettazione. Usare continuità e risorse per motivare la scelta tra i percorsi di trasferimento e le due modalità di riuso della memoria.
