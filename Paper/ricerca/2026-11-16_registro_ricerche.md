# Registro delle ricerche del 16 novembre 2026

Ricerca esplorativa a supporto della [ricognizione su collaborazione e knowledge base](../ricognizione_collaborazione_conoscenza.md). Fuso orario: CET (UTC+1). Scostamento dal protocollo v0.1: i due temi e tutti i termini qui sotto non sono previsti dal protocollo.

## 1. arXiv, due temi aggiunti

- **Piattaforma:** API pubblica di arXiv, `https://export.arxiv.org/api/query`.
- **Campi:** titolo (`ti:`) e abstract (`abs:`).
- **Filtro di data:** `submittedDate:[202201010000 TO 202611162359]`.
- **Ordinamento:** `sortBy=relevance`, `sortOrder=descending`.
- **Pagine consultate:** la prima, `start=0`, `max_results=25`.
- **Sintassi effettiva**, con `T` sostituito da ciascun termine delle tabelle. Quando la riga contiene due espressioni, sono in AND fra loro:

```text
(ti:"large language model" OR abs:"large language model" OR ti:"large language models" OR abs:"large language models"
 OR ti:LLM OR abs:LLM OR ti:LLMs OR abs:LLMs OR ti:agent OR abs:agent OR ti:agents OR abs:agents
 OR ti:assistant OR abs:assistant OR ti:assistants OR abs:assistants)
AND (ti:T OR abs:T) AND submittedDate:[202201010000 TO 202611162359]
```

Record raccolti: 829. Record unici dopo la deduplicazione per identificativo arXiv senza versione: **795** (446 dal tema A, 358 dal tema B, 9 in entrambi). Di questi, 776 non erano nelle raccolte del 15 novembre. Elenco: [`2026-11-16_arxiv_collaborazione_conoscenza_record.csv`](2026-11-16_arxiv_collaborazione_conoscenza_record.csv). Script: [`arxiv_collaborazione_conoscenza.py`](arxiv_collaborazione_conoscenza.py).

### Tema A, contesto condiviso fra agenti e persone

| Termine | Conteggio riportato | Record raccolti | Data e ora |
| --- | ---: | ---: | --- |
| `blackboard` | 36 | 25 | 2026-11-16T00:43:25+01:00 |
| `"shared memory"` | 187 | 25 | 2026-11-16T00:43:28+01:00 |
| `"shared context"` | 121 | 25 | 2026-11-16T00:43:32+01:00 |
| `"shared workspace"` | 52 | 25 | 2026-11-16T00:43:36+01:00 |
| `"collaborative memory"` | 14 | 14 | 2026-11-16T00:43:41+01:00 |
| `"team memory"` | 3 | 3 | 2026-11-16T00:43:44+01:00 |
| `"organizational memory"` | 9 | 9 | 2026-11-16T00:43:48+01:00 |
| `"multi-user"` | 419 | 25 | 2026-11-16T00:43:52+01:00 |
| `"multi-agent collaboration"` | 720 | 25 | 2026-11-16T00:43:56+01:00 |
| `"agent interoperability"` | 20 | 20 | 2026-11-16T00:43:59+01:00 |
| `"agent communication protocol"` | 34 | 25 | 2026-11-16T00:44:03+01:00 |
| `"agent-to-agent"` | 942 | 25 | 2026-11-16T00:44:07+01:00 |
| `"Model Context Protocol"` | 635 | 25 | 2026-11-16T00:44:11+01:00 |
| `"context sharing"` | 17 | 17 | 2026-11-16T00:44:14+01:00 |
| `"shared knowledge base"` | 10 | 10 | 2026-11-16T00:44:18+01:00 |
| `"cross-functional"` | 31 | 25 | 2026-11-16T00:44:22+01:00 |
| `"human-AI teaming"` | 100 | 25 | 2026-11-16T00:44:25+01:00 |
| `"shared mental model"` | 15 | 15 | 2026-11-16T00:44:29+01:00 |
| `"common ground"` | 89 | 25 | 2026-11-16T00:44:33+01:00 |
| `"group memory"` | 7 | 7 | 2026-11-16T00:44:36+01:00 |
| `"institutional memory"` | 5 | 5 | 2026-11-16T00:44:40+01:00 |
| `"cross-agent"` | 165 | 25 | 2026-11-16T00:44:44+01:00 |
| `"multi-stakeholder"` | 43 | 25 | 2026-11-16T00:44:47+01:00 |
| `"collaborative workspace"` | 5 | 5 | 2026-11-16T00:44:51+01:00 |
| `"project memory"` | 9 | 9 | 2026-11-16T00:44:55+01:00 |

### Tema B, knowledge base personale e mappa della conoscenza

