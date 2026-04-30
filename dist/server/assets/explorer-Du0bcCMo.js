import { r as reactExports, U as jsxRuntimeExports } from "./worker-entry-BsFGzuUV.js";
import { i as useQuery } from "./index-dRu1u4dR.js";
import { c as createLucideIcon, p as Search, s as supabase } from "./router-VTFSZxCk.js";
import { I as Input } from "./input-kh3xJVkz.js";
import { T as Tabs, a as TabsList, b as TabsTrigger } from "./tabs-DkOf0uGo.js";
import { m as motion } from "./proxy-CUGNCDoG.js";
import "node:events";
import "node:async_hooks";
import "node:stream/web";
import "node:stream";
const __iconNode = [
  [
    "path",
    {
      d: "M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z",
      key: "sc7q7i"
    }
  ]
];
const Funnel = createLucideIcon("funnel", __iconNode);
function Explorer() {
  const [q, setQ] = reactExports.useState("");
  const [region, setRegion] = reactExports.useState("All");
  const [category, setCategory] = reactExports.useState("All");
  const [dietary, setDietary] = reactExports.useState("All");
  const {
    data: dishes = [],
    isLoading
  } = useQuery({
    queryKey: ["dishes"],
    queryFn: async () => {
      const {
        data,
        error
      } = await supabase.from("dishes").select("*").order("name");
      if (error) throw error;
      return data;
    }
  });
  const regions = reactExports.useMemo(() => ["All", ...Array.from(new Set(dishes.map((d) => d.region)))], [dishes]);
  const categories = reactExports.useMemo(() => ["All", ...Array.from(new Set(dishes.map((d) => d.category)))], [dishes]);
  const dietaries = ["All", "Vegan", "Vegetarian", "Non-Vegetarian"];
  const filtered = dishes.filter((d) => (q === "" || d.name.toLowerCase().includes(q.toLowerCase()) || d.region.toLowerCase().includes(q.toLowerCase())) && (region === "All" || d.region === region) && (category === "All" || d.category === category) && (dietary === "All" || d.dietary === dietary));
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-7xl px-4 md:px-8 py-8 md:py-12", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(motion.div, { initial: {
      opacity: 0,
      y: 20
    }, animate: {
      opacity: 1,
      y: 0
    }, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "font-display text-4xl md:text-5xl font-bold", children: [
        "The ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "gradient-text", children: "Dish Explorer" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground mt-2", children: "An atlas of authentic Indian dishes — every macro accounted for." })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-6 rounded-3xl glass-strong neon-card p-4 md:p-5 space-y-4 shadow-soft", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: q, onChange: (e) => setQ(e.target.value), placeholder: "Search dishes, regions…", className: "pl-11 rounded-full bg-background/70 border-0 h-12" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid md:grid-cols-3 gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(FilterRow, { label: "Dietary", value: dietary, setValue: setDietary, options: dietaries }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(FilterRow, { label: "Category", value: category, setValue: setCategory, options: categories }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(FilterRow, { label: "Region", value: region, setValue: setRegion, options: regions })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 text-sm text-muted-foreground flex items-center gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Funnel, { className: "h-3.5 w-3.5" }),
      " ",
      filtered.length,
      " dish",
      filtered.length !== 1 && "es"
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4", children: [
      isLoading && Array.from({
        length: 8
      }).map((_, i) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "aspect-[4/5] rounded-3xl bg-muted/40 animate-pulse" }, i)),
      filtered.map((d, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs(motion.article, { initial: {
        opacity: 0,
        y: 20
      }, animate: {
        opacity: 1,
        y: 0
      }, transition: {
        delay: Math.min(i * 0.03, 0.5)
      }, className: "rounded-3xl glass-strong neon-card neon-hover p-5 group relative overflow-hidden", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute -top-16 -right-16 w-44 h-44 rounded-full gradient-thali blur-3xl opacity-15 group-hover:opacity-25 transition-opacity" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-5xl", children: d.emoji ?? "🍛" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-full ${d.dietary === "Vegan" ? "bg-cardamom/15 text-cardamom" : d.dietary === "Vegetarian" ? "bg-accent/15 text-accent" : "bg-spice/15 text-spice"}`, children: d.dietary === "Non-Vegetarian" ? "Non-Veg" : d.dietary })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "mt-4 font-display text-lg font-bold leading-tight", children: d.name }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-muted-foreground mt-0.5", children: [
          d.region,
          " · ",
          d.category
        ] }),
        d.description && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-2 text-xs text-muted-foreground line-clamp-2", children: d.description }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 grid grid-cols-3 gap-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(NutBadge, { label: "kcal", value: d.calories, primary: true }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(NutBadge, { label: "protein", value: `${Math.round(d.protein_g)}g` }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(NutBadge, { label: "fiber", value: `${Math.round(d.fiber_g)}g` })
        ] }),
        d.serving_size && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2 text-[10px] text-muted-foreground", children: [
          "per ",
          d.serving_size
        ] })
      ] }, d.id))
    ] }),
    filtered.length === 0 && !isLoading && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center py-20", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-5xl", children: "🔍" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-3 font-display text-xl", children: "No dishes match those filters." })
    ] })
  ] });
}
function FilterRow({
  label,
  value,
  setValue,
  options
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] uppercase tracking-wider font-bold text-muted-foreground mb-1.5", children: label }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Tabs, { value, onValueChange: setValue, children: /* @__PURE__ */ jsxRuntimeExports.jsx(TabsList, { className: "bg-background/50 rounded-full p-1 h-auto flex-wrap", children: options.slice(0, 6).map((o) => /* @__PURE__ */ jsxRuntimeExports.jsx(TabsTrigger, { value: o, className: "rounded-full text-xs data-[state=active]:gradient-thali data-[state=active]:text-primary-foreground", children: o }, o)) }) })
  ] });
}
function NutBadge({
  label,
  value,
  primary
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `rounded-xl px-2 py-1.5 text-center ${primary ? "gradient-thali text-primary-foreground" : "bg-secondary/40"}`, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-display font-bold text-sm", children: value }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[9px] uppercase tracking-wider opacity-80", children: label })
  ] });
}
export {
  Explorer as component
};
