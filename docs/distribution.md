# Distribuzione firmata e notarizzata

Decisione del 14 dicembre 2026: Lagoto si distribuisce soltanto con la firma Developer ID dell’iscrizione Apple Developer già pagata, con notarizzazione Apple. Sostituisce la distribuzione a costo zero non notarizzata decisa l’8 ottobre 2026 e allinea questa pagina al gate P12 della [roadmap](../ROADMAP.md) e all’[ADR 0002](decisions/0002-native-macos.md).

## Cosa significa per macOS

- La beta si pubblica come **DMG arm64 firmato con Developer ID, con Hardened Runtime, notarizzato e con ticket applicato** in una GitHub Release (prerelease), con file `.sha256` e note di rilascio.
- Gatekeeper apre l’app senza passaggi manuali: nessuna istruzione chiede «Apri comunque» o di disattivare Gatekeeper.
- Comandi: `LAGOTO_SIGN_IDENTITY=… LAGOTO_NOTARY_PROFILE=… pnpm build --release && pnpm package`. Senza entrambe le variabili `pnpm package` si ferma e registra un’evidenza «blocked». Lo script non carica e non tagga mai il pacchetto.
- `pnpm package` firma il DMG, lo invia a `notarytool`, applica e valida il ticket su app e DMG, verifica l’app con `spctl` e solo dopo calcola SHA-256 e note.
- `LAGOTO_UNSIGNED=1 pnpm build --release` resta disponibile per prove locali con firma ad hoc. Il risultato non si pubblica e `pnpm package` non lo accetta come release.

## Regole comuni

- Nessuna chiave, certificato, password o token nel repository o nelle evidenze. L’identità di firma resta nel portachiavi del Mac di rilascio e le credenziali di notarizzazione in un profilo di `notarytool`.
- Checksum SHA-256 e note per ogni rilascio; il file finale non si modifica dopo il checksum.
- L’evidenza di pacchetto registra `distribution: developer-id-notarized` e l’id della submission di notarizzazione.
- Altri sistemi (Windows, Linux) non sono nel perimetro di Lagoto.
