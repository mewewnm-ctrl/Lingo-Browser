import SwiftUI

struct ContentView: View {
    @StateObject private var browser = BrowserViewModel()
    @State private var addressText = "https://www.google.com"
    @State private var showTranslationInfo = false

    var body: some View {
        VStack(spacing: 0) {
            HStack(spacing: 8) {
                Image(systemName: "globe")
                    .foregroundStyle(.secondary)

                TextField("اكتبي رابط الموقع أو ابحثي", text: $addressText)
                    .textInputAutocapitalization(.never)
                    .keyboardType(.URL)
                    .autocorrectionDisabled()
                    .submitLabel(.go)
                    .onSubmit { browser.open(addressText) }

                Button {
                    browser.open(addressText)
                } label: {
                    Image(systemName: "arrow.right.circle.fill")
                        .font(.title3)
                }
                .accessibilityLabel("فتح الرابط")
            }
            .padding(.horizontal, 12)
            .padding(.vertical, 10)
            .background(Color(uiColor: .secondarySystemBackground))
            .clipShape(RoundedRectangle(cornerRadius: 14))
            .padding(.horizontal)
            .padding(.top, 8)

            BrowserWebView(webView: browser.webView)
                .ignoresSafeArea(edges: .bottom)

            Divider()

            HStack {
                Button { browser.goBack() } label: {
                    Image(systemName: "chevron.backward")
                }
                .disabled(!browser.canGoBack)

                Spacer()

                Button { browser.goForward() } label: {
                    Image(systemName: "chevron.forward")
                }
                .disabled(!browser.canGoForward)

                Spacer()

                Button { browser.reload() } label: {
                    Image(systemName: "arrow.clockwise")
                }

                Spacer()

                Button {
                    showTranslationInfo = true
                } label: {
                    Label("ترجمة الفصل", systemImage: "character.bubble")
                        .font(.system(size: 14, weight: .semibold))
                }
            }
            .buttonStyle(.plain)
            .padding(.horizontal, 22)
            .padding(.vertical, 14)
            .background(Color(uiColor: .systemBackground))
        }
        .onAppear {
            browser.open(addressText)
        }
        .onChange(of: browser.currentURL) { newValue in
            if let newValue {
                addressText = newValue.absoluteString
            }
        }
        .alert("محرك ترجمة الفصول قيد البناء", isPresented: $showTranslationInfo) {
            Button("حسنًا", role: .cancel) { }
        } message: {
            Text("هذه النسخة تجهّز المتصفح فقط. سنضيف لاحقًا استخراج صور الفصل، والتعرّف على النصوص، والترجمة السياقية، وإعادة كتابة العربية داخل الفقاعات.")
        }
    }
}
