"use client";

import dynamic from "next/dynamic";
import React, { useLayoutEffect, useMemo, useRef, useState } from "react";

const TechGraphCanvas = dynamic(() => import("./TechGraphCanvas"), {
  ssr: false,
});

const scatterFromId = (id) => {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const u1 = (h >>> 0) / 4294967296;
  const u2 = (Math.imul(h, 1597334677) >>> 0) / 4294967296;
  return { x: (u1 - 0.5) * 56, y: (u2 - 0.5) * 56 };
};

const PALETTE = [
  "#7dd3fc",
  "#c4b5fd",
  "#f9a8d4",
  "#86efac",
  "#fcd34d",
  "#fdba74",
  "#5eead4",
  "#d8b4fe",
  "#fca5a5",
  "#94a3b8",
  "#38bdf8",
  "#a5f3fc",
];

const TechGraph = ({ projects }) => {
  const hostRef = useRef(null);
  const [{ height, width }, setSize] = useState({ height: 0, width: 0 });

  useLayoutEffect(() => {
    const el = hostRef.current;
    if (!el) return undefined;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      setSize({
        height: Math.floor(rect.height),
        width: Math.floor(rect.width),
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { graphData, legend } = useMemo(() => {
    const projectColors = {};
    projects.forEach((proj, idx) => {
      projectColors[proj.id] = PALETTE[idx % PALETTE.length];
    });

    const techMap = {};
    const linkSet = new Set();

    projects.forEach((proj) => {
      const techs = (proj.technologies || [])
        .map((t) => String(t).trim())
        .filter(Boolean);

      techs.forEach((tech) => {
        if (!techMap[tech]) {
          techMap[tech] = { id: tech };
        }
      });

      for (let i = 0; i < techs.length; i++) {
        for (let j = i + 1; j < techs.length; j++) {
          const a = techs[i];
          const b = techs[j];
          linkSet.add(JSON.stringify([a, b].sort()));
        }
      }
    });

    const nodeColors = {};
    projects.forEach((proj, idx) => {
      const color = PALETTE[idx % PALETTE.length];
      (proj.technologies || [])
        .map((t) => String(t).trim())
        .filter(Boolean)
        .forEach((tech) => {
          if (!nodeColors[tech]) nodeColors[tech] = color;
        });
    });

    const rawNodes = Object.values(techMap);
    const nodes = rawNodes.map((n) => {
      const { x, y } = scatterFromId(n.id);
      return { id: n.id, x, y };
    });
    const links = Array.from(linkSet).map((key) => {
      const [source, target] = JSON.parse(key);
      return { source, target };
    });

    const legend = projects.map((p) => ({
      color: projectColors[p.id],
      id: p.id,
      name: p.name || p.id,
    }));

    return { graphData: { links, nodeColors, nodes }, legend };
  }, [projects]);

  const ready = width > 0 && height > 0;

  return (
    <div className="flex w-full max-w-6xl flex-col gap-6">
      <header className="space-y-2 px-1">
        <p className="font-mono text-[0.65rem] uppercase tracking-[0.35em] text-slate-500">
          Atlas
        </p>
        <h1 className="font-[family-name:var(--font-poppins)] text-3xl font-semibold tracking-tight text-slate-100 md:text-4xl">
          Technology graph
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-400">
          Nodes are tools and stacks; edges connect things that show up in the
          same bucket. Colors are arbitrary groupings, not a portfolio page.
        </p>
      </header>

      <div
        className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a0c12] shadow-[0_0_0_1px_rgba(255,255,255,0.03),0_24px_80px_-20px_rgba(0,0,0,0.75)]"
        ref={hostRef}
        style={{ height: "min(72vh, 720px)", minHeight: "420px" }}
      >
        {ready ? (
          <TechGraphCanvas
            graphData={graphData}
            height={height}
            width={width}
          />
        ) : (
          <div className="flex h-full items-center justify-center font-mono text-sm text-slate-600">
            Loading graph…
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-white/[0.06] pt-5">
        <span className="w-full font-mono text-[0.6rem] uppercase tracking-[0.25em] text-slate-600 md:w-auto md:pr-2">
          Buckets
        </span>
        {legend.map((item) => (
          <div
            className="flex items-center gap-2 font-mono text-xs text-slate-400"
            key={item.id}
          >
            <span
              aria-hidden
              className="h-2.5 w-2.5 shrink-0 rounded-full border-2 bg-transparent"
              style={{ borderColor: item.color, boxShadow: `0 0 10px ${item.color}55` }}
            />
            <span className="text-slate-300">{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TechGraph;
