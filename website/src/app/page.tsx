"use client";

import { motion } from "framer-motion";
import {
  Activity,
  Ambulance,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  CircuitBoard,
  Code2,
  ExternalLink,
  GitBranch,
  Gauge,
  Layers,
  Play,
  RadioTower,
  Route,
  ShieldAlert,
  TrafficCone,
  Video
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { AnalyticsCharts } from "../components/AnalyticsCharts";
import { MediaGallery } from "../components/MediaGallery";
import { TrafficHeroVisual } from "../components/TrafficHeroVisual";
import projectData from "../data/project-data.json";
import assetManifest from "../data/asset-manifest.json";

const sections = [
  ["Problem", "problem"],
  ["Architecture", "architecture"],
  ["Results", "results"],
  ["Media", "media"],
  ["Run", "run"]
];

const features = [
  {
    icon: BrainCircuit,
    title: "Adaptive Signal Timing Algorithm",
    copy: "ASTA dynamically allocates green time from real vehicle density. Lanes with zero vehicles are excluded by the Zero-Waste Policy."
  },
  {
    icon: RadioTower,
    title: "SUMO + TraCI simulation",
    copy: "A 2x2 multi-intersection SUMO grid is controlled through TraCI with adaptive and fixed-cycle Python controllers."
  },
  {
    icon: ShieldAlert,
    title: "Emergency Vehicle Preemption",
    copy: "The planned EVP flow saves the current signal state, opens a safe corridor, then restores the previous control state."
  },
  {
    icon: Route,
    title: "Green Wave coordination",
    copy: "Downstream intersections can be offset by travel time so platoons meet green phases across the corridor."
  }
];

const stack = ["Python", "SUMO", "TraCI", "YOLOv8", "Ultralytics", "OpenCV", "PyTorch", "Streamlit", "Next.js", "Remotion"];

function formatMetric(value: unknown, format?: string) {
  if (typeof value !== "number") return "Not available yet";
  if (format === "decimal") return value.toFixed(4);
  return Intl.NumberFormat("en-US").format(value);
}

export default function Home() {
  const introVideo = assetManifest.assets.find((asset) => asset.target.includes("smartsignal_ai_intro.mp4"));
  const trafficVideo = assetManifest.assets.find((asset) => asset.target.includes("traffic_simulation.mp4"));

  return (
    <main className="overflow-hidden">
      <header className="fixed left-0 right-0 top-0 z-40 border-b border-white/10 bg-signal-black/78 backdrop-blur-xl">
        <nav className="section-shell flex h-16 items-center justify-between">
          <a href="#hero" className="flex items-center gap-2 text-sm font-semibold text-white">
            <TrafficCone className="text-signal-green" size={20} />
            SmartSignal-AI
          </a>
          <div className="hidden items-center gap-5 text-sm text-slate-300 md:flex">
            {sections.map(([label, id]) => (
              <a key={id} href={`#${id}`} className="transition hover:text-signal-cyan">
                {label}
              </a>
            ))}
          </div>
        </nav>
      </header>

      <section id="hero" className="relative min-h-screen pt-24">
        <div className="absolute inset-0 traffic-grid opacity-30" />
        <div className="section-shell relative grid min-h-[calc(100vh-6rem)] items-center gap-10 py-12 lg:grid-cols-[0.95fr_1.05fr]">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-signal-green/25 bg-signal-green/10 px-3 py-1 text-sm text-signal-green">
              <Activity size={15} />
              AI-powered adaptive traffic control
            </div>
            <h1 className="text-5xl font-black leading-[0.98] tracking-normal text-white sm:text-6xl lg:text-7xl">
              SmartSignal-AI
              <span className="block bg-gradient-to-r from-signal-green via-signal-cyan to-white bg-clip-text pt-3 text-3xl text-transparent sm:text-4xl lg:text-5xl">
                AI-Powered Adaptive Traffic Signal Control
              </span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
              A multi-intersection intelligent traffic management system using SUMO, YOLO, TraCI, ASTA, Green Wave coordination, and emergency vehicle preemption.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ActionButton href="#results" label="View Results" icon={BarChart3} primary />
              <ActionButton href="#media" label="Watch Demo" icon={Play} />
              <ActionButton href="#architecture" label="Explore Architecture" icon={CircuitBoard} />
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15, duration: 0.7 }}>
            <TrafficHeroVisual />
          </motion.div>
        </div>
      </section>

      <Section id="problem" kicker="Problem" title="Fixed timers waste green time where the road is empty.">
        <div className="grid gap-5 md:grid-cols-2">
          {[
            ["Fixed-cycle limitation", "Every lane can receive the same green duration even when demand is uneven, creating avoidable queues and idle phases."],
            ["SmartSignal-AI response", "The controller reads density, prioritizes active lanes, and updates signal behavior through TraCI instead of relying on a static schedule."]
          ].map(([title, copy]) => (
            <div key={title} className="glass-panel rounded-lg p-6">
              <h3 className="text-xl font-semibold text-white">{title}</h3>
              <p className="mt-3 leading-7 text-slate-300">{copy}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="architecture" kicker="Live System Architecture" title="Simulation, perception, decisions, control, and dashboard feedback.">
        <div className="grid gap-4 lg:grid-cols-6">
          {["SUMO Simulation", "AI Perception", "ASTA Decision Engine", "TraCI Signal Control", "Dashboard", "Results"].map((item, index) => (
            <motion.div
              key={item}
              className="glass-panel rounded-lg p-5"
              whileHover={{ y: -4, borderColor: "rgba(48,217,255,0.45)" }}
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-md bg-signal-cyan/10 text-signal-cyan">
                {index + 1}
              </div>
              <h3 className="text-sm font-semibold text-white">{item}</h3>
            </motion.div>
          ))}
        </div>
      </Section>

      <Section id="features" kicker="Core Features" title="The control logic is designed around measurable traffic state.">
        <div className="grid gap-5 md:grid-cols-2">
          {features.map((feature) => (
            <div key={feature.title} className="glass-panel rounded-lg p-6">
              <feature.icon className={feature.title.includes("Emergency") ? "text-signal-red" : "text-signal-green"} size={28} />
              <h3 className="mt-5 text-xl font-semibold text-white">{feature.title}</h3>
              <p className="mt-3 leading-7 text-slate-300">{feature.copy}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="asta" kicker="ASTA Formula" title="Green time is proportional to live density.">
        <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
          <div className="glass-panel rounded-lg p-6">
            <div className="rounded-md border border-signal-green/20 bg-black/40 p-5 font-mono text-xl text-signal-green sm:text-2xl">
              G_i = G_min + (D_i / D_total) x (G_cycle - N x G_min)
            </div>
            <p className="mt-5 leading-7 text-slate-300">
              `G_i` is the allocated green time for lane `i`, `D_i` is the detected vehicle count, and `N` is the number of active lanes. Zero-vehicle lanes are skipped, which keeps the cycle from spending green time on empty approaches.
            </p>
          </div>
          <div className="glass-panel rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white">Current live ASTA snapshot</h3>
            <div className="mt-5 grid gap-3">
              {projectData.liveMetrics.laneDensities.length ? (
                projectData.liveMetrics.laneDensities.map((lane) => (
                  <div key={lane.lane} className="flex items-center justify-between rounded-md bg-white/5 px-4 py-3">
                    <span className="font-mono text-sm text-slate-300">{lane.lane}</span>
                    <span className="text-signal-green">{lane.vehicles} vehicles</span>
                  </div>
                ))
              ) : (
                <p className="text-slate-400">Not available yet</p>
              )}
            </div>
          </div>
        </div>
      </Section>

      <Section id="ai" kicker="AI Vehicle Detection" title="YOLOv8 results are displayed from actual project output files.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {projectData.yolo.metricCards.map((metric) => (
            <div key={metric.label} className="glass-panel rounded-lg p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{metric.label}</p>
              <p className="mt-3 text-2xl font-bold text-white">{formatMetric(metric.value, metric.format)}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="dashboard" kicker="Dashboard Preview" title="A competition-ready view of the live control surface.">
        <div className="glass-panel rounded-lg p-5">
          <div className="grid gap-4 md:grid-cols-4">
            {([
              ["Controller", projectData.liveMetrics.raw?.controller ?? "Not available yet", Gauge],
              ["Traffic light", projectData.liveMetrics.raw?.traffic_light ?? "Not available yet", RadioTower],
              ["Best density", projectData.liveMetrics.raw?.best_density ?? "Not available yet", BarChart3],
              ["Green time", projectData.liveMetrics.raw?.green_time ? `${projectData.liveMetrics.raw.green_time}s` : "Not available yet", Activity]
            ] satisfies Array<[string, string | number, LucideIcon]>).map(([label, value, Icon]) => (
              <div key={String(label)} className="rounded-md border border-white/10 bg-black/25 p-4">
                <Icon className="text-signal-cyan" size={22} />
                <p className="mt-4 text-xs uppercase tracking-[0.18em] text-slate-500">{String(label)}</p>
                <p className="mt-2 text-xl font-semibold text-white">{String(value)}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 rounded-md border border-signal-red/30 bg-signal-red/10 p-4 text-sm text-slate-200">
            Emergency alert state: no real emergency event log was found in the current outputs, so this preview does not claim a completed EVP detection metric.
          </div>
        </div>
      </Section>

      <Section id="results" kicker="Results & Analytics" title="Real charts from available CSV and JSON outputs.">
        <AnalyticsCharts data={projectData} />
        <div className="mt-6 overflow-hidden rounded-lg border border-white/10">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-white/5 text-slate-300">
              <tr>
                <th className="px-4 py-3">Result</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Source</th>
              </tr>
            </thead>
            <tbody>
              {projectData.availableResults.map((item) => (
                <tr key={item.name} className="border-t border-white/10">
                  <td className="px-4 py-3 text-white">{item.name}</td>
                  <td className="px-4 py-3 text-slate-300">{item.status}</td>
                  <td className="px-4 py-3 text-slate-400">{item.path ?? "Not available yet"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="evp" kicker="Emergency Vehicle Preemption" title="A state-aware emergency corridor, presented as an implementation flow.">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["1. Save current state", "Capture phase, remaining time, and active route context."],
            ["2. Open corridor", "Hold conflicting approaches red and release the emergency direction."],
            ["3. Restore state", "Return to the saved controller state after passage confirmation."]
          ].map(([title, copy], index) => (
            <motion.div key={title} className="glass-panel rounded-lg p-6" whileHover={{ y: -4 }}>
              <Ambulance className={index === 1 ? "text-signal-red" : "text-signal-cyan"} />
              <h3 className="mt-5 text-lg font-semibold text-white">{title}</h3>
              <p className="mt-3 leading-7 text-slate-300">{copy}</p>
            </motion.div>
          ))}
        </div>
      </Section>

      <Section id="green-wave" kicker="Green Wave" title="Coordinated offsets help vehicles meet green lights downstream.">
        <div className="relative h-56 overflow-hidden rounded-lg border border-signal-green/20 bg-black/30 traffic-grid">
          <div className="absolute left-8 right-8 top-1/2 h-1 -translate-y-1/2 bg-signal-green/30" />
          {[14, 50, 86].map((left, index) => (
            <div key={left} className="absolute top-1/2 -translate-y-1/2" style={{ left: `${left}%` }}>
              <div className="h-16 w-5 rounded bg-signal-panel ring-1 ring-white/10">
                <div className="mx-auto mt-2 h-3 w-3 rounded-full bg-signal-green shadow-green" />
                <div className="mx-auto mt-2 h-3 w-3 rounded-full bg-signal-amber/20" />
                <div className="mx-auto mt-2 h-3 w-3 rounded-full bg-signal-red/20" />
              </div>
              <p className="mt-3 -translate-x-1/3 text-xs text-slate-400">T+{index * 4}s</p>
            </div>
          ))}
          <motion.div
            className="absolute top-1/2 h-4 w-9 -translate-y-1/2 rounded bg-signal-cyan shadow-glow"
            animate={{ left: ["5%", "91%"] }}
            transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
          />
        </div>
      </Section>

      <Section id="media" kicker="Demo / Media Gallery" title="Project images and videos copied into deployable public assets.">
        <div className="mb-6 grid gap-4 md:grid-cols-2">
          {introVideo && (
            <video className="w-full rounded-lg border border-white/10 bg-black" src={introVideo.target} controls playsInline />
          )}
          {trafficVideo && (
            <video className="w-full rounded-lg border border-white/10 bg-black" src={trafficVideo.target} controls playsInline />
          )}
        </div>
        <MediaGallery assets={assetManifest.assets} />
      </Section>

      <Section id="stack" kicker="Technical Stack" title="A practical AI + simulation + visualization stack.">
        <div className="flex flex-wrap gap-3">
          {stack.map((item) => (
            <span key={item} className="rounded-md border border-cyan-300/15 bg-cyan-300/8 px-4 py-2 text-sm text-slate-200">
              {item}
            </span>
          ))}
        </div>
      </Section>

      <Section id="roadmap" kicker="Roadmap" title="From foundation to demo-ready integration.">
        <div className="grid gap-4 md:grid-cols-4">
          {["Foundation", "Core Algorithms", "Testing", "Polish & Demo"].map((phase) => (
            <div key={phase} className="glass-panel rounded-lg p-5">
              <CheckCircle2 className="text-signal-green" />
              <h3 className="mt-4 font-semibold text-white">{phase}</h3>
            </div>
          ))}
        </div>
      </Section>

      <Section id="team" kicker="Team Roles" title="A focused 3-member delivery structure.">
        <div className="grid gap-4 md:grid-cols-3">
          {["AI Specialist", "Systems & Simulation Engineer", "Full-Stack & Integration Lead"].map((role) => (
            <div key={role} className="glass-panel rounded-lg p-6">
              <Layers className="text-signal-cyan" />
              <h3 className="mt-5 text-lg font-semibold text-white">{role}</h3>
            </div>
          ))}
        </div>
      </Section>

      <Section id="run" kicker="GitHub / Run Instructions" title="Ready for local development, GitHub, and Vercel.">
        <div className="grid gap-5 lg:grid-cols-2">
          <CodeBlock
            title="Run the showcase website"
            lines={["cd website", "npm install", "npm run dev", "npm run build", "npm run start"]}
          />
          <CodeBlock
            title="Run SmartSignal-AI project components"
            lines={[
              "pip install -r requirements.txt",
              "python controller/adaptive_controller.py",
              "python controller/fixed_cycle_controller.py",
              "python scripts/train_and_evaluate_yolov8.py",
              "python run_project.py  # expected launcher if added to the repo"
            ]}
          />
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="glass-panel rounded-lg p-5">
            <GitBranch className="text-signal-green" />
            <h3 className="mt-4 font-semibold text-white">GitHub</h3>
            <p className="mt-3 text-slate-300">Commit the new `website` folder with the rest of the project. The generated public assets are relative and Vercel-safe.</p>
          </div>
          <div className="glass-panel rounded-lg p-5">
            <ExternalLink className="text-signal-cyan" />
            <h3 className="mt-4 font-semibold text-white">Vercel</h3>
            <p className="mt-3 text-slate-300">Set the Vercel root directory to `website`, then use `npm run build` as the build command.</p>
          </div>
        </div>
      </Section>

      <footer className="border-t border-white/10 py-8 text-center text-sm text-slate-500">
        SmartSignal-AI showcase. Built from local project files without invented performance metrics.
      </footer>
    </main>
  );
}

function Section({ id, kicker, title, children }: { id: string; kicker: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="py-16 sm:py-20">
      <div className="section-shell">
        <div className="mb-8 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-signal-green">{kicker}</p>
          <h2 className="mt-3 text-3xl font-bold leading-tight text-white sm:text-4xl">{title}</h2>
        </div>
        {children}
      </div>
    </section>
  );
}

function ActionButton({ href, label, icon: Icon, primary = false }: { href: string; label: string; icon: LucideIcon; primary?: boolean }) {
  return (
    <a
      href={href}
      className={`inline-flex items-center gap-2 rounded-md border px-4 py-3 text-sm font-semibold transition ${
        primary
          ? "border-signal-green/50 bg-signal-green text-signal-black hover:bg-white"
          : "border-white/15 bg-white/5 text-white hover:border-signal-cyan/60"
      }`}
    >
      <Icon size={17} />
      {label}
    </a>
  );
}

function CodeBlock({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div className="glass-panel rounded-lg p-5">
      <h3 className="mb-4 flex items-center gap-2 font-semibold text-white">
        <Code2 size={18} className="text-signal-cyan" />
        {title}
      </h3>
      <pre className="overflow-x-auto rounded-md bg-black/45 p-4 text-sm leading-7 text-slate-200 no-scrollbar">
        <code>{lines.join("\n")}</code>
      </pre>
    </div>
  );
}
