import SwiftUI

struct UsageGroup: Decodable, Identifiable {
    struct Reading: Decodable {
        let state: String
        let observations: [QuotaWindow]
        let plan: String?
        let limitReached: Bool
    }

    let id: String
    let provider: String
    let profiles: [String]
    let refreshing: Bool
    let reading: Reading?

    var name: String {
        switch provider {
        case "codex": "Codex"
        case "claude": "Claude Code"
        case "cursor": "Cursor"
        case "ollama": "Ollama"
        case "qwen": "Qwen"
        case "kimi": "Kimi"
        case "openrouter": "OpenRouter"
        default: provider
        }
    }

    var remaining: Double? {
        guard let windows = reading?.observations else { return nil }
        let mainWindows = windows.filter { $0.origin.hasPrefix("codex:codex:") }
        return (mainWindows.isEmpty ? windows : mainWindows)
            .filter { $0.source == "measured" }.compactMap(\.remaining).min()
    }

    var shortName: String { provider == "claude" ? "Claude" : name }
    var batteryLabel: String { remaining.map { "\(name), \(usagePercent($0)) rimanente" } ?? "\(name), quota non disponibile" }

    var status: String {
        if refreshing && reading == nil { return "Lettura della quota…" }
        switch reading?.state {
        case "auth": return "Verifica l’accesso al CLI di Codex"
        case "network": return "Connessione al provider non disponibile"
        case "failed": return "Aggiornamento della quota non riuscito"
        default:
            if provider == "claude" { return "Nessuna quota rilevata nei turni Lagoto" }
            if provider == "ollama" { return "Modello locale" }
            return "Quota non disponibile"
        }
    }
}

struct QuotaWindow: Decodable, Identifiable {
    struct Window: Decodable {
        let seconds: Int?
        let resetsAt: String?
    }

    let source: String
    let value: Double?
    let origin: String
    let observedAt: String
    let window: Window
    var id: String { origin }
    var remaining: Double? { value.map { max(0, min(100, 100 - $0)) } }
    var reset: Date? { window.resetsAt.flatMap(Self.date) }
    var observed: Date? { Self.date(observedAt) }

    var title: String {
        let duration: String
        switch window.seconds {
        case 604_800: duration = "Settimanale"
        case 86_400: duration = "Giornaliera"
        case let seconds? where seconds >= 3_600 && seconds.isMultiple(of: 3_600): duration = "\(seconds / 3_600) ore"
        case let seconds? where seconds >= 60: duration = "\(seconds / 60) min"
        default: duration = origin.hasSuffix(":secondary") ? "Secondaria" : "Sessione"
        }
        let parts = origin.split(separator: ":")
        if parts.count == 3, parts[1] != "codex" { return "\(parts[1]) · \(duration)" }
        return duration
    }

    private static func date(_ value: String) -> Date? {
        (try? Date(value, strategy: .iso8601.time(includingFractionalSeconds: true))) ?? (try? Date(value, strategy: .iso8601))
    }
}

@MainActor @Observable final class UsageMonitor {
    private(set) var groups: [UsageGroup]?
    private(set) var budget: BatterySummary?
    private var monitoring: [Task<Void, Never>] = []

    var rankedGroups: [UsageGroup] {
        (groups ?? []).sorted { first, second in
            let a = first.remaining ?? -1
            let b = second.remaining ?? -1
            return a == b ? first.name.localizedStandardCompare(second.name) == .orderedAscending : a > b
        }
    }

    func start(_ bridge: RuntimeBridge, events: EventStore) {
        guard monitoring.isEmpty else { return }
        monitoring = [EventTopic.usage, .profiles, .budget].map { topic in
            Task { [weak self] in
                for await _ in events.updates(topic) {
                    guard let self, !Task.isCancelled else { break }
                    if topic != .budget { await self.loadProviders(bridge) }
                    if topic != .usage { await self.loadBudget(bridge) }
                }
            }
        }
        monitoring.append(Task { [weak self] in
            while !Task.isCancelled {
                do { try await Task.sleep(for: .seconds(60)) } catch { break }
                guard let self else { break }
                await self.connectionChanged(bridge)
            }
        })
    }

