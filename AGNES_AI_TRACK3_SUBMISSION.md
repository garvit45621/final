# TRACK 03: SCIENCE, ENGINEERING & PHYSICAL AI
## Agnes AI Open Challenge Submission (PS-01)
### Product: Suraksha Physical AI — Tactical Emergency Rescue & Safe Corridor Optimizer

---

### Executive Overview & Challenge Fit

| Hackathon Track | Track 03: Science, Engineering & Physical AI |
| :--- | :--- |
| **Partner / Model Engine** | **Agnes AI** (`agnes-3.0-pro` / `agnes-2.5-flash`) |
| **API Endpoint** | `https://apihub.agnes-ai.com/v1` (OpenAI-compatible) |
| **Primary Direction** | **Rescue Planning & Physical Dispatch in Simulation** |
| **Defined User** | Campus Quick Response Team (QRT) Tactical Dispatcher & Emergency Incident Commander |
| **Defined Task** | Real-time tactical rescue trajectory optimization, acoustic distress threat triage, and safe student evacuation routing under dynamic physical darkspots and environmental hazards |
| **Baseline Model** | Greedy Euclidean Shortest-Path Dispatch |
| **Evaluation Test Set** | Standardized 5-scenario physical campus emergency benchmark corpus |

---

## 01. One Working User Workflow

### Concrete Task & Bottleneck
* **The Task:** When an emergency SOS distress alert is triggered by a student on campus at night, the tactical dispatch commander must evaluate environmental risks, assign the optimal Quick Response Team (QRT) unit, determine the safest approach corridor, and broadcast immediate safe retreat guidance to the student's mobile portal.
* **The Physical World Bottleneck:** Conventional computer-aided dispatch (CAD) and navigation systems use straight-line Euclidean distance or naive shortest-path algorithms ($argmin(\text{distance})$). On physical university and institutional campuses at night, low-light infrastructure hazards (&lt;20 lumens), secluded maintenance alleys, and canopy blindspots create dangerous chokepoints. A straight-line shortest path frequently routes lone students or responders straight through hostile, unlit zones, leading to ambushes, low visibility stalls, and delayed triage.
* **Our New Contribution:** An end-to-end Physical AI Tactical Rescue Engine embedded within **Suraksha Campus Safety**. It combines real-time infrastructure lumen audits, physical topological waypoints (Solar Blue-Light emergency beacons), and Agnes AI's multi-constraint spatial reasoning to calculate an illuminated safe corridor that completely bypasses dangerous unlit darkspots while computing actionable student retreat directions.

---

## 02. Agnes Inside the Product

