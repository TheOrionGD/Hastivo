"""
Adds 'Quality Tools & Visualizations' sheet to Hastivo_Agile_Tracker.xlsx:
Implements:
PART 1: SEVEN BASIC QUALITY TOOLS (7 QC Tools)
1. Check Sheet (Defect tally and collection across subsystems)
2. Histogram (Defect distribution by module/severity)
3. Pareto Chart (80/20 rule on defect categories with cumulative %)
4. Cause-and-Effect Diagram (Fishbone / Ishikawa: People, Process, Tech, Environment, Testing, Code)
5. Scatter Diagram (Correlation between Test Case Execution Volume vs Defect Discovery Rate)
6. Control Chart (SPC: Daily test pass rate stability with UCL, Mean, LCL)
7. Flow Chart (End-to-End STLC Testing Workflow with ASCII/Unicode visual nodes)

PART 2: SEVEN NEW QUALITY MANAGEMENT TOOLS (7 New Tools)
1. Affinity Diagram (Grouping similar defects and issues into thematic clusters)
2. Relations Diagram (Inter-relationships between root cause problems)
3. Tree Diagram (Decomposition: Requirements -> Test Scenarios -> Executable Scripts)
4. Matrix Diagram (L-Shaped Matrix: Subsystems vs Testing Types vs 4-Member Team Ownership)
5. Matrix Data Analysis (Numerical correlation & criticality scoring matrix)
6. Process Decision Program Chart (PDPC: Contingency trees for potential testing bottlenecks)
7. Activity Network Diagram (Critical Path Method CPM / PERT sequence of STLC execution)
"""
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

EXCEL_PATH = r"p:\Hastivo\Hastivo_Agile_Tracker.xlsx"

wb = openpyxl.load_workbook(EXCEL_PATH)

# Sheet Setup
SHEET_NAME = 'Quality Tools & Visualizations'
if SHEET_NAME in wb.sheetnames:
    del wb[SHEET_NAME]

ws = wb.create_sheet(SHEET_NAME)
ws.views.sheetView[0].showGridLines = True

# Styling
title_font = Font(name="Segoe UI", size=15, bold=True, color="1F4E79")
subtitle_font = Font(name="Segoe UI", size=10, italic=True, color="595959")
section_font = Font(name="Segoe UI", size=12, bold=True, color="FFFFFF")
tool_title_font = Font(name="Segoe UI", size=11, bold=True, color="1F4E79")
tool_sub_font = Font(name="Segoe UI", size=9, italic=True, color="595959")
header_font = Font(name="Segoe UI", size=10, bold=True, color="FFFFFF")
data_font = Font(name="Segoe UI", size=9)
bold_data_font = Font(name="Segoe UI", size=9, bold=True)
mono_font = Font(name="Consolas", size=9)

# Fills
section_fill_blue = PatternFill(start_color="1F4E79", end_color="1F4E79", fill_type="solid")
section_fill_green = PatternFill(start_color="2E75B6", end_color="2E75B6", fill_type="solid")
header_fill_dark = PatternFill(start_color="333F48", end_color="333F48", fill_type="solid")
header_fill_slate = PatternFill(start_color="595959", end_color="595959", fill_type="solid")
light_blue_fill = PatternFill(start_color="DDEBF7", end_color="DDEBF7", fill_type="solid")
light_green_fill = PatternFill(start_color="E2EFDA", end_color="E2EFDA", fill_type="solid")
light_orange_fill = PatternFill(start_color="FCE4D6", end_color="FCE4D6", fill_type="solid")
highlight_fill = PatternFill(start_color="FFF2CC", end_color="FFF2CC", fill_type="solid")

thin_border = Border(
    left=Side(style='thin', color='D9D9D9'),
    right=Side(style='thin', color='D9D9D9'),
    top=Side(style='thin', color='D9D9D9'),
    bottom=Side(style='thin', color='D9D9D9')
)

# Document Header
ws.append(["HASTIVO — ADVANCED QUALITY ENGINEERING & VISUALIZATION DASHBOARD"])
ws.cell(1, 1).font = title_font
ws.append(["Comprehensive Implementation of the 7 Basic QC Tools and 7 New Management & Planning Tools"])
ws.cell(2, 1).font = subtitle_font
ws.append([])

