# Registro delle decisioni

Questa cartella raccoglie le decisioni di Lagoto che vincolano prodotto, architettura, ricerca e processo, insieme alle questioni ancora aperte. Gli ADR (Architecture Decision Record) sono un tipo di decisione: stanno qui, con la stessa numerazione delle altre.

## Come si usa

- **Una decisione, un file:** `NNNN-slug.md`, numero progressivo a quattro cifre che non si riusa. Si parte da [template.md](template.md).
- **Tipi:** `architettura` (stack, contratti, confini), `prodotto` (perimetro, posizionamento, priorità), `ricerca` (protocollo e scelte sperimentali in `Paper/`), `processo` (come si lavora e si verifica).
- **Stati:**
  - `proposta`: scritta per essere discussa; non vincola il lavoro.
  - `accettata`: approvata da Francesco; la data e chi ha deciso sono nell'intestazione.
  - `sostituita`: resta nel registro con il link alla decisione che la rimpiazza.
  - `ritirata`: proposta abbandonata, con il motivo.
- **Chi decide:** un agente può scrivere una proposta, non può accettarla. Lo stato passa ad `accettata` solo dopo l'approvazione esplicita di Francesco sulla versione corrente del testo.
- **Modifiche:** una decisione accettata non si riscrive in silenzio. Le correzioni minori vanno nella tabella «Revisioni»; un cambio di sostanza richiede una nuova decisione che sostituisce la precedente.
- **Divergenze:** se la roadmap, un documento o una richiesta contraddicono una decisione accettata, si citano entrambe le fonti e si apre una voce in [questioni-aperte.md](questioni-aperte.md).

## Indice

| N. | Titolo | Tipo | Stato |
| --- | --- | --- | --- |
| [0001](0001-runtime-and-adapters.md) | Coordinatore locale e harness sostituibili | architettura | accettata nel piano; stack desktop sostituito da 0002 |
| [0002](0002-native-macos.md) | App nativa e prima beta macOS | architettura | accettata il 5 ottobre 2026 |
| [0003](0003-cowork.md) | Cowork: squadra di agenti, registro ACP, UI come AionUi | architettura e prodotto | accettata il 6 ottobre 2026; parte di squadra sospesa da 0004 |
| [0004](0004-posizionamento-contesto-di-progetto.md) | Lagoto come proprietario del contesto di progetto | prodotto | accettata il 7 dicembre 2026 |
| [0005](0005-contesto-condiviso-tra-chat-e-agenti.md) | Contesto condiviso tra chat e agenti | architettura e prodotto | proposta |
| [0006](0006-nodo-autogestito-e-wiki-esportabile.md) | Nodo autogestito e wiki esportabile | architettura | proposta |
| [0007](0007-sidebar-bot-progetti-e-file.md) | Navigazione per bot, progetti e file | prodotto | proposta |
| [0008](0008-bot-collegati-e-regia-facoltativa.md) | Bot collegati e regia facoltativa | architettura e prodotto | proposta |
| [0009](0009-instinct-crosswalk.md) | Instinct via Crosswalk | architettura e prodotto | accettata il 17 dicembre 2026 |

Le questioni non ancora decise sono in [questioni-aperte.md](questioni-aperte.md). I confronti con prodotti simili, che alimentano le decisioni di posizionamento, sono in [../competitors/](../competitors/README.md).

## Rapporto con le altre fonti

- [ROADMAP.md](../../ROADMAP.md) traduce le decisioni accettate in requisiti e gate. Le tappe proposte riportano gli ADR da approvare.
- [Paper/README.md](../../Paper/README.md) è il protocollo di ricerca: le scelte che lo cambiano diventano decisioni di tipo `ricerca`.
- I report in [../evidence/](../evidence/README.md) sono le prove con cui si verifica una decisione.
