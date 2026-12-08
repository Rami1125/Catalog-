import {
  AlertTriangle,
  ArrowDownRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FileSearch,
  Loader2,
  Pin,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  buildExternalSearchPrompt,
  parseExternalEnrichmentOutput,
  type CategoryMetricsSummary,
  type GapType,
  type ParsedExternalItem,
  type SmartEnrichmentFilter,
} from "@/lib/enrichment-metrics";
import type { Product } from "@/lib/sku";

export type PanelGapFilter = SmartEnrichmentFilter;

interface CommandBlockState {
  id: string;
  title: string;
  categoryName: string;
  focusedGap: GapType | "all";
  targetProducts: Product[];
  targetFields: GapType[];
  customInstructions: string;
  promptText: string;
  pastedOutput: string;
  parsedItems: ParsedExternalItem[];
  savedSkus: Record<string, boolean>;
}

interface ExternalPromptAndPastePanelProps {
  activeCategory: string;
  activeGapFilter: PanelGapFilter;
  activeCategoryStats: CategoryMetricsSummary;
  selectedProducts: Product[];
  filteredIncompleteProducts: Product[];
  catalog: Product[];
  onSelectGapFilter: (gap: PanelGapFilter) => void;
  onSaveDirect: (payload: {
    sku: string;
    weightKg: number;
    enrichedText: string;
    complementarySkus: string[];
    imageUrl: string;
    videoUrl: string;
    manufacturer?: string;
    technicalSheetUrl?: string;
    installationGuideUrl?: string;
  }) => Promise<boolean>;
}

const DEFAULT_FIELDS: GapType[] = ["weight", "application", "slang", "spec", "image", "video"];

const FIELD_OPTIONS: Array<{ id: GapType; label: string }> = [
  { id: "weight", label: "משקל יח׳ (ק״ג)" },
  { id: "application", label: "שיטת יישום ובטיחות" },
  { id: "slang", label: "סלנג + ערבית" },
  { id: "spec", label: "מפרט טכני ותקן" },
  { id: "image", label: "imageUrl" },
  { id: "video", label: "videoUrl" },
];

const DEFAULT_INSTRUCTIONS =
  'אמת מול דפי יצרן (סיקה, תרמוקיר, כרמית, טמבור, נירלט, קנאוף, נשר) ותקנים ישראליים (ת"י). אל תכלול מחירים. ציין כלל 5 טון (עד 5 טון משאית פלטה עלי, מעל 5 טון משאית מנוף חכמת) והתאם מוצרים משלימים אך ורק למק״טים הקיימים במילון_לוגיסט.';

const GAP_LABELS: Record<GapType, string> = {
  weight: "חסר משקל (0 ק״ג)",
  application: "חסר שיטת יישום ובטיחות",
  slang: "חסר סלנג / ערבית",
  spec: "חסר מפרט טכני ותקן",
  image: "חסרה תמונה (imageUrl)",
  video: "חסר סרטון (videoUrl)",
};

