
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
    const payload = await req.json();
    
    // Check if this is a prompt test request
    if (payload.testMode) {
      return await handlePromptTest(payload, supabase, apiKey);
    }
    
    const { analysisId, presetId } = payload;
    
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
    
    // Check if a preset was specified, and fetch it if so
    let preset = null;
    if (presetId) {
      const { data: presetData, error: presetError } = await supabase
        .from('analysis_presets')
        .select('*')
        .eq('id', presetId)
        .single();
        
      if (!presetError && presetData) {
        preset = presetData;
        console.log(`Using analysis preset: ${preset.name}`);
      }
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
    const analysisDepth = preset?.configuration?.analysisDepth || analysis.analysis_type;
    let sampleLength = 5000; // Default for quick analysis
    
    if (analysisDepth === 'deep' || analysisDepth === 'standard') {
      sampleLength = analysisDepth === 'deep' ? 15000 : 10000;
    }
    
    const textSample = cleanedContent.substring(0, sampleLength);
    
    // Update status to analyzing
    await supabase
      .from('analyses')
      .update({ status: 'analyzing' })
      .eq('id', analysisId);
    
    // Fetch custom prompts if needed
    let customPrompts = null;
    if (preset?.configuration?.useCustomPrompts) {
      const { data: prompts, error: promptsError } = await supabase
        .from('custom_prompts')
        .select('*')
        .in('id', preset.configuration.customPromptIds || []);
        
      if (!promptsError && prompts && prompts.length > 0) {
        customPrompts = prompts;
        console.log(`Using ${customPrompts.length} custom prompts for analysis`);
      }
    }
    
    // Perform analysis based on analysis type and preset configuration
    console.log(`Analyzing content with OpenAI (${analysisDepth} analysis)`);
    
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
    
    // Set up focus areas based on preset (if available)
    const focusAreas = preset?.configuration?.focusAreas || [];
    const audienceType = preset?.configuration?.audienceType || 'general';
    const industryContext = preset?.configuration?.industryContext || 'general';
    
    // Always perform basic analysis
    const basicAnalysis = await performBasicAnalysis(
      textSample, 
      apiKey, 
      customPrompts, 
      audienceType,
      industryContext
    );
    analysisResults.basic_analysis = basicAnalysis;
    
    if (analysisDepth === 'quick') {
      // For quick analysis, only do the basic analysis with focus areas
      // Add focus-specific data to the basic analysis
      if (focusAreas.includes('seo')) {
        const quickSeo = await analyzeQuickSEO(textSample, apiKey);
        analysisResults.basic_analysis.seo_quick_check = quickSeo;
      }
      
      if (focusAreas.includes('readability')) {
        const quickReadability = await analyzeQuickReadability(textSample, apiKey);
        analysisResults.basic_analysis.readability_quick_check = quickReadability;
      }
    } else {
      // For standard or deep analysis, determine which modules to run
      const analysisPromises = [];
      const analysisTypes = [];
      
      // Always add content structure for non-quick analysis
      analysisPromises.push(analyzeContentStructure(textSample, apiKey, customPrompts));
      analysisTypes.push('content_structure');
      
      // Add focus-specific analyses
      if (focusAreas.includes('seo') || analysisDepth === 'deep') {
        analysisPromises.push(analyzeSEO(textSample, apiKey, customPrompts));
        analysisTypes.push('seo_optimization');
      }
      
      if (focusAreas.includes('readability') || analysisDepth === 'deep') {
        analysisPromises.push(analyzeSemantics(textSample, apiKey, customPrompts));
        analysisTypes.push('semantic_analysis');
      }
      
      if (focusAreas.includes('engagement') || analysisDepth === 'deep') {
        analysisPromises.push(analyzeSentimentAndTone(textSample, apiKey, customPrompts));
        analysisTypes.push('sentiment_tone');
      }
      
      if (focusAreas.includes('conversion') || analysisDepth === 'deep') {
        analysisPromises.push(analyzeAudienceAlignment(textSample, apiKey, customPrompts, audienceType));
        analysisTypes.push('audience_alignment');
      }
      
      // Run all selected analyses in parallel
      const results = await Promise.all(analysisPromises);
      
      // Map results to the appropriate keys in analysisResults
      for (let i = 0; i < results.length; i++) {
        analysisResults[analysisTypes[i]] = results[i];
      }
      
      // Generate prioritized insights
      await supabase
        .from('analyses')
        .update({ status: 'generating' })
        .eq('id', analysisId);
        
      analysisResults.prioritized_insights = await generatePrioritizedInsights(
        analysisResults,
        apiKey,
        customPrompts,
        industryContext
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

// Handle prompt testing requests
async function handlePromptTest(payload, supabase, apiKey) {
  try {
    const { promptText, promptType, modelType, sampleText } = payload;
    
    // Simple test with the provided prompt
    const response = await callOpenAI(
      modelType || "gpt-4o-mini",
      promptType === 'system' ? promptText : "You are an AI assistant.",
      promptType === 'user' ? promptText : sampleText,
      apiKey
    );
    
    return new Response(
      JSON.stringify({ success: true, result: response }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
}

// Helper function to call OpenAI API
async function callOpenAI(model, systemPrompt, userPrompt, apiKey, customFormat = true) {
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
        response_format: customFormat ? { type: "json_object" } : undefined
      })
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`OpenAI API error: ${JSON.stringify(errorData)}`);
    }
    
    const data = await response.json();
    try {
      return JSON.parse(data.choices[0].message.content);
    } catch (e) {
      // If parsing fails, return the raw content
      return { raw_response: data.choices[0].message.content };
    }
  } catch (error) {
    console.error(`Error calling OpenAI: ${error.message}`);
    throw error;
  }
}

// Get custom prompt if available
function getCustomPrompt(customPrompts, type) {
  if (!customPrompts) return null;
  
  return customPrompts.find(prompt => 
    prompt.prompt_type === 'system' && 
    prompt.name.toLowerCase().includes(type.toLowerCase())
  );
}

// Perform basic analysis (quick)
async function performBasicAnalysis(text, apiKey, customPrompts, audienceType = 'general', industryContext = 'general') {
  const customPrompt = getCustomPrompt(customPrompts, 'general');
  
  const systemPrompt = customPrompt ? customPrompt.prompt_text : 
  `You are WebAnalyzer Pro, an advanced content analysis tool. Analyze the provided web content and extract key information. Focus on:
1. Content summary (2-3 sentences)
2. Main topics covered
3. Primary audience (considering the specified target audience: ${audienceType})
4. Content tone (formal, casual, technical, etc.)
5. Primary call to action (if any)
6. Industry relevance (considering the specified industry context: ${industryContext})

Format your response as a JSON object with the following keys: content_summary, main_topics, primary_audience, content_tone, primary_call_to_action, and industry_relevance_score (0-100).`;

  return await callOpenAI(
    customPrompt ? customPrompt.model_type : "gpt-4o-mini", 
    systemPrompt, 
    `Here is the web content to analyze:\n\n${text}`, 
    apiKey
  );
}

// Quick SEO check for basic analysis
async function analyzeQuickSEO(text, apiKey) {
  const systemPrompt = `You are WebAnalyzer Pro, a quick SEO checker. Perform a brief assessment of the SEO potential of the text. Focus only on:
1. Primary keyword identification
2. Keyword density evaluation (too low, good, too high)
3. SEO score (0-100)

Format your response as a JSON object with the following keys: primary_keywords, keyword_density, seo_score.`;

  return await callOpenAI("gpt-4o-mini", systemPrompt, `Here is the web content to analyze:\n\n${text}`, apiKey);
}

// Quick readability check for basic analysis
async function analyzeQuickReadability(text, apiKey) {
  const systemPrompt = `You are WebAnalyzer Pro, a quick readability checker. Perform a brief assessment of the text's readability. Focus only on:
1. Estimated reading level (elementary, middle school, high school, college, technical)
2. Average sentence length assessment (too short, good, too long)
3. Readability score (0-100)

Format your response as a JSON object with the following keys: reading_level, sentence_length, readability_score.`;

  return await callOpenAI("gpt-4o-mini", systemPrompt, `Here is the web content to analyze:\n\n${text}`, apiKey);
}

// Analyze content structure (headings, paragraphs, lists, etc.)
async function analyzeContentStructure(text, apiKey, customPrompts) {
  const customPrompt = getCustomPrompt(customPrompts, 'structure');

  const systemPrompt = customPrompt ? customPrompt.prompt_text : 
  `You are WebAnalyzer Pro, a content structure analysis specialist. Analyze the provided web content and extract structural information. Focus on:
1. Heading structure (presence of H1, H2, etc. and their effectiveness)
2. Paragraph length and readability
3. Use of lists and bullet points
4. Content organization and flow
5. Balance of text and other elements
6. Structure score (0-100)

Format your response as a JSON object with the following keys: heading_structure, paragraph_analysis, list_usage, content_organization, content_balance, structure_score, and improvement_suggestions.`;

  return await callOpenAI(
    customPrompt ? customPrompt.model_type : "gpt-4o", 
    systemPrompt, 
    `Here is the web content to analyze:\n\n${text}`, 
    apiKey
  );
}

// Analyze semantics (topics, themes, entities, key concepts)
async function analyzeSemantics(text, apiKey, customPrompts) {
  const customPrompt = getCustomPrompt(customPrompts, 'semantic');

  const systemPrompt = customPrompt ? customPrompt.prompt_text : 
  `You are WebAnalyzer Pro, a semantic analysis specialist. Analyze the provided web content and extract semantic information. Focus on:
1. Main topics and subtopics
2. Key entities mentioned (people, places, organizations, products)
3. Important concepts and terms
4. Semantic relationships between topics
5. Topic relevance score (0-100)
6. Topic coherence score (0-100)

Format your response as a JSON object with the following keys: main_topics, subtopics, key_entities, key_concepts, semantic_relationships, relevance_score, coherence_score, and semantic_recommendations.`;

  return await callOpenAI(
    customPrompt ? customPrompt.model_type : "gpt-4o", 
    systemPrompt, 
    `Here is the web content to analyze:\n\n${text}`, 
    apiKey
  );
}

// Analyze sentiment and tone
async function analyzeSentimentAndTone(text, apiKey, customPrompts) {
  const customPrompt = getCustomPrompt(customPrompts, 'sentiment');

  const systemPrompt = customPrompt ? customPrompt.prompt_text : 
  `You are WebAnalyzer Pro, a sentiment and tone analysis specialist. Analyze the provided web content and evaluate the emotional tone and readability. Focus on:
1. Overall sentiment (positive, negative, neutral with score)
2. Emotional undertones
3. Tone analysis (formal, casual, persuasive, informative, etc.)
4. Readability metrics (estimated reading level, complexity)
5. Voice and style consistency
6. Engagement potential

Format your response as a JSON object with the following keys: overall_sentiment, sentiment_score, emotional_undertones, tone_classification, readability_level, readability_score, voice_consistency, style_consistency, engagement_score, and tone_recommendations.`;

  return await callOpenAI(
    customPrompt ? customPrompt.model_type : "gpt-4o", 
    systemPrompt, 
    `Here is the web content to analyze:\n\n${text}`, 
    apiKey
  );
}

// Analyze SEO potential
async function analyzeSEO(text, apiKey, customPrompts) {
  const customPrompt = getCustomPrompt(customPrompts, 'seo');

  const systemPrompt = customPrompt ? customPrompt.prompt_text : 
  `You are WebAnalyzer Pro, an SEO analysis specialist. Analyze the provided web content and identify potential SEO improvements. Focus on:
1. Keyword usage and density
2. Meta information quality (if present in the content)
3. Content-to-keyword relevance
4. Heading structure for SEO
5. Internal and external linking potential
6. Overall SEO score (0-100)

Format your response as a JSON object with the following keys: keyword_analysis, meta_information, content_relevance, heading_seo, linking_analysis, seo_score, and seo_recommendations.`;

  return await callOpenAI(
    customPrompt ? customPrompt.model_type : "gpt-4o", 
    systemPrompt, 
    `Here is the web content to analyze:\n\n${text}`, 
    apiKey
  );
}

// Analyze audience alignment
async function analyzeAudienceAlignment(text, apiKey, customPrompts, audienceType = 'general') {
  const customPrompt = getCustomPrompt(customPrompts, 'audience');

  const systemPrompt = customPrompt ? customPrompt.prompt_text : 
  `You are WebAnalyzer Pro, an audience alignment specialist. Analyze how well the content aligns with the target audience "${audienceType}". Focus on:
1. Target audience segments relevance
2. Content relevance for specified audience
3. Language appropriateness for target audience
4. Audience engagement potential
5. Areas for improving audience targeting
6. Overall audience alignment score (0-100)

Format your response as a JSON object with the following keys: target_segments, segment_relevance, language_appropriateness, engagement_potential, targeting_gaps, alignment_score, and audience_recommendations.`;

  return await callOpenAI(
    customPrompt ? customPrompt.model_type : "gpt-4o", 
    systemPrompt, 
    `Here is the web content to analyze:\n\n${text}`, 
    apiKey
  );
}

// Generate prioritized insights
async function generatePrioritizedInsights(analysisResults, apiKey, customPrompts, industryContext = 'general') {
  const customPrompt = getCustomPrompt(customPrompts, 'insight');

  const systemPrompt = customPrompt ? customPrompt.prompt_text : 
  `You are WebAnalyzer Pro, an insights prioritization specialist. Based on the provided analysis results, generate a list of prioritized, actionable insights for the "${industryContext}" industry context. For each insight:
1. Provide a clear, actionable recommendation
2. Assign a priority level (high, medium, low)
3. Explain the potential impact
4. Give a specific example of how to implement it
5. Maximum of 10 insights, focus on those with the highest potential impact

Format your response as a JSON array of objects, each with the following keys: insight_text, priority, impact_explanation, implementation_example.`;

  return await callOpenAI(
    customPrompt ? customPrompt.model_type : "gpt-4o", 
    systemPrompt, 
    `Here are the analysis results to generate insights from:\n\n${JSON.stringify(analysisResults)}`, 
    apiKey
  );
}
