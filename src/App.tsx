
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import Index from "./pages/Index";
import Features from "./pages/Features";
import Analyze from "./pages/Analyze";
import BatchAnalyze from "./pages/BatchAnalyze";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";
import Teams from "./pages/Teams";
import TeamDashboard from "./pages/TeamDashboard";
import Exports from "./pages/Exports";
import CompetitorAnalysis from "./pages/CompetitorAnalysis";
import Pricing from "./pages/Pricing";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/features" element={<Features />} />
            <Route path="/analyze" element={<Analyze />} />
            <Route path="/batch" element={<BatchAnalyze />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/teams" element={<Teams />} />
            <Route path="/teams/:teamId" element={<TeamDashboard />} />
            <Route path="/exports" element={<Exports />} />
            <Route path="/competitors" element={<CompetitorAnalysis />} />
            <Route path="/pricing" element={<Pricing />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
