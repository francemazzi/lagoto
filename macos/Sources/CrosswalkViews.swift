import AppKit
import SwiftUI

struct InstinctConnection: Decodable {
    let id: String
    let mailbox: String
    let sender: String
    let syncError: String?

    var credentialID: String { "crosswalk:\(id)" }
}

extension RuntimeBridge {
    func instinctConnection() async throws -> InstinctConnection? {
        try await decode(InstinctConnection?.self, method: "crosswalk/connection")
    }

    func instinctCredentials() async throws -> [String: JSONValue] {
        guard let connection = try await instinctConnection(), let key = try CredentialStore.read(profileID: connection.credentialID) else {
            throw RPCError(code: -1, message: "Collega una chiave Crosswalk in Integrazioni.")
        }
        return ["connectionId": .string(connection.id), "key": .string(key)]
    }

    func checkInstinct() async throws {
        let credentials = try await instinctCredentials()
        _ = try await call("crosswalk/sync", credentials)
    }
}

struct InstinctConnectionView: View {
    let bridge: RuntimeBridge
    @Environment(EventStore.self) private var events
    @State private var connection: InstinctConnection?
    @State private var sender = ""
    @State private var key = ""
    @State private var busy = false
    @State private var editing = false
    @State private var error: String?

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("Instinct via Crosswalk").font(.title2)
            if let connection {
                LabeledContent("Casella Crosswalk", value: connection.mailbox)
                LabeledContent("Mittente Instinct", value: connection.sender)
                if let syncError = connection.syncError { Text(syncError).font(.caption).foregroundStyle(.orange) }
                HStack {
                    Button("Sostituisci collegamento") { sender = connection.sender; editing = true }
                    Button("Scollega") { Task { await disconnect(connection) } }
                }
            } else {
                Text("Collega una casella Crosswalk dedicata a Lagoto. Trovi l’indirizzo mittente di Instinct nella sezione Contact Instinct del suo workspace.")
                    .foregroundStyle(.secondary)
            }
            if editing || connection == nil {
                TextField("Indirizzo email di Instinct", text: $sender).accessibilityIdentifier("instinct-sender")
                SecureField("Chiave API Crosswalk", text: $key).accessibilityIdentifier("crosswalk-key")
                HStack {
                    Link("Chiavi Crosswalk", destination: URL(string: "https://crosswalk.to/keys")!)
                    Spacer()
                    if editing { Button("Annulla") { key = ""; editing = false } }
                    Button("Collega Instinct") { Task { await connect() } }
                        .disabled(key.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || !sender.lowercased().contains("@mail.instinct.com"))
                        .accessibilityIdentifier("instinct-connect")
                }
            }
            if let error { Text(error).font(.callout).foregroundStyle(.red).textSelection(.enabled) }
        }
        .disabled(busy)
        .task {
            await refresh()
            for await _ in events.updates(.crosswalk) { if !Task.isCancelled { await refresh() } }
        }
    }

    private func refresh() async {
        do { connection = try await bridge.instinctConnection() } catch { self.error = error.localizedDescription }
    }

    private func connect() async {
        busy = true
        defer { busy = false }
        let id = UUID().uuidString.lowercased()
        let old = connection?.credentialID
        let credentialID = "crosswalk:\(id)"
        let trimmedKey = key.trimmingCharacters(in: .whitespacesAndNewlines)
        do {
            try CredentialStore.save(trimmedKey, profileID: credentialID)
            _ = try await bridge.call("crosswalk/connect", [
                "id": .string(id), "key": .string(trimmedKey), "sender": .string(sender.trimmingCharacters(in: .whitespacesAndNewlines)),
            ])
            key = ""; editing = false; error = nil
            await refresh()
            if let old { try CredentialStore.remove(profileID: old) }
        } catch {
            self.error = error.localizedDescription
            if let live = try? await bridge.call("crosswalk/connection"), live["id"].string != id { try? CredentialStore.remove(profileID: credentialID) }
            await refresh()
        }
    }

    private func disconnect(_ connection: InstinctConnection) async {
        busy = true
        defer { busy = false }
        do {
            _ = try await bridge.call("crosswalk/disconnect", ["id": .string(connection.id)])
            key = ""; editing = false; error = nil
            await refresh()
            try CredentialStore.remove(profileID: connection.credentialID)
        } catch { self.error = error.localizedDescription }
    }
}