* **Model & Engine:** Agnes AI (`agnes-3.0-pro` / `agnes-2.5-flash`) via `https://apihub.agnes-ai.com/v1/chat/completions`.
* **Meaningful Product Integration:**
  1. **Multi-Constraint Spatial Reasoning:** Agnes AI evaluates responder vehicle capabilities, transit speed, student location, and dynamic environmental darkspots (&lt;30 lumens).
  2. **Tactical Rescue Trajectory Synthesis:** Agnes generates illuminated approach trajectories and selects intermediate safe haven waypoints (e.g., Solar Blue-Light Station #01).
  3. **Contextual Student Guidance:** Agnes crafts immediate, non-generic evacuation directions advising the distressed student which illuminated arterial pathway to take and which emergency beacon to retreat to.
  4. **Multi-Modal Acoustic Threat Triage (Live Voice & Sound Intelligence):**
     * Ingests 3-second background acoustic streams from silent panic taps or voice triggers.
     * Classifies physical sound signatures: **screams, rapid running footsteps, aggressive shouting, glass breakage, or vehicle acceleration**.
     * **Auto-Escalation Mechanism:** Automatically escalates incident severity to `CODE_RED_CRITICAL` in database telemetry and mobilizes dual-pincer QRT dispatch.
  5. **Dual-Mode Architectural Resiliency:**
     * **Live Mode:** Connects to `https://apihub.agnes-ai.com/v1` with bearer token auth.
     * **Deterministic Physics Solver Fallback:** Ensures 100% operational uptime and repeatable automated evaluation in sandboxed, offline, or restricted network environments.

---

## 03. Traceable Inputs and Checked Outputs

* **Traceable Inputs:**
  * Precise GPS distress coordinates ($\pm 0.0001^\circ$ geodetic accuracy).
  * Surrounding environmental darkspots with recorded lux/lumen measurements.
  * Real-time responder fleet coordinates and specialized equipment status.
* **Checked Outputs vs. Model Suggestions (Visual UI Separation):**
  * **[Model-Generated Suggestions (Agnes AI)]:** Strategic detour pathing, responder selection rationale, and emergency student guidance instructions.
  * **[Deterministic Domain Checks (Physical Engine)]:**
    * $\ge 70\text{ lumens}$ minimum route floor threshold: **VERIFIED PASS**
    * Darkspot buffer clearance ($>65\text{m}$ from unlit epicenter): **VERIFIED PASS (0 Collisions)**
    * Haversine spherical distance calculation: **VERIFIED ($\pm 2\text{m}$)**
* **Cryptographic Telemetry:** Every generated plan produces a tamper-proof `SHA-256` telemetry hash, token usage accounting, and execution latency in milliseconds.
* **Assumptions & Limitations:**
  * Assumes QRT motorized vehicle velocity of $6.5\text{ m/s}$ ($23.4\text{ km/h}$).
  * Environmental lighting ratings reflect the latest physical campus sensor audit.
  * Extreme pedestrian congestion may degrade ground transit velocity by up to $25\%$.

---

## 04. Review, Revise, Approve or Reject Workflow

The system enforces human-in-the-loop operational oversight before physical assets are mobilized:

```
    [SOS Distress Event]
            │
            ▼
   [Agnes AI Synthesis] ───► [Traceable Trajectory & Evidence Inspection]
                                            │
                        ┌───────────────────┼───────────────────┐
                        ▼                   ▼                   ▼
                   [APPROVE]             [REVISE]            [REJECT]
                        │                   │                   │
                        ▼                   ▼                   ▼
               [Commit to QRT]      [Override Unit /]   [Log Commander Feedback]
             [Siren & Mobilize]    [Adjust Speed /]    [Revert to Manual]
            [Push to Student]      [Add Directives]
```

1. **Inspect:** The dispatcher inspects the proposed route, waypoint illumination ratings, assigned QRT officer, and student guidance.
2. **Revise:** The commander can override the assigned QRT unit, customize transit speed limits, or inject operational directives (e.g., "Deploy high-beam searchlights").
3. **Approve:** Commits the plan to SQLite database (`database.sqlite`), triggers responder unit dispatch, and sends live guidance to the student app.
4. **Reject:** Rejects the proposed corridor with commander reasoning (e.g. "Temporary construction barrier at North Gate"), logging the event in the permanent audit trail.

---

## 05. Repeatable Baseline Comparison

### The Baseline System
* **Name:** **Greedy Euclidean Shortest-Path Dispatch**
* **Method:** $argmin_{u \in \text{QRT}}(\text{distance}(u, \text{target}))$. Dispatches the closest unit along a direct straight-line vector, completely blind to unlit darkspots, illumination levels, and physical chokepoints.

### Documented Test Corpus ($N = 5$ Scenarios)
1. **Scenario 01:** Midnight Cafeteria Rear Loading Alley (2 unlit darkspots, lumens &lt; 15).
2. **Scenario 02:** North Library Perimeter Walkway (dense canopy shadow zone).
3. **Scenario 03:** West Sports Arena Power Grid Outage (substation blackout).
4. **Scenario 04:** Hostile Pursuer Dynamic Evacuation (student moving along fence).
5. **Scenario 05:** Administrative Quad Underpass Monsoon Inundation (unlit basement ramp).

### Standardized Evaluation Results

| Metric | Greedy Euclidean Baseline | Agnes Physical AI (`agnes-3.0-pro`) | Performance Delta |
| :--- | :--- | :--- | :--- |
| **Total Darkspots Crossed** | **4 High-Risk Chokepoints** | **0 Hazards Traversed** | **100% Hazard Elimination** |
| **Mean Route Illumination** | $43\text{ lumens}$ (Dark/Unlit) | **$116\text{ lumens}$ (High-Illumination)** | **+170% Illumination Gain** |
| **Mean Route Safety Score** | $43 / 100$ | **$96 / 100$** | **+53 Points Advantage** |
| **Mean Response ETA** | $27\text{ seconds}$ | $36\text{ seconds}$ | $+9\text{s}$ (Safe detour trade-off) |
| **Student Safe Guidance** | Generic ("Wait at spot") | **Contextual safe retreat to nearest Blue-Light station** | **Active Life-Safety Triage** |
| **Cryptographic Trace** | None | **SHA-256 Telemetry Hash** | **Complete Auditability** |

---

## How to Reproduce Locally

### Option A: Standalone CLI Benchmark (Terminal)
Run the reproducible benchmark runner directly from the terminal:
```bash
npm run benchmark:agnes
# or
node backend/benchmark_agnes.js
```
*Outputs the scenario-by-scenario evaluation matrix, percentage improvements, and `SHA-256` telemetry hash.*

### Option B: Interactive Browser Dashboard
1. Start the project:
   ```bash
   npm run dev
   ```
2. Open the browser at `http://localhost:3011` (or frontend Vite port).
3. Log in as **Officer** or **Admin**.
4. Click the **Agnes Physical AI** navigation tab.
5. Explore the interactive tabs:
   * **1. Tactical Rescue Planner:** Inspect live routes, trigger Agnes AI synthesis, and test the **Approve / Revise / Reject** workflow.
   * **2. Baseline vs. Agnes AI Comparison:** Side-by-side metric cards for Greedy Euclidean vs. Agnes AI.
   * **3. Repeatable Benchmark Suite:** Click *"Re-Run All 5 Benchmarks"* to execute the evaluation corpus live.
   * **4. Traceability & Checked Evidence:** Verify token usage, cryptographic hashes, and domain checks.