    func connectionChanged(_ bridge: RuntimeBridge) async {
        if bridge.ready {
            await loadProviders(bridge)
            await loadBudget(bridge)
        } else {
            groups = nil
            budget = nil
        }
    }

    func loadProviders(_ bridge: RuntimeBridge, refresh: Bool = false) async {
        guard bridge.ready else { return }
        let result = try? await bridge.decode([UsageGroup].self, method: "usage/overview", params: ["refresh": .bool(refresh)])
        if bridge.ready { groups = result }
    }

    private func loadBudget(_ bridge: RuntimeBridge) async {
        guard bridge.ready else { return }
        let result = try? await bridge.decode(BatterySummary.self, method: "budget/summary")
        if bridge.ready { budget = result }
    }
}

struct UsageMenuLabel: View {
    let usage: UsageMonitor
    var body: some View {
        let readings = usage.rankedGroups.compactMap { group in
            group.remaining.map { "\(group.shortName) \(usagePercent($0))" }
        }.prefix(2)
        Text(readings.isEmpty ? "Lagoto AI" : readings.joined(separator: " · "))
            .monospacedDigit()
            .accessibilityLabel("Lagoto · Utilizzo AI" + (readings.isEmpty ? "" : " · Quota rimanente più bassa per provider · " + readings.joined(separator: ", ")))
    }
}

struct UsageToolbarItem: View {
    private struct Selection: Identifiable {
        let provider: String?
        var id: String { provider ?? "all" }
    }

    let bridge: RuntimeBridge
    @Environment(UsageMonitor.self) private var usage
    @State private var selection: Selection?

    private var title: String {
        if let budget = usage.budget, budget.average != nil { return "Media \(budget.label)" }
        return usage.rankedGroups.isEmpty ? "Utilizzo AI" : "Tutte le quote"
    }

    var body: some View {
        HStack(spacing: 12) {
            ForEach(Array(usage.rankedGroups.prefix(2).enumerated()), id: \.element.id) { rank, group in
                Button {
                    selection = Selection(provider: group.id)
                } label: {
                    HStack(spacing: 5) {
                        Text(group.shortName)
                        BatteryReading(remaining: group.remaining, rank: rank)
                    }
                    .fixedSize(horizontal: true, vertical: false)
                }
                .accessibilityLabel(group.batteryLabel)
                .accessibilityIdentifier("toolbar-quota:\(group.provider)")
                .help(group.batteryLabel)
            }
            Button {
                selection = Selection(provider: nil)
            } label: {
                HStack(spacing: 5) {
                    if usage.rankedGroups.isEmpty {
                        Image(systemName: "gauge.with.dots.needle.50percent").accessibilityHidden(true)
                    }
                    Text(title).monospacedDigit()
                }.fixedSize(horizontal: true, vertical: false)
            }
            .accessibilityLabel(usage.budget?.average == nil ? title : "Batteria personale · \(title)")
            .accessibilityIdentifier("battery-average")
            .help("Quote dei provider e batteria personale")
        }
        .buttonStyle(.plain)
        .font(.callout.weight(.medium))
        .popover(item: $selection) { selected in
            UsagePanel(bridge: bridge, focusedProvider: selected.provider)
        }
    }
}

struct UsagePanel: View {
    let bridge: RuntimeBridge
    var fromMenuBar = false
    @Environment(UsageMonitor.self) private var usage
    @Environment(\.openWindow) private var openWindow
    @State private var showBudget = false
    @State private var focusedProvider: String?

    init(bridge: RuntimeBridge, fromMenuBar: Bool = false, focusedProvider: String? = nil) {
        self.bridge = bridge
        self.fromMenuBar = fromMenuBar
        _focusedProvider = State(initialValue: focusedProvider)
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack {
                Text("Utilizzo AI").font(.title3.weight(.semibold))
                Spacer()
                if usage.groups?.contains(where: \.refreshing) == true {
                    ProgressView().controlSize(.small).accessibilityLabel("Aggiornamento quota Codex")
                }
                Button("Aggiorna quota Codex", systemImage: "arrow.clockwise") {
                    Task { await usage.loadProviders(bridge, refresh: true) }
                }
                .labelStyle(.iconOnly)
                .disabled(usage.groups?.contains { $0.provider == "codex" && !$0.refreshing } != true)
                .help("Aggiorna la quota di Codex")
            }.padding(16)
            Divider()
            ScrollView {
                VStack(alignment: .leading, spacing: 12) {
                    if let groups = usage.groups {
                        if groups.isEmpty { Text("Aggiungi un profilo in Integrazioni per vedere qui il suo utilizzo.").foregroundStyle(.secondary) }
                        ForEach(Array(usage.rankedGroups.enumerated()), id: \.element.id) { rank, group in
                            providerCard(group, rank: rank)
                        }
                    } else {
                        Text(bridge.ready ? "Utilizzo in caricamento…" : bridge.status).foregroundStyle(.secondary)
                    }
                    if let budget = usage.budget { personalBudget(budget) }
                }.padding(14)
            }.frame(maxHeight: 450)
            if fromMenuBar {
                Divider()
                Button("Apri Lagoto", systemImage: "arrow.up.forward.app") {
                    openWindow(id: "lagoto")
                    NSApp.activate(ignoringOtherApps: true)
                }.buttonStyle(.plain).padding(14)
            }
        }
        .frame(width: 350)
        .task { showBudget = !fromMenuBar && usage.budget?.average != nil }
    }

    private func providerCard(_ group: UsageGroup, rank: Int) -> some View {
        let expanded = focusedProvider == group.id
        return VStack(alignment: .leading, spacing: 9) {
            Button {
                focusedProvider = expanded ? nil : group.id
            } label: {
                HStack(spacing: 9) {
                    Text(group.name).fontWeight(.semibold)
                    Spacer(minLength: 8)
                    BatteryReading(remaining: group.remaining, rank: rank)
                    Image(systemName: expanded ? "chevron.down" : "chevron.right")
                        .font(.caption.weight(.semibold)).foregroundStyle(.secondary)
                        .frame(width: 10)
                }.contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel(group.batteryLabel)
            .accessibilityHint(expanded ? "Nasconde le finestre di quota" : "Mostra le finestre di quota")
            .accessibilityIdentifier("provider-quota:\(group.provider)")
            if expanded {
                Divider()
                providerDetails(group)
            }
        }
        .font(.callout)
        .padding(12)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(.quaternary.opacity(0.35), in: RoundedRectangle(cornerRadius: 9))
    }

    private func providerDetails(_ group: UsageGroup) -> some View {
        let windows = group.reading?.observations.filter { $0.remaining != nil } ?? []
        return VStack(alignment: .leading, spacing: 9) {
            if let plan = group.reading?.plan {
                Text("Piano \(plan.capitalized)").font(.caption).foregroundStyle(.secondary)
            }
            if group.profiles.count > 1 { Text(group.profiles.joined(separator: " · ")).font(.caption).foregroundStyle(.secondary) }
            if windows.isEmpty {
                Text(group.status).foregroundStyle(.secondary)
            } else {
                ForEach(windows) { window in
                    if let remaining = window.remaining { quotaRow(window, remaining: remaining) }
                }
                if let observed = windows.first?.observed {
                    Text("\(group.provider == "claude" ? "Ultimo turno rilevato" : "Lettura del provider") · \(timestamp(observed))")
                        .font(.caption).foregroundStyle(.secondary)
                }
                if group.reading?.limitReached == true, windows.contains(where: { $0.source == "measured" }) {
                    Label("Limite segnalato dal provider", systemImage: "exclamationmark.circle").font(.caption)
                }
            }
            if group.provider == "claude" {
                Link("Utilizzo su Claude", destination: URL(string: "https://claude.ai/settings/usage")!).font(.caption)
            }
        }
    }

    private func quotaRow(_ window: QuotaWindow, remaining: Double) -> some View {
        let stale = window.source == "stale"
        return VStack(alignment: .leading, spacing: 4) {
            HStack {
                Text(window.title)
                Spacer()
                Text(stale ? "\(usagePercent(remaining)) all’ultima lettura" : "\(usagePercent(remaining)) rimanente")
                    .monospacedDigit().foregroundStyle(stale ? .secondary : .primary)
            }
            ProgressView(value: remaining, total: 100)
                .tint(stale ? .secondary : batteryColor(remaining))
                .accessibilityHidden(true)
            if stale { Text("Dato da aggiornare").font(.caption).foregroundStyle(.secondary) }
            else if let reset = window.reset { Text("Reset \(timestamp(reset))").font(.caption).foregroundStyle(.secondary) }
        }
    }

    private func personalBudget(_ budget: BatterySummary) -> some View {
        DisclosureGroup(isExpanded: $showBudget) {
            VStack(alignment: .leading, spacing: 7) {
                ForEach(budget.profiles) { entry in
                    HStack {
                        Text(entry.name)
                        Spacer()
                        Text(usagePercent(entry.percent)).monospacedDigit()
                    }
                    ProgressView(value: min(max(entry.percent, 0), 100), total: 100).accessibilityHidden(true)
                }
                if let lowest = budget.lowest {
                    Text("Il più basso: \(lowest.name), \(usagePercent(lowest.percent))").font(.caption).foregroundStyle(.secondary)
                }
                ForEach(budget.excluded) { entry in
                    Text("\(entry.name): \(entry.reasonLabel)").font(.caption).foregroundStyle(.secondary)
                }
            }.padding(.top, 6)
        } label: {
            Text(budget.average == nil ? "Batteria personale di oggi · Nessun budget" : "Batteria personale di oggi · Media \(budget.label)")
                .font(.callout.weight(.medium))
        }
    }

    private func timestamp(_ date: Date) -> String {
        let time = date.formatted(date: .omitted, time: .shortened)
        return Calendar.current.isDateInToday(date) ? "oggi \(time)" : "\(date.formatted(date: .abbreviated, time: .omitted)) \(time)"
    }
}

