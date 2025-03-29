
import React from "react";
import { Layout } from "@/components/Layout";
import Hero from "@/components/Hero";
import Features from "@/components/Features";

const Index = () => {
  return (
    <div className="min-h-screen bg-webanalyzer-blue-dark text-white">
      <Layout>
        <Hero />
        <Features />
      </Layout>
    </div>
  );
};

export default Index;
