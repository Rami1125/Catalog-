export interface EnrichmentStep1Identity {
  manufacturer: string;
  productLine: string;
  unitOfMeasure: string;
  hebrewSlang: string[];
  arabicKeywords: string[];
}

export interface EnrichmentStep2Technical {
  israeliStandard: string;
  gradeClass: string;
  coverageRate: string;
  mixingRatio: string;
  manufacturerUrl: string;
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
}

export interface EnrichmentStep5Complementary {
  matchedFromCatalog: ValidatedComplementaryProduct[];
  missingCatalogNotes: string[];
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface ProductFiveStepEnrichment {
  sku: string;
  officialName: string;
  step1Identity: EnrichmentStep1Identity;
  step2Technical: EnrichmentStep2Technical;
  step3Logistics: EnrichmentStep3Logistics;
  step4Application: EnrichmentStep4Application;
  step5Complementary: EnrichmentStep5Complementary;
  weightKg: number;
  complementarySkus: string[];
  enrichedText: string;
  groundingSources: GroundingSource[];
  modelUsed: string;
  generatedAt: string;
}
