
import { AnalysisType } from "@/types/analysis";

export interface BatchStatus {
  total: number;
  completed: number;
  failed: number;
  inProgress: number;
}

export interface QueueItem {
  url: string;
  analysisType: AnalysisType;
  priority?: number;
  id?: string;
}

export interface BatchAnalysis {
  id: string;
  url: string | null;
  status: string;
  analysis_type: string;
  created_at: string;
}