curr_row = 4

def add_section_header(title, fill):
    global curr_row
    ws.merge_cells(start_row=curr_row, start_column=1, end_row=curr_row, end_column=10)
    c = ws.cell(row=curr_row, column=1)
    c.value = f"  {title}"
    c.font = section_font
    c.fill = fill
    c.alignment = Alignment(horizontal="left", vertical="center")
    curr_row += 2

def add_table(title, subtitle, headers, data, header_fill=header_fill_dark, alignments=None):
    global curr_row
    # Tool header
    ws.cell(row=curr_row, column=1).value = title
    ws.cell(row=curr_row, column=1).font = tool_title_font
    curr_row += 1
    ws.cell(row=curr_row, column=1).value = subtitle
    ws.cell(row=curr_row, column=1).font = tool_sub_font
    curr_row += 1
    
    # Table headers
    for idx, h in enumerate(headers, start=1):
        c = ws.cell(row=curr_row, column=idx)
        c.value = h
        c.font = header_font
        c.fill = header_fill
        c.alignment = Alignment(horizontal="center", vertical="center")
        c.border = thin_border
    curr_row += 1
    
    # Table data
    for r_data in data:
        for c_idx, val in enumerate(r_data, start=1):
            c = ws.cell(row=curr_row, column=c_idx)
            c.value = val
            c.font = data_font
            c.border = thin_border
            align = alignments.get(c_idx, "left") if alignments else "left"
            c.alignment = Alignment(horizontal=align, vertical="center")
            if align == "center":
                if str(val) in ["PASS", "Resolved", "Passed", "Zero (0)", "UCL", "LCL", "Target"]:
                    c.fill = light_green_fill
                    c.font = Font(name="Segoe UI", size=9, bold=True, color="375623")
                elif "Critical" in str(val) or "S1" in str(val):
                    c.fill = light_orange_fill
                    c.font = Font(name="Segoe UI", size=9, bold=True, color="C65911")
        curr_row += 1
    curr_row += 2

# =========================================================================
# PART 1: SEVEN BASIC QUALITY TOOLS (TRADITIONAL QC TOOLS)
# =========================================================================
add_section_header("PART 1: SEVEN BASIC QUALITY TOOLS (TRADITIONAL QC TOOLS)", section_fill_blue)

# 1. Check Sheet (Defect Data Collection)
cs_headers = ["Subsystem / Component", "Defect Type Checked", "Sprint 1", "Sprint 2", "Sprint 3", "STLC Final Audit", "Total Verified", "Defect Status"]
cs_data = [
    ("Backend Gateway (server.js)", "Auth Token / JWT Claims", 1, 0, 0, 1, 2, "Resolved (DEF-01)"),
    ("Real-Time Comms (services/)", "WebSocket Reconnect & Framing", 1, 1, 0, 0, 2, "Resolved (BUG-202)"),
    ("Testing Harness (suites/)", "Payload Schema Alignment", 0, 0, 1, 1, 2, "Resolved (DEF-02)"),
    ("Frontend UI (client/app/)", "RTL Alignment & Bundler Imports", 1, 0, 1, 1, 3, "Resolved (BUG-201/DEF-04)"),
    ("AI Service (models/)", "ISL Grammar & TSOV Rules", 0, 0, 0, 0, 0, "Zero (0)"),
    ("Computer Vision (images/)", "Landmark Tracking Occlusion", 0, 0, 0, 0, 0, "Zero (0)"),
    ("Database (database/)", "Mongoose Constraints & Enums", 0, 0, 0, 0, 0, "Zero (0)")
]
add_table(
    "1. Check Sheet — Defect Tally & Data Collection",
    "Application: Structured tally sheet tracking defect occurrences across development cycles and STLC phases",
    cs_headers, cs_data, alignments={3: "center", 4: "center", 5: "center", 6: "center", 7: "center", 8: "center"}
)

