export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      analyses: {
        Row: {
          analysis_type: string
          completed_at: string | null
          created_at: string
          html_content: string | null
          id: string
          status: string
          team_id: string | null
          updated_at: string
          url: string | null
          user_id: string
        }
        Insert: {
          analysis_type: string
          completed_at?: string | null
          created_at?: string
          html_content?: string | null
          id?: string
          status?: string
          team_id?: string | null
          updated_at?: string
          url?: string | null
          user_id: string
        }
        Update: {
          analysis_type?: string
          completed_at?: string | null
          created_at?: string
          html_content?: string | null
          id?: string
          status?: string
          team_id?: string | null
          updated_at?: string
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "analyses_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "team_workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      analysis_comments: {
        Row: {
          analysis_id: string
          comment_text: string
          created_at: string
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          analysis_id: string
          comment_text: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          analysis_id?: string
          comment_text?: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "analysis_comments_analysis_id_fkey"
            columns: ["analysis_id"]
            isOneToOne: false
            referencedRelation: "analyses"
            referencedColumns: ["id"]
          },
        ]
      }
      analysis_presets: {
        Row: {
          configuration: Json
          created_at: string
          description: string | null
          id: string
          is_public: boolean
          name: string
          preset_type: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          configuration: Json
          created_at?: string
          description?: string | null
          id?: string
          is_public?: boolean
          name: string
          preset_type: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          configuration?: Json
          created_at?: string
          description?: string | null
          id?: string
          is_public?: boolean
          name?: string
          preset_type?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      analysis_results: {
        Row: {
          analysis_id: string
          audience_alignment: Json | null
          content_structure: Json | null
          created_at: string
          id: string
          prioritized_insights: Json | null
          result_data: Json
          semantic_analysis: Json | null
          sentiment_tone: Json | null
          seo_optimization: Json | null
        }
        Insert: {
          analysis_id: string
          audience_alignment?: Json | null
          content_structure?: Json | null
          created_at?: string
          id?: string
          prioritized_insights?: Json | null
          result_data: Json
          semantic_analysis?: Json | null
          sentiment_tone?: Json | null
          seo_optimization?: Json | null
        }
        Update: {
          analysis_id?: string
          audience_alignment?: Json | null
          content_structure?: Json | null
          created_at?: string
          id?: string
          prioritized_insights?: Json | null
          result_data?: Json
          semantic_analysis?: Json | null
          sentiment_tone?: Json | null
          seo_optimization?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "analysis_results_analysis_id_fkey"
            columns: ["analysis_id"]
            isOneToOne: false
            referencedRelation: "analyses"
            referencedColumns: ["id"]
          },
        ]
      }
      competitor_analyses: {
        Row: {
          analysis_id: string | null
          created_at: string
          id: string
          status: string
          url: string
          user_id: string
        }
        Insert: {
          analysis_id?: string | null
          created_at?: string
          id?: string
          status?: string
          url: string
          user_id: string
        }
        Update: {
          analysis_id?: string | null
          created_at?: string
          id?: string
          status?: string
          url?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "competitor_analyses_analysis_id_fkey"
            columns: ["analysis_id"]
            isOneToOne: false
            referencedRelation: "analyses"
            referencedColumns: ["id"]
          },
        ]
      }
      competitor_analysis_results: {
        Row: {
          competitor_id: string | null
          content_analysis: Json | null
          content_score: number | null
          content_structure: Json | null
          created_at: string
          id: string
          readability_score: number | null
          seo_score: number | null
          swot_analysis: Json | null
          top_keywords: string[] | null
          unique_topics: string[] | null
        }
        Insert: {
          competitor_id?: string | null
          content_analysis?: Json | null
          content_score?: number | null
          content_structure?: Json | null
          created_at?: string
          id?: string
          readability_score?: number | null
          seo_score?: number | null
          swot_analysis?: Json | null
          top_keywords?: string[] | null
          unique_topics?: string[] | null
        }
        Update: {
          competitor_id?: string | null
          content_analysis?: Json | null
          content_score?: number | null
          content_structure?: Json | null
          created_at?: string
          id?: string
          readability_score?: number | null
          seo_score?: number | null
          swot_analysis?: Json | null
          top_keywords?: string[] | null
          unique_topics?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "competitor_analysis_results_competitor_id_fkey"
            columns: ["competitor_id"]
            isOneToOne: false
            referencedRelation: "competitor_analyses"
            referencedColumns: ["id"]
          },
        ]
      }
      content_recommendations: {
        Row: {
          analysis_id: string
          content_scores: Json
          created_at: string
          id: string
          recommendations: Json
          user_id: string
        }
        Insert: {
          analysis_id: string
          content_scores: Json
          created_at?: string
          id?: string
          recommendations: Json
          user_id: string
        }
        Update: {
          analysis_id?: string
          content_scores?: Json
          created_at?: string
          id?: string
          recommendations?: Json
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_recommendations_analysis_id_fkey"
            columns: ["analysis_id"]
            isOneToOne: false
            referencedRelation: "analyses"
            referencedColumns: ["id"]
          },
        ]
      }
      custom_prompts: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_public: boolean
          model_type: string
          name: string
          prompt_text: string
          prompt_type: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_public?: boolean
          model_type: string
          name: string
          prompt_text: string
          prompt_type: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_public?: boolean
          model_type?: string
          name?: string
          prompt_text?: string
          prompt_type?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      recommendation_implementations: {
        Row: {
          id: string
          implementation_date: string
          implemented: boolean
          recommendation_id: string
          user_id: string
        }
        Insert: {
          id?: string
          implementation_date?: string
          implemented?: boolean
          recommendation_id: string
          user_id: string
        }
        Update: {
          id?: string
          implementation_date?: string
          implemented?: boolean
          recommendation_id?: string
          user_id?: string
        }
        Relationships: []
      }
      saved_insights: {
        Row: {
          analysis_id: string
          created_at: string
          id: string
          insight_text: string
          is_completed: boolean
          priority: string
          updated_at: string
          user_id: string
        }
        Insert: {
          analysis_id: string
          created_at?: string
          id?: string
          insight_text: string
          is_completed?: boolean
          priority: string
          updated_at?: string
          user_id: string
        }
        Update: {
          analysis_id?: string
          created_at?: string
          id?: string
          insight_text?: string
          is_completed?: boolean
          priority?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_insights_analysis_id_fkey"
            columns: ["analysis_id"]
            isOneToOne: false
            referencedRelation: "analyses"
            referencedColumns: ["id"]
          },
        ]
      }
      task_assignments: {
        Row: {
          analysis_id: string
          assigned_by: string
          assigned_to: string
          created_at: string
          due_date: string | null
          id: string
          priority: string
          status: string
          task_description: string
          team_id: string
          updated_at: string
        }
        Insert: {
          analysis_id: string
          assigned_by: string
          assigned_to: string
          created_at?: string
          due_date?: string | null
          id?: string
          priority: string
          status?: string
          task_description: string
          team_id: string
          updated_at?: string
        }
        Update: {
          analysis_id?: string
          assigned_by?: string
          assigned_to?: string
          created_at?: string
          due_date?: string | null
          id?: string
          priority?: string
          status?: string
          task_description?: string
          team_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_assignments_analysis_id_fkey"
            columns: ["analysis_id"]
            isOneToOne: false
            referencedRelation: "analyses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_assignments_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "team_workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      team_activities: {
        Row: {
          activity_details: Json
          activity_type: string
          created_at: string
          id: string
          team_id: string
          user_id: string
        }
        Insert: {
          activity_details: Json
          activity_type: string
          created_at?: string
          id?: string
          team_id: string
          user_id: string
        }
        Update: {
          activity_details?: Json
          activity_type?: string
          created_at?: string
          id?: string
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_activities_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "team_workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      team_api_usage: {
        Row: {
          cost_estimate: number
          created_at: string
          id: string
          request_count: number
          service_name: string
          team_id: string
          tokens_used: number
          updated_at: string
          usage_date: string
          user_id: string
        }
        Insert: {
          cost_estimate?: number
          created_at?: string
          id?: string
          request_count?: number
          service_name: string
          team_id: string
          tokens_used?: number
          updated_at?: string
          usage_date?: string
          user_id: string
        }
        Update: {
          cost_estimate?: number
          created_at?: string
          id?: string
          request_count?: number
          service_name?: string
          team_id?: string
          tokens_used?: number
          updated_at?: string
          usage_date?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_api_usage_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "team_workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      team_members: {
        Row: {
          created_at: string
          id: string
          role: string
          team_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: string
          team_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: string
          team_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "team_workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      team_workspaces: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          owner_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          owner_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          owner_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_api_keys: {
        Row: {
          api_key: string
          created_at: string
          id: string
          is_active: boolean
          service_name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          api_key: string
          created_at?: string
          id?: string
          is_active?: boolean
          service_name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          api_key?: string
          created_at?: string
          id?: string
          is_active?: boolean
          service_name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      record_team_api_usage: {
        Args: {
          _team_id: string
          _service_name: string
          _tokens_used: number
          _cost_estimate?: number
        }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type PublicSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (PublicSchema["Tables"] & PublicSchema["Views"])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
        Database[PublicTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
      Database[PublicTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (PublicSchema["Tables"] &
        PublicSchema["Views"])
    ? (PublicSchema["Tables"] &
        PublicSchema["Views"])[PublicTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  PublicEnumNameOrOptions extends
    | keyof PublicSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = PublicEnumNameOrOptions extends { schema: keyof Database }
  ? Database[PublicEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : PublicEnumNameOrOptions extends keyof PublicSchema["Enums"]
    ? PublicSchema["Enums"][PublicEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof PublicSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof PublicSchema["CompositeTypes"]
    ? PublicSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never
