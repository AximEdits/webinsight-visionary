
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.3";

const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
const openAIApiKey = Deno.env.get("OPENAI_API_KEY") || "";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }
  
  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { analysisId, content, contentType, userId } = await req.json();
    
    console.log(`Generating recommendations for analysis ID: ${analysisId}`);
    
    // Validate inputs
    if (!analysisId || !content) {
      throw new Error('Missing required parameters: analysisId and content');
    }
    
    // Get the analysis record to check if it exists and belongs to the user
    const { data: analysis, error: analysisError } = await supabase
      .from('analyses')
      .select('*')
      .eq('id', analysisId)
      .single();
      
    if (analysisError) {
      throw new Error(`Error fetching analysis: ${analysisError.message}`);
    }
    
    if (analysis.user_id !== userId) {
      throw new Error('User does not have permission to access this analysis');
    }
    
    // Check if a user has a custom API key
    let apiKey = openAIApiKey;
    if (userId) {
      const { data: userApiKey } = await supabase
        .from('user_api_keys')
        .select('api_key')
        .eq('user_id', userId)
        .eq('service_name', 'openai')
        .eq('is_active', true)
        .maybeSingle();
        
      if (userApiKey && userApiKey.api_key) {
        apiKey = userApiKey.api_key;
        console.log("Using user's custom OpenAI API key");
      }
    }
    
    // Generate recommendations based on content type
    const recommendations = await generateRecommendations(content, contentType, apiKey);
    
    // Calculate content quality score
    const contentScores = calculateContentScores(recommendations);
    
    // Store the recommendations
    const { data: savedRecommendations, error: saveError } = await supabase
      .from('content_recommendations')
      .insert({
        analysis_id: analysisId,
        recommendations: recommendations,
        content_scores: contentScores,
        user_id: userId,
        created_at: new Date().toISOString()
      })
      .select()
      .single();
      
    if (saveError) {
      throw new Error(`Error saving recommendations: ${saveError.message}`);
    }
    
    return new Response(
      JSON.stringify({
        success: true,
        recommendations: recommendations,
        contentScores: contentScores,
        id: savedRecommendations.id
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error(`Error in generate-recommendations function: ${error.message}`);
    
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// Generate content recommendations using OpenAI
async function generateRecommendations(content, contentType = 'general', apiKey) {
  try {
    const systemPrompts = {
      general: `You are ContentOptimizer AI, an expert content analysis system. Analyze the provided content and generate comprehensive recommendations in these categories:
1. Content Improvements: Provide 3-5 specific suggestions to improve the content quality, clarity, and engagement.
2. Rewriting Proposals: Identify 2-3 problematic sections and provide rewritten versions that maintain the original meaning but improve quality.
3. Structure Recommendations: Suggest 2-3 ways to reorganize or restructure the content for better flow and engagement.
4. Topic Expansion Ideas: Recommend 3-4 related topics or angles that could enhance the content based on likely audience interests.
5. SEO Opportunities: Identify 2-3 ways to improve the content's search optimization.

Format your recommendations as a detailed JSON object with these categories as keys. For each suggestion, include specific details, examples, and reasoning.`,
      
      blog: `You are BlogOptimizer AI, an expert blog content analyst. Review the provided blog post and generate specific recommendations in these categories:
1. Content Improvements: Provide 3-5 actionable suggestions to improve engagement, storytelling, and value to readers.
2. Rewriting Proposals: Identify 2-3 sections that could be stronger and provide rewritten versions.
3. Structure Recommendations: Suggest ways to improve the blog post structure for better reader retention.
4. Topic Expansion Ideas: Recommend related topics or angles that readers would find interesting.
5. SEO Opportunities: Identify specific keyword opportunities and optimization suggestions.

Format your recommendations as a detailed JSON object with these categories as keys. For each suggestion, include specific details, examples, and reasoning.`,
      
      landing: `You are LandingPageOptimizer AI, an expert conversion optimization system. Analyze the provided landing page content and generate specific recommendations in these categories:
1. Conversion Improvements: Provide 3-5 specific suggestions to improve conversion potential.
2. Clarity Enhancements: Identify 2-3 sections that could be clearer and provide rewritten versions.
3. Structure Recommendations: Suggest ways to reorganize the page for better conversion flow.
4. Value Proposition Ideas: Recommend ways to strengthen or clarify the value proposition.
5. Call-to-Action Optimization: Provide specific suggestions for improving CTAs.

Format your recommendations as a detailed JSON object with these categories as keys. For each suggestion, include specific details, examples, and reasoning.`
    };
    
    const systemPrompt = systemPrompts[contentType] || systemPrompts.general;
    
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Here is the content to analyze:\n\n${content}` }
        ],
        response_format: { type: "json_object" }
      })
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`OpenAI API error: ${JSON.stringify(errorData)}`);
    }
    
    const data = await response.json();
    const recommendations = JSON.parse(data.choices[0].message.content);
    
    return recommendations;
  } catch (error) {
    console.error(`Error generating recommendations: ${error.message}`);
    throw error;
  }
}

// Calculate content quality scores based on recommendations
function calculateContentScores(recommendations) {
  // Extract insights from recommendations to calculate scores
  const scoreCategories = {
    clarity: { score: 0, weight: 0.2, improvementImpact: 0 },
    engagement: { score: 0, weight: 0.2, improvementImpact: 0 },
    structure: { score: 0, weight: 0.15, improvementImpact: 0 },
    seo: { score: 0, weight: 0.15, improvementImpact: 0 },
    value: { score: 0, weight: 0.3, improvementImpact: 0 }
  };
  
  // Analyze content improvements
  if (recommendations.contentImprovements) {
    const improvementCount = recommendations.contentImprovements.length;
    // More suggestions generally means more room for improvement
    scoreCategories.clarity.score = Math.max(0, 10 - improvementCount * 2);
    scoreCategories.value.score = Math.max(0, 10 - improvementCount * 1.5);
    
    // Estimate improvement impact
    scoreCategories.clarity.improvementImpact = Math.min(10, improvementCount * 2);
    scoreCategories.value.improvementImpact = Math.min(10, improvementCount * 1.5);
  }
  
  // Analyze rewriting proposals
  if (recommendations.rewritingProposals) {
    const rewriteCount = recommendations.rewritingProposals.length;
    scoreCategories.clarity.score = Math.max(0, scoreCategories.clarity.score - rewriteCount);
    scoreCategories.engagement.score = Math.max(0, 10 - rewriteCount * 2);
    
    // Estimate improvement impact
    scoreCategories.engagement.improvementImpact = Math.min(10, rewriteCount * 2.5);
  }
  
  // Analyze structure recommendations
  if (recommendations.structureRecommendations) {
    const structureCount = recommendations.structureRecommendations.length;
    scoreCategories.structure.score = Math.max(0, 10 - structureCount * 3);
    
    // Estimate improvement impact
    scoreCategories.structure.improvementImpact = Math.min(10, structureCount * 3);
  }
  
  // Analyze SEO opportunities
  if (recommendations.seoOpportunities) {
    const seoCount = recommendations.seoOpportunities.length;
    scoreCategories.seo.score = Math.max(0, 10 - seoCount * 2.5);
    
    // Estimate improvement impact
    scoreCategories.seo.improvementImpact = Math.min(10, seoCount * 2.5);
  }
  
  // If some categories weren't addressed in the recommendations, give them a default score
  Object.keys(scoreCategories).forEach(category => {
    if (scoreCategories[category].score === 0) {
      scoreCategories[category].score = 5; // Default middle score
      scoreCategories[category].improvementImpact = 2; // Default small improvement impact
    }
  });
  
  // Calculate overall score
  let overallScore = 0;
  let totalWeight = 0;
  
  Object.keys(scoreCategories).forEach(category => {
    overallScore += scoreCategories[category].score * scoreCategories[category].weight;
    totalWeight += scoreCategories[category].weight;
  });
  
  overallScore = Math.round((overallScore / totalWeight) * 10) / 10;
  
  // Calculate overall potential improvement
  let potentialImprovement = 0;
  
  Object.keys(scoreCategories).forEach(category => {
    potentialImprovement += scoreCategories[category].improvementImpact * scoreCategories[category].weight;
  });
  
  potentialImprovement = Math.round((potentialImprovement / totalWeight) * 10) / 10;
  
  return {
    overall: {
      currentScore: overallScore,
      potentialImprovement: potentialImprovement,
      potentialScore: Math.min(10, overallScore + potentialImprovement)
    },
    categories: scoreCategories
  };
}
