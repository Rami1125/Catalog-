import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  ExternalLink,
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
import { useCallback, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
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
  error?: string;
  savedAt?: string;
}

type QuickGapFilter =
  "all" | "missing_weight" | "missing_tech" | "category_other" | "ready_to_save";

function getCurrentCombinedText(p: Product): string {
  const parts = [p.slangKeywords || "", p.techSpec ? `מידע טכני: ${p.techSpec}` : ""].filter(
    Boolean,
  );
  return parts.join(" | ").trim();
}

export function KnowledgeEnrichmentWorkspace({
  initialProducts,
  initialSource,
}: KnowledgeEnrichmentWorkspaceProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [dataSource, setDataSource] = useState<string>(initialSource);
  const [isRefreshingCatalog, setIsRefreshingCatalog] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("הכל");
  const [gapFilter, setGapFilter] = useState<QuickGapFilter>("all");
  const [selectedSku, setSelectedSku] = useState<string>(initialProducts[0]?.sku || "");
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

  const handleRefreshCatalog = useCallback(async () => {
    setIsRefreshingCatalog(true);
    try {
      const mod = await import("@/lib/lobby.functions");
      const res = await mod.refreshLobbyCatalog();
      if (res?.products?.length) {
        setProducts(res.products);
        setDataSource(res.source);
        toast.success(`הקטלוג רוענן (${res.products.length.toLocaleString()} מוצרים)`);
      }
    } catch {
      toast.error("לא ניתן היה לרענן את הקטלוג מגליון מילון_לוגסטי");
    } finally {
      setIsRefreshingCatalog(false);
    }
  }, []);

  const stats = useMemo(() => {
    let missingWeight = 0;
    let missingTech = 0;
    let categoryOther = 0;
    for (const p of products) {
      if (!p.unitWeightKg || p.unitWeightKg <= 0) missingWeight++;
      if (!p.techSpec || p.techSpec.trim().length < 15) missingTech++;
      if ((p.category || "").trim() === "אחר" || (p.category || "").trim() === "כללי") {
        categoryOther++;
      }
    }
    const readyCount = Object.values(rowStates).filter((r) => r.status === "ready").length;
    const savedCount = Object.values(rowStates).filter((r) => r.status === "saved").length;
    return {
      total: products.length,
      missingWeight,
      missingTech,
      categoryOther,
      readyCount,
      savedCount,
    };
  }, [products, rowStates]);

  const categories = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      const c = (p.category || "כללי").trim();
      map.set(c, (map.get(c) || 0) + 1);
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategory !== "הכל" && (p.category || "כללי").trim() !== selectedCategory) {
        return false;
      }
      if (gapFilter === "missing_weight" && p.unitWeightKg && p.unitWeightKg > 0) {
        return false;
      }
      if (gapFilter === "missing_tech" && p.techSpec && p.techSpec.trim().length >= 15) {
        return false;
      }
      if (
        gapFilter === "category_other" &&
        (p.category || "").trim() !== "אחר" &&
        (p.category || "").trim() !== "כללי"
      ) {
        return false;
      }
      if (gapFilter === "ready_to_save" && rowStates[p.sku]?.status !== "ready") {
        return false;
      }
      if (!q) return true;
      const hay = `${p.sku} ${p.name} ${p.category} ${p.slangKeywords || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [products, searchQuery, selectedCategory, gapFilter, rowStates]);

  const activeProduct = useMemo(
    () => products.find((p) => p.sku === selectedSku) || filteredProducts[0] || products[0],
    [products, filteredProducts, selectedSku],
  );

  const activeRowState = activeProduct ? rowStates[activeProduct.sku] : undefined;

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
        setRowStates((prev) => ({
          ...prev,
          [sku]: {
            status: "ready",
            result: enrichment,
            editedWeightKg: enrichment.weightKg,
            editedText: enrichment.enrichedText,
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
    [],
  );

  const saveSingleSkuToSheet = useCallback(
    async (sku: string): Promise<boolean> => {
      const state = rowStates[sku];
      if (!state?.result) return false;

      const weightToSave =
        typeof state.editedWeightKg === "number" && Number.isFinite(state.editedWeightKg)
          ? state.editedWeightKg
          : state.result.weightKg;
      const textToSave = (state.editedText ?? state.result.enrichedText).trim();

      if (!textToSave) {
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
            sku,
            weightKg: weightToSave,
            enrichedText: textToSave,
            complementarySkus: state.result.complementarySkus,
            updatedBy: updatedBy.trim() || "ראמי מסארווה",
          }),
        });

        const data = (await res.json()) as {
          success?: boolean;
          syncedToSheet?: boolean;
          error?: string;
        };

        if (!res.ok || !data.success) {
          toast.error(`שמירת מק״ט ${sku} נכשלה: ${data.error || res.status}`);
          return false;
        }

        const nowLabel = new Date().toLocaleTimeString("he-IL");
        setRowStates((prev) => ({
          ...prev,
          [sku]: {
            ...prev[sku]!,
            status: "saved",
            savedAt: nowLabel,
          },
        }));

        // Update local product state so list reflects saved weight/text immediately
        const splitParts = textToSave.split(/\|\s*מידע טכני\s*:/i);
        const newSlang = (splitParts[0] || "").trim();
        const newTech = splitParts.slice(1).join(" | ").trim();
        setProducts((prev) =>
          prev.map((p) =>
            p.sku === sku
              ? {
                  ...p,
                  ...(weightToSave > 0
                    ? { unitWeightKg: weightToSave, unitWeight: `${weightToSave} ק״ג` }
                    : {}),
                  ...(newSlang ? { slangKeywords: newSlang } : {}),
                  ...(newTech ? { techSpec: newTech } : {}),
                }
              : p,
          ),
        );

        toast.success(`מק״ט ${sku} נשמר ב-מילון_לוגסטי`);
        return true;
      } catch {
        toast.error(`שגיאת רשת בשמירת מק״ט ${sku}`);
        return false;
      }
    },
    [rowStates, updatedBy],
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

        // Respect rate-limits cleanly between calls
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
      const ok = await saveSingleSkuToSheet(sku);
      if (ok) savedOk++;
    }
    setSavingAll(false);
    toast.success(`נשמרו ${savedOk} מתוך ${readySkus.length} מוצרים ל-מילון_לוגסטי`);
  }, [rowStates, saveSingleSkuToSheet]);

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
                <span>העשרת ידע 5 שלבים — מילון_לוגסטי</span>
              </h1>
              <p className="text-[11px] text-slate-400">
                ח. סבן חומרי בניין (1994) בע״מ • חיפוש תקנים ויצרנים + השלמת משקלים ומק״טים חיים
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
              <span>רענן גליון ({dataSource === "fallback" ? "גיבוי" : "חי"})</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-5 space-y-5 flex-1">
        {/* KPI & Batch Control Strip */}
        <section className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="rounded-2xl bg-white border border-slate-200 p-3.5">
            <p className="text-[11px] font-bold text-slate-500">סה״כ פריטים במילון</p>
            <p className="text-xl font-black text-[#0f172a] tabular-nums mt-0.5">
              {stats.total.toLocaleString()}
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-3.5">
            <p className="text-[11px] font-bold text-amber-700">משקל 0 ק״ג / חסר</p>
            <p className="text-xl font-black text-amber-600 tabular-nums mt-0.5">
              {stats.missingWeight.toLocaleString()}
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-3.5">
            <p className="text-[11px] font-bold text-rose-700">חסר מפרט טכני</p>
            <p className="text-xl font-black text-rose-600 tabular-nums mt-0.5">
              {stats.missingTech.toLocaleString()}
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-3.5">
            <p className="text-[11px] font-bold text-emerald-700">מוכנים לשמירה</p>
            <p className="text-xl font-black text-[#047857] tabular-nums mt-0.5">
              {stats.readyCount.toLocaleString()}
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-3.5">
            <p className="text-[11px] font-bold text-slate-500">נשמרו בסשן</p>
            <p className="text-xl font-black text-[#0f172a] tabular-nums mt-0.5">
              {stats.savedCount.toLocaleString()}
            </p>
          </div>
        </section>

        {/* Filter + Controlled Batch Controls */}
        <section className="rounded-3xl bg-white border border-slate-200 p-4 space-y-3">
          <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
            <div className="flex flex-1 gap-2 flex-wrap">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="size-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="חפש מק״ט או שם מוצר (למשל 10701, מלט, טיט)..."
                  className="w-full h-11 pr-9 pl-3 rounded-xl border border-slate-200 bg-[#f8fafc] text-sm focus:outline-none focus:ring-2 focus:ring-[#047857]"
                />
              </div>

              <div className="flex items-center gap-1.5">
                <Filter className="size-4 text-slate-400 shrink-0" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="h-11 px-3 rounded-xl border border-slate-200 bg-[#f8fafc] text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#047857]"
                  aria-label="סינון לפי קטגוריה"
                >
                  <option value="הכל">כל הקטגוריות ({products.length})</option>
                  {categories.map((cat) => (
                    <option key={cat.name} value={cat.name}>
                      {cat.name} ({cat.count})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Batch Action Buttons */}
            <div className="flex items-center gap-2 flex-wrap">
              {!batchProgress.running ? (
                <>
                  {([5, 15, 50] as const).map((batchSize) => (
                    <button
                      key={batchSize}
                      type="button"
                      onClick={() => void runBatch(batchSize)}
                      className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="size-3.5 text-[#f59e0b]" />
                      <span>הרץ אצווה ({batchSize} פריטים)</span>
                    </button>
                  ))}
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    batchAbortRef.current = true;
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Square className="size-3.5" />
                  <span>
                    עצור אצווה ({batchProgress.completed}/{batchProgress.total})
                  </span>
                </button>
              )}

              {stats.readyCount > 0 && (
                <button
                  type="button"
                  onClick={() => void handleSaveAllReady()}
                  disabled={savingAll}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#047857] hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  {savingAll ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Save className="size-3.5" />
                  )}
                  <span>שמור את כל המוכנים ({stats.readyCount})</span>
                </button>
              )}
            </div>
          </div>

          {/* Quick Gap Filters */}
          <div className="flex items-center gap-2 flex-wrap pt-1 border-t border-slate-100">
            {(
              [
                { id: "all", label: `הכל (${products.length})` },
                { id: "missing_weight", label: `חסר משקל = 0 (${stats.missingWeight})` },
                { id: "missing_tech", label: `חסר מפרט טכני (${stats.missingTech})` },
                { id: "category_other", label: `קטגוריה "אחר" / כללי (${stats.categoryOther})` },
                { id: "ready_to_save", label: `מוכנים לשמירה (${stats.readyCount})` },
              ] as const
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setGapFilter(pill.id)}
                className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  gapFilter === pill.id
                    ? "bg-[#f59e0b] text-[#0f172a]"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          {batchProgress.running && (
            <div className="rounded-2xl bg-slate-900 text-white p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold flex items-center gap-2">
                  <Loader2 className="size-4 animate-spin text-[#f59e0b]" />
                  <span>מעבד מק״ט {batchProgress.currentSku} עם חיפוש תקנים בגוגל...</span>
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

        {/* Main Split View: Catalog Rows + 5-Step Diff Preview */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left/Right List (4 cols) */}
          <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <span className="text-xs font-black text-slate-800">
                מוצרים מסוננים ({filteredProducts.length.toLocaleString()})
              </span>
              <span className="text-[11px] text-slate-500">בחר מוצר לתצוגת השוואה</span>
            </div>

            <div className="max-h-[72vh] overflow-y-auto divide-y divide-slate-100">
              {filteredProducts.slice(0, 120).map((product) => {
                const st = rowStates[product.sku];
                const isSelected = activeProduct?.sku === product.sku;
                const hasZeroWeight = !product.unitWeightKg || product.unitWeightKg <= 0;
                const hasTech = Boolean(product.techSpec && product.techSpec.trim().length >= 15);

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
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-black text-[#0f172a] bg-slate-100 px-2 py-0.5 rounded-md">
                            {product.sku}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-500">
                            {product.category}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-slate-900 mt-1 line-clamp-2">
                          {product.name}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedSku(product.sku);
                          void enrichSingleSku(product.sku);
                        }}
                        disabled={st?.status === "running"}
                        className="shrink-0 min-h-[34px] px-2.5 py-1 rounded-xl bg-[#0f172a] hover:bg-slate-800 disabled:opacity-50 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        {st?.status === "running" ? (
                          <Loader2 className="size-3 animate-spin text-[#f59e0b]" />
                        ) : (
                          <Sparkles className="size-3 text-[#f59e0b]" />
                        )}
                        <span>{st?.result ? "הרץ שוב" : "העשר"}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap text-[11px]">
                      <span
                        className={`px-2 py-0.5 rounded-md font-bold tabular-nums ${
                          hasZeroWeight
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        משקל: {product.unitWeightKg ? `${product.unitWeightKg} ק״ג` : "0 ק״ג"}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md font-bold ${
                          hasTech ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {hasTech ? "קיים מפרט" : "חסר מידע טכני"}
                      </span>

                      {st?.status === "ready" && (
                        <span className="px-2 py-0.5 rounded-md bg-[#047857] text-white font-bold">
                          מוכן לשמירה
                        </span>
                      )}
                      {st?.status === "saved" && (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-700 text-white font-bold">
                          נשמר ({st.savedAt})
                        </span>
                      )}
                      {st?.status === "error" && (
                        <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white font-bold">
                          שגיאה
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

              {filteredProducts.length > 120 && (
                <div className="p-3 text-center text-xs text-slate-500">
                  מוצגים 120 הראשונים מתוך {filteredProducts.length.toLocaleString()} תואמים — צמצם
                  חיפוש למיקוד.
                </div>
              )}
            </div>
          </div>

          {/* Side-by-Side Diff & 5-Step Inspector (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {activeProduct ? (
              <div className="rounded-3xl bg-white border border-slate-200 p-5 space-y-5">
                {/* Inspector Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-black bg-[#0f172a] text-[#f59e0b] px-2.5 py-1 rounded-lg">
                        מק״ט {activeProduct.sku}
                      </span>
                      <span className="text-xs font-bold text-slate-500">
                        {activeProduct.category} · {activeProduct.unitLabel}
                      </span>
                    </div>
                    <h2 className="text-lg font-black text-[#0f172a] mt-1.5">
                      {activeProduct.name}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap shrink-0">
                    <button
                      type="button"
                      onClick={() => void enrichSingleSku(activeProduct.sku)}
                      disabled={activeRowState?.status === "running"}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#f59e0b] hover:bg-amber-400 disabled:opacity-60 text-[#0f172a] text-xs font-black flex items-center gap-2 cursor-pointer"
                    >
                      {activeRowState?.status === "running" ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Sparkles className="size-4" />
                      )}
                      <span>
                        {activeRowState?.status === "running"
                          ? "מריץ 5 שלבים..."
                          : "הרץ מנוע 5 שלבים"}
                      </span>
                    </button>

                    {activeRowState?.result && (
                      <button
                        type="button"
                        onClick={() => void saveSingleSkuToSheet(activeProduct.sku)}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-[#047857] hover:bg-emerald-800 text-white text-xs font-black flex items-center gap-2 cursor-pointer"
                      >
                        <Save className="size-4" />
                        <span>
                          {activeRowState.status === "saved"
                            ? "שמור שוב ל-מילון_לוגסטי"
                            : "שמור ל-מילון_לוגסטי"}
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                {activeRowState?.status === "error" && (
                  <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-2.5 text-xs text-rose-800">
                    <AlertTriangle className="size-4 shrink-0 mt-0.5 text-rose-600" />
                    <div>
                      <p className="font-bold">אירעה שגיאה בהעשרת המק״ט</p>
                      <p className="mt-0.5">{activeRowState.error}</p>
                    </div>
                  </div>
                )}

                {/* Side-by-Side Diff View */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Current Sheet State */}
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-black text-slate-700">
                        מצב נוכחי ב-מילון_לוגסטי
                      </h3>
                      <span className="text-[11px] font-mono text-slate-500">קריאה בלבד</span>
                    </div>

                    <div className="rounded-xl bg-white border border-slate-200 p-3">
                      <span className="text-[11px] font-bold text-slate-500 block">
                        משקל יח׳ נוכחי (עמודה G)
                      </span>
                      <span className="text-base font-black text-slate-900 tabular-nums">
                        {activeProduct.unitWeightKg ?? 0} ק״ג
                      </span>
                    </div>

                    <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-1">
                      <span className="text-[11px] font-bold text-slate-500 block">
                        סלנג ומילות מפתח לנרמול AI (עמודה E)
                      </span>
                      <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap break-words">
                        {getCurrentCombinedText(activeProduct) || "— ריק בגליון —"}
                      </p>
                    </div>
                  </div>

                  {/* New 5-Step Diff Preview */}
                  <div className="rounded-2xl bg-emerald-50/40 border border-emerald-200 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-black text-[#047857]">
                        פלט מוצע לכתיבה (Diff 5 שלבים)
                      </h3>
                      {activeRowState?.status === "saved" && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#047857]">
                          <CheckCircle2 className="size-3.5" />
                          <span>סונכרן לגליון</span>
                        </span>
                      )}
                    </div>

                    {activeRowState?.result ? (
                      <>
                        <div className="rounded-xl bg-white border border-emerald-200 p-3 flex items-center justify-between gap-2">
                          <div>
                            <label
                              htmlFor="edited-weight-input"
                              className="text-[11px] font-bold text-slate-600 block"
                            >
                              משקל יח׳ חדש (ק״ג)
                            </label>
                            <input
                              id="edited-weight-input"
                              type="number"
                              step="0.1"
                              min="0"
                              value={
                                activeRowState.editedWeightKg ?? activeRowState.result.weightKg
                              }
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                setRowStates((prev) => ({
                                  ...prev,
                                  [activeProduct.sku]: {
                                    ...prev[activeProduct.sku]!,
                                    editedWeightKg: Number.isFinite(val) ? val : 0,
                                  },
                                }));
                              }}
                              className="mt-1 w-28 h-9 px-2.5 rounded-lg border border-slate-300 text-sm font-black text-[#0f172a] tabular-nums"
                            />
                          </div>
                          <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#f59e0b]/20 text-[#0f172a] tabular-nums">
                            {activeProduct.unitWeightKg ?? 0} →{" "}
                            {activeRowState.editedWeightKg ?? activeRowState.result.weightKg} ק״ג
                          </span>
                        </div>

                        <div className="rounded-xl bg-white border border-emerald-200 p-3 space-y-1.5">
                          <label
                            htmlFor="edited-enriched-text"
                            className="text-[11px] font-bold text-slate-600 block"
                          >
                            טקסט מועשר לכתיבה לעמודה E (ניתן לעריכה לפני שמירה)
                          </label>
                          <textarea
                            id="edited-enriched-text"
                            rows={6}
                            value={activeRowState.editedText ?? activeRowState.result.enrichedText}
                            onChange={(e) =>
                              setRowStates((prev) => ({
                                ...prev,
                                [activeProduct.sku]: {
                                  ...prev[activeProduct.sku]!,
                                  editedText: e.target.value,
                                },
                              }))
                            }
                            className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#047857]"
                          />
                        </div>
                      </>
                    ) : (
                      <div className="rounded-xl bg-white/80 border border-dashed border-emerald-300 p-6 text-center space-y-2">
                        <Sparkles className="size-7 text-[#f59e0b] mx-auto" />
                        <p className="text-xs font-bold text-slate-700">
                          לחץ על &quot;הרץ מנוע 5 שלבים&quot; להפקת תקנים, משקל אמיתי ומק״טים
                          משלימים מתוך מילון_לוגסטי.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Detailed 5-Step Structured Cards */}
                {activeRowState?.result && (
                  <div className="space-y-3 pt-2">
                    {/* Step 1 */}
                    <div className="rounded-2xl border border-slate-200 p-4 space-y-2.5">
                      <h4 className="text-xs font-black text-[#0f172a] flex items-center gap-2">
                        <span className="size-6 rounded-lg bg-[#0f172a] text-[#f59e0b] inline-flex items-center justify-center font-mono">
                          1
                        </span>
                        <span>שלב 1 — זיהוי מוצר ונרמול סלנג וערבית</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                        <div className="bg-slate-50 rounded-xl p-2.5">
                          <span className="text-slate-500 block text-[11px]">יצרן</span>
                          <strong className="text-slate-900">
                            {activeRowState.result.step1Identity.manufacturer}
                          </strong>
                        </div>
                        <div className="bg-slate-50 rounded-xl p-2.5">
                          <span className="text-slate-500 block text-[11px]">סדרה</span>
                          <strong className="text-slate-900">
                            {activeRowState.result.step1Identity.productLine || "—"}
                          </strong>
                        </div>
                        <div className="bg-slate-50 rounded-xl p-2.5">
                          <span className="text-slate-500 block text-[11px]">יחידת מידה</span>
                          <strong className="text-slate-900">
                            {activeRowState.result.step1Identity.unitOfMeasure}
                          </strong>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5 text-xs">
                        {activeRowState.result.step1Identity.hebrewSlang.map((s) => (
                          <span
                            key={s}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 font-semibold"
                          >
                            {s}
                          </span>
                        ))}
                        {activeRowState.result.step1Identity.arabicKeywords.map((ar) => (
                          <span
                            key={ar}
                            className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-bold"
                          >
                            {ar}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Step 2 */}
                    <div className="rounded-2xl border border-slate-200 p-4 space-y-2.5">
                      <h4 className="text-xs font-black text-[#0f172a] flex items-center gap-2">
                        <span className="size-6 rounded-lg bg-[#0f172a] text-[#f59e0b] inline-flex items-center justify-center font-mono">
                          2
                        </span>
                        <BookOpenCheck className="size-4 text-[#047857]" />
                        <span>שלב 2 — נתונים טכניים ותקנים (מאומת Google Search)</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div className="bg-slate-50 rounded-xl p-2.5">
                          <span className="text-slate-500 block text-[11px]">תקן ישראלי</span>
                          <strong className="text-slate-900">
                            {activeRowState.result.step2Technical.israeliStandard}
                          </strong>
                        </div>
                        <div className="bg-slate-50 rounded-xl p-2.5">
                          <span className="text-slate-500 block text-[11px]">
                            סיווג / דרגת חוזק
                          </span>
                          <strong className="text-slate-900">
                            {activeRowState.result.step2Technical.gradeClass || "—"}
                          </strong>
                        </div>
                        <div className="bg-slate-50 rounded-xl p-2.5">
                          <span className="text-slate-500 block text-[11px]">כושר כיסוי</span>
                          <strong className="text-slate-900">
                            {activeRowState.result.step2Technical.coverageRate || "—"}
                          </strong>
                        </div>
                        <div className="bg-slate-50 rounded-xl p-2.5">
                          <span className="text-slate-500 block text-[11px]">יחס ערבוב</span>
                          <strong className="text-slate-900">
                            {activeRowState.result.step2Technical.mixingRatio || "—"}
                          </strong>
                        </div>
                      </div>
                      {activeRowState.result.step2Technical.manufacturerUrl && (
                        <a
                          href={activeRowState.result.step2Technical.manufacturerUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#047857] hover:underline"
                        >
                          <Globe className="size-3.5" />
                          <span>קישור מאומת לדף היצרן / מפרט טכני</span>
                          <ExternalLink className="size-3" />
                        </a>
                      )}
                      {activeRowState.result.groundingSources.length > 0 && (
                        <div className="pt-1 flex flex-wrap gap-2">
                          {activeRowState.result.groundingSources.slice(0, 4).map((src) => (
                            <a
                              key={src.uri}
                              href={src.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 inline-flex items-center gap-1 max-w-[240px] truncate"
                            >
                              <ExternalLink className="size-3 shrink-0" />
                              <span className="truncate">{src.title}</span>
                            </a>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Step 3 */}
                    <div className="rounded-2xl border border-slate-200 p-4 space-y-2.5">
                      <h4 className="text-xs font-black text-[#0f172a] flex items-center gap-2">
                        <span className="size-6 rounded-lg bg-[#0f172a] text-[#f59e0b] inline-flex items-center justify-center font-mono">
                          3
                        </span>
                        <Truck className="size-4 text-[#f59e0b]" />
                        <span>שלב 3 — משקל יחידה ושיבוץ לוגיסטי (רף 5 טון: חכמת / עלי)</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                        <div className="bg-slate-50 rounded-xl p-2.5">
                          <span className="text-slate-500 block text-[11px]">משקל יחידה</span>
                          <strong className="text-slate-900 tabular-nums flex items-center gap-1">
                            <Weight className="size-3.5 text-[#047857]" />
                            {activeRowState.result.step3Logistics.weightKg} ק״ג
                          </strong>
                        </div>
                        <div className="bg-slate-50 rounded-xl p-2.5">
                          <span className="text-slate-500 block text-[11px]">יחידות במשטח</span>
                          <strong className="text-slate-900">
                            {activeRowState.result.step3Logistics.palletUnitsCount}
                          </strong>
                        </div>
                        <div className="bg-slate-50 rounded-xl p-2.5">
                          <span className="text-slate-500 block text-[11px]">סף מעבר ל-5 טון</span>
                          <strong className="text-slate-900 tabular-nums">
                            {activeRowState.result.step3Logistics.unitsToFiveTons
                              ? `${activeRowState.result.step3Logistics.unitsToFiveTons.toLocaleString()} יח׳`
                              : "—"}
                          </strong>
                        </div>
                      </div>
                      <p className="text-xs font-bold text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-3">
                        {activeRowState.result.step3Logistics.fiveTonTruckRule}
                      </p>
                    </div>

                    {/* Step 4 */}
                    <div className="rounded-2xl border border-slate-200 p-4 space-y-2.5">
                      <h4 className="text-xs font-black text-[#0f172a] flex items-center gap-2">
                        <span className="size-6 rounded-lg bg-[#0f172a] text-[#f59e0b] inline-flex items-center justify-center font-mono">
                          4
                        </span>
                        <Wrench className="size-4 text-[#047857]" />
                        <span>שלב 4 — שיטות יישום, הכנת תשתית ובטיחות (חובה_לפני)</span>
                      </h4>
                      {activeRowState.result.step4Application.surfacePrep.length > 0 && (
                        <ol className="list-decimal list-inside space-y-1 text-xs text-slate-800 bg-slate-50 rounded-xl p-3">
                          {activeRowState.result.step4Application.surfacePrep.map((step, i) => (
                            <li key={i}>{step}</li>
                          ))}
                        </ol>
                      )}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div className="bg-slate-50 rounded-xl p-2.5">
                          <span className="text-slate-500 block text-[11px]">פריימר ויחס מים</span>
                          <strong className="text-slate-900">
                            {activeRowState.result.step4Application.primerAndWaterRatio || "—"}
                          </strong>
                        </div>
                        <div className="bg-slate-50 rounded-xl p-2.5">
                          <span className="text-slate-500 block text-[11px]">ייבוש וזמן פתיחה</span>
                          <strong className="text-slate-900">
                            {activeRowState.result.step4Application.curingAndOpenTime || "—"}
                          </strong>
                        </div>
                      </div>
                      {activeRowState.result.step4Application.criticalWarnings.length > 0 && (
                        <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 space-y-1">
                          <span className="text-[11px] font-black text-rose-800 flex items-center gap-1">
                            <ShieldAlert className="size-3.5" />
                            <span>אזהרות בטיחות ותאימות חומרים</span>
                          </span>
                          <ul className="list-disc list-inside text-xs text-rose-900 space-y-0.5">
                            {activeRowState.result.step4Application.criticalWarnings.map((w, i) => (
                              <li key={i}>{w}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {activeRowState.result.step4Application.mandatoryPreSteps.length > 0 && (
                        <div className="space-y-1.5">
                          <span className="text-[11px] font-black text-slate-700 block">
                            חובה_לפני (בקרת איכות לפני יישום):
                          </span>
                          {activeRowState.result.step4Application.mandatoryPreSteps.map(
                            (pre, i) => (
                              <div
                                key={i}
                                className="rounded-xl bg-amber-50/70 border border-amber-200 p-2.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                              >
                                <strong className="text-slate-900">{pre.step}</strong>
                                <span className="text-amber-900 text-[11px]">
                                  סיכון בדילוג: {pre.riskIfSkipped}
                                </span>
                              </div>
                            ),
                          )}
                        </div>
                      )}
                    </div>

                    {/* Step 5 */}
                    <div className="rounded-2xl border border-slate-200 p-4 space-y-2.5">
                      <h4 className="text-xs font-black text-[#0f172a] flex items-center gap-2">
                        <span className="size-6 rounded-lg bg-[#0f172a] text-[#f59e0b] inline-flex items-center justify-center font-mono">
                          5
                        </span>
                        <Layers className="size-4 text-[#047857]" />
                        <span>שלב 5 — מוצרים משלימים ומק״טים מאומתים מתוך מילון_לוגסטי</span>
                      </h4>
                      {activeRowState.result.step5Complementary.matchedFromCatalog.length > 0 ? (
                        <div className="space-y-2">
                          {activeRowState.result.step5Complementary.matchedFromCatalog.map(
                            (comp) => (
                              <div
                                key={comp.sku}
                                className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                              >
                                <div>
                                  <span className="inline-block font-mono text-xs font-black text-[#047857]">
                                    {comp.formattedTag}
                                  </span>
                                  <p className="text-xs text-slate-700 mt-0.5">{comp.reason}</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setSelectedSku(comp.sku)}
                                  className="shrink-0 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-emerald-300 text-[#047857] hover:bg-emerald-100 cursor-pointer"
                                >
                                  פתח מק״ט {comp.sku}
                                </button>
                              </div>
                            ),
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500">
                          לא נמצאו מק״טים משלימים תואמים בגליון עבור פריט זה.
                        </p>
                      )}

                      {activeRowState.result.step5Complementary.missingCatalogNotes.length > 0 && (
                        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700 space-y-1">
                          <span className="font-bold block text-slate-600">
                            הערה על פריטים משלימים שחסרים במילון_לוגסטי:
                          </span>
                          <ul className="list-disc list-inside space-y-0.5">
                            {activeRowState.result.step5Complementary.missingCatalogNotes.map(
                              (note, i) => (
                                <li key={i}>{note}</li>
                              ),
                            )}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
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
