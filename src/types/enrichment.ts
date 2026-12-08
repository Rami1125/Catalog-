export type RelationshipType = "BASE" | "REQUIRED" | "COMPLEMENTARY";

export type VerificationStatus = "VERIFIED" | "UNVERIFIED" | "NEEDS_REVIEW";

export type FieldAuditStatus =
  "NOT_APPLICABLE" | "MISSING" | "UNVERIFIED" | "CONFLICT" | "VERIFIED";

export type EnrichmentWorkflowStatus = "DRAFT" | "PENDING_APPROVAL" | "APPROVED" | "REJECTED";

export type FieldRelevanceStatus = "APPLICABLE" | "NOT_APPLICABLE";

export type AuditSourceType =
  | "catalog_erp"
  | "official_manufacturer"
  | "distributor_site"
  | "search_result"
  | "unverified_text"
  | "none";

export type CanonicalAuditFieldKey =
  | "full_product_name"
  | "internal_sku"
  | "logistic_category"
  | "unit_of_measure"
  | "unit_weight_logistics"
  | "commercial_alt_name"
  | "manufacturer"
  | "official_product_page"
  | "technical_sheet_pdf"
  | "israeli_standard"
  | "coverage_and_mix"
  | "application_guide"
  | "safety_and_limits"
  | "product_relationships"
  | "product_image"
  | "instructional_video";

export type TargetedSearchFieldKey = CanonicalAuditFieldKey | "all_missing";

export type EnrichmentScoreComponentKey =
  | "identity"
  | "weight_unit"
  | "technical_std"
  | "surface_application"
  | "safety_limits"
  | "relationships"
  | "sources_verification"
  | "media"
  | "sales_slang";

export interface CanonicalFieldAuditRecord {
  key: CanonicalAuditFieldKey;
  label: string;
  group: "catalog" | "manufacturer" | "technical" | "relationships" | "media";
  value: string;
  possibleCandidate?: string;
  status: FieldAuditStatus;
  source: string;
  sourceUrl?: string;
  sourceType: AuditSourceType;
  checkedAt: string;
  justification?: string;
  reason: string;
  searchable: boolean;
}

export interface FiveTonLogisticsResult {
  isValidWeight: boolean;
  weightKg: number | null;
  palletMaxUnits: number | null;
  firstCraneUnit: number | null;
  truckTypeUnder5Tons: string;
  truckTypeOver5Tons: string;
  note: string;
  errorReason?: string;
}

export interface MediaVerificationDetail {
  status: "VERIFIED" | "UNVERIFIED" | "MISSING";
  url: string;
  isDirectValidUrl: boolean;
  matchesProduct: boolean;
  isOfficialSource: boolean;
  sourceDomain: string;
  reason: string;
}

export interface ProductMediaVerification {
  image: MediaVerificationDetail;
  video: MediaVerificationDetail;
}

export interface BaseProductInfo {
  sku: string;
  name: string;
  category: string;
  unitLabel: string;
  weightKg: number | null;
  relationship_type: "BASE";
}

export interface UnverifiedProductItem {
  sku?: string;
  rawText: string;
  relationship_type: "REQUIRED" | "COMPLEMENTARY";
  reason: string;
  verification_status: "UNVERIFIED";
}

export interface FieldStatusRecord {
  status: FieldAuditStatus;
  label: string;
  reason: string;
  source?: string;
  sourceUrl?: string;
  sourceType?: AuditSourceType;
  checkedAt?: string;
  justification?: string;
}

export interface EnrichmentStep1Identity {
  manufacturer: string;
  productLine: string;
  unitOfMeasure: string;
  hebrewSlang: string[];
  arabicKeywords: string[];
  manufacturerConfidence?: number;
  manufacturerVerified?: boolean;
}

export interface EnrichmentStep2Technical {
  israeliStandard: string;
  gradeClass: string;
  coverageRate: string;
  mixingRatio: string;
  manufacturerUrl: string;
  technicalSheetUrl?: string;
  installationGuideUrl?: string;
  sourceDomain?: string;
}

export interface EnrichmentStep3Logistics {
  weightKg: number;
  weightSourceNote: string;
  palletUnitsCount: string;
  unitsToFiveTons: number | null;
  palletMaxUnits?: number | null;
  firstCraneUnit?: number | null;
  fiveTonTruckRule: string;
  requiresCraneAlert: boolean;
}

export interface MandatoryPreStep {
  step: string;
  riskIfSkipped: string;
}

export interface EnrichmentStep4Application {
  surfacePrep: string[];
  primerAndWaterRatio: string;
  curingAndOpenTime: string;
  criticalWarnings: string[];
  mandatoryPreSteps: MandatoryPreStep[];
}

export interface ValidatedComplementaryProduct {
  sku: string;
  officialName: string;
  reason: string;
  formattedTag: string;
  relationshipType?: RelationshipType;
  applicationCondition?: string;
  verificationStatus?: VerificationStatus;
  confidenceScore?: number;
}

