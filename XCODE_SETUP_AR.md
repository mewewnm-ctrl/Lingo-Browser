# إعداد Safari Web Extension في Xcode

هذه الملفات لا تستطيع إنشاء توقيع Apple أو بناء تطبيق iOS من GitHub وحده. اتبعي الخطوات على جهاز Mac عليه Xcode:

1. أنشئي مشروع iOS جديدًا من قالب **App** باسم `LingoBrowser`.
2. اختاري Swift وواجهة SwiftUI، وحددي Bundle Identifier فريدًا تملكينه.
3. من Xcode اختاري File → New → Target.
4. اختاري **Safari Web Extension** (قد يظهر الاسم Safari Extension حسب إصدار Xcode).
5. سمّي الهدف `LingoSafariExtension` واجعلي Bundle Identifier تابعًا لمعرّف التطبيق.
6. انسخي ملفات مجلد `extension` إلى موارد هدف الإضافة، مع تضمين:
   - `manifest.json`
   - `popup.html`, `popup.css`, `popup.js`
   - `background.js`
   - `content.js`
   - `config.js`
   - `lingo-injected.css`
7. في إعدادات هدف الإضافة تأكدي من تضمين ملفات JavaScript وHTML وCSS وmanifest ضمن Copy Bundle Resources.
8. قد يحتاج قالب Xcode إلى `manifest.json` مولّد؛ لا تحتفظي بنسختين متعارضتين. استخدمي manifest الموجود هنا وعدّلي قالب Xcode عند الحاجة.
9. أضيفي `LingoSafariExtensionHandler.swift` من مجلد `ios/Extension` إلى هدف الإضافة.
10. شغّلي التطبيق على آيفون متصل أو محاكي، ثم افتحي إعدادات iOS → Safari → Extensions وفعّلي Lingo.

## ملاحظة مهمة عن iPhone فقط
يمكنك رفع الأكواد إلى GitHub من الآيفون، لكن لا يمكن توقيع إضافة Safari وتثبيتها مباشرة من GitHub. ستحتاجين إلى Mac/Xcode أو خدمة بناء سحابية موثوقة تدعم مشاريع iOS وتوقيعها بحساب Apple Developer المناسب.
