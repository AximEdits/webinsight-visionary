
export type AnalysisType = "quick" | "deep";

export type AnalysisData = {
  id: string;
  user_id: string;
  url: string | null;
  html_content: string | null;
  status: string;
  analysis_type: string;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
  analysis_results: {
    id: string;
    analysis_id: string;
    result_data: any;
    created_at: string;
  }[];
};
