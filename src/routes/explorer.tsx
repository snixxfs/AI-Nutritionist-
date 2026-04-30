import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, Filter } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/explorer")({
  head: () => ({ meta: [{ title: "Dish Explorer — ThaliVibe AI" }, { name: "description", content: "Browse Indian dishes by region, category and dietary type. See calories, protein and fiber at a glance." }] }),
  component: Explorer,
});

interface Dish {
  id: string; name: string; region: string; category: string; dietary: string;
  description: string | null; calories: number; protein_g: number; carbs_g: number;
  fat_g: number; fiber_g: number; serving_size: string | null; emoji: string | null;
}

function Explorer() {
  const [qDraft, setQDraft] = useState("");
  const [q, setQ] = useState("");
  const [region, setRegion] = useState("All");
  const [category, setCategory] = useState("All");
  const [dietary, setDietary] = useState("All");

  const { data: dishes = [], isLoading } = useQuery({
    queryKey: ["dishes", q, region, category, dietary],
    placeholderData: (prev) => prev,
    queryFn: async () => {
      const query = q.trim();
      let qb = supabase.from("dishes").select("*").order("name").limit(200);
      if (query) {
        const safe = query.replaceAll(",", " ").replaceAll("(", " ").replaceAll(")", " ");
        qb = qb.or(`name.ilike.%${safe}%,region.ilike.%${safe}%`);
      }
      if (region !== "All") qb = qb.eq("region", region);
      if (category !== "All") qb = qb.eq("category", category);
      if (dietary !== "All") qb = qb.eq("dietary", dietary);
      const { data, error } = await qb;
      if (error) throw error;
      return data as Dish[];
    },
  });

  useEffect(() => {
    const t = setTimeout(() => setQ(qDraft), 250);
    return () => clearTimeout(t);
  }, [qDraft]);

  const regions = useMemo(() => ["All", ...Array.from(new Set(dishes.map(d => d.region)))], [dishes]);
  const categories = useMemo(() => ["All", ...Array.from(new Set(dishes.map(d => d.category)))], [dishes]);
  const dietaries = ["All", "Vegan", "Vegetarian", "Non-Vegetarian"];

  const filtered = dishes;

  return (
    <div className="mx-auto max-w-7xl px-4 md:px-8 py-8 md:py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-4xl md:text-5xl font-bold">
          The <span className="gradient-text">Dish Explorer</span>
        </h1>
        <p className="text-muted-foreground mt-2">An atlas of authentic Indian dishes — every macro accounted for.</p>
      </motion.div>

      {/* Search & filters */}
      <div className="mt-6 rounded-3xl glass-strong neon-card p-4 md:p-5 space-y-4 shadow-soft">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input value={qDraft} onChange={e => setQDraft(e.target.value)} placeholder="Search dishes, regions…"
            className="pl-11 rounded-full bg-background/70 border-0 h-12" />
        </div>

        <div className="grid md:grid-cols-3 gap-3">
          <FilterRow label="Dietary" value={dietary} setValue={setDietary} options={dietaries} />
          <FilterRow label="Category" value={category} setValue={setCategory} options={categories} />
          <FilterRow label="Region" value={region} setValue={setRegion} options={regions} />
        </div>
      </div>

      <div className="mt-4 text-sm text-muted-foreground flex items-center gap-2">
        <Filter className="h-3.5 w-3.5" /> {filtered.length} dish{filtered.length !== 1 && "es"}
      </div>

      {/* Bento grid */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {isLoading && Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-[4/5] rounded-3xl bg-muted/40 animate-pulse" />
        ))}
        {filtered.map((d, i) => (
          <motion.article key={d.id}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.03, 0.5) }}
            className="rounded-3xl glass-strong neon-card neon-hover p-5 group relative overflow-hidden">
            <div className="absolute -top-16 -right-16 w-44 h-44 rounded-full gradient-thali blur-3xl opacity-15 group-hover:opacity-25 transition-opacity" />
            <div className="flex items-start justify-between">
              <div className="text-5xl">{d.emoji ?? "🍛"}</div>
              <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-full ${
                d.dietary === "Vegan" ? "bg-cardamom/15 text-cardamom" :
                d.dietary === "Vegetarian" ? "bg-accent/15 text-accent" :
                "bg-spice/15 text-spice"
              }`}>{d.dietary === "Non-Vegetarian" ? "Non-Veg" : d.dietary}</span>
            </div>
            <h3 className="mt-4 font-display text-lg font-bold leading-tight">{d.name}</h3>
            <div className="text-xs text-muted-foreground mt-0.5">{d.region} · {d.category}</div>
            {d.description && <p className="mt-2 text-xs text-muted-foreground line-clamp-2">{d.description}</p>}

            <div className="mt-4 grid grid-cols-3 gap-1.5">
              <NutBadge label="kcal" value={d.calories} primary />
              <NutBadge label="protein" value={`${Math.round(d.protein_g)}g`} />
              <NutBadge label="fiber" value={`${Math.round(d.fiber_g)}g`} />
            </div>
            {d.serving_size && <div className="mt-2 text-[10px] text-muted-foreground">per {d.serving_size}</div>}
          </motion.article>
        ))}
      </div>

      {filtered.length === 0 && !isLoading && (
        <div className="text-center py-20">
          <div className="text-5xl">🔍</div>
          <p className="mt-3 font-display text-xl">No dishes match those filters.</p>
        </div>
      )}
    </div>
  );
}

function FilterRow({ label, value, setValue, options }: { label: string; value: string; setValue: (v: string) => void; options: string[] }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wider font-bold text-muted-foreground mb-1.5">{label}</div>
      <Tabs value={value} onValueChange={setValue}>
        <TabsList className="bg-background/50 rounded-full p-1 h-auto flex-wrap">
          {options.slice(0, 6).map(o => (
            <TabsTrigger key={o} value={o} className="rounded-full text-xs data-[state=active]:gradient-thali data-[state=active]:text-primary-foreground">
              {o}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  );
}

function NutBadge({ label, value, primary }: { label: string; value: string | number; primary?: boolean }) {
  return (
    <div className={`rounded-xl px-2 py-1.5 text-center ${primary ? "gradient-thali text-primary-foreground" : "bg-secondary/40"}`}>
      <div className="font-display font-bold text-sm">{value}</div>
      <div className="text-[9px] uppercase tracking-wider opacity-80">{label}</div>
    </div>
  );
}