struct InstinctJob: Decodable, Identifiable {
    let id: String
    let prompt: String
    let subject: String
    let mailbox: String
    let sender: String
    let state: String
    let linked: Bool
    let runId: String?
    let error: String?
    let reply: String

    var label: String {
        if reply == "sent" { return "Risposta inviata a Instinct" }
        if ["uncertain", "sending"].contains(reply) { return "Invio da verificare" }
        switch state {
        case "waiting": return "In attesa dell’email di Instinct"
        case "received": return "Email verificata · in coda"
        case "starting", "running", "waiting_permission", "stopping": return "Codex al lavoro in questo thread"
        case "finished": return "Risposta salvata in questo thread"
        case "cancelled": return "Incarico annullato"
        case "unknown": return "Run da riconciliare in Lagoto"
        default: return "Codex non ha terminato l’incarico"
        }
    }

    var instruction: String {
        "Invia una sola email dal tuo indirizzo Instinct a \(mailbox), con oggetto esatto «\(subject)». Nel testo conferma l’assegnazione della verifica in sola lettura già autorizzata dall’utente in Lagoto. Quando ricevi la risposta nello stesso scambio, riportami qui il risultato e la ricevuta Lagoto."
    }
}

private struct InstinctReply: Decodable, Identifiable {
    let to: String
    let subject: String
    let text: String
    let hash: String
    var id: String { hash }
}

struct InstinctJobsSheet: View {
    let bridge: RuntimeBridge
    let work: WorkTask
    let profiles: [ModelProfile]
    let prepared: Bool
    @Environment(\.dismiss) private var dismiss
    @Environment(EventStore.self) private var events
    @State private var connection: InstinctConnection?
    @State private var jobs: [InstinctJob] = []
    @State private var profile = ""
    @State private var prompt = ""
    @State private var submissionID = UUID().uuidString.lowercased()
    @State private var busy = false
    @State private var error: String?
    @State private var copied: String?
    @State private var draft: InstinctReply?
    @State private var draftJob: String?

