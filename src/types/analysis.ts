export type AnalysisType = "quick" | "standard" | "deep";

export type AnalysisData = {
  id: string;
  user_id?: string;
  url: string | null;
  html_content?: string | null;
  status: string;
  analysis_type: string;
  created_at: string;
  updated_at?: string;
  completed_at?: string | null;
  team_id?: string | null;
  analysis_results: {
    id?: string;
    analysis_id?: string;
    result_data: any;
    content_structure?: any;
    semantic_analysis?: any;
    sentiment_tone?: any;
    seo_optimization?: any;
    audience_alignment?: any;
    prioritized_insights?: any;
    created_at?: string;
  }[];
  is_batch?: boolean;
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

export type AnalysisPreset = {
  id: string;
  user_id: string | null;
  name: string;
  description: string | null;
  preset_type: 'blog' | 'landing' | 'product' | 'news' | 'technical' | 'custom';
  is_public: boolean;
  configuration: AnalysisConfiguration;
  created_at: string;
  updated_at: string;
};

export type AnalysisConfiguration = {
  focusAreas: string[];
  analysisDepth: 'quick' | 'standard' | 'deep';
  audienceType: string;
  industryContext: string;
  customParameters?: Record<string, any>;
};

export type CustomPrompt = {
  id: string;
  user_id: string | null;
  name: string;
  description: string | null;
  prompt_type: string;
  prompt_text: string;
  model_type: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
};

export type TeamWorkspace = {
  id: string;
  name: string;
  description: string | null;
  owner_id: string;
  created_at: string;
  updated_at: string;
  member_role?: string; // Used for displaying role in teams list
};

export type TeamMember = {
  id: string;
  team_id: string;
  user_id: string;
  role: 'owner' | 'admin' | 'member' | 'viewer';
  created_at: string;
  updated_at: string;
};

export type AnalysisComment = {
  id: string;
  analysis_id: string;
  user_id: string;
  comment_text: string;
  created_at: string;
  updated_at: string;
};

export type TaskAssignment = {
  id: string;
  team_id: string;
  analysis_id: string;
  assigned_by: string;
  assigned_to: string;
  task_description: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  due_date: string | null;
  created_at: string;
  updated_at: string;
};

export type TeamActivity = {
  id: string;
  team_id: string;
  user_id: string;
  activity_type: string;
  activity_details: any;
  created_at: string;
};

export type TeamApiUsage = {
  id: string;
  team_id: string;
  user_id: string;
  service_name: string;
  tokens_used: number;
  cost_estimate: number;
  request_count: number;
  usage_date: string;
  created_at: string;
  updated_at: string;
};
