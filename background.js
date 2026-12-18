// نقطة استقبال مستقبلية لإشعارات الإضافة. لا تُخزّن أي مفاتيح سرية هنا.
browser.runtime.onInstalled.addListener(() => {
  console.log("Lingo-Browser extension installed");
});
