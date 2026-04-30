import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Upload, Loader2, History, Trash2, Sparkles, X } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "sonner";
import { GoogleGenerativeAI } from "@google/generative-ai";

const GEMINI_API_KEY = "AIzaSyBYVRRQBhywNEOSzlp6hiN5HPXhcpzJb5E";
const GEMINI_MODELS = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"] as const;

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function isRetryableGeminiError(e: unknown) {
  const msg = e instanceof Error ? e.message : String(e);
  return /(\[503\s*\]|\b503\b|high demand|overloaded|try again later|\[429\s*\]|\b429\b)/i.test(msg);
}

export const Route = createFileRoute("/scan")({
  head: () => ({ 
    meta: [
      { title: "Magic Mirror — Scan a Thali" }, 
      { name: "description", content: "Upload a thali photo and let AI identify every dish." }
    ] 
  }),
  component: ScanPage,
});

interface ThaliDish {
  name: string; portion_grams: number; calories: number;
  protein_g: number; carbs_g: number; fat_g: number; fiber_g: number;
}
interface ThaliResult {
  thali_name: string; region: string; dishes: ThaliDish[];
  total_calories: number; total_protein_g: number; total_carbs_g: number;
  total_fat_g: number; total_fiber_g: number; notes: string;
}

function ScanPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<ThaliResult | null>(null);
  const qc = useQueryClient();

  useEffect(() => {
    if (!authLoading && !user) navigate({ to: "/auth" });
  }, [authLoading, user, navigate]);

  const history = useQuery({
    queryKey: ["thali-history", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("thali_analyses")
        .select("*").order("created_at", { ascending: false }).limit(20);
      if (error) throw error;
      return data;
    },
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("thali_analyses").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["thali-history"] }); toast.success("Removed"); },
  });

  const onFile = (file: File) => {
    if (!file.type.startsWith("image/")) { toast.error("Please upload an image"); return; }
    if (file.size > 8 * 1024 * 1024) { toast.error("Image must be under 8MB"); return; }
    const reader = new FileReader();
    reader.onload = () => { setPreviewUrl(reader.result as string); setResult(null); };
    reader.readAsDataURL(file);
  };

  const analyze = async () => {
    if (!previewUrl || !user) return;
    setAnalyzing(true);
    try {
      const apiKey = (GEMINI_API_KEY || (import.meta.env.VITE_GEMINI_API_KEY as string | undefined))?.trim();
      if (!apiKey) {
        toast.error("Missing Gemini API key. Set VITE_GEMINI_API_KEY and restart dev server.");
        return;
      }

      // 1. Upload to storage
      const blob = await (await fetch(previewUrl)).blob();
      const path = `${user.id}/${Date.now()}.jpg`;
      const { error: upErr } = await supabase.storage.from("images").upload(path, blob, { contentType: blob.type });
      if (upErr) throw upErr;

      const genAI = new GoogleGenerativeAI(apiKey);
      const base64Data = previewUrl.split(",")[1];
      const prompt = `Analyze this Indian Thali. Identify every dish and estimate calories/macros. Return ONLY raw JSON: { "thali_name": "string", "region": "string", "dishes": [{"name": "string", "portion_grams": number, "calories": number, "protein_g": number, "carbs_g": number, "fat_g": number, "fiber_g": number}], "total_calories": number, "total_protein_g": number, "total_carbs_g": number, "total_fat_g": number, "total_fiber_g": number, "notes": "string" }`;
      const payload = [prompt, { inlineData: { data: base64Data, mimeType: "image/jpeg" } }] as const;

      let aiText: string | undefined;
      for (const modelName of GEMINI_MODELS) {
        let lastErr: unknown;
        for (const waitMs of [0, 400, 900, 1800, 3500]) {
          try {
            if (waitMs) await sleep(waitMs + Math.floor(Math.random() * 180));
            const model = genAI.getGenerativeModel({ model: modelName }, { apiVersion: "v1" });
            const aiResult = await model.generateContent(payload as any);
            aiText = aiResult.response.text();
            lastErr = undefined;
            break;
          } catch (e) {
            lastErr = e;
            if (!isRetryableGeminiError(e) || waitMs === 3500) break;
          }
        }
        if (aiText) break;
        if (lastErr && !isRetryableGeminiError(lastErr)) throw lastErr;
      }
      if (!aiText) throw new Error("Gemini is overloaded right now. Try again in a minute.");

      const text = aiText.replace(/```json|```/g, "").trim();
      const r = JSON.parse(text) as ThaliResult;
      setResult(r);

      // 3. Save to DB
      const { error: dbErr } = await supabase.from("thali_analyses").insert([{
        user_id: user.id,
        thali_name: r.thali_name, region: r.region,
        image_url: path, dishes: r.dishes,
        total_calories: r.total_calories, total_protein_g: r.total_protein_g,
        total_carbs_g: r.total_carbs_g, total_fat_g: r.total_fat_g,
        total_fiber_g: r.total_fiber_g, notes: r.notes,
      }]);
      if (dbErr) throw dbErr;

      qc.invalidateQueries({ queryKey: ["thali-history"] });
      toast.success("Thali analyzed!");
    } catch (e: any) {
      console.error("Gemini Error:", e);
      toast.error(e.message ?? "Analysis failed. Check your API key and Project permissions.");
    } finally { setAnalyzing(false); }
  };

  const reset = () => { setPreviewUrl(null); setResult(null); };

  return (
    <div className="mx-auto max-w-6xl px-4 md:px-8 py-8 md:py-12">
      <div className="flex items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-4xl md:text-5xl font-bold">
            <span className="gradient-text">Magic Mirror</span>
          </h1>
          <p className="text-muted-foreground mt-1">Drop a thali photo. We'll do the maths.</p>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" className="rounded-full glass">
              <History className="h-4 w-4 mr-2" /> History
            </Button>
          </SheetTrigger>
          <SheetContent className="w-full sm:max-w-md overflow-y-auto">
            <SheetHeader><SheetTitle className="font-display text-2xl">Your scans</SheetTitle></SheetHeader>
            <div className="mt-6 space-y-3">
              <AnimatePresence>
                {history.data?.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-8">No scans yet.</p>
                )}
                {history.data?.map((h: any) => (
                  <motion.div key={h.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="rounded-2xl glass neon-card p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-display font-bold">{h.thali_name}</div>
                        <div className="text-xs text-muted-foreground">{new Date(h.created_at).toLocaleDateString()}</div>
                      </div>
                      <button onClick={() => del.mutate(h.id)} className="text-muted-foreground hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="rounded-3xl glass-strong neon-card p-6 shadow-soft">
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && onFile(e.target.files[0])} />
          {!previewUrl ? (
            <div onClick={() => fileRef.current?.click()} className="aspect-square rounded-2xl border-2 border-dashed ring-neon neon-hover flex flex-col items-center justify-center gap-4 cursor-pointer bg-background/40">
              <Camera className="h-10 w-10 text-muted-foreground" />
              <p className="font-display font-bold">Click to upload Thali</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative aspect-square rounded-2xl overflow-hidden">
                <img src={previewUrl} className="w-full h-full object-cover" />
                {analyzing && (
                  <div className="absolute inset-0 bg-background/60 flex flex-col items-center justify-center">
                    <Loader2 className="animate-spin h-10 w-10 text-primary" />
                    <p className="mt-2 font-bold">Analyzing Thali...</p>
                  </div>
                )}
              </div>
              <Button onClick={analyze} disabled={analyzing} className="w-full rounded-full gradient-thali text-white py-6 shadow-neon ring-neon">
                <Sparkles className="mr-2 h-5 w-5" /> Analyze with AI
              </Button>
            </div>
          )}
        </div>

        {result && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl glass-strong neon-card p-6 shadow-xl">
            <h2 className="text-3xl font-bold font-display">{result.thali_name}</h2>
            <p className="text-accent font-semibold">{result.region}</p>
            
            <div className="grid grid-cols-4 gap-2 mt-6">
              <Macro label="Kcal" value={result.total_calories.toString()} />
              <Macro label="Protein" value={Math.round(result.total_protein_g) + "g"} />
              <Macro label="Carbs" value={Math.round(result.total_carbs_g) + "g"} />
              <Macro label="Fat" value={Math.round(result.total_fat_g) + "g"} />
            </div>

            <div className="mt-8 space-y-2">
              <h3 className="font-bold">Breakdown:</h3>
              {result.dishes.map((d, i) => (
                <div key={i} className="p-3 bg-secondary/20 rounded-xl flex justify-between items-center">
                  <span>{d.name}</span>
                  <span className="font-bold text-primary">{d.calories} kcal</span>
                </div>
              ))}
            </div>
            {result.notes && <p className="mt-4 p-3 bg-accent/10 rounded-lg text-sm italic">"{result.notes}"</p>}
          </motion.div>
        )}
      </div>
    </div>
  );
}

function Macro({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-background/60 p-3 text-center border border-white/10 neon-hover">
      <div className="text-lg font-bold font-display">{value}</div>
      <div className="text-[10px] uppercase tracking-tighter text-muted-foreground">{label}</div>
    </div>
  );
}
