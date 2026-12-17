# ADR 0009 — Instinct via Crosswalk

- **Tipo:** architettura e prodotto
- **Stato:** accettata
- **Data:** 17 dicembre 2026
- **Decide:** Francesco, 17 dicembre 2026, dopo la prova del flusso Instinct → Crosswalk → Codex
- **Ambito:** collegamento facoltativo di Instinct a incarichi Codex in sola lettura autorizzati in Lagoto

## Contesto

La prova con un collegamento temporaneo ha recapitato una richiesta di Instinct a Codex e ha riportato l’esito su WhatsApp. Il percorso email ha funzionato con l’account provato. Instinct aveva interrotto la configurazione MCP diretta al momento del salvataggio della chiave. [Flusso Crosswalk per Instinct](https://crosswalk.to/agents/instinct/mcp)

## Decisione

1. Lagoto usa una casella Crosswalk dedicata e verifica l’account e l’indirizzo email di Instinct. La chiave rimane nel Portachiavi. Il runtime locale controlla la posta mentre Lagoto è in esecuzione e riprende gli incarichi in attesa all’avvio. [Configurazione](../integrations.md#instinct-via-crosswalk)
2. La persona autorizza la verifica e sceglie un profilo Codex verificato nel thread di destinazione. Lagoto salva identificativo, testo approvato e ambito prima di ricevere l’email. Un messaggio con mittente verificato e oggetto esatto attiva la run in sola lettura. Il suo corpo resta fuori dal prompt di Codex.
3. L’identificativo dell’incarico viene riusato come chiave della run. La risposta rimane nella cronologia del thread dopo la riapertura. L’invio a Instinct usa il testo approvato nell’anteprima. In caso di esito incerto, Lagoto cerca la ricevuta nello scambio email prima di attribuire l’invio.

## Rapporto con gli altri ADR

Questa decisione autorizza il solo percorso Instinct–Crosswalk. Il contesto e l’esito appartengono all’archivio locale come in [ADR 0004](0004-posizionamento-contesto-di-progetto.md). L’[ADR 0005](0005-contesto-condiviso-tra-chat-e-agenti.md) disciplina il contesto condiviso. La regia tra bot, le menzioni e gli altri canali restano nella proposta [ADR 0008](0008-bot-collegati-e-regia-facoltativa.md).

## Verifica

- Il collaudo del 17 dicembre ha usato Instinct, una casella Crosswalk di prova e Codex reale. L’email è arrivata con il thread originale chiuso. L’esito era nel thread dopo la riapertura. Il thread di controllo era vuoto. Instinct ha riportato su WhatsApp il risultato inviato dalla schermata di Lagoto.
- Due consegne simulate dello stesso incarico, con Codex reale, hanno prodotto una sola run e una sola risposta. Instinct ha rifiutato il secondo invio nel collaudo reale. I test automatizzati coprono inoltre il mittente non verificato, l’oggetto errato e la riconciliazione di una risposta senza ricevuta iniziale. [Test](../../tests/crosswalk.test.ts)

## Revisioni

| Data | Modifica |
| --- | --- |
| 17 dicembre 2026 | Decisione e collaudo del collegamento nativo |
