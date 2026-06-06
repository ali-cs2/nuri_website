# SmartSignal-AI Showcase Website

Professional interactive showcase website for SmartSignal-AI, built with Next.js, React, TypeScript, Tailwind CSS, Framer Motion, Recharts, and Remotion.

## Local Development

```bash
cd website
npm install
npm run dev
```

The `predev` script scans the parent SmartSignal-AI project folder, copies useful assets into `public/assets`, and generates normalized JSON data from real CSV, JSON, and text outputs.

## Production Build

```bash
npm run build
npm run start
```

## Vercel Deployment

1. Push the repository to GitHub.
2. Import the repository in Vercel.
3. Set the Vercel root directory to:

```bash
website
```

4. Use the default install command, and set the build command to:

```bash
npm run build
```

## Data and Asset Scripts

```bash
node scripts/scan-project-assets.js
node scripts/generate-results-data.js
```

Generated data is written to:

- `src/data/project-data.json`
- `src/data/asset-manifest.json`
- `public/data/project-data.json`
- `public/data/asset-manifest.json`

The website does not invent performance metrics. Missing benchmark data is shown as unavailable.

## Remotion

The site includes a Remotion composition for a 30-second explainer.

```bash
npm run remotion:studio
npm run remotion:render
```

The render target is:

```bash
public/assets/videos/smartsignal_explainer.mp4
```

## SmartSignal-AI Project Commands

Detected runnable project components include:

```bash
pip install -r requirements.txt
python controller/adaptive_controller.py
python controller/fixed_cycle_controller.py
python scripts/train_and_evaluate_yolov8.py
```

The guide references a launcher flow. If `run_project.py` is added to the repository, the expected command is:

```bash
python run_project.py
```

Expected launcher options:

1. Run SUMO simulation only
2. Run fixed-cycle controller
3. Open dashboard via Streamlit
4. Show project status
5. Exit
