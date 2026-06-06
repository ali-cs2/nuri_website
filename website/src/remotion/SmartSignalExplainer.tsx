import React from "react";
import { AbsoluteFill, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";

const colors = {
  black: "#030712",
  navy: "#06111f",
  panel: "#0a1a2d",
  green: "#5cff9d",
  cyan: "#30d9ff",
  red: "#ff4f62",
  amber: "#ffd166",
  white: "#f4fbff",
  muted: "#8ea8bb"
};

export function SmartSignalExplainer() {
  return (
    <AbsoluteFill style={{ background: colors.black, fontFamily: "Inter, Arial, sans-serif" }}>
      <Background />
      <Sequence from={0} durationInFrames={180}>
        <TitleScene eyebrow="SmartSignal-AI" title="AI-Powered Adaptive Traffic Signal Control" body="SUMO, YOLO, TraCI, ASTA, Green Wave coordination, and emergency vehicle preemption." />
      </Sequence>
      <Sequence from={180} durationInFrames={210}>
        <TrafficScene title="ASTA reallocates green time from live density" mode="adaptive" />
      </Sequence>
      <Sequence from={390} durationInFrames={210}>
        <TrafficScene title="Emergency Vehicle Preemption opens a corridor" mode="emergency" />
      </Sequence>
      <Sequence from={600} durationInFrames={210}>
        <TrafficScene title="Green Wave offsets coordinate downstream signals" mode="wave" />
      </Sequence>
      <Sequence from={810} durationInFrames={90}>
        <TitleScene eyebrow="Competition Demo" title="Simulation, AI, control, dashboard, and results" body="A deployable project showcase for judges, reviewers, GitHub, and Vercel." compact />
      </Sequence>
    </AbsoluteFill>
  );
}

function Background() {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        background:
          `radial-gradient(circle at 75% 18%, rgba(48,217,255,0.18), transparent 28%), linear-gradient(135deg, ${colors.black}, ${colors.navy})`
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.28,
          backgroundImage:
            "linear-gradient(rgba(48,217,255,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(48,217,255,0.14) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
          backgroundPosition: `${frame * 0.45}px ${frame * 0.25}px`
        }}
      />
    </AbsoluteFill>
  );
}

function TitleScene({ eyebrow, title, body, compact = false }: { eyebrow: string; title: string; body: string; compact?: boolean }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = spring({ frame, fps, config: { damping: 18, stiffness: 80 } });
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: "0 150px" }}>
      <div style={{ opacity: reveal, transform: `translateY(${interpolate(reveal, [0, 1], [34, 0])}px)` }}>
        <div style={{ color: colors.green, fontSize: 34, fontWeight: 800, marginBottom: 24 }}>{eyebrow}</div>
        <div style={{ color: colors.white, fontSize: compact ? 72 : 96, fontWeight: 900, lineHeight: 1.02, maxWidth: 1180 }}>{title}</div>
        <div style={{ color: colors.muted, fontSize: 34, lineHeight: 1.35, marginTop: 28, maxWidth: 900 }}>{body}</div>
      </div>
    </AbsoluteFill>
  );
}

function TrafficScene({ title, mode }: { title: string; mode: "adaptive" | "emergency" | "wave" }) {
  const frame = useCurrentFrame();
  const local = frame % 210;
  const carX = interpolate(local, [0, 190], [210, 1540], { extrapolateRight: "clamp" });
  const emergency = mode === "emergency";

  return (
    <AbsoluteFill style={{ padding: 110 }}>
      <div style={{ color: colors.white, fontSize: 62, fontWeight: 850, marginBottom: 50 }}>{title}</div>
      <svg width="1700" height="700" viewBox="0 0 1700 700">
        <path d="M80 350 H1620 M460 80 V620 M920 80 V620 M1380 80 V620" stroke="rgba(244,251,255,0.18)" strokeWidth="34" strokeLinecap="round" />
        <path d="M80 350 H1620" stroke={mode === "wave" ? colors.green : colors.cyan} strokeWidth="6" strokeDasharray="24 24" strokeDashoffset={-frame * 5} />
        {[460, 920, 1380].map((x, index) => {
          const activeGreen = mode === "wave" || (mode === "adaptive" && index !== 1) || (emergency && index === 1);
          return (
            <g key={x}>
              <rect x={x - 28} y="250" width="56" height="120" rx="12" fill={colors.panel} stroke="rgba(255,255,255,0.18)" />
              <circle cx={x} cy="282" r="14" fill={emergency && index !== 1 ? colors.red : colors.red} opacity={activeGreen ? 0.2 : 1} />
              <circle cx={x} cy="320" r="14" fill={colors.amber} opacity="0.2" />
              <circle cx={x} cy="338" r="14" fill={colors.green} opacity={activeGreen ? 1 : 0.2} />
            </g>
          );
        })}
        <rect x={carX} y="322" width={emergency ? 86 : 64} height="34" rx="10" fill={emergency ? colors.red : colors.cyan} />
        <circle cx={carX + 14} cy="360" r="8" fill={colors.black} />
        <circle cx={carX + (emergency ? 72 : 50)} cy="360" r="8" fill={colors.black} />
        {emergency && <circle cx={carX + 42} cy="316" r="18" fill={colors.red} opacity={0.3 + Math.sin(frame / 4) * 0.2} />}
      </svg>
    </AbsoluteFill>
  );
}