# 2. Histogram (Defect Distribution Analysis)
hist_headers = ["Defect Category / Domain", "Frequency (Count)", "Relative Frequency %", "Visual Bar Distribution", "Impact Assessment"]
hist_data = [
    ("Configuration & Build Dependencies", 2, "33.3%", "████████████████████ (33%)", "High (Build Blocking)"),
    ("Authentication & Session Tokens", 2, "33.3%", "████████████████████ (33%)", "High (Auth Middleware 401)"),
    ("Test Harness Payload Contracts", 1, "16.7%", "██████████ (17%)", "Medium (Contract Discrepancy)"),
    ("UI Localization & Formatting", 1, "16.7%", "██████████ (17%)", "Medium (Cosmetic Alignment)"),
    ("Algorithmic AI / CV Failures", 0, "0.0%", " (0%)", "Zero (Robust Math & Logic)"),
    ("Database Schema Corruption", 0, "0.0%", " (0%)", "Zero (Zero Data Drift)")
]
add_table(
    "2. Histogram — Defect Distribution Across Categories",
    "Application: Frequency distribution analyzing the clustering of software defects to identify vulnerable domains",
    hist_headers, hist_data, alignments={2: "center", 3: "center", 4: "left"}
)

# 3. Pareto Chart (80/20 Rule Analysis)
pareto_headers = ["Defect Category", "Defect Count", "Cumulative Count", "Category %", "Cumulative %", "80/20 Classification", "Action Priority"]
pareto_data = [
    ("Auth & Session Management", 2, 2, "33.3%", "33.3%", "Vital Few (80% Impact)", "P1 - Critical Priority"),
    ("Build & Package Dependencies", 2, 4, "33.3%", "66.7%", "Vital Few (80% Impact)", "P1 - Critical Priority"),
    ("API Payload Contracts", 1, 5, "16.7%", "83.3%", "Useful Many", "P2 - High Priority"),
    ("UI Localization / Styling", 1, 6, "16.7%", "100.0%", "Useful Many", "P3 - Medium Priority")
]
add_table(
    "3. Pareto Chart — 80/20 Rule Defect Prioritization",
    "Application: Focuses engineering effort on the vital few issues (Auth & Build) causing 66.7% of all recorded defects",
    pareto_headers, pareto_data, alignments={2: "center", 3: "center", 4: "center", 5: "center", 6: "center"}
)

# 4. Cause-and-Effect Diagram (Fishbone / Ishikawa)
ishikawa_headers = ["Fishbone Category (M's)", "Primary Root Cause Factor", "Secondary Factor", "Observed Codebase Defect", "Preventative Engineering Countermeasure"]
ishikawa_data = [
    ("Methods (Process)", "Missing JWT contract in guest spec", "Assumed guest token was opaque string", "DEF-01 (401 on /api/v1/auth/me)", "Enforce unified JWT claim schema across all user tiers"),
    ("Machines (Tech Stack)", "TypeScript 5.8+ compiler deprecation", "Bundler resolution mode change", "DEF-03 (baseUrl deprecated warning)", "Adopt modern tsconfig paths mapping format"),
    ("Materials (Dependencies)", "Vite build missing sub-dependency", "Calendar component imported uninstalled pkg", "DEF-04 (Vite react-day-picker missing)", "Automated package-lock lockfile audit before building"),
    ("Measurement (Testing)", "Test payload omitted optional-seeming field", "Backend schema enforced mandatory check", "DEF-02 (Register missing displayName)", "JSON Schema validation tests against live server controllers"),
    ("People (Team Skills)", "RTL localization nuance in Urdu layout", "Default flex layout flow LTR", "BUG-201 (RTL text misaligned)", "Implement standard CSS logical properties and dir='rtl' wrappers"),
    ("Environment (Infrastructure)", "Abrupt TCP socket teardown on drop", "Missing heartbeat ping interval", "BUG-202 (WebSocket reconnect delay)", "Exponential backoff reconnect with jitter & 30s ping/pong")
]
add_table(
    "4. Cause-and-Effect Diagram (Fishbone / Ishikawa) — Defect Root Cause Analysis",
    "Application: Systematic categorization of root causes across Process, Tech, Dependencies, Testing, People, and Environment",
    ishikawa_headers, ishikawa_data, alignments={1: "center"}
)

