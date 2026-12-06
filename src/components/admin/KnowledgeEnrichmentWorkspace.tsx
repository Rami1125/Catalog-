import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  CheckCircle2,
  CheckSquare,
  ExternalLink,
  FileSearch,
  Filter,
  Globe,
  Layers,
  Loader2,
  Package,
  Play,
  RefreshCw,
  Save,
  Search,
  ShieldAlert,
  Sparkles,
  Square,
  Truck,
  Weight,
  Wrench,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalPromptAndPastePanel } from "@/components/admin/ExternalPromptAndPastePanel";
import { NoaAiPreviewCard } from "@/components/admin/NoaAiPreviewCard";
import {
  computeCategoryMetrics,
  computeProductMetrics,
  SABAN_CATALOG_CACHE_KEY,
  type GapType,
} from "@/lib/enrichment-metrics";
import type { Product } from "@/lib/sku";
import type { ProductFiveStepEnrichment } from "@/types/enrichment";

interface KnowledgeEnrichmentWorkspaceProps {
  initialProducts: Product[];
  initialSource: string;
}

type QueueStatus = "idle" | "running" | "ready" | "saved" | "error";

interface RowEnrichmentState {
  status: QueueStatus;
  result?: ProductFiveStepEnrichment;
  editedWeightKg?: number;
  editedText?: string;
  editedImageUrl?: string;
  editedVideoUrl?: string;
  error?: string;
  savedAt?: string;
}

type WorkspaceTab = "external" | "internal_ai";
type QuickGapFilter = "all" | GapType | "ready_to_save";

function persistCatalogCache(products: Product[], source: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      SABAN_CATALOG_CACHE_KEY,
      JSON.stringify({
        updatedAt: new Date().toISOString(),
        source,
        count: products.length,
        products,
      }),
    );
    window.dispatchEvent(
      new CustomEvent("saban:catalog:updated", { detail: { count: products.length } }),
    );
  } catch {
    // Ignore storage quota restrictions cleanly
  }
}

