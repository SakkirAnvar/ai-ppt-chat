import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { buildPresentationFromJson } from "../utils/pptUtils";
import SlidePreview from "../components/SlidePreview";

export default function Chat() {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState([]);
  const [aiJson, setAiJson] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [showPreview, setShowPreview] = useState(false);
  const [pptBlob, setPptBlob] = useState(null);
  const inputRef = useRef();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  async function sendPrompt(withContext = true) {
    if (!prompt.trim()) return;
    const userMsg = { role: "user", text: prompt, ts: Date.now() };
    setMessages((m) => [...m, userMsg]);

    const payload = { prompt };
    if (withContext && aiJson) payload.contextJson = aiJson;

    try {
      setLoading(true);
      const r = await axios.post("/api/generate", payload);
      if (!r?.data) throw new Error("No response from server");

      if (r.data.success && r.data.data) {
        setAiJson(r.data.data);
        setMessages((m) => [
          ...m,
          {
            role: "assistant",
            text: "✅ AI returned slides JSON",
            ts: Date.now(),
          },
        ]);
        setHistory((h) => [
          { prompt, response: r.data.data, ts: Date.now() },
          ...h,
        ]);
      } else {
        setMessages((m) => [
          ...m,
          {
            role: "assistant",
            text:
              r.data.raw ||
              r.data.message ||
              "AI responded but JSON parse failed.",
          },
        ]);
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        err.message ||
        "An unexpected error occurred.";

      setMessages((m) => [
        ...m,
        { role: "assistant", text: errorMsg, ts: Date.now() },
      ]);
    } finally {
      setLoading(false);
      setPrompt("");
    }
  }

  async function previewPPT() {
    if (!aiJson)
      return alert(
        "No generated slides JSON yet. Ask the AI to produce a slide deck first."
      );

    try {
      setLoading(true);
      const blob = await buildPresentationFromJson(aiJson, {
        returnBlob: true,
      });
      setPptBlob(blob);
      setShowPreview(true);
    } catch (err) {
      alert("Preview failed: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  function downloadPPT() {
    if (!aiJson) return alert("No generated slides JSON yet.");
    buildPresentationFromJson(aiJson, {
      preview: false,
      downloadName: "deck-from-ai.pptx",
    });
  }

  function handleQuickEdit(editPrompt) {
    setPrompt(editPrompt);
    setTimeout(() => sendPrompt(true), 150);
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="chat-window space-y-3" role="log" aria-live="polite">
        {messages.length === 0 && (
          <div className="text-slate-500 text-sm italic">
            Start by typing a prompt — e.g. “Create a 5-slide investor pitch…”
          </div>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${
              m.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`p-3 rounded-2xl shadow-sm ${
                m.role === "user"
                  ? "bg-sky-600 text-white rounded-tr-none"
                  : "bg-slate-100 text-slate-800 rounded-tl-none"
              } max-w-[75%]`}
            >
              <div className="font-semibold text-xs opacity-80 mb-1">
                {m.role === "user" ? "You" : "AI"}
              </div>
              <div className="text-sm whitespace-pre-wrap">{m.text}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Input Row */}
      <div className="flex gap-3 mt-6">
        <input
          ref={inputRef}
          className="flex-1 p-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-sky-400 outline-none"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter prompt (e.g. make a 5-slide pitch deck)"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendPrompt(true);
            }
          }}
        />
        <button
          className="px-4 py-2 rounded-lg bg-sky-600 text-white font-medium hover:bg-sky-700 transition"
          onClick={() => sendPrompt(true)}
          disabled={loading}
        >
          {loading ? "Generating..." : "Send"}
        </button>
        <button
          className="px-4 py-2 rounded-lg border bg-white text-slate-700 hover:bg-slate-50"
          onClick={previewPPT}
          disabled={!aiJson}
        >
          Preview
        </button>
        <button
          className="px-4 py-2 rounded-lg border bg-white text-slate-700 hover:bg-slate-50"
          onClick={downloadPPT}
          disabled={!aiJson}
        >
          Download
        </button>
      </div>

      {/* Inline Preview */}
      {showPreview && (
        <div className="mt-10 border-t border-slate-200 pt-6">
          <h3 className="text-lg font-semibold text-slate-700 mb-4">
            📽️ Slide Preview
          </h3>
          <SlidePreview presentation={aiJson} blob={pptBlob} />
        </div>
      )}

      {/* History + JSON */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-10">
        <div className="lg:col-span-2">
          <h3 className="text-sm font-medium text-slate-700 mb-2">AI JSON</h3>
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 overflow-auto h-80 text-xs font-mono text-slate-700">
            <pre>
              {JSON.stringify(aiJson || { message: "No output yet" }, null, 2)}
            </pre>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-medium text-slate-700 mb-2">History</h3>
          <div className="bg-white p-3 rounded-lg border border-slate-100 h-80 overflow-y-auto">
            {history.length === 0 && (
              <div className="text-sm text-slate-500 italic">
                No history yet.
              </div>
            )}
            {history.map((h, idx) => (
              <div
                key={idx}
                className="pb-3 mb-3 border-b border-dashed border-slate-100 last:border-none"
              >
                <div className="text-xs text-slate-400">
                  {new Date(h.ts).toLocaleString()}
                </div>
                <div className="text-sm text-slate-700 mt-2">{h.prompt}</div>
                <div className="flex gap-2 mt-3">
                  <button
                    className="px-3 py-1 text-xs rounded-md border bg-white hover:bg-slate-50"
                    onClick={() => {
                      setAiJson(h.response);
                      setMessages((m) => [
                        ...m,
                        {
                          role: "assistant",
                          text: "Loaded deck from history",
                          ts: Date.now(),
                        },
                      ]);
                    }}
                  >
                    Load
                  </button>
                  <button
                    className="px-3 py-1 text-xs rounded-md bg-sky-600 text-white hover:bg-sky-700"
                    onClick={() =>
                      handleQuickEdit(
                        `Edit the above deck: ${h.prompt}. Replace slide 1 title with "New Title".`
                      )
                    }
                  >
                    Quick Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