# 5. Scatter Diagram (Correlation Analysis)
scatter_headers = ["Testing Phase / Module", "Automated Assertions (X)", "Defects Discovered (Y)", "Defect Density (Y/X)", "Correlation Pattern & Insight"]
scatter_data = [
    ("Core Gateway (server.js)", 169, 1, 0.0059, "Low Density — High code maturity with comprehensive branching"),
    ("Testing Harness (suites/)", 41, 1, 0.0244, "Moderate Density — Integration contracts require rigorous sync"),
    ("Frontend Showcase (app/)", 35, 2, 0.0571, "Higher Density — Build/bundler resolution sensitivities"),
    ("AI Service (models/)", 5, 0, 0.0000, "Zero Density — Deterministic mathematical TSOV grammar rules"),
    ("Computer Vision (images/)", 3, 0, 0.0000, "Zero Density — Stable MediaPipe landmark geometric algorithms"),
    ("Microservice (services/)", 20, 1, 0.0500, "Moderate Density — Real-time asynchronous state transitions")
]
add_table(
    "5. Scatter Diagram — Test Volume vs. Defect Density Correlation",
    "Application: Correlates assertion volume against defect yield to discover testing blind spots and code stability",
    scatter_headers, scatter_data, alignments={2: "center", 3: "center", 4: "center"}
)

# 6. Control Chart (Statistical Process Control - SPC)
spc_headers = ["STLC Execution Milestone", "Daily Pass Rate %", "LCL (Lower Limit: 95%)", "Mean (Target: 98%)", "UCL (Upper Limit: 100%)", "Process State", "Out of Control?"]
spc_data = [
    ("Day 1: Baseline Architecture Smoke", "96.5%", "95.0%", "98.0%", "100.0%", "Within Control", "No"),
    ("Day 2: AI & CV Pytest Unit Suites", "97.8%", "95.0%", "98.0%", "100.0%", "Within Control", "No"),
    ("Day 3: Core Gateway Integration Run", "95.8%", "95.0%", "98.0%", "100.0%", "Within Control (Pre-DEF-01)", "No"),
    ("Day 4: Defect Rectification & Patching", "99.2%", "95.0%", "98.0%", "100.0%", "Shift Toward Target", "No"),
    ("Day 5: 19 Standalone Category Suites", "100.0%", "95.0%", "98.0%", "100.0%", "At Upper Control Limit (UCL)", "No"),
    ("Day 6: Final Quality Audit (50 Tests)", "100.0%", "95.0%", "98.0%", "100.0%", "Stable Zero-Defect State", "No")
]
add_table(
    "6. Control Chart (SPC) — Testing Process Stability & Pass Rate Trends",
    "Application: Monitors daily test pass rates between Lower Control Limit (95%) and Upper Control Limit (100%)",
    spc_headers, spc_data, alignments={2: "center", 3: "center", 4: "center", 5: "center", 6: "center", 7: "center"}
)

# 7. Flow Chart (STLC Testing Workflow)
flow_headers = ["STLC Step", "Phase Node", "Activity Description", "Decision / Gate Condition", "Next Step / Action on Failure"]
flow_data = [
    ("Step 1", "[START] Phase 1", "Inspect entire repository, manifests, and documentation", "Are all requirements traceable?", "Yes -> Proceed | No -> Update RTM"),
    ("Step 2", "Phase 2 Planning", "Formulate Master Test Plan, SLAs, risk matrix", "Are entry criteria satisfied?", "Yes -> Proceed | No -> Environment Setup"),
    ("Step 3", "Phase 3 Design", "Develop positive, negative, boundary, and AI suites", "Do test suites cover all modules?", "Yes -> Proceed | No -> Add Scenarios"),
    ("Step 4", "Phase 4 Environment", "Validate Node, Python, and execute smoke checks", "Did baseline smoke tests pass (8/8)?", "Yes -> Proceed | No -> Fix Startup Blockers"),
    ("Step 5", "Phase 5 Execution", "Execute Functional, Non-Functional, Security & SAST", "Were any defects uncovered?", "Yes -> Log DEF & Patch | No -> Phase 6"),
    ("Step 6", "Phase 5 Retest", "Implement minimal fixes (DEF-01) & regression suite", "Did regression tests pass 100%?", "Yes -> Proceed | No -> Root Cause Debug"),
    ("Step 7", "Phase 6 Closure", "Compile closure report, metrics, and governance KPIs", "Zero known unresolved defects?", "Yes -> APPROVED FOR RELEASE | No -> Block")
]
add_table(
    "7. Flow Chart — End-to-End Software Testing Life Cycle (STLC) Workflow",
    "Application: Structured sequential workflow with decision gates governing progression from Inception to Release",
    flow_headers, flow_data, alignments={1: "center", 2: "center"}
)

