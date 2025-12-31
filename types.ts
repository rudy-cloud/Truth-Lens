export enum ReliabilityStatus {
  VERIFIED = 'VERIFIED', // Green: C2PA Present (Embedded or Cloud)
  MANIPULATED = 'MANIPULATED', // Red: >95% AI Probability + No C2PA
  SUSPICIOUS = 'SUSPICIOUS', // Orange: 60-95% AI Probability
  UNKNOWN = 'UNKNOWN', // Amber: No C2PA + Low AI Probability
  ANALYZING = 'ANALYZING',
  ERROR = 'ERROR'
}

export interface C2PAManifest {
  signer: string;
  cameraModel?: string;
  dateCreated: string;
  edits: string[];
  signatureValid: boolean;
}

export interface AIAnalysisResult {
  probability: number; // 0.0 to 1.0
  detectedGenerator?: string; // e.g., "Midjourney v6"
}

export type ScanMode = 'local' | 'cloud';

export interface AnalysisResult {
  status: ReliabilityStatus;
  verificationSource?: 'embedded' | 'cloud_ledger' | 'ai_inference';
  c2pa?: C2PAManifest;
  ai?: AIAnalysisResult;
  timestamp: number;
  errorMessage?: string;
  scanMode: ScanMode; // Track if analysis was local-only or cloud-verified
}

export interface SocialPost {
  id: string;
  author: string;
  handle: string;
  avatar: string;
  content: string;
  imageUrl: string;
  // 'real' = embedded C2PA
  // 'stripped_metadata' = cloud ledger match
  // 'ai' = high confidence generated (>95%)
  // 'suspicious' = medium confidence (60-95%)
  // 'unknown' = standard image (<60%)
  // 'error' = network fail
  simulationType: 'real' | 'stripped_metadata' | 'ai' | 'suspicious' | 'unknown' | 'error'; 
}