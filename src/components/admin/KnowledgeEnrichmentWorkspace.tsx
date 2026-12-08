import { Link } from "@tanstack/react-router";
import type { User } from "firebase/auth";
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  Check,
  CheckCircle2,
  CheckSquare,
  Cloud,
  Copy,
  ExternalLink,
  FileSearch,
  Filter,
  Globe,
  Layers,
  Loader2,
  LogIn,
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
import { ApprovalDiffAndHistoryPanel } from "@/components/admin/ApprovalDiffAndHistoryPanel";
import { EnrichmentProductTable } from "@/components/admin/EnrichmentProductTable";
import { ExternalPromptAndPastePanel } from "@/components/admin/ExternalPromptAndPastePanel";
import { NoaAiPreviewCard } from "@/components/admin/NoaAiPreviewCard";
import { SmartComplementModal } from "@/components/admin/SmartComplementModal";
import {
  loadLocalEnrichmentState,
  saveProductEnrichmentToCloud,
  subscribeEnrichmentWorkspace,
} from "@/lib/enrichmentCloudSync";
import {
  buildExternalSearchPrompt,
  computeCategoryMetrics,
  computeProductMetrics,
  SABAN_CATALOG_CACHE_KEY,
  type GapType,
  type SmartEnrichmentFilter,
} from "@/lib/enrichment-metrics";
import {
  getCurrentFirebaseIdToken,
  googleSignInForDrive,
  initGoogleWorkspaceAuth,
} from "@/lib/firebaseClient";
import {
  buildCatalogIndex,
  extractDomainFromUrl,
  findSmartComplementsForProduct,
  isOfficialManufacturerSource,
  makeRelationshipId,
  type SmartComplementSolution,
} from "@/lib/product-relationships";
import { normalizeSku, skusMatch, type Product } from "@/lib/sku";
import type {
  CanonicalAuditFieldKey,
  CanonicalFieldAuditRecord,
  EnrichmentHistoryEntry,
  EnrichmentScoreComponentKey,
  EnrichmentSnapshot,
  EnrichmentWorkflowStatus,
  ProductCloudEnrichmentDoc,
  ProductFiveStepEnrichment,
  ProductRelationship,
  RelationshipType,
  TargetedFieldSearchResult,
  TargetedSearchFieldKey,
} from "@/types/enrichment";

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
type QuickGapFilter = SmartEnrichmentFilter;

