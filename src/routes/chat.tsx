import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Loader2, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { GoogleGenerativeAI } from "@google/generative-ai";

const GEMINI_API_KEY = "";
const GEMINI_MODELS = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"] as const;

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function isRetryableGeminiError(e: unknown) {
  const msg = e instanceof Error ? e.message : String(e);
  return /(\[503\s*\]|\b503\b|high demand|overloaded|try again later|\[429\s*\]|\b429\b)/i.test(msg);
}

export const Route = createFileRoute("/chat")({
  head: () => ({ meta: [{ title: "Nutrition Guru — ThaliVibe AI" }, { name: "description", content: "Chat with the Nutrition Guru — instant Indian-food advice, healthier swaps and meal guidance." }] }),
  component: Chat,
});

type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "Is biryani okay for weight loss?",
  "Healthy swap for white rice in a thali?",
  "How much protein in 3 idlis with sambar?",
  "Is jalebi diabetic-friendly?",
];

function Chat() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  useEffect(() => { if (!loading && !user) navigate({ to: "/auth" }); }, [loading, user, navigate]);

  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [messages]);

  const send = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || streaming) return;
    const userMsg: Msg = { role: "user", content };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    setStreaming(true);

    try {
      const apiKey = (GEMINI_API_KEY || (import.meta.env.VITE_GEMINI_API_KEY as string | undefined))?.trim();
      if (!apiKey) throw new Error("Missing Gemini API key. Set VITE_GEMINI_API_KEY and restart dev server.");

      const genAI = new GoogleGenerativeAI(apiKey);
      let assistant = "";
      setMessages(m => [...m, { role: "assistant", content: "" }]);

      const history = messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

      let success = false;
      let lastErr: unknown;
      for (const modelName of GEMINI_MODELS) {
        for (const waitMs of [0, 400, 900, 1800, 3500]) {
          try {
            if (waitMs) await sleep(waitMs + Math.floor(Math.random() * 180));
            assistant = "";
            setMessages(m => m.map((msg, i) => i === m.length - 1 ? { ...msg, content: "" } : msg));

            const model = genAI.getGenerativeModel({ model: modelName }, { apiVersion: "v1" });
            const chat = model.startChat({ history });
            const stream = await chat.sendMessageStream(content);
            for await (const chunk of stream.stream) {
              const t = chunk.text();
              if (!t) continue;
              assistant += t;
              setMessages(m => m.map((msg, i) => i === m.length - 1 ? { ...msg, content: assistant } : msg));
            }
            success = true;
            lastErr = undefined;
            break;
          } catch (e) {
            lastErr = e;
            if (assistant) break;
            if (!isRetryableGeminiError(e) || waitMs === 3500) break;
          }
        }
        if (success) break;
      }
      if (!success) {
        if (lastErr instanceof Error) throw lastErr;
        throw new Error("Gemini is overloaded right now. Try again in a minute.");
      }

      // Persist
      if (user) {
        await supabase.from("chat_messages").insert([
          { user_id: user.id, role: "user", content },
          { user_id: user.id, role: "assistant", content: assistant },
        ]);
      }
    } catch (e: any) {
      setMessages(m => [...m, { role: "assistant", content: `⚠️ ${e.message ?? "Something went wrong."}` }]);
    } finally { setStreaming(false); }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 md:px-6 py-8 flex flex-col h-[calc(100vh-5rem)]">
      <div className="mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl gradient-thali flex items-center justify-center text-2xl shadow-neon ring-neon">🧘</div>
          <div>
            <h1 className="font-display text-2xl font-bold">Nutrition Guru</h1>
            <p className="text-xs text-muted-foreground">Your wise companion for Indian food questions</p>
          </div>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto rounded-3xl glass-strong neon-card p-4 md:p-6 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <div className="text-5xl animate-float">🪔</div>
            <h2 className="font-display text-2xl font-bold mt-4">Namaste! Ask me anything.</h2>
            <p className="text-muted-foreground text-sm mt-2 max-w-sm">Recipes, swaps, portions, "is this healthy?" — I've got you.</p>
            <div className="mt-6 grid sm:grid-cols-2 gap-2 w-full max-w-md">
              {SUGGESTIONS.map(s => (
                <button key={s} onClick={() => send(s)}
                  className="rounded-2xl glass neon-card neon-hover p-3 text-sm text-left flex items-start gap-2">
                  <Sparkles className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>{s}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((m, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                m.role === "user"
                  ? "gradient-thali text-primary-foreground rounded-br-sm"
                  : "bg-background/70 rounded-bl-sm neon-card"
              }`}>
                {m.role === "assistant" ? (
                  <div className="prose prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-strong:text-primary">
                    <ReactMarkdown>{m.content || "…"}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="text-sm">{m.content}</p>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <form onSubmit={e => { e.preventDefault(); send(); }} className="mt-4 flex gap-2">
        <input value={input} onChange={e => setInput(e.target.value)}
          placeholder="Ask the Guru…"
          className="flex-1 rounded-full glass-strong px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
        <Button type="submit" disabled={streaming || !input.trim()}
          className="rounded-full gradient-thali text-primary-foreground px-5 shadow-glow">
          {streaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </form>
    </div>
  );
}
