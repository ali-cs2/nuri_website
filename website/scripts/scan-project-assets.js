const fs = require("fs");
const path = require("path");

const websiteRoot = path.resolve(__dirname, "..");
const projectRoot = path.resolve(websiteRoot, "..");
const publicRoot = path.join(websiteRoot, "public");

const skipDirs = new Set([".git", "venv", "node_modules", ".next", "website", "__pycache__"]);
const imageExts = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif"]);
const videoExts = new Set([".mp4", ".webm", ".mov"]);
const docExts = new Set([".md", ".pdf", ".txt"]);
const resultExts = new Set([".csv", ".json", ".yaml", ".yml", ".xml", ".sumocfg"]);

const preferredImagePatterns = [
  /runs[\\/]detect[\\/]val/i,
  /outputs[\\/]v3_model_test_predictions/i,
  /video_promo[\\/]public[\\/]assets/i,
  /video_promo[\\/]out/i,
  /screenshots/i
];

const preferredVideoPatterns = [/videos/i, /video_promo[\\/]out/i];
const preferredDocPatterns = [/SmartSignal-AI_Complete_Guide\.md$/i, /SmartSignal\.pdf$/i, /README/i];
const preferredResultPatterns = [/outputs/i, /metrics/i, /simulation/i, /runs[\\/]detect[\\/]val/i];

const copied = [];

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function slugName(filePath) {
  const rel = path.relative(projectRoot, filePath);
  return rel.replace(/[\\/:*?"<>|\s]+/g, "-").replace(/^-+/, "");
}

function shouldSkipDir(name) {
  return skipDirs.has(name);
}

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!shouldSkipDir(entry.name)) {
        walk(path.join(dir, entry.name), files);
      }
      continue;
    }
    files.push(path.join(dir, entry.name));
  }
  return files;
}

function matchesAny(filePath, patterns) {
  return patterns.some((pattern) => pattern.test(filePath));
}

function copyFile(filePath, targetFolder) {
  ensureDir(targetFolder);
  const targetName = slugName(filePath);
  const targetPath = path.join(targetFolder, targetName);
  const ext = path.extname(filePath).toLowerCase();
  if (new Set([".md", ".txt", ".csv", ".json", ".yaml", ".yml", ".xml", ".sumocfg"]).has(ext)) {
    const text = fs
      .readFileSync(filePath, "utf8")
      .replace(new RegExp(projectRoot.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "<PROJECT_ROOT>")
      .replace(/[A-Z]:\\[^\r\n`"']+/g, "<LOCAL_PATH>");
    fs.writeFileSync(targetPath, text);
  } else {
    fs.copyFileSync(filePath, targetPath);
  }
  const relTarget = `/${path.relative(publicRoot, targetPath).replace(/\\/g, "/")}`;
  copied.push({
    source: path.relative(projectRoot, filePath).replace(/\\/g, "/"),
    target: relTarget,
    bytes: fs.statSync(filePath).size
  });
}

const files = walk(projectRoot);

const images = files
  .filter((file) => imageExts.has(path.extname(file).toLowerCase()) && matchesAny(file, preferredImagePatterns))
  .sort((a, b) => fs.statSync(b).size - fs.statSync(a).size)
  .slice(0, 46);

const videos = files
  .filter((file) => videoExts.has(path.extname(file).toLowerCase()) && matchesAny(file, preferredVideoPatterns))
  .filter((file) => fs.statSync(file).size < 95_000_000)
  .sort((a, b) => fs.statSync(b).size - fs.statSync(a).size)
  .slice(0, 8);

const docs = files
  .filter((file) => docExts.has(path.extname(file).toLowerCase()) && matchesAny(file, preferredDocPatterns))
  .slice(0, 12);

const results = files
  .filter((file) => resultExts.has(path.extname(file).toLowerCase()) && matchesAny(file, preferredResultPatterns))
  .filter((file) => fs.statSync(file).size < 2_000_000)
  .slice(0, 60);

for (const file of images) copyFile(file, path.join(publicRoot, "assets", "images"));
for (const file of videos) copyFile(file, path.join(publicRoot, "assets", "videos"));
for (const file of docs) copyFile(file, path.join(publicRoot, "assets", "docs"));
for (const file of results) copyFile(file, path.join(publicRoot, "assets", "results"));

ensureDir(path.join(publicRoot, "data"));
ensureDir(path.join(websiteRoot, "src", "data"));
const manifest = JSON.stringify(
  {
    generatedAt: new Date().toISOString(),
    projectRootName: path.basename(projectRoot),
    counts: {
      images: images.length,
      videos: videos.length,
      docs: docs.length,
      results: results.length
    },
    assets: copied
  },
  null,
  2
);
fs.writeFileSync(path.join(publicRoot, "data", "asset-manifest.json"), manifest);
fs.writeFileSync(path.join(websiteRoot, "src", "data", "asset-manifest.json"), manifest);

console.log(`Copied ${copied.length} SmartSignal-AI assets into website/public.`);