const UI_STATE_KEY = "SABAN_ENRICH_UI_STATE_V1";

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
  const [lastSyncedAt, setLastSyncedAt] = useState<string>("");
  const [lastChecksum, setLastChecksum] = useState<string>("");
  const [autoPollEnabled, setAutoPollEnabled] = useState<boolean>(true);

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [cloudDocsBySku, setCloudDocsBySku] = useState<Record<string, ProductCloudEnrichmentDoc>>(
    {},
  );
  const [relationshipsByBaseSku, setRelationshipsByBaseSku] = useState<
    Record<string, ProductRelationship[]>
  >({});
  const [historyEntries, setHistoryEntries] = useState<EnrichmentHistoryEntry[]>([]);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>("external");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("הכל");
  const [gapFilter, setGapFilter] = useState<QuickGapFilter>("all");
  const [selectedSku, setSelectedSku] = useState<string>(initialProducts[0]?.sku || "");
  const [baseContextStack, setBaseContextStack] = useState<string[]>([]);
  const [checkedSkus, setCheckedSkus] = useState<Record<string, boolean>>({});
  const [updatedBy, setUpdatedBy] = useState<string>("ראמי מסארווה");
  const [uiHydrated, setUiHydrated] = useState(false);

  const [rowStates, setRowStates] = useState<Record<string, RowEnrichmentState>>({});
  const [smartComplementModal, setSmartComplementModal] = useState<SmartComplementSolution | null>(
    null,
  );
  const [batchProgress, setBatchProgress] = useState<{
    running: boolean;
    completed: number;
    total: number;
    currentSku: string;
  }>({ running: false, completed: 0, total: 0, currentSku: "" });
  const batchAbortRef = useRef<boolean>(false);
  const commandSectionRef = useRef<HTMLDivElement | null>(null);
  const inspectorRef = useRef<HTMLDivElement | null>(null);
  const [savingAll, setSavingAll] = useState<boolean>(false);
  const [copiedCategoryName, setCopiedCategoryName] = useState<string | null>(null);
  const [searchingFieldKey, setSearchingFieldKey] = useState<string | null>(null);

  // Restore saved filters & working position cleanly
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(UI_STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          activeTab?: WorkspaceTab;
          searchQuery?: string;
          selectedCategory?: string;
          gapFilter?: QuickGapFilter;
          selectedSku?: string;
          updatedBy?: string;
        };
        if (parsed.activeTab) setActiveTab(parsed.activeTab);
        if (typeof parsed.searchQuery === "string") setSearchQuery(parsed.searchQuery);
        if (parsed.selectedCategory) setSelectedCategory(parsed.selectedCategory);
        if (parsed.gapFilter) setGapFilter(parsed.gapFilter);
        if (parsed.selectedSku) setSelectedSku(parsed.selectedSku);
        if (parsed.updatedBy) setUpdatedBy(parsed.updatedBy);
      }
    } catch {
      // Ignore storage error
    }
    // Load local enrichment fallback immediately
    const local = loadLocalEnrichmentState();
    if (Object.keys(local.docsBySku).length > 0) {
      setCloudDocsBySku(local.docsBySku);
    }
    const grouped: Record<string, ProductRelationship[]> = {};
    for (const rel of Object.values(local.relationships)) {
      const arr = grouped[rel.base_sku] || [];
      arr.push(rel);
      grouped[rel.base_sku] = arr;
    }
    if (Object.keys(grouped).length > 0) {
      setRelationshipsByBaseSku(grouped);
    }
    if (local.history.length > 0) {
      setHistoryEntries(local.history);
    }
    setUiHydrated(true);
  }, []);

  useEffect(() => {
    if (!uiHydrated || typeof window === "undefined") return;
    try {
      window.localStorage.setItem(
        UI_STATE_KEY,
        JSON.stringify({
          activeTab,
          searchQuery,
          selectedCategory,
          gapFilter,
          selectedSku,
          updatedBy,
        }),
      );
    } catch {
      // Ignore quota errors
    }
  }, [uiHydrated, activeTab, searchQuery, selectedCategory, gapFilter, selectedSku, updatedBy]);

  // Firebase Auth & Firestore Real-Time Listeners
  useEffect(() => {
    let unsubCloud = () => {};
    const unsubAuth = initGoogleWorkspaceAuth(
      (user) => {
        setFirebaseUser(user);
        unsubCloud();
        unsubCloud = subscribeEnrichmentWorkspace({
          onDocs: (docs) => {
            setCloudDocsBySku((prev) => ({ ...prev, ...docs }));
          },
          onRelationships: (rels) => {
            setRelationshipsByBaseSku((prev) => ({ ...prev, ...rels }));
          },
          onHistory: (entries) => {
            if (entries.length > 0) setHistoryEntries(entries);
          },
          onError: (errMsg) => {
            console.warn("Enrichment Firestore listener warning:", errMsg);
          },
        });
      },
      () => {
        setFirebaseUser(null);
        unsubCloud();
      },
    );

    return () => {
      unsubCloud();
      unsubAuth();
    };
  }, []);

  useEffect(() => {
    if (products.length > 0) {
      persistCatalogCache(products, dataSource);
    }
  }, [products, dataSource]);

  useEffect(() => {
    if (initialProducts.length > 0 && initialSource !== "fallback") return;
    let cancelled = false;

    if (typeof window !== "undefined") {
      try {
        const raw = window.localStorage.getItem(SABAN_CATALOG_CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as { products?: Product[]; source?: string };
          if (Array.isArray(parsed.products) && parsed.products.length > 0) {
            setProducts(parsed.products);
            setDataSource(parsed.source || "cache");
            setSelectedSku((prev) => prev || parsed.products?.[0]?.sku || "");
          }
        }
      } catch {
        // Ignore invalid local storage JSON
      }
    }

    setIsRefreshingCatalog(true);
    void (async () => {
      try {
        const mod = await import("@/lib/lobby.functions");
        const res = await mod.getLobbyProducts();
        if (!cancelled && res?.products?.length) {
          setProducts(res.products);
          setDataSource(res.source);
          setLastSyncedAt(new Date().toLocaleTimeString("he-IL"));
          persistCatalogCache(res.products, res.source);
          setSelectedSku((prev) => prev || res.products[0]?.sku || "");
        }
      } catch {
        if (!cancelled) {
          toast.error("לא ניתן היה לטעון את הקטלוג מגליון מילון_לוגיסט");
        }
      } finally {
        if (!cancelled) {
          setIsRefreshingCatalog(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [initialProducts.length, initialSource]);

  const handleRefreshCatalog = useCallback(async () => {
    setIsRefreshingCatalog(true);
    try {
      const mod = await import("@/lib/lobby.functions");
      const res = await mod.refreshLobbyCatalog();
      if (res?.products?.length) {
        setProducts(res.products);
        setDataSource(res.source);
        setLastSyncedAt(new Date().toLocaleTimeString("he-IL"));
        persistCatalogCache(res.products, res.source);
        setSelectedSku((prev) => prev || res.products[0]?.sku || "");
        toast.success(
          `הקטלוג רוענן ממילון_לוגיסט (${res.products.length.toLocaleString()} מוצרים)`,
        );
      }
    } catch {
      toast.error("לא ניתן היה לרענן את הקטלוג מגליון מילון_לוגיסט");
    } finally {
      setIsRefreshingCatalog(false);
    }
  }, []);

  // Controlled change-detection polling (checks checksum every 45s; refreshes only when sheet changes)
  useEffect(() => {
    if (!autoPollEnabled) return;
    const timer = window.setInterval(async () => {
      try {
        const res = await fetch("/api/sheets-sync", { method: "GET" });
        if (!res.ok) return;
        const data = (await res.json()) as {
          catalogChecksum?: string;
          timestamp?: string;
        };
        if (data.catalogChecksum && lastChecksum && data.catalogChecksum !== lastChecksum) {
          setLastChecksum(data.catalogChecksum);
          await handleRefreshCatalog();
        } else if (data.catalogChecksum && !lastChecksum) {
          setLastChecksum(data.catalogChecksum);
          setLastSyncedAt(new Date().toLocaleTimeString("he-IL"));
        }
      } catch {
        // Ignore transient network polling error
      }
    }, 45_000);

    return () => window.clearInterval(timer);
  }, [autoPollEnabled, lastChecksum, handleRefreshCatalog]);

  const catalogIndex = useMemo(() => buildCatalogIndex(products), [products]);

  const productMetricsMap = useMemo(() => {
    const map = new Map<string, ReturnType<typeof computeProductMetrics>>();
    for (const p of products) {
      const norm = normalizeSku(p.sku);
      const cloudDoc = cloudDocsBySku[norm];
      const storedRelationships = relationshipsByBaseSku[norm];
      map.set(
        p.sku,
        computeProductMetrics(p, products, {
          catalogIndex,
          ...(cloudDoc ? { cloudDoc } : {}),
          ...(storedRelationships ? { storedRelationships } : {}),
        }),
      );
    }
    return map;
  }, [products, catalogIndex, cloudDocsBySku, relationshipsByBaseSku]);

  const categorySummary = useMemo(
    () =>
      computeCategoryMetrics(products, products, {
        cloudDocsBySku,
        relationshipsByBaseSku,
      }),
    [products, cloudDocsBySku, relationshipsByBaseSku],
  );

  const activeCategoryStats = useMemo(() => {
    if (selectedCategory === "הכל") return categorySummary.overall;
    return (
      categorySummary.byCategory.find((c) => c.category === selectedCategory) ||
      categorySummary.overall
    );
  }, [categorySummary, selectedCategory]);

  const readyCount = useMemo(
    () =>
      Object.values(rowStates).filter((r) => r.status === "ready").length +
      Object.values(cloudDocsBySku).filter((d) => d.workflowStatus === "PENDING_APPROVAL").length,
    [rowStates, cloudDocsBySku],
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategory !== "הכל" && (p.category || "כללי").trim() !== selectedCategory) {
        return false;
      }
      const m = productMetricsMap.get(p.sku);
      if (gapFilter === "ready_to_save" || gapFilter === "ready_for_approval") {
        const isPending =
          rowStates[p.sku]?.status === "ready" ||
          cloudDocsBySku[normalizeSku(p.sku)]?.workflowStatus === "PENDING_APPROVAL";
        if (!isPending) return false;
      } else if (gapFilter === "no_knowledge") {
        if (!m?.flags.hasNoKnowledge) return false;
      } else if (gapFilter === "no_manufacturer_source") {
        if (m?.flags.hasManufacturerSource) return false;
      } else if (gapFilter === "no_spec") {
        if (m?.flags.hasSpec) return false;
      } else if (gapFilter === "no_image") {
        if (m?.flags.hasImage) return false;
      } else if (gapFilter === "no_video") {
        if (m?.flags.hasVideo) return false;
      } else if (gapFilter === "missing_complements") {
        if (m?.flags.hasRelationships) return false;
      } else if (gapFilter === "unverified_required") {
        if (!m?.flags.hasUnverifiedRequired) return false;
      } else if (gapFilter !== "all" && m) {
        if (!m.missingGaps.includes(gapFilter)) return false;
      }
      if (!q) return true;
      const cloudText = cloudDocsBySku[normalizeSku(p.sku)]?.enrichedText || "";
      const hay =
        `${p.sku} ${p.name} ${p.category} ${p.brand || ""} ${p.slangKeywords || ""} ${p.techSpec || ""} ${cloudText}`.toLowerCase();
      return hay.includes(q);
    });
  }, [
    products,
    productMetricsMap,
    searchQuery,
    selectedCategory,
    gapFilter,
    rowStates,
    cloudDocsBySku,
  ]);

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
    () => products.find((p) => skusMatch(p.sku, selectedSku)) || filteredProducts[0] || products[0],
    [products, filteredProducts, selectedSku],
  );

  const activeCloudDoc = activeProduct
    ? cloudDocsBySku[normalizeSku(activeProduct.sku)]
    : undefined;
  const activeRelationships = activeProduct
    ? relationshipsByBaseSku[normalizeSku(activeProduct.sku)]
    : undefined;
  const activeRowState = activeProduct ? rowStates[activeProduct.sku] : undefined;

  const currentBaseContextSku =
    baseContextStack.length > 0 ? baseContextStack[baseContextStack.length - 1] : null;
  const currentBaseContextProduct = currentBaseContextSku
    ? products.find((p) => skusMatch(p.sku, currentBaseContextSku))
    : null;

  const inspectRelatedSku = useCallback(
    (relatedSku: string, baseSku: string) => {
      const target = products.find((p) => skusMatch(p.sku, relatedSku));
      if (!target) {
        toast.error(`מק״ט ${relatedSku} אינו קיים באינדקס מילון_לוגיסט.`);
        return;
      }
      setBaseContextStack((prev) =>
        prev[prev.length - 1] === baseSku ? prev : [...prev, baseSku],
      );
      setSelectedSku(target.sku);
      window.requestAnimationFrame(() => {
        inspectorRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    },
    [products],
  );

  const returnToBaseProduct = useCallback(() => {
    setBaseContextStack((prev) => {
      if (prev.length === 0) return prev;
      const next = [...prev];
      const baseSku = next.pop()!;
      setSelectedSku(baseSku);
      return next;
    });
  }, []);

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

  const scrollToCommandBlock = useCallback(() => {
    if (typeof window === "undefined") return;
    window.requestAnimationFrame(() => {
      commandSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  const copyCommandForSelection = useCallback(
    async (categoryName: string, targetGap: QuickGapFilter, silentFallback = false) => {
      const normalizedGap: GapType | "all" =
        targetGap === "weight" ||
        targetGap === "application" ||
        targetGap === "slang" ||
        targetGap === "image" ||
        targetGap === "video" ||
        targetGap === "spec"
          ? targetGap
          : targetGap === "no_spec"
            ? "spec"
            : targetGap === "no_image"
              ? "image"
              : targetGap === "no_video"
                ? "video"
                : "all";

      const matchingProducts = products.filter((p) => {
        if (categoryName !== "הכל" && (p.category || "כללי").trim() !== categoryName) {
          return false;
        }
        const m = productMetricsMap.get(p.sku);
        if (normalizedGap !== "all") {
          return Boolean(m?.missingGaps.includes(normalizedGap));
        }
        return !m || m.score < 90 || m.missingGaps.length > 0;
      });

      const targetSlice = (
        matchingProducts.length > 0
          ? matchingProducts
          : products.filter(
              (p) => categoryName === "הכל" || (p.category || "כללי").trim() === categoryName,
            )
      ).slice(0, 20);

      const prioritizedFields: GapType[] =
        normalizedGap !== "all"
          ? [
              normalizedGap,
              ...(["weight", "application", "slang", "spec", "image", "video"] as GapType[]).filter(
                (f) => f !== normalizedGap,
              ),
            ]
          : ["weight", "application", "slang", "spec", "image", "video"];

      const prompt = buildExternalSearchPrompt({
        targetProducts: targetSlice,
        catalog: products,
        targetFields: prioritizedFields,
        customInstructions:
          'אמת מול דפי יצרן (Sika, תרמוקיר, כרמית, טמבור, נירלט, Knauf, נשר) ותקנים ישראליים (ת"י). אל תכלול מחירים. ציין כלל 5 טון והתאם מוצרי חובה/משלימים אך ורק למק״טים הקיימים במילון_לוגיסט.',
        categoryName,
        focusedGap: normalizedGap,
      });

      try {
        await navigator.clipboard.writeText(prompt);
        setCopiedCategoryName(categoryName);
        setTimeout(
          () => setCopiedCategoryName((prev) => (prev === categoryName ? null : prev)),
          2400,
        );
        toast.success(`פקודת חיפוש מקצועית עבור "${categoryName}" עודכנה והועתקה ללוח!`);
      } catch {
        if (!silentFallback) {
          toast.error("לא ניתן להעתיק אוטומטית — לחץ על כפתור ההעתקה בבלוק הפקודה למטה.");
        }
      }
    },
    [products, productMetricsMap],
  );

  const selectCategoryAndUpdateCommand = useCallback(
    (categoryName: string, shouldCopy = true) => {
      setSelectedCategory(categoryName);
      setActiveTab("external");
      if (shouldCopy) {
        void copyCommandForSelection(categoryName, gapFilter, true);
      }
    },
    [copyCommandForSelection, gapFilter],
  );

  const navigateToMissingGap = useCallback(
    (gap: QuickGapFilter, shouldScroll = true) => {
      setGapFilter(gap);
      if (shouldScroll) {
        setActiveTab("external");
        void copyCommandForSelection(selectedCategory, gap, true);
        scrollToCommandBlock();
      }
    },
    [copyCommandForSelection, scrollToCommandBlock, selectedCategory],
  );

  const buildSnapshotForProduct = useCallback(
    (prod: Product): EnrichmentSnapshot => {
      const norm = normalizeSku(prod.sku);
      const doc = cloudDocsBySku[norm];
      const rels = relationshipsByBaseSku[norm] || [];
      return {
        weightKg: doc?.weightKg ?? prod.unitWeightKg ?? 0,
        enrichedText:
          doc?.enrichedText ||
          [prod.slangKeywords, prod.techSpec ? `מידע טכני: ${prod.techSpec}` : ""]
            .filter(Boolean)
            .join(" | "),
        imageUrl: doc?.mediaAndDocs.imageUrl || (prod.hasRealImage && prod.image ? prod.image : ""),
        videoUrl: doc?.mediaAndDocs.videoUrl || prod.videoUrl || prod.mediaUrl || "",
        technicalSheetUrl:
          doc?.mediaAndDocs.technicalSheetUrl || prod.tdsUrl || prod.manufacturerUrl || "",
        installationGuideUrl: doc?.mediaAndDocs.installationGuideUrl || "",
        manufacturer: doc?.manufacturer || prod.brand || "",
        sourceDomain: doc?.mediaAndDocs.sourceDomain || "",
        verificationStatus: doc?.verificationStatus || "UNVERIFIED",
        workflowStatus: doc?.workflowStatus || "DRAFT",
        notApplicableFields: doc?.notApplicableFields || [],
        complementarySkus: rels.map((r) => r.related_sku),
        relationships: rels,
        ...(doc?.salesEngine ? { salesEngine: doc.salesEngine } : {}),
      };
    },
    [cloudDocsBySku, relationshipsByBaseSku],
  );

  const saveDirectToSheet = useCallback(
    async (payload: {
      sku: string;
      weightKg: number;
      enrichedText: string;
      complementarySkus: string[];
      imageUrl: string;
      videoUrl: string;
      manufacturer?: string;
      commercialAltName?: string;
      officialProductPageUrl?: string;
      technicalSheetUrl?: string;
      installationGuideUrl?: string;
      workflowStatus?: EnrichmentWorkflowStatus;
    }): Promise<boolean> => {
      const cleanText = payload.enrichedText.trim();
      if (!cleanText) {
        toast.error("אין טקסט מועשר לשמירה");
        return false;
      }

      const prod = products.find((p) => skusMatch(p.sku, payload.sku));
      const normSku = normalizeSku(payload.sku);
      const existingDoc = cloudDocsBySku[normSku];
      const previousSnapshot = prod
        ? buildSnapshotForProduct(prod)
        : {
            weightKg: 0,
            enrichedText: "",
            imageUrl: "",
            videoUrl: "",
            technicalSheetUrl: "",
            installationGuideUrl: "",
            manufacturer: "",
            sourceDomain: "",
            verificationStatus: "UNVERIFIED" as const,
            workflowStatus: "DRAFT" as const,
            notApplicableFields: [],
            complementarySkus: [],
            relationships: [],
          };

      const targetWorkflow: EnrichmentWorkflowStatus = payload.workflowStatus || "APPROVED";
      const sourceUrl =
        payload.technicalSheetUrl?.trim() || existingDoc?.mediaAndDocs.technicalSheetUrl || "";
      const officialPageUrl =
        payload.officialProductPageUrl?.trim() ||
        existingDoc?.officialProductPageUrl ||
        existingDoc?.mediaAndDocs?.officialProductPageUrl ||
        "";
      const commercialAltName =
        payload.commercialAltName?.trim() ||
        existingDoc?.commercialAltName ||
        existingDoc?.mediaAndDocs?.commercialAltName ||
        "";
      const checkUrl = officialPageUrl || sourceUrl;
      const cleanMfg = (payload.manufacturer ?? existingDoc?.manufacturer ?? "").trim();
      const officialCheck = isOfficialManufacturerSource(
        checkUrl,
        `${cleanMfg} ${commercialAltName} ${prod?.name || ""}`,
      );
      const hasVerifiedUrl =
        officialCheck.isOfficial && Boolean(cleanMfg) && !/סבן|saban/i.test(cleanMfg);
      const nowIso = new Date().toISOString();

      const nextDoc: ProductCloudEnrichmentDoc = {
        sku: normSku,
        officialName: prod?.name || `מק״ט ${normSku}`,
        manufacturer: cleanMfg,
        ...(commercialAltName ? { commercialAltName } : {}),
        ...(officialPageUrl ? { officialProductPageUrl: officialPageUrl } : {}),
        mediaAndDocs: {
          imageUrl: payload.imageUrl.trim(),
          videoUrl: payload.videoUrl.trim(),
          technicalSheetUrl: sourceUrl,
          installationGuideUrl:
            payload.installationGuideUrl?.trim() ||
            existingDoc?.mediaAndDocs.installationGuideUrl ||
            "",
          sourceDomain: officialCheck.domain || extractDomainFromUrl(checkUrl),
          verifiedAt: hasVerifiedUrl ? nowIso : existingDoc?.mediaAndDocs.verifiedAt || "",
          ...(officialPageUrl ? { officialProductPageUrl: officialPageUrl } : {}),
          ...(commercialAltName ? { commercialAltName } : {}),
          ...(existingDoc?.notApplicableJustifications
            ? { notApplicableJustifications: existingDoc.notApplicableJustifications }
            : existingDoc?.mediaAndDocs?.notApplicableJustifications
              ? {
                  notApplicableJustifications: existingDoc.mediaAndDocs.notApplicableJustifications,
                }
              : {}),
          ...(existingDoc?.fieldAuditRecords
            ? { fieldAuditRecords: existingDoc.fieldAuditRecords }
            : existingDoc?.mediaAndDocs?.fieldAuditRecords
              ? { fieldAuditRecords: existingDoc.mediaAndDocs.fieldAuditRecords }
              : {}),
        },
        verificationStatus: hasVerifiedUrl ? "VERIFIED" : "UNVERIFIED",
        workflowStatus: targetWorkflow,
        notApplicableFields: existingDoc?.notApplicableFields || [],
        ...(existingDoc?.notApplicableJustifications
          ? { notApplicableJustifications: existingDoc.notApplicableJustifications }
          : {}),
        ...(existingDoc?.fieldAuditRecords
          ? { fieldAuditRecords: existingDoc.fieldAuditRecords }
          : {}),
        weightKg: payload.weightKg,
        enrichedText: cleanText,
        groundingSources: existingDoc?.groundingSources || [],
        ...(existingDoc?.salesEngine ? { salesEngine: existingDoc.salesEngine } : {}),
        lastVerifiedAt: hasVerifiedUrl ? nowIso : existingDoc?.lastVerifiedAt || "",
        updatedAt: nowIso,
        updatedByUid: firebaseUser?.uid || "pin-admin",
        updatedByEmail: firebaseUser?.email || "admin@h-saban.local",
      };

      const existingRels = relationshipsByBaseSku[normSku] || [];

      // If saving DRAFT / PENDING_APPROVAL only, persist in Cloud + History without modifying Sheet!
      if (targetWorkflow !== "APPROVED") {
        const res = await saveProductEnrichmentToCloud({
          docData: nextDoc,
          ...(existingDoc ? { existingDoc } : {}),
          relationships: existingRels,
          previousSnapshot,
          action: "save",
          actorName: updatedBy.trim() || "ראמי מסארווה",
          note: "נשמרה טיוטה לבדיקת מנהל בענן",
        });
        setCloudDocsBySku((prev) => ({ ...prev, [normSku]: nextDoc }));
        setHistoryEntries((prev) => [res.historyEntry, ...prev]);
        toast.success(
          res.syncedToFirestore
            ? `טיוטה למק״ט ${payload.sku} נשמרה בענן (ממתינה לאישור לפני כתיבה לגיליון)`
            : `טיוטה למק״ט ${payload.sku} נשמרה מקומית (התחבר ל-Google לסנכרון ענן)`,
        );
        return true;
      }

      // APPROVED -> Write back to Google Sheet מילון_לוגיסט + Firestore + Audit History
      try {
        const idToken = await getCurrentFirebaseIdToken();
        const res = await fetch("/api/sheets-sync", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
          },
          credentials: "include",
          body: JSON.stringify({
            action: "enrich_product_5steps",
            sku: payload.sku,
            weightKg: payload.weightKg,
            enrichedText: cleanText,
            complementarySkus: payload.complementarySkus,
            ...(payload.imageUrl.trim() ? { imageUrl: payload.imageUrl.trim() } : {}),
            ...(payload.videoUrl.trim() ? { videoUrl: payload.videoUrl.trim() } : {}),
            ...(sourceUrl ? { technicalSheetUrl: sourceUrl, manufacturerUrl: sourceUrl } : {}),
            verificationStatus: nextDoc.verificationStatus,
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

        const cloudRes = await saveProductEnrichmentToCloud({
          docData: nextDoc,
          ...(existingDoc ? { existingDoc } : {}),
          relationships: existingRels,
          previousSnapshot,
          action: "approve",
          actorName: updatedBy.trim() || "ראמי מסארווה",
          note: "אושר ונשמר בזמן אמת למילון_לוגיסט",
        });
        setCloudDocsBySku((prev) => ({ ...prev, [normSku]: nextDoc }));
        setHistoryEntries((prev) => [cloudRes.historyEntry, ...prev]);

        const nowLabel = new Date().toLocaleTimeString("he-IL");
        setRowStates((prev) => {
          const existing = prev[payload.sku];
          return {
            ...prev,
            [payload.sku]: {
              ...(existing || {}),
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
            skusMatch(p.sku, payload.sku)
              ? {
                  ...p,
                  ...(nextDoc.manufacturer ? { brand: nextDoc.manufacturer } : {}),
                  ...(sourceUrl ? { manufacturerUrl: sourceUrl, tdsUrl: sourceUrl } : {}),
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

        toast.success(`מק״ט ${payload.sku} אושר ונשמר בזמן אמת ל-מילון_לוגיסט`);
        return true;
      } catch {
        toast.error(`שגיאת רשת בשמירת מק״ט ${payload.sku}`);
        return false;
      }
    },
    [
      products,
      cloudDocsBySku,
      relationshipsByBaseSku,
      buildSnapshotForProduct,
      updatedBy,
      firebaseUser,
    ],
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
        const idToken = await getCurrentFirebaseIdToken();
        const res = await fetch("/api/enrich-product", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
          },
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
        const currentProd = products.find((p) => skusMatch(p.sku, sku));
        const normSku = normalizeSku(sku);

        setRowStates((prev) => ({
          ...prev,
          [sku]: {
            status: "ready",
            result: enrichment,
            editedWeightKg: enrichment.weightKg,
            editedText: enrichment.enrichedText,
            editedImageUrl:
              enrichment.mediaAndDocs?.imageUrl ||
              (currentProd?.hasRealImage && currentProd.image ? currentProd.image : ""),
            editedVideoUrl:
              enrichment.mediaAndDocs?.videoUrl ||
              currentProd?.videoUrl ||
              currentProd?.mediaUrl ||
              "",
          },
        }));

        // Build proposed relationships strictly validated against catalog
        const nowIso = new Date().toISOString();
        const nextRels: ProductRelationship[] = [
          ...(enrichment.step5Complementary.requiredFromCatalog || []).map((r) => ({
            id: makeRelationshipId(normSku, r.sku),
            base_sku: normSku,
            related_sku: r.sku,
            related_name: r.officialName,
            relationship_type: "REQUIRED" as const,
            relationship_reason: r.reason,
            application_condition: r.applicationCondition || "נדרש לפי הוראת יצרן",
            manufacturer_source: enrichment.step1Identity.manufacturer,
            technical_document_source:
              enrichment.step2Technical.technicalSheetUrl ||
              enrichment.step2Technical.manufacturerUrl,
            confidence_score: r.confidenceScore ?? 88,
            verification_status: enrichment.verificationStatus || "UNVERIFIED",
            last_verified_at: nowIso,
          })),
          ...enrichment.step5Complementary.matchedFromCatalog.map((m) => ({
            id: makeRelationshipId(normSku, m.sku),
            base_sku: normSku,
            related_sku: m.sku,
            related_name: m.officialName,
            relationship_type: "COMPLEMENTARY" as const,
            relationship_reason: m.reason,
            application_condition: m.applicationCondition || "משלים מערכת",
            manufacturer_source: enrichment.step1Identity.manufacturer,
            technical_document_source:
              enrichment.step2Technical.technicalSheetUrl ||
              enrichment.step2Technical.manufacturerUrl,
            confidence_score: m.confidenceScore ?? 85,
            verification_status: enrichment.verificationStatus || "UNVERIFIED",
            last_verified_at: nowIso,
          })),
        ];

        // Save PENDING_APPROVAL proposal to Cloud + History without modifying Sheet!
        if (currentProd) {
          const existingDoc = cloudDocsBySku[normSku];
          const proposedDoc: ProductCloudEnrichmentDoc = {
            sku: normSku,
            officialName: currentProd.name,
            manufacturer: enrichment.step1Identity.manufacturer,
            ...(enrichment.commercialAltName
              ? { commercialAltName: enrichment.commercialAltName }
              : {}),
            ...(enrichment.officialProductPageUrl
              ? { officialProductPageUrl: enrichment.officialProductPageUrl }
              : {}),
            mediaAndDocs: enrichment.mediaAndDocs || {
              imageUrl: currentProd.image || "",
              videoUrl: currentProd.videoUrl || "",
              technicalSheetUrl: enrichment.step2Technical.manufacturerUrl || "",
              installationGuideUrl: enrichment.step2Technical.installationGuideUrl || "",
              sourceDomain: enrichment.step2Technical.sourceDomain || "",
              verifiedAt: enrichment.verificationStatus === "VERIFIED" ? nowIso : "",
            },
            verificationStatus: enrichment.verificationStatus || "UNVERIFIED",
            workflowStatus: "PENDING_APPROVAL",
            notApplicableFields: existingDoc?.notApplicableFields || [],
            ...(existingDoc?.notApplicableJustifications
              ? { notApplicableJustifications: existingDoc.notApplicableJustifications }
              : {}),
            ...(enrichment.mediaAndDocs?.fieldAuditRecords
              ? { fieldAuditRecords: enrichment.mediaAndDocs.fieldAuditRecords }
              : existingDoc?.fieldAuditRecords
                ? { fieldAuditRecords: existingDoc.fieldAuditRecords }
                : {}),
            weightKg: enrichment.weightKg,
            enrichedText: enrichment.enrichedText,
            groundingSources: enrichment.groundingSources,
            ...(enrichment.salesEngine ? { salesEngine: enrichment.salesEngine } : {}),
            lastVerifiedAt: enrichment.verificationStatus === "VERIFIED" ? nowIso : "",
            updatedAt: nowIso,
            updatedByUid: firebaseUser?.uid || "pin-admin",
            updatedByEmail: firebaseUser?.email || "admin@h-saban.local",
          };
          const prevSnap = buildSnapshotForProduct(currentProd);
          const cloudRes = await saveProductEnrichmentToCloud({
            docData: proposedDoc,
            ...(existingDoc ? { existingDoc } : {}),
            relationships: nextRels,
            previousSnapshot: prevSnap,
            action: "save",
            actorName: updatedBy.trim() || "מנוע נועה AI",
            note: "הצעת AI ב-5 שלבים ממתינה לאישור מנהל",
          });
          setCloudDocsBySku((prev) => ({ ...prev, [normSku]: proposedDoc }));
          if (nextRels.length > 0) {
            setRelationshipsByBaseSku((prev) => ({ ...prev, [normSku]: nextRels }));
          }
          setHistoryEntries((prev) => [cloudRes.historyEntry, ...prev]);
        }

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
    [products, cloudDocsBySku, firebaseUser, buildSnapshotForProduct, updatedBy],
  );

  const findMissingSourceForField = useCallback(
    async (sku: string, targetField: TargetedSearchFieldKey) => {
      if (targetField === "all_missing") {
        setSearchingFieldKey(`${sku}:all_missing`);
        try {
          const res = await enrichSingleSku(sku);
          if (res.ok) {
            toast.success(`הושלם חיפוש מקורות עבור מק״ט ${sku}`);
          }
        } finally {
          setSearchingFieldKey(null);
        }
        return;
      }

      const prod = products.find((p) => skusMatch(p.sku, sku));
      if (!prod) return;
      const normSku = normalizeSku(sku);
      setSearchingFieldKey(`${sku}:${targetField}`);

      try {
        const idToken = await getCurrentFirebaseIdToken();
        const res = await fetch("/api/enrich-product", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
          },
          credentials: "include",
          body: JSON.stringify({ sku, targetField }),
        });
        const data = (await res.json()) as {
          success?: boolean;
          error?: string;
          targetedResult?: TargetedFieldSearchResult;
        };
        if (!res.ok || !data.success || !data.targetedResult) {
          toast.error(data.error || "שגיאה בחיפוש מקור חסר");
          return;
        }

        const tr = data.targetedResult;
        const existingDoc = cloudDocsBySku[normSku];
        const prevSnap = buildSnapshotForProduct(prod);
        const nowIso = tr.checkedAt || new Date().toISOString();

        const existingAudit =
          existingDoc?.fieldAuditRecords || existingDoc?.mediaAndDocs?.fieldAuditRecords || {};
        const nextAuditRec: Partial<CanonicalFieldAuditRecord> = {
          key: targetField as CanonicalAuditFieldKey,
          value: tr.status === "VERIFIED" ? tr.foundValue : "",
          ...(tr.status !== "VERIFIED" && tr.foundValue
            ? { possibleCandidate: tr.foundValue }
            : {}),
          status: tr.status,
          source: tr.source,
          ...(tr.sourceUrl ? { sourceUrl: tr.sourceUrl } : {}),
          sourceType: tr.sourceType,
          checkedAt: nowIso,
          reason: tr.reason,
        };
        const mergedAudit = {
          ...existingAudit,
          [targetField]: nextAuditRec,
        };

        const nextManufacturer =
          targetField === "manufacturer" && tr.status === "VERIFIED" && tr.foundValue
            ? tr.foundValue
            : existingDoc?.manufacturer ||
              (prod.brand && !/סבן|saban/i.test(prod.brand) ? prod.brand : "");
        const nextCommercialAlt =
          tr.commercialAltName ||
          (targetField === "commercial_alt_name" && tr.foundValue ? tr.foundValue : "") ||
          existingDoc?.commercialAltName ||
          "";
        const nextOfficialPage =
          tr.officialProductPageUrl ||
          (targetField === "official_product_page" && tr.status === "VERIFIED"
            ? tr.foundValue
            : "") ||
          existingDoc?.officialProductPageUrl ||
          "";
        const nextTdsUrl =
          tr.technicalSheetPdfUrl ||
          (targetField === "technical_sheet_pdf" && tr.status === "VERIFIED"
            ? tr.foundValue
            : "") ||
          existingDoc?.mediaAndDocs?.technicalSheetUrl ||
          "";
        const nextGuideUrl =
          tr.installationGuideUrl || existingDoc?.mediaAndDocs?.installationGuideUrl || "";
        const nextImageUrl =
          tr.imageUrl ||
          (targetField === "product_image" && tr.foundValue ? tr.foundValue : "") ||
          existingDoc?.mediaAndDocs?.imageUrl ||
          prod.image ||
          "";
        const nextVideoUrl =
          tr.videoUrl ||
          (targetField === "instructional_video" && tr.foundValue ? tr.foundValue : "") ||
          existingDoc?.mediaAndDocs?.videoUrl ||
          prod.videoUrl ||
          "";

        const mergedGrounding = Array.from(
          new Map(
            [...(existingDoc?.groundingSources || []), ...tr.groundingSources].map((g) => [
              g.uri,
              g,
            ]),
          ).values(),
        ).slice(0, 12);

        const nextDoc: ProductCloudEnrichmentDoc = {
          sku: normSku,
          officialName: prod.name,
          manufacturer: nextManufacturer,
          ...(nextCommercialAlt ? { commercialAltName: nextCommercialAlt } : {}),
          ...(nextOfficialPage ? { officialProductPageUrl: nextOfficialPage } : {}),
          mediaAndDocs: {
            imageUrl: nextImageUrl,
            videoUrl: nextVideoUrl,
            technicalSheetUrl: nextTdsUrl,
            installationGuideUrl: nextGuideUrl,
            sourceDomain:
              extractDomainFromUrl(nextOfficialPage || nextTdsUrl) ||
              existingDoc?.mediaAndDocs?.sourceDomain ||
              "",
            verifiedAt:
              tr.status === "VERIFIED" ? nowIso : existingDoc?.mediaAndDocs?.verifiedAt || "",
            ...(nextOfficialPage ? { officialProductPageUrl: nextOfficialPage } : {}),
            ...(nextCommercialAlt ? { commercialAltName: nextCommercialAlt } : {}),
            ...(existingDoc?.notApplicableJustifications
              ? { notApplicableJustifications: existingDoc.notApplicableJustifications }
              : {}),
            fieldAuditRecords: mergedAudit,
          },
          verificationStatus:
            existingDoc?.verificationStatus === "VERIFIED"
              ? "VERIFIED"
              : tr.status === "VERIFIED" && Boolean(nextManufacturer && nextOfficialPage)
                ? "VERIFIED"
                : "UNVERIFIED",
          workflowStatus: existingDoc?.workflowStatus || "PENDING_APPROVAL",
          notApplicableFields: existingDoc?.notApplicableFields || [],
          ...(existingDoc?.notApplicableJustifications
            ? { notApplicableJustifications: existingDoc.notApplicableJustifications }
            : {}),
          fieldAuditRecords: mergedAudit,
          weightKg: existingDoc?.weightKg ?? prod.unitWeightKg ?? 0,
          enrichedText:
            existingDoc?.enrichedText ||
            [prod.slangKeywords, prod.techSpec].filter(Boolean).join(" | "),
          groundingSources: mergedGrounding,
          ...(existingDoc?.salesEngine ? { salesEngine: existingDoc.salesEngine } : {}),
          lastVerifiedAt: tr.status === "VERIFIED" ? nowIso : existingDoc?.lastVerifiedAt || "",
          updatedAt: nowIso,
          updatedByUid: firebaseUser?.uid || "pin-admin",
          updatedByEmail: firebaseUser?.email || "admin@h-saban.local",
        };

        const cloudRes = await saveProductEnrichmentToCloud({
          docData: nextDoc,
          ...(existingDoc ? { existingDoc } : {}),
          relationships: relationshipsByBaseSku[normSku] || [],
          previousSnapshot: prevSnap,
          action: "save",
          actorName: updatedBy.trim() || "חיפוש מקור ממוקד",
          note: `חיפוש מקור חסר לשדה ${targetField}: ${tr.status}`,
        });
        setCloudDocsBySku((prev) => ({ ...prev, [normSku]: nextDoc }));
        setHistoryEntries((prev) => [cloudRes.historyEntry, ...prev]);

        if (tr.status === "VERIFIED") {
          toast.success(`נמצא ואומת מקור יצרן רשמי (${tr.source})`);
        } else {
          toast.info(`תוצאת חיפוש נשמרה כ-${tr.status}: ${tr.reason}`);
        }
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "שגיאה בחיפוש מקור חסר");
      } finally {
        setSearchingFieldKey(null);
      }
    },
    [
      products,
      cloudDocsBySku,
      relationshipsByBaseSku,
      buildSnapshotForProduct,
      enrichSingleSku,
      firebaseUser,
      updatedBy,
    ],
  );

  const handleToggleNotApplicable = useCallback(
    async (
      sku: string,
      key: EnrichmentScoreComponentKey | CanonicalAuditFieldKey,
      justification?: string,
    ) => {
      const prod = products.find((p) => skusMatch(p.sku, sku));
      if (!prod) return;
      const normSku = normalizeSku(sku);
      const existingDoc = cloudDocsBySku[normSku];
      const currentJustifications = {
        ...(existingDoc?.notApplicableJustifications ||
          existingDoc?.mediaAndDocs?.notApplicableJustifications ||
          {}),
      };
      const isAlreadyNa = Boolean(currentJustifications[key]);

      if (!isAlreadyNa && (!justification || justification.trim().length < 5)) {
        toast.error("סימון NOT_APPLICABLE מחייב הצדקה מקצועית (לפחות 5 תווים).");
        return;
      }

      if (isAlreadyNa) {
        delete currentJustifications[key];
      } else if (justification) {
        currentJustifications[key] = justification.trim();
      }

      const currentNa = existingDoc?.notApplicableFields || [];
      const nextNa = isAlreadyNa
        ? currentNa.filter((k) => k !== key)
        : Array.from(new Set([...currentNa, key as EnrichmentScoreComponentKey]));

      const prevSnap = buildSnapshotForProduct(prod);
      const nowIso = new Date().toISOString();
      const nextDoc: ProductCloudEnrichmentDoc = existingDoc
        ? {
            ...existingDoc,
            notApplicableFields: nextNa,
            notApplicableJustifications: currentJustifications,
            mediaAndDocs: {
              ...existingDoc.mediaAndDocs,
              notApplicableJustifications: currentJustifications,
            },
            updatedAt: nowIso,
          }
        : {
            sku: normSku,
            officialName: prod.name,
            manufacturer: prod.brand && !/סבן|saban/i.test(prod.brand) ? prod.brand : "",
            mediaAndDocs: {
              imageUrl: prod.hasRealImage && prod.image ? prod.image : "",
              videoUrl: prod.videoUrl || prod.mediaUrl || "",
              technicalSheetUrl: prod.tdsUrl || "",
              installationGuideUrl: "",
              sourceDomain: "",
              verifiedAt: "",
              notApplicableJustifications: currentJustifications,
            },
            verificationStatus: "UNVERIFIED",
            workflowStatus: "DRAFT",
            notApplicableFields: nextNa,
            notApplicableJustifications: currentJustifications,
            weightKg: prod.unitWeightKg ?? 0,
            enrichedText: [prod.slangKeywords, prod.techSpec].filter(Boolean).join(" | "),
            groundingSources: [],
            lastVerifiedAt: "",
            updatedAt: nowIso,
            updatedByUid: firebaseUser?.uid || "pin-admin",
            updatedByEmail: firebaseUser?.email || "admin@h-saban.local",
          };

      const res = await saveProductEnrichmentToCloud({
        docData: nextDoc,
        ...(existingDoc ? { existingDoc } : {}),
        relationships: relationshipsByBaseSku[normSku] || [],
        previousSnapshot: prevSnap,
        action: "save",
        actorName: updatedBy.trim() || "ראמי מסארווה",
        note: isAlreadyNa
          ? `ביטול NOT_APPLICABLE (${key})`
          : `NOT_APPLICABLE (${key}): ${currentJustifications[key]}`,
      });
      setCloudDocsBySku((prev) => ({ ...prev, [normSku]: nextDoc }));
      setHistoryEntries((prev) => [res.historyEntry, ...prev]);
      toast.success(
        isAlreadyNa ? "השדה הוחזר לחישוב פעיל" : "נשמרה הצדקת NOT_APPLICABLE (ללא העלאת ציון)",
      );
    },
    [
      products,
      cloudDocsBySku,
      relationshipsByBaseSku,
      buildSnapshotForProduct,
      firebaseUser,
      updatedBy,
    ],
  );

  const handleAdoptRelationship = useCallback(
    async (rel: ProductRelationship, asType: RelationshipType) => {
      const normBase = normalizeSku(rel.base_sku);
      const prod = products.find((p) => skusMatch(p.sku, normBase));
      if (!prod) return;
      const existingRels = relationshipsByBaseSku[normBase] || [];
      const officialRelSource = isOfficialManufacturerSource(
        rel.technical_document_source || prod.manufacturerUrl || "",
        `${rel.manufacturer_source} ${prod.name}`,
      ).isOfficial;
      const updatedRel: ProductRelationship = {
        ...rel,
        relationship_type: asType,
        verification_status: officialRelSource ? "VERIFIED" : "UNVERIFIED",
        last_verified_at: officialRelSource ? new Date().toISOString() : "",
      };
      const mergedRels = [
        ...existingRels.filter((r) => !skusMatch(r.related_sku, rel.related_sku)),
        updatedRel,
      ];

      const existingDoc = cloudDocsBySku[normBase];
      const prevSnap = buildSnapshotForProduct(prod);
      const nowIso = new Date().toISOString();
      const nextDoc: ProductCloudEnrichmentDoc = existingDoc || {
        sku: normBase,
        officialName: prod.name,
        manufacturer: prod.brand || "",
        mediaAndDocs: {
          imageUrl: prod.hasRealImage && prod.image ? prod.image : "",
          videoUrl: prod.videoUrl || prod.mediaUrl || "",
          technicalSheetUrl: prod.tdsUrl || prod.manufacturerUrl || "",
          installationGuideUrl: "",
          sourceDomain: "",
          verifiedAt: nowIso,
        },
        verificationStatus: "VERIFIED",
        workflowStatus: "PENDING_APPROVAL",
        notApplicableFields: [],
        weightKg: prod.unitWeightKg ?? 0,
        enrichedText: [prod.slangKeywords, prod.techSpec].filter(Boolean).join(" | "),
        groundingSources: [],
        lastVerifiedAt: nowIso,
        updatedAt: nowIso,
        updatedByUid: firebaseUser?.uid || "pin-admin",
        updatedByEmail: firebaseUser?.email || "admin@h-saban.local",
      };

      const res = await saveProductEnrichmentToCloud({
        docData: nextDoc,
        ...(existingDoc ? { existingDoc } : {}),
        relationships: mergedRels,
        previousSnapshot: prevSnap,
        action: "save",
        actorName: updatedBy.trim() || "ראמי מסארווה",
        note: `שויך קשר מאומת ${asType}: ${rel.related_sku}`,
      });
      setRelationshipsByBaseSku((prev) => ({ ...prev, [normBase]: mergedRels }));
      setCloudDocsBySku((prev) => ({ ...prev, [normBase]: nextDoc }));
      setHistoryEntries((prev) => [res.historyEntry, ...prev]);
      toast.success(`קשר ${rel.related_name} (${rel.related_sku}) אומץ כ-${asType}`);
    },
    [
      products,
      relationshipsByBaseSku,
      cloudDocsBySku,
      buildSnapshotForProduct,
      firebaseUser,
      updatedBy,
    ],
  );

  const handleRollbackHistory = useCallback(
    async (entry: EnrichmentHistoryEntry) => {
      const prod = products.find((p) => skusMatch(p.sku, entry.sku));
      const normSku = normalizeSku(entry.sku);
      const prev = entry.previousSnapshot;
      const currentSnap = prod ? buildSnapshotForProduct(prod) : entry.newSnapshot;
      const nowIso = new Date().toISOString();

      const restoredDoc: ProductCloudEnrichmentDoc = {
        sku: normSku,
        officialName: prod?.name || `מק״ט ${normSku}`,
        manufacturer: prev.manufacturer,
        mediaAndDocs: {
          imageUrl: prev.imageUrl,
          videoUrl: prev.videoUrl,
          technicalSheetUrl: prev.technicalSheetUrl,
          installationGuideUrl: prev.installationGuideUrl,
          sourceDomain: prev.sourceDomain,
          verifiedAt: prev.verificationStatus === "VERIFIED" ? nowIso : "",
        },
        verificationStatus: prev.verificationStatus,
        workflowStatus: prev.workflowStatus,
        notApplicableFields: prev.notApplicableFields,
        weightKg: prev.weightKg,
        enrichedText: prev.enrichedText,
        groundingSources: cloudDocsBySku[normSku]?.groundingSources || [],
        ...(prev.salesEngine ? { salesEngine: prev.salesEngine } : {}),
        lastVerifiedAt: prev.verificationStatus === "VERIFIED" ? nowIso : "",
        updatedAt: nowIso,
        updatedByUid: firebaseUser?.uid || "pin-admin",
        updatedByEmail: firebaseUser?.email || "admin@h-saban.local",
      };

      const res = await saveProductEnrichmentToCloud({
        docData: restoredDoc,
        ...(cloudDocsBySku[normSku] ? { existingDoc: cloudDocsBySku[normSku] } : {}),
        relationships: prev.relationships,
        previousSnapshot: currentSnap,
        action: "rollback",
        actorName: updatedBy.trim() || "ראמי מסארווה",
        note: `שחזור לגרסה קודמת מתאריך ${new Date(entry.createdAt).toLocaleString("he-IL")}`,
        forceOverwriteVerified: true,
      });

      setCloudDocsBySku((old) => ({ ...old, [normSku]: restoredDoc }));
      setRelationshipsByBaseSku((old) => ({ ...old, [normSku]: prev.relationships }));
      setHistoryEntries((old) => [res.historyEntry, ...old]);
      toast.success(`מק״ט ${entry.sku} שוחזר בהצלחה לגרסה הקודמת!`);
    },
    [products, buildSnapshotForProduct, cloudDocsBySku, firebaseUser, updatedBy],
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
        manufacturer: state.result.step1Identity.manufacturer,
        technicalSheetUrl:
          state.result.step2Technical.technicalSheetUrl ||
          state.result.step2Technical.manufacturerUrl,
        installationGuideUrl: state.result.step2Technical.installationGuideUrl || "",
        workflowStatus: "APPROVED",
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
          `האצווה הושלמה: ${okCount} מתוך ${candidates.length} מוצרים הועשרו וממתינים לאישור.`,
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
    toast.success(`אושרו ונשמרו ${savedOk} מתוך ${readySkus.length} מוצרים ל-מילון_לוגסטי`);
  }, [rowStates, saveRowStateToSheet]);

  const proposedSnapshotForActive = useMemo((): EnrichmentSnapshot | null => {
    if (!activeProduct) return null;
    if (activeRowState?.status === "ready" && activeRowState.result) {
      const res = activeRowState.result;
      return {
        weightKg: activeRowState.editedWeightKg ?? res.weightKg,
        enrichedText: activeRowState.editedText ?? res.enrichedText,
        imageUrl: activeRowState.editedImageUrl || res.mediaAndDocs?.imageUrl || "",
        videoUrl: activeRowState.editedVideoUrl || res.mediaAndDocs?.videoUrl || "",
        technicalSheetUrl:
          res.step2Technical.technicalSheetUrl || res.step2Technical.manufacturerUrl,
        installationGuideUrl: res.step2Technical.installationGuideUrl || "",
        manufacturer: res.step1Identity.manufacturer,
        sourceDomain: res.step2Technical.sourceDomain || "",
        verificationStatus: res.verificationStatus || "UNVERIFIED",
        workflowStatus: "PENDING_APPROVAL",
        notApplicableFields: activeCloudDoc?.notApplicableFields || [],
        complementarySkus: res.complementarySkus,
        relationships: activeRelationships || [],
        ...(res.salesEngine ? { salesEngine: res.salesEngine } : {}),
      };
    }
    if (activeCloudDoc?.workflowStatus === "PENDING_APPROVAL") {
      return buildSnapshotForProduct(activeProduct);
    }
    return null;
  }, [activeProduct, activeRowState, activeCloudDoc, activeRelationships, buildSnapshotForProduct]);

  return (
    <div dir="rtl" className="min-h-screen bg-[#f8fafc] text-[#0f172a] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#0f172a] text-white border-b border-slate-800 px-4 py-3">
        <div className="mx-auto max-w-[1440px] flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5"
            >
              <ArrowRight className="size-4" />
              <span>חזרה לקטלוג</span>
            </Link>
            <div>
              <h1 className="text-sm sm:text-base font-black flex items-center gap-2">
                <Sparkles className="size-4 text-[#f59e0b]" />
                <span>מנוע העשרת ידע והתאמת מוצרים — מילון_לוגיסט</span>
              </h1>
              <p className="text-[11px] text-slate-400">
                ח. סבן חומרי בניין (1994) בע״מ • מדד משוקלל 9 רכיבים · קשרי חובה/משלימים · סנכרון
                ענן וגיליון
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

            {firebaseUser ? (
              <span className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#047857]/25 border border-emerald-500/40 text-emerald-200 text-[11px] font-bold inline-flex items-center gap-1.5">
                <Cloud className="size-3.5 text-emerald-400" />
                <span>ענן מחובר ({firebaseUser.email})</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={async () => {
                  try {
                    await googleSignInForDrive();
                    toast.success("מחובר ל-Firebase Cloud לסנכרון קשרים והיסטוריה");
                  } catch (err) {
                    toast.error(err instanceof Error ? err.message : "שגיאה בחיבור Google");
                  }
                }}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[#f59e0b] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogIn className="size-3.5" />
                <span>חבר Firebase Cloud</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setAutoPollEnabled((v) => !v)}
              className={`min-h-[38px] px-2.5 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer ${
                autoPollEnabled
                  ? "bg-slate-800 border-emerald-500/40 text-emerald-300"
                  : "bg-slate-900 border-slate-700 text-slate-400"
              }`}
              title="בדיקת שינויים אוטומטית כל 45 שניות"
            >
              {autoPollEnabled ? "סנכרון אוטומטי פעיל" : "סנכרון ידני"}
            </button>

            <button
              type="button"
              onClick={() => void handleRefreshCatalog()}
              disabled={isRefreshingCatalog}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw
                className={`size-3.5 ${isRefreshingCatalog ? "animate-spin text-[#f59e0b]" : ""}`}
              />
              <span>
                סנכרן מילון_לוגיסט ({dataSource === "fallback" ? "גיבוי" : "מחובר"}
                {lastSyncedAt ? ` · ${lastSyncedAt}` : ""})
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1440px] px-4 py-5 space-y-5 flex-1">
        {/* Catalog Integrity Alert (Duplicates / Similar-Name Warnings) */}
        {catalogIndex.alerts.length > 0 && (
          <div className="rounded-2xl bg-amber-50 border border-amber-300 px-4 py-2.5 flex items-center justify-between gap-2 text-xs text-amber-900">
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="size-4 text-amber-600 shrink-0" />
              <span className="font-bold truncate">
                התראת תקינות אינדקס ({catalogIndex.alerts.length}):{" "}
                {catalogIndex.alerts[0]?.message}
              </span>
            </div>
          </div>
        )}

        {/* 1. Real-Time Executive KPI Cards */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <button
            type="button"
            onClick={() => navigateToMissingGap("all", true)}
            className="text-right rounded-2xl bg-[#0f172a] hover:bg-slate-900 text-white p-3.5 transition-all cursor-pointer border border-slate-800"
          >
            <span className="text-[11px] font-bold text-slate-300 block">
              ציון ידע קטגוריה ({activeCategoryStats.category})
            </span>
            <strong className="text-2xl font-black text-[#f59e0b] tabular-nums block mt-0.5">
              {activeCategoryStats.categoryKnowledgeScore}%
            </strong>
            <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-1 tabular-nums">
              <span>{activeCategoryStats.totalSkus.toLocaleString()} מק״טים</span>
              <span>· 100%: {activeCategoryStats.productsAt100Percent}</span>
              <span>· מקור: {activeCategoryStats.categorySourceScore}%</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigateToMissingGap("all", false)}
            className="text-right rounded-2xl bg-white hover:border-[#047857] border border-slate-200 p-3.5 transition-all cursor-pointer"
          >
            <span className="text-[11px] font-bold text-emerald-700 block">
              מאומתים / לא מאומתים
            </span>
            <strong className="text-2xl font-black text-[#047857] tabular-nums block mt-0.5">
              {activeCategoryStats.verifiedProducts.toLocaleString()} /{" "}
              <span className="text-amber-600">
                {activeCategoryStats.unverifiedProducts.toLocaleString()}
              </span>
            </strong>
            <span className="text-[10px] text-slate-500 block mt-1 tabular-nums">
              {activeCategoryStats.verifiedManufacturerSourcesCount} מקורות יצרן רשמיים
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigateToMissingGap("no_manufacturer_source", false)}
            className={`text-right rounded-2xl border p-3.5 transition-all cursor-pointer ${
              gapFilter === "no_manufacturer_source"
                ? "bg-amber-50 border-amber-500 ring-2 ring-amber-400/30"
                : "bg-white border-slate-200 hover:border-amber-400"
            }`}
          >
            <span className="text-[11px] font-bold text-amber-700 flex items-center justify-between gap-1">
              <span>ללא מקור יצרן</span>
              <ArrowDownLeft className="size-3" />
            </span>
            <strong className="text-xl font-black text-amber-600 tabular-nums block mt-0.5">
              {(
                activeCategoryStats.totalSkus - activeCategoryStats.verifiedManufacturerSourcesCount
              ).toLocaleString()}
            </strong>
            <span className="text-[10px] text-slate-500">לחץ לסינון מוצרים ללא מקור</span>
          </button>

          <button
            type="button"
            onClick={() => navigateToMissingGap("missing_complements", false)}
            className={`text-right rounded-2xl border p-3.5 transition-all cursor-pointer ${
              gapFilter === "missing_complements"
                ? "bg-rose-50 border-rose-500 ring-2 ring-rose-400/30"
                : "bg-white border-slate-200 hover:border-rose-400"
            }`}
          >
            <span className="text-[11px] font-bold text-rose-700 flex items-center justify-between gap-1">
              <span>חסרי קשרי מוצרים</span>
              <ArrowDownLeft className="size-3" />
            </span>
            <strong className="text-xl font-black text-rose-600 tabular-nums block mt-0.5">
              {activeCategoryStats.missingMandatoryRelationships.toLocaleString()} /{" "}
              {activeCategoryStats.missingComplementaryRelationships.toLocaleString()}
            </strong>
            <span className="text-[10px] text-slate-500">חסרי קשרי חובה / משלימים</span>
          </button>

          <button
            type="button"
            onClick={() => navigateToMissingGap("no_spec", true)}
            className={`text-right rounded-2xl border p-3.5 transition-all cursor-pointer ${
              gapFilter === "no_spec" || gapFilter === "spec"
                ? "bg-emerald-50 border-[#047857] ring-2 ring-emerald-500/30"
                : "bg-white border-slate-200 hover:border-[#047857]"
            }`}
          >
            <span className="text-[11px] font-bold text-slate-700 flex items-center justify-between gap-1">
              <span>חסרי מפרט טכני</span>
              <ArrowDownLeft className="size-3" />
            </span>
            <strong className="text-xl font-black text-slate-900 tabular-nums block mt-0.5">
              {activeCategoryStats.missingSpec.toLocaleString()}
            </strong>
            <span className="text-[10px] text-slate-500">לחץ לניווט ופקודת מפרט ות״י</span>
          </button>

          <button
            type="button"
            onClick={() => navigateToMissingGap("no_video", true)}
            className={`text-right rounded-2xl border p-3.5 transition-all cursor-pointer ${
              gapFilter === "no_video" || gapFilter === "video"
                ? "bg-amber-50 border-amber-500 ring-2 ring-amber-400/30"
                : "bg-white border-slate-200 hover:border-slate-400"
            }`}
          >
            <span className="text-[11px] font-bold text-slate-700 flex items-center justify-between gap-1">
              <span>חסר סרטון / תמונה</span>
              <ArrowDownLeft className="size-3" />
            </span>
            <strong className="text-xl font-black text-slate-900 tabular-nums block mt-0.5">
              {activeCategoryStats.missingVideo.toLocaleString()} /{" "}
              {activeCategoryStats.missingImage.toLocaleString()}
            </strong>
            <span className="text-[10px] text-slate-500">וידאו הדרכה ותמונות יצרן</span>
          </button>
        </section>

        {/* 2. Live 25+ Category Monitor & Search/Filter Toolbar */}
        <section className="rounded-2xl bg-white border border-slate-200 p-4 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h2 className="text-xs sm:text-sm font-black text-[#0f172a] flex items-center gap-1.5">
                <BarChart3 className="size-4 text-[#047857]" />
                <span>
                  מוניטור קטגוריות חי ({categorySummary.byCategory.length} קטגוריות — לחיצה מעדכנת
                  ומעתיקה פקודת מחקר)
                </span>
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                קטגוריה פעילה: <strong className="text-[#047857]">{selectedCategory}</strong> · כל
                עריכה או אישור מעדכנים מיידית את הציונים והחוסרים
              </p>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => void copyCommandForSelection(selectedCategory, gapFilter, false)}
                className="min-h-[34px] px-3 py-1 rounded-xl bg-[#f59e0b] hover:bg-amber-400 text-[#0f172a] text-[11px] font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedCategoryName === selectedCategory ? (
                  <>
                    <Check className="size-3.5" />
                    <span>פקודת {selectedCategory} הועתקה!</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-3.5" />
                    <span>העתק פקודה ל־{selectedCategory}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => selectBatchOfIncomplete(20)}
                className="min-h-[34px] px-3 py-1 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <CheckSquare className="size-3.5 text-[#f59e0b]" />
                <span>בחר 20 חסרים</span>
              </button>
              <button
                type="button"
                onClick={() => selectBatchOfIncomplete(30)}
                className="min-h-[34px] px-3 py-1 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <CheckSquare className="size-3.5 text-[#f59e0b]" />
                <span>בחר 30 חסרים</span>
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

          {/* 25+ Category Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 max-h-60 overflow-y-auto p-0.5">
            <button
              type="button"
              onClick={() => selectCategoryAndUpdateCommand("הכל", true)}
              className={`rounded-xl border px-3 py-2 text-right transition-all cursor-pointer flex flex-col justify-between gap-1 ${
                selectedCategory === "הכל"
                  ? "bg-[#0f172a] text-white border-[#0f172a]"
                  : "bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-black truncate">
                  כל הקטלוג ({categorySummary.overall.totalSkus})
                </span>
                {copiedCategoryName === "הכל" && (
                  <Check className="size-3.5 text-[#f59e0b] shrink-0" />
                )}
              </div>
              <div className="text-[10px] opacity-85 tabular-nums flex justify-between">
                <span>ממוצע {categorySummary.overall.avgScore}%</span>
                <span>מאומתים {categorySummary.overall.verifiedFullKnowledgeCount}</span>
              </div>
              <div className="h-1 rounded-full bg-black/15 overflow-hidden">
                <div
                  className="h-full bg-[#f59e0b]"
                  style={{ width: `${categorySummary.overall.enrichmentProgressPct}%` }}
                />
              </div>
            </button>

            {categorySummary.byCategory.map((cat) => {
              const isSelected = selectedCategory === cat.category;
              return (
                <button
                  key={cat.category}
                  type="button"
                  onClick={() => selectCategoryAndUpdateCommand(cat.category, true)}
                  className={`rounded-xl border px-3 py-2 text-right transition-all cursor-pointer flex flex-col justify-between gap-1 ${
                    isSelected
                      ? "bg-[#047857] text-white border-[#047857]"
                      : "bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-black truncate">
                      {cat.category} ({cat.totalSkus})
                    </span>
                  </div>
                  <div className="text-[10px] opacity-90 tabular-nums space-y-0.5">
                    <div className="flex justify-between">
                      <span>ציון {cat.avgScore}%</span>
                      <span>חסר קשר: {cat.missingRelationshipsCount}</span>
                    </div>
                    <div className="flex justify-between opacity-75">
                      <span>מקור: {cat.verifiedManufacturerSourcesCount}</span>
                      <span>מפרט חסר: {cat.missingSpec}</span>
                    </div>
                  </div>
                  <div className="h-1 rounded-full bg-black/15 overflow-hidden">
                    <div
                      className={`h-full ${isSelected ? "bg-[#f59e0b]" : "bg-[#047857]"}`}
                      style={{ width: `${cat.enrichmentProgressPct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Search & 8 Required Smart Filters + Legacy Filters */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <div className="relative">
              <Search className="size-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="חפש מק״ט, שם מוצר, יצרן, סלנג קבלנים או מילת חיפוש בערבית..."
                className="w-full h-10 pr-9 pl-3 rounded-xl border border-slate-200 bg-[#f8fafc] text-xs focus:outline-none focus:ring-2 focus:ring-[#047857]"
              />
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <Filter className="size-3.5 text-slate-400 ml-1" />
              {(
                [
                  { id: "all", label: "הכל" },
                  { id: "no_knowledge", label: "ללא ידע" },
                  { id: "no_manufacturer_source", label: "ללא מקור יצרן" },
                  { id: "no_spec", label: "ללא מפרט טכני" },
                  { id: "no_image", label: "ללא תמונה" },
                  { id: "no_video", label: "ללא סרטון" },
                  { id: "missing_complements", label: "משלימים חסרים" },
                  { id: "unverified_required", label: "חובה לא מאומת" },
                  { id: "ready_for_approval", label: `מוכנים לאישור (${readyCount})` },
                  { id: "weight", label: "חסר משקל" },
                  { id: "application", label: "חסר יישום" },
                  { id: "slang", label: "חסר סלנג/ערבית" },
                ] as Array<{ id: QuickGapFilter; label: string }>
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setGapFilter(pill.id)}
                  className={`min-h-[30px] px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                    gapFilter === pill.id
                      ? "bg-[#0f172a] text-[#f59e0b]"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Mode Switcher: External Prompt + Paste vs Internal Gemini Runner */}
        <div ref={commandSectionRef} className="scroll-mt-20 space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setActiveTab("external")}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 cursor-pointer transition-colors ${
                activeTab === "external"
                  ? "bg-[#0f172a] text-[#f59e0b]"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <FileSearch className="size-4" />
              <span>
                פקודות חיפוש מקצועיות + הדבקת ממצאים ({selectedCategory} · 20 / 30 פריטים)
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("internal_ai")}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 cursor-pointer transition-colors ${
                activeTab === "internal_ai"
                  ? "bg-[#047857] text-white"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Sparkles className="size-4" />
              <span>מנוע AI פנימי (5 שלבים + מקורות + מכירה)</span>
            </button>
          </div>

          {activeTab === "external" ? (
            <ExternalPromptAndPastePanel
              activeCategory={selectedCategory}
              activeGapFilter={gapFilter}
              activeCategoryStats={activeCategoryStats}
              selectedProducts={selectedCheckedProducts}
              filteredIncompleteProducts={incompleteFilteredProducts}
              catalog={products}
              onSelectGapFilter={(gap) => setGapFilter(gap)}
              onSaveDirect={saveDirectToSheet}
            />
          ) : (
            <section className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-black text-[#0f172a]">
                    הרצת אצווה אוטומטית עם Google Search Grounding (לא דורס לפני אישור)
                  </h2>
                  <p className="text-xs text-slate-500">
                    מאמת מקורות יצרן, מחלץ מוצרי חובה ומשלימים באינדקס מילון_לוגיסט, ושומר כהצעה
                    ממתינה לאישור.
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {!batchProgress.running ? (
                    ([5, 15, 50] as const).map((batchSize) => (
                      <button
                        key={batchSize}
                        type="button"
                        onClick={() => void runBatch(batchSize)}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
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
                      className="min-h-[38px] px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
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
                      className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#047857] hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      {savingAll ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Save className="size-3.5" />
                      )}
                      <span>אשר ושמור הכל לגיליון ({readyCount})</span>
                    </button>
                  )}
                </div>
              </div>

              {batchProgress.running && (
                <div className="rounded-xl bg-slate-900 text-white p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold flex items-center gap-2">
                      <Loader2 className="size-4 animate-spin text-[#f59e0b]" />
                      <span>מאמת מק״ט {batchProgress.currentSku}...</span>
                    </span>
                    <span className="font-mono tabular-nums">
                      {batchProgress.completed} / {batchProgress.total}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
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
        </div>

        {/* 4. Context-Preserving Related Product Breadcrumb */}
        {currentBaseContextProduct && activeProduct && (
          <div className="rounded-xl bg-[#0f172a] text-white px-4 py-2.5 flex items-center justify-between gap-3 flex-wrap border border-amber-500/40">
            <div className="text-xs flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded bg-[#f59e0b] text-[#0f172a] font-black">
                הקשר שמור
              </span>
              <span>
                צופה במוצר קשור <strong>{activeProduct.name}</strong> ({activeProduct.sku}) מתוך
                מוצר הבסיס{" "}
                <strong className="text-[#f59e0b]">
                  {currentBaseContextProduct.name} ({currentBaseContextProduct.sku})
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={returnToBaseProduct}
              className="min-h-[32px] px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowRight className="size-3.5 text-[#f59e0b]" />
              <span>חזרה למוצר הבסיס ({currentBaseContextProduct.sku})</span>
            </button>
          </div>
        )}

        {/* 5. Single-Row Smart Product Table */}
        <section className="space-y-2">
          <div className="flex items-center justify-between px-1 text-xs">
            <span className="font-black text-[#0f172a]">
              טבלת מערכת ידע וקשרים ({filteredProducts.length.toLocaleString()} מוצרים מסוננים)
            </span>
            <span className="text-slate-500">
              {selectedCheckedProducts.length} מסומנים לפקודה · לחיצה על כל מק״ט קשור שומרת את הבסיס
            </span>
          </div>

          <EnrichmentProductTable
            products={filteredProducts}
            metricsMap={productMetricsMap}
            rowStates={rowStates}
            selectedSku={activeProduct?.sku || ""}
            checkedSkus={checkedSkus}
            onSelectSku={(sku) => {
              setBaseContextStack([]);
              setSelectedSku(sku);
              window.requestAnimationFrame(() => {
                inspectorRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
              });
            }}
            onInspectRelatedSku={inspectRelatedSku}
            onToggleCheck={(sku) => setCheckedSkus((prev) => ({ ...prev, [sku]: !prev[sku] }))}
            onRunAi={(sku) => void enrichSingleSku(sku)}
            onOpenSmartComplement={(prod) => {
              const norm = normalizeSku(prod.sku);
              const doc = cloudDocsBySku[norm];
              const rels = relationshipsByBaseSku[norm];
              const sol = findSmartComplementsForProduct({
                product: prod,
                catalog: products,
                catalogIndex,
                ...(rels ? { storedRelationships: rels } : {}),
                ...(doc ? { cloudDoc: doc } : {}),
              });
              setSmartComplementModal(sol);
            }}
          />
        </section>

        {/* 6. Active Product Deep Inspector + Diff Approval + History Rollback */}
        <section ref={inspectorRef} className="space-y-4">
          {activeProduct ? (
            <>
              <NoaAiPreviewCard
                product={activeProduct}
                catalog={products}
                {...(activeCloudDoc ? { cloudDoc: activeCloudDoc } : {})}
                {...(activeRelationships ? { storedRelationships: activeRelationships } : {})}
                searchingFieldKey={searchingFieldKey}
                onFindMissingSource={findMissingSourceForField}
                onSaveDirect={saveDirectToSheet}
                onToggleNotApplicable={handleToggleNotApplicable}
                onInspectRelatedSku={inspectRelatedSku}
                onOpenSmartComplement={(prod) => {
                  const norm = normalizeSku(prod.sku);
                  const doc = cloudDocsBySku[norm];
                  const rels = relationshipsByBaseSku[norm];
                  setSmartComplementModal(
                    findSmartComplementsForProduct({
                      product: prod,
                      catalog: products,
                      catalogIndex,
                      ...(rels ? { storedRelationships: rels } : {}),
                      ...(doc ? { cloudDoc: doc } : {}),
                    }),
                  );
                }}
              />

              <ApprovalDiffAndHistoryPanel
                product={activeProduct}
                {...(activeCloudDoc ? { cloudDoc: activeCloudDoc } : {})}
                proposedSnapshot={proposedSnapshotForActive}
                historyEntries={historyEntries}
                onApproveProposal={async (snap) =>
                  saveDirectToSheet({
                    sku: activeProduct.sku,
                    weightKg: snap.weightKg,
                    enrichedText: snap.enrichedText,
                    complementarySkus: snap.complementarySkus,
                    imageUrl: snap.imageUrl,
                    videoUrl: snap.videoUrl,
                    manufacturer: snap.manufacturer,
                    technicalSheetUrl: snap.technicalSheetUrl,
                    installationGuideUrl: snap.installationGuideUrl,
                    workflowStatus: "APPROVED",
                  })
                }
                onRejectProposal={async (reason) => {
                  const norm = normalizeSku(activeProduct.sku);
                  const prevSnap = buildSnapshotForProduct(activeProduct);
                  const existingDoc = cloudDocsBySku[norm];
                  if (existingDoc) {
                    const rejectedDoc: ProductCloudEnrichmentDoc = {
                      ...existingDoc,
                      workflowStatus: "REJECTED",
                      updatedAt: new Date().toISOString(),
                    };
                    await saveProductEnrichmentToCloud({
                      docData: rejectedDoc,
                      existingDoc,
                      relationships: activeRelationships || [],
                      previousSnapshot: prevSnap,
                      action: "reject",
                      actorName: updatedBy.trim() || "ראמי מסארווה",
                      note: reason,
                    });
                    setCloudDocsBySku((prev) => ({ ...prev, [norm]: rejectedDoc }));
                  }
                  setRowStates((prev) => {
                    const copy = { ...prev };
                    delete copy[activeProduct.sku];
                    return copy;
                  });
                  toast.info(`הצעת מק״ט ${activeProduct.sku} סומנה כנדחתה.`);
                }}
                onRollbackHistory={handleRollbackHistory}
              />

              {activeRowState?.status === "error" && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-2.5 text-xs text-rose-800">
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
                <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2 flex-wrap border-b border-slate-100 pb-3">
                    <h3 className="text-sm font-black text-[#047857] flex items-center gap-1.5">
                      <CheckCircle2 className="size-4" />
                      <span>תוצאת מנוע 5 השלבים (Gemini + Google Search Grounding)</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => void saveRowStateToSheet(activeProduct.sku)}
                      className="min-h-[36px] px-4 py-1.5 rounded-xl bg-[#047857] hover:bg-emerald-800 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                    >
                      <Save className="size-3.5" />
                      <span>אשר ושמור למילון_לוגיסט</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl border border-slate-200 p-3.5 space-y-2">
                      <h4 className="font-black text-[#0f172a]">
                        שלב 1 — זיהוי, יצרן וסלנג (
                        {activeRowState.result.step1Identity.manufacturer})
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {activeRowState.result.step1Identity.hebrewSlang.map((s) => (
                          <span key={s} className="px-2 py-0.5 rounded bg-slate-100 font-semibold">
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

                    <div className="rounded-xl border border-slate-200 p-3.5 space-y-2">
                      <h4 className="font-black text-[#0f172a] flex items-center gap-1.5">
                        <BookOpenCheck className="size-4 text-[#047857]" />
                        <span>שלב 2 — תקן, כיסוי ודף יצרן</span>
                      </h4>
                      <p>
                        <strong>תקן:</strong>{" "}
                        {activeRowState.result.step2Technical.israeliStandard || "—"} ·{" "}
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

                    <div className="rounded-xl border border-slate-200 p-3.5 space-y-1.5">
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

                    <div className="rounded-xl border border-slate-200 p-3.5 space-y-2">
                      <h4 className="font-black text-[#0f172a] flex items-center gap-1.5">
                        <Wrench className="size-4 text-[#047857]" />
                        <span>שלב 4 — יישום ואזהרות</span>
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
                  </div>

                  <div className="rounded-xl border border-slate-200 p-3.5 space-y-2 text-xs">
                    <h4 className="font-black text-[#0f172a] flex items-center gap-1.5">
                      <Layers className="size-4 text-[#047857]" />
                      <span>שלב 5 — מוצרי חובה ומשלימים מאומתים מתוך מילון_לוגיסט</span>
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {(activeRowState.result.step5Complementary.requiredFromCatalog || []).map(
                        (r) => (
                          <button
                            key={`req-${r.sku}`}
                            type="button"
                            onClick={() => inspectRelatedSku(r.sku, activeProduct.sku)}
                            className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 font-bold text-rose-800 cursor-pointer"
                          >
                            חובה: {r.formattedTag}
                          </button>
                        ),
                      )}
                      {activeRowState.result.step5Complementary.matchedFromCatalog.map((c) => (
                        <button
                          key={`comp-${c.sku}`}
                          type="button"
                          onClick={() => inspectRelatedSku(c.sku, activeProduct.sku)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 font-bold text-[#047857] cursor-pointer"
                        >
                          משלים: {c.formattedTag}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : isRefreshingCatalog && products.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center space-y-2">
              <Loader2 className="size-8 animate-spin text-[#f59e0b] mx-auto" />
              <p className="text-sm font-bold text-slate-700">
                טוען נתוני מילון_לוגיסט בזמן אמת...
              </p>
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center space-y-2">
              <Package className="size-10 text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-slate-600">אין מוצרים להצגה בסינון הנוכחי</p>
            </div>
          )}
        </section>
      </main>

      <SmartComplementModal
        solution={smartComplementModal}
        onClose={() => setSmartComplementModal(null)}
        onInspectRelatedSku={inspectRelatedSku}
        onAdoptRelationship={(rel, asType) => void handleAdoptRelationship(rel, asType)}
      />
    </div>
  );
}
