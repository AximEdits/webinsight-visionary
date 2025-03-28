
import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Key, AlertCircle, Check, Plus } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { UserApiKey } from "@/types/analysis";

const ApiKeyManager = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [userApiKeys, setUserApiKeys] = useState<UserApiKey[]>([]);

  useEffect(() => {
    if (user) {
      fetchUserApiKeys();
    }
  }, [user]);

  const fetchUserApiKeys = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from("user_api_keys")
        .select("*")
        .eq("service_name", "openai");
        
      if (error) throw error;
      
      setUserApiKeys(data as UserApiKey[]);
    } catch (error) {
      console.error("Error fetching API keys:", error);
      toast({
        title: "Error",
        description: "Failed to fetch API keys",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const saveApiKey = async () => {
    if (!apiKey.trim()) {
      toast({
        title: "Error",
        description: "Please enter a valid API key",
        variant: "destructive",
      });
      return;
    }
    
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to save an API key",
        variant: "destructive",
      });
      return;
    }
    
    try {
      setIsLoading(true);
      
      // Check if a key already exists
      const { data: existingKeys } = await supabase
        .from("user_api_keys")
        .select("*")
        .eq("service_name", "openai");
        
      let result;
      
      if (existingKeys && existingKeys.length > 0) {
        // Update existing key
        result = await supabase
          .from("user_api_keys")
          .update({
            api_key: apiKey,
            is_active: true,
            updated_at: new Date().toISOString()
          })
          .eq("id", existingKeys[0].id)
          .select();
      } else {
        // Insert new key
        result = await supabase
          .from("user_api_keys")
          .insert({
            service_name: "openai",
            api_key: apiKey,
            user_id: user.id // Add the user_id field here
          })
          .select();
      }
      
      if (result.error) throw result.error;
      
      toast({
        title: "Success",
        description: "API key saved successfully",
      });
      
      setApiKey("");
      setOpenDialog(false);
      fetchUserApiKeys();
    } catch (error) {
      console.error("Error saving API key:", error);
      toast({
        title: "Error",
        description: "Failed to save API key",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleApiKeyStatus = async (keyId: string, isActive: boolean) => {
    try {
      setIsLoading(true);
      
      const { error } = await supabase
        .from("user_api_keys")
        .update({
          is_active: !isActive,
          updated_at: new Date().toISOString()
        })
        .eq("id", keyId);
        
      if (error) throw error;
      
      toast({
        title: "Success",
        description: `API key ${isActive ? "disabled" : "enabled"} successfully`,
      });
      
      fetchUserApiKeys();
    } catch (error) {
      console.error("Error updating API key status:", error);
      toast({
        title: "Error",
        description: "Failed to update API key status",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const deleteApiKey = async (keyId: string) => {
    try {
      setIsLoading(true);
      
      const { error } = await supabase
        .from("user_api_keys")
        .delete()
        .eq("id", keyId);
        
      if (error) throw error;
      
      toast({
        title: "Success",
        description: "API key deleted successfully",
      });
      
      fetchUserApiKeys();
    } catch (error) {
      console.error("Error deleting API key:", error);
      toast({
        title: "Error",
        description: "Failed to delete API key",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <Card className="p-4 text-center bg-amber-50 border-amber-200">
        <AlertCircle className="h-8 w-8 text-amber-500 mx-auto mb-2" />
        <h3 className="text-lg font-medium">Authentication Required</h3>
        <p className="text-gray-600 mt-1">Please sign in to manage your API keys.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">API Keys</h2>
        
        <Dialog open={openDialog} onOpenChange={setOpenDialog}>
          <DialogTrigger asChild>
            <Button variant="outline" className="flex items-center">
              <Plus className="h-4 w-4 mr-2" />
              Add API Key
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add OpenAI API Key</DialogTitle>
              <DialogDescription>
                Enter your OpenAI API key to use for analyses. Your key is stored securely and never shared.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="apiKey">API Key</Label>
                <Input
                  id="apiKey"
                  placeholder="sk-..."
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  type="password"
                />
              </div>
              
              <p className="text-xs text-gray-500">
                Your personal API key enables higher rate limits and usage. You will be billed according to your OpenAI account's usage.
              </p>
            </div>
            
            <div className="flex justify-end">
              <Button onClick={saveApiKey} disabled={isLoading}>
                {isLoading ? "Saving..." : "Save Key"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      
      {userApiKeys.length === 0 ? (
        <Card className="p-6 text-center bg-gray-50">
          <Key className="h-8 w-8 text-gray-400 mx-auto mb-2" />
          <h3 className="text-lg font-medium">No API Keys Found</h3>
          <p className="text-gray-600 mt-1 mb-4">You haven't added any API keys yet.</p>
          <p className="text-sm text-gray-500 mb-4">
            Adding your own OpenAI API key will enable higher usage limits and more advanced features.
          </p>
          <Button variant="outline" onClick={() => setOpenDialog(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add API Key
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {userApiKeys.map((key) => (
            <Card key={key.id} className="p-4 flex justify-between items-center">
              <div>
                <div className="flex items-center">
                  <Key className="h-4 w-4 mr-2 text-gray-600" />
                  <span className="font-medium">OpenAI API Key</span>
                  {key.is_active && (
                    <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                      <Check className="h-3 w-3 mr-1" />
                      Active
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Added on {new Date(key.created_at).toLocaleDateString()}
                </p>
              </div>
              
              <div className="space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toggleApiKeyStatus(key.id, key.is_active)}
                >
                  {key.is_active ? "Disable" : "Enable"}
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={() => deleteApiKey(key.id)}
                >
                  Delete
                </Button>
              </div>
            </Card>
          ))}
          
          <p className="text-sm text-gray-500 mt-4">
            Using your own API key enables higher rate limits and more advanced features. Your key is stored securely and used only for your analyses.
          </p>
        </div>
      )}
    </div>
  );
};

export default ApiKeyManager;
