import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // AI Setup
  let ai: GoogleGenAI | null = null;
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    ai = new GoogleGenAI({ apiKey });
  }

  // API Routes
  app.post("/api/ocr", async (req, res) => {
    try {
      if (!ai) {
        return res.status(500).json({ error: "Gemini API key is missing." });
      }
      
      const { imageBase64 } = req.body;
      if (!imageBase64) {
        return res.status(400).json({ error: "No image provided." });
      }

      // Base64 looks like data:image/jpeg;base64,...
      const base64Data = imageBase64.split(",")[1];
      const mimeType = imageBase64.split(";")[0].split(":")[1];

      const prompt = `You are a mathematical expression extraction tool.
Extract ONLY the mathematical expression from this image.
Do not include any intro text, markdown blocks, or explanations.
Just the plain text math expression (e.g. 2 + 2 or f(x) = x^2 + 5x).
Ensure it uses standard programming operators: +, -, *, /, ^.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          prompt,
          {
            inlineData: {
              data: base64Data,
              mimeType
            }
          }
        ]
      });

      const text = response.text?.trim() || "";
      res.json({ expression: text });
    } catch (e: any) {
      console.error("OCR Error: ", e);
      res.status(500).json({ error: e.message || "Failed to extract expression" });
    }
  });

  app.post("/api/ai-help", async (req, res) => {
    try {
      if (!ai) {
        return res.status(500).json({ error: "Gemini API key is missing." });
      }

      const { expression, context } = req.body;
      
      const prompt = `Analyze the following mathematical expression and context.
Expression: ${expression}
Context/Error: ${context}

Explain how to solve it step-by-step or fix any syntax errors present. 
Format nicely in markdown without a big intro.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt
      });

      res.json({ explanation: response.text });
    } catch (e: any) {
      console.error("AI Help Error: ", e);
      res.status(500).json({ error: e.message || "Failed to get AI help" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
