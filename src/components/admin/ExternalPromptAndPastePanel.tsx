import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FileSearch,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  buildExternalSearchPrompt,
  parseExternalEnrichmentOutput,
  type GapType,
  type ParsedExternalItem,
} from "@/lib/enrichment-metrics";
import type { Product } from "@/lib/sku";

interface CommandBlockState {
  id: string;
  title: string;
  targetProducts: Product[];
  targetFields: GapType[];
  customInstructions: string;
  promptText: string;
  pastedOutput: string;
  parsedItems: ParsedExternalItem[];
  savedSkus: Record<string, boolean>;
}

interface ExternalPromptAndPastePanelProps {
  selectedProducts: Product[];
  filteredIncompleteProducts: Product[];
  catalog: Product[];
  onSaveDirect: (payload: {
    sku: string;
    weightKg: number;
    enrichedText: string;
    complementarySkus: string[];
    imageUrl: string;
    videoUrl: string;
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

export function ExternalPromptAndPastePanel({
  selectedProducts,
  filteredIncompleteProducts,
  catalog,
  onSaveDirect,
}: ExternalPromptAndPastePanelProps) {
  const initialTargets = useMemo(() => {
    if (selectedProducts.length > 0) return selectedProducts.slice(0, 30);
    return filteredIncompleteProducts.slice(0, 20);
  }, [selectedProducts, filteredIncompleteProducts]);

  const [blocks, setBlocks] = useState<CommandBlockState[]>(() => [
    {
      id: "cmd-1",
      title: `פקודת חיפוש #1 (${initialTargets.length} פריטים)`,
      targetProducts: initialTargets,
      targetFields: DEFAULT_FIELDS,
      customInstructions: DEFAULT_INSTRUCTIONS,
      promptText: buildExternalSearchPrompt({
        targetProducts: initialTargets,
        catalog,
        targetFields: DEFAULT_FIELDS,
        customInstructions: DEFAULT_INSTRUCTIONS,
      }),
      pastedOutput: "",
      parsedItems: [],
      savedSkus: {},
    },
  ]);

  const [savingAllBlockId, setSavingAllBlockId] = useState<string | null>(null);
  const [savingItemKey, setSavingItemKey] = useState<string | null>(null);

  const createCommandBlock = (batchCount: 20 | 30 | "selected") => {
    const chosen =
      batchCount === "selected"
        ? selectedProducts
        : filteredIncompleteProducts.slice(0, batchCount);

    if (chosen.length === 0) {
      toast.info("אין פריטים חסרים בסינון הנוכחי ליצירת פקודת חיפוש.");
      return;
    }

    const nextIdx = blocks.length + 1;
    const newBlock: CommandBlockState = {
      id: `cmd-${Date.now().toString(36)}`,
      title:
        batchCount === "selected"
          ? `פקודת חיפוש #${nextIdx} (${chosen.length} מסומנים)`
          : `פקודת חיפוש #${nextIdx} (${chosen.length} פריטים חסרים)`,
      targetProducts: chosen,
      targetFields: DEFAULT_FIELDS,
      customInstructions: DEFAULT_INSTRUCTIONS,
      promptText: buildExternalSearchPrompt({
        targetProducts: chosen,
        catalog,
        targetFields: DEFAULT_FIELDS,
        customInstructions: DEFAULT_INSTRUCTIONS,
      }),
      pastedOutput: "",
      parsedItems: [],
      savedSkus: {},
    };

    setBlocks((prev) => [newBlock, ...prev]);
    toast.success(`נוצרה פקודת חיפוש חדשה עבור ${chosen.length} פריטים.`);
  };

  const regeneratePrompt = (blockId: string, fields: GapType[], instructions: string) => {
    setBlocks((prev) =>
      prev.map((b) =>
        b.id === blockId
          ? {
              ...b,
              targetFields: fields,
              customInstructions: instructions,
              promptText: buildExternalSearchPrompt({
                targetProducts: b.targetProducts,
                catalog,
                targetFields: fields,
                customInstructions: instructions,
              }),
            }
          : b,
      ),
    );
  };

  const handleCopyPrompt = async (promptText: string) => {
    try {
      await navigator.clipboard.writeText(promptText);
      toast.success("פקודת החיפוש הועתקה ללוח — מוכנה להדבקה ב-Google AI Mode / NotebookLM");
    } catch {
      toast.error("לא ניתן להעתיק אוטומטית — סמן והעתק מהתיבה.");
    }
  };

  const handleParseOutput = (blockId: string) => {
    setBlocks((prev) =>
      prev.map((b) => {
        if (b.id !== blockId) return b;
        const parsed = parseExternalEnrichmentOutput(b.pastedOutput, b.targetProducts, catalog);
        if (parsed.length === 0) {
          toast.error("לא זוהו מק״טים בטקסט שהודבק. ודא שהטקסט כולל מספרי מק״ט תקינים.");
        } else {
          toast.success(`פורסרו ואומתו ${parsed.length} פריטים מול מילון_לוגסטי`);
        }
        return { ...b, parsedItems: parsed };
      }),
    );
  };

  const updateParsedItem = (blockId: string, sku: string, patch: Partial<ParsedExternalItem>) => {
    setBlocks((prev) =>
      prev.map((b) =>
        b.id === blockId
          ? {
              ...b,
              parsedItems: b.parsedItems.map((item) =>
                item.sku === sku ? { ...item, ...patch } : item,
              ),
            }
          : b,
      ),
    );
  };

  const handleSaveParsedItem = async (blockId: string, item: ParsedExternalItem) => {
    const key = `${blockId}:${item.sku}`;
    setSavingItemKey(key);
    const ok = await onSaveDirect({
      sku: item.sku,
      weightKg: item.weightKg,
      enrichedText: item.enrichedText,
      complementarySkus: item.verifiedComplementary.map((v) => v.sku),
      imageUrl: item.imageUrl,
      videoUrl: item.videoUrl,
    });
    setSavingItemKey(null);
    if (ok) {
      setBlocks((prev) =>
        prev.map((b) =>
          b.id === blockId ? { ...b, savedSkus: { ...b.savedSkus, [item.sku]: true } } : b,
        ),
      );
    }
  };

  const handleSaveAllVerifiedInBlock = async (block: CommandBlockState) => {
    const toSave = block.parsedItems.filter(
      (item) => item.existsInCatalog && !block.savedSkus[item.sku],
    );
    if (toSave.length === 0) {
      toast.info("אין פריטים מאומתים ממתינים לשמירה בבלוק זה.");
      return;
    }

    setSavingAllBlockId(block.id);
    let savedCount = 0;
    for (const item of toSave) {
      const ok = await onSaveDirect({
        sku: item.sku,
        weightKg: item.weightKg,
        enrichedText: item.enrichedText,
        complementarySkus: item.verifiedComplementary.map((v) => v.sku),
        imageUrl: item.imageUrl,
        videoUrl: item.videoUrl,
      });
      if (ok) {
        savedCount++;
        setBlocks((prev) =>
          prev.map((b) =>
            b.id === block.id ? { ...b, savedSkus: { ...b.savedSkus, [item.sku]: true } } : b,
          ),
        );
      }
    }
    setSavingAllBlockId(null);
    toast.success(`נשמרו ${savedCount} מתוך ${toSave.length} פריטים ישירות ל-מילון_לוגסטי`);
  };

  return (
    <section className="space-y-4">
      {/* Command Generator Toolbar */}
      <div className="rounded-3xl bg-white border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-black text-[#0f172a] flex items-center gap-2">
            <FileSearch className="size-4 text-[#f59e0b]" />
            <span>מחולל פקודות חיפוש חיצוניות (Google AI Mode / NotebookLM / Web) + הדבקה חיה</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            צור אצווה של 20 או 30 פריטים חסרים, העתק להרצה חיצונית, והדבק את הממצאים מיד מתחת לכל
            פקודה לאימות מול מילון_לוגסטי ושמירה ישירה לגליון.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            type="button"
            onClick={() => createCommandBlock(20)}
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="size-3.5 text-[#f59e0b]" />
            <span>בנה פקודה (20 פריטים חסרים)</span>
          </button>

          <button
            type="button"
            onClick={() => createCommandBlock(30)}
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="size-3.5 text-[#f59e0b]" />
            <span>בנה פקודה (30 פריטים חסרים)</span>
          </button>

          {selectedProducts.length > 0 && (
            <button
              type="button"
              onClick={() => createCommandBlock("selected")}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#f59e0b] hover:bg-amber-400 text-[#0f172a] text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="size-3.5" />
              <span>צור פקודה מהמסומנים ({selectedProducts.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Each Generated Command Block + Directly Beneath External Paste Field */}
      {blocks.map((block) => (
        <div
          key={block.id}
          className="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-xs"
        >
          {/* Block Header */}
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
                onClick={() => void handleCopyPrompt(block.promptText)}
                className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#f59e0b] hover:bg-amber-400 text-[#0f172a] text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="size-3.5" />
                <span>העתק פקודת חיפוש</span>
              </button>
              {blocks.length > 1 && (
                <button
                  type="button"
                  onClick={() => setBlocks((prev) => prev.filter((b) => b.id !== block.id))}
                  className="size-9 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600 flex items-center justify-center cursor-pointer"
                  aria-label="מחק פקודה"
                >
                  <Trash2 className="size-4" />
                </button>
              )}
            </div>
          </div>

          <div className="p-4 space-y-4">
            {/* Target Missing Fields + Editable Instructions */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-bold text-slate-600 ml-1">שדות להשלמה:</span>
                {FIELD_OPTIONS.map((opt) => {
                  const active = block.targetFields.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        const nextFields = active
                          ? block.targetFields.filter((f) => f !== opt.id)
                          : [...block.targetFields, opt.id];
                        regeneratePrompt(
                          block.id,
                          nextFields.length > 0 ? nextFields : [opt.id],
                          block.customInstructions,
                        );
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
                  htmlFor={`inst-${block.id}`}
                  className="text-[11px] font-bold text-slate-600 block mb-1"
                >
                  הנחיות חיפוש מותאמות (ניתנות לעריכה):
                </label>
                <input
                  id={`inst-${block.id}`}
                  type="text"
                  value={block.customInstructions}
                  onChange={(e) => regeneratePrompt(block.id, block.targetFields, e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-[#f8fafc] text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#047857]"
                />
              </div>

              <div>
                <label
                  htmlFor={`prompt-${block.id}`}
                  className="text-[11px] font-bold text-slate-600 block mb-1"
                >
                  פקודת החיפוש המלאה (עריכה חופשית לפני העתקה):
                </label>
                <textarea
                  id={`prompt-${block.id}`}
                  rows={6}
                  value={block.promptText}
                  onChange={(e) =>
                    setBlocks((prev) =>
                      prev.map((b) =>
                        b.id === block.id ? { ...b, promptText: e.target.value } : b,
                      ),
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-950 text-slate-100 font-mono text-[11px] p-3 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#f59e0b]"
                />
              </div>
            </div>

            {/* Directly Beneath Command: External Paste / Response Field */}
            <div className="rounded-2xl bg-emerald-50/50 border border-emerald-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <h4 className="text-xs font-black text-[#047857] flex items-center gap-1.5">
                    <ClipboardCheck className="size-4" />
                    <span>שדה הזנה והדבקת ממצאים חיצוניים (מתחת לפקודה)</span>
                  </h4>
                  <p className="text-[11px] text-slate-600">
                    הדבק כאן תשובה מ-Google AI Mode, NotebookLM או חיפוש רשת (בלוקים, טבלת Markdown
                    או JSON) לפרסור ואימות מק״טים חי מול מילון_לוגסטי.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleParseOutput(block.id)}
                  disabled={!block.pastedOutput.trim()}
                  className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#0f172a] hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="size-3.5 text-[#f59e0b]" />
                  <span>פרסר ואמת מול מילון_לוגסטי</span>
                </button>
              </div>

              <textarea
                rows={5}
                value={block.pastedOutput}
                onChange={(e) =>
                  setBlocks((prev) =>
                    prev.map((b) =>
                      b.id === block.id ? { ...b, pastedOutput: e.target.value } : b,
                    ),
                  )
                }
                placeholder={`הדבק כאן את התוצאה שהתקבלה עבור הפקודה (${block.targetProducts.length} מק״טים)...`}
                className="w-full rounded-xl border border-emerald-200 bg-white p-3 text-xs text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#047857]"
              />

              {/* Parsed & Cross-Validated Results */}
              {block.parsedItems.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-emerald-200">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-black text-[#0f172a]">
                      תוצאות מאומתות ({block.parsedItems.length} פריטים):
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleSaveAllVerifiedInBlock(block)}
                      disabled={savingAllBlockId === block.id}
                      className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#047857] hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {savingAllBlockId === block.id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Save className="size-3.5" />
                      )}
                      <span>שמור את כל המאומתים לגליון</span>
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {block.parsedItems.map((item) => {
                      const isSaved = Boolean(block.savedSkus[item.sku]);
                      const isSaving = savingItemKey === `${block.id}:${item.sku}`;
                      return (
                        <div
                          key={item.sku}
                          className="rounded-2xl bg-white border border-slate-200 p-3.5 space-y-2.5"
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
                                מקצועיות: {item.beforeScore}% → {item.afterScore}%
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => void handleSaveParsedItem(block.id, item)}
                              disabled={!item.existsInCatalog || isSaving}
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
                                  : "שמור ישירות ל-מילון_לוגסטי (בזמן אמת)"}
                              </span>
                            </button>
                          </div>

                          {/* SKU Verification Badges */}
                          <div className="flex flex-wrap gap-1.5 text-[11px]">
                            {item.verifiedComplementary.map((v) => (
                              <span
                                key={v.sku}
                                className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[#047857] font-bold"
                              >
                                ✓ {v.tag}
                              </span>
                            ))}
                            {item.unverifiedSkus.map((bad) => (
                              <span
                                key={bad}
                                className="px-2 py-0.5 rounded-md bg-rose-50 border border-rose-200 text-rose-700 font-bold inline-flex items-center gap-1"
                              >
                                <AlertTriangle className="size-3" /> אזהרה: מק״ט משלים {bad} לא קיים
                                במילון_לוגסטי
                              </span>
                            ))}
                          </div>

                          {/* Inline Editable Fields Before Write-Back */}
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
                                  updateParsedItem(block.id, item.sku, {
                                    weightKg: Number(e.target.value) || 0,
                                  })
                                }
                                className="mt-0.5 w-full h-9 px-2.5 rounded-lg border border-slate-200 text-xs font-bold tabular-nums"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] font-bold text-slate-500 block">
                                imageUrl
                              </label>
                              <input
                                type="url"
                                dir="ltr"
                                value={item.imageUrl}
                                onChange={(e) =>
                                  updateParsedItem(block.id, item.sku, {
                                    imageUrl: e.target.value,
                                  })
                                }
                                placeholder="https://..."
                                className="mt-0.5 w-full h-9 px-2.5 rounded-lg border border-slate-200 text-xs"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] font-bold text-slate-500 block">
                                videoUrl
                              </label>
                              <input
                                type="url"
                                dir="ltr"
                                value={item.videoUrl}
                                onChange={(e) =>
                                  updateParsedItem(block.id, item.sku, {
                                    videoUrl: e.target.value,
                                  })
                                }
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
                              onChange={(e) =>
                                updateParsedItem(block.id, item.sku, {
                                  enrichedText: e.target.value,
                                })
                              }
                              className="mt-0.5 w-full rounded-lg border border-slate-200 p-2 text-xs leading-relaxed"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