| Termine | Conteggio riportato | Record raccolti | Data e ora |
| --- | ---: | ---: | --- |
| `"personal knowledge base"` | 3 | 3 | 2026-11-16T00:44:58+01:00 |
| `"personal knowledge graph"` | 14 | 14 | 2026-11-16T00:45:02+01:00 |
| `"personal knowledge management"` | 3 | 3 | 2026-11-16T00:45:05+01:00 |
| `"second brain"` | 1 | 1 | 2026-11-16T00:45:09+01:00 |
| `Zettelkasten` | 1 | 1 | 2026-11-16T00:45:13+01:00 |
| `Obsidian` | 3 | 3 | 2026-11-16T00:45:16+01:00 |
| `"note-taking"` | 21 | 21 | 2026-11-16T00:45:20+01:00 |
| `"knowledge graph memory"` | 5 | 5 | 2026-11-16T00:45:24+01:00 |
| `"memory graph"` | 69 | 25 | 2026-11-16T00:45:27+01:00 |
| `"graph-based memory"` | 19 | 19 | 2026-11-16T00:45:31+01:00 |
| `"temporal knowledge graph"` | 72 | 25 | 2026-11-16T00:45:35+01:00 |
| `"cross-device"` | 51 | 25 | 2026-11-16T00:45:39+01:00 |
| `"cross-platform"` | 196 | 25 | 2026-11-16T00:45:42+01:00 |
| `"cross-application"` | 36 | 25 | 2026-11-16T00:45:46+01:00 |
| `"user-owned"` | 55 | 25 | 2026-11-16T00:45:50+01:00 |
| `"local-first"` | 50 | 25 | 2026-11-16T00:45:54+01:00 |
| `"personal data store"` | 1 | 1 | 2026-11-16T00:45:57+01:00 |
| `lifelogging` | 13 | 13 | 2026-11-16T00:46:01+01:00 |
| `"personal wiki"` | 1 | 1 | 2026-11-16T00:46:05+01:00 |
| `"knowledge base construction"` | 33 | 25 | 2026-11-16T00:46:09+01:00 |
| `"conversation history" "knowledge graph"` | 5 | 5 | 2026-11-16T00:46:12+01:00 |
| `"unified memory"` | 82 | 25 | 2026-11-16T00:46:16+01:00 |
| `"memory layer"` | 69 | 25 | 2026-11-16T00:46:20+01:00 |
| `"hierarchical memory"` | 126 | 25 | 2026-11-16T00:46:23+01:00 |
| `"topic index"` | 0 | 0 | 2026-11-16T00:46:27+01:00 |
| `"cross-conversation"` | 0 | 0 | 2026-11-16T00:46:31+01:00 |

## 2. arXiv, ricerche mirate

Senza il primo gruppo di termini; stessi campi, filtro di data e ordinamento; `max_results=12`. I record non sono nel CSV: quelli usati nella ricognizione sono citati lì con identificativo e versione.

| Termini (in AND) | Conteggio riportato | Record raccolti | Data e ora |
| --- | ---: | ---: | --- |
| `"LLM wiki"` | 10 | 10 | 2026-11-16T00:47:50+01:00 |
| `"AGENTS.md"` | 31 | 12 | 2026-11-16T00:47:53+01:00 |
| `"context files"` | 22 | 12 | 2026-11-16T00:47:57+01:00 |
| `"knowledge compilation" wiki` | 4 | 4 | 2026-11-16T00:48:00+01:00 |
| `"multi-agent" "shared state" team` | 1 | 1 | 2026-11-16T00:48:04+01:00 |
| `"human-agent teams" memory` | 0 | 0 | 2026-11-16T00:48:08+01:00 |
| `"second me"` | 3 | 3 | 2026-11-16T00:48:11+01:00 |
| `"personal agent" "knowledge base"` | 2 | 2 | 2026-11-16T00:48:16+01:00 |
| `"cross-team"` | 21 | 12 | 2026-11-16T00:48:20+01:00 |
| `"role-specific" "shared memory"` | 2 | 2 | 2026-11-16T00:48:23+01:00 |

Verifica per identificativo (`id_list`), tutti trovati: 2307.07924v5, 2308.00352v7, 2401.18059v1, 2404.16130v2, 2405.14831v3, 2412.15701v6, 2503.08102v2, 2503.13657v3.

## 3. Screening

- **Revisore:** uno solo, automatico (Claude). Nessun secondo revisore.
- **Titoli:** dai 795 record ho tolto con un filtro per parole chiave quelli chiaramente estranei (reti radio, robotica, visione, hardware, ambito clinico e simili) e quelli senza `LLM`, `language model`, `agent` o `assistant` in titolo o abstract. Ho letto i titoli rimasti: 380 per il tema A e 272 per il tema B. Il filtro è nello storico della sessione, non in uno script salvato: questo passaggio non è riproducibile dal solo repository.
- **Abstract:** letti per 76 record della raccolta principale e per 12 delle ricerche mirate. Nessun testo integrale.

## 4. Limiti

- Una sola fonte. ACL Anthology, OpenReview, ACM Digital Library e IEEE Xplore non sono state interrogate. Per il tema A pesa soprattutto l'assenza di ACM (CSCW, CHI), dove si pubblicano gli studi su gruppi di lavoro e spazi condivisi.
- Solo la prima pagina per termine: per i termini con conteggi alti (`"agent-to-agent"` 942, `"multi-agent collaboration"` 720, `"Model Context Protocol"` 635, `"multi-user"` 419) la copertura è minima.
- Nessuna ricerca nei siti dei prodotti né nella letteratura grigia. Le proposte citate negli abstract come «LLM wiki» (Karpathy, 2026) non sono verificate alla fonte.
- Le cifre riportate nella ricognizione vengono dagli abstract.
