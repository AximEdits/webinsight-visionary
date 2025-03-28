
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
    content_structure?: any;
    semantic_analysis?: any;
    sentiment_tone?: any;
    seo_optimization?: any;
    audience_alignment?: any;
    prioritized_insights?: any;
    created_at: string;
  }[];
};

export type SavedInsight = {
  id: string;
  user_id: string;
  analysis_id: string;
  insight_text: string;
  priority: "high" | "medium" | "low";
  is_completed: boolean;
  created_at: string;
  updated_at: string;
};

export type UserApiKey = {
  id: string;
  user_id: string;
  service_name: string;
  api_key: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};
