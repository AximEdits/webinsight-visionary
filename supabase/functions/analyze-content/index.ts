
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
    
    console.log(`Starting analysis for ID: ${analysisId}`);
    
    // Get the analysis record
    const { data: analysis, error: analysisError } = await supabase
      .from('analyses')
      .select('*')
      .eq('id', analysisId)
      .single();
      
    if (analysisError) {
      throw new Error(`Error fetching analysis: ${analysisError.message}`);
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
    // For a real product, you'd want more sophisticated parsing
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
    
    console.log(`Analyzing content with OpenAI (${analysis.analysis_type} analysis)`);
    
    // Prepare the prompt based on analysis type
    let systemPrompt = "";
    if (analysis.analysis_type === 'quick') {
      systemPrompt = `You are WebAnalyzer Pro, an advanced content analysis tool. Perform a quick analysis of the provided web content and extract key information. Focus on:
1. Content summary (2-3 sentences)
2. Main topics covered
3. Primary audience
4. Content tone (formal, casual, technical, etc.)
5. Primary call to action (if any)

Format your response as a JSON object with the following keys: content_summary, main_topics, primary_audience, content_tone, and primary_call_to_action.`;
    } else {
      systemPrompt = `You are WebAnalyzer Pro, an advanced content analysis tool. Perform a comprehensive analysis of the provided web content and extract detailed information. Focus on:
1. Content summary (2-3 paragraphs)
2. Main topics covered (detailed list)
3. Primary and secondary audiences
4. Content tone and style analysis
5. SEO assessment (keyword usage, meta information quality if present)
6. Content readability assessment
7. Key calls to action
8. Content strengths and weaknesses
9. Improvement recommendations

Format your response as a JSON object with the following keys: content_summary, main_topics, audience_analysis, tone_and_style, seo_assessment, readability, calls_to_action, strengths, weaknesses, and recommendations.`;
    }
    
    // Make the OpenAI API call
    try {
      const openAIResponse = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${openAIApiKey}`
        },
        body: JSON.stringify({
          model: analysis.analysis_type === 'deep' ? "gpt-4o" : "gpt-4o-mini",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: `Here is the web content to analyze:\n\n${textSample}` }
          ],
          response_format: { type: "json_object" }
        })
      });
      
      if (!openAIResponse.ok) {
        const errorData = await openAIResponse.json();
        throw new Error(`OpenAI API error: ${JSON.stringify(errorData)}`);
      }
      
      const openAIData = await openAIResponse.json();
      const analysisResult = JSON.parse(openAIData.choices[0].message.content);
      
      // Update status to generating insights
      await supabase
        .from('analyses')
        .update({ status: 'generating' })
        .eq('id', analysisId);
      
      // Store the analysis results
      await supabase
        .from('analysis_results')
        .insert({
          analysis_id: analysisId,
          result_data: analysisResult
        });
      
      // Mark the analysis as completed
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
      console.error(`Error with OpenAI analysis: ${error.message}`);
      
      // Update analysis status to error
      await supabase
        .from('analyses')
        .update({ status: 'error' })
        .eq('id', analysisId);
      
      throw error;
    }
  } catch (error) {
    console.error(`Error in analyze-content function: ${error.message}`);
    
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
