# Lagoto
<p align="center">
  <img src="assets/lagoto-banner.jpg" alt="Lagoto: una persona e il suo cane lungo un sentiero tra le colline" width="100%">
</p>


**Gli agenti cambiano. Il lavoro resta.**

Lagoto è un progetto open source e local-first per lavorare con agenti di coding, modelli cloud e modelli locali in una chat organizzata per progetti. Il progetto conserva lo stato verificabile del lavoro mentre cambi modello o riprendi un incarico in un’altra sessione.

## La visione

**Collega le integrazioni.** Un’area dedicata a login nativi, provider API, piano, rinnovo e modelli abilitati. Sono pianificati Codex e Claude Code tramite i percorsi ufficiali, Qwen cloud e Kimi API tramite Qwen Code, e modelli locali tramite Ollama. Cursor ACP è incluso nei requisiti della prima beta. Ogni combinazione richiede una verifica di compatibilità.

**Scegli un modello disponibile.** La “batteria” prevista indica quanto budget personale resta oggi, dal 100% allo 0%, distribuendo il residuo fino al rinnovo. Quote condivise restano condivise anche cambiando modello. Dati del provider e stime sono distinti; senza dati sufficienti comparirà “In calibrazione”. Il budget aiuta a pianificare il mese, senza garantire la capacità degli abbonamenti.

**Un progetto, uno o più repository.** Backend, frontend e desktop nello stesso progetto, senza un livello workspace. Aggiungendo una cartella, Lagoto dovrà riconoscere Git e il collegamento GitHub esistente. Se manca, proporrà la creazione di un repository privato con anteprima dei contenuti e un clic su “Crea e collega”.

**Il task resta quando cambia il modello.** Obiettivo, istruzioni, decisioni, file, verifiche e azioni aperte saranno persistenti. Il passaggio userà stop verificato, checkpoint e un contesto adatto al destinatario. Allo 0% verranno proposti pausa, altro modello o deroga per oggi: nessun cambio automatico.

**Consegna consapevole.** Modifiche e verifiche saranno revisionabili per repository; commit e push successivi saranno azioni esplicite. Un modello locale senza plafond apparirà come “Locale · disponibile”, con i propri limiti di risorse e capacità.

## Dopo la prima beta

La milestone «Contesto di progetto» porta obiettivi, decisioni, prove e prossimi passi in una lavagna versionata. La [proposta di contesto condiviso](docs/decisions/0005-contesto-condiviso-tra-chat-e-agenti.md) descrive come proseguire una chat cambiando modello, consultare altri agenti e aggiornare lo stesso progetto anche da strumenti esterni. Le chat senza progetto entrano in Pensiero libero. Scegli tu quali idee condividere con un progetto.

La [proposta per il nodo autogestito](docs/decisions/0006-nodo-autogestito-e-wiki-esportabile.md) prevede una chat web e aggiornamenti a computer spento con un NAS o un altro host raggiungibile. Le due modalità previste, locale e autogestita, condividono il formato aperto, con pubblicazione in Markdown per Obsidian ed export del contesto in JSON versionato.

## Stato

App di sviluppo per macOS 15+ su Apple Silicon, con SwiftUI e Node incluso. Conversazione, profili, worktree, cambio modello, checkpoint Git, verifiche, revisione e backup sono implementati. Sono stati provati dieci turni e nove passaggi reali fra i sei percorsi di integrazione; un DMG di sviluppo ha superato notarizzazione e avvio Finder. **La beta v0.1.0 non è ancora rilasciabile:** i gate P00–P12 restano aperti. [Stato preciso, limiti ed evidenze](docs/evidence/progress-2026-10-05.md). Non serve un account Lagoto.

[Roadmap di sviluppo](ROADMAP.md) · [Changelog](CHANGELOG.md) · [Documentazione e ricerca](docs/README.md) · [Calcolo della batteria](docs/daily-battery.md) · [Licenza](LICENSE)

## Sviluppo locale

Richiede Xcode, XcodeGen, Node 22.23.1 e pnpm 10.33.3 sulla macchina di sviluppo. Il bundle risultante include Node; gli utenti finali non dovranno installarlo.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm test
pnpm gate P00
pnpm gate all
```

I gate restituiscono un errore finché mancano le prove obbligatorie. La build completa, i test nativi e una parte dei test deterministici (sandbox, `zsh`, Node incluso nel bundle) richiedono macOS; su Linux passano typecheck, lint, `pnpm build:runtime` e i test che non dipendono dal sistema. `build/Xcode/Build/Products/Debug/Lagoto.app` è la build di sviluppo locale, non la beta. Apri Integrazioni, crea e verifica un profilo; aggiungi o clona repository in un progetto e avvia un nuovo lavoro. Una cartella non Git può essere preparata dai suoi Dettagli scegliendo i file del primo commit; “Crea e collega” propone poi la pubblicazione privata del branch committato. Il cambio di modello conserva task e worktree con un’anteprima del contesto. Verifiche, checkpoint e consegna sono nel pannello Dettagli del lavoro. Nessuna chiave è richiesta per i test deterministici.
