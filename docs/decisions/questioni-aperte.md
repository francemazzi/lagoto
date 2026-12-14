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
- **14 dicembre 2026:** Francesco accetta [0005](0005-contesto-condiviso-tra-chat-e-agenti.md) con le revisioni (niente delega fra agenti né webhook, acquisizione solo come proposte confermate, wiki Markdown inclusa). 0006 rinviata.
- **Resta da decidere:** formato aperto del Context Pack, fonti dell'importazione selettiva, conflitti e provenienza fra persone, separazione dei dati di clienti diversi, numero e nome della milestone.
- **Si chiude con:** requisiti e gate della milestone scritti in [ROADMAP](../../ROADMAP.md#tappe-proposte-per-il-contesto-di-progetto).

## Q4 — Nodo autogestito raggiungibile a Mac spento

- **Aperta il:** 10 dicembre 2026.
- **Fonti in conflitto:** la [decisione 0004, punto 4](0004-posizionamento-contesto-di-progetto.md#decisione) adotta la modalità senza server di Lagoto. La richiesta di continuare a pubblicare dal telefono e dai connettori a Mac spento, raccolta in [ADR 0006](0006-nodo-autogestito-e-wiki-esportabile.md#contesto), richiede un servizio raggiungibile in quel momento.
- **Da decidere:** se aggiungere dopo la beta il nodo autogestito facoltativo e i relativi criteri di disponibilità, accesso e ripristino.
- **14 dicembre 2026:** 0006 rinviata a dopo la v0.1.0 e la prova della tappa «Contesto locale e wiki»; se approvata dovrà sostituire i punti 4 e 5 della 0004 per il solo profilo autogestito.
- **Si chiude con:** approvazione di [ADR 0006](0006-nodo-autogestito-e-wiki-esportabile.md) o scelta di un’altra modalità documentata.
