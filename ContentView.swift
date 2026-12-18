import SwiftUI

struct ContentView: View {
    var body: some View {
        VStack(spacing: 16) {
            Text("LINGO").font(.largeTitle.bold())
            Text("مترجم المانهوا داخل Safari")
                .font(.title3)
            Text("فعّلي إضافة Lingo من إعدادات iPhone ← Safari ← Extensions بعد تثبيت التطبيق.")
                .multilineTextAlignment(.center)
                .foregroundStyle(.secondary)
                .padding()
        }
        .padding()
    }
}
