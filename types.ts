export interface AnalysisResult {
  riskScore: number; // 0 to 100
  verdict: string;
  summary: string;
  redFlags: string[];
  greenFlags: string[];
  advice: string;
}

export enum AppState {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export interface FileData {
  file: File;
  previewUrl: string;
  duration: string; // Formatted string MM:SS
}