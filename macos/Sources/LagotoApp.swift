import SwiftUI

@main struct LagotoApp: App {
    @State private var bridge = RuntimeBridge()
    @State private var events = EventStore()
    @State private var usage = UsageMonitor()
    init() {
        #if DEBUG
        // Tests start from a clean layout: `-LagotoResetDefaults YES` forgets the stored workspace tab and width.
        if UserDefaults.standard.bool(forKey: "LagotoResetDefaults") { ["workspace.tab", "workspace.width"].forEach { UserDefaults.standard.removeObject(forKey: $0) } }
        #endif
    }
    var body: some Scene {
        WindowGroup(id: "lagoto") {
            Group {
                #if DEBUG
                if UserDefaults.standard.bool(forKey: "LagotoShowcase") { ShowcaseView() } else { ContentView(bridge: bridge) }
                #else
                ContentView(bridge: bridge)
                #endif
            }
            .environment(events)
            .environment(usage)
            .frame(minWidth: 900, minHeight: 620)
            .task {
                connectUsage()
                #if DEBUG
                // `-LagotoWindowSize 1280x800` lets layout tests check fixed window sizes.
                if let size = UserDefaults.standard.string(forKey: "LagotoWindowSize")?.split(separator: "x").compactMap({ Double($0) }), size.count == 2 {
                    try? await Task.sleep(for: .milliseconds(300))
                    NSApp.windows.first?.setContentSize(NSSize(width: size[0], height: size[1]))
                }
                #endif
                await bridge.start()
            }
            .onChange(of: bridge.ready, initial: true) { _, _ in
                Task { await usage.connectionChanged(bridge) }
            }
        }
        .defaultSize(width: 1280, height: 800)
        .commands {
            CommandGroup(replacing: .appInfo) { Button("Informazioni su Lagoto") { NSApplication.shared.orderFrontStandardAboutPanel() } }
        }
        MenuBarExtra {
            UsagePanel(bridge: bridge, fromMenuBar: true)
                .environment(usage)
                .task {
                    connectUsage()
                    await bridge.start()
                    await usage.connectionChanged(bridge)
                }
        } label: {
            UsageMenuLabel(usage: usage)
        }
        .menuBarExtraStyle(.window)
    }

    private func connectUsage() {
        bridge.onEvent = { events.ingest($0) }
        usage.start(bridge, events: events)
    }
}
