const button = document.getElementById("translate");
const status = document.getElementById("status");

button.addEventListener("click", async () => {
  button.disabled = true;
  status.textContent = "جارٍ بدء الترجمة…";
  try {
    const tabs = await browser.tabs.query({active: true, currentWindow: true});
    if (!tabs[0]?.id) throw new Error("تعذّر تحديد صفحة Safari الحالية.");
    await browser.tabs.sendMessage(tabs[0].id, {type: "LINGO_TRANSLATE_CHAPTER"});
    status.textContent = "أُرسل طلب الترجمة إلى الصفحة.";
    window.close();
  } catch (e) {
    status.textContent = e.message || "تعذّر تشغيل الترجمة.";
    button.disabled = false;
  }
});
