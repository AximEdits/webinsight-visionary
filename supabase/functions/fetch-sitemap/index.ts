
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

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
    const { sitemapUrl, maxUrls = 100 } = await req.json();
    
    if (!sitemapUrl) {
      throw new Error("Sitemap URL is required");
    }
    
    console.log(`Fetching sitemap from: ${sitemapUrl}`);
    
    // Fetch the sitemap
    const response = await fetch(sitemapUrl);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch sitemap: ${response.status} ${response.statusText}`);
    }
    
    const contentType = response.headers.get("content-type");
    
    if (!contentType || (!contentType.includes("xml") && !contentType.includes("text"))) {
      throw new Error(`Invalid sitemap content type: ${contentType}`);
    }
    
    const text = await response.text();
    
    // Parse the XML
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(text, "text/xml");
    
    // Find all URL elements in the sitemap
    // Check if this is a sitemap index
    const sitemapElements = xmlDoc.getElementsByTagName("sitemap");
    if (sitemapElements.length > 0) {
      // This is a sitemap index - get the first child sitemap
      const firstSitemapUrl = sitemapElements[0]?.getElementsByTagName("loc")[0]?.textContent;
      
      if (!firstSitemapUrl) {
        throw new Error("Could not find any sitemap URLs in sitemap index");
      }
      
      console.log(`Found sitemap index, fetching first sitemap: ${firstSitemapUrl}`);
      
      // Fetch the first actual sitemap
      const sitemapResponse = await fetch(firstSitemapUrl);
      
      if (!sitemapResponse.ok) {
        throw new Error(`Failed to fetch child sitemap: ${sitemapResponse.status} ${sitemapResponse.statusText}`);
      }
      
      const sitemapText = await sitemapResponse.text();
      const sitemapDoc = parser.parseFromString(sitemapText, "text/xml");
      
      // Extract URLs from the sitemap
      const urlElements = sitemapDoc.getElementsByTagName("url");
      const urls = [];
      
      for (let i = 0; i < urlElements.length && i < maxUrls; i++) {
        const url = urlElements[i]?.getElementsByTagName("loc")[0]?.textContent;
        if (url) {
          urls.push(url);
        }
      }
      
      console.log(`Found ${urls.length} URLs in sitemap`);
      
      return new Response(
        JSON.stringify({ success: true, urls }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } else {
      // This is a regular sitemap
      const urlElements = xmlDoc.getElementsByTagName("url");
      const urls = [];
      
      for (let i = 0; i < urlElements.length && i < maxUrls; i++) {
        const url = urlElements[i]?.getElementsByTagName("loc")[0]?.textContent;
        if (url) {
          urls.push(url);
        }
      }
      
      console.log(`Found ${urls.length} URLs in sitemap`);
      
      return new Response(
        JSON.stringify({ success: true, urls }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
  } catch (error) {
    console.error(`Error in fetch-sitemap function: ${error.message}`);
    
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
