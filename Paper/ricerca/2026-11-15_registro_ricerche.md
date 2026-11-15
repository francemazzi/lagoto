# Registro delle ricerche del 15 novembre 2026

Ricerca esplorativa a supporto della [ricognizione della letteratura](../ricognizione_letteratura.md). Fuso orario: CET (UTC+1).

## 1. arXiv, query del protocollo

- **Piattaforma:** API pubblica di arXiv, `https://export.arxiv.org/api/query`.
- **Campi:** titolo (`ti:`) e abstract (`abs:`).
- **Filtro di data:** `submittedDate:[202201010000 TO 202611152359]`.
- **Ordinamento:** `sortBy=relevance`, `sortOrder=descending`.
- **Pagine consultate:** la prima, `start=0`, `max_results=30`.
- **Sintassi effettiva**, con `T` sostituito da ciascun termine della tabella:

```text
(ti:"large language model" OR abs:"large language model" OR ti:"large language models" OR abs:"large language models"
 OR ti:LLM OR abs:LLM OR ti:LLMs OR abs:LLMs OR ti:"coding agent" OR abs:"coding agent"
 OR ti:"coding agents" OR abs:"coding agents" OR ti:"chat assistant" OR abs:"chat assistant"
 OR ti:"chat assistants" OR abs:"chat assistants")
AND (ti:T OR abs:T) AND submittedDate:[202201010000 TO 202611152359]
```

| Termine | Conteggio riportato | Record raccolti | Data e ora |
| --- | ---: | ---: | --- |
| `"context management"` | 212 | 30 | 2026-11-15T21:07:15+01:00 |
| `"conversation state"` | 22 | 22 | 2026-11-15T21:07:19+01:00 |
| `"chat history"` | 35 | 30 | 2026-11-15T21:07:23+01:00 |
| `"long-term memory"` | 381 | 30 | 2026-11-15T21:07:27+01:00 |
| `"conversational memory"` | 64 | 30 | 2026-11-15T21:07:30+01:00 |
| `"personal memory"` | 56 | 30 | 2026-11-15T21:07:34+01:00 |
| `compaction` | 2436 | 30 | 2026-11-15T21:07:38+01:00 |
| `"context compression"` | 140 | 30 | 2026-11-15T21:07:42+01:00 |
| `"memory retrieval"` | 177 | 30 | 2026-11-15T21:07:46+01:00 |
| `handoff` | 124 | 30 | 2026-11-15T21:07:50+01:00 |
| `takeover` | 23 | 23 | 2026-11-15T21:07:53+01:00 |
| `"context portability"` | 0 | 0 | 2026-11-15T21:07:57+01:00 |
| `"session migration"` | 0 | 0 | 2026-11-15T21:08:00+01:00 |
| `"memory transfer"` | 25 | 25 | 2026-11-15T21:08:04+01:00 |
| `"cross-provider"` | 28 | 28 | 2026-11-15T21:08:08+01:00 |
| `interoperability` | 274 | 30 | 2026-11-15T21:08:12+01:00 |

Record raccolti: 398. Record unici dopo la deduplicazione per identificativo arXiv senza versione: **388**. Elenco: [`2026-11-15_arxiv_protocollo_record.csv`](2026-11-15_arxiv_protocollo_record.csv). Script: [`arxiv_protocollo.py`](arxiv_protocollo.py).

## 2. arXiv, termini supplementari

Scostamento dal protocollo: termini esplorativi non previsti, usati per capire quale lessico adotta la letteratura. Il primo gruppo è esteso con `agent` e `assistant`. Stessi campi, filtro di data e ordinamento; `max_results=20`.

