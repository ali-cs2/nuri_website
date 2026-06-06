# SmartSignal-AI Remotion Promo

This folder contains an isolated Remotion project for a 30-second landscape introduction video.

## Install

```bash
cd <PROJECT_ROOT>\video_promo
npm install
```

## Preview

```bash
npm start
```

Open the Remotion Studio URL that appears in the terminal and select `SmartSignalIntro`.

## Render MP4

```bash
npm run render
```

Exact render command:

```bash
npm run render
```

The rendered file will be written to:

```text
<PROJECT_ROOT>\video_promo\out\smartsignal_ai_intro.mp4
```

## Notes

- Resolution: 1920x1080
- Duration: 30 seconds
- FPS: 30
- Language: English
- Assets copied from the parent project:
  - `dataset/raw_frames/frame_0080.jpg`
  - `runs/detect/predict/bus.jpg`

The project did not contain a finished Streamlit dashboard source file, so the dashboard scene is a designed visualization concept based on `metrics/live_metrics.json` and the controller code.

The npm scripts set Remotion's temporary files to `.tmp` inside this folder, which is useful on Windows systems where the default temp drive has little free space.
