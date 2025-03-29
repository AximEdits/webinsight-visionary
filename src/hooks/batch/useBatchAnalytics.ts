
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { AnalysisData } from "@/types/analysis";
import { useState, useEffect } from "react";

// Define explicit types for batch groups to avoid type inference problems
export interface BatchGroup {
  date: string;
  ids: string[];
  label: string;
}

// Separate function with explicit return type to break type inference chain
async function fetchBatchGroups(userId: string | undefined): Promise<BatchGroup[]> {
  if (!userId) return [];
  
  // Use simpler destructuring to avoid complex type inference
  const result = await supabase
    .from("analyses")
    .select("id, created_at")
    .eq("user_id", userId)
    .eq("is_batch", true)
    .eq("status", "completed")
    .order("created_at", { ascending: false });
    
  if (result.error) throw result.error;
  const data = result.data;
  
  // Group by date
  const groups: Record<string, string[]> = {};
  for (const item of data) {
    const date = new Date(item.created_at).toLocaleDateString();
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(item.id);
  }
  
  return Object.entries(groups).map(([date, ids]) => ({
    date,
    ids,
    label: `Batch from ${date} (${ids.length} analyses)`
  }));
}

// Separate function with explicit return type to break type inference chain
async function fetchBatchAnalyses(ids: string[]): Promise<AnalysisData[]> {
  if (ids.length === 0) return [];
  
  const result = await supabase
    .from("analyses")
    .select("id, url, status, analysis_type, created_at, analysis_results(*)")
    .in("id", ids)
    .eq("status", "completed");
    
  if (result.error) throw result.error;
  const data = result.data;
  
  // Transform the data with explicit typing
  return data.map(item => {
    const analysisResults = (item.analysis_results || []).map((result: any) => ({
      ...result,
      result_data: result.result_data || {}
    }));
    
    return {
      id: item.id,
      url: item.url,
      status: item.status,
      analysis_type: item.analysis_type,
      created_at: item.created_at,
      analysis_results: analysisResults
    } as AnalysisData;
  });
}

export function useBatchAnalytics(selectedBatchId: string | null, customAnalysisIds?: string[]) {
  const { user } = useAuth();
  const [activeIds, setActiveIds] = useState<string[]>([]);
  
  // Query for batch groups with explicit type annotation and simpler options
  const batchGroupsQuery = useQuery({
    queryKey: ["batch-groups", user?.id] as const,
    queryFn: () => fetchBatchGroups(user?.id),
    enabled: !!user
  });

  // Extract data with explicit names for clarity
  const batchGroups = batchGroupsQuery.data || [];
  const batchesLoading = batchGroupsQuery.isLoading;

  // Update active ids when selection changes
  useEffect(() => {
    if (customAnalysisIds?.length) {
      setActiveIds(customAnalysisIds);
    } else if (selectedBatchId) {
      const foundGroup = batchGroups.find(g => g.ids.includes(selectedBatchId));
      setActiveIds(foundGroup?.ids || []);
    } else {
      setActiveIds([]);
    }
  }, [selectedBatchId, customAnalysisIds, batchGroups]);

  // Query for analyses with explicit type annotation and simpler options
  const batchAnalysesQuery = useQuery({
    queryKey: ["batch-analyses-detail", activeIds] as const,
    queryFn: () => fetchBatchAnalyses(activeIds),
    enabled: activeIds.length > 0
  });

  // Extract data with explicit names for clarity
  const batchAnalyses = batchAnalysesQuery.data || [];
  const analysesLoading = batchAnalysesQuery.isLoading;

  return {
    batchGroups,
    batchesLoading,
    batchAnalyses,
    analysesLoading
  };
}
