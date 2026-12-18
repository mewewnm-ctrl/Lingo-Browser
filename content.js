(() => {
  if (globalThis.__LINGO_CONTENT_LOADED__) return;
  globalThis.__LINGO_CONTENT_LOADED__ = true;

  // Inject the extension stylesheet into the current page.
  try {
    const style = document.createElement("link");
    style.rel = "stylesheet";
    style.href = browser.runtime.getURL("lingo-injected.css");
    (document.head || document.documentElement).appendChild(style);
  } catch (error) {
    console.warn("Lingo stylesheet could not be loaded", error);
  }

  const MAX_IMAGES = 30;
  const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

  function setStatus(text) {
    const el = document.getElementById("lingo-status");
    if (el) el.textContent = text;
  }

  function ensurePanel() {
    let panel = document.getElementById("lingo-panel");
    if (panel) return panel;
    panel = document.createElement("section");
    panel.id = "lingo-panel";
    panel.dir = "rtl";
    panel.innerHTML = `
      <header><strong>LINGO · ترجمة الفصل</strong>
        <button type="button" id="lingo-close" aria-label="إغلاق">×</button>
      </header>
      <div id="lingo-status">جارٍ تجهيز الفصل…</div>
      <div id="lingo-results"></div>`;
    document.documentElement.appendChild(panel);
    panel.querySelector("#lingo-close").addEventListener("click", () => panel.remove());
    return panel;
  }

  function imageCandidates() {
    const imgs = [...document.images]
      .filter(img => img.complete && img.naturalWidth >= 250 && img.naturalHeight >= 250)
      .map(img => ({url: img.currentSrc || img.src, width: img.naturalWidth, height: img.naturalHeight}));
    const seen = new Set();
    return imgs.filter(x => x.url && !seen.has(x.url) && seen.add(x.url)).slice(0, MAX_IMAGES);
  }

  async function imageToDataUrl(url) {
    // يعمل هذا مع الصور التي يسمح الموقع بقراءتها عبر CORS.
    const response = await fetch(url, {credentials: "include"});
    if (!response.ok) throw new Error("تعذّر تحميل إحدى الصور.");
    const blob = await response.blob();
    if (!blob.type.startsWith("image/")) throw new Error("المصدر ليس صورة.");
    if (blob.size > MAX_IMAGE_BYTES) throw new Error("حجم الصورة أكبر من الحد المسموح.");
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  function renderPages(pages) {
    const results = document.getElementById("lingo-results");
    results.replaceChildren();
    for (const page of pages) {
      const article = document.createElement("article");
      const title = document.createElement("h3");
      title.textContent = `الصفحة ${page.page}`;
      article.appendChild(title);
      const lines = Array.isArray(page.dialogue) ? page.dialogue : [];
      if (!lines.length) {
        const p = document.createElement("p");
        p.textContent = "لم يُعثر على حوار واضح في هذه الصفحة.";
        article.appendChild(p);
      }
      for (const line of lines) {
        const p = document.createElement("p");
        p.className = "lingo-line";
        p.textContent = line.arabic || "تعذّرت قراءة هذا السطر بوضوح.";
        article.appendChild(p);
      }
      results.appendChild(article);
    }
  }

  async function translateChapter() {
    const panel = ensurePanel();
    setStatus("جارٍ العثور على صفحات الفصل…");
    const candidates = imageCandidates();
    if (!candidates.length) {
      setStatus("لم أجد صور فصل واضحة. مرّري الصفحة حتى تُحمّل الصور ثم أعيدي المحاولة.");
      return;
    }

    const pages = [];
    for (let i = 0; i < candidates.length; i++) {
      setStatus(`جارٍ تجهيز الصورة ${i + 1} من ${candidates.length}…`);
      try {
        pages.push({page: i + 1, image: await imageToDataUrl(candidates[i].url)});
      } catch (error) {
        console.warn("Lingo skipped image", candidates[i].url, error);
      }
    }

    if (!pages.length) {
      setStatus("لم أتمكن من قراءة الصور؛ قد يمنع الموقع الوصول إليها.");
      return;
    }

    setStatus(`تم تجهيز ${pages.length} صورة. جارٍ الترجمة والمراجعة…`);
    try {
      const base = globalThis.LINGO_CONFIG?.API_BASE_URL;
      if (!base || base.includes("YOUR-SERVER-DOMAIN")) {
        throw new Error("يجب ضبط عنوان خادم الترجمة في config.js أولًا.");
      }
      const response = await fetch(`${base}/api/translate-chapter`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({pages})
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "فشل طلب الترجمة.");
      renderPages(data.pages || []);
      setStatus(`اكتملت ترجمة ${data.pages?.length || 0} صفحة.`);
    } catch (error) {
      setStatus(error.message || "حدث خطأ أثناء الترجمة.");
    }
  }

  browser.runtime.onMessage.addListener(message => {
    if (message?.type === "LINGO_TRANSLATE_CHAPTER") {
      translateChapter();
    }
  });
})();
