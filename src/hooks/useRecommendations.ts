
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export type ContentScore = {
  currentScore: number;
  potentialImprovement: number;
  potentialScore: number;
};

export type CategoryScore = {
  score: number;
  weight: number;
  improvementImpact: number;
};

export type ContentScores = {
  overall: ContentScore;
  categories: {
    clarity: CategoryScore;
    engagement: CategoryScore;
    structure: CategoryScore;
    seo: CategoryScore;
    value: CategoryScore;
  };
};

export type ContentRecommendation = {
  id: string;
  analysis_id: string;
  user_id: string;
  recommendations: any;
  content_scores: ContentScores;
  created_at: string;
};

export type ContentType = 'general' | 'blog' | 'landing';

export const useRecommendations = (analysisId?: string) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [contentType, setContentType] = useState<ContentType>('general');

  // Fetch existing recommendations for this analysis
  const { 
    data: recommendations, 
    isLoading: isLoadingRecommendations,
    refetch: refetchRecommendations
  } = useQuery({
    queryKey: ["content-recommendations", analysisId],
    queryFn: async () => {
      if (!analysisId) return null;
      
      try {
        const { data, error } = await supabase
          .from("content_recommendations")
          .select("*")
          .eq("analysis_id", analysisId)
          .order("created_at", { ascending: false })
          .limit(1)
          .single();
          
        if (error) {
          if (error.code === 'PGRST116') {
            // No recommendations found - not an error
            return null;
          }
          throw error;
        }
        
        return data as ContentRecommendation;
      } catch (error) {
        console.error("Error fetching recommendations:", error);
        return null;
      }
    },
    enabled: !!analysisId,
  });

  // Generate new recommendations
  const { mutate: generateRecommendations, isPending: isGenerating } = useMutation({
    mutationFn: async ({ content }: { content: string }) => {
      if (!analysisId || !user) {
        throw new Error("Missing required data: analysis ID or user");
      }
      
      const response = await supabase.functions.invoke("generate-recommendations", {
        body: { 
          analysisId, 
          content,
          contentType,
          userId: user.id
        },
      });
      
      if (response.error) {
        throw new Error(`Error generating recommendations: ${response.error.message}`);
      }
      
      return response.data;
    },
    onSuccess: () => {
      toast({
        title: "Recommendations generated",
        description: "AI-powered recommendations have been created for your content",
      });
      refetchRecommendations();
    },
    onError: (error) => {
      console.error("Error generating recommendations:", error);
      toast({
        title: "Error",
        description: `Failed to generate recommendations: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Implement a recommendation
  const { mutate: implementRecommendation, isPending: isImplementing } = useMutation({
    mutationFn: async ({ recommendationId, implemented }: { recommendationId: string; implemented: boolean }) => {
      if (!user) {
        throw new Error("User not authenticated");
      }
      
      try {
        const { data, error } = await supabase
          .from("recommendation_implementations")
          .insert({
            recommendation_id: recommendationId,
            user_id: user.id,
            implemented,
            implementation_date: new Date().toISOString()
          })
          .select()
          .single();
          
        if (error) {
          throw error;
        }
        
        return data;
      } catch (error) {
        console.error("Error tracking recommendation:", error);
        throw error;
      }
    },
    onSuccess: () => {
      toast({
        title: "Recommendation tracked",
        description: "Your implementation has been recorded",
      });
    },
    onError: (error: any) => {
      console.error("Error tracking recommendation:", error);
      toast({
        title: "Error",
        description: `Failed to track recommendation: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  return {
    recommendations,
    isLoadingRecommendations,
    generateRecommendations,
    isGenerating,
    implementRecommendation,
    isImplementing,
    contentType,
    setContentType
  };
};
