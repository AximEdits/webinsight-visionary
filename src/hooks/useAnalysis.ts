
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { AnalysisData } from "@/types/analysis";

export const useAnalysis = () => {
  const { toast } = useToast();
  const [analysisId, setAnalysisId] = useState<string | null>(null);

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
    refetchInterval: (queryData) => {
      // The parameter here is the query result object, not the actual data
      // We need to access the data property first to get to the analysis data
      if (!queryData || !queryData.data) return false;
      return queryData.data.status === "completed" ? false : 2000; // Poll every 2 seconds if not completed
    },
  });

  const startAnalysis = async (analysisRecord: any) => {
    try {
      const { data, error } = await supabase
        .from("analyses")
        .insert(analysisRecord)
        .select()
        .single();

      if (error) throw error;

      setAnalysisId(data.id);
      toast({
        title: "Analysis started",
        description: "Your content is being analyzed",
      });

      await supabase.functions.invoke("analyze-content", {
        body: { analysisId: data.id },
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

  const resetAnalysis = () => {
    setAnalysisId(null);
  };

  return {
    analysisId,
    setAnalysisId,
    analysisData,
    analysisLoading,
    startAnalysis,
    resetAnalysis,
  };
};
