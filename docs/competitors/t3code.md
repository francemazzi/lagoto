# T3 Code: analisi del codice

- **Repository:** `pingdotgg/t3code`, licenza MIT, marchio protetto (`TRADEMARK.md`).
- **Versione letta:** commit `603c39f5` del 7 dicembre 2026, clone superficiale. Solo lettura: nulla è stato eseguito, compilato o installato.
- **Scala:** circa 2,4 milioni di righe TS/TSX (metà del server sono test), 2.244 file di test, 34 workflow CI. Repository creato l'8 febbraio 2026, circa 91.600 stelle.
- **Si presenta come:** «open-source control plane for coding agents»; la FAQ precisa che non è un harness.

Legenda: **[codice]** implementato; **[doc]** solo documentato; **[non trovato]** cercato senza esito, con i termini usati. I percorsi sono relativi alla radice del repository.

## Architettura

- App: `apps/server` (Node + Effect, `node-pty`), `apps/web` (React, ospitata anche su app.t3.codes), `apps/desktop` (Electron 44 con server incorporato), `apps/mobile` (Expo/React Native), `apps/mobile-nitro` (sperimentale), `apps/marketing`, `apps/docs`.
- Persistenza [codice]: SQLite con `node:sqlite`, 133 migrazioni, event sourcing (`apps/server/src/orchestration-v2/`): `Orchestrator.ts` decide senza I/O, `EventSink.ts` scrive eventi, proiezioni e outbox in una transazione, `EffectWorker.ts` esegue gli effetti dopo il commit.
- Trasporto [codice]: **server HTTP + WebSocket sempre attivo**, porta 3773 (`apps/server/src/config.ts:30`); in desktop su `127.0.0.1`.
- Remoto [codice]: LAN, Tailscale, SSH, T3 Connect (relay Cloudflare, account Clerk), collegamenti fra server (`apps/server/src/peer`).

## Agenti supportati

Nessun loop di modello proprio: guida harness esterni (`orchestration-v2/Adapters/`, `packages/provider-core/src/server/ProviderAdapter.ts`).

- Codex via app-server JSON-RPC; Claude Code via Claude Agent SDK; OpenCode via SDK; Grok Build via `@cursor/sdk`; Antigravity, Kiro e altri via ACP; Pi via RPC; registro ACP generico.
- Più istanze per driver (multi-account), senza cambio automatico di account.
- **Modelli locali: no** (`docs/user/faq.md:60`, «T3 Code focuses on frontier coding agents»). Endpoint compatibili OpenAI, come Ollama, solo per generare titoli, commit e PR.

## Persistenza, ripresa e checkpoint

- Modello Project → Thread → Run/Turn [codice]; ripresa automatica dei thread attivi dopo crash o aggiornamento (`ProviderRuntimeRecoveryService.ts`).
- Checkpoint come ref Git nascosti `refs/t3/orchestration-v2/checkpoints` (`vcs/VcsDriver.ts`), con «Revert and keep changes» e «Revert files too».

## Cambio di modello e handoff

- [codice] `ProviderSwitchService.ts`, `ContextHandoffService.ts`, `packages/provider-core/src/server/handoffBudget.ts`.
- `selectHistory()` copia **messaggi verbatim** entro 16.000 token (variabile `T3CODE_CONTEXT_HANDOFF_TOKEN_CAP`, da 1.024 a 64.000). Priorità: primo e ultimo messaggio dell'utente, ultima risposta, turni recenti. Nessun riassunto generato, malgrado il nome della strategia `full_thread_summary`. Gli omessi si recuperano con il tool `t3_thread_read`.
- Fork, side chat, `merge_back` fra thread; spostamento di un thread su un'altra macchina con il codice non committato (`t3_thread_handoff`) o in un nuovo worktree.
- `delegate_task` verso un altro provider: il figlio riceve solo il compito, senza la storia del padre.
- [non trovato] un artefatto strutturato con obiettivo, vincoli, decisioni e stato dei test (cercati `context pack`, `task brief`, `structured summary`).

## Consumi e quote

- [codice] `apps/server/src/usage/*`: token, cache, costo stimato a tariffe API, limiti di abbonamento a 5 ore e settimanali, widget mobile, ripresa automatica al reset.
- [non trovato] budget giornaliero, tetto di spesa, scelta del modello in base alla quota residua (cercati `budget`, `daily`, `spendLimit`, `maxCost`). L'unica «batteria» è quella del portatile (`pauseWhenOnBattery`).

## Worktree e Git

- Thread in worktree, progetti fino a 128 cartelle, commit, push e PR con un clic, review in app, PR impilate, sorveglianza delle PR; nove host Git.
- **Nessun vincolo di un solo writer:** i figli delegati lavorano nella cartella del padre se la modalità è `isolation: "shared"` (`apps/server/src/mcp/OrchestratorMcpService.ts`).

## Più agenti

- Padre → figli con `delegate_task`, messaggi fra thread (`t3_thread_send/read/wait`), workflow durevoli in TypeScript (Labs), task schedulati e webhook.
- Server MCP iniettato in ogni agente con circa 100 tool; endpoint `/mcp` con OAuth perché agenti esterni guidino T3.
- [non trovato] squadra con leader, mailbox o lavagna dei task.

## Persone, memoria e conoscenza

- Un proprietario per ambiente; «Guest links» (Labs): un thread, 24 ore, ogni messaggio dell'ospite approvato dall'host. [non trovato] organizzazioni, ruoli, sincronizzazione cloud dei thread.
- Integrazione profonda con Linear e Jira.
- Ricerca FTS5 sui messaggi passati. [non trovato] memoria persistente, base di conoscenza, importazione di chat ChatGPT o claude.ai.

## Sicurezza e telemetria

- Modalità Supervised, Auto-accept edits, Auto, **Full access come predefinita**; i figli non superano i permessi del padre.
- Segreti in file 0600 (`auth/ServerSecretStore.ts`), non nel Keychain; riferimenti 1Password.
- Telemetria verso `ingest.t3.codes` (`apps/server/src/telemetry/AnalyticsService.ts`), disattivabile con `DO_NOT_TRACK`.
- Interfaccia in 10 lingue, italiano assente.

## Verifiche eseguite sul codice

Confermati il 7 dicembre 2026: variabile `T3CODE_CONTEXT_HANDOFF_TOKEN_CAP` e `selectHistory` in `handoffBudget.ts`; porta 3773; endpoint di telemetria; FAQ sui modelli locali; modalità `isolation: "shared"` per i figli delegati.
