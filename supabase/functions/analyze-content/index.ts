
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
    const { analysisId } = await req.json();
    
    console.log(`Starting multi-model analysis for ID: ${analysisId}`);
    
    // Get the analysis record
    const { data: analysis, error: analysisError } = await supabase
      .from('analyses')
      .select('*')
      .eq('id', analysisId)
      .single();
      
    if (analysisError) {
      throw new Error(`Error fetching analysis: ${analysisError.message}`);
    }
    
    // Check if the user has their own API key
    let apiKey = openAIApiKey;
    if (analysis.user_id) {
      const { data: userApiKey } = await supabase
        .from('user_api_keys')
        .select('api_key')
        .eq('user_id', analysis.user_id)
        .eq('service_name', 'openai')
        .eq('is_active', true)
        .maybeSingle();
        
      if (userApiKey && userApiKey.api_key) {
        apiKey = userApiKey.api_key;
        console.log("Using user's custom OpenAI API key");
      }
    }
    
    // Update the analysis status to 'fetching'
    await supabase
      .from('analyses')
      .update({ status: 'fetching' })
      .eq('id', analysisId);
    
    // Process based on whether we have a URL or HTML content
    let htmlContent = analysis.html_content;
    
    if (analysis.url && !htmlContent) {
      console.log(`Fetching content from URL: ${analysis.url}`);
      try {
        const response = await fetch(analysis.url);
        if (!response.ok) {
          throw new Error(`Failed to fetch URL: ${response.status} ${response.statusText}`);
        }
        htmlContent = await response.text();
        
        // Update the analysis with the fetched HTML content
        await supabase
          .from('analyses')
          .update({ html_content: htmlContent })
          .eq('id', analysisId);
      } catch (error) {
        console.error(`Error fetching URL: ${error.message}`);
        await supabase
          .from('analyses')
          .update({ status: 'error' })
          .eq('id', analysisId);
        throw error;
      }
    }
    
    // Update status to parsing
    await supabase
      .from('analyses')
      .update({ status: 'parsing' })
      .eq('id', analysisId);
    
    // Basic parsing to clean up HTML for analysis
    const cleanedContent = htmlContent
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    
    // Extract a sample of text for analysis (limit for API call)
    const textSample = cleanedContent.substring(0, analysis.analysis_type === 'deep' ? 15000 : 5000);
    
    // Update status to analyzing
    await supabase
      .from('analyses')
      .update({ status: 'analyzing' })
      .eq('id', analysisId);
    
    // Perform analysis based on analysis type
    console.log(`Analyzing content with OpenAI (${analysis.analysis_type} analysis)`);
    
    // Initialize results object
    const analysisResults = {
      basic_analysis: null,
      content_structure: null,
      semantic_analysis: null,
      sentiment_tone: null, 
      seo_optimization: null,
      audience_alignment: null,
      prioritized_insights: null
    };
    
    // Perform basic analysis (always done)
    if (analysis.analysis_type === 'quick') {
      const basicAnalysis = await performBasicAnalysis(textSample, apiKey);
      analysisResults.basic_analysis = basicAnalysis;
    } else {
      // For deep analysis, run all models in parallel
      const [
        basicAnalysis,
        contentStructure,
        semanticAnalysis, 
        sentimentTone,
        seoOptimization,
        audienceAlignment
      ] = await Promise.all([
        performBasicAnalysis(textSample, apiKey),
        analyzeContentStructure(textSample, apiKey),
        analyzeSemantics(textSample, apiKey),
        analyzeSentimentAndTone(textSample, apiKey),
        analyzeSEO(textSample, apiKey),
        analyzeAudienceAlignment(textSample, apiKey)
      ]);
      
      analysisResults.basic_analysis = basicAnalysis;
      analysisResults.content_structure = contentStructure;
      analysisResults.semantic_analysis = semanticAnalysis;
      analysisResults.sentiment_tone = sentimentTone;
      analysisResults.seo_optimization = seoOptimization;
      analysisResults.audience_alignment = audienceAlignment;
      
      // Generate prioritized insights
      await supabase
        .from('analyses')
        .update({ status: 'generating' })
        .eq('id', analysisId);
        
      analysisResults.prioritized_insights = await generatePrioritizedInsights(
        basicAnalysis,
        contentStructure,
        semanticAnalysis,
        sentimentTone,
        seoOptimization, 
        audienceAlignment,
        apiKey
      );
    }
    
    // Store analysis results
    await supabase
      .from('analysis_results')
      .insert({
        analysis_id: analysisId,
        result_data: analysisResults.basic_analysis,
        content_structure: analysisResults.content_structure,
        semantic_analysis: analysisResults.semantic_analysis,
        sentiment_tone: analysisResults.sentiment_tone,
        seo_optimization: analysisResults.seo_optimization,
        audience_alignment: analysisResults.audience_alignment,
        prioritized_insights: analysisResults.prioritized_insights
      });
    
    // Mark analysis as completed
    await supabase
      .from('analyses')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString()
      })
      .eq('id', analysisId);
      
    console.log(`Analysis completed for ID: ${analysisId}`);
    
    return new Response(
      JSON.stringify({ success: true, message: "Analysis completed successfully" }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error(`Error in analyze-content function: ${error.message}`);
    
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// Helper function to call OpenAI API
async function callOpenAI(model: string, systemPrompt: string, userPrompt: string, apiKey: string) {
  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        response_format: { type: "json_object" }
      })
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`OpenAI API error: ${JSON.stringify(errorData)}`);
    }
    
    const data = await response.json();
    return JSON.parse(data.choices[0].message.content);
  } catch (error) {
    console.error(`Error calling OpenAI: ${error.message}`);
    throw error;
  }
}