# =========================================================================
# PART 2: SEVEN NEW QUALITY MANAGEMENT TOOLS
# =========================================================================
add_section_header("PART 2: SEVEN NEW QUALITY MANAGEMENT TOOLS (PLANNING & GOVERNANCE)", section_fill_green)

# 1. Affinity Diagram (Affinity Grouping)
aff_headers = ["Cluster Header (Theme)", "Related Quality Issues & Observations", "Root Affinity", "Engineering Solution", "Owner"]
aff_data = [
    ("Cluster A: Token & Security Hygiene", "DEF-01 (Guest token format), Production JWT secret guard, Zero hardcoded credentials", "Cryptographic & Identity Governance", "Standardized signed JWT tokens with runtime exit guards", "Member 1 (Technical Lead)"),
    ("Cluster B: Modern Build & Tooling", "DEF-03 (TS baseUrl deprecation), DEF-04 (Vite react-day-picker missing import)", "Bundler & Compiler Configuration", "Clean package dependencies and modern tsconfig paths", "Member 2 (Development Engineer)"),
    ("Cluster C: API & Event Contracts", "DEF-02 (Registration displayName missing), WebSocket conversation:join payload", "Schema Contract Rigidity", "Strict schema adherence in test fixtures & live controllers", "Member 3 (Automation Engineer)"),
    ("Cluster D: Accessibility & Resilience", "BUG-201 (Urdu RTL text), BUG-202 (WebSocket reconnect delay), ISL text gloss transcripts", "User Experience & Fault Tolerance", "Exponential backoff reconnect & semantic accessibility wrappers", "Member 4 (Quality Engineer)")
]
add_table(
    "1. Affinity Diagram — Grouping Similar Quality Issues into Thematic Clusters",
    "Application: Organizes disparate defects and governance findings into natural conceptual clusters for strategic resolution",
    aff_headers, aff_data, header_fill=header_fill_slate
)

# 2. Relations Diagram (Interrelationship Digraph)
rel_headers = ["Problem Node", "Influences (Causes)", "Influenced By (Driven By)", "Arrow Direction (Out / In)", "Driver vs. Outcome Classification"]
rel_data = [
    ("Discrepant Guest Token Format", "401 Unauthorized in Auth Middleware", "Unclear Guest API Specification", "Out: 2 / In: 1", "Key Driver (Root Cause of Auth Failures)"),
    ("Downstream Endpoint Rejection", "Broken User Experience on Me Route", "Discrepant Guest Token Format", "Out: 1 / In: 2", "Intermediary Effect"),
    ("Bundler Package Resolution Failure", "Rolldown Build Crash in Calendar Component", "Missing Package in package.json", "Out: 2 / In: 1", "Key Driver (Root Cause of Build Failures)"),
    ("Unexercised Test Suite Assertions", "Delayed Defect Discovery", "Generic Test Suites lacking Boundary Scenarios", "Out: 2 / In: 1", "Key Driver (Root Cause of Quality Blind Spots)")
]
add_table(
    "2. Relations Diagram (Interrelationship Digraph) — Cause-and-Effect Networks",
    "Application: Maps multidirectional logical links between software problems to distinguish root drivers from symptom outcomes",
    rel_headers, rel_data, header_fill=header_fill_slate, alignments={4: "center", 5: "center"}
)

