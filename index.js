import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import {GoogleGenerativeAI} from "@google/generative-ai";

const app = express();
const port = Number(process.env.PORT || 8787);
const apiKey = process.env.GEMINI_API_KEY;
const modelName = process.env.GEMINI_MODEL || "gemini-2.5-flash";

app.use(helmet({crossOriginResourcePolicy: {policy: "cross-origin"}}));
app.use(cors({origin: process.env.ALLOWED_ORIGINS === "*" ? true : process.env.ALLOWED_ORIGINS.split(",")}));
app.use(express.json({limit: "120mb"}));
app.use("/api/", rateLimit({windowMs: 60_000, limit: 12, standardHeaders: true, legacyHeaders: false}));

app.get("/health", (_req, res) => res.json({ok: true, service: "Lingo translation server"}));

const SYSTEM_INSTRUCTIONS = `
أنت مترجم مانهوا محترف ومراجع لغوي عربي.
المطلوب ترجمة النص الظاهر في صورة صفحة مانهوا إلى عربية فصحى أدبية معاصرة وطبيعية.
قواعد صارمة:
- افهم سياق المشهد ونبرة المتحدث قبل اختيار الصياغة.
- لا تترجم حرفيًا إذا كانت الصياغة العربية الطبيعية أدق في نقل المعنى.
- حافظ على السخرية والغضب والإهانة والتردد والرومانسية والفكاهة كما في الأصل.
- لا تضف أي تعليق أو شرح أو مقدمة أو خاتمة.
- لا تخترع نصًا غير مقروء. ضع uncertain=true إذا تعذر التأكد.
- حافظ على ترتيب القراءة الطبيعي للفقاعات في الصفحة.
- أعد JSON فقط بالشكل: {"dialogue":[{"source":"النص الأصلي إن أمكن","arabic":"الترجمة العربية","uncertain":false}]}.
- أدرج كل حوار مقروء، بما فيه النصوص الصغيرة المهمة والمؤثرات اللفظية إذا كانت تحمل معنى.
- لا تكرر السطر نفسه.
`;

function parseJson(text) {
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  return JSON.parse(cleaned);
}

app.post("/api/translate-chapter", async (req, res) => {
  try {
    if (!apiKey) return res.status(503).json({error: "خدمة الترجمة غير مفعلة على الخادم."});
    const pages = req.body?.pages;
    if (!Array.isArray(pages) || pages.length === 0) {
      return res.status(400).json({error: "لم تُرسل صور الفصل."});
    }
    if (pages.length > 30) return res.status(413).json({error: "الحد الأقصى 30 صورة في الطلب الواحد."});

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: modelName,
      generationConfig: {responseMimeType: "application/json", temperature: 0.25}
    });

    const output = [];
    let contextSummary = "لا يوجد سياق سابق.";
    for (let i = 0; i < pages.length; i++) {
      const page = pages[i];
      if (!Number.isInteger(page.page) || typeof page.image !== "string" || !page.image.startsWith("data:image/")) {
        output.push({page: i + 1, dialogue: []});
        continue;
      }
      const match = page.image.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (!match) {
        output.push({page: page.page, dialogue: []});
        continue;
      }
      const mimeType = match[1];
      const base64Data = match[2];
      const prompt = `${SYSTEM_INSTRUCTIONS}\nهذه الصفحة رقم ${page.page} من فصل متتابع. استخدم السياق السابق عند الحاجة: ${contextSummary}\nترجم الصفحة الحالية فقط. أعد JSON حسب التعليمات.`;
      const result = await model.generateContent([
        {text: prompt},
        {inlineData: {mimeType, data: base64Data}}
      ]);
      const parsed = parseJson(result.response.text());
      const dialogue = Array.isArray(parsed.dialogue) ? parsed.dialogue : [];
      output.push({page: page.page, dialogue});
      const compact = dialogue.map(x => x.arabic).filter(Boolean).join(" / ").slice(-900);
      if (compact) contextSummary = compact;
    }

    res.json({pages: output, language: "ar", style: "modern-literary-fusha"});
  } catch (error) {
    console.error("Translation error:", error);
    res.status(500).json({error: "تعذّرت ترجمة الفصل. تحققي من الخادم ومفتاح الخدمة ثم حاولي مجددًا."});
  }
});

app.listen(port, () => console.log(`Lingo server listening on ${port}`));
