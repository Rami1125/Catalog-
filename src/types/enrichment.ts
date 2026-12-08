export type RelationshipType = "BASE" | "REQUIRED" | "COMPLEMENTARY";

export type VerificationStatus = "VERIFIED" | "UNVERIFIED" | "NEEDS_REVIEW";

export type EnrichmentWorkflowStatus = "DRAFT" | "PENDING_APPROVAL" | "APPROVED" | "REJECTED";

export type FieldRelevanceStatus = "APPLICABLE" | "NOT_APPLICABLE";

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
  reason: string;
}

export interface WeightedKnowledgeBreakdown {
  completenessScore: number; // 0-100: how filled out applicable fields are
  sourceReliabilityScore: number; // 0-100: quality & verification of official sources
  relationshipMatchScore: number; // 0-100: catalog-verified required/complementary accuracy
  totalScore: number; // 0-100 weighted across 9 pillars; 100 only if all applicable are complete & verified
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
  mediaAndDocs: ProductMediaAndDocs;
  verificationStatus: VerificationStatus;
  workflowStatus: EnrichmentWorkflowStatus;
  notApplicableFields: EnrichmentScoreComponentKey[];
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

export interface ProductFiveStepEnrichment {
  sku: string;
  officialName: string;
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