export function KnowledgeEnrichmentWorkspace({
  initialProducts,
  initialSource,
}: KnowledgeEnrichmentWorkspaceProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [dataSource, setDataSource] = useState<string>(initialSource);
  const [isRefreshingCatalog, setIsRefreshingCatalog] = useState(false);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>("external");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("הכל");
  const [gapFilter, setGapFilter] = useState<QuickGapFilter>("all");
  const [selectedSku, setSelectedSku] = useState<string>(initialProducts[0]?.sku || "");
  const [checkedSkus, setCheckedSkus] = useState<Record<string, boolean>>({});
  const [updatedBy, setUpdatedBy] = useState<string>("ראמי מסארווה");

  const [rowStates, setRowStates] = useState<Record<string, RowEnrichmentState>>({});
  const [batchProgress, setBatchProgress] = useState<{
    running: boolean;
    completed: number;
    total: number;
    currentSku: string;
  }>({ running: false, completed: 0, total: 0, currentSku: "" });
  const batchAbortRef = useRef<boolean>(false);
  const [savingAll, setSavingAll] = useState<boolean>(false);

  useEffect(() => {
    persistCatalogCache(products, dataSource);
  }, [products, dataSource]);

  const handleRefreshCatalog = useCallback(async () => {
    setIsRefreshingCatalog(true);
    try {
      const mod = await import("@/lib/lobby.functions");
      const res = await mod.refreshLobbyCatalog();
      if (res?.products?.length) {
        setProducts(res.products);
        setDataSource(res.source);
        persistCatalogCache(res.products, res.source);
        toast.success(
          `הקטלוג רוענן ממילון_לוגסטי (${res.products.length.toLocaleString()} מוצרים)`,
        );
      }
    } catch {
      toast.error("לא ניתן היה לרענן את הקטלוג מגליון מילון_לוגסטי");
    } finally {
      setIsRefreshingCatalog(false);
    }
  }, []);

  // Pre-compute live metrics per SKU across the entire catalog
  const productMetricsMap = useMemo(() => {
    const map = new Map<string, ReturnType<typeof computeProductMetrics>>();
    for (const p of products) {
      map.set(p.sku, computeProductMetrics(p, products));
    }
    return map;
  }, [products]);

  const categorySummary = useMemo(() => computeCategoryMetrics(products, products), [products]);

  const activeCategoryStats = useMemo(() => {
    if (selectedCategory === "הכל") return categorySummary.overall;
    return (
      categorySummary.byCategory.find((c) => c.category === selectedCategory) ||
      categorySummary.overall
    );
  }, [categorySummary, selectedCategory]);

  const readyCount = useMemo(
    () => Object.values(rowStates).filter((r) => r.status === "ready").length,
    [rowStates],
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategory !== "הכל" && (p.category || "כללי").trim() !== selectedCategory) {
        return false;
      }
      const m = productMetricsMap.get(p.sku);
      if (gapFilter === "ready_to_save") {
        if (rowStates[p.sku]?.status !== "ready") return false;
      } else if (gapFilter !== "all" && m) {
        if (!m.missingGaps.includes(gapFilter)) return false;
      }
      if (!q) return true;
      const hay =
        `${p.sku} ${p.name} ${p.category} ${p.slangKeywords || ""} ${p.techSpec || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [products, productMetricsMap, searchQuery, selectedCategory, gapFilter, rowStates]);

  const incompleteFilteredProducts = useMemo(() => {
    return filteredProducts.filter((p) => {
      const m = productMetricsMap.get(p.sku);
      return !m || m.score < 90 || m.missingGaps.length > 0;
    });
  }, [filteredProducts, productMetricsMap]);

  const selectedCheckedProducts = useMemo(
    () => products.filter((p) => checkedSkus[p.sku]),
    [products, checkedSkus],
  );

  const activeProduct = useMemo(
    () => products.find((p) => p.sku === selectedSku) || filteredProducts[0] || products[0],
    [products, filteredProducts, selectedSku],
  );

  const activeRowState = activeProduct ? rowStates[activeProduct.sku] : undefined;

  const selectBatchOfIncomplete = (limit: 20 | 30) => {
    const chosen = incompleteFilteredProducts.slice(0, limit);
    if (chosen.length === 0) {
      toast.info("אין פריטים חסרים בסינון הנוכחי.");
      return;
    }
    const nextMap: Record<string, boolean> = {};
    for (const p of chosen) {
      nextMap[p.sku] = true;
    }
    setCheckedSkus(nextMap);
    toast.success(`סומנו ${chosen.length} פריטים חסרים מהסינון הנוכחי.`);
  };

  // Unified real-time write-back to מילון_לוגסטי + instant metrics & SABAN_CATALOG_DATA_V1 update
  const saveDirectToSheet = useCallback(
    async (payload: {
      sku: string;
      weightKg: number;
      enrichedText: string;
      complementarySkus: string[];
      imageUrl: string;
      videoUrl: string;
    }): Promise<boolean> => {
      const cleanText = payload.enrichedText.trim();
      if (!cleanText) {
        toast.error("אין טקסט מועשר לשמירה");
        return false;
      }

      try {
        const res = await fetch("/api/sheets-sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            action: "enrich_product_5steps",
            sku: payload.sku,
            weightKg: payload.weightKg,
            enrichedText: cleanText,
            complementarySkus: payload.complementarySkus,
            ...(payload.imageUrl.trim() ? { imageUrl: payload.imageUrl.trim() } : {}),
            ...(payload.videoUrl.trim() ? { videoUrl: payload.videoUrl.trim() } : {}),
            updatedBy: updatedBy.trim() || "ראמי מסארווה",
          }),
        });

        const data = (await res.json()) as {
          success?: boolean;
          error?: string;
        };

        if (!res.ok || !data.success) {
          toast.error(`שמירת מק״ט ${payload.sku} נכשלה: ${data.error || res.status}`);
          return false;
        }

        const nowLabel = new Date().toLocaleTimeString("he-IL");
        setRowStates((prev) => {
          const existing = prev[payload.sku];
          if (!existing) {
            return {
              ...prev,
              [payload.sku]: { status: "saved", savedAt: nowLabel },
            };
          }
          return {
            ...prev,
            [payload.sku]: {
              ...existing,
              status: "saved",
              savedAt: nowLabel,
            },
          };
        });

        const splitParts = cleanText.split(/\|\s*מידע טכני\s*:/i);
        const newSlang = (splitParts[0] || "").trim();
        const newTech = splitParts.slice(1).join(" | ").trim();

        setProducts((prev) =>
          prev.map((p) =>
            p.sku === payload.sku
              ? {
                  ...p,
                  ...(payload.weightKg > 0
                    ? { unitWeightKg: payload.weightKg, unitWeight: `${payload.weightKg} ק״ג` }
                    : {}),
                  ...(newSlang ? { slangKeywords: newSlang } : {}),
                  ...(newTech ? { techSpec: newTech } : {}),
                  ...(payload.imageUrl.trim()
                    ? { image: payload.imageUrl.trim(), hasRealImage: true }
                    : {}),
                  ...(payload.videoUrl.trim()
                    ? { videoUrl: payload.videoUrl.trim(), mediaUrl: payload.videoUrl.trim() }
                    : {}),
                }
              : p,
          ),
        );

        toast.success(`מק״ט ${payload.sku} נשמר בזמן אמת ל-מילון_לוגסטי`);
        return true;
      } catch {
        toast.error(`שגיאת רשת בשמירת מק״ט ${payload.sku}`);
        return false;
      }
    },
    [updatedBy],
  );

  const enrichSingleSku = useCallback(
    async (sku: string): Promise<{ ok: boolean; rateLimited?: boolean }> => {
      setRowStates((prev) => {
        const existing = prev[sku];
        const { error: _ignoredError, ...rest } = existing || {};
        return {
          ...prev,
          [sku]: { ...rest, status: "running" },
        };
      });

      try {
        const res = await fetch("/api/enrich-product", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ sku }),
        });

        const data = (await res.json()) as {
          success?: boolean;
          error?: string;
          code?: string;
          enrichment?: ProductFiveStepEnrichment;
        };

        if (!res.ok || !data.success || !data.enrichment) {
          const errMsg = data.error || `שגיאת שרת (${res.status})`;
          const rateLimited = res.status === 429 || data.code === "RESOURCE_EXHAUSTED";
          setRowStates((prev) => ({
            ...prev,
            [sku]: { ...prev[sku], status: "error", error: errMsg },
          }));
          return { ok: false, rateLimited };
        }

        const enrichment = data.enrichment;
        const currentProd = products.find((p) => p.sku === sku);
        setRowStates((prev) => ({
          ...prev,
          [sku]: {
            status: "ready",
            result: enrichment,
            editedWeightKg: enrichment.weightKg,
            editedText: enrichment.enrichedText,
            editedImageUrl: currentProd?.hasRealImage && currentProd.image ? currentProd.image : "",
            editedVideoUrl: currentProd?.videoUrl || currentProd?.mediaUrl || "",
          },
        }));
        return { ok: true };
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : "תקלת תקשורת בהעשרת הנתונים";
        setRowStates((prev) => ({
          ...prev,
          [sku]: { ...prev[sku], status: "error", error: errMsg },
        }));
        return { ok: false };
      }
    },
    [products],
  );

  const saveRowStateToSheet = useCallback(
    async (sku: string): Promise<boolean> => {
      const state = rowStates[sku];
      if (!state?.result) return false;
      return saveDirectToSheet({
        sku,
        weightKg:
          typeof state.editedWeightKg === "number" && Number.isFinite(state.editedWeightKg)
            ? state.editedWeightKg
            : state.result.weightKg,
        enrichedText: state.editedText ?? state.result.enrichedText,
        complementarySkus: state.result.complementarySkus,
        imageUrl: state.editedImageUrl || "",
        videoUrl: state.editedVideoUrl || "",
      });
    },
    [rowStates, saveDirectToSheet],
  );

  const runBatch = useCallback(
    async (count: 5 | 15 | 50) => {
      if (batchProgress.running) return;
      const candidates = filteredProducts
        .filter((p) => {
          const st = rowStates[p.sku]?.status;
          return st !== "ready" && st !== "saved";
        })
        .slice(0, count);

      if (candidates.length === 0) {
        toast.info("אין פריטים ממתינים בסינון הנוכחי להרצת אצווה.");
        return;
      }

      batchAbortRef.current = false;
      setBatchProgress({
        running: true,
        completed: 0,
        total: candidates.length,
        currentSku: candidates[0]?.sku || "",
      });

      let okCount = 0;
      for (let i = 0; i < candidates.length; i++) {
        if (batchAbortRef.current) {
          toast.info(`האצווה נעצרה לאחר ${i} פריטים.`);
          break;
        }
        const item = candidates[i]!;
        setSelectedSku(item.sku);
        setBatchProgress({
          running: true,
          completed: i,
          total: candidates.length,
          currentSku: item.sku,
        });

        const result = await enrichSingleSku(item.sku);
        if (result.ok) okCount++;

        setBatchProgress({
          running: true,
          completed: i + 1,
          total: candidates.length,
          currentSku: item.sku,
        });

        if (result.rateLimited) {
          batchAbortRef.current = true;
          toast.error("האצווה נעצרה אוטומטית: מכסת Gemini API מוצתה (429).");
          break;
        }

        if (i < candidates.length - 1 && !batchAbortRef.current) {
          await new Promise((r) => setTimeout(r, 2200));
        }
      }

      setBatchProgress({ running: false, completed: 0, total: 0, currentSku: "" });
      if (!batchAbortRef.current) {
        toast.success(
          `האצווה הושלמה: ${okCount} מתוך ${candidates.length} מוצרים הועשרו ומוכנים לשמירה.`,
        );
      }
    },
    [batchProgress.running, filteredProducts, rowStates, enrichSingleSku],
  );

  const handleSaveAllReady = useCallback(async () => {
    const readySkus = Object.entries(rowStates)
      .filter(([, st]) => st.status === "ready")
      .map(([sku]) => sku);

    if (readySkus.length === 0) return;
    setSavingAll(true);
    let savedOk = 0;
    for (const sku of readySkus) {
      const ok = await saveRowStateToSheet(sku);
      if (ok) savedOk++;
    }
    setSavingAll(false);
    toast.success(`נשמרו ${savedOk} מתוך ${readySkus.length} מוצרים ל-מילון_לוגסטי`);
  }, [rowStates, saveRowStateToSheet]);

  return (
    <div dir="rtl" className="min-h-screen bg-[#f8fafc] text-[#0f172a] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#0f172a] text-white border-b border-slate-800 px-4 py-3">
        <div className="mx-auto max-w-7xl flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5"
            >
              <ArrowRight className="size-4" />
              <span>חזרה לקטלוג</span>
            </Link>
            <div>
              <h1 className="text-sm sm:text-base font-black flex items-center gap-2">
                <Sparkles className="size-4 text-[#f59e0b]" />
                <span>העשרת ידע 5 שלבים — מילון_לוגסטי (זמן אמת)</span>
              </h1>
              <p className="text-[11px] text-slate-400">
                ח. סבן חומרי בניין (1994) בע״מ • מדד מקצועיות מוצר, תצוגת נועה AI ומחולל חיפוש
                והדבקה לגליון
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5">
              <span className="text-[11px] text-slate-400">מעדכן:</span>
              <input
                type="text"
                value={updatedBy}
                onChange={(e) => setUpdatedBy(e.target.value)}
                className="bg-transparent text-xs font-bold text-white w-28 focus:outline-none"
                aria-label="שם המעדכן"
              />
            </div>

            <button
              type="button"
              onClick={() => void handleRefreshCatalog()}
              disabled={isRefreshingCatalog}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw
                className={`size-3.5 ${isRefreshingCatalog ? "animate-spin text-[#f59e0b]" : ""}`}
              />
              <span>סנכרן מילון_לוגסטי ({dataSource === "fallback" ? "גיבוי" : "חי"})</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-5 space-y-5 flex-1">
        {/* 1. Real-Time Product & Category Metrics Banner */}
        <section className="grid grid-cols-2 sm:grid-cols-6 gap-3">
          <div className="rounded-2xl bg-[#0f172a] text-white p-3.5">
            <span className="text-[11px] font-bold text-slate-300 block">
              מדד מקצועיות ממוצע ({activeCategoryStats.category})
            </span>
            <strong className="text-2xl font-black text-[#f59e0b] tabular-nums block mt-0.5">
              {activeCategoryStats.avgScore}%
            </strong>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-3.5">
            <span className="text-[11px] font-bold text-emerald-700 block">מדד הצלחת העשרה</span>
            <strong className="text-2xl font-black text-[#047857] tabular-nums block mt-0.5">
              {activeCategoryStats.enrichmentSuccessRate}%
            </strong>
            <span className="text-[10px] text-slate-500">
              {activeCategoryStats.enrichedSuccessCount} / {activeCategoryStats.totalSkus} תקינים
            </span>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-3.5">
            <span className="text-[11px] font-bold text-amber-700 block">חסר משקל (0 ק״ג)</span>
            <strong className="text-xl font-black text-amber-600 tabular-nums block mt-0.5">
              {activeCategoryStats.missingWeight.toLocaleString()}
            </strong>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-3.5">
            <span className="text-[11px] font-bold text-rose-700 block">חסר יישום / מפרט</span>
            <strong className="text-xl font-black text-rose-600 tabular-nums block mt-0.5">
              {activeCategoryStats.missingApplication.toLocaleString()} /{" "}
              {activeCategoryStats.missingSpec.toLocaleString()}
            </strong>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-3.5">
            <span className="text-[11px] font-bold text-slate-600 block">חסר סלנג / ערבית</span>
            <strong className="text-xl font-black text-slate-900 tabular-nums block mt-0.5">
              {activeCategoryStats.missingSlang.toLocaleString()}
            </strong>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-3.5">
            <span className="text-[11px] font-bold text-slate-600 block">חסרה תמונה / סרטון</span>
            <strong className="text-xl font-black text-slate-900 tabular-nums block mt-0.5">
              {activeCategoryStats.missingImage.toLocaleString()} /{" "}
              {activeCategoryStats.missingVideo.toLocaleString()}
            </strong>
          </div>
        </section>

        {/* Real-Time Category Metrics Strip */}
        <section className="rounded-3xl bg-white border border-slate-200 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="text-xs font-black text-[#0f172a] flex items-center gap-1.5">
              <BarChart3 className="size-4 text-[#047857]" />
              <span>מדדי קטגוריה בזמן אמת ({categorySummary.byCategory.length} קטגוריות)</span>
            </h2>
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => selectBatchOfIncomplete(20)}
                className="min-h-[34px] px-3 py-1 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <CheckSquare className="size-3.5 text-[#f59e0b]" />
                <span>בחר 20 פריטים חסרים</span>
              </button>
              <button
                type="button"
                onClick={() => selectBatchOfIncomplete(30)}
                className="min-h-[34px] px-3 py-1 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <CheckSquare className="size-3.5 text-[#f59e0b]" />
                <span>בחר 30 פריטים חסרים</span>
              </button>
              {selectedCheckedProducts.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCheckedSkus({})}
                  className="min-h-[34px] px-3 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer"
                >
                  נקה בחירה ({selectedCheckedProducts.length})
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedCategory("הכל")}
              className={`shrink-0 rounded-2xl border px-3 py-2 text-right transition-colors cursor-pointer ${
                selectedCategory === "הכל"
                  ? "bg-[#0f172a] text-white border-[#0f172a]"
                  : "bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100"
              }`}
            >
              <span className="text-xs font-black block">
                כל הקטלוג ({categorySummary.overall.totalSkus})
              </span>
              <span className="text-[10px] opacity-80 tabular-nums">
                ציון {categorySummary.overall.avgScore}% · הצלחה{" "}
                {categorySummary.overall.enrichmentSuccessRate}%
              </span>
            </button>

            {categorySummary.byCategory.map((cat) => (
              <button
                key={cat.category}
                type="button"
                onClick={() => setSelectedCategory(cat.category)}
                className={`shrink-0 rounded-2xl border px-3 py-2 text-right transition-colors cursor-pointer ${
                  selectedCategory === cat.category
                    ? "bg-[#047857] text-white border-[#047857]"
                    : "bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <span className="text-xs font-black block">
                  {cat.category} ({cat.totalSkus})
                </span>
                <span className="text-[10px] opacity-85 tabular-nums">
                  מקצועיות {cat.avgScore}% · חסר משקל: {cat.missingWeight}
                </span>
              </button>
            ))}
          </div>

          {/* Search & Gap Filter Bar */}
          <div className="flex flex-col md:flex-row gap-2.5 pt-2 border-t border-slate-100">
            <div className="relative flex-1">
              <Search className="size-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="חפש מק״ט, שם רשמי, סלנג או מילת חיפוש בערבית..."
                className="w-full h-10 pr-9 pl-3 rounded-xl border border-slate-200 bg-[#f8fafc] text-xs focus:outline-none focus:ring-2 focus:ring-[#047857]"
              />
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <Filter className="size-3.5 text-slate-400 ml-1" />
              {(
                [
                  { id: "all", label: "הכל" },
                  { id: "weight", label: "חסר משקל" },
                  { id: "application", label: "חסר שיטת יישום" },
                  { id: "slang", label: "חסר סלנג/ערבית" },
                  { id: "spec", label: "חסר מפרט טכני" },
                  { id: "image", label: "חסרה תמונה" },
                  { id: "video", label: "חסר סרטון" },
                  { id: "ready_to_save", label: `מוכנים לשמירה (${readyCount})` },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setGapFilter(pill.id)}
                  className={`min-h-[32px] px-2.5 py-1 rounded-xl text-[11px] font-bold cursor-pointer ${
                    gapFilter === pill.id
                      ? "bg-[#f59e0b] text-[#0f172a]"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Mode Switcher: External Prompt + Paste vs Internal Gemini Runner */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setActiveTab("external")}
            className={`min-h-[44px] px-4 py-2 rounded-2xl text-xs font-black flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === "external"
                ? "bg-[#0f172a] text-[#f59e0b]"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <FileSearch className="size-4" />
            <span>פקודות חיפוש חיצוניות + הדבקת ממצאים (20 / 30 פריטים)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("internal_ai")}
            className={`min-h-[44px] px-4 py-2 rounded-2xl text-xs font-black flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === "internal_ai"
                ? "bg-[#047857] text-white"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Sparkles className="size-4" />
            <span>מנוע AI פנימי (5 שלבים) + השוואת Diff</span>
          </button>
        </div>

        {/* Active Top Workflow Panel */}
        {activeTab === "external" ? (
          <ExternalPromptAndPastePanel
            selectedProducts={selectedCheckedProducts}
            filteredIncompleteProducts={incompleteFilteredProducts}
            catalog={products}
            onSaveDirect={saveDirectToSheet}
          />
        ) : (
          <section className="rounded-3xl bg-white border border-slate-200 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-black text-[#0f172a]">
                  הרצת אצווה אוטומטית בתוך Gemini Studio (Google Search Grounding)
                </h2>
                <p className="text-xs text-slate-500">
                  מריץ 5 שלבים בזמן אמת מול קטלוג מילון_לוגסטי עם השהיית הגנה מפני חריגת מכסה.
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {!batchProgress.running ? (
                  ([5, 15, 50] as const).map((batchSize) => (
                    <button
                      key={batchSize}
                      type="button"
                      onClick={() => void runBatch(batchSize)}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="size-3.5 text-[#f59e0b]" />
                      <span>הרץ אצווה ({batchSize})</span>
                    </button>
                  ))
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      batchAbortRef.current = true;
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Square className="size-3.5" />
                    <span>
                      עצור אצווה ({batchProgress.completed}/{batchProgress.total})
                    </span>
                  </button>
                )}

                {readyCount > 0 && (
                  <button
                    type="button"
                    onClick={() => void handleSaveAllReady()}
                    disabled={savingAll}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#047857] hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    {savingAll ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Save className="size-3.5" />
                    )}
                    <span>שמור מוכנים ({readyCount})</span>
                  </button>
                )}
              </div>
            </div>

            {batchProgress.running && (
              <div className="rounded-2xl bg-slate-900 text-white p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold flex items-center gap-2">
                    <Loader2 className="size-4 animate-spin text-[#f59e0b]" />
                    <span>מעבד מק״ט {batchProgress.currentSku}...</span>
                  </span>
                  <span className="font-mono tabular-nums">
                    {batchProgress.completed} / {batchProgress.total}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-[#f59e0b] transition-all duration-300"
                    style={{
                      width: `${
                        batchProgress.total > 0
                          ? Math.round((batchProgress.completed / batchProgress.total) * 100)
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            )}
          </section>
        )}

        {/* Split Workspace: Live Product List + Inspector & Noa AI Preview */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Product List (5 cols) */}
          <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <span className="text-xs font-black text-slate-800">
                מוצרים מסוננים ({filteredProducts.length.toLocaleString()})
              </span>
              <span className="text-[11px] text-slate-500">
                {selectedCheckedProducts.length} מסומנים לפקודה
              </span>
            </div>

            <div className="max-h-[75vh] overflow-y-auto divide-y divide-slate-100">
              {filteredProducts.slice(0, 120).map((product) => {
                const st = rowStates[product.sku];
                const m = productMetricsMap.get(product.sku);
                const isSelected = activeProduct?.sku === product.sku;
                const isChecked = Boolean(checkedSkus[product.sku]);
                const score = m?.score ?? 0;

                return (
                  <div
                    key={product.sku}
                    onClick={() => setSelectedSku(product.sku)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") setSelectedSku(product.sku);
                    }}
                    className={`p-3.5 transition-colors cursor-pointer space-y-2 ${
                      isSelected
                        ? "bg-emerald-50/70 border-r-4 border-[#047857]"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            e.stopPropagation();
                            setCheckedSkus((prev) => ({
                              ...prev,
                              [product.sku]: !prev[product.sku],
                            }));
                          }}
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`סמן מק״ט ${product.sku}`}
                          className="mt-1 size-4 accent-[#047857] cursor-pointer"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-mono text-xs font-black text-[#0f172a] bg-slate-100 px-2 py-0.5 rounded-md">
                              {product.sku}
                            </span>
                            <span className="text-[11px] font-semibold text-slate-500">
                              {product.category}
                            </span>
                            <span
                              className={`text-[11px] font-black px-2 py-0.5 rounded-md tabular-nums ${
                                score >= 80
                                  ? "bg-emerald-100 text-emerald-800"
                                  : score >= 50
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-rose-100 text-rose-800"
                              }`}
                            >
                              {score}%
                            </span>
                          </div>
                          <p className="text-sm font-bold text-slate-900 mt-1 line-clamp-2">
                            {product.name}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedSku(product.sku);
                          void enrichSingleSku(product.sku);
                        }}
                        disabled={st?.status === "running"}
                        className="shrink-0 min-h-[32px] px-2.5 py-1 rounded-xl bg-[#0f172a] hover:bg-slate-800 disabled:opacity-50 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        {st?.status === "running" ? (
                          <Loader2 className="size-3 animate-spin text-[#f59e0b]" />
                        ) : (
                          <Sparkles className="size-3 text-[#f59e0b]" />
                        )}
                        <span>AI</span>
                      </button>
                    </div>

                    {/* Gap micro-badges */}
                    <div className="flex items-center gap-1.5 flex-wrap text-[10px]">
                      <span
                        className={`px-1.5 py-0.5 rounded font-bold ${
                          m?.flags.hasWeight
                            ? "bg-slate-100 text-slate-700"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {m?.flags.hasWeight ? `${product.unitWeightKg} ק״ג` : "חסר משקל"}
                      </span>
                      {!m?.flags.hasApplication && (
                        <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 font-bold">
                          חסר יישום
                        </span>
                      )}
                      {(!m?.flags.hasHebrewSlang || !m?.flags.hasArabicKeywords) && (
                        <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 font-bold">
                          חסר סלנג/ערבית
                        </span>
                      )}
                      {!m?.flags.hasImage && (
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">
                          חסרה תמונה
                        </span>
                      )}
                      {!m?.flags.hasVideo && (
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">
                          חסר סרטון
                        </span>
                      )}
                      {st?.status === "saved" && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white font-bold">
                          נשמר ({st.savedAt})
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Inspector: Noa AI Live Preview + 5-Step AI Diff (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {activeProduct ? (
              <>
                <NoaAiPreviewCard
                  product={activeProduct}
                  catalog={products}
                  onSaveDirect={saveDirectToSheet}
                  onSelectSku={setSelectedSku}
                />

                {/* Optional 5-Step AI Result & Diff Cards if enriched via Gemini */}
                {activeRowState?.status === "error" && (
                  <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-2.5 text-xs text-rose-800">
                    <AlertTriangle className="size-4 shrink-0 mt-0.5 text-rose-600" />
                    <div>
                      <p className="font-bold">
                        שגיאת מנוע AI פנימי (המשך עם מחולל פקודת החיפוש למעלה)
                      </p>
                      <p className="mt-0.5">{activeRowState.error}</p>
                    </div>
                  </div>
                )}

                {activeRowState?.result && (
                  <div className="rounded-3xl bg-white border border-slate-200 p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2 flex-wrap border-b border-slate-100 pb-3">
                      <h3 className="text-sm font-black text-[#047857] flex items-center gap-1.5">
                        <CheckCircle2 className="size-4" />
                        <span>תוצאת מנוע 5 השלבים (Gemini + Google Search)</span>
                      </h3>
                      <button
                        type="button"
                        onClick={() => void saveRowStateToSheet(activeProduct.sku)}
                        className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#047857] hover:bg-emerald-800 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                      >
                        <Save className="size-3.5" />
                        <span>שמור תוצאת AI ל-מילון_לוגסטי</span>
                      </button>
                    </div>

                    {/* Step 1-5 Compact Cards */}
                    <div className="space-y-3 text-xs">
                      <div className="rounded-2xl border border-slate-200 p-3.5 space-y-2">
                        <h4 className="font-black text-[#0f172a]">
                          שלב 1 — זיהוי, סלנג וערבית (
                          {activeRowState.result.step1Identity.manufacturer})
                        </h4>
                        <div className="flex flex-wrap gap-1.5">
                          {activeRowState.result.step1Identity.hebrewSlang.map((s) => (
                            <span
                              key={s}
                              className="px-2 py-0.5 rounded bg-slate-100 font-semibold"
                            >
                              {s}
                            </span>
                          ))}
                          {activeRowState.result.step1Identity.arabicKeywords.map((ar) => (
                            <span
                              key={ar}
                              className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-900 font-bold"
                            >
                              {ar}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-slate-200 p-3.5 space-y-2">
                        <h4 className="font-black text-[#0f172a] flex items-center gap-1.5">
                          <BookOpenCheck className="size-4 text-[#047857]" />
                          <span>שלב 2 — תקן, כיסוי ודף יצרן</span>
                        </h4>
                        <p>
                          <strong>תקן:</strong>{" "}
                          {activeRowState.result.step2Technical.israeliStandard} ·{" "}
                          <strong>סיווג:</strong>{" "}
                          {activeRowState.result.step2Technical.gradeClass || "—"} ·{" "}
                          <strong>כיסוי:</strong>{" "}
                          {activeRowState.result.step2Technical.coverageRate || "—"}
                        </p>
                        {activeRowState.result.step2Technical.manufacturerUrl && (
                          <a
                            href={activeRowState.result.step2Technical.manufacturerUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-bold text-[#047857] hover:underline"
                          >
                            <Globe className="size-3.5" />
                            <span>קישור מאומת לדף היצרן</span>
                            <ExternalLink className="size-3" />
                          </a>
                        )}
                      </div>

                      <div className="rounded-2xl border border-slate-200 p-3.5 space-y-1.5">
                        <h4 className="font-black text-[#0f172a] flex items-center gap-1.5">
                          <Truck className="size-4 text-[#f59e0b]" />
                          <span>שלב 3 — משקל יח׳ ושיבוץ 5 טון</span>
                        </h4>
                        <p className="font-bold flex items-center gap-1.5">
                          <Weight className="size-3.5 text-[#047857]" />
                          <span>{activeRowState.result.step3Logistics.weightKg} ק״ג</span> ·{" "}
                          <span className="text-amber-800">
                            {activeRowState.result.step3Logistics.fiveTonTruckRule}
                          </span>
                        </p>
                      </div>

                      <div className="rounded-2xl border border-slate-200 p-3.5 space-y-2">
                        <h4 className="font-black text-[#0f172a] flex items-center gap-1.5">
                          <Wrench className="size-4 text-[#047857]" />
                          <span>שלב 4 — יישום, אזהרות וחובה_לפני</span>
                        </h4>
                        <p>{activeRowState.result.step4Application.surfacePrep.join(" -> ")}</p>
                        {activeRowState.result.step4Application.criticalWarnings.length > 0 && (
                          <p className="text-rose-800 bg-rose-50 rounded-lg p-2 font-semibold flex items-center gap-1">
                            <ShieldAlert className="size-3.5 shrink-0" />
                            <span>
                              {activeRowState.result.step4Application.criticalWarnings.join(" | ")}
                            </span>
                          </p>
                        )}
                      </div>

                      <div className="rounded-2xl border border-slate-200 p-3.5 space-y-2">
                        <h4 className="font-black text-[#0f172a] flex items-center gap-1.5">
                          <Layers className="size-4 text-[#047857]" />
                          <span>שלב 5 — משלימים מאומתים מתוך מילון_לוגסטי</span>
                        </h4>
                        <div className="flex flex-wrap gap-1.5">
                          {activeRowState.result.step5Complementary.matchedFromCatalog.map((c) => (
                            <span
                              key={c.sku}
                              className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 font-bold text-[#047857]"
                            >
                              {c.formattedTag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-3xl bg-white border border-slate-200 p-12 text-center space-y-2">
                <Package className="size-10 text-slate-300 mx-auto" />
                <p className="text-sm font-bold text-slate-600">אין מוצרים להצגה בסינון הנוכחי</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
