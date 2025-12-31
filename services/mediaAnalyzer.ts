import { ReliabilityStatus, AnalysisResult, C2PAManifest, AIAnalysisResult, ScanMode } from '../types';

/**
 * Service to simulate the backend/WASM analysis logic.
 * NOW SUPPORTS: Local-First Privacy Architecture.
 */

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// 1. Simulate Embedded C2PA extraction (Client-side WASM) - Always runs locally
const checkEmbeddedC2PA = async (simulationType: string): Promise<C2PAManifest | null> => {
  await wait(200); // Fast local check
  if (simulationType === 'real') {
    return {
      signer: 'Reuters News Agency',
      cameraModel: 'Sony Alpha 1',
      dateCreated: new Date().toISOString(),
      edits: ['Cropped', 'Color Correction'],
      signatureValid: true
    };
  }
  return null;
};

// 2. Simulate Cloud Ledger Lookup - Only runs if requested or metadata stripped
const checkCloudLedger = async (simulationType: string, mode: ScanMode): Promise<C2PAManifest | null> => {
  if (mode === 'local') return null; // Local mode doesn't check cloud ledger by default unless configured
  
  await wait(800);
  if (simulationType === 'stripped_metadata') {
    return {
      signer: 'Agence France-Presse (AFP)',
      cameraModel: 'Nikon Z9',
      dateCreated: new Date(Date.now() - 86400000).toISOString(),
      edits: ['Metadata Stripped by Platform', 'Soft Binding Recovered'],
      signatureValid: true
    };
  }
  return null;
};

// 3. Simulating AI Inference 
const simulateAIDetection = async (simulationType: string, mode: ScanMode): Promise<AIAnalysisResult> => {
  
  if (simulationType === 'error') {
    throw new Error("Connection refused");
  }

  // LOCAL MODE: Fast, runs "TensorFlow.js Lite" model in browser
  if (mode === 'local') {
    await wait(300); // Fast
    
    // Local model is less confident
    let probability = 0.1;
    if (simulationType === 'ai') probability = 0.85; // Capped confidence for local
    else if (simulationType === 'suspicious') probability = 0.65;
    
    return {
      probability,
      detectedGenerator: probability > 0.5 ? 'Suspicious Patterns (Local Model)' : undefined
    };
  }

  // CLOUD MODE: Slow, full server-side analysis
  await wait(1500); // Network latency + Processing
  
  let probability = 0.1;
  if (simulationType === 'ai') probability = 0.99; // High confidence
  else if (simulationType === 'suspicious') probability = 0.78;
  else if (simulationType === 'unknown') probability = 0.05;

  return {
    probability,
    detectedGenerator: probability > 0.90 ? 'Midjourney v6.0' : (probability > 0.6 ? 'Anomalous Noise Patterns' : undefined)
  };
};

export const analyzeMedia = async (
  url: string, 
  simulationType: 'real' | 'stripped_metadata' | 'ai' | 'suspicious' | 'unknown' | 'error',
  mode: ScanMode = 'local'
): Promise<AnalysisResult> => {
  try {
    // Step 1: Check for Embedded Metadata (Always Local & Fast)
    const embeddedManifest = await checkEmbeddedC2PA(simulationType);
    
    if (embeddedManifest && embeddedManifest.signatureValid) {
      return {
        status: ReliabilityStatus.VERIFIED,
        verificationSource: 'embedded',
        c2pa: embeddedManifest,
        timestamp: Date.now(),
        scanMode: 'local'
      };
    }

    // Step 2: Cloud Manifest Matching (Only on Cloud Scan for this demo logic, or if stripped)
    if (mode === 'cloud') {
      const ledgerManifest = await checkCloudLedger(simulationType, mode);
      if (ledgerManifest && ledgerManifest.signatureValid) {
        return {
          status: ReliabilityStatus.VERIFIED,
          verificationSource: 'cloud_ledger',
          c2pa: ledgerManifest,
          timestamp: Date.now(),
          scanMode: 'cloud'
        };
      }
    }

    // Step 3: AI Detection (Local vs Cloud)
    const aiResult = await simulateAIDetection(simulationType, mode);

    // THRESHOLD LOGIC
    // Note: Local scan is conservative. It rarely flags "MANIPULATED" unless obvious.
    // It mostly flags "SUSPICIOUS" or "UNKNOWN".
    
    if (aiResult.probability > 0.95) {
      return {
        status: ReliabilityStatus.MANIPULATED,
        verificationSource: 'ai_inference',
        ai: aiResult,
        timestamp: Date.now(),
        scanMode: mode
      };
    } else if (aiResult.probability > 0.60) {
      return {
        status: ReliabilityStatus.SUSPICIOUS,
        verificationSource: 'ai_inference',
        ai: aiResult,
        timestamp: Date.now(),
        scanMode: mode
      };
    }

    return {
      status: ReliabilityStatus.UNKNOWN,
      verificationSource: 'ai_inference',
      ai: aiResult,
      timestamp: Date.now(),
      scanMode: mode
    };

  } catch (error) {
    return {
      status: ReliabilityStatus.ERROR,
      timestamp: Date.now(),
      errorMessage: error instanceof Error ? error.message : "Unknown error",
      scanMode: mode
    };
  }
};