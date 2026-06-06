"use client";

import { motion } from "framer-motion";

const nodes = [
  { x: "24%", y: "28%", color: "bg-signal-green" },
  { x: "70%", y: "28%", color: "bg-signal-cyan" },
  { x: "24%", y: "70%", color: "bg-signal-cyan" },
  { x: "70%", y: "70%", color: "bg-signal-green" }
];

const cars = [
  { top: "29%", left: "8%", width: "72%", delay: 0, color: "bg-signal-green" },
  { top: "71%", left: "12%", width: "68%", delay: 0.8, color: "bg-signal-cyan" },
  { top: "8%", left: "25%", height: "78%", delay: 0.4, color: "bg-white" },
  { top: "10%", left: "71%", height: "74%", delay: 1.2, color: "bg-signal-red" }
];

export function TrafficHeroVisual() {
  return (
    <div className="relative min-h-[420px] overflow-hidden rounded-lg border border-cyan-300/15 bg-signal-panel/40 shadow-glow traffic-grid">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(48,217,255,0.2),transparent_22rem)]" />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M0 29 H100 M0 71 H100 M25 0 V100 M71 0 V100" stroke="rgba(244,251,255,0.18)" strokeWidth="1.8" />
        <path d="M0 29 H100 M25 0 V100" stroke="rgba(92,255,157,0.5)" strokeWidth="0.8" strokeDasharray="2 3">
          <animate attributeName="stroke-dashoffset" from="12" to="0" dur="2s" repeatCount="indefinite" />
        </path>
      </svg>

      {nodes.map((node) => (
        <motion.div
          key={`${node.x}-${node.y}`}
          className="absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ left: node.x, top: node.y }}
          animate={{ scale: [1, 1.45, 1], opacity: [0.85, 1, 0.85] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <span className={`absolute inset-0 rounded-full ${node.color} shadow-green`} />
          <span className={`absolute -inset-5 rounded-full ${node.color} opacity-10`} />
        </motion.div>
      ))}

      {cars.map((car, index) => (
        <motion.span
          key={index}
          className={`absolute block rounded-full ${car.color}`}
          style={{
            top: car.top,
            left: car.left,
            width: car.height ? 8 : 20,
            height: car.height ? 20 : 8
          }}
          animate={car.height ? { y: ["0%", car.height, "0%"] } : { x: ["0%", car.width, "0%"] }}
          transition={{ duration: 4.8, delay: car.delay, repeat: Infinity, ease: "linear" }}
        />
      ))}

      <div className="absolute bottom-5 left-5 right-5 grid grid-cols-3 gap-3 text-xs text-slate-300 sm:text-sm">
        {["ASTA Decision Engine", "TraCI Signal Control", "Emergency Corridor"].map((label, index) => (
          <div key={label} className="rounded-md border border-white/10 bg-black/35 px-3 py-2">
            <span className={index === 2 ? "text-signal-red" : "text-signal-green"}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