| Termine | Conteggio riportato | Record raccolti | Data e ora |
| --- | ---: | ---: | --- |
| `"memory portability"` | 3 | 3 | 2026-11-15T21:08:50+01:00 |
| `"portable memory"` | 1 | 1 | 2026-11-15T21:08:53+01:00 |
| `"data portability"` | 4 | 4 | 2026-11-15T21:08:57+01:00 |
| `"model switching"` | 31 | 20 | 2026-11-15T21:09:01+01:00 |
| `"provider switching"` | 0 | 0 | 2026-11-15T21:09:05+01:00 |
| `"context transfer"` | 17 | 17 | 2026-11-15T21:09:08+01:00 |
| `"session resumption"` | 0 | 0 | 2026-11-15T21:09:12+01:00 |
| `"user-controlled memory"` | 1 | 1 | 2026-11-15T21:09:16+01:00 |
| `"memory interoperability"` | 0 | 0 | 2026-11-15T21:09:19+01:00 |
| `"vendor lock-in"` | 17 | 17 | 2026-11-15T21:09:23+01:00 |
| `"memory export"` | 1 | 1 | 2026-11-15T21:09:27+01:00 |
| `"conversation export"` | 0 | 0 | 2026-11-15T21:09:30+01:00 |
| `"cross-session"` | 106 | 20 | 2026-11-15T21:09:34+01:00 |
| `"session continuity"` | 11 | 11 | 2026-11-15T21:09:38+01:00 |
| `"context handoff"` | 0 | 0 | 2026-11-15T21:09:41+01:00 |
| `"cross-platform memory"` | 0 | 0 | 2026-11-15T21:09:45+01:00 |
| `"shared memory layer"` | 1 | 1 | 2026-11-15T21:09:48+01:00 |
| `"memory deletion"` | 3 | 3 | 2026-11-15T21:09:52+01:00 |
| `"right to be forgotten"` | 27 | 20 | 2026-11-15T21:09:56+01:00 |
| `"cross-agent memory"` | 1 | 1 | 2026-11-15T21:10:00+01:00 |
| `"cross-model"` | 571 | 20 | 2026-11-15T21:10:03+01:00 |

Record raccolti: 140. Record unici: **136**, di cui 133 assenti dalla ricerca 1. Elenco: [`2026-11-15_arxiv_supplementare_record.csv`](2026-11-15_arxiv_supplementare_record.csv). Script: [`arxiv_supplementare.py`](arxiv_supplementare.py).

## 3. Controlli puntuali

- *The Complexity Trap* (`2508.21433`): interrogata la query 1 con `id_list=2508.21433` e termine `"context management"`. Esito: 1 risultato, quindi la query lo intercetta, ma non rientra nei primi 30 per rilevanza.
- Verifica via `id_list` di titolo, data e versione corrente per: 2512.13564, 2603.07670, 2604.01707, 2505.00675, 2410.14931, 2508.07664, 2504.19413, 2502.12110, 2501.13956, 2507.03724, 2506.06326.

## 4. Ricerche web mirate

Tre ricerche con il motore di ricerca dell'assistente, senza operatori booleani e senza conteggi riproducibili. Servono solo a individuare lavori fuori da arXiv.

| Interrogazione | Esito usato |
| --- | --- |
| Portabilità della memoria degli assistenti fra fornitori | Proposta *Portable Memory* di MacPaw; PDF scaricato e lette le pagine 1–3. |
| Survey sulla memoria negli agenti LLM | Quattro survey, poi verificate su arXiv. |
| Percezione e controllo della memoria di ChatGPT da parte degli utenti | Studio CHI 2026, pagina ACM non accessibile (HTTP 403); due preprint verificati su arXiv. |

## Limiti

- Lo screening è stato fatto da un solo revisore automatico su titolo e abstract.
- I conteggi riportati sono quelli restituiti dall'API al momento della ricerca. Il conteggio di `compaction` (2.436) è molto più alto degli altri e raccoglie lavori sulla compressione dei modelli: il campo sembra applicare una corrispondenza più larga del termine esatto.
- ACL Anthology, OpenReview, ACM Digital Library e IEEE Xplore non sono state interrogate.
- Gli script salvano i risultati completi, abstract compresi, in una cartella `arxiv/` relativa alla directory di esecuzione; nel repository sono conservati solo gli elenchi dei record.
