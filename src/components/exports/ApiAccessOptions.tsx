
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { AnalysisData } from "@/types/analysis";
import { Copy, Key, RefreshCw } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ApiAccessOptionsProps {
  analysis: AnalysisData | null;
}

const ApiAccessOptions: React.FC<ApiAccessOptionsProps> = ({ analysis }) => {
  const { toast } = useToast();
  const [selectedLanguage, setSelectedLanguage] = useState("javascript");
  const [apiKey, setApiKey] = useState(() => {
    // Generate a random API key for demo purposes
    const randString = Math.random().toString(36).substring(2, 15);
    return `wap_${randString}`;
  });

  const regenerateApiKey = () => {
    const randString = Math.random().toString(36).substring(2, 15);
    setApiKey(`wap_${randString}`);
    
    toast({
      title: "API Key Regenerated",
      description: "A new API key has been generated for demonstration",
    });
  };

  const getJavaScriptCode = () => {
    if (!analysis) return "";
    
    return `// Using the WebAnalyzer Pro API with fetch
const fetchAnalysis = async (analysisId) => {
  try {
    const response = await fetch('https://api.webanalyzerpro.example/v1/analyses/${analysis.id}', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': '${apiKey}'
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch analysis data');
    }
    
    const data = await response.json();
    console.log('Analysis data:', data);
    return data;
  } catch (error) {
    console.error('Error fetching analysis:', error);
    throw error;
  }
};

// Call the function
fetchAnalysis('${analysis.id}')
  .then(data => {
    // Handle the analysis data
    console.log('Successfully retrieved analysis');
  })
  .catch(error => {
    console.error('Error:', error);
  });`;
  };

  const getPythonCode = () => {
    if (!analysis) return "";
    
    return `# Using the WebAnalyzer Pro API with Python requests
import requests
import json

def fetch_analysis(analysis_id):
    url = f"https://api.webanalyzerpro.example/v1/analyses/${analysis.id}"
    headers = {
        "Content-Type": "application/json",
        "X-API-Key": "${apiKey}"
    }
    
    try:
        response = requests.get(url, headers=headers)
        response.raise_for_status()  # Raise an exception for 4XX/5XX responses
        
        data = response.json()
        print("Analysis data:", json.dumps(data, indent=2))
        return data
    except requests.exceptions.RequestException as e:
        print(f"Error fetching analysis: {e}")
        raise

# Call the function
try:
    analysis_data = fetch_analysis("${analysis.id}")
    print("Successfully retrieved analysis")
except Exception as e:
    print(f"Error: {e}")`;
  };

  const getCurlCode = () => {
    if (!analysis) return "";
    
    return `# Using the WebAnalyzer Pro API with cURL
curl -X GET "https://api.webanalyzerpro.example/v1/analyses/${analysis.id}" \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: ${apiKey}"`;
  };

  const getCodeSnippet = () => {
    switch (selectedLanguage) {
      case "javascript":
        return getJavaScriptCode();
      case "python":
        return getPythonCode();
      case "curl":
        return getCurlCode();
      default:
        return getJavaScriptCode();
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
      .then(() => {
        toast({
          title: "Copied to clipboard",
          description: "Code snippet has been copied to your clipboard",
        });
      })
      .catch((err) => {
        console.error("Failed to copy:", err);
        toast({
          title: "Copy failed",
          description: "Failed to copy content to clipboard",
          variant: "destructive",
        });
      });
  };

  const handleCopyApiKey = () => {
    copyToClipboard(apiKey);
  };

  const handleCopyCode = () => {
    copyToClipboard(getCodeSnippet());
  };

  if (!analysis) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Select an analysis first to view API options</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium">Your API Key</h3>
          <Button variant="outline" size="sm" onClick={regenerateApiKey}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Regenerate
          </Button>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="relative flex-1">
            <Input 
              value={apiKey} 
              readOnly 
              className="font-mono pr-24"
            />
            <Button 
              variant="ghost" 
              size="sm" 
              className="absolute right-1 top-1/2 transform -translate-y-1/2"
              onClick={handleCopyApiKey}
            >
              <Copy className="h-4 w-4 mr-1" />
              Copy
            </Button>
          </div>
        </div>
        
        <p className="text-xs text-muted-foreground">
          Note: This is a demonstration API key. In a real implementation, you would need to generate and manage secure API keys.
        </p>
      </div>
      
      <div className="space-y-4">
        <h3 className="text-lg font-medium">API Access Example</h3>
        
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <Label htmlFor="language-select">Programming Language</Label>
            <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
              <SelectTrigger id="language-select" className="w-40">
                <SelectValue placeholder="Select Language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="javascript">JavaScript</SelectItem>
                <SelectItem value="python">Python</SelectItem>
                <SelectItem value="curl">cURL</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="relative">
            <Textarea 
              value={getCodeSnippet()} 
              readOnly 
              className="font-mono text-sm h-64 bg-gray-50"
            />
            <Button 
              variant="ghost" 
              size="sm" 
              className="absolute right-2 top-2"
              onClick={handleCopyCode}
            >
              <Copy className="h-4 w-4 mr-1" />
              Copy
            </Button>
          </div>
        </div>
      </div>
      
      <div className="space-y-4">
        <h3 className="text-lg font-medium">API Documentation</h3>
        
        <Tabs defaultValue="endpoints">
          <TabsList>
            <TabsTrigger value="endpoints">Endpoints</TabsTrigger>
            <TabsTrigger value="authentication">Authentication</TabsTrigger>
            <TabsTrigger value="params">Parameters</TabsTrigger>
          </TabsList>
          
          <TabsContent value="endpoints" className="space-y-4">
            <div className="space-y-2 mt-4">
              <h4 className="font-medium">GET /analyses/{analysis.id}</h4>
              <p className="text-sm text-muted-foreground">
                Retrieve the complete analysis data for a specific analysis ID.
              </p>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium">GET /analyses/{analysis.id}/insights</h4>
              <p className="text-sm text-muted-foreground">
                Retrieve only the prioritized insights from the analysis.
              </p>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium">GET /analyses/{analysis.id}/sections/{"{section}"}</h4>
              <p className="text-sm text-muted-foreground">
                Retrieve a specific section of the analysis (e.g., "structure", "seo", "sentiment").
              </p>
            </div>
          </TabsContent>
          
          <TabsContent value="authentication" className="space-y-4">
            <div className="space-y-2 mt-4">
              <h4 className="font-medium">API Key Authentication</h4>
              <p className="text-sm text-muted-foreground">
                All API requests require an API key to be included in the header as <code className="font-mono">X-API-Key</code>.
              </p>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium">Rate Limiting</h4>
              <p className="text-sm text-muted-foreground">
                API requests are limited to 100 requests per hour per API key.
              </p>
            </div>
          </TabsContent>
          
          <TabsContent value="params" className="space-y-4">
            <div className="space-y-2 mt-4">
              <h4 className="font-medium">Query Parameters</h4>
              <p className="text-sm text-muted-foreground">
                <code className="font-mono">format</code>: Specify the response format (json, csv, xml). Default is json.
              </p>
              <p className="text-sm text-muted-foreground">
                <code className="font-mono">fields</code>: Comma-separated list of fields to include in the response.
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default ApiAccessOptions;