export interface EnrichmentStep5Complementary {
  matchedFromCatalog: ValidatedComplementaryProduct[];
  requiredFromCatalog?: ValidatedComplementaryProduct[];
  missingCatalogNotes: string[];
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface ProductMediaAndDocs {
  imageUrl: string;
  videoUrl: string;
  technicalSheetUrl: string;
  installationGuideUrl: string;
  sourceDomain: string;
  verifiedAt: string;
  officialProductPageUrl?: string;
  commercialAltName?: string;
  notApplicableJustifications?: Record<string, string>;
  fieldAuditRecords?: Record<string, Partial<CanonicalFieldAuditRecord>>;
}

export interface SalesEngineLayer {
  whatItDoes: string;
  targetCustomer: string;
  questionsToAsk: string[];
  contraindications: string[];
  commonMistakes: string[];
  mandatorySummary: string;
  complementarySummary: string;
  solutionPitch: string;
}

export interface ProductRelationship {
  id: string;
  base_sku: string;
  related_sku: string;
  related_name: string;
  relationship_type: RelationshipType;
  relationship_reason: string;
  application_condition: string;
  manufacturer_source: string;
  technical_document_source: string;
  confidence_score: number;
  verification_status: VerificationStatus;
  last_verified_at: string;
}

export interface WeightedScoreComponent {
  key: EnrichmentScoreComponentKey;
  label: string;
  weightPct: number;
  earnedPct: number;
  completenessPct: number;
  verified: boolean;
  applicable: boolean;
  status?: FieldAuditStatus;
  reason: string;
  justification?: string;
}

export interface WeightedKnowledgeBreakdown {
  CATALOG_COMPLETENESS: number; // 0-100: Google Sheets מילון_לוגיסט fill rate
  MANUFACTURER_VERIFICATION: number; // 0-100: verified official manufacturer fields / 16
  FINAL_KNOWLEDGE_SCORE: number; // 0-100: weighted score never inflated by unverified catalog text
  verifiedFieldsCount: number;
  totalAuditFields: number;
  completenessScore: number; // 0-100: alias for CATALOG_COMPLETENESS
  sourceReliabilityScore: number; // 0-100: quality & verification of official sources
  sourceVerificationScore: number; // 0-100: alias for official source verification score
  relationshipMatchScore: number; // 0-100: catalog-verified required/complementary accuracy
  productRelationshipScore: number; // 0-100: alias for catalog-verified relationship score
  totalScore: number; // 0-100 weighted total
  finalKnowledgeScore: number; // 0-100 explicit final score
  allApplicableVerified: boolean;
  components: WeightedScoreComponent[];
}

export interface CatalogIntegrityAlert {
  type:
    "duplicate_sku" | "name_mismatch" | "similar_names" | "missing_sku" | "unverified_relation_sku";
  sku: string;
  message: string;
  relatedSkus?: string[];
}

export interface EnrichmentSnapshot {
  weightKg: number;
  enrichedText: string;
  imageUrl: string;
  videoUrl: string;
  technicalSheetUrl: string;
  installationGuideUrl: string;
  manufacturer: string;
  sourceDomain: string;
  verificationStatus: VerificationStatus;
  workflowStatus: EnrichmentWorkflowStatus;
  notApplicableFields: EnrichmentScoreComponentKey[];
  notApplicableJustifications?: Record<string, string>;
  complementarySkus: string[];
  relationships: ProductRelationship[];
  salesEngine?: SalesEngineLayer;
}

export interface EnrichmentHistoryEntry {
  id: string;
  sku: string;
  action: "save" | "approve" | "reject" | "rollback";
  actorUid: string;
  actorEmail: string;
  actorName: string;
  note: string;
  previousSnapshot: EnrichmentSnapshot;
  newSnapshot: EnrichmentSnapshot;
  createdAt: string;
}

export interface ProductCloudEnrichmentDoc {
  sku: string;
  officialName: string;
  manufacturer: string;
  commercialAltName?: string;
  officialProductPageUrl?: string;
  mediaAndDocs: ProductMediaAndDocs;
  verificationStatus: VerificationStatus;
  workflowStatus: EnrichmentWorkflowStatus;
  notApplicableFields: EnrichmentScoreComponentKey[];
  notApplicableJustifications?: Record<string, string>;
  fieldAuditRecords?: Record<string, Partial<CanonicalFieldAuditRecord>>;
  weightKg: number;
  enrichedText: string;
  groundingSources: GroundingSource[];
  salesEngine?: SalesEngineLayer;
  lastVerifiedAt: string;
  updatedAt: string;
  updatedByUid: string;
  updatedByEmail: string;
  pendingProposal?: EnrichmentSnapshot;
}

export interface TargetedFieldSearchResult {
  sku: string;
  targetField: TargetedSearchFieldKey;
  searchedQueries: string[];
  foundValue: string;
  possibleManufacturer?: string;
  commercialAltName?: string;
  officialProductPageUrl?: string;
  technicalSheetPdfUrl?: string;
  installationGuideUrl?: string;
  imageUrl?: string;
  videoUrl?: string;
  israeliStandard?: string;
  source: string;
  sourceUrl: string;
  sourceType: AuditSourceType;
  status: FieldAuditStatus;
  checkedAt: string;
  reason: string;
  groundingSources: GroundingSource[];
  modelUsed: string;
}

export interface ProductFiveStepEnrichment {
  sku: string;
  officialName: string;
  commercialAltName?: string;
  officialProductPageUrl?: string;
  step1Identity: EnrichmentStep1Identity;
  step2Technical: EnrichmentStep2Technical;
  step3Logistics: EnrichmentStep3Logistics;
  step4Application: EnrichmentStep4Application;
  step5Complementary: EnrichmentStep5Complementary;
  mediaAndDocs?: ProductMediaAndDocs;
  salesEngine?: SalesEngineLayer;
  verificationStatus?: VerificationStatus;
  weightKg: number;
  complementarySkus: string[];
  enrichedText: string;
  groundingSources: GroundingSource[];
  modelUsed: string;
  generatedAt: string;
}
