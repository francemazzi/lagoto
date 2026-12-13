# ADR 0007 — Navigazione per bot, progetti e file

- **Tipo:** prodotto
- **Stato:** proposta
- **Data:** 11 dicembre 2026
- **Decide:** da approvare
- **Ambito:** UI macOS dopo la v0.1.0, milestone «Contesto di progetto»

## Contesto

Orca separa la navigazione per bot da quella per progetto. Si può entrare dal bot e riprendere una sua conversazione o il lavoro di un worker, oppure entrare dal progetto e scegliere un lavoro. Il pannello destro segue il workspace aperto e mostra i suoi file. Nei progetti con più repository, Orca raggruppa cartelle e repository e prepara worktree coordinati per incarico. [Sidebar nel sorgente](https://github.com/stablyai/orca/blob/4717e18fea1cf4d745d7a015728a66132c3d861b/src/renderer/src/components/sidebar/SidebarBotsSplit.tsx) · [Progetti multi-repo](https://orca.dev/docs/model/multi-repo-projects) · [File explorer](https://orca.dev/docs/editing/file-explorer)

Lagoto ha già una sidebar con progetti e lavori, un dettaglio di progetto con repository e cartelle, e un pannello di lavoro con albero, anteprima e diff per worktree. L'ADR 0005 propone chat, lavagna e fonti di progetto. [Sidebar e dettaglio](../../macos/Sources/ContentView.swift) · [Pannello di lavoro](../../macos/Sources/WorkspaceColumn.swift) · [ADR 0005](0005-contesto-condiviso-tra-chat-e-agenti.md)

## Decisione proposta

1. **Bot in alto.** Una sezione richiudibile elenca i bot creati in Lagoto e quelli esterni aggiunti dall'utente. Un'azione «Aggiungi bot» offre «Crea bot» e «Collega bot esistente». Selezionare un bot apre la sua conversazione diretta o il collegamento al servizio, secondo le capacità documentate nell'[ADR 0008](0008-bot-collegati-e-regia-facoltativa.md). La riga mostra lo stato quando serve per capire come proseguire.
2. **Progetti sotto.** Ogni progetto apre i lavori e le chat esistenti, con accesso alla lavagna e alle fonti. Dal dettaglio si possono associare cartelle e repository autorizzati. Un lavoro avviato da un bot, se associato al progetto, rimanda allo stesso lavoro che si raggiunge dal progetto. Un bot aperto direttamente può lavorare in privato. Per usare il contesto di un progetto serve un'associazione esplicita e autorizzata.
3. **Conversazione al centro, file a destra.** Riutilizzare il pannello SwiftUI richiudibile, con accesso a «File» e «Modifiche». Dal progetto si vedono le fonti e le cartelle autorizzate. Dal lavoro si vedono i worktree dell'incarico, quando presenti, identificati distintamente dalle fonti del progetto. Il primo incremento offre albero, anteprima e diff dove disponibile. L'azione «Aggiungi al contesto» inserisce nel composer un riferimento al file da verificare prima dell'invio. I file restano in sola lettura nel pannello iniziale.
4. **Riuso selettivo del codice.** Portare l'organizzazione della UI in SwiftUI e riusare i servizi Lagoto per cartelle, file, anteprime e diff. I componenti Orca per sidebar e file explorer dipendono da React, store e servizi Electron. Un futuro riuso diretto può riguardare singole funzioni TypeScript, per esempio la proiezione delle righe visibili dell'albero per cartelle grandi, dopo aver verificato vantaggio, dipendenze e licenza del frammento. Il codice Orca coperto dalla MIT è compatibile con GPL-3.0 di Lagoto mantenendo avvisi di copyright e licenza nelle copie o porzioni sostanziali. Annotare file e commit di origine per ogni porting effettivo. [Explorer nel sorgente](https://github.com/stablyai/orca/blob/4717e18fea1cf4d745d7a015728a66132c3d861b/src/renderer/src/components/right-sidebar/file-explorer/panel/FileExplorer.tsx) · [Proiezione dell'albero](https://github.com/stablyai/orca/blob/4717e18fea1cf4d745d7a015728a66132c3d861b/src/renderer/src/components/right-sidebar/file-explorer/tree/file-explorer-row-projection.ts) · [Licenza Orca](https://github.com/stablyai/orca/blob/4717e18fea1cf4d745d7a015728a66132c3d861b/LICENSE) · [Compatibilità GNU](https://www.gnu.org/licenses/license-list.html#Expat)

## Alternative considerate

| Alternativa | Vantaggio | Compromesso |
| --- | --- | --- |
| Trasferire la UI Orca con Electron e React | Riutilizzo dei componenti così come sono | Nuovo stack desktop e dipendenze dallo store e dai servizi Orca |
| Tenere i bot solo nel composer | Sidebar più corta | Apertura e gestione diretta dei bot dipendono dall'apertura di una chat |

## Conseguenze

La proposta estende la navigazione nativa prevista dall'[ADR 0003](0003-cowork.md) e usa il progetto come riferimento per obiettivi e fonti, secondo l'[ADR 0004](0004-posizionamento-contesto-di-progetto.md). Gestione avanzata dei file, editor integrato, scansione ricorsiva automatica e funzioni IDE restano da valutare in base all'uso.

## Verifica

- Aprire un bot direttamente e aprire uno stesso lavoro associato sia dal bot sia dal progetto, verificando che riferimenti e cronologia del lavoro coincidano.
- Passare tra un progetto documentale e uno con più repository. Aprire un'anteprima e un diff e verificare che al cambio di lavoro spariscano le anteprime del contesto precedente.
- Aggiungere un riferimento dal pannello a una chat. Verificare che il destinatario riceva soltanto il contenuto autorizzato e che percorsi o link fuori dal perimetro vengano rifiutati.

## Revisioni

| Data | Modifica |
| --- | --- |
| 11 dicembre 2026 | Prima stesura |
