# 🚦 SmartSignal-AI — Complete Project Guide
### AI-Powered Adaptive Traffic Signal Control with Multi-Intersection Coordination & Emergency Vehicle Preemption
**NURAI 2025-2026 Competition | 3-Member Computer Science Team**

---

> **Implementation Period:** June 15, 2026 → July 15, 2026 (4 Weeks)
> **Team Level:** Intermediate Python / Beginner-Intermediate AI
> **Status:** Starting from Scratch

---

## Table of Contents

1. [What Is This Project?](#1-what-is-this-project)
2. [The Problem It Solves](#2-the-problem-it-solves)
3. [Key Features](#3-key-features)
4. [How the System Works — Full Architecture](#4-how-the-system-works--full-architecture)
5. [Mathematical Formulation (ASTA)](#5-mathematical-formulation-asta)
6. [Technical Stack](#6-technical-stack)
7. [Team Roles — Detailed Responsibilities + Learning Resources](#7-team-roles--detailed-responsibilities--learning-resources)
8. [Detailed Timeline (June 15 – July 15)](#8-detailed-timeline-june-15--july-15)
9. [Success Metrics (What Judges Will See)](#9-success-metrics-what-judges-will-see)
10. [Final Deliverables](#10-final-deliverables)
11. [⚠️ Anticipated Mistakes & How to Avoid Them](#11-️-anticipated-mistakes--how-to-avoid-them)

---

## 1. What Is This Project?

**SmartSignal-AI** is a fully autonomous, vision-based traffic management system. Unlike traditional traffic signals that operate on fixed timers (e.g., always green for 30 seconds regardless of traffic), this system:

- **Sees** vehicles in real time through virtual cameras
- **Calculates** traffic density per lane at every intersection
- **Adjusts** signal timing dynamically based on actual density
- **Opens a corridor** automatically for emergency vehicles (ambulances, fire trucks)
- **Coordinates** multiple intersections to create a seamless "Green Wave"

The project is built to compete in the **NURAI 2025-2026** championship under the **Public Service & Community Safety** track, targeting **SDGs 3, 9, 11, and 13**.

---

## 2. The Problem It Solves

### Current Reality:
Traditional traffic lights use **fixed timers** — every lane gets the same green duration regardless of how many vehicles are waiting. This causes:

| Problem | Consequence |
|---------|-------------|
| A street with 50 cars waits the same as one with 2 cars | Wasted green time, longer average delays |
| Empty lanes still receive green phases | Throughput loss across the entire network |
| Ambulances wait in the same queue as regular vehicles | Risk to human lives |
| Congestion at one intersection cascades to neighbors | Network-wide breakdown |

### The Solution:
A smart system that **sees reality and adapts to it** — more green time for busier lanes, zero time wasted on empty lanes, and instant corridors for emergency vehicles.

---

## 3. Key Features

### 🟢 A. Adaptive Signal Timing Algorithm (ASTA)
Dynamically allocates green time per lane proportional to its vehicle count. A lane with more vehicles gets more green time. A lane with zero vehicles is **skipped entirely** (Zero-Waste Policy).

### 🌊 B. Green Wave Coordination
A time-offset mechanism between adjacent intersections. When Intersection A turns green, the system calculates travel time to Intersection B (`road_length ÷ average_speed ~40 km/h`) and pre-schedules B's green phase with that offset — so vehicles arriving at B find it already green. Recalculated every cycle using live density data. This is **not** a fixed pre-timed plan.

### 🚨 C. State-Aware Emergency Vehicle Preemption (EVP)
When an emergency vehicle is detected:
1. The system **saves the exact current state** of every signal (phase, remaining time)
2. Clears all intersections on the predicted route to **red**, except the emergency direction
3. After the vehicle passes, **restores the exact previous state** — no chaos, no reset from zero

### 📊 D. Real-Time Dashboard
A web-based Streamlit interface showing live: vehicle counts per intersection, waiting times, signal states, throughput graphs, intersection load heatmap, and emergency alerts.

### 🛡️ E. Fallback Mode
If the AI pipeline crashes or times out (> 3 seconds), a watchdog thread automatically switches the system to **fixed-cycle mode** (30s green / 5s yellow / 30s red). This prevents total intersection deadlock.

---

## 4. How the System Works — Full Architecture

```
┌──────────────────────────────────────────────────────────┐
│                    SUMO Simulation                        │
│         4-intersection 2×2 grid, virtual vehicles        │
└───────────────────────┬──────────────────────────────────┘
                        │  Video Frames (Screenshots)
                        ▼
┌──────────────────────────────────────────────────────────┐
│             LAYER 1: PERCEPTION (AI)                      │
│                                                           │
│  YOLOv8-nano ──► Detects & classifies vehicles           │
│       │           (car / ambulance / fire truck)          │
│       ▼                                                   │
│  DeepSORT ────► Tracks each vehicle with unique ID       │
│       │           (confirms it actually passed)           │
│       ▼                                                   │
│  Vehicle Count (D_i) per lane per intersection           │
└───────────────────────┬──────────────────────────────────┘
                        │  Vehicle counts
                        ▼
┌──────────────────────────────────────────────────────────┐
│            LAYER 2: DECISION ENGINE                       │
│                                                           │
│  ASTA Algorithm ──► Compute G_i per lane                 │
│  Zero-Waste ──────► Skip lanes where D_i = 0            │
│  Green Wave ──────► Compute time offset for neighbors    │
│  EVP Logic ───────► Detected ambulance → open corridor   │
│  Watchdog Thread ─► AI failed → switch to fixed-cycle   │
└───────────────────────┬──────────────────────────────────┘
                        │  Signal commands
                        ▼
┌──────────────────────────────────────────────────────────┐
│              TraCI API (SUMO Interface)                   │
│       Writes signal phase changes into the simulation     │
└───────────────────────┬──────────────────────────────────┘
                        │  Live metrics
                        ▼
┌──────────────────────────────────────────────────────────┐
│           LAYER 3: VISUALIZATION (Dashboard)              │
│                  Streamlit Web App                        │
│  • Vehicle count per intersection                         │
│  • Waiting time charts                                    │
│  • Intersection load heatmap                              │
│  • Emergency vehicle alerts                               │
│  • System health indicators                               │
└──────────────────────────────────────────────────────────┘
```

### End-to-End Timing Targets:

| Step | Target | Notes |
|------|--------|-------|
| Frame capture from simulation | Instant | SUMO-GUI screenshot |
| YOLOv8-nano detection | ≥ 10 FPS | ~20–30 FPS expected on CPU |
| ASTA recalculation | Every 1 second | Per intersection |
| Frame → Signal command latency | < 2 seconds | End-to-end |
| EVP corridor activation | < 5 seconds | From detection to open corridor |

---

## 5. Mathematical Formulation (ASTA)

Green time for each lane `i` is computed as:

```
G_i = G_min + (D_i / D_total) × (G_cycle - N × G_min)
```

### Variable Definitions:

| Variable | Meaning | Typical Value |
|----------|---------|---------------|
| `G_i` | Allocated green time for lane i | Computed per cycle |
| `G_min` | Minimum green time (safety floor) | 10 seconds |
| `D_i` | Vehicle count in lane i (from YOLO) | 0 – ~50 |
| `D_total` | Total vehicles across ALL active lanes | Sum of D_i (D_i > 0 only) |
| `G_cycle` | Total cycle time budget | e.g., 120 seconds |
| `N` | Number of **active** lanes (D_i > 0) | Zero-Waste: D_i = 0 lanes excluded |

### Worked Example:

4-lane intersection, `G_cycle = 120s`, `G_min = 10s`:

| Lane | D_i | Without Zero-Waste | With Zero-Waste |
|------|-----|-------------------|-----------------|
| North | 20 | 30s | 36.7s |
| South | 10 | 20s | 23.3s |
| East | 0 | 10s (wasted) | **SKIPPED** |
| West | 30 | 40s | 60s |

Zero-Waste saves 10 seconds per cycle that would have been given to an empty lane.

---

## 6. Technical Stack

| Component | Technology | Why This Choice |
|-----------|------------|-----------------|
| Object Detection | **YOLOv8-nano** | Best speed/accuracy ratio for CPU-based real-time processing |
| Traffic Simulation | **SUMO + TraCI API** | IEEE-standard microscopic traffic simulator, free, scriptable |
| Multi-Object Tracking | **DeepSORT** | Robust vehicle tracking with re-identification (optional module) |
| Backend & Control Loop | **Python 3.11** | Flexibility for AI integration and async control loops |
| Dashboard | **Streamlit** | Fastest path to interactive real-time data visualization |
| Training Data | **SUMO Synthetic Frames** | ~2,000–5,000 labeled images extracted from the simulation itself |
| Labeling Tool | **LabelImg or Roboflow** | Free, YOLOv8-compatible annotation |
| EVP Detection | **YOLO class + HSV color filter** | Ambulance class + red/white flashing pattern confirmation |

### Training Data Strategy:
- **Primary:** Synthetic frames rendered by SUMO-GUI (screenshot pipeline) — no real cameras needed
- **Secondary:** Public datasets (UA-DETRAC, COCO vehicle subset) for generalization
- **Format:** YOLOv8-compatible `.yaml` config with bounding box annotations

---

## 7. Team Roles — Detailed Responsibilities + Learning Resources

---

### 👤 Member 1 — AI Specialist

**Core Mission:** Build and maintain the eyes of the system — everything that involves detecting and tracking vehicles.

#### Full Responsibility List:

| Task | Details |
|------|---------|
| Environment setup | Python 3.11, `ultralytics`, `torch`, CUDA (if available) |
| SUMO frame extractor | Script that screenshots SUMO-GUI frames and saves as image files |
| Dataset labeling | Label 300–500+ frames with LabelImg or Roboflow |
| YOLOv8-nano training | Fine-tune on SUMO synthetic frames; target mAP ≥ 0.65 |
| Real-time inference loop | Integrate YOLO into SUMO loop: grab frame → detect → return `D_i` |
| Zero-Waste logic | If `D_i = 0` → return 0, signal Decision Engine to skip this lane |
| FPS optimization | If FPS < 10: reduce input to 320×320, skip every 2nd frame, batch=1 |
| EVP vehicle detection | Train/fine-tune YOLO to detect ambulance + fire truck class |
| HSV color filter | Secondary confirmation using red/white flashing pattern in HSV space |
| DeepSORT integration | (Optional, Week 3) — adds vehicle tracking IDs for passage confirmation |
| Model evaluation | mAP, precision, recall reporting for Technical Report |

#### Key Deliverable:
- `detector.py` — trained YOLOv8-nano model + real-time detection script returning `D_i` per lane

#### 📚 Learning Resources — Member 1:

**YOLOv8 / Ultralytics:**
- Official docs: https://docs.ultralytics.com
- YOLOv8 training tutorial: https://docs.ultralytics.com/modes/train/
- YOLOv8-nano on CPU guide: https://docs.ultralytics.com/guides/cpu-optimizations/
- YouTube: "Train YOLOv8 on Custom Dataset" by Nicolai Nielsen

**Dataset & Labeling:**
- LabelImg GitHub (free, offline): https://github.com/HumanSignal/labelImg
- Roboflow (free tier, browser-based): https://roboflow.com
- UA-DETRAC dataset: https://detrac-db.rit.albany.edu/
- COCO vehicle subset on Roboflow: search "COCO vehicles YOLOv8"

**DeepSORT (Optional):**
- DeepSORT repo: https://github.com/nwojke/deep_sort
- YOLOv8 + DeepSORT integration: https://github.com/MuhammadMoinFaisal/YOLOv8-DeepSORT-Object-Tracking

**OpenCV (for frame capture & HSV filter):**
- OpenCV Python docs: https://docs.opencv.org/4.x/d6/d00/tutorial_py_root.html
- HSV color range detection: https://docs.opencv.org/4.x/df/d9d/tutorial_py_colorspaces.html

---

### 👤 Member 2 — Systems & Simulation Engineer

**Core Mission:** Build the brain of the system — the simulation environment, the ASTA decision engine, EVP logic, and Green Wave coordination.

#### Full Responsibility List:

| Task | Details |
|------|---------|
| SUMO installation & tutorial | Complete official SUMO tutorial to understand Netedit + simulation basics |
| Network design | Build 4-intersection 2×2 grid in SUMO Netedit (or adapt existing example) |
| Traffic demand definition | Define vehicle routes, flow rates (vehicles/hour), simulation duration |
| Fixed-cycle TraCI controller | Basic Python script that reads/writes signal states via TraCI — proves connection works |
| ASTA algorithm | Implement the G_i formula; replace fixed-cycle controller with density-based |
| Zero-Waste integration | Receive `D_i` from M1's detector; compute N (active lanes only) |
| EVP logic | Detect M1's ambulance signal → save signal states → open corridor → restore |
| Green Wave coordination | Compute travel time offset between intersections; pre-schedule green phases |
| Fallback watchdog thread | Monitor AI thread; if timeout > 3s → switch to fixed-cycle mode |
| A/B test execution | Run 4 scenarios (2 scenarios × fixed-cycle vs SmartSignal-AI), log metrics |
| Performance logging | Record avg. wait time, throughput (vehicles/min), EVP open time per run |

#### Key Deliverable:
- `controller.py` — full ASTA + EVP + Green Wave + Fallback logic connected to SUMO via TraCI

#### 📚 Learning Resources — Member 2:

**SUMO (Simulation of Urban MObility):**
- Official SUMO docs: https://sumo.dlr.de/docs/
- SUMO tutorial (start here): https://sumo.dlr.de/docs/Tutorials/Hello_SUMO.html
- Netedit (network editor) guide: https://sumo.dlr.de/docs/Netedit/index.html
- TraCI Python API reference: https://sumo.dlr.de/docs/TraCI/Interfacing_TraCI_from_Python.html
- SUMO example networks: `$SUMO_HOME/tools/examples/` (use these as base, don't build from scratch)

**TraCI Signal Control:**
- `traci.trafficlight` docs: https://sumo.dlr.de/docs/TraCI/Change_Traffic_Lights_State.html
- Reading vehicle waiting time: `traci.vehicle.getWaitingTime(vehID)`
- Reading lane vehicle count: `traci.lane.getLastStepVehicleNumber(laneID)`

**Traffic Engineering Concepts:**
- Webster's signal timing method (background): search "Webster optimal cycle length formula"
- Green wave / band progression: https://ops.fhwa.dot.gov/publications/fhwahop08024/chapter4.htm

**Python Threading (for watchdog):**
- `threading` module docs: https://docs.python.org/3/library/threading.html
- Watchdog pattern: search "Python thread watchdog timeout example"

---

### 👤 Member 3 — Full-Stack & Integration Lead

**Core Mission:** Build the face of the system — the dashboard — and ensure all three modules work together seamlessly. Also owns the Technical Report and GitHub.

#### Full Responsibility List:

| Task | Details |
|------|---------|
| GitHub setup | Create repo, define branch structure (`main`, `dev`, `ai-branch`, `sim-branch`) |
| Dashboard wireframe | Plan what metrics to display, layout, color scheme |
| Static dashboard skeleton | Streamlit app with placeholder charts — no live data yet |
| Live data connection | Connect dashboard to M2's metrics stream (shared dict, file, or socket) |
| Vehicle count display | Real-time bar chart or number panels per intersection |
| Performance charts | Waiting time over time graph, throughput graph |
| Emergency alert panel | Flash red banner + sound indicator when EVP is active |
| Intersection load heatmap | Color-coded 2×2 grid showing congestion level (Week 3) |
| System integration | Wire M1's `detector.py` + M2's `controller.py` + dashboard into one launch script |
| Technical Report writing | Architecture, ASTA math, A/B results, methodology, performance analysis |
| Result charts/graphs | Generate publication-quality plots from A/B test data (matplotlib/seaborn) |
| README | Complete setup instructions so judges can run demo from scratch |
| Demo video coordination | Script + record the simulation + dashboard + EVP scenario |
| Code cleanup | Remove debug prints, add docstrings, finalize all files |

#### Key Deliverables:
- `dashboard.py` — live Streamlit dashboard
- `main.py` — single launch script that starts SUMO + AI + dashboard together
- `Technical_Report.pdf` — full competition submission document
- `README.md` — step-by-step run instructions

#### 📚 Learning Resources — Member 3:

**Streamlit:**
- Official quickstart: https://docs.streamlit.io/get-started
- Real-time updating with `st.empty()` and `time.sleep()`: https://docs.streamlit.io/develop/api-reference/status/st.empty
- Charts: `st.line_chart()`, `st.bar_chart()`, Plotly integration: https://docs.streamlit.io/develop/api-reference/charts
- Session state for alerts: https://docs.streamlit.io/develop/api-reference/caching-and-state/st.session_state

**Data Sharing Between Processes:**
- Python `multiprocessing.Manager().dict()` — share live data between simulation and dashboard
- Alternative: write metrics to a JSON file every second, dashboard reads and refreshes

**Matplotlib / Seaborn (for Technical Report charts):**
- Matplotlib tutorial: https://matplotlib.org/stable/tutorials/index.html
- Seaborn for styled charts: https://seaborn.pydata.org/tutorial.html

**GitHub Best Practices:**
- Branching workflow: https://www.atlassian.com/git/tutorials/comparing-workflows/feature-branch-workflow
- Writing good README: https://www.makeareadme.com/

**Technical Report Writing:**
- IEEE paper format reference: https://www.ieee.org/conferences/publishing/templates.html
- LaTeX (optional, for professional format): https://www.overleaf.com/latex/templates/ieee-conference-template/grfzhhncsfqn

---

## 8. Detailed Timeline (June 15 – July 15)

> **Start date shifted from May 14 to June 15.** All dates below reflect this new schedule.
> Total duration: **4 weeks** (30 days).

---

### 📅 Week 1 — Foundation (June 15–22)
**Goal: All tools installed and working independently BEFORE any integration attempt.**

| Days | Member 1 (AI) | Member 2 (Simulation) | Member 3 (Full-Stack) |
|------|--------------|----------------------|----------------------|
| **Jun 15–16** | Install Python 3.11, `ultralytics`, `torch`. Run `yolo predict` on 5 sample images to confirm it works. | Install SUMO. Complete the official "Hello SUMO" tutorial. Understand Netedit basics. | Install Streamlit. Run `streamlit hello`. Create GitHub repo with 3 branches: `main`, `ai-branch`, `sim-branch`. |
| **Jun 17–18** | Write the SUMO frame extractor script: takes a SUMO-GUI screenshot every N steps, saves as `.jpg`. | Open an existing SUMO example network (e.g., `grid` example in `$SUMO_HOME/data/`). Modify it into a 4-intersection 2×2 layout. Define vehicle routes and flow rates. | Design dashboard wireframe on paper or Figma. Decide: which 6–8 metrics to display. Define the shared data format (Python dict structure). |
| **Jun 19–20** | Collect 300–500 frames from SUMO using the extractor script. Label with LabelImg (bounding boxes around vehicles, ambulance class). Run first YOLOv8-nano training run (30–50 epochs). | Write a basic fixed-cycle TraCI controller in Python. Confirm SUMO runs with Python control. Test `traci.trafficlight.setPhase()` and `traci.lane.getLastStepVehicleNumber()`. | Build static Streamlit skeleton: 4 panels (one per intersection), placeholder bar charts, dummy numbers. Run in browser. |
| **Jun 21–22** | Evaluate first model: check mAP. If mAP < 0.65, collect 200 more frames and retrain. Target: mAP ≥ 0.65 before Week 2. | Test TraCI loop stability: run a 5-minute simulation with Python control without crashing. Confirm signal reads/writes work reliably. | **Team checkpoint sync.** All 3 members share: API formats (how M1 sends D_i to M2, how M2 sends metrics to M3). Agree on shared dictionary schema. |

**✅ Week 1 Exit Criteria (must all pass before Week 2):**
- [ ] YOLOv8-nano detects vehicles in SUMO screenshots with mAP ≥ 0.65
- [ ] SUMO 4-intersection simulation runs under Python TraCI control (fixed-cycle is fine)
- [ ] Streamlit dashboard shows dummy/static data in browser without errors
- [ ] GitHub repo has all 3 branches with initial commits from each member

---

### 📅 Week 2 — Core Algorithms (June 23–29)
**Goal: ASTA working inside SUMO. YOLO detecting from live simulation frames.**

| Days | Member 1 (AI) | Member 2 (Simulation) | Member 3 (Full-Stack) |
|------|--------------|----------------------|----------------------|
| **Jun 23–24** | Integrate YOLO into the SUMO simulation loop: each step, grab frame → run YOLO → return `D_i` per lane → pass to Decision Engine. | Replace fixed-cycle controller with ASTA formula. Use `D_i` from M1. Verify signal timings change dynamically with vehicle counts. | Connect Streamlit dashboard to live data stream from M2 (read shared dict every 1s). Display real vehicle counts updating in real time. |
| **Jun 25–26** | Add Zero-Waste logic: if `D_i = 0`, return 0 and flag lane as inactive. Test: trigger a lane to empty → confirm it gets skipped. | Implement EVP hook: receive "ambulance detected" flag from M1 → save all signal states → set corridor to green → set all others to red. Test with manually injected ambulance vehicle in SUMO. | Add Emergency Alert panel to dashboard: red banner + "EVP ACTIVE" text when EVP flag is True. Test alert appears and disappears correctly. |
| **Jun 27–28** | Benchmark detection FPS. If < 10 FPS: (a) reduce input size to 320×320, (b) process every 2nd frame, (c) batch=1. Document final FPS. | Implement Green Wave offset: for each pair of adjacent intersections, compute `offset = road_length / avg_speed`. Pre-schedule green phase at downstream intersection. | Add performance charts to dashboard: (a) waiting time per intersection over time (line chart), (b) throughput graph (vehicles/min). |
| **Jun 29** | Full pipeline test: M1's YOLO → M2's ASTA → TraCI signal commands running in one loop. Debug integration bugs together. | Same as M1 — joint integration debugging day. Log any interface issues. | Update README with how to run the full pipeline. Record integration status in project log. |

**✅ Week 2 Exit Criteria:**
- [ ] Full pipeline running end-to-end: YOLO detection → ASTA decision → TraCI signal change
- [ ] Zero-Waste confirmed: empty lane gets zero green time
- [ ] EVP triggers a visible green corridor in SUMO simulation
- [ ] Dashboard shows live, updating data from a running simulation
- [ ] Detection FPS ≥ 10 (or documented with reason if lower)

---

### 📅 Week 3 — Testing, A/B Comparison & Enhancements (June 30 – July 6)
**Goal: Prove the system beats fixed-cycle. Collect all benchmark numbers.**

| Task | Owner | Target | Notes |
|------|-------|--------|-------|
| Run **Scenario A** (balanced load) with fixed-cycle baseline. Record avg. wait time + throughput. | M2 | 10-min simulation | Baseline numbers — these go in the report |
| Run **Scenario A** with SmartSignal-AI. Record same metrics. | M2 + M1 | ↓ 20% wait time | Compare directly to fixed-cycle |
| Run **Scenario B** (unbalanced: 2 heavy lanes, 2 light lanes) with fixed-cycle. | M2 | 10-min simulation | Fixed-cycle performs worst here — expect big gain |
| Run **Scenario B** with SmartSignal-AI. | M2 + M1 | ↓ 35% wait time | This is the system's strongest showcase |
| Run **EVP Scenario**: inject ambulance mid-simulation, measure corridor open time. | M1 + M2 | < 5 seconds | Record exact time from detection to full corridor open |
| Implement **Fallback Mode** watchdog thread. Test: crash AI thread → verify system switches to fixed-cycle without deadlock. | M2 | Required | Safety-critical feature |
| **DeepSORT tracking integration** (if ahead of schedule). | M1 | Optional | Add only if core system is stable and time allows |
| Dashboard: add **intersection load heatmap** (2×2 color-coded grid). | M3 | High visual impact | Green = light, yellow = medium, red = heavy |
| **M3 assists M2** with Green Wave logic if needed. | M3 | Support | Simulation engineering is the heaviest workload this week |

**✅ Week 3 Exit Criteria:**
- [ ] A/B test results collected for both Scenario A and Scenario B
- [ ] Results show measurable improvement over fixed-cycle in both scenarios
- [ ] EVP corridor opens in < 5 seconds
- [ ] Fallback Mode tested and confirmed working
- [ ] Heatmap added to dashboard

---

### 📅 Week 4 — Polish, Documentation & Demo (July 7–15)
**Goal: Competition-ready deliverable. Zero new features. Only polish, docs, and rehearsal.**

| Task | Owner | Deadline |
|------|-------|----------|
| Write Technical Report: architecture diagram, ASTA formulation, A/B results tables, methodology, performance analysis | M3 + M2 | **July 11** |
| Generate all result charts and graphs for the report (matplotlib) | M3 | **July 11** |
| Final Dashboard UI polish: remove debug output, improve layout, ensure labels are clear | M3 | **July 12** |
| Code cleanup for all modules: remove debug prints, add docstrings, verify no hardcoded paths | M1 + M3 | **July 12** |
| Final README: complete step-by-step run instructions (tested on a fresh machine) | M3 | **July 12** |
| Record Demo Video: simulation running → ASTA in action → EVP corridor → dashboard live | All | **July 13** |
| **Final integration test**: fresh clone from GitHub → follow README → verify full demo runs from scratch | All | **July 14** |
| Submit all deliverables | All | **🗓️ July 15** |

**📦 Submission Package Checklist:**
- [ ] SUMO simulation files (`.net.xml`, `.rou.xml`, `.sumocfg`)
- [ ] `detector.py` with trained YOLOv8-nano weights (`.pt` file)
- [ ] `controller.py` — full ASTA + EVP + Green Wave + Fallback
- [ ] `dashboard.py` — Streamlit live dashboard
- [ ] `main.py` — single launch script
- [ ] `Technical_Report.pdf`
- [ ] `README.md` with environment setup and run instructions
- [ ] Demo Video (MP4, ≤ 5 minutes)

---

## 9. Success Metrics (What Judges Will See)

| Metric | Fixed-Cycle Baseline | SmartSignal-AI Target | Improvement |
|--------|---------------------|----------------------|-------------|
| Avg. wait time — balanced load | ~45 seconds | < 35 seconds | ↓ 20% |
| Avg. wait time — unbalanced load | ~70 seconds | < 45 seconds | ↓ 35% |
| Network throughput (vehicles/min) | Baseline | +15–25% | ↑ significant |
| EVP corridor open time | N/A | < 5 seconds | New capability |
| Detection FPS | N/A | ≥ 10 FPS | Real-time capable |
| System uptime with Fallback | N/A | 100% (no deadlock) | Robust |

---

## 10. Final Deliverables

| Deliverable | Description | Owner |
|-------------|-------------|-------|
| **SUMO Simulation** | Fully functional 4-intersection simulation with Python AI control | M2 |
| **Trained AI Model** | YOLOv8-nano `.pt` weights + `detector.py` script | M1 |
| **Live Dashboard** | Streamlit app with real-time metrics, heatmap, EVP alerts | M3 |
| **Technical Report** | Architecture, ASTA math, A/B benchmarks, methodology | M3 + M2 |
| **Demo Video** | Peak load response + Green Wave + EVP corridor (≤ 5 min) | All |
| **GitHub Repo** | Clean code, documented, single-command launch | M3 |

---

## 11. ⚠️ Anticipated Mistakes & How to Avoid Them

These are the most likely failure points based on the project's complexity. Read before starting each phase.

---

### 🔴 CRITICAL — Will Break the Project

**1. Integration Interface Not Agreed Upon Early**
- **Mistake:** M1 and M2 code in isolation for 2 weeks and assume different data formats — then spend 3 days debugging integration.
- **Fix:** At the end of Week 1 (Jun 21–22 sync), agree in writing on the exact format: what variable names M1 sends, what dict keys M2 expects, what M3 reads. Write a 10-line shared `config.py` with the schema.

**2. SUMO Network Too Complex to Build from Scratch**
- **Mistake:** M2 tries to design a 4-intersection network entirely from scratch in Netedit and spends all of Week 1 on it.
- **Fix:** Start from an existing SUMO example network (`$SUMO_HOME/data/net/` or the `grid` example). Modify it. Do NOT build from scratch.

**3. YOLO Weights Not Saved or Not Committed to Git**
- **Mistake:** M1 trains the model locally, forgets to push the `.pt` weights file to GitHub (or puts it in `.gitignore`). Project fails the final integration test.
- **Fix:** The `.pt` file goes in a `/weights/` folder committed to the repo. Or use Git LFS for large files. Test this on Week 2 Day 1.

**4. EVP State Restore Logic Not Tested**
- **Mistake:** M2 implements "open corridor" but not "restore previous state" — so after the ambulance passes, all signals reset to phase 0 instead of where they were. This causes visible chaos in the demo.
- **Fix:** Write the save-and-restore in the same function. Unit-test it independently with a mock signal state before integrating.

---

### 🟡 HIGH RISK — Will Delay the Project

**5. YOLOv8 FPS Too Low for Real-Time Loop**
- **Mistake:** Running YOLO at 640×640 on CPU in the main simulation loop causes the entire simulation to slow to 1–2 FPS.
- **Fix (apply immediately if FPS < 10):**
  - Reduce input resolution: `imgsz=320`
  - Process every 2nd or 3rd frame: `if step % 2 == 0: detect(frame)`
  - Use `batch=1`, no preprocessing overhead
  - Run YOLO in a separate thread with a queue — don't block the simulation loop

**6. DeepSORT Consuming Too Much Time**
- **Mistake:** M1 tries to integrate DeepSORT in Week 2 when it's marked as optional — it breaks the detection pipeline and loses 5 days.
- **Fix:** DeepSORT is **optional**. Only attempt in Week 3 if the core pipeline is fully stable. If DeepSORT is not done, the system still works perfectly — vehicle count per lane is sufficient.

**7. Green Wave Logic Deadlocking Intersections**
- **Mistake:** M2 implements Green Wave offsets incorrectly and creates a situation where two adjacent intersections are both trying to give green to conflicting directions simultaneously.
- **Fix:** Implement **fixed-offset Green Wave first** (hardcode the offset based on a 40 km/h average speed and road length). Only make it adaptive if the fixed version is stable. Add a mutex/lock to prevent simultaneous conflicting green assignments.

**8. Dashboard Data Updates Causing Streamlit Crashes**
- **Mistake:** M3 calls `st.rerun()` in a tight loop without rate limiting — Streamlit crashes or becomes unresponsive.
- **Fix:** Always add `time.sleep(1)` between updates. Use `st.empty()` containers for updating charts in place. Test with 10-minute continuous runs before Week 3.

---

### 🟠 MEDIUM RISK — Will Reduce Quality

**9. A/B Test Scenarios Not Properly Isolated**
- **Mistake:** Running the fixed-cycle baseline and SmartSignal-AI tests with different random traffic seeds — results are not comparable.
- **Fix:** Fix the random seed in SUMO (`--seed 42` in the config). Run all 4 scenarios with the same seed. This makes the comparison scientifically valid.

**10. Technical Report Written at the Last Minute**
- **Mistake:** M3 leaves the Technical Report to July 13–14, leading to a rushed, incomplete document.
- **Fix:** Start the report structure in Week 3. Write the architecture section and math formulation as soon as they're implemented — don't wait for A/B results to write the other sections.

**11. Demo Video Recorded Without Rehearsal**
- **Mistake:** Team tries to record the demo on July 13 and realizes the EVP scenario doesn't trigger cleanly on demand, or the dashboard is showing wrong data.
- **Fix:** Do a dry-run of the demo script on July 12. Write a checklist: what to show, in what order, who controls what. Practice once before recording.

**12. Hardcoded File Paths in Code**
- **Mistake:** M1 hardcodes `<LOCAL_PATH>` as the weights path. The final integration test fails on M3's machine.
- **Fix:** Use `pathlib.Path(__file__).parent` for relative paths. Or define all paths in `config.py`. Test `git clone → python main.py` on at least two different machines before submission.

---

### 🔵 LOW RISK — But Easy to Prevent

**13. Git Conflicts from Working on the Same Files**
- **Fix:** Each member has their own branch. `main` only receives merge commits via pull requests. Never push directly to `main`.

**14. SUMO Version Incompatibility with TraCI**
- **Fix:** All 3 members must use the **same SUMO version** (agree on this in the first meeting). Write the version number in the README. Recommended: SUMO 1.19.0+.

**15. mAP ≥ 0.65 Not Achieved After First Training Run**
- **Fix:** This is normal. Collect 200 more frames, re-label carefully (especially partially visible vehicles), and retrain. If mAP stalls below 0.60 after 3 runs, check label quality — bad labels are the #1 cause of poor YOLO performance.

---

*Developed for the National University Robotics & AI Championship (NURAI) 2025-2026.*
*Implementation period: June 15 – July 15, 2026.*
*Team of 3 Computer Science students — AI Specialist, Systems Engineer, Full-Stack Lead.*
