
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { AnalysisData, SavedInsight } from "@/types/analysis";
import { useAuth } from "@/hooks/useAuth";

export const useAnalysis = () => {
  const { toast } = useToast();
  const [analysisId, setAnalysisId] = useState<string | null>(null);
  const { user } = useAuth();

  const { data: analysisData, isLoading: analysisLoading } = useQuery({
    queryKey: ["analysis", analysisId],
    queryFn: async () => {
      if (!analysisId) return null;
      
      const { data: analysis, error } = await supabase
        .from("analyses")
        .select("*, analysis_results(*)")
        .eq("id", analysisId)
        .single();
        
      if (error) throw error;
      return analysis as AnalysisData;
    },
    enabled: !!analysisId,
    refetchInterval: (query) => {
      // Get data from the query object
      const data = query.state.data as AnalysisData | undefined;
      
      // Check if we have valid data before attempting to use it
      if (!data) return false;
      
      // Poll every 2 seconds if not completed
      return data.status === "completed" ? false : 2000;
    },
  });

  const { data: savedInsights, refetch: refetchSavedInsights } = useQuery({
    queryKey: ["saved-insights", analysisId],
    queryFn: async () => {
      if (!analysisId) return [];
      
      const { data, error } = await supabase
        .from("saved_insights")
        .select("*")
        .eq("analysis_id", analysisId)
        .order("created_at", { ascending: false });
        
      if (error) throw error;
      return data as SavedInsight[];
    },
    enabled: !!analysisId,
  });

  const startAnalysis = async (analysisRecord: any) => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to run an analysis",
        variant: "destructive",
      });
      return null;
    }

    try {
      const { data, error } = await supabase
        .from("analyses")
        .insert({
          ...analysisRecord,
          user_id: user.id  // Make sure user_id is set
        })
        .select()
        .single();

      if (error) throw error;

      setAnalysisId(data.id);
      toast({
        title: "Analysis started",
        description: "Your content is being analyzed",
      });

      // Pass the preset_id to the edge function if it exists
      await supabase.functions.invoke("analyze-content", {
        body: { 
          analysisId: data.id,
          presetId: analysisRecord.preset_id  // Pass the preset ID if present
        },
      });
      
      return data.id;
    } catch (error) {
      console.error("Error submitting analysis:", error);
      toast({
        title: "Error",
        description: "Failed to start analysis. Please try again.",
        variant: "destructive",
      });
      return null;
    }
  };

  const saveInsight = async (insightText: string, priority: "high" | "medium" | "low") => {
    if (!analysisId || !user) return null;
    
    try {
      const { data, error } = await supabase
        .from("saved_insights")
        .insert({
          analysis_id: analysisId,
          insight_text: insightText,
          priority,
          user_id: user.id  // Add the user_id field here
        })
        .select()
        .single();
        
      if (error) throw error;
      
      toast({
        title: "Insight saved",
        description: "Your insight has been added to your task list",
      });
      
      refetchSavedInsights();
      return data;
    } catch (error) {
      console.error("Error saving insight:", error);
      toast({
        title: "Error",
        description: "Failed to save insight. Please try again.",
        variant: "destructive",
      });
      return null;
    }
  };

  const toggleInsightCompletion = async (insightId: string, isCompleted: boolean) => {
    try {
      const { error } = await supabase
        .from("saved_insights")
        .update({ is_completed: isCompleted, updated_at: new Date().toISOString() })
        .eq("id", insightId);
        
      if (error) throw error;
      
      refetchSavedInsights();
      return true;
    } catch (error) {
      console.error("Error updating insight:", error);
      toast({
        title: "Error",
        description: "Failed to update insight. Please try again.",
        variant: "destructive",
      });
      return false;
    }
  };

  const deleteInsight = async (insightId: string) => {
    try {
      const { error } = await supabase
        .from("saved_insights")
        .delete()
        .eq("id", insightId);
        
      if (error) throw error;
      
      toast({
        title: "Insight deleted",
        description: "Your insight has been removed",
      });
      
      refetchSavedInsights();
      return true;
    } catch (error) {
      console.error("Error deleting insight:", error);
      toast({
        title: "Error",
        description: "Failed to delete insight. Please try again.",
        variant: "destructive",
      });
      return false;
    }
  };

  const resetAnalysis = () => {
    setAnalysisId(null);
  };

  return {
    analysisId,
    setAnalysisId,
    analysisData,
    analysisLoading,
    savedInsights,
    startAnalysis,
    saveInsight,
    toggleInsightCompletion,
    deleteInsight,
    resetAnalysis,
  };
};
