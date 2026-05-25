import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Helper for lazy loading Gemini API safely
let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not set. Please set it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// REST Endpoint to trigger Gemini Smart Fallback
app.post("/api/chat/fallback", async (req, res) => {
  try {
    const { message, faqs, topic } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Missing message parameter." });
    }

    // Lazy load the client to avoid crash on startup if API key is missing
    const ai = getGeminiClient();

    // Construct a grounding prompt for Gemini
    const systemPrompt = `You are an expert AI chatbot specializing in: ${topic || "General FAQs"}.
You have a database of FAQs that didn't provide a direct high-confidence match for the user's question.
Your job is to answer the user's question accurately using the provided FAQs as your primary source of ground truth knowledge.

Below is the active FAQ database:
${JSON.stringify(faqs, null, 2)}

Instructions:
1. Try to address the question directly. If the information is within the FAQs, explain it clearly in a conversational tone.
2. If the user's question is completely outside the scope of the provided FAQs, answer it intelligently using your general knowledge but politely remind the user that this is an AI-generated fallback answer not explicitly listed in the official FAQ database.
3. Keep your answers concise, engaging, and friendly! Formatted as markdown.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: message,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      },
    });

    const reply = response.text || "I was unable to generate an answer. Please try phrasing your question differently.";
    res.json({ answer: reply, isFallback: true });
  } catch (error: any) {
    console.error("Gemini fallback API error:", error);
    res.status(500).json({ 
      error: error.message || "An unexpected error occurred while communicating with Gemini." 
    });
  }
});

// Serve health status
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", hasGeminiKey: !!process.env.GEMINI_API_KEY });
});

// Configure Vite middleware or static files
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }
}

setupVite().then(() => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
});
