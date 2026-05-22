import TechGraph from "@/components/graph/TechGraph";
import graphProjects from "@/data/tech_graph.json";
import React from "react";

export const metadata = {
  description: "Force-directed map of tools and stacks.",
  title: "Tech graph",
};

const GraphPage = () => {
  return (
    <main className="relative min-h-screen w-full bg-[#030406] px-5 py-12 md:px-10 md:py-16">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(56,189,248,0.12),transparent),radial-gradient(ellipse_60%_40%_at_100%_50%,rgba(167,139,250,0.08),transparent)]"
      />
      <div className="relative z-10 mx-auto flex justify-center">
        <TechGraph projects={graphProjects} />
      </div>
    </main>
  );
};

export default GraphPage;
