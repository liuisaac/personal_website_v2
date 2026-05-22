"use client";

import dynamic from "next/dynamic";
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

const TechGraphCanvas = dynamic(() => import("./TechGraphCanvas"), { ssr: false });

const API = "/api/npm-blast-radius";

const criticalityColor = (score) => {
  if (score > 10) return "#fca5a5";
  if (score > 6)  return "#fdba74";
  if (score > 3)  return "#fcd34d";
  return "#86efac";
};

export default function NpmBlastRadiusGraph() {
  const hostRef = useRef(null);
  const [{ height, width }, setSize] = useState({ height: 0, width: 0 });
  const [graphData, setGraphData] = useState(null);
  const [error, setError] = useState(null);

  useLayoutEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setSize({ height: Math.floor(r.height), width: Math.floor(r.width) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    fetch(`${API}/risk/top?limit=60`)
      .then((r) => r.json())
      .then((packages) => {
        const nodeColors = {};
        packages.forEach((p) => {
          nodeColors[p.name] = criticalityColor(p.criticality);
        });

        const depMap = {};
        packages.forEach((p) => {
          depMap[p.name] = p.top_dependencies || [];
        });

        const nodeSet = new Set(packages.map((p) => p.name));
        const linkSet = new Set();

        packages.forEach((p) => {
          (p.top_dependencies || []).forEach((dep) => {
            if (nodeSet.has(dep)) {
              const key = [p.name, dep].sort().join("||");
              linkSet.add(key);
            }
          });
        });

        setGraphData({
          links: Array.from(linkSet).map((k) => {
            const [source, target] = k.split("||");
            return { source, target };
          }),
          nodeColors,
          nodes: packages.map((p) => ({ id: p.name, x: 0, y: 0 })),
        });
      })
      .catch(() => setError("Failed to load graph data"));
  }, []);

  const legend = [
    { color: "#fca5a5", label: "Critical  >10" },
    { color: "#fdba74", label: "High  6–10" },
    { color: "#fcd34d", label: "Medium  3–6" },
    { color: "#86efac", label: "Low  <3" },
  ];

  return (
    <div className="flex w-full max-w-6xl flex-col gap-6">
      <header className="space-y-2 px-1">
        <p className="font-mono text-[0.65rem] uppercase tracking-[0.35em] text-slate-500">
          Live demo
        </p>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-400">
          Top 60 packages by criticality score. Node color encodes risk;
          red means high PageRank, single maintainer, and going stale.
        </p>
      </header>

      <div
        ref={hostRef}
        className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a0c12]"
        style={{ height: "min(72vh, 720px)", minHeight: "420px" }}
      >
        {error && (
          <div className="flex h-full items-center justify-center font-mono text-sm text-red-400">
            {error}
          </div>
        )}
        {!error && !graphData && (
          <div className="flex h-full items-center justify-center font-mono text-sm text-slate-600">
            Loading graph…
          </div>
        )}
        {!error && graphData && width > 0 && (
          <TechGraphCanvas graphData={graphData} width={width} height={height} />
        )}
      </div>

      <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-white/[0.06] pt-5">
        <span className="w-full font-mono text-[0.6rem] uppercase tracking-[0.25em] text-slate-600 md:w-auto md:pr-2">
          Risk
        </span>
        {legend.map((item) => (
          <div key={item.label} className="flex items-center gap-2 font-mono text-xs text-slate-400">
            <span
              aria-hidden
              className="h-2.5 w-2.5 shrink-0 rounded-full border-2 bg-transparent"
              style={{ borderColor: item.color, boxShadow: `0 0 10px ${item.color}55` }}
            />
            <span className="text-slate-300">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}