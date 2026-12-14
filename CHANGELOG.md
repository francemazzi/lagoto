# Changelog

Le modifiche rilevanti di Lagoto, per versione. Il formato segue [Keep a Changelog](https://keepachangelog.com/it/1.1.0/) e le versioni seguono [Semantic Versioning](https://semver.org/lang/it/). Gli identificativi Pxx.n rimandano ai requisiti della [roadmap](ROADMAP.md).

## [Non rilasciato]

Nessuna modifica dopo la v0.1.0.

## [0.1.0] — in preparazione

Prima beta personale per macOS 15+ su Apple Silicon. **Non ancora pubblicata:** il tag `v0.1.0` e la prerelease GitHub arrivano solo dopo tutti i gate P00–P12, come previsto dalla [roadmap](ROADMAP.md) e da [Distribuzione](docs/distribution.md). La data viene fissata al momento del tag.

### Aggiunto

- **App nativa.** SwiftUI con Node incluso nel bundle, runtime TypeScript collegato via JSON-RPC versionato su stdin/stdout, SQLite con writer unico e migrazioni 001–013. Icona dell’app e catalogo risorse. (P00.4, P01, P12.1)
- **Tre aree.** Progetti, Integrazioni e Modelli disponibili, con messaggi a schede, coda modificabile, badge «in attesa», notifiche e indicatore di contesto. (P02, P02.7, P02.8)
- **Progetti e repository.** Più repository per progetto, rilevamento di Git e del remoto GitHub, preparazione di una cartella non Git con scelta dei file del primo commit e proposta «Crea e collega». Ricerca nella cronologia anche senza rete. (P03)
- **Worktree e isolamento.** Worktree per lavoro, un solo writer, permessi reali e radici di scrittura per Cursor. (P04)
- **Supervisore e registro.** Journal degli eventi, lease dei processi, registro dei consumi ed effetti esterni. (P05)
- **Integrazioni.** Adapter sperimentali per Codex, Claude Code, Qwen cloud e Kimi API tramite Qwen Code SDK 0.1.17, Ollama e Cursor ACP; stati di accesso assente, annullato e scaduto, catalogo e scollegamento. (P00.2, P06, P10)
- **Checkpoint, memoria e passaggi.** Checkpoint Git a prova di guasto, criteri e decisioni versionati, Context Pack, cambio di modello con stop verificato e recupero dopo crash. (P07, P08)
- **Batteria giornaliera.** Budget di oggi per profilo, soglie 20/10/0% con avviso singolo, riconciliazione degli snapshot dell’account, media dei profili abilitati. (P09, P09.10)
- **Revisione e consegna.** Diff per repository con l’ultima verifica, criteri e deroghe visibili, export, backup e restore, retention e pulizia dello spazio. (P11)
- **Gate e prove.** `pnpm gate` con manifest di copertura, freschezza degli smoke legata a runtime, fixture e dipendenze, XCUITest in CI e prova di carico. (P01, P12)
- **Distribuzione a costo zero.** `pnpm package` produce DMG arm64, SHA-256 e note di rilascio; firma ad hoc senza notarizzazione, oppure Developer ID e notarizzazione se configurati. Lo script non crea tag e non pubblica. (P12.1, [Distribuzione](docs/distribution.md))

### Limiti noti

- Le prove live con credenziali e le prove native sul Mac di rilascio restano aperte: vedi i requisiti non spuntati P00–P12 nella [roadmap](ROADMAP.md) e lo [stato delle evidenze](docs/evidence/progress-2026-10-05.md).
- Solo macOS 15+ su Apple Silicon. Niente Intel, iOS/iPadOS o sincronizzazione cloud. Aggiornamento manuale.
- Nella distribuzione a costo zero macOS mostra l’avviso di Gatekeeper alla prima apertura; le note generate da `pnpm package` spiegano come aprire l’app.

[Non rilasciato]: https://github.com/francemazzi/lagoto/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/francemazzi/lagoto/commits/main