# 3. Tree Diagram (Functional Decomposition)
tree_headers = ["System Capability (L1)", "Feature Module (L2)", "Test Scenario (L3)", "Executable Script (L4)", "Verification Assertion"]
tree_data = [
    ("Hastivo Platform", "User Authentication", "Guest Token Issuance", "01_unit_test.js / TC-AUTH-01", "Returns signed JWT containing guest claims"),
    ("Hastivo Platform", "User Authentication", "Citizen Registration", "02_integration_test.js / TC-AUTH-03", "Creates user and persists in database"),
    ("Hastivo Platform", "Content Moderation", "Sentiment Analysis", "01_unit_test.js / TC-MOD-01", "Flags harsh speech & allows positive words"),
    ("Hastivo Platform", "Real-Time Comms", "Duplex WebSocket Room", "test_ws_duplex.js / TC-WS-01..04", "Relays speech-to-sign events across room peers"),
    ("Hastivo Platform", "AI Engine", "Text-to-Sign Parsing", "test_ai_translation.py / TC-TRN-01", "Parses text into ISL TSOV ordered glosses"),
    ("Hastivo Platform", "Computer Vision", "Hand Gesture Tracking", "test_cv_gestures.py / TC-VIS-01..02", "Calculates 21 landmarks & classifies gestures")
]
add_table(
    "3. Tree Diagram — Systematic Functional Decomposition",
    "Application: Hierarchical decomposition breaking high-level platform capabilities down into executable automated test scripts",
    tree_headers, tree_data, header_fill=header_fill_slate
)

# 4. Matrix Diagram (L-Shaped Responsibility & Test Level Matrix)
mat_headers = ["Hastivo Subsystem", "Unit Testing", "Integration Testing", "System Testing", "Security Testing", "Performance Testing", "Responsible Team Member"]
mat_data = [
    ("Core Gateway (server.js)", "● Strong", "● Strong", "● Strong", "● Strong", "● Strong", "Member 1 (Technical Lead)"),
    ("Real-Time Comms (services/)", "● Strong", "● Strong", "● Strong", "○ Medium", "● Strong", "Member 1 (Technical Lead)"),
    ("Frontend UI / Canvas (client/app)", "○ Medium", "● Strong", "● Strong", "○ Medium", "○ Medium", "Member 2 (Development Engineer)"),
    ("AI Service (models/)", "● Strong", "● Strong", "○ Medium", "○ Medium", "● Strong", "Member 2 (Development Engineer)"),
    ("Computer Vision (images/)", "● Strong", "● Strong", "○ Medium", "○ Medium", "● Strong", "Member 2 (Development Engineer)"),
    ("Automation Framework (suites/)", "● Strong", "● Strong", "● Strong", "● Strong", "● Strong", "Member 3 (Automation Engineer)"),
    ("QA Quality Governance (audit/)", "● Strong", "● Strong", "● Strong", "● Strong", "● Strong", "Member 4 (Quality Engineer)")
]
add_table(
    "4. Matrix Diagram — Subsystem vs. Testing Level & Ownership Matrix",
    "Application: L-shaped matrix mapping project subsystems against testing disciplines and 4-member team ownership (● Strong, ○ Medium)",
    mat_headers, mat_data, header_fill=header_fill_slate, alignments={2: "center", 3: "center", 4: "center", 5: "center", 6: "center"}
)

# 5. Matrix Data Analysis (Numerical Evaluation & Risk Prioritization)
mda_headers = ["Evaluation Factor", "Defect Probability (1-5)", "Business Impact (1-5)", "Detection Difficulty (1-5)", "Risk Priority Number (RPN)", "Mitigation Strategy"]
mda_data = [
    ("Auth Middleware Token Rejection", 4, 5, 3, 60, "Automate unit tests for token signing and decoding in CI"),
    ("Bundler Dependency Missing", 3, 4, 2, 24, "Package audit script verifying all imported packages exist in package.json"),
    ("WebSocket Connection Drop", 3, 4, 3, 36, "Heartbeat ping/pong with automated reconnect retry logic"),
    ("Toxic Content Bypass", 2, 4, 3, 24, "Dual-engine fallback moderation (local keywords + Gemini API)"),
    ("Landmark Occlusion in Low Light", 2, 3, 4, 24, "Noise-jitter tolerance testing and safe boundary fallback dictionaries")
]
add_table(
    "5. Matrix Data Analysis — Numerical Risk Priority Number (RPN) Assessment",
    "Application: Quantitative analysis ranking software failure modes by Severity, Occurrence, and Detection (RPN = P × I × D)",
    mda_headers, mda_data, header_fill=header_fill_slate, alignments={2: "center", 3: "center", 4: "center", 5: "center"}
)

