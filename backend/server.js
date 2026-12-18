
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

// Health check
app.get("/", (req, res) => {
  res.json({
    service: "Lingo Browser Backend",
    status: "running",
    version: "1.0.0"
  });
});

// API health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "translation-backend"
  });
});

// Translation endpoint
app.post("/api/translate-chapter", async (req, res) => {
  try {
    const { chapterUrl, targetLanguage, style } = req.body;

    if (!chapterUrl) {
      return res.status(400).json({
        error: "chapterUrl is required"
      });
    }

    let parsedUrl;

    try {
      parsedUrl = new URL(chapterUrl);
    } catch {
      return res.status(400).json({
        error: "Invalid chapter URL"
      });
    }

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return res.status(400).json({
        error: "Only HTTP and HTTPS URLs are allowed"
      });
    }

    if (!targetLanguage) {
      return res.status(400).json({
        error: "targetLanguage is required"
      });
    }

    // Translation pipeline will be implemented next.
    return res.status(501).json({
      status: "not_implemented",
      message: "Translation pipeline is not implemented yet."
    });

  } catch (error) {
    console.error("Translation error:", error);

    return res.status(500).json({
      error: "Internal server error"
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Lingo Browser Backend running on port ${PORT}`);
});
