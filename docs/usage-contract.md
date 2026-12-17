# Contratto delle misure di consumo

**Stato:** definito prima del registro P05 (requisito P00.8). Implementazione in `runtime/usage.ts`.

Ogni misura dichiara sorgente, metrica, unità, ambito, finestra, momento dell'osservazione e origine. Il valore assente non è zero.

| Sorgente | Significato |
| --- | --- |
| `measured` | Riportata dal provider o dall'harness |
| `manual` | Inserita dall'utente, con origine visibile |
| `estimated` | Calcolata da Lagoto, mai presentata come misura |
| `missing` | Non disponibile; `value` è `null` |
| `stale` | Misura più vecchia di 15 minuti; non vale come corrente |

Metriche distinte e non convertibili: token fatturati cumulativi, occupazione attuale del contesto, quota account in percentuale e quota account in unità. Nessuna conversione tra prezzo di abbonamento e token. Un adapter senza evento di consumo produce `missing`.

## Fonti documentate per integrazione (da confermare con login reali in P09-I01)

| Integrazione | Fonte nota | Stato |
| --- | --- | --- |
| Codex | `thread/tokenUsage/updated` (sessione); `account/rateLimits/read` (quota account) | quote account aggiornate ogni cinque minuti e su richiesta |
| Claude Code | `result` con `usage` (sessione); `rate_limit_event` (quote riportate durante un turno) | finestre disponibili dall’ultimo evento registrato da Lagoto, con orario della lettura e indicazione di dato da aggiornare |
| Qwen Code SDK / Ollama | evento `result` con `usage` | quota non esposta |
| Cursor ACP | nessun evento di consumo osservato | `missing` |

Il pannello **Utilizzo AI** si apre dalla barra dei menu di macOS o dalla toolbar di Lagoto. Le batterie sono ordinate dalla quota rimanente più alta alla più bassa. Ogni batteria usa la finestra principale più vicina all’esaurimento e apre il dettaglio delle finestre e dei reset. Le batterie con lettura assente o scaduta compaiono in fondo senza percentuale. La batteria giornaliera personale ha un riepilogo dedicato. Le letture scadono dopo 15 minuti o al reset della finestra, se precedente.
