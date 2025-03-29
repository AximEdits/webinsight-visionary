
import React from "react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

const PricingTier = ({
  title,
  price,
  description,
  features,
  recommended = false,
  buttonText = "Get Started",
  buttonLink = "/auth",
}: {
  title: string;
  price: string;
  description: string;
  features: string[];
  recommended?: boolean;
  buttonText?: string;
  buttonLink?: string;
}) => {
  return (
    <div
      className={`glass-card relative flex flex-col p-6 ${
        recommended ? "border-webanalyzer-purple-light" : "border-white/10"
      }`}
    >
      {recommended && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-webanalyzer-purple-light text-white text-xs font-medium py-1 px-3 rounded-full">
          Recommended
        </div>
      )}
      <div className="mb-5">
        <h3 className="text-lg font-bold text-white">{title}</h3>
        <div className="mt-2 flex items-baseline">
          <span className="text-3xl font-bold text-white">{price}</span>
          {price !== "Custom" && <span className="ml-1 text-gray-400">/month</span>}
        </div>
        <p className="mt-3 text-sm text-gray-400">{description}</p>
      </div>
      <ul className="mb-8 space-y-3 text-sm">
        {features.map((feature, index) => (
          <li key={index} className="flex items-center">
            <Check className="h-4 w-4 text-webanalyzer-purple-light mr-2 flex-shrink-0" />
            <span className="text-gray-300">{feature}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto">
        <Link to={buttonLink}>
          <Button
            className={`w-full ${
              recommended
                ? "bg-webanalyzer-purple-light hover:bg-webanalyzer-purple-dark"
                : "bg-webanalyzer-blue-medium hover:bg-opacity-80"
            }`}
          >
            {buttonText}
          </Button>
        </Link>
      </div>
    </div>
  );
};

const Pricing = () => {
  const { user } = useAuth();
  
  return (
    <Layout>
      <div className="bg-webanalyzer-blue-dark text-white">
        <div className="container max-w-7xl py-20">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent mb-4">
              Simple, Transparent Pricing
            </h1>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              Choose the plan that's right for your content analysis needs. All plans include core analysis features.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <PricingTier
              title="Basic"
              price="$29"
              description="Perfect for individuals and small content creators."
              buttonLink={user ? "/analyze" : "/auth"}
              buttonText={user ? "Start Analyzing" : "Sign Up"}
              features={[
                "10 URL analyses per month",
                "Basic SEO analysis",
                "Content quality scoring",
                "Readability assessment",
                "PDF export",
                "7-day data retention"
              ]}
            />
            
            <PricingTier
              title="Professional"
              price="$79"
              description="Ideal for agencies and marketing teams."
              recommended={true}
              buttonLink={user ? "/analyze" : "/auth"}
              buttonText={user ? "Start Analyzing" : "Sign Up"}
              features={[
                "50 URL analyses per month",
                "Advanced SEO analysis",
                "Competitor benchmarking",
                "Batch analysis",
                "Content recommendations",
                "API access",
                "30-day data retention",
                "Team collaboration (2 members)"
              ]}
            />
            
            <PricingTier
              title="Enterprise"
              price="Custom"
              description="For organizations with advanced needs and large volumes."
              buttonLink="/contact"
              buttonText="Contact Sales"
              features={[
                "Unlimited URL analyses",
                "Full competitor intelligence",
                "Custom AI model training",
                "White-label reports",
                "Priority support",
                "Dedicated account manager",
                "Unlimited data retention",
                "Unlimited team members"
              ]}
            />
          </div>

          <div className="mt-20 text-center">
            <h2 className="text-2xl font-bold mb-4">Need a custom solution?</h2>
            <p className="text-gray-400 max-w-2xl mx-auto mb-6">
              We offer tailored plans for enterprises and specific industries. Our team can customize WebAnalyzer Pro to meet your exact requirements.
            </p>
            <Button variant="outline" className="border-webanalyzer-purple-light hover:bg-webanalyzer-purple-dark/20">
              Contact Our Sales Team
            </Button>
          </div>

          <div className="mt-20 p-8 glass-card">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <h2 className="text-2xl font-bold mb-4">Frequently Asked Questions</h2>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Can I upgrade or downgrade my plan?</h3>
                    <p className="text-gray-400">
                      Yes, you can change your plan at any time. Changes will be reflected at the start of your next billing cycle.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Is there a free trial?</h3>
                    <p className="text-gray-400">
                      Yes, all plans include a 14-day free trial with full access to features.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold mb-2">How does the API access work?</h3>
                    <p className="text-gray-400">
                      Professional and Enterprise plans include API keys to integrate WebAnalyzer Pro into your workflows and applications.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-webanalyzer-purple-dark to-webanalyzer-purple-light p-8 rounded-xl">
                <h3 className="text-xl font-bold mb-4">Need help choosing a plan?</h3>
                <p className="mb-6 text-white/90">
                  Our team is ready to help you find the perfect solution for your content analysis needs.
                </p>
                <Button className="bg-white text-webanalyzer-purple-dark hover:bg-white/90">
                  Schedule a Demo
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Pricing;
