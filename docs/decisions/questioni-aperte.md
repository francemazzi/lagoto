# Questioni aperte

Punti in cui le fonti divergono o manca una decisione. Ogni voce indica le fonti in conflitto, che cosa resta da decidere e la decisione che la chiuderà. Quando una voce si chiude, si lascia qui con il link alla decisione.

## Q1 — Chiusa · Perimetro: solo coding personale o contesto condiviso fra persone e base di conoscenza

- **Aperta il:** 7 dicembre 2026.
- **Fonti in conflitto:**
  - [ROADMAP.md §5](../../ROADMAP.md) esclude dal primo MVP multiutenza, cloud sync e «importazione indiscriminata delle chat storiche».
  - Il protocollo di ricerca [Paper/README.md](../../Paper/README.md) v0.2 include contesto condiviso fra persone con ruoli diversi (la «lavagna») e una base di conoscenza per progetto alimentata da più assistenti, anche fuori dal coding.
- **Da decidere:** se queste due direzioni entrano nel prodotto, in quale milestone (dopo v0.2.0 Cowork o al suo posto) e con quale forma minima: per esempio una lavagna di progetto come file versionati nel repository, senza server né account, e un'importazione selettiva delle conversazioni invece di quella indiscriminata.
- **Chiusa il:** 7 dicembre 2026 con [0004](0004-posizionamento-contesto-di-progetto.md): lavagna e base di conoscenza entrano dopo la v0.1.0, su file versionati e con importazione selettiva; ROADMAP §5 aggiornata.

## Q2 — Chiusa · Posizionamento rispetto a T3 Code e Orca

- **Aperta il:** 7 dicembre 2026.
- **Fonti:** [analisi dei concorrenti](../competitors/README.md); [ADR 0003](0003-cowork.md), che porta in v0.2.0 una squadra di agenti simile a quella già offerta da altri.
- **Da decidere:** su che cosa Lagoto si distingue e che cosa smette di inseguire. La proposta e le alternative sono nell'analisi dei concorrenti.
- **Chiusa il:** 7 dicembre 2026 con [0004](0004-posizionamento-contesto-di-progetto.md): Lagoto come proprietario del contesto di progetto; Cowork (P13–P16) sospesa.

## Q3 — Requisiti della milestone «Contesto di progetto»

- **Aperta il:** 7 dicembre 2026, come conseguenza di [0004](0004-posizionamento-contesto-di-progetto.md).
- **Da decidere:** formato aperto del Context Pack; struttura e percorso della lavagna e della base di conoscenza; fonti e modalità dell'importazione selettiva (ChatGPT, claude.ai, Codex, Claude Code); gestione dei conflitti e della provenienza fra persone diverse; separazione dei dati di clienti diversi; numero e nome della milestone.
- **Fonti:** [Paper/README.md](../../Paper/README.md) v0.2; [memoria e handoff](../memory-handoff.md); [ROADMAP.md §3](../../ROADMAP.md).
- **Proposte del 10 dicembre 2026:** [0005](0005-contesto-condiviso-tra-chat-e-agenti.md) per ubicazione del contesto, Pensiero libero e integrazioni. [0006](0006-nodo-autogestito-e-wiki-esportabile.md) per pubblicazione della wiki e modalità autogestita.
- **Proposte dell'11 dicembre 2026:** [0007](0007-sidebar-bot-progetti-e-file.md) per navigazione e file. [0008](0008-bot-collegati-e-regia-facoltativa.md) per collegamento dei bot e delega facoltativa sul contesto di progetto. Da verificare il giro completo per ogni bot esterno e approvare il perimetro rispetto alla sospensione di Cowork in [0004](0004-posizionamento-contesto-di-progetto.md).
- **Decisione del 17 dicembre 2026:** [0009](0009-instinct-crosswalk.md) approva il percorso Instinct–Crosswalk per singole verifiche Codex autorizzate nel thread.
- **Si chiude con:** approvazione delle decisioni applicabili e adozione delle relative tappe in [ROADMAP](../../ROADMAP.md#tappe-proposte-per-il-contesto-di-progetto).

## Q4 — Nodo autogestito raggiungibile a Mac spento

- **Aperta il:** 10 dicembre 2026.
- **Fonti in conflitto:** la [decisione 0004, punto 4](0004-posizionamento-contesto-di-progetto.md#decisione) adotta la modalità senza server di Lagoto. La richiesta di continuare a pubblicare dal telefono e dai connettori a Mac spento, raccolta in [ADR 0006](0006-nodo-autogestito-e-wiki-esportabile.md#contesto), richiede un servizio raggiungibile in quel momento.
- **Da decidere:** se aggiungere dopo la beta il nodo autogestito facoltativo e i relativi criteri di disponibilità, accesso e ripristino.
- **Si chiude con:** approvazione di [ADR 0006](0006-nodo-autogestito-e-wiki-esportabile.md) o scelta di un’altra modalità documentata.
