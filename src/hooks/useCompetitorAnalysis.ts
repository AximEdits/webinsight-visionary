
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export type Competitor = {
  id: string;
  analysisId: string;
  url: string;
  status: 'pending' | 'analyzing' | 'completed' | 'error';
  createdAt: string;
};

export type CompetitorAnalysisResult = {
  id: string;
  competitorId: string;
  contentScore: number;
  seoScore: number;
  readabilityScore: number;
  topKeywords: string[];
  uniqueTopics: string[];
  contentStructure: any;
  contentAnalysis: any;
  swotAnalysis: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
};

export const useCompetitorAnalysis = (analysisId?: string) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Fetch competitors for current analysis
  const { 
    data: competitors = [], 
    refetch: refetchCompetitors
  } = useQuery({
    queryKey: ["competitors", analysisId],
    queryFn: async () => {
      if (!analysisId || !user) return [];
      
      const { data, error } = await supabase
        .from("competitor_analyses")
        .select("*")
        .eq("analysis_id", analysisId)
        .order("created_at", { ascending: false });
        
      if (error) throw error;
      
      return data.map(competitor => ({
        id: competitor.id,
        analysisId: competitor.analysis_id,
        url: competitor.url,
        status: competitor.status,
        createdAt: competitor.created_at
      })) as Competitor[];
    },
    enabled: !!analysisId && !!user,
  });

  // Fetch analysis results for competitors
  const { 
    data: competitorAnalysisResults = [],
    refetch: refetchResults
  } = useQuery({
    queryKey: ["competitor-results", analysisId],
    queryFn: async () => {
      if (!analysisId || !competitors.length) return [];
      
      const competitorIds = competitors.map(c => c.id);
      
      const { data, error } = await supabase
        .from("competitor_analysis_results")
        .select("*")
        .in("competitor_id", competitorIds);
        
      if (error) throw error;
      
      return data.map(result => ({
        id: result.id,
        competitorId: result.competitor_id,
        contentScore: result.content_score,
        seoScore: result.seo_score,
        readabilityScore: result.readability_score,
        topKeywords: result.top_keywords || [],
        uniqueTopics: result.unique_topics || [],
        contentStructure: result.content_structure || {},
        contentAnalysis: result.content_analysis || {},
        swotAnalysis: result.swot_analysis || {
          strengths: [],
          weaknesses: [],
          opportunities: [],
          threats: []
        }
      })) as CompetitorAnalysisResult[];
    },
    enabled: !!analysisId && competitors.length > 0,
  });

  // Add a new competitor to analyze
  const { mutate: addCompetitor } = useMutation({
    mutationFn: async (url: string) => {
      if (!analysisId || !user) {
        throw new Error("Missing analysis ID or user not logged in");
      }

      setIsAnalyzing(true);
      
      // Create competitor record
      const { data: competitor, error } = await supabase
        .from("competitor_analyses")
        .insert({
          analysis_id: analysisId,
          url: url,
          status: "pending",
          user_id: user.id
        })
        .select()
        .single();
        
      if (error) throw error;
      
      // Trigger analysis function
      const response = await supabase.functions.invoke("analyze-competitor", {
        body: { 
          competitorId: competitor.id,
          analysisId: analysisId,
          url: url
        },
      });
      
      if (response.error) {
        throw new Error(`Error analyzing competitor: ${response.error.message}`);
      }
      
      return competitor;
    },
    onSuccess: () => {
      toast({
        title: "Competitor added",
        description: "The competitor site is being analyzed",
      });
      refetchCompetitors();
      
      // Poll for completion
      const interval = setInterval(async () => {
        const { refetch: refetchCurrentCompetitors } = await refetchCompetitors();
        const { data: currentCompetitors } = await refetchCurrentCompetitors();
        
        if (currentCompetitors && !currentCompetitors.some(c => c.status === 'analyzing' || c.status === 'pending')) {
          setIsAnalyzing(false);
          refetchResults();
          clearInterval(interval);
        }
      }, 5000);
      
      // Clear interval after 5 minutes max
      setTimeout(() => {
        clearInterval(interval);
        setIsAnalyzing(false);
      }, 300000);
    },
    onError: (error) => {
      setIsAnalyzing(false);
      console.error("Error adding competitor:", error);
      toast({
        title: "Error",
        description: `Failed to analyze competitor: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Remove a competitor
  const { mutate: removeCompetitor } = useMutation({
    mutationFn: async (competitorId: string) => {
      const { error } = await supabase
        .from("competitor_analyses")
        .delete()
        .eq("id", competitorId);
        
      if (error) throw error;
      
      return competitorId;
    },
    onSuccess: () => {
      toast({
        title: "Competitor removed",
        description: "The competitor has been removed from your analysis",
      });
      refetchCompetitors();
      refetchResults();
    },
    onError: (error) => {
      console.error("Error removing competitor:", error);
      toast({
        title: "Error",
        description: `Failed to remove competitor: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  return {
    competitors,
    addCompetitor,
    removeCompetitor,
    isAnalyzing,
    competitorAnalysisResults
  };
};
