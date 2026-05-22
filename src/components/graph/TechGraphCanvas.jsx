"use client";

import {
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceRadial,
  forceSimulation,
  forceX,
  forceY,
} from "d3-force";
import React, { useEffect, useRef } from "react";

const BG = "#07080d";
const FALLBACK_FILL = "#7dd3fc";
const EDGE_COLOR = "rgba(148, 163, 184, 0.5)";
const EDGE_HOVER = "rgba(200, 215, 230, 0.50)";
const LABEL_COLOR = "rgba(226, 232, 240, 0.78)";
const PAD = 30;

const BASE_R = 3.5;
const R_SCALE = 0.85;
const MAX_R = 9;

const nodeR = (deg) => Math.min(BASE_R + Math.sqrt(deg) * R_SCALE, MAX_R);

const hexRgba = (hex, a) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${a})`;
};

const TechGraphCanvas = ({ graphData, height, width }) => {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !width || !height) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;

    const colorMap = graphData.nodeColors || {};

    const nodes = graphData.nodes.map((n) => ({
      color: colorMap[n.id] || FALLBACK_FILL,
      id: n.id,
      x: (n.x || 0) * 6 + width / 2,
      y: (n.y || 0) * 6 + height / 2,
    }));
    const links = graphData.links.map((l) => ({
      source: l.source,
      target: l.target,
    }));

    const deg = {};
    nodes.forEach((n) => (deg[n.id] = 0));
    for (const l of links) {
      const s = typeof l.source === "string" ? l.source : l.source.id;
      const t = typeof l.target === "string" ? l.target : l.target.id;
      deg[s] = (deg[s] || 0) + 1;
      deg[t] = (deg[t] || 0) + 1;
    }

    const radialR = Math.min(width, height) * 0.3;

    const sim = forceSimulation(nodes)
      .force(
        "link",
        forceLink(links)
          .id((d) => d.id)
          .distance(70)
          .strength((l) => {
            const sd = deg[l.source.id ?? l.source] || 1;
            const td = deg[l.target.id ?? l.target] || 1;
            return 1 / Math.min(sd, td);
          })
      )
      .force(
        "charge",
        forceManyBody()
          .strength(-120)
          .distanceMin(8)
          .distanceMax(400)
      )
      .force("center", forceCenter(width / 2, height / 2))
      .force(
        "collide",
        forceCollide()
          .radius((d) => nodeR(deg[d.id] || 0) + 4)
          .strength(0.7)
          .iterations(2)
      )
      .force("x", forceX(width / 2).strength(0.008))
      .force("y", forceY(height / 2).strength(0.008))
      .force(
        "radial",
        forceRadial(radialR, width / 2, height / 2).strength(0.1)
      )
      .velocityDecay(0.42)
      .alphaDecay(0.018)
      .alphaMin(0.001);

    const state = { deg, drag: null, hover: null, links, nodes, raf: 0, sim };
    stateRef.current = state;

    sim.on("tick", () => {
      for (const n of nodes) {
        if (state.drag === n) continue;
        const r = nodeR(deg[n.id] || 0);
        const lo = PAD + r;
        const hiX = width - PAD - r;
        const hiY = height - PAD - r;
        if (n.x < lo) {
          n.x = lo;
          n.vx *= -0.05;
        }
        if (n.x > hiX) {
          n.x = hiX;
          n.vx *= -0.05;
        }
        if (n.y < lo) {
          n.y = lo;
          n.vy *= -0.05;
        }
        if (n.y > hiY) {
          n.y = hiY;
          n.vy *= -0.05;
        }
      }
    });

    const draw = () => {
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, width, height);

      const hov = state.hover;
      const neighbors = new Set();
      if (hov) {
        for (const l of links) {
          if (typeof l.source !== "object") continue;
          if (l.source.id === hov.id || l.target.id === hov.id) {
            neighbors.add(l.source.id);
            neighbors.add(l.target.id);
          }
        }
      }

      ctx.lineCap = "round";
      for (const l of links) {
        if (typeof l.source !== "object") continue;
        const s = l.source;
        const t = l.target;
        const lit = hov && (s.id === hov.id || t.id === hov.id);
        const dim = hov && !lit;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(t.x, t.y);
        ctx.strokeStyle = lit ? EDGE_HOVER : dim ? "rgba(148, 163, 184, 0.08)" : EDGE_COLOR;
        ctx.lineWidth = lit ? 1.1 : 0.5;
        ctx.stroke();
      }

      for (const n of nodes) {
        const r = nodeR(deg[n.id] || 0);
        const isH = hov?.id === n.id;
        const isN = hov && neighbors.has(n.id);
        const dim = hov && !isH && !isN;

        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        if (isH) {
          ctx.shadowColor = n.color;
          ctx.shadowBlur = 14;
          ctx.fillStyle = n.color;
        } else if (dim) {
          ctx.fillStyle = hexRgba(n.color, 0.35);
        } else {
          ctx.fillStyle = n.color;
        }
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      ctx.font = '500 10px ui-monospace, "Cascadia Code", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (const n of nodes) {
        const r = nodeR(deg[n.id] || 0);
        const isH = hov?.id === n.id;
        const isN = hov && neighbors.has(n.id);
        const dim = hov && !isH && !isN;
        ctx.fillStyle = dim
          ? "rgba(226, 232, 240, 0.25)"
          : isH
            ? "rgba(255, 255, 255, 0.95)"
            : LABEL_COLOR;
        ctx.fillText(n.id, n.x, n.y + r + 3);
      }

      ctx.restore();
      state.raf = requestAnimationFrame(draw);
    };
    state.raf = requestAnimationFrame(draw);

    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const hit = (x, y) => {
      let best = null;
      let bd = Infinity;
      for (const n of nodes) {
        const hr = Math.max(nodeR(deg[n.id] || 0), 14);
        const dx = n.x - x;
        const dy = n.y - y;
        const d2 = dx * dx + dy * dy;
        if (d2 < hr * hr && d2 < bd) {
          best = n;
          bd = d2;
        }
      }
      return best;
    };

    const onDown = (e) => {
      const p = pos(e);
      const n = hit(p.x, p.y);
      if (n) {
        state.drag = n;
        n.fx = n.x;
        n.fy = n.y;
        sim.alphaTarget(0.3).restart();
        canvas.setPointerCapture(e.pointerId);
        canvas.style.cursor = "grabbing";
      }
    };

    const onMove = (e) => {
      const p = pos(e);
      if (state.drag) {
        const n = state.drag;
        const r = nodeR(deg[n.id] || 0);
        n.fx = Math.max(PAD + r, Math.min(width - PAD - r, p.x));
        n.fy = Math.max(PAD + r, Math.min(height - PAD - r, p.y));
      } else {
        state.hover = hit(p.x, p.y);
        canvas.style.cursor = state.hover ? "grab" : "default";
      }
    };

    const onUp = (e) => {
      if (state.drag) {
        state.drag.fx = null;
        state.drag.fy = null;
        state.drag = null;
        sim.alphaTarget(0);
        const p = pos(e);
        state.hover = hit(p.x, p.y);
        canvas.style.cursor = state.hover ? "grab" : "default";
      }
    };

    const onLeave = () => {
      state.hover = null;
      if (state.drag) {
        state.drag.fx = null;
        state.drag.fy = null;
        state.drag = null;
        sim.alphaTarget(0);
      }
    };

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointerleave", onLeave);

    return () => {
      sim.stop();
      cancelAnimationFrame(state.raf);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [graphData, width, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{ display: "block", height, touchAction: "none", width }}
    />
  );
};

export default TechGraphCanvas;