// Perform basic analysis (quick)
async function performBasicAnalysis(text: string, apiKey: string) {
  const systemPrompt = `You are WebAnalyzer Pro, an advanced content analysis tool. Analyze the provided web content and extract key information. Focus on:
1. Content summary (2-3 sentences)
2. Main topics covered
3. Primary audience
4. Content tone (formal, casual, technical, etc.)
5. Primary call to action (if any)

Format your response as a JSON object with the following keys: content_summary, main_topics, primary_audience, content_tone, and primary_call_to_action.`;

  return await callOpenAI("gpt-4o-mini", systemPrompt, `Here is the web content to analyze:\n\n${text}`, apiKey);
}

// Analyze content structure (headings, paragraphs, lists, etc.)
async function analyzeContentStructure(text: string, apiKey: string) {
  const systemPrompt = `You are WebAnalyzer Pro, a content structure analysis specialist. Analyze the provided web content and extract structural information. Focus on:
1. Heading structure (presence of H1, H2, etc. and their effectiveness)
2. Paragraph length and readability
3. Use of lists and bullet points
4. Content organization and flow
5. Balance of text and other elements
6. Structure score (0-100)

Format your response as a JSON object with the following keys: heading_structure, paragraph_analysis, list_usage, content_organization, content_balance, structure_score, and improvement_suggestions.`;

  return await callOpenAI("gpt-4o", systemPrompt, `Here is the web content to analyze:\n\n${text}`, apiKey);
}

// Analyze semantics (topics, themes, entities, key concepts)
async function analyzeSemantics(text: string, apiKey: string) {
  const systemPrompt = `You are WebAnalyzer Pro, a semantic analysis specialist. Analyze the provided web content and extract semantic information. Focus on:
1. Main topics and subtopics
2. Key entities mentioned (people, places, organizations, products)
3. Important concepts and terms
4. Semantic relationships between topics
5. Topic relevance score (0-100)
6. Topic coherence score (0-100)

Format your response as a JSON object with the following keys: main_topics, subtopics, key_entities, key_concepts, semantic_relationships, relevance_score, coherence_score, and semantic_recommendations.`;

  return await callOpenAI("gpt-4o", systemPrompt, `Here is the web content to analyze:\n\n${text}`, apiKey);
}

