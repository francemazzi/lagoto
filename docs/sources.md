# Fonti tecniche

Le voci T01–T26 sono state consultate il 28 settembre 2026. Le fonti del contesto condiviso riportano la propria data di consultazione. La documentazione primaria di produttori e protocolli descrive le superfici disponibili. La [matrice](compatibility.md) registra le versioni e le capacità provate in Lagoto.

Le fonti scientifiche hanno schede e versioni separate in [Ricerca](research.md). Le valutazioni di architettura e i parametri della batteria sono scelte di Lagoto, non risultati attribuiti ai produttori.

## Harness, autenticazione e inferenza

| ID | Fonte | Che cosa sostiene |
| --- | --- | --- |
| T01 | [Codex App Server](https://learn.chatgpt.com/docs/app-server) · [URL ufficiale di ingresso](https://developers.openai.com/codex/app-server/) | Sessioni, eventi, account e rate limits; la documentazione d’ingresso consultata reindirizza alla prima pagina |
| T02 | [Claude Code programmatico](https://code.claude.com/docs/en/headless) | Percorso CLI ed eventi strutturati |
| T03 | [Claude Code: legal and compliance](https://code.claude.com/docs/en/legal-and-compliance) | Distinzioni d’uso per binario ufficiale e credenziali; da ricontrollare prima della distribuzione |
| T04 | [Claude Agent SDK quickstart](https://code.claude.com/docs/en/agent-sdk/quickstart) | Percorso SDK distinto, non autorizzazione a riusare indistintamente credenziali subscription |
| T05 | [Qwen Code SDK TypeScript](https://qwenlm.github.io/qwen-code-docs/en/developers/sdk-typescript/) | SDK sperimentale, processo incluso, requisiti e superfici di controllo |
| T06 | [Qwen Code auth](https://qwenlm.github.io/qwen-code-docs/en/users/configuration/auth/) | Percorsi attuali e cessazione del free tier OAuth indicata dalla pagina |
| T07 | [Qwen Code model providers](https://qwenlm.github.io/qwen-code-docs/en/users/configuration/model-providers/) | Configurazione dei provider e server locali; non certifica tutte le combinazioni |
| T08 | [Qwen serve](https://qwenlm.github.io/qwen-code-docs/en/users/qwen-serve/) | Daemon e confine di autorità del servizio locale |
| T09 | [Kimi: variabili](https://www.kimi.com/code/docs/en/kimi-code-cli/configuration/env-vars.html) | Destinazioni distinte di Kimi Code gestito e API Moonshot |
| T10 | [Kimi CLI reference](https://www.kimi.com/code/docs/en/kimi-code-cli/reference/kimi-command.html) | Modalità del CLI, incluso percorso ACP |
| T11 | [Ollama: compatibilità OpenAI](https://docs.ollama.com/api/openai-compatibility) | Compatibilità parziale e differenza fra server locale e inferenza locale |
| T12 | [Ollama FAQ](https://docs.ollama.com/faq) | Risorse, concorrenza, coda e caricamento dei modelli |
| T13 | [OpenCode SDK](https://opencode.ai/docs/sdk/) | Alternativa TypeScript con client/server e sessioni |
| T14 | [OpenCode providers](https://opencode.ai/docs/providers/) | Provider configurabili nell’alternativa confrontata |
| T15 | [Cursor ACP](https://cursor.com/docs/cli/acp) | Percorso candidato per l’adapter successivo |

## Protocolli e servizi multi-agent

| ID | Fonte | Implicazione per la specifica |
| --- | --- | --- |
| T16 | [Agent Client Protocol v1](https://agentclientprotocol.com/protocol/v1/overview) | Capability negoziabili al confine client–agente; nessuna uniformità implicita di quota o memoria |
| T17 | [A2A specification](https://a2a-protocol.org/latest/specification/) | Interoperabilità tramite task e artefatti; Lagoto deve comunque definire prove, revisioni e permessi |
| T18 | [Grok: multi-agent](https://docs.x.ai/developers/model-capabilities/text/multi-agent) | Il servizio orchestra internamente; leader e stato cifrato dei figli hanno visibilità diversa |

### Grok: ciò che il client può osservare

La guida multi-agent consultata restituisce tool call e risposta del leader; lo stato degli altri agenti è cifrato e disponibile tramite l’opzione indicata dal servizio. Descrive strumenti server/built-in e remote MCP, limitazioni sui tool client personalizzati e incompatibilità con Chat Completions per quel percorso; i consumi degli agenti e degli strumenti concorrono al costo. Queste proprietà non vanno estese automaticamente a ogni modello Grok.

La guida specifica e le schede generali possono presentare capability differenti: una futura integrazione deve fissare variante/API e verificarle, senza costruire un albero dei figli da testo della risposta o considerare esportabile lo stato cifrato. Grok resta ricerca e possibile estensione, non un harness selezionato per l’MVP. Fonte T18, consultata il 28 settembre 2026; non è un paper scientifico.

## Desktop e Git

| ID | Fonte | Ambito |
| --- | --- | --- |
| T19 | [Tauri sidecar](https://v2.tauri.app/develop/sidecar/) | Avvio di processi esterni nel pacchetto |
| T20 | [Tauri Node.js sidecar](https://v2.tauri.app/learn/sidecar-nodejs/) | Percorso da provare per il backend TypeScript |
| T21 | [Tauri WebDriver](https://v2.tauri.app/develop/tests/webdriver/) | Percorso di test da validare sulla versione e sul target macOS; test browser e nativo restano distinti |
| T22 | [Tauri security](https://v2.tauri.app/security/) | Modello di sicurezza e capability del bridge |
| T23 | [Git worktree](https://git-scm.com/docs/git-worktree) | Directory di lavoro distinte; il lock di Git non è un mutex generale delle scritture |
| T24 | [GitHub CLI auth login](https://cli.github.com/manual/gh_auth_login) | Login ufficiale, credential store e possibile fallback in chiaro |
| T25 | [GitHub CLI repo view](https://cli.github.com/manual/gh_repo_view) | Identificazione del repository remoto |
| T26 | [GitHub CLI repo create](https://cli.github.com/manual/gh_repo_create) | Creazione privata da sorgente locale e primo push |

## Contesto condiviso e nodo autogestito

Consultazione del 10 dicembre 2026 per le proposte [0005](decisions/0005-contesto-condiviso-tra-chat-e-agenti.md) e [0006](decisions/0006-nodo-autogestito-e-wiki-esportabile.md). I percorsi di terzi descrivono le loro implementazioni. I criteri per l’evidenza di Lagoto sono nella [matrice di scambio](integrations.md#scambio-di-contesto-con-altri-agenti).

| ID | Fonte | Capacità descritta |
| --- | --- | --- |
| T27 | [MCP, strumenti](https://modelcontextprotocol.io/specification/latest/server/tools) | Lettura e aggiornamenti strutturati tramite strumenti con uno schema |
| T28 | [Codex, hook](https://learn.chatgpt.com/docs/hooks#stop) · [Codex, connessioni remote](https://learn.chatgpt.com/docs/remote-connections) | Evento di fine turno e prosecuzione dal telefono su un host raggiungibile |
| T29 | [ChatGPT, MCP personalizzati](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt) · [OpenAI, MCP Events](https://developers.openai.com/plugins/build/mcp-events) · [S.space, agenti esterni](https://s.space/docs/other-agents) | Invocazione di strumenti e sottoscrizione a eventi del connettore nelle superfici OpenAI supportate. Collegamento a stanze descritto da S.space |
| T30 | [Grok Bot, MCP](https://docs.grok.com/grok-bot/mcp) · [Grok Bot, routine](https://docs.grok.com/grok-bot/routine-triggers) | Strumenti MCP e avvio di routine tramite trigger documentati |
| T31 | [Meta, connettori Muse](https://www.meta.com/en-gb/help/superintelligence/1687253048996149/) · [AgentMsgr, connettore Muse](https://agentmsgr.com/docs/mcp/) | Connettori personalizzati e controllo periodico documentato da un integratore |
| T32 | [Instinct](https://instinct.com/) · [Termini](https://instinct.com/terms) · [Agent Tincan](https://github.com/mvanhorn/agent-tincan) | Canale di messaggistica, condizioni di utilizzo e percorso sperimentale di attivazione descritto da un integratore |
| T33 | [T3 Code, guida](https://github.com/pingdotgg/t3code/blob/main/docs/user/README.md) · [T3 Code, agenti esterni](https://github.com/pingdotgg/t3code/blob/main/docs/user/outside-agents.md) | Progetti e chat fra runtime. Accesso ai thread ed eventi per client esterni autorizzati |
| T34 | [OpenMausBot](https://github.com/xennials-dev/OpenMausBot) | Connettori aggiunti ai bot e MCP `stdio` per accesso autorizzato dall’esterno |
| T35 | [Obsidian, dati locali](https://obsidian.md/help/data-storage) · [Headless Sync](https://obsidian.md/help/sync/headless) | Vault Markdown e sincronizzazione continua facoltativa senza app desktop |
| T36 | [Docker Compose](https://docs.docker.com/compose/install/) · [Docker, build multipiattaforma](https://docs.docker.com/build/building/multi-platform/) | Esecuzione autogestita e obiettivi Linux `amd64` e `arm64` |

## Regola per aggiornare le fonti

Una pagina aggiornata non rende automaticamente compatibile Lagoto. Annotare nuova consultazione, versione interessata, differenza osservata e test necessario. Se un documento contraddice un altro, preferire la specifica del percorso esatto e mantenere la capability non verificata fino al probe. Non dedurre supporto da esempi legacy o usare endpoint privati per riempire lacune di telemetria.