private struct BatteryReading: View {
    let remaining: Double?
    let rank: Int
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var fill = 0.0

    var body: some View {
        HStack(spacing: 5) {
            HStack(spacing: 1) {
                ZStack {
                    RoundedRectangle(cornerRadius: 3).strokeBorder(.secondary.opacity(0.7))
                    if let remaining {
                        HStack(spacing: 1) {
                            ForEach(0..<4) { segment in
                                GeometryReader { geometry in
                                    let shape = RoundedRectangle(cornerRadius: 1)
                                    let fraction = min(1, max(0, fill * 4 - Double(segment)))
                                    shape.fill(.secondary.opacity(0.13)).overlay(alignment: .leading) {
                                        batteryColor(remaining)
                                            .frame(width: geometry.size.width * fraction)
                                    }.clipShape(shape)
                                }
                            }
                        }.padding(2)
                    } else {
                        Capsule().fill(.secondary.opacity(0.5)).frame(width: 8, height: 1.5)
                    }
                }.frame(width: 28, height: 13)
                RoundedRectangle(cornerRadius: 1).fill(.secondary.opacity(0.7)).frame(width: 2, height: 5)
            }
            Text(remaining.map(usagePercent) ?? "—")
                .font(.callout.weight(.semibold)).monospacedDigit()
                .fixedSize(horizontal: true, vertical: false)
                .foregroundStyle(remaining == nil ? .secondary : .primary)
        }
        .accessibilityHidden(true)
        .onChange(of: remaining, initial: true) { _, value in
            let animation = reduceMotion ? nil : Animation.easeOut(duration: 0.7).delay(0.18 * Double(min(rank, 4)))
            withAnimation(animation) { fill = (value ?? 0) / 100 }
        }
    }
}

private func usagePercent(_ value: Double) -> String { value > 0 && value < 1 ? "<1%" : "\(Int(value))%" }
private func batteryColor(_ value: Double) -> Color { value <= 10 ? .red : value <= 20 ? .orange : .accentColor }