export function ExternalPromptAndPastePanel({
  activeCategory,
  activeGapFilter,
  activeCategoryStats,
  selectedProducts,
  filteredIncompleteProducts,
  catalog,
  onSelectGapFilter,
  onSaveDirect,
}: ExternalPromptAndPastePanelProps) {
  const [liveBatchLimit, setLiveBatchLimit] = useState<20 | 30>(20);
  const [liveFields, setLiveFields] = useState<GapType[]>(DEFAULT_FIELDS);
  const [liveInstructions, setLiveInstructions] = useState<string>(DEFAULT_INSTRUCTIONS);
  const [livePromptText, setLivePromptText] = useState<string>("");
  const [livePastedOutput, setLivePastedOutput] = useState<string>("");
  const [liveParsedItems, setLiveParsedItems] = useState<ParsedExternalItem[]>([]);
  const [liveSavedSkus, setLiveSavedSkus] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [pinnedBlocks, setPinnedBlocks] = useState<CommandBlockState[]>([]);
  const [savingAllBlockId, setSavingAllBlockId] = useState<string | null>(null);
  const [savingItemKey, setSavingItemKey] = useState<string | null>(null);

  const focusedGap: GapType | "all" =
    activeGapFilter === "weight" ||
    activeGapFilter === "application" ||
    activeGapFilter === "slang" ||
    activeGapFilter === "image" ||
    activeGapFilter === "video" ||
    activeGapFilter === "spec"
      ? activeGapFilter
      : activeGapFilter === "no_spec"
        ? "spec"
        : activeGapFilter === "no_image"
          ? "image"
          : activeGapFilter === "no_video"
            ? "video"
            : "all";

  const liveTargets = useMemo(() => {
    if (selectedProducts.length > 0) {
      return selectedProducts.slice(0, liveBatchLimit);
    }
    return filteredIncompleteProducts.slice(0, liveBatchLimit);
  }, [selectedProducts, filteredIncompleteProducts, liveBatchLimit]);

  // Automatically prioritize focused missing field when navigating to a metric cell
  useEffect(() => {
    if (focusedGap !== "all") {
      setLiveFields([focusedGap, ...DEFAULT_FIELDS.filter((f) => f !== focusedGap)]);
    } else {
      setLiveFields(DEFAULT_FIELDS);
    }
  }, [focusedGap]);

  // Regenerate the live dynamic search prompt whenever category, gap filter, targets, or fields change
  useEffect(() => {
    const generated = buildExternalSearchPrompt({
      targetProducts: liveTargets,
      catalog,
      targetFields: liveFields,
      customInstructions: liveInstructions,
      categoryName: activeCategory,
      focusedGap,
    });
    setLivePromptText(generated);
  }, [liveTargets, catalog, liveFields, liveInstructions, activeCategory, focusedGap]);

  const handleCopyPrompt = async (blockId: string, promptText: string, label?: string) => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopiedId(blockId);
      setTimeout(() => setCopiedId((prev) => (prev === blockId ? null : prev)), 2000);
      toast.success(
        label
          ? `פקודת החיפוש עבור "${label}" הועתקה ללוח!`
          : "פקודת החיפוש הועתקה ללוח — מוכנה להדבקה ב-Google AI Mode / NotebookLM",
      );
    } catch {
      toast.error("לא ניתן להעתיק אוטומטית — סמן והעתק מהתיבה.");
    }
  };

  const handlePinCurrentBlock = (batchOverride?: 20 | 30) => {
    const chosenTargets = batchOverride
      ? (selectedProducts.length > 0 ? selectedProducts : filteredIncompleteProducts).slice(
          0,
          batchOverride,
        )
      : liveTargets;

    if (chosenTargets.length === 0) {
      toast.info("אין פריטים חסרים בקטגוריה ובסינון הנוכחי.");
      return;
    }

    const promptForBlock = batchOverride
      ? buildExternalSearchPrompt({
          targetProducts: chosenTargets,
          catalog,
          targetFields: liveFields,
          customInstructions: liveInstructions,
          categoryName: activeCategory,
          focusedGap,
        })
      : livePromptText;

    const nextIdx = pinnedBlocks.length + 1;
    const gapSuffix = focusedGap !== "all" ? ` · ${GAP_LABELS[focusedGap]}` : "";
    const newBlock: CommandBlockState = {
      id: `pin-${Date.now().toString(36)}`,
      title: `פקודה שמורה #${nextIdx}: ${activeCategory}${gapSuffix} (${chosenTargets.length} פריטים)`,
      categoryName: activeCategory,
      focusedGap,
      targetProducts: chosenTargets,
      targetFields: liveFields,
      customInstructions: liveInstructions,
      promptText: promptForBlock,
      pastedOutput: batchOverride ? "" : livePastedOutput,
      parsedItems: batchOverride ? [] : liveParsedItems,
      savedSkus: batchOverride ? {} : liveSavedSkus,
    };

    setPinnedBlocks((prev) => [newBlock, ...prev]);
    toast.success(`נשמר בלוק עבודה נפרד עבור ${activeCategory} (${chosenTargets.length} פריטים).`);
  };

  const handleParseLiveOutput = () => {
    const parsed = parseExternalEnrichmentOutput(livePastedOutput, liveTargets, catalog);
    if (parsed.length === 0) {
      toast.error("לא זוהו מק״טים בטקסט שהודבק. ודא שהטקסט כולל מספרי מק״ט תקינים.");
    } else {
      toast.success(`פורסרו ואומתו ${parsed.length} פריטים מול מילון_לוגסטי`);
    }
    setLiveParsedItems(parsed);
  };

  const handleSaveParsedList = async (
    blockId: string,
    items: ParsedExternalItem[],
    savedMap: Record<string, boolean>,
    markSaved: (sku: string) => void,
  ) => {
    const toSave = items.filter(
      (item) =>
        item.existsInCatalog &&
        item.nameMatchesCatalog &&
        !item.autoWriteBlocked &&
        !savedMap[item.sku],
    );
    if (toSave.length === 0) {
      toast.info(
        "אין פריטים מאומתים ללא חסימות שממתינים לשמירה בבלוק זה (כתיבה אוטומטית חסומה לנתונים לא מאומתים).",
      );
      return;
    }

    setSavingAllBlockId(blockId);
    let savedCount = 0;
    for (const item of toSave) {
      const ok = await onSaveDirect({
        sku: item.sku,
        weightKg: item.weightValid ? item.weightKg : 0,
        enrichedText: item.enrichedText,
        complementarySkus: item.verifiedComplementary.map((v) => v.sku),
        imageUrl: item.imageUrl,
        videoUrl: item.videoUrl,
        ...(item.manufacturer ? { manufacturer: item.manufacturer } : {}),
        ...(item.technicalSheetUrl ? { technicalSheetUrl: item.technicalSheetUrl } : {}),
        ...(item.installationGuideUrl ? { installationGuideUrl: item.installationGuideUrl } : {}),
      });
      if (ok) {
        savedCount++;
        markSaved(item.sku);
      }
    }
    setSavingAllBlockId(null);
    toast.success(`נשמרו ${savedCount} מתוך ${toSave.length} פריטים מאומתים ל-מילון_לוגסטי`);
  };

  const metricCells: Array<{
    id: GapType;
    label: string;
    missing: number;
    total: number;
  }> = [
    {
      id: "weight",
      label: "חסר משקל (0 ק״ג)",
      missing: activeCategoryStats.missingWeight,
      total: activeCategoryStats.totalSkus,
    },
    {
      id: "application",
      label: "חסר שיטת יישום",
      missing: activeCategoryStats.missingApplication,
      total: activeCategoryStats.totalSkus,
    },
    {
      id: "slang",
      label: "חסר סלנג / ערבית",
      missing: activeCategoryStats.missingSlang,
      total: activeCategoryStats.totalSkus,
    },
    {
      id: "spec",
      label: "חסר מפרט טכני",
      missing: activeCategoryStats.missingSpec,
      total: activeCategoryStats.totalSkus,
    },
    {
      id: "image",
      label: "חסרה תמונה",
      missing: activeCategoryStats.missingImage,
      total: activeCategoryStats.totalSkus,
    },
    {
      id: "video",
      label: "חסר סרטון",
      missing: activeCategoryStats.missingVideo,
      total: activeCategoryStats.totalSkus,
    },
  ];

  const renderParsedResults = (
    blockId: string,
    parsedItems: ParsedExternalItem[],
    savedSkus: Record<string, boolean>,
    updateItem: (sku: string, patch: Partial<ParsedExternalItem>) => void,
    markSaved: (sku: string) => void,
  ) => {
    if (parsedItems.length === 0) return null;
    const readyForAutoSaveCount = parsedItems.filter(
      (item) =>
        item.existsInCatalog &&
        item.nameMatchesCatalog &&
        !item.autoWriteBlocked &&
        !savedSkus[item.sku],
    ).length;
    const blockedAutoSaveCount = parsedItems.filter((item) => item.autoWriteBlocked).length;

    return (
      <div className="space-y-3 pt-2 border-t border-emerald-200">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-black text-[#0f172a]">
              תוצאות פרסור ({parsedItems.length} פריטים):
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
              {readyForAutoSaveCount} מאומתים לשמירה אוטומטית
            </span>
            {blockedAutoSaveCount > 0 && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-900">
                {blockedAutoSaveCount} חסומים לכתיבה אוטומטית (דורש אימות מקור/מק״ט)
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => void handleSaveParsedList(blockId, parsedItems, savedSkus, markSaved)}
            disabled={savingAllBlockId === blockId || readyForAutoSaveCount === 0}
            className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#047857] hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
          >
            {savingAllBlockId === blockId ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Save className="size-3.5" />
            )}
            <span>שמור את כל המאומתים לגליון ({readyForAutoSaveCount})</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {parsedItems.map((item) => {
            const isSaved = Boolean(savedSkus[item.sku]);
            const key = `${blockId}:${item.sku}`;
            const isSaving = savingItemKey === key;
            const cannotSaveDirect = !item.existsInCatalog || !item.nameMatchesCatalog || isSaving;

            return (
              <div
                key={item.sku}
                className={`rounded-2xl bg-white border p-3.5 space-y-2.5 ${
                  item.autoWriteBlocked ? "border-amber-300" : "border-slate-200"
                }`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-black px-2 py-0.5 rounded-md bg-[#0f172a] text-[#f59e0b]">
                      {item.sku}
                    </span>
                    <strong className="text-xs sm:text-sm text-[#0f172a]">
                      {item.officialName}
                    </strong>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 tabular-nums">
                      ידע: {item.beforeScore}% → {item.afterScore}%
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                        item.verificationSources.isOfficialSource
                          ? "bg-emerald-50 text-[#047857] border border-emerald-200"
                          : "bg-amber-50 text-amber-800 border border-amber-200"
                      }`}
                    >
                      {item.verificationSources.isOfficialSource
                        ? `מקור רשמי: ${item.verificationSources.sourceDomain}`
                        : "UNVERIFIED — ללא מקור יצרן רשמי"}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      setSavingItemKey(key);
                      const ok = await onSaveDirect({
                        sku: item.sku,
                        weightKg: item.weightValid ? item.weightKg : 0,
                        enrichedText: item.enrichedText,
                        complementarySkus: item.verifiedComplementary.map((v) => v.sku),
                        imageUrl: item.imageUrl,
                        videoUrl: item.videoUrl,
                        ...(item.manufacturer ? { manufacturer: item.manufacturer } : {}),
                        ...(item.technicalSheetUrl
                          ? { technicalSheetUrl: item.technicalSheetUrl }
                          : {}),
                        ...(item.installationGuideUrl
                          ? { installationGuideUrl: item.installationGuideUrl }
                          : {}),
                      });
                      setSavingItemKey(null);
                      if (ok) markSaved(item.sku);
                    }}
                    disabled={cannotSaveDirect}
                    className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer ${
                      isSaved
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-[#047857] hover:bg-emerald-800 disabled:opacity-50 text-white"
                    }`}
                  >
                    {isSaving ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : isSaved ? (
                      <CheckCircle2 className="size-3.5" />
                    ) : (
                      <Save className="size-3.5" />
                    )}
                    <span>
                      {isSaved
                        ? "נשמר ב-מילון_לוגסטי"
                        : item.autoWriteBlocked
                          ? "שמירה ידנית מבוקרת (טיוטה/לא מאומת)"
                          : "שמור ישירות ל-מילון_לוגסטי"}
                    </span>
                  </button>
                </div>

                {!item.nameMatchesCatalog && item.nameMismatchNote && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800 font-bold flex items-center gap-2">
                    <AlertTriangle className="size-4 shrink-0" />
                    <span>CONFLICT: {item.nameMismatchNote} — השמירה חסומה</span>
                  </div>
                )}

                {item.autoWriteBlocked && item.blockReasons.length > 0 && (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-900 space-y-0.5">
                    <div className="font-black">חסום מכתיבה אוטומטית באצווה:</div>
                    {item.blockReasons.map((reason) => (
                      <div key={reason}>• {reason}</div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {item.requiredSkus.map((req) => (
                    <span
                      key={`req-${req.sku}`}
                      className={`px-2 py-0.5 rounded-md font-bold border ${
                        req.verificationStatus === "VERIFIED"
                          ? "bg-sky-50 border-sky-200 text-sky-800"
                          : "bg-amber-50 border-amber-200 text-amber-800"
                      }`}
                    >
                      חובה ({req.verificationStatus}): {req.sku} · {req.name}
                    </span>
                  ))}
                  {item.verifiedComplementary.map((v) => (
                    <span
                      key={v.sku}
                      className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[#047857] font-bold"
                    >
                      ✓ משלים: {v.tag}
                    </span>
                  ))}
                  {item.unverifiedSkus.map((bad) => (
                    <span
                      key={bad}
                      className="px-2 py-0.5 rounded-md bg-rose-50 border border-rose-200 text-rose-700 font-bold inline-flex items-center gap-1"
                    >
                      <AlertTriangle className="size-3" /> UNVERIFIED: מק״ט {bad} אינו קיים
                      במילון_לוגסטי (הוחרג)
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="text-[11px] font-bold text-slate-500 block">
                      משקל יח׳ (ק״ג)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={item.weightKg}
                      onChange={(e) =>
                        updateItem(item.sku, { weightKg: Number(e.target.value) || 0 })
                      }
                      className="mt-0.5 w-full h-9 px-2.5 rounded-lg border border-slate-200 text-xs font-bold tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-500 block">imageUrl</label>
                    <input
                      type="url"
                      dir="ltr"
                      value={item.imageUrl}
                      onChange={(e) => updateItem(item.sku, { imageUrl: e.target.value })}
                      placeholder="https://..."
                      className="mt-0.5 w-full h-9 px-2.5 rounded-lg border border-slate-200 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-500 block">videoUrl</label>
                    <input
                      type="url"
                      dir="ltr"
                      value={item.videoUrl}
                      onChange={(e) => updateItem(item.sku, { videoUrl: e.target.value })}
                      placeholder="https://..."
                      className="mt-0.5 w-full h-9 px-2.5 rounded-lg border border-slate-200 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-500 block">
                    סלנג ומילות מפתח לנרמול AI (עמודה E)
                  </label>
                  <textarea
                    rows={2}
                    value={item.enrichedText}
                    onChange={(e) => updateItem(item.sku, { enrichedText: e.target.value })}
                    className="mt-0.5 w-full rounded-lg border border-slate-200 p-2 text-xs leading-relaxed"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <section className="space-y-4">
      {/* 1. LIVE DYNAMIC CATEGORY + GAP COMMAND BLOCK (Updates automatically on every category/metric click) */}
      <div className="rounded-3xl bg-white border-2 border-[#0f172a] overflow-hidden shadow-sm">
        {/* Live Header */}
        <div className="bg-[#0f172a] text-white px-4 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-lg bg-[#f59e0b] text-[#0f172a] text-[11px] font-black">
                פקודה דינאמית חיה
              </span>
              <span className="font-mono text-xs font-bold text-emerald-300">
                {liveTargets.length} מק״טים בקנה
              </span>
              <span className="text-xs font-black text-white">קטגוריה: {activeCategory}</span>
              {focusedGap !== "all" && (
                <span className="px-2 py-0.5 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[11px] font-bold">
                  מיקוד: {GAP_LABELS[focusedGap]}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-300">
              לחיצה על כל קטגוריה או תא מדד מעדכנת אוטומטית את פקודת החיפוש המקצועית כאן ומאפשרת
              העתקה מיידית.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <div className="inline-flex rounded-xl bg-slate-800 p-0.5 border border-slate-700">
              {([20, 30] as const).map((limit) => (
                <button
                  key={limit}
                  type="button"
                  onClick={() => setLiveBatchLimit(limit)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-black cursor-pointer transition-colors ${
                    liveBatchLimit === limit
                      ? "bg-[#f59e0b] text-[#0f172a]"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  {limit} פריטים
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                void handleCopyPrompt(
                  "live",
                  livePromptText,
                  `${activeCategory}${focusedGap !== "all" ? ` · ${GAP_LABELS[focusedGap]}` : ""}`,
                )
              }
              disabled={liveTargets.length === 0}
              className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#f59e0b] hover:bg-amber-400 disabled:opacity-50 text-[#0f172a] text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copiedId === "live" ? <Check className="size-4" /> : <Copy className="size-3.5" />}
              <span>{copiedId === "live" ? "הועתק ללוח!" : `העתק פקודה ל-${activeCategory}`}</span>
            </button>

            <button
              type="button"
              onClick={() => handlePinCurrentBlock()}
              disabled={liveTargets.length === 0}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer border border-slate-700"
              title="שמור עותק נפרד מתחת כדי להמשיך לעבוד במקביל על קטגוריה נוספת"
            >
              <Pin className="size-3.5 text-[#f59e0b]" />
              <span>הצמד כבלוק</span>
            </button>
          </div>
        </div>

        {/* Dynamic Metric Cells Navigation inside the Command Block */}
        <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[11px] font-black text-slate-700 flex items-center gap-1.5">
              <FileSearch className="size-3.5 text-[#047857]" />
              <span>
                תאי מדד וניווט דינאמי לכל נתון חסר בקטגוריה &quot;{activeCategory}&quot; (לחץ למקד
                פקודה):
              </span>
            </span>
            {activeGapFilter !== "all" && (
              <button
                type="button"
                onClick={() => onSelectGapFilter("all")}
                className="text-[11px] font-bold text-[#047857] hover:underline cursor-pointer"
              >
                הצג את כל הנתונים החסרים בקטגוריה
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {metricCells.map((cell) => {
              const isActive = activeGapFilter === cell.id;
              const pctComplete =
                cell.total > 0
                  ? Math.max(0, Math.round(((cell.total - cell.missing) / cell.total) * 100))
                  : 100;
              return (
                <button
                  key={cell.id}
                  type="button"
                  onClick={() => onSelectGapFilter(isActive ? "all" : cell.id)}
                  className={`rounded-xl border p-2.5 text-right transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#0f172a] text-white border-[#0f172a] ring-2 ring-[#f59e0b]"
                      : cell.missing > 0
                        ? "bg-white border-slate-200 hover:border-[#047857]"
                        : "bg-emerald-50/50 border-emerald-200 text-emerald-900"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-black truncate">{cell.label}</span>
                    <ArrowDownRight
                      className={`size-3 shrink-0 ${isActive ? "text-[#f59e0b]" : "text-slate-400"}`}
                    />
                  </div>
                  <div className="flex items-baseline justify-between mt-1">
                    <strong
                      className={`text-sm font-black tabular-nums ${
                        isActive
                          ? "text-[#f59e0b]"
                          : cell.missing > 0
                            ? "text-rose-600"
                            : "text-[#047857]"
                      }`}
                    >
                      {cell.missing} חסרים
                    </strong>
                    <span className="text-[10px] opacity-75 tabular-nums">{pctComplete}%</span>
                  </div>
                  <div className="mt-1.5 h-1 rounded-full bg-slate-200/70 overflow-hidden">
                    <div
                      className={`h-full ${isActive ? "bg-[#f59e0b]" : "bg-[#047857]"}`}
                      style={{ width: `${pctComplete}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Editable Prompt & Directly Attached Paste Field */}
        <div className="p-4 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-bold text-slate-600 ml-1">שדות בפקודה:</span>
              {FIELD_OPTIONS.map((opt) => {
                const active = liveFields.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      const next = active
                        ? liveFields.filter((f) => f !== opt.id)
                        : [...liveFields, opt.id];
                      setLiveFields(next.length > 0 ? next : [opt.id]);
                    }}
                    className={`min-h-[30px] px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#047857] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div>
              <label
                htmlFor="live-custom-instructions"
                className="text-[11px] font-bold text-slate-600 block mb-1"
              >
                הנחיות מקצועיות לקטגוריה (עריכה חופשית):
              </label>
              <input
                id="live-custom-instructions"
                type="text"
                value={liveInstructions}
                onChange={(e) => setLiveInstructions(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-[#f8fafc] text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#047857]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="live-prompt-textarea"
                  className="text-[11px] font-bold text-slate-600"
                >
                  פקודת החיפוש המקצועית המוכנה ({liveTargets.length} מק״טים מתוך {activeCategory}):
                </label>
                <button
                  type="button"
                  onClick={() =>
                    void handleCopyPrompt("live-inline", livePromptText, activeCategory)
                  }
                  className="text-[11px] font-black text-[#047857] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="size-3" />
                  <span>{copiedId === "live-inline" ? "הועתק!" : "העתק פקודה"}</span>
                </button>
              </div>
              <textarea
                id="live-prompt-textarea"
                rows={7}
                value={livePromptText}
                onChange={(e) => setLivePromptText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-950 text-slate-100 font-mono text-[11px] p-3 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#f59e0b]"
              />
            </div>
          </div>

          {/* Directly Beneath Live Command: External Paste Field */}
          <div className="rounded-2xl bg-emerald-50/50 border border-emerald-200 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <h4 className="text-xs font-black text-[#047857] flex items-center gap-1.5">
                  <ClipboardCheck className="size-4" />
                  <span>שדה הזנה והדבקת ממצאים חיצוניים (ישירות מתחת לפקודה)</span>
                </h4>
                <p className="text-[11px] text-slate-600">
                  הדבק תוצאות מ-Google AI Mode / NotebookLM / Web (בלוקים, טבלה או JSON) לאימות מול
                  מילון_לוגסטי ושמירה בזמן אמת.
                </p>
              </div>

              <button
                type="button"
                onClick={handleParseLiveOutput}
                disabled={!livePastedOutput.trim()}
                className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#0f172a] hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="size-3.5 text-[#f59e0b]" />
                <span>פרסר ואמת מול מילון_לוגסטי</span>
              </button>
            </div>

            <textarea
              rows={5}
              value={livePastedOutput}
              onChange={(e) => setLivePastedOutput(e.target.value)}
              placeholder={`הדבק כאן את התשובה עבור קטגוריית "${activeCategory}" (${liveTargets.length} מק״טים)...`}
              className="w-full rounded-xl border border-emerald-200 bg-white p-3 text-xs text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#047857]"
            />

            {renderParsedResults(
              "live",
              liveParsedItems,
              liveSavedSkus,
              (sku, patch) =>
                setLiveParsedItems((prev) =>
                  prev.map((it) => (it.sku === sku ? { ...it, ...patch } : it)),
                ),
              (sku) => setLiveSavedSkus((prev) => ({ ...prev, [sku]: true })),
            )}
          </div>
        </div>
      </div>

      {/* Quick Bar to Pin Additional 20/30 Blocks */}
      <div className="flex items-center justify-between gap-2 flex-wrap px-1">
        <span className="text-xs font-bold text-slate-600">
          רוצה לעבוד על כמה קטגוריות במקביל? צור בלוקים מוצמדים נוספים ({pinnedBlocks.length}):
        </span>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => handlePinCurrentBlock(20)}
            className="min-h-[36px] px-3 py-1 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="size-3.5 text-[#047857]" />
            <span>הצמד בלוק 20 פריטים</span>
          </button>
          <button
            type="button"
            onClick={() => handlePinCurrentBlock(30)}
            className="min-h-[36px] px-3 py-1 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="size-3.5 text-[#047857]" />
            <span>הצמד בלוק 30 פריטים</span>
          </button>
        </div>
      </div>

      {/* Pinned Command Blocks */}
      {pinnedBlocks.map((block) => (
        <div
          key={block.id}
          className="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-xs"
        >
          <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-black px-2.5 py-1 rounded-lg bg-[#0f172a] text-[#f59e0b]">
                {block.targetProducts.length} מק״טים
              </span>
              <h3 className="text-xs sm:text-sm font-black text-[#0f172a]">{block.title}</h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  void handleCopyPrompt(block.id, block.promptText, block.categoryName)
                }
                className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#f59e0b] hover:bg-amber-400 text-[#0f172a] text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedId === block.id ? (
                  <Check className="size-3.5" />
                ) : (
                  <Copy className="size-3.5" />
                )}
                <span>{copiedId === block.id ? "הועתק!" : "העתק פקודה"}</span>
              </button>
              <button
                type="button"
                onClick={() => setPinnedBlocks((prev) => prev.filter((b) => b.id !== block.id))}
                className="size-9 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600 flex items-center justify-center cursor-pointer"
                aria-label="מחק בלוק"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          </div>

          <div className="p-4 space-y-4">
            <textarea
              rows={5}
              value={block.promptText}
              onChange={(e) =>
                setPinnedBlocks((prev) =>
                  prev.map((b) => (b.id === block.id ? { ...b, promptText: e.target.value } : b)),
                )
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-950 text-slate-100 font-mono text-[11px] p-3 leading-relaxed"
            />

            <div className="rounded-2xl bg-emerald-50/50 border border-emerald-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h4 className="text-xs font-black text-[#047857] flex items-center gap-1.5">
                  <ClipboardCheck className="size-4" />
                  <span>שדה הדבקת ממצאים חיצוניים ({block.categoryName})</span>
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    const parsed = parseExternalEnrichmentOutput(
                      block.pastedOutput,
                      block.targetProducts,
                      catalog,
                    );
                    if (parsed.length === 0) {
                      toast.error("לא זוהו מק״טים בטקסט שהודבק.");
                    } else {
                      toast.success(`פורסרו ואומתו ${parsed.length} פריטים מול מילון_לוגסטי`);
                    }
                    setPinnedBlocks((prev) =>
                      prev.map((b) => (b.id === block.id ? { ...b, parsedItems: parsed } : b)),
                    );
                  }}
                  disabled={!block.pastedOutput.trim()}
                  className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#0f172a] hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="size-3.5 text-[#f59e0b]" />
                  <span>פרסר ואמת מול מילון_לוגסטי</span>
                </button>
              </div>

              <textarea
                rows={4}
                value={block.pastedOutput}
                onChange={(e) =>
                  setPinnedBlocks((prev) =>
                    prev.map((b) =>
                      b.id === block.id ? { ...b, pastedOutput: e.target.value } : b,
                    ),
                  )
                }
                placeholder={`הדבק כאן ממצאים עבור ${block.categoryName}...`}
                className="w-full rounded-xl border border-emerald-200 bg-white p-3 text-xs text-slate-900 leading-relaxed"
              />

              {renderParsedResults(
                block.id,
                block.parsedItems,
                block.savedSkus,
                (sku, patch) =>
                  setPinnedBlocks((prev) =>
                    prev.map((b) =>
                      b.id === block.id
                        ? {
                            ...b,
                            parsedItems: b.parsedItems.map((it) =>
                              it.sku === sku ? { ...it, ...patch } : it,
                            ),
                          }
                        : b,
                    ),
                  ),
                (sku) =>
                  setPinnedBlocks((prev) =>
                    prev.map((b) =>
                      b.id === block.id ? { ...b, savedSkus: { ...b.savedSkus, [sku]: true } } : b,
                    ),
                  ),
              )}
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
