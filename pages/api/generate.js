import axios from "axios";

export default async function handler(req, res) {
  if (req.method !== "POST")
    return res.status(405).json({ error: "Method not allowed" });

  const { prompt, contextJson } = req.body || {};
  if (!prompt) return res.status(400).json({ error: "Missing prompt" });

  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
  const GEMINI_ENDPOINT = process.env.GEMINI_ENDPOINT;

  if (!GEMINI_API_KEY || !GEMINI_ENDPOINT) {
    return res.status(500).json({
      error: "Server not configured. Set GEMINI_API_KEY and GEMINI_ENDPOINT.",
    });
  }

  const systemInstruction =
    `You are an assistant that MUST output valid JSON ONLY (no explanation). Schema:\n` +
    `{
  "slides": [ { "type": "title|content|image|two-column", "title": "...", "subtitle": "...", "bullets": ["..."], "images": ["https://..."], "notes": "..." } ],
  "meta": { "title": "...", "version": 1 }
}\n` +
    `For edits, return full slides or { "edits": [ { "op": "replace|insert|delete", "index": <number>, "slide": {...} } ] }.`;

  const fullPrompt = `SYSTEM:\n${systemInstruction}\n\nUSER PROMPT:\n${prompt}\n\nCONTEXT_JSON:\n${JSON.stringify(
    contextJson || {},
    null,
    2
  )}`;

  try {
    // Gemini-compatible payload
    const payload = {
      contents: [
        {
          role: "user",
          parts: [{ text: fullPrompt }],
        },
      ],
    };

    const response = await axios.post(
      `${GEMINI_ENDPOINT}?key=${GEMINI_API_KEY}`,
      payload,
      {
        headers: { "Content-Type": "application/json" },
        timeout: 45000,
      }
    );

    let content = response.data;

    if (
      content?.choices &&
      Array.isArray(content.choices) &&
      content.choices[0]?.message
    ) {
      content = content.choices[0].message.content;
    } else if (
      typeof content === "object" &&
      content?.output?.[0]?.content?.text
    ) {
      content = content.output[0].content.text;
    } else if (typeof content === "object" && content?.text) {
      content = content.text;
    }

    if (typeof content === "object") {
      return res.status(200).json({ success: true, data: content });
    }

    let jsonOut = null;
    if (typeof content === "string") {
      try {
        jsonOut = JSON.parse(content);
      } catch (e) {
        const match =
          content.match(/\{[\s\S]*\}/m) || content.match(/\[[\s\S]*\]/m);
        if (match) {
          try {
            jsonOut = JSON.parse(match[0]);
          } catch (e2) {
            console.error("JSON parse failed", e2?.message || e2);
          }
        }
      }
    }

    if (!jsonOut) {
      return res.status(200).json({
        success: false,
        raw: content,
        message: "Could not parse JSON from model response",
      });
    }

    return res.status(200).json({ success: true, data: jsonOut });
  } catch (err) {
    console.error("AI call error:", err?.response?.data || err.message || err);

    const errorMsg =
      err?.response?.data?.error?.message ||
      err?.response?.data?.message ||
      err?.message ||
      "Unknown error occurred while calling the AI API.";

    return res.status(500).json({
      success: false,
      message: errorMsg,
      raw: err?.response?.data || null,
    });
  }
}
