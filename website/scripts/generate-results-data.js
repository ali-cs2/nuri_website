const fs = require("fs");
const path = require("path");

const websiteRoot = path.resolve(__dirname, "..");
const projectRoot = path.resolve(websiteRoot, "..");
const srcDataDir = path.join(websiteRoot, "src", "data");
const publicDataDir = path.join(websiteRoot, "public", "data");

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function readIfExists(relPath) {
  const fullPath = path.join(projectRoot, relPath);
  if (!fs.existsSync(fullPath)) return null;
  return fs.readFileSync(fullPath, "utf8");
}

function parseSummary(text) {
  if (!text) return null;
  const pairs = {};
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^([^:]+):\s*(.+)$/);
    if (!match) continue;
    const key = match[1].trim();
    const raw = match[2].trim();
    const numeric = Number(raw.replace(/[^0-9.\-]/g, ""));
    pairs[key] = Number.isFinite(numeric) && /[0-9]/.test(raw) ? numeric : raw;
  }
  return pairs;
}

function parseCsv(text) {
  if (!text) return [];
  const lines = text.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const cells = line.split(",");
    return Object.fromEntries(headers.map((header, index) => [header, cells[index]?.trim() ?? ""]));
  });
}

function summarizeDetections(rows) {
  const usableRows = rows.filter((row) => row.image_name && row.image_name !== "image_name");
  const byFrame = new Map();
  const byClass = new Map();
  let confidenceSum = 0;

  for (const row of usableRows) {
    byFrame.set(row.image_name, (byFrame.get(row.image_name) ?? 0) + 1);
    byClass.set(row.detected_class, (byClass.get(row.detected_class) ?? 0) + 1);
    confidenceSum += Number(row.confidence) || 0;
  }

  const trend = Array.from(byFrame.entries())
    .slice(0, 80)
    .map(([frame, detections], index) => ({ frame, index, detections }));

  return {
    totalDetections: usableRows.length,
    framesWithDetections: byFrame.size,
    averageConfidence: usableRows.length ? confidenceSum / usableRows.length : null,
    classDistribution: Array.from(byClass.entries()).map(([name, value]) => ({ name, value })),
    detectionTrend: trend
  };
}

function parseLiveMetrics(text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

const summaryV1 = parseSummary(readIfExists("outputs/training_summary.txt"));
const summaryV3 = parseSummary(readIfExists("outputs/v3_training_summary.txt"));
const reportV1 = summarizeDetections(parseCsv(readIfExists("outputs/model_test_report.csv")));
const reportV3 = summarizeDetections(parseCsv(readIfExists("outputs/v3_model_test_report.csv")));
const liveMetrics = parseLiveMetrics(readIfExists("metrics/live_metrics.json"));

const activeSummary = summaryV3 || summaryV1 || {};
const metricCards = [
  { label: "Precision", value: activeSummary.Precision ?? null, format: "decimal" },
  { label: "Recall", value: activeSummary.Recall ?? null, format: "decimal" },
  { label: "mAP50", value: activeSummary.mAP50 ?? null, format: "decimal" },
  { label: "mAP50-95", value: activeSummary["mAP50-95"] ?? null, format: "decimal" },
  { label: "Raw frames tested", value: activeSummary["Total raw_frames tested"] ?? activeSummary["Total raw frames tested"] ?? null, format: "number" },
  { label: "Total detections", value: activeSummary["Total detections on raw_frames"] ?? reportV3.totalDetections ?? null, format: "number" }
];

const trainingComparison = [
  summaryV1 && {
    run: "Initial run",
    trainImages: summaryV1["Number of training images"] ?? null,
    precision: summaryV1.Precision ?? null,
    recall: summaryV1.Recall ?? null,
    map50: summaryV1.mAP50 ?? null,
    detections: summaryV1["Total detections on raw_frames"] ?? reportV1.totalDetections ?? null
  },
  summaryV3 && {
    run: "v3 trained model",
    trainImages: summaryV3["Number of train images"] ?? null,
    precision: summaryV3.Precision ?? null,
    recall: summaryV3.Recall ?? null,
    map50: summaryV3.mAP50 ?? null,
    detections: summaryV3["Total detections on raw_frames"] ?? reportV3.totalDetections ?? null
  }
].filter(Boolean);

const lanes = liveMetrics?.lane_densities
  ? Object.entries(liveMetrics.lane_densities).map(([lane, vehicles]) => ({ lane, vehicles }))
  : [];

const projectData = {
  generatedAt: new Date().toISOString(),
  sourceNotes: [
    "YOLO metrics are parsed from outputs/training_summary.txt and outputs/v3_training_summary.txt.",
    "Detection trends are parsed from outputs/model_test_report.csv and outputs/v3_model_test_report.csv.",
    "Live dashboard values are parsed from metrics/live_metrics.json.",
    "No fixed-cycle vs adaptive benchmark CSV with waiting-time/throughput comparisons was found during generation."
  ],
  yolo: {
    activeRun: summaryV3 ? "v3 trained model" : summaryV1 ? "initial run" : "not available",
    metricCards,
    trainingComparison,
    detectionTrend: reportV3.detectionTrend,
    classDistribution: reportV3.classDistribution,
    averageConfidence: reportV3.averageConfidence,
    totalDetections: reportV3.totalDetections
  },
  simulation: {
    network: "2x2 multi-intersection SUMO grid",
    controllers: ["controller/adaptive_controller.py", "controller/fixed_cycle_controller.py"],
    configs: ["simulation/benchmark_balanced.sumocfg", "simulation/benchmark_unbalanced.sumocfg", "simulation/grid2x2.net.xml"],
    fixedCycle: { green: 30, yellow: 5, red: 30 },
    adaptive: { minGreen: 10, cycle: 120, totalSteps: 300 }
  },
  liveMetrics: {
    raw: liveMetrics,
    laneDensities: lanes
  },
  availableResults: [
    { name: "YOLO validation curves", status: "available", path: "runs/detect/val" },
    { name: "YOLO v3 detection CSV", status: reportV3.totalDetections ? "available" : "not available", path: "outputs/v3_model_test_report.csv" },
    { name: "Live ASTA metrics JSON", status: liveMetrics ? "available" : "not available", path: "metrics/live_metrics.json" },
    { name: "Fixed-cycle vs adaptive waiting-time benchmark", status: "not available yet", path: null },
    { name: "Throughput / queue length scenario CSV", status: "not available yet", path: null }
  ]
};

ensureDir(srcDataDir);
ensureDir(publicDataDir);
fs.writeFileSync(path.join(srcDataDir, "project-data.json"), JSON.stringify(projectData, null, 2));
fs.writeFileSync(path.join(publicDataDir, "project-data.json"), JSON.stringify(projectData, null, 2));

console.log("Generated SmartSignal-AI normalized data JSON.");
