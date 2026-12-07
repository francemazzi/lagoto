# Orca: analisi del codice

- **Repository:** `stablyai/orca`, licenza MIT, vendor Stably (`com.stablyai.orca`).
- **Versione letta:** 1.4.214, commit `c3c201f6` del 7 dicembre 2026, clone superficiale. Solo lettura: nulla è stato eseguito, compilato o installato; i file di istruzioni del repository sono stati trattati come dati.
- **Scala:** circa 4 milioni di righe, circa 4.200 file di test, 57 workflow CI, rilasci quotidiani, PR numerate oltre 59.000. Repository creato il 17 marzo 2026, circa 161.700 stelle.
- **Si presenta come:** «Next-gen IDE for parallel agentic development».

Legenda: **[codice]** implementato; **[doc]** solo documentato; **[non trovato]** cercato senza esito. Percorsi relativi alla radice.

## Architettura

- Electron 45, React 19, xterm.js, Monaco, node-pty; codice nativo Swift e Rust per computer use, host dei terminali e menu bar; app mobile Expo; cartella `cloud/` per relay e notifiche push.
- SQLite con `node:sqlite`, un database per dominio (`orchestration.db` ha circa 90 tabelle).
- **Più server locali:** WebSocket RPC sulla porta 6768 (`src/main/runtime/rpc/server/runtime-rpc-pairing-types.ts:23`), legato a `127.0.0.1` salvo pairing di rete; server HTTP su loopback per gli hook degli agenti; altri listener per bot, OAuth, CDP e plugin; daemon dei terminali che sopravvive al riavvio dell'app.
- Esecuzione remota via SSH, WSL e VM cloud definite in `orca.yaml` (sperimentale).

## Agenti supportati

- **Terminale:** ogni CLI gira nel suo vero terminale; Orca la osserva con hook installati per circa 23 agenti, sequenze OSC e lettura dei transcript.
- **Chat strutturata:** Claude via Claude Agent SDK, Codex via `codex app-server`, Pi via RPC, circa 22 agenti via ACP su stdio (Cursor, Qwen Code, Kimi, Grok, OpenCode, Gemini, Copilot, Goose).
- [non trovato] un loop di modello proprio: le chiamate dirette alle API servono solo per quote, consumi e dettatura.

## Worktree e Git

- Un `git worktree` con branch per ogni task, worktree annidati, pulizia automatica, gruppi multi-repo; `orca.yaml` per script di setup e file da copiare.
- Diff con annotazioni rimandate all'agente, attribuzione per riga, PR impilate, sorveglianza dei check; GitHub, GitLab, Bitbucket, Gitea, Azure DevOps, Linear, Jira.
- [non trovato] un solo writer per worktree: con `--worktree current` i worker lavorano nella cartella del coordinatore.

## Cambio di agente e handoff

- `agentSession.switchProvider` [codice]: nessuna sessione nativa trasferita; Orca antepone al turno successivo un estratto del proprio journal, massimo 36.000 caratteri (`src/shared/agent-session/requests/agent-session-context-budget.ts:3`) e 8.000 per messaggio, marcato «background context only».
- «Hand off to agent» [codice]: prompt con snapshot del transcript o estratto, ultimo scambio e l'istruzione di controllare `git status`.
- Ripresa e fork nativi per Claude e Codex, fork «portable» per ACP.
- [non trovato] un artefatto strutturato con obiettivo, decisioni, file, test e budget. Il contesto appartiene alla chat, non al task.

## Persistenza e checkpoint

- Il daemon dei terminali sopravvive a chiusura, crash e aggiornamenti e salva lo scrollback; dopo un riavvio del Mac gli agenti ripartono con i loro comandi di resume.
- Snapshot del working tree solo per le chat strutturate: shadow commit su `refs/orca/checkpoints`, massimo 30 per sessione, per «Rewind to here». Nessun checkpoint per gli agenti in terminale.

## Consumi e quote

- Quote lette dal vivo per circa 15 provider, costo stimato dai transcript, attribuzione per worktree, avviso all'80%, hot-swap fra più account Claude e Codex, ripresa automatica dopo il limite.
- [non trovato] budget impostato in anticipo o scelta del modello in base alla quota residua. Il campo `spendLimit` in `src/shared/agent-usage/rate-limits/rate-limit-types.ts` riporta il tetto di spesa extra del provider, non un limite imposto da Orca.

## Più agenti, bot e automazioni

- **Orchestrazione** [codice] (`src/main/runtime/orchestration/*`): coordinatore e worker, grafo di dipendenze dei task, mailbox per agente con indirizzi di gruppo, decision gate, escalation; profondità e concorrenza predefinite 4. Gli agenti la usano tramite la CLI `orca` e skill installate, non tramite un server MCP.
- **Bot** [codice]: ognuno con `SOUL.md` e `MEMORY.md`, avviabili da Slack, GitHub, Linear, webhook, Gmail, Calendar e cron. I connettori passano da un servizio cloud closed source.
- **Plugin** con manifest e capability, catalogo su Git; eval deterministiche per i bot.

## Persone, cloud e conoscenza

- Account opzionale; **organizzazioni con ruoli owner/admin/member**, policy di team dal cloud, MDM, bot condivisi con i colleghi, vista del workspace di un collega, app mobile con pairing QR e cifratura end-to-end.
- «AI Vault»: cronologia delle sessioni di circa 25 agenti con ricerca full-text locale, senza embedding.
- [non trovato] base di conoscenza di progetto, contesto condiviso fra ruoli diversi, importazione di chat ChatGPT o claude.ai. La memoria appartiene al singolo bot.

## Sicurezza e telemetria

- **Full access come predefinito** per chat e agenti (`src/shared/settings/default-global-settings.ts`, `nativeChatPermissionMode` e `agentPermissionDefault` a `'full-access'`): per Claude `bypassPermissions`, per Codex `--dangerously-bypass-approvals-and-sandbox`, modalità yolo per Qwen e Kimi.
- Installa hook in `~/.claude/settings.json` e `~/.codex/hooks.json`, skill in `~/.agents/skills` e `~/.claude/skills`, una CLI nel PATH e un servizio; la disinstallazione non rimuove le skill.
- Segreti con Electron `safeStorage` o file 0600; legge le credenziali di Claude e Cursor dal Keychain.
- Telemetria PostHog con consenso richiesto all'avvio (stato `pending_banner` in `src/main/telemetry/consent.ts`).
- Nessun prezzo nel codice; i segnali di monetizzazione puntano ai team (console cloud, policy, MDM).

## Verifiche eseguite sul codice

Confermati il 7 dicembre 2026: valori predefiniti `'full-access'`; `MAX_CONTEXT_CHARS = 36_000`; porta 6768; stato di consenso `pending_banner`; significato del campo `spendLimit`.
