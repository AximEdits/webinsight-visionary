
import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScoreGauge } from "@/components/analysis/ScoreGauge";
import { ChevronDown, ChevronRight, ShieldCheck, Shield, ShieldX, Lock, Globe } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface SecuritySectionProps {
  securityData: any;
}

export function SecuritySection({ securityData }: SecuritySectionProps) {
  const [expandedSection, setExpandedSection] = React.useState<string | null>(null);
  
  // Extract security metrics
  const securityScore = securityData?.security_score || 0;
  const httpsEnabled = securityData?.https_enabled || false;
  const xssProtection = securityData?.xss_protection || false;
  const contentSecurityPolicy = securityData?.content_security_policy || false;
  const cookiesSecurity = securityData?.cookies_security || "Unknown";
  const vulnerabilities = securityData?.vulnerabilities || [];
  const privacyCompliance = securityData?.privacy_compliance || "Unknown";
  
  // Toggle section expansion
  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };
  
  // Get security status icon
  const getSecurityStatusIcon = (status: boolean | string) => {
    if (status === true || (typeof status === 'string' && status.toLowerCase() === 'yes')) {
      return <ShieldCheck className="h-5 w-5 text-green-500" />;
    } else if (status === false || (typeof status === 'string' && status.toLowerCase() === 'no')) {
      return <ShieldX className="h-5 w-5 text-red-500" />;
    }
    return <Shield className="h-5 w-5 text-yellow-500" />;
  };
  
  // Get severity level badge
  const getSeverityBadge = (severity: string) => {
    const severityLower = severity.toLowerCase();
    if (severityLower.includes('high') || severityLower.includes('critical')) {
      return <Badge className="bg-red-100 text-red-800 border-red-300">High</Badge>;
    } else if (severityLower.includes('medium')) {
      return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">Medium</Badge>;
    } else if (severityLower.includes('low')) {
      return <Badge className="bg-green-100 text-green-800 border-green-300">Low</Badge>;
    }
    return <Badge className="bg-gray-100 text-gray-800 border-gray-300">{severity}</Badge>;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Security Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="md:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Security Score</CardTitle>
            <CardDescription>Overall security assessment</CardDescription>
          </CardHeader>
          <CardContent className="pt-0 flex justify-center">
            <ScoreGauge 
              score={securityScore} 
              size="md"
            />
          </CardContent>
        </Card>
        
        <Card className="md:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Security Headers</CardTitle>
            <CardDescription>Critical security configurations</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  {httpsEnabled ? (
                    <Lock className="h-4 w-4 mr-2 text-green-500" />
                  ) : (
                    <Globe className="h-4 w-4 mr-2 text-red-500" />
                  )}
                  <span>HTTPS Enabled</span>
                </div>
                <Badge className={httpsEnabled ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                  {httpsEnabled ? "Yes" : "No"}
                </Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  {getSecurityStatusIcon(xssProtection)}
                  <span className="ml-2">XSS Protection</span>
                </div>
                <Badge className={xssProtection ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                  {xssProtection ? "Yes" : "No"}
                </Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  {getSecurityStatusIcon(contentSecurityPolicy)}
                  <span className="ml-2">Content Security Policy</span>
                </div>
                <Badge className={contentSecurityPolicy ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                  {contentSecurityPolicy ? "Yes" : "No"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Cookie Security */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Cookie Security</CardTitle>
          <CardDescription>Cookie configuration assessment</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm">{cookiesSecurity || "No cookie security data available"}</p>
        </CardContent>
      </Card>
      
      {/* Vulnerabilities */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Detected Vulnerabilities</CardTitle>
          <CardDescription>Security issues requiring attention</CardDescription>
        </CardHeader>
        <CardContent>
          {Array.isArray(vulnerabilities) && vulnerabilities.length > 0 ? (
            <div className="space-y-3">
              {vulnerabilities.map((vuln, index) => (
                <div key={index} className="p-3 bg-muted/20 rounded-md">
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-medium">{vuln.title || `Vulnerability ${index + 1}`}</h4>
                    {getSeverityBadge(vuln.severity || "Unknown")}
                  </div>
                  <p className="text-sm text-muted-foreground">{vuln.description}</p>
                  {vuln.remediation && (
                    <div className="mt-2 text-xs">
                      <span className="font-medium">Remediation: </span>
                      {vuln.remediation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center p-6">
              <ShieldCheck className="h-12 w-12 mr-4 text-green-500" />
              <div>
                <h4 className="font-medium">No vulnerabilities detected</h4>
                <p className="text-sm text-muted-foreground">The site appears secure based on our analysis</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Privacy Compliance */}
      <Collapsible 
        open={expandedSection === "privacy"} 
        onOpenChange={() => toggleSection("privacy")}
        className="border rounded-lg overflow-hidden"
      >
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            size="lg"
            className="w-full flex items-center justify-between p-4 h-auto"
          >
            <span className="font-medium">Privacy Compliance</span>
            {expandedSection === "privacy" ? (
              <ChevronDown className="h-5 w-5" />
            ) : (
              <ChevronRight className="h-5 w-5" />
            )}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="p-4 pt-0 bg-muted/10">
          <p className="text-sm">{privacyCompliance || "No privacy compliance data available"}</p>
          
          {securityData?.privacy_details && (
            <div className="mt-4 space-y-3">
              {Object.entries(securityData.privacy_details).map(([key, value]) => (
                <div key={key} className="space-y-1">
                  <h4 className="text-sm font-medium capitalize">{key.replace(/_/g, ' ')}</h4>
                  <p className="text-sm text-muted-foreground">{String(value)}</p>
                </div>
              ))}
            </div>
          )}
        </CollapsibleContent>
      </Collapsible>
      
      {/* Security Recommendations */}
      <Collapsible 
        open={expandedSection === "recommendations"} 
        onOpenChange={() => toggleSection("recommendations")}
        className="border rounded-lg overflow-hidden"
      >
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            size="lg"
            className="w-full flex items-center justify-between p-4 h-auto"
          >
            <span className="font-medium">Security Recommendations</span>
            {expandedSection === "recommendations" ? (
              <ChevronDown className="h-5 w-5" />
            ) : (
              <ChevronRight className="h-5 w-5" />
            )}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="p-4 pt-0 bg-muted/10">
          {securityData?.security_recommendations ? (
            <ul className="list-disc list-inside space-y-2">
              {Array.isArray(securityData.security_recommendations) ? (
                securityData.security_recommendations.map((recommendation: string, index: number) => (
                  <li key={index} className="text-sm">{recommendation}</li>
                ))
              ) : (
                <li className="text-sm">{securityData.security_recommendations}</li>
              )}
            </ul>
          ) : (
            <div className="space-y-2 text-sm">
              <p>Based on our analysis, we recommend the following security improvements:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Ensure HTTPS is properly configured on all pages</li>
                <li>Implement Content-Security-Policy headers</li>
                <li>Add X-XSS-Protection and X-Frame-Options headers</li>
                <li>Use secure cookies with HttpOnly and SameSite flags</li>
                <li>Keep all third-party libraries and dependencies updated</li>
              </ul>
            </div>
          )}
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
