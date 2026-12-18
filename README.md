# Lingo Browser — iPhone starter

This is the first project scaffold for an iPhone browser with an in-app web view.
It includes:
- SwiftUI interface
- WKWebView browser
- URL/search field
- Back, forward, reload
- A translation control placeholder (the chapter-translation engine is not implemented yet)

## Important
This repository is a source-code starter, not an installable iPhone app.
Building and signing a native iOS app requires Xcode on a Mac or a compatible cloud macOS build service, plus Apple signing credentials for installation on a physical iPhone.

## Add to an Xcode project
1. On GitHub, upload the contents of this folder to your `Lingo-Browser` repository.
2. Create a new iOS App project in Xcode (SwiftUI, Swift).
3. Add `LingoBrowserApp.swift`, `ContentView.swift`, and `BrowserWebView.swift` to the app target.
4. Set the deployment target to iOS 16 or later.
5. Build and test.

## Next development stage
Implement the translation backend:
1. Fetch chapter images only where the source site permits it.
2. Detect text regions with OCR.
3. Translate dialogue using chapter context and a glossary.
4. Clean original lettering and render Arabic text right-to-left.
5. Return processed images in reading order.
6. Add progress, retries, caching, and original/translated switching.

Do not put API keys in the iOS app or in public GitHub files. Store them as server-side environment variables.
