// ============================================================================
// File: src/components/noa/NoaChat.tsx
// Price-Free, PII-Free Technical Coordinator & Product-Grounded QR Assistant
// ============================================================================

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import {
  Maximize2,
  MessageCircle,
  Minimize2,
  Palette,
  Plus,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { NoaAvatar } from "./NoaAvatar";

import {
  ChatColorCard,
  ColorPaletteDrawer,
  PaintTintOrderCard,
  findColorByCode,
  type ColorShade,
} from "@/components/paint";
import { parsePaintTintOrder } from "@/lib/paintOrderParser";

import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Button } from "@/components/ui/button";
import { dispatchToCounter, whatsappLink } from "@/lib/counter-dispatch";
import { dispatchDualPersistence } from "@/lib/dual-storage";
import { playLocationChime } from "@/lib/location-chime";
import type { Product } from "@/lib/sku";
import { cn } from "@/lib/utils";

type Thread = {
  id: string;
  title: string;
  updatedAt: number;
  messages: UIMessage[];
};

const STORAGE_KEY = "saban.noa.threads.v2";

function newThread(): Thread {
  return {
    id: `noa_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    title: "שיחה חדשה",
    updatedAt: Date.now(),
    messages: [],
  };
}

function loadThreads(): Thread[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Thread[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveThreads(threads: Thread[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(threads.slice(0, 20)));
}

function messageText(message: UIMessage): string {
  return message.parts
    .map((part) => (part.type === "text" ? part.text : ""))
    .join("")
    .trim();
}

type ParsedOrder = { quantity: number };

export type SelfPickupItem = {
  sku: string;
  productName: string;
  quantity: number;
  unit: string;
  unitWeightKg?: number;
  requiresPalletDeposit?: boolean;
};

export type SelfPickupOrder = {
  orderType: "SELF_PICKUP";
  branch: string;
  branchAddress: string;
  customerName: string;
  customerPhone: string;
  estimatedArrival: string;
  vehicleType: string;
  totalWeightKg?: number;
  vehicleFeasibility?: string;
  isWeightMismatch?: boolean;
  technicalRecommendations?: string[];
  items: SelfPickupItem[];
  status: string;
};

function parsePickupJson(text: string): SelfPickupOrder | null {
  try {
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/);
    if (jsonMatch && jsonMatch[1]) {
      const parsed = JSON.parse(jsonMatch[1]);
      if (parsed.orderType === "SELF_PICKUP" && Array.isArray(parsed.items)) {
        return parsed as SelfPickupOrder;
      }
    }
    const directMatch = text.match(/\{[\s\S]*"orderType"\s*:\s*"SELF_PICKUP"[\s\S]*\}/);
    if (directMatch) {
      const parsed = JSON.parse(directMatch[0]);
      if (parsed.orderType === "SELF_PICKUP" && Array.isArray(parsed.items)) {
        return parsed as SelfPickupOrder;
      }
    }
  } catch {
    //
  }
  return null;
}

function stripJsonFromText(text: string): string {
  return text.replace(/```json[\s\S]*?```/g, "").trim();
}

function parseOrder(text: string): ParsedOrder | null {
  const line = text.split("\n").find((l) => l.includes("הזמנה:") || l.includes("כמות:"));
  if (!line) return null;
  const quantity = Number(line.match(/כמות:\s*(\d+(?:\.\d+)?)/)?.[1] ?? 0);
  if (!Number.isFinite(quantity) || quantity <= 0) return null;
  return { quantity };
}

type QuickAction = {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  prompt: string;
  badge?: string;
};

const GENERAL_QUICK_ACTIONS: QuickAction[] = [
  {
    id: "talmid",
    icon: "🏟️",
    title: "איסוף מסניף התלמיד 6",
    subtitle: "גבס, צבע, שפכטל, פרזול וכלי עבודה",
    prompt: "אני מתכנן להגיע לסניף התלמיד 6 (מחסן 1)",
    badge: "אולם גבס",
  },
  {
    id: "harash",
    icon: "🏭",
    title: "איסוף מסניף החרש 10",
    subtitle: "בלות חול, סומסום, שקי מלט, בלוקים וברזל",
    prompt: "אני מתכנן להגיע לסניף החרש 10 (מחסן 4)",
    badge: "מגרש ראשי",
  },
  {
    id: "delivery",
    icon: "🚛",
    title: "תיאום הובלה / מנוף",
    subtitle: "משאית מנוף לקומה או חלוקה ישירה לאתר",
    prompt: "אני מעוניין לתאם הובלה ופריקה באתר",
    badge: "אספקה",
  },
  {
    id: "paint",
    icon: "🎨",
    title: "גיוון צבע ממוחשב",
    subtitle: "התאמת גוונים ממניפות טמבור ונירלט",
    prompt: "אני רוצה להתייעץ על גיוון צבע והתאמת כמויות",
  },
  {
    id: "technical",
    icon: "💡",
    title: "ייעוץ ומפרט טכני",
    subtitle: "חומרי איטום, סיקה, דבקים ושיקום בטון",
    prompt: "אני צריך ייעוץ ומפרט טכני לבחירת חומרים",
  },
];

const FALLBACK_PRODUCT: Product = {
  sku: "GENERAL",
  name: "ח. סבן - איסוף עצמי מהיר",
  category: "כללי",
  unitLabel: "יח׳",
  supplier: "ח. סבן חומרי בניין (1994) בע״מ",
  warehouseLocation: "סניף החרש 10 / סניף התלמיד 6",
  preferredWarehouse: "סניף החרש 10 (מחסן 4)",
  description: "תיאום איסוף עצמי מהיר Click & Collect",
};

export function NoaChat({
  product,
  screenId,
  productOnly = false,
  whatsappNumber = "972508860896",
}: {
  product?: Product | null;
  screenId?: string;
  productOnly?: boolean;
  whatsappNumber?: string;
}) {
  const currentProduct = product ?? FALLBACK_PRODUCT;
  const [open, setOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showThreads, setShowThreads] = useState(false);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const bootstrapped = useRef(false);

  useEffect(() => {
    const handleOpen = () => setOpen(true);
    window.addEventListener("open-noa-chat", handleOpen);
    return () => window.removeEventListener("open-noa-chat", handleOpen);
  }, []);

  useEffect(() => {
    if (bootstrapped.current) return;
    bootstrapped.current = true;
    const stored = loadThreads();
    if (stored.length) {
      setThreads(stored);
      setActiveId(stored[0]!.id);
    } else {
      const first = newThread();
      setThreads([first]);
      setActiveId(first.id);
      saveThreads([first]);
    }
  }, []);

  const activeThread = threads.find((t) => t.id === activeId) ?? null;

  const persist = (id: string, messages: UIMessage[]) => {
    setThreads((prev) => {
      const next = prev.map((thread) =>
        thread.id === id
          ? {
              ...thread,
              messages,
              updatedAt: Date.now(),
              title:
                thread.title === "שיחה חדשה" && messages.length
                  ? messageText(messages[0]!).slice(0, 34) || thread.title
                  : thread.title,
            }
          : thread,
      );
      saveThreads(next);
      return next;
    });
  };

  const createThread = () => {
    const thread = newThread();
    setThreads((prev) => {
      const next = [thread, ...prev];
      saveThreads(next);
      return next;
    });
    setActiveId(thread.id);
    setShowThreads(false);
  };

  const removeThread = (id: string) => {
    setThreads((prev) => {
      const next = prev.filter((thread) => thread.id !== id);
      const ensured = next.length ? next : [newThread()];
      saveThreads(ensured);
      if (id === activeId) setActiveId(ensured[0]!.id);
      return ensured;
    });
  };

  return (
    <>
      {!open && (
        <div className="fixed bottom-24 left-4 z-50 flex items-end gap-2.5 sm:bottom-6">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="פתיחת שיחה עם נועה - נציגת דלפק ושירות"
            className="animate-noa-pulse relative flex size-16 items-center justify-center rounded-full bg-[#0f172a] text-white shadow-2xl transition-transform active:scale-95 ring-4 ring-[#f59e0b]/70 overflow-hidden group cursor-pointer"
          >
            <NoaAvatar size={64} showOnlineStatus={true} />
          </button>

          <div
            style={{ backgroundColor: "#0f172a" }}
            className="animate-noa-pop hidden sm:block max-w-[18.5rem] rounded-2xl rounded-bl-xs p-3 text-white shadow-2xl border-2 border-[#f59e0b] select-none space-y-2 backdrop-blur-md"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="font-extrabold text-[13px] text-[#f59e0b] flex items-center gap-1.5">
                <span>נועה</span>
                <span className="text-[11px] font-bold text-slate-300">ייעוץ טכני ודלפק</span>
              </span>
              <span className="rounded-md bg-[#f59e0b] text-[#0f172a] font-black text-[10px] px-2 py-0.5 shadow-xs">
                סבן 1994
              </span>
            </div>

            <p className="text-slate-100 font-bold text-xs leading-snug">
              {productOnly && product
                ? `שאל אותי על ${product.name} — חישוב מ״ר, משקל לרכב ומוצרים משלימים`
                : "תיאום איסוף עצמי מהיר, חישוב כמויות וזמינות בסניפי סבן"}
            </p>

            <div className="flex items-center gap-1.5 pt-1 border-t border-white/10">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="flex-1 py-1 px-2 rounded-lg bg-[#f59e0b] hover:bg-amber-400 text-[#0f172a] text-[11px] font-black flex items-center justify-center gap-1 transition-colors shadow-xs cursor-pointer"
              >
                <MessageCircle className="size-3" />
                <span>שאל את נועה</span>
              </button>

              <a
                href={whatsappLink(
                  `שלום נועה, אני מתעניין במוצר ${product?.name || "חומרי בניין"} בסניפי סבן הוד השרון.`,
                  whatsappNumber,
                )}
                target="_blank"
                rel="noreferrer"
                className="py-1 px-2 rounded-lg bg-[#047857] hover:bg-emerald-800 text-white text-[11px] font-bold flex items-center justify-center gap-1 transition-colors shadow-xs"
              >
                <span>ווטסאפ</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {open && (
        <div
          className={cn(
            "animate-noa-pop fixed z-50 flex flex-col overflow-hidden rounded-3xl border bg-card shadow-2xl transition-all duration-300",
            isExpanded
              ? "inset-2 sm:inset-6 md:inset-10 lg:inset-x-24 lg:inset-y-12"
              : "inset-x-2 bottom-2 h-[82vh] max-h-[42rem] sm:inset-x-auto sm:left-6 sm:w-[27rem]",
          )}
        >
          <header className="flex items-center gap-2 border-b bg-[#0f172a] px-3.5 py-2.5 text-white">
            <NoaAvatar size={42} showOnlineStatus={true} />
            <div className="flex-1 leading-tight text-right">
              <p className="text-sm font-black text-white flex items-center gap-1.5">
                <span>נועה • ייעוץ טכני ודלפק</span>
              </p>
              <p className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
                <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {productOnly && product
                  ? `ממוקדת במק״ט ${product.sku}`
                  : "מחוברת • סניף החרש 10 והתלמיד 6 הוד השרון"}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-label={isExpanded ? "הקטנת חלון" : "הרחבת חלון צ'אט"}
              className="text-slate-300 hover:text-white hover:bg-slate-800"
            >
              {isExpanded ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
            </Button>
            {!productOnly && (
              <>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setShowThreads((value) => !value)}
                  aria-label="רשימת שיחות"
                  className="text-slate-300 hover:text-white hover:bg-slate-800"
                >
                  <MessageCircle className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={createThread}
                  aria-label="שיחה חדשה"
                  className="text-slate-300 hover:text-white hover:bg-slate-800"
                >
                  <Plus className="size-4" />
                </Button>
              </>
            )}
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setOpen(false)}
              aria-label="סגירה"
              className="text-slate-300 hover:text-white hover:bg-slate-800"
            >
              <X className="size-4" />
            </Button>
          </header>

          {showThreads && !productOnly && (
            <div className="max-h-44 shrink-0 overflow-y-auto border-b bg-muted/60 px-2 py-2">
              {threads.map((thread) => (
                <div
                  key={thread.id}
                  className={cn(
                    "flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs",
                    thread.id === activeId
                      ? "bg-amber-400/20 font-bold text-amber-900 dark:text-amber-300"
                      : "hover:bg-accent",
                  )}
                >
                  <button
                    type="button"
                    className="flex-1 truncate text-right font-medium"
                    onClick={() => {
                      setActiveId(thread.id);
                      setShowThreads(false);
                    }}
                  >
                    {thread.title}
                  </button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="מחיקת שיחה"
                    onClick={() => removeThread(thread.id)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {activeThread && (
            <NoaPane
              key={activeThread.id}
              thread={activeThread}
              product={currentProduct}
              {...(screenId ? { screenId } : {})}
              productOnly={productOnly}
              whatsappNumber={whatsappNumber}
              onPersist={persist}
            />
          )}
        </div>
      )}
    </>
  );
}

function NoaPane({
  thread,
  product: rawProduct,
  screenId,
  productOnly,
  whatsappNumber,
  onPersist,
}: {
  thread: Thread;
  product?: Product | null;
  screenId?: string;
  productOnly: boolean;
  whatsappNumber: string;
  onPersist: (id: string, messages: UIMessage[]) => void;
}) {
  const product = rawProduct ?? FALLBACK_PRODUCT;
  const [input, setInput] = useState("");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [activeColorOverrides, setActiveColorOverrides] = useState<Record<string, ColorShade>>({});
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const quickActions: QuickAction[] = useMemo(() => {
    if (!productOnly) return GENERAL_QUICK_ACTIONS;
    return [
      {
        id: "calc-area",
        icon: "📐",
        title: "חישוב כמות למ״ר + 10% פחת",
        subtitle: `כמה אריזות ${product.unitLabel} נדרשות עבור ${product.name}?`,
        prompt: `כמה יחידות של ${product.name} (מק״ט ${product.sku}) אני צריך עבור שטח של 25 מ״ר כולל 10% פחת?`,
      },
      {
        id: "companions",
        icon: "🧰",
        title: "חומרים משלימים ואופן יישום",
        subtitle: "דגשי ביצוע תקניים, הכנת תשתית וכלים נדרשים",
        prompt: `מהם חומרי ההכנה והמוצרים המשלימים שחובה לקחת יחד עם ${product.name} (מק״ט ${product.sku})?`,
      },
      {
        id: "vehicle-weight",
        icon: "⚖️",
        title: "בדיקת משקל לרכב / מלגזה",
        subtitle: "התאמה לרכב פרטי, טנדר או הובלת מנוף",
        prompt: `האם ${product.name} (מק״ט ${product.sku}) מתאים להעמסה ברכב פרטי או מצריך טנדר / משטח?`,
      },
    ];
  }, [productOnly, product.name, product.sku, product.unitLabel]);

  const transport = useMemo(
    () => new DefaultChatTransport({ api: "/api/chat", body: { sku: product.sku } }),
    [product.sku],
  );

  const { messages, sendMessage, status, error } = useChat({
    id: thread.id,
    messages: thread.messages,
    transport,
    onError: (err) => toast.error(err.message || "השירות אינו זמין כרגע"),
  });

  useEffect(() => {
    if (messages.length) onPersist(thread.id, messages);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, status, thread.id]);

  useEffect(() => {
    textareaRef.current?.focus();
  }, [status]);

  const busy = status === "submitted" || status === "streaming";
  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
  const lastAssistantText = lastAssistant ? messageText(lastAssistant) : "";
  const pickupOrder = lastAssistant ? parsePickupJson(lastAssistantText) : null;
  const order = lastAssistant && !pickupOrder ? parseOrder(lastAssistantText) : null;

  const submit = async (customText?: string) => {
    const text = (customText ?? input).trim();
    if (!text || busy) return;
    setInput("");
    await sendMessage({ text });
  };

  const handleSelectPaletteColor = async (shade: ColorShade) => {
    setPaletteOpen(false);
    await submit(
      `בחרתי מתוך מניפת הגוונים את הגוון ${shade.name} (${shade.code}, ${shade.brand}) [COLOR_CARD:${shade.code}]. תוכלי לפרט על כושר הכיסוי, סדרות מומלצות והתאמה לקיר?`,
    );
  };

  const dispatchPickup = async (pOrder: SelfPickupOrder) => {
    const isTalmid = pOrder.branch.includes("תלמיד") || pOrder.branch.includes("1");
    const branchName = isTalmid ? "סניף התלמיד 6 (מחסן 1)" : "סניף החרש 10 (מחסן 4)";

    for (const item of pOrder.items) {
      dispatchToCounter({
        sku: item.sku || product.sku,
        productName: item.productName || product.name,
        quantity: item.quantity,
        unitLabel: item.unit || product.unitLabel,
        note: `איסוף עצמי (${pOrder.customerName}, ${pOrder.estimatedArrival}, ${pOrder.vehicleType}) | ${branchName}`,
        source: "self_pickup_coordinator",
        ...(screenId ? { screenId } : {}),
      });

      await dispatchDualPersistence({
        sku: item.sku || product.sku,
        productName: item.productName || product.name,
        quantity: item.quantity,
        unitLabel: item.unit || product.unitLabel,
        warehouse: branchName,
        branchName,
        note: `תיאום איסוף עצמי: ${pOrder.customerName} | רכב: ${pOrder.vehicleType}`,
        source: "סדרן דיגיטלי חכם (Click & Collect)",
        screenId: screenId || "pwa_pickup",
      });
    }

    playLocationChime("dispatch");
    toast.success("ההזמנה שודרה בהצלחה לדלפק!", {
      description: `ממתינה לליקוט ב${branchName}`,
    });
  };

  const dispatch = async () => {
    if (!order) return;
    const branchName = product.preferredWarehouse || "סניף החרש 10 (מחסן 4)";
    dispatchToCounter({
      sku: product.sku,
      productName: product.name,
      quantity: order.quantity,
      unitLabel: product.unitLabel,
      note: "סוכם עם נועה",
      source: "noa_chat",
      ...(screenId ? { screenId } : {}),
    });

    await dispatchDualPersistence({
      sku: product.sku,
      productName: product.name,
      quantity: order.quantity,
      unitLabel: product.unitLabel,
      warehouse: branchName,
      branchName,
      note: "סוכם עם נועה",
      source: "צ'אט שילוט חכם (PWA)",
      screenId: screenId || "pwa_noa",
    });

    playLocationChime("dispatch");
    toast.success("ההזמנה שודרה לדלפק וסונכרנה");
  };

  const getWhatsappPickupMessage = (pOrder: SelfPickupOrder): string => {
    const isTalmid = pOrder.branch.includes("תלמיד") || pOrder.branch.includes("1");
    const branchLabel = isTalmid
      ? "סניף התלמיד 6 (מחסן 1), הוד השרון"
      : "סניף החרש 10 (מחסן 4), הוד השרון";

    const itemsText = pOrder.items
      .map(
        (it, idx) =>
          `${idx + 1}. ${it.productName}${it.sku ? ` (מק״ט ${it.sku})` : ""} — כמות: ${it.quantity} ${it.unit}${
            it.requiresPalletDeposit ? " [כולל פיקדון]" : ""
          }`,
      )
      .join("\n");

    return `📦 *הזמנה לאיסוף עצמי — ח. סבן*
*סניף יעד:* ${branchLabel}
*שם הלקוח:* ${pOrder.customerName}
*טלפון:* ${pOrder.customerPhone}
*מועד הגעה:* ${pOrder.estimatedArrival} | *רכב:* ${pOrder.vehicleType}

📋 *פירוט הפריטים:*
${itemsText}`;
  };

  return (
    <>
      <Conversation className="flex-1 bg-slate-50/70 dark:bg-slate-950/40">
        <ConversationContent className="gap-3 px-3 py-3">
          {messages.length === 0 && (
            <div className="space-y-3">
              <div className="rounded-2xl p-3.5 text-sm leading-relaxed border border-slate-700 bg-[#0f172a] shadow-md text-white">
                <div className="flex items-center gap-2 mb-1.5">
                  <div>
                    <p className="font-black text-base text-[#f59e0b] leading-tight">
                      שלום! כאן נועה
                    </p>
                    <p className="text-[11px] text-slate-300 font-semibold">
                      יועצת טכנית ודלפק — ח. סבן חומרי בניין (1994) בע״מ
                    </p>
                  </div>
                </div>
                <p className="text-slate-100 font-medium text-xs leading-relaxed">
                  {productOnly && product.sku !== "GENERAL"
                    ? `אני זמינה לענות על כל שאלה לגבי ${product.name} (מק״ט ${product.sku}): כושר כיסוי לפי מ״ר, מוצרים משלימים ובדיקת התאמה לרכב.`
                    : "אני כאן לחישוב כמויות, ייעוץ טכני ותיאום איסוף עצמי מהיר בסניפי הוד השרון."}
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <Sparkles className="size-3.5 text-[#f59e0b]" />
                  <span>שאלות נפוצות ופעולות מהירות:</span>
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {quickActions.map((action) => (
                    <button
                      key={action.id}
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        if (action.id === "paint") {
                          setPaletteOpen(true);
                        } else {
                          void submit(action.prompt);
                        }
                      }}
                      className="group relative flex flex-col items-start rounded-xl border border-slate-200 bg-white p-2.5 text-right transition-all hover:border-[#f59e0b] hover:bg-amber-50/40 active:scale-[0.98] shadow-xs cursor-pointer"
                    >
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="text-base">{action.icon}</span>
                        <span className="text-xs font-black text-slate-900">{action.title}</span>
                      </div>
                      <span className="text-[11px] font-medium text-slate-600 leading-tight">
                        {action.subtitle}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {messages.map((message) => {
            const rawText = messageText(message);
            if (!rawText) return null;
            const textWithoutJson = stripJsonFromText(rawText);
            if (!textWithoutJson) return null;

            const tintOrder = parsePaintTintOrder(rawText);
            const isRawTicket = rawText.includes("כרטיס הזמנה וגיוון צבע");

            const colorCardMatch = textWithoutJson.match(/\[COLOR_CARD:([^\]]+)\]/);
            const colorCode = colorCardMatch ? colorCardMatch[1]?.trim() : null;
            const text = textWithoutJson.replace(/\[COLOR_CARD:[^\]]+\]/g, "").trim();

            const foundColor = colorCode
              ? activeColorOverrides[message.id] || findColorByCode(colorCode)
              : null;

            const isUser = message.role === "user";

            return (
              <React.Fragment key={message.id}>
                {text && !isRawTicket && (
                  <div
                    className={cn("flex w-full my-1.5", isUser ? "justify-start" : "justify-end")}
                  >
                    {isUser ? (
                      <div className="max-w-[85%] rounded-2xl rounded-tr-xs px-4 py-2.5 shadow-md bg-[#f59e0b] text-[#0f172a] font-bold text-sm leading-relaxed">
                        <p className="whitespace-pre-line m-0 font-bold select-text">{text}</p>
                      </div>
                    ) : (
                      <div className="max-w-[92%] rounded-2xl rounded-tl-xs px-4 py-3 shadow-sm border border-slate-200 bg-white text-slate-900 text-sm leading-relaxed">
                        <MessageResponse className="[&_p]:leading-relaxed [&_p]:font-medium [&_p]:text-slate-900 [&_strong]:font-black [&_strong]:text-slate-950 [&_img]:rounded-xl [&_img]:border [&_img]:border-slate-200 [&_img]:my-2.5 [&_img]:max-h-52 [&_img]:w-auto [&_img]:object-contain [&_img]:bg-white [&_img]:p-1.5">
                          {text}
                        </MessageResponse>
                      </div>
                    )}
                  </div>
                )}

                {tintOrder && (
                  <div className="w-full flex justify-center my-3">
                    <PaintTintOrderCard
                      order={tintOrder}
                      onStatusChange={(newStatus) => {
                        void submit(
                          `עדכון סטטוס כרטיס גיוון מס׳ ${tintOrder.orderNumber}: [${newStatus}]`,
                        );
                      }}
                    />
                  </div>
                )}

                {foundColor && !tintOrder && (
                  <div className="w-full flex justify-center my-2">
                    <ChatColorCard
                      color={foundColor}
                      onColorChange={(newColor) => {
                        setActiveColorOverrides((prev) => ({
                          ...prev,
                          [message.id]: newColor,
                        }));
                        void submit(
                          `אני רוצה להחליף לגוון ${newColor.name} (${newColor.code}) מבית ${newColor.brand} [COLOR_CARD:${newColor.code}].`,
                        );
                      }}
                      onOpenPalette={() => setPaletteOpen(true)}
                      onOrderSuccess={(summary) => {
                        void submit(summary);
                      }}
                    />
                  </div>
                )}
              </React.Fragment>
            );
          })}

          {busy && (
            <Shimmer className="px-1 text-sm font-medium">
              נועה בודקת נתונים טכניים ומחשבת עבורך...
            </Shimmer>
          )}
          {error && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive space-y-2">
              <p className="font-semibold">חלה שגיאה זמנית בהתחברות לשירות.</p>
              <Button size="sm" variant="secondary" className="h-7 text-xs font-semibold" asChild>
                <a
                  href={whatsappLink(
                    `שלום מוקד סבן, אני מתעניין במוצר ${product.name} (מק״ט ${product.sku}).`,
                    whatsappNumber,
                  )}
                  target="_blank"
                  rel="noreferrer"
                >
                  מעבר לוואטסאפ מוקד סבן
                </a>
              </Button>
            </div>
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>

      {pickupOrder && (
        <div className="space-y-2.5 border-t bg-accent/80 p-3 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-[#f59e0b] text-[#0f172a] px-2.5 py-0.5 text-[11px] font-black">
              כרטיס איסוף עצמי מוכן
            </span>
            <span className="text-[11px] font-bold text-muted-foreground">
              {pickupOrder.status || "נקלטה"}
            </span>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              className="flex-1 font-bold text-xs bg-[#f59e0b] hover:bg-amber-400 text-[#0f172a]"
              onClick={() => void dispatchPickup(pickupOrder)}
            >
              שדר כרטיס לדלפק
            </Button>
            <Button size="sm" variant="secondary" className="flex-1 font-bold text-xs" asChild>
              <a
                href={whatsappLink(getWhatsappPickupMessage(pickupOrder), whatsappNumber)}
                target="_blank"
                rel="noreferrer"
              >
                שליחה בוואטסאפ
              </a>
            </Button>
          </div>
        </div>
      )}

      {!pickupOrder && order && (
        <div className="space-y-2 border-t bg-accent/60 px-3 py-2">
          <p className="text-xs font-semibold">
            סיכום: {order.quantity} {product.unitLabel} · {product.name}
          </p>
          <div className="flex gap-2">
            <Button size="sm" className="flex-1" onClick={dispatch}>
              שדר לדלפק המכירות
            </Button>
            <Button size="sm" variant="secondary" className="flex-1" asChild>
              <a
                href={whatsappLink(
                  `שלום, מעוניין באיסוף עצמי של ${product.name} (מק״ט ${product.sku}) — כמות: ${order.quantity} ${product.unitLabel}.`,
                  whatsappNumber,
                )}
                target="_blank"
                rel="noreferrer"
              >
                שליחה בוואטסאפ
              </a>
            </Button>
          </div>
        </div>
      )}

      <div className="border-t bg-card px-3 py-2 space-y-1.5">
        {!productOnly && (
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-300 hover:bg-amber-500/20"
            >
              <Palette className="size-3.5 text-amber-600" />
              <span>מניפת גוונים (טמבור & נירלט)</span>
            </button>
          </div>
        )}

        <PromptInput
          onSubmit={(_message, event) => {
            event.preventDefault();
            void submit();
          }}
        >
          <PromptInputTextarea
            ref={textareaRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={
              productOnly
                ? `שאל על ${product.name} (מ״ר, משקל, יישום)...`
                : "רשום מוצרים, כמויות, סניף מבוקש או שעת הגעה..."
            }
          />
          <PromptInputFooter className="justify-end">
            <PromptInputSubmit status={status} disabled={!input.trim() || busy}>
              <Send className="size-4" />
            </PromptInputSubmit>
          </PromptInputFooter>
        </PromptInput>
      </div>

      {!productOnly && (
        <ColorPaletteDrawer
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          onSelectColor={handleSelectPaletteColor}
        />
      )}
    </>
  );
}