# 6. Process Decision Program Chart (PDPC - Risk & Contingency Planning)
pdpc_headers = ["Testing Phase Activity", "Potential Risk / Obstacle", "Level 1 Impact", "Contingency Action / Countermeasure", "Fallback Plan (Plan B)"]
pdpc_data = [
    ("Live Network Test Execution", "Port 5000 / 5002 port collision or occupied", "Tests fail with EADDRINUSE", "Self-contained background server spawn with dynamic port probing", "Fall back to in-process supertest / sandbox runner"),
    ("Third-Party Brevo / Firebase Calls", "API rate limits or invalid cloud credentials", "Tests fail or hang indefinitely", "Isolated test mocking with fallback network bypass", "Verify internal dispatch logic with offline stub fixtures"),
    ("High Concurrency Load Testing", "Socket starvation or heap exhaustion", "Process crash during 100 requests", "Batch size throttling with small delay increments", "Profile heap memory before/after and enforce gc bounds"),
    ("Python AI Subprocess Invocations", "Python interpreter missing or slow launch", "Test timeout after 5,000ms", "Verify python executable in PATH and optimize import caching", "Execute Python test suites natively via unittest / pytest")
]
add_table(
    "6. Process Decision Program Chart (PDPC) — Contingency Planning & Risk Trees",
    "Application: Anticipates testing execution bottlenecks and outlines structured contingency plans and Plan-B countermeasures",
    pdpc_headers, pdpc_data, header_fill=header_fill_slate
)

# 7. Activity Network Diagram (Critical Path Method - CPM)
pert_headers = ["Activity ID", "STLC Activity Description", "Predecessor", "Duration (Est)", "Early Start (ES)", "Early Finish (EF)", "Critical Path?"]
pert_data = [
    ("ACT-01", "Repository Inspection & Requirements Traceability (Phase 1)", "None", "1 Day", "Day 1", "Day 1", "YES [Critical]"),
    ("ACT-02", "Master Test Planning & Risk Assessment (Phase 2)", "ACT-01", "1 Day", "Day 2", "Day 2", "YES [Critical]"),
    ("ACT-03", "Test Case Catalog & Script Development (Phase 3)", "ACT-02", "2 Days", "Day 3", "Day 4", "YES [Critical]"),
    ("ACT-04", "Test Environment Setup & Smoke Validation (Phase 4)", "ACT-02", "1 Day", "Day 3", "Day 3", "NO (Float = 1 Day)"),
    ("ACT-05", "Automated Test Execution Across 19 Scripts (Phase 5)", "ACT-03, ACT-04", "1 Day", "Day 5", "Day 5", "YES [Critical]"),
    ("ACT-06", "Defect Logging, Root-Cause Patching & Regression", "ACT-05", "1 Day", "Day 6", "Day 6", "YES [Critical]"),
    ("ACT-07", "Final Quality Audit, Deliverables & Release Sign-off", "ACT-06", "1 Day", "Day 7", "Day 7", "YES [Critical]")
]
add_table(
    "7. Activity Network Diagram (PERT / CPM) — Critical Path & Dependency Planning",
    "Application: Precedence diagram establishing critical path (ACT-01 -> ACT-02 -> ACT-03 -> ACT-05 -> ACT-06 -> ACT-07 = 7 Days)",
    pert_headers, pert_data, header_fill=header_fill_slate, alignments={1: "center", 3: "center", 4: "center", 5: "center", 6: "center", 7: "center"}
)

# Auto-adjust column widths
for col in ws.columns:
    max_len = max(len(str(cell.value or '')) for cell in col)
    col_letter = get_column_letter(col[0].column)
    ws.column_dimensions[col_letter].width = min(max(max_len + 3, 14), 52)

ws.column_dimensions['A'].width = 32
ws.column_dimensions['B'].width = 42
ws.column_dimensions['C'].width = 30
ws.column_dimensions['D'].width = 38
ws.column_dimensions['E'].width = 42

wb.save(EXCEL_PATH)
print("Successfully created 'Quality Tools & Visualizations' sheet with all 14 tools!")
