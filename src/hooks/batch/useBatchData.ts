
import { useQuery, QueryObserverResult, RefetchOptions, RefetchQueryFilters } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { BatchAnalysis } from "./types";

export const useBatchData = () => {
  const { user } = useAuth();

  // Get all batch analyses for the current user
  const batchAnalysesQuery = useQuery<
    BatchAnalysis[],
    Error,
    BatchAnalysis[],
    string[]
  >({
    queryKey: ["batch-analyses", user?.id],
    queryFn: async (): Promise<BatchAnalysis[]> => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from("analyses")
        .select("id, url, status, analysis_type, created_at")
        .eq("user_id", user.id)
        .eq("is_batch", true)
        .order("created_at", { ascending: false });
        
      if (error) throw error;
      return (data || []) as BatchAnalysis[];
    },
    enabled: !!user
  });

  return {
    batchAnalyses: batchAnalysesQuery.data,
    refetchBatchAnalyses: batchAnalysesQuery.refetch,
    isLoadingBatchAnalyses: batchAnalysesQuery.isLoading
  };
};
