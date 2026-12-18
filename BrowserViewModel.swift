import Foundation
import WebKit
import Combine

final class BrowserViewModel: ObservableObject {
    let webView: WKWebView

    @Published private(set) var currentURL: URL?
    @Published private(set) var canGoBack = false
    @Published private(set) var canGoForward = false

    init() {
        let configuration = WKWebViewConfiguration()
        configuration.allowsInlineMediaPlayback = true
        webView = WKWebView(frame: .zero, configuration: configuration)
        webView.allowsBackForwardNavigationGestures = true

        webView.navigationDelegate = NavigationObserver.shared
        NavigationObserver.shared.onChange = { [weak self] webView in
            DispatchQueue.main.async {
                self?.currentURL = webView.url
                self?.canGoBack = webView.canGoBack
                self?.canGoForward = webView.canGoForward
            }
        }
    }

    func open(_ rawValue: String) {
        let trimmed = rawValue.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return }

        let candidate: String
        if trimmed.contains(" ") {
            candidate = "https://www.google.com/search?q=" +
                (trimmed.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? "")
        } else if trimmed.contains("://") {
            candidate = trimmed
        } else {
            candidate = "https://" + trimmed
        }

        guard let url = URL(string: candidate),
              let scheme = url.scheme?.lowercased(),
              scheme == "http" || scheme == "https" else { return }

        webView.load(URLRequest(url: url))
        refreshState()
    }

    func goBack() {
        if webView.canGoBack { webView.goBack() }
        refreshState()
    }

    func goForward() {
        if webView.canGoForward { webView.goForward() }
        refreshState()
    }

    func reload() {
        webView.reload()
        refreshState()
    }

    private func refreshState() {
        currentURL = webView.url
        canGoBack = webView.canGoBack
        canGoForward = webView.canGoForward
    }
}

final class NavigationObserver: NSObject, WKNavigationDelegate {
    static let shared = NavigationObserver()
    var onChange: ((WKWebView) -> Void)?

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        onChange?(webView)
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        onChange?(webView)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        onChange?(webView)
    }
}