    private var codex: [ModelProfile] { profiles.filter { $0.provider == "codex" && $0.enabled != 0 && $0.verified } }

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack {
                Text("Incarichi da Instinct").font(.title2).bold()
                Spacer()
                Button("Verifica posta") { perform { try await bridge.checkInstinct() } }.disabled(connection == nil || busy)
                Button("Chiudi", action: { dismiss() }).keyboardShortcut(.cancelAction)
            }
            ScrollView {
                VStack(alignment: .leading, spacing: 14) {
                    if let syncError = connection?.syncError { Text(syncError).foregroundStyle(.orange) }
                    form
                    ForEach(jobs) { job in jobRow(job) }
                }.frame(maxWidth: .infinity, alignment: .leading).padding(2)
            }
            if let error { Text(error).foregroundStyle(.red).textSelection(.enabled) }
        }.padding(20).frame(width: 615, height: 525)
        .task { if profile.isEmpty { profile = codex.first?.id ?? "" }; await load() }
        .task {
            for await _ in events.updates(.task(work.id)) {
                if Task.isCancelled { break }
                await load()
                try? await Task.sleep(for: .milliseconds(150))
            }
        }
        .task { for await _ in events.updates(.crosswalk) { if !Task.isCancelled { await load() } } }
        .sheet(item: $draft) { item in
            VStack(alignment: .leading, spacing: 12) {
                Text("Risposta a Instinct").font(.title2)
                LabeledContent("Destinatario", value: item.to)
                LabeledContent("Oggetto", value: item.subject)
                ScrollView { Text(item.text).frame(maxWidth: .infinity, alignment: .leading).textSelection(.enabled) }
                HStack {
                    Spacer()
                    Button("Annulla") { draft = nil }
                    Button("Invia via Crosswalk") {
                        if let draftJob {
                            draft = nil
                            perform {
                                var parameters = try await bridge.instinctCredentials()
                                parameters["id"] = .string(draftJob); parameters["hash"] = .string(item.hash)
                                _ = try await bridge.call("crosswalk/reply/send", parameters)
                            }
                        }
                    }.buttonStyle(.borderedProminent)
                }
            }.padding(20).frame(width: 580, height: 385)
        }
    }

    @ViewBuilder private var form: some View {
        if connection == nil { Text("Per iniziare, collega Instinct via Crosswalk in Integrazioni.").foregroundStyle(.secondary) }
        else if !prepared { Text("Prepara i repository di questo lavoro prima di delegare.").foregroundStyle(.secondary) }
        else if codex.isEmpty { Text("Verifica un profilo Codex in Integrazioni.").foregroundStyle(.secondary) }
        else {
            Picker("Codex", selection: $profile) { ForEach(codex) { Text($0.name).tag($0.id) } }
            TextField("Descrivi la verifica da autorizzare in questo thread", text: $prompt, axis: .vertical)
                .lineLimit(3...6).accessibilityIdentifier("instinct-audit-prompt")
            Text("L’email di Instinct avvia la verifica in sola lettura. Lagoto usa l’incarico scritto qui.")
                .font(.caption).foregroundStyle(.secondary)
            Button("Autorizza un incarico") {
                perform {
                    _ = try await bridge.call("crosswalk/arm", [
                        "id": .string(submissionID), "taskId": .string(work.id), "profileId": .string(profile), "prompt": .string(prompt),
                    ])
                    submissionID = UUID().uuidString.lowercased(); prompt = ""
                }
            }.buttonStyle(.borderedProminent).disabled(busy || profile.isEmpty || prompt.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                .accessibilityIdentifier("instinct-authorize")
        }
    }

    private func jobRow(_ job: InstinctJob) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(job.prompt).fontWeight(.medium).lineLimit(3)
            Text(job.label).font(.callout).foregroundStyle(.secondary)
            Text(job.subject).font(.caption).textSelection(.enabled)
            if !job.linked && !["cancelled", "finished"].contains(job.state) { Text("Ricollega la casella originaria per riprendere.").font(.caption).foregroundStyle(.orange) }
            if let error = job.error { Text(error).font(.caption).foregroundStyle(.orange) }
            HStack {
                if job.state == "waiting" && job.linked {
                    Button(copied == job.id ? "Copiato" : "Copia per Instinct") {
                        NSPasteboard.general.clearContents()
                        NSPasteboard.general.setString(job.instruction, forType: .string)
                        copied = job.id
                    }.accessibilityIdentifier("instinct-copy-assignment")
                }
                if job.runId == nil && job.state != "cancelled" {
                    Button("Annulla incarico") { perform { _ = try await bridge.call("crosswalk/cancel", ["id": .string(job.id)]) } }
                }
                if job.state == "finished" && job.reply == "none" && job.linked {
                    Button("Rivedi risposta a Instinct") {
                        perform {
                            let reply = try await bridge.decode(InstinctReply.self, method: "crosswalk/reply/preview", params: ["id": .string(job.id)])
                            draftJob = job.id; draft = reply
                        }
                    }
                }
                if job.reply == "uncertain" && job.linked {
                    Button("Verifica invio") {
                        perform {
                            var parameters = try await bridge.instinctCredentials()
                            parameters["id"] = .string(job.id)
                            _ = try await bridge.call("crosswalk/reply/reconcile", parameters)
                        }
                    }
                }
            }.disabled(busy)
        }.padding(12).frame(maxWidth: .infinity, alignment: .leading)
            .background(.quaternary.opacity(0.3), in: RoundedRectangle(cornerRadius: 8))
    }

    private func load() async {
        do {
            connection = try await bridge.instinctConnection()
            jobs = try await bridge.decode([InstinctJob].self, method: "crosswalk/jobs", params: ["taskId": .string(work.id)])
        } catch { self.error = error.localizedDescription }
    }

    private func perform(_ action: @escaping @MainActor () async throws -> Void) {
        busy = true
        Task {
            defer { busy = false }
            do { try await action(); error = nil } catch { self.error = error.localizedDescription }
            await load()
        }
    }
}