// Analyze sentiment and tone
async function analyzeSentimentAndTone(text: string, apiKey: string) {
  const systemPrompt = `You are WebAnalyzer Pro, a sentiment and tone analysis specialist. Analyze the provided web content and evaluate the emotional tone and readability. Focus on:
1. Overall sentiment (positive, negative, neutral with score)
2. Emotional undertones
3. Tone analysis (formal, casual, persuasive, informative, etc.)
4. Readability metrics (estimated reading level, complexity)
5. Voice and style consistency
6. Engagement potential

Format your response as a JSON object with the following keys: overall_sentiment, sentiment_score, emotional_undertones, tone_classification, readability_level, readability_score, voice_consistency, style_consistency, engagement_score, and tone_recommendations.`;

  return await callOpenAI("gpt-4o", systemPrompt, `Here is the web content to analyze:\n\n${text}`, apiKey);
}

// Analyze SEO potential
async function analyzeSEO(text: string, apiKey: string) {
  const systemPrompt = `You are WebAnalyzer Pro, an SEO analysis specialist. Analyze the provided web content and identify potential SEO improvements. Focus on:
1. Keyword usage and density
2. Meta information quality (if present in the content)
3. Content-to-keyword relevance
4. Heading structure for SEO
5. Internal and external linking potential
6. Overall SEO score (0-100)

Format your response as a JSON object with the following keys: keyword_analysis, meta_information, content_relevance, heading_seo, linking_analysis, seo_score, and seo_recommendations.`;

  return await callOpenAI("gpt-4o", systemPrompt, `Here is the web content to analyze:\n\n${text}`, apiKey);
}

// Analyze audience alignment
async function analyzeAudienceAlignment(text: string, apiKey: string) {
  const systemPrompt = `You are WebAnalyzer Pro, an audience alignment specialist. Analyze how well the content aligns with potential target audiences. Focus on:
1. Likely target audience segments
2. Content relevance for each segment
3. Language appropriateness for target audience
4. Audience engagement potential
5. Areas for improving audience targeting
6. Overall audience alignment score (0-100)

Format your response as a JSON object with the following keys: target_segments, segment_relevance, language_appropriateness, engagement_potential, targeting_gaps, alignment_score, and audience_recommendations.`;

  return await callOpenAI("gpt-4o", systemPrompt, `Here is the web content to analyze:\n\n${text}`, apiKey);
}

// Generate prioritized insights
async function generatePrioritizedInsights(
  basicAnalysis: any,
  contentStructure: any,
  semanticAnalysis: any,
  sentimentTone: any,
  seoOptimization: any,
  audienceAlignment: any,
  apiKey: string
) {
  const systemPrompt = `You are WebAnalyzer Pro, an insights prioritization specialist. Based on the provided analysis results, generate a list of prioritized, actionable insights. For each insight:
1. Provide a clear, actionable recommendation
2. Assign a priority level (high, medium, low)
3. Explain the potential impact
4. Give a specific example of how to implement it
5. Maximum of 10 insights, focus on those with the highest potential impact

Format your response as a JSON array of objects, each with the following keys: insight_text, priority, impact_explanation, implementation_example.`;

  const combinedAnalysis = {
    basic_analysis: basicAnalysis,
    content_structure: contentStructure,
    semantic_analysis: semanticAnalysis,
    sentiment_tone: sentimentTone,
    seo_optimization: seoOptimization,
    audience_alignment: audienceAlignment
  };

  return await callOpenAI("gpt-4o", systemPrompt, `Here are the analysis results to generate insights from:\n\n${JSON.stringify(combinedAnalysis)}`, apiKey);
}
