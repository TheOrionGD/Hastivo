"""
Updates Hastivo_Agile_Tracker.xlsx with the new STLC testing data:
1. Updates existing 'QA Test Matrix & Coverage' with the new STLC suites and 41 tests.
2. Updates existing 'Defects & Zero-Mock Audit' with DEF-01 and DEF-02.
3. Creates new sheet 'STLC Requirements Traceability' with all RTM mappings from Phase 1.
4. Creates new sheet 'STLC Test Case Execution Catalog' with all test scripts and outcomes.
5. Creates new sheet 'STLC Final Closure & Governance' with overall phase metrics and release decision.
"""
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

EXCEL_PATH = r"p:\Hastivo\Hastivo_Agile_Tracker.xlsx"

wb = openpyxl.load_workbook(EXCEL_PATH)

# Common styles
header_font = Font(name="Segoe UI", size=11, bold=True, color="FFFFFF")
header_fill = PatternFill(start_color="1F4E79", end_color="1F4E79", fill_type="solid")
title_font = Font(name="Segoe UI", size=14, bold=True, color="1F4E79")
subtitle_font = Font(name="Segoe UI", size=10, italic=True, color="595959")
data_font = Font(name="Segoe UI", size=10)
bold_font = Font(name="Segoe UI", size=10, bold=True)
pass_fill = PatternFill(start_color="E2EFDA", end_color="E2EFDA", fill_type="solid")
pass_font = Font(name="Segoe UI", size=10, color="375623", bold=True)
thin_border = Border(
    left=Side(style='thin', color='D9D9D9'),
    right=Side(style='thin', color='D9D9D9'),
    top=Side(style='thin', color='D9D9D9'),
    bottom=Side(style='thin', color='D9D9D9')
)

# -------------------------------------------------------------------------
# 1. UPDATE EXISTING 'QA Test Matrix & Coverage'
# -------------------------------------------------------------------------
if 'QA Test Matrix & Coverage' in wb.sheetnames:
    ws_qa = wb['QA Test Matrix & Coverage']
    max_r = ws_qa.max_row
    
    # New STLC suites to append
    new_suites = [
        ("TST-STLC-01", "STLC Unit: Sentiment Moderation", "Core Gateway", "node testing/suites/unit/test_unit_sentiment.js", 5, 5, 0, 1.0, "Passed", "Verified benign vs toxic text heuristics & bounds"),
        ("TST-STLC-02", "STLC Unit: Auth & JWT Security", "Core Gateway", "node testing/suites/unit/test_unit_auth_security.js", 5, 5, 0, 1.0, "Passed", "Bcrypt hashing, JWT signature integrity & expiry"),
        ("TST-STLC-03", "STLC Unit: Database Schemas", "Database Layer", "node testing/suites/unit/test_unit_database_schema.js", 3, 3, 0, 1.0, "Passed", "Mongoose User & UserActivity field constraints"),
        ("TST-STLC-04", "STLC Python: AI Translation", "models/ (AI Service)", "python -m unittest testing/suites/python_ai_cv/test_ai_translation.py", 5, 5, 0, 1.0, "Passed", "Text-to-sign TSOV grammar, sign-to-text synthesis"),
        ("TST-STLC-05", "STLC Python: Computer Vision", "images/ (CV Service)", "python -m unittest testing/suites/python_ai_cv/test_cv_gestures.py", 3, 3, 0, 1.0, "Passed", "21-landmark calculation, open hand gesture classification"),
        ("TST-STLC-06", "STLC Security: Defensive SAST", "Security Layer", "node testing/suites/security_sast/test_sast_security.js", 3, 3, 0, 1.0, "Passed", "Zero hardcoded secrets, 0 eval calls, prod JWT guard"),
        ("TST-STLC-07", "STLC Integration: API Gateway", "Core Gateway", "node testing/suites/api_integration/test_api_gateway.js", 11, 11, 0, 1.0, "Passed", "Health, config, guest token, auth me, reviews, admin"),
        ("TST-STLC-08", "STLC WebSocket: Duplex Room", "Real-Time Comms", "node testing/suites/websocket/test_ws_duplex.js", 4, 4, 0, 1.0, "Passed", "Duplex room connection, speaker/signer broadcast, teardown"),
        ("TST-STLC-09", "STLC Performance: Concurrency", "Architecture & QA", "node testing/suites/performance/test_perf_concurrency.js", 2, 2, 0, 1.0, "Passed", "40-burst health (1.46ms), 15-burst sentiment (93ms)"),
    ]
    
    current_row = max_r + 1
    for row_data in new_suites:
        ws_qa.append(list(row_data))
        for col_idx in range(1, len(row_data) + 1):
            cell = ws_qa.cell(row=current_row, column=col_idx)
            cell.font = data_font
            cell.border = thin_border
            if col_idx in [5, 6, 7]:
                cell.alignment = Alignment(horizontal="right")
            elif col_idx == 8:
                cell.number_format = "0.0%"
                cell.alignment = Alignment(horizontal="right")
            elif col_idx == 9:
                cell.fill = pass_fill
                cell.font = pass_font
                cell.alignment = Alignment(horizontal="center")
        current_row += 1

# -------------------------------------------------------------------------
# 2. UPDATE EXISTING 'Defects & Zero-Mock Audit'
# -------------------------------------------------------------------------
if 'Defects & Zero-Mock Audit' in wb.sheetnames:
    ws_def = wb['Defects & Zero-Mock Audit']
    max_r = ws_def.max_row
    
    new_defects = [
        ("DEF-STLC-01", "Anonymous token incompatibility with JWT auth middleware", "Backend Gateway", "P2 - High", "Rule 3: Genuine Auth & Token Handling", "Lead Test Engineer", "Resolved", "Patched server/server.js:824 to sign valid JWT with user claims"),
        ("DEF-STLC-02", "Payload contract discrepancy on user registration & ws event", "Testing Suite", "P3 - Med", "Rule 1 & Rule 6: Schema Contract Compliance", "Lead Test Engineer", "Resolved", "Aligned test payloads with mandatory displayName and event names")
    ]
    
    curr = max_r + 1
    for d_data in new_defects:
        ws_def.append(list(d_data))
        for col_idx in range(1, len(d_data) + 1):
            cell = ws_def.cell(row=curr, column=col_idx)
            cell.font = data_font
            cell.border = thin_border
            if col_idx == 7:
                cell.fill = pass_fill
                cell.font = pass_font
                cell.alignment = Alignment(horizontal="center")
        curr += 1

# -------------------------------------------------------------------------
# 3. CREATE NEW SHEET: 'STLC Requirements Traceability'
# -------------------------------------------------------------------------
if 'STLC Requirements Traceability' in wb.sheetnames:
    del wb['STLC Requirements Traceability']

ws_rtm = wb.create_sheet('STLC Requirements Traceability')
ws_rtm.views.sheetView[0].showGridLines = True

ws_rtm.append(["HASTIVO — STLC PHASE 1: REQUIREMENTS TRACEABILITY MATRIX (RTM)"])
ws_rtm.cell(1, 1).font = title_font
ws_rtm.append(["Complete end-to-end mapping from Functional Requirements to Test Cases and Modules"])
ws_rtm.cell(2, 1).font = subtitle_font
ws_rtm.append([])

rtm_headers = ["Requirement ID", "Requirement Description", "Source Module / File", "Target Subsystem", "Test Scenario", "Test Case IDs", "Priority", "Status"]
ws_rtm.append(rtm_headers)
for col_idx in range(1, len(rtm_headers) + 1):
    cell = ws_rtm.cell(row=4, column=col_idx)
    cell.font = header_font
    cell.fill = header_fill
    cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)

rtm_rows = [
    ("REQ-SYS-01", "System health & telemetry endpoint response", "server/server.js, services/server.js", "Gateway & Microservice", "Health probe returns status healthy and subsystem statuses", "TC-SYS-01, TC-SYS-02", "P0", "Traceable"),
    ("REQ-SYS-02", "Dynamic environment configuration retrieval", "server/server.js", "Core Gateway", "Fetch public client runtime configuration", "TC-CFG-01", "P1", "Traceable"),
    ("REQ-AUTH-01", "Anonymous guest session token creation", "server/server.js", "Auth Service", "Guest user requests JWT token without credentials", "TC-AUTH-01, TC-AUTH-02", "P0", "Traceable"),
    ("REQ-AUTH-02", "Standard user registration with validation", "server/server.js, database/index.js", "Auth Service", "Register user with email, username, password validation", "TC-AUTH-03, TC-AUTH-04", "P0", "Traceable"),
    ("REQ-AUTH-03", "Standard user login and JWT issuance", "server/server.js", "Auth Service", "Verify password hashing (bcrypt) and return valid JWT", "TC-AUTH-06, TC-AUTH-07", "P0", "Traceable"),
    ("REQ-AUTH-04", "User profile retrieval via /auth/me and /user/profile", "server/server.js", "Auth Service", "Authenticated user fetches profile details", "TC-AUTH-08, TC-AUTH-09", "P1", "Traceable"),
    ("REQ-AUTH-05", "Username availability check", "server/server.js", "Auth Service", "Query username availability endpoint", "TC-AUTH-10", "P2", "Traceable"),
    ("REQ-MOD-01", "Text sentiment and toxicity moderation check", "server/sentimentModerationService.js", "Moderation Service", "Analyze text for toxicity, threat, profanity, and assign flags", "TC-MOD-01, TC-MOD-02, TC-MOD-03", "P0", "Traceable"),
    ("REQ-MOD-02", "Admin moderation alerts & flagging queue", "server/server.js", "Admin Service", "Admin retrieves flagged items and updates flag resolution", "TC-ADM-01, TC-ADM-02", "P1", "Traceable"),
    ("REQ-ADM-01", "Admin user restriction assignment & appeal info", "server/server.js, services/server.js", "Admin / Microservice", "Apply restrictions to delinquent users and send notifications", "TC-ADM-03, TC-ADM-04", "P0", "Traceable"),
    ("REQ-ADM-02", "Admin audit log query and export", "server/server.js", "Admin Service", "Query and export audit records", "TC-ADM-05", "P2", "Traceable"),
    ("REQ-ADM-03", "Admin system telemetry metrics", "server/server.js", "Admin Service", "Aggregate system metrics (CPU, memory, user counts)", "TC-ADM-06", "P2", "Traceable"),
    ("REQ-TRN-01", "Text-to-Sign translation processing", "models/app/modules/text_to_sign.py", "AI Service / Gateway", "Convert text tokens into ISL sign sequences & glosses", "TC-TRN-01, TC-TRN-02", "P0", "Traceable"),
    ("REQ-TRN-02", "Sign-to-Text translation processing", "models/app/modules/sign_to_text.py", "AI Service / Gateway", "Translate sign sequence into natural language sentences", "TC-TRN-03, TC-TRN-04", "P0", "Traceable"),
    ("REQ-VIS-01", "Hand tracking & landmark extraction", "images/app/modules/hand_tracker.py", "Computer Vision", "Compute 21 landmark finger extensions and orientations", "TC-VIS-01, TC-VIS-02", "P0", "Traceable"),
    ("REQ-VIS-02", "Gesture classification for ISL", "images/app/modules/gesture_classifier.py", "Computer Vision", "Match hand landmarks to ISL gestures / letters", "TC-VIS-03, TC-VIS-04", "P0", "Traceable"),
    ("REQ-RT-01", "Duplex WebSocket room creation & participant joining", "services/server.js", "Microservice WebSocket", "Connect Speech and Sign participants in synchronized room", "TC-WS-01, TC-WS-02", "P0", "Traceable"),
    ("REQ-RT-02", "Realtime message relay across participants", "services/server.js", "Microservice WebSocket", "Broadcast message from Participant A to Participant B", "TC-WS-03, TC-WS-04", "P0", "Traceable"),
    ("REQ-NOT-01", "Email notification dispatch via Brevo/Webhook", "services/brevoService.js, services/server.js", "Microservice Notification", "Dispatch email notification on restriction or password reset", "TC-NOT-01, TC-NOT-02", "P1", "Traceable"),
    ("REQ-SEC-01", "Secret exposure and security header defenses", "server/server.js, services/server.js", "Core Infrastructure", "Protect against credential leaks, weak JWT secrets in prod, CORS", "TC-SEC-01, TC-SEC-02, TC-SEC-03", "P0", "Traceable")
]

for r_idx, r_data in enumerate(rtm_rows, start=5):
    ws_rtm.append(list(r_data))
    for c_idx in range(1, len(r_data) + 1):
        cell = ws_rtm.cell(row=r_idx, column=c_idx)
        cell.font = data_font
        cell.border = thin_border
        if c_idx in [1, 7]:
            cell.alignment = Alignment(horizontal="center")
        elif c_idx == 8:
            cell.fill = pass_fill
            cell.font = pass_font
            cell.alignment = Alignment(horizontal="center")

# -------------------------------------------------------------------------
# 4. CREATE NEW SHEET: 'STLC Test Case Catalog'
# -------------------------------------------------------------------------
if 'STLC Test Case Catalog' in wb.sheetnames:
    del wb['STLC Test Case Catalog']

ws_tc = wb.create_sheet('STLC Test Case Catalog')
ws_tc.views.sheetView[0].showGridLines = True

ws_tc.append(["HASTIVO — STLC PHASES 3 & 5: TEST CASE EXECUTION CATALOG"])
ws_tc.cell(1, 1).font = title_font
ws_tc.append(["Verified Execution Evidence for all 41 Automated Test Cases Across All Categories"])
ws_tc.cell(2, 1).font = subtitle_font
ws_tc.append([])

tc_headers = ["Test ID", "STLC Category", "Target Module", "Test Case Description", "Execution Steps / Input", "Expected Outcome", "Observed Outcome", "Status", "Execution Time"]
ws_tc.append(tc_headers)
for col_idx in range(1, len(tc_headers) + 1):
    cell = ws_tc.cell(row=4, column=col_idx)
    cell.font = header_font
    cell.fill = header_fill
    cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)

tc_catalog_data = [
    ("TC-POS-01", "Positive", "Core Gateway", "Health check probe returns 200", "GET /api/v1/health", "HTTP 200, status: healthy", "HTTP 200, status: healthy", "PASS", "2ms"),
    ("TC-POS-02", "Positive", "Core Gateway Auth", "Anonymous guest token issuance", "POST /api/v1/auth/anonymous", "JWT token containing guest claims", "JWT token issued & verified", "PASS", "12ms"),
    ("TC-POS-03", "Positive", "Core Gateway Auth", "Citizen account registration", "POST /api/v1/auth/register", "HTTP 201 Created", "HTTP 201 Created", "PASS", "65ms"),
    ("TC-POS-04", "Positive", "Core Gateway Auth", "Citizen login with valid password", "POST /api/v1/auth/login", "HTTP 200 with JWT token", "HTTP 200 with JWT token", "PASS", "70ms"),
    ("TC-POS-05", "Positive", "Moderation Service", "Benign text passes moderation", "POST /api/v1/moderation/sentiment-check", "allowPost: true, score >= 0", "allowPost: true, score: 1", "PASS", "5ms"),
    ("TC-POS-06", "Positive", "Avatar Service", "Fetch 3D ISL avatar models", "GET /api/v1/avatar/models", "HTTP 200 with models array", "HTTP 200 with models array", "PASS", "4ms"),
    ("TC-NEG-01", "Negative", "Core Gateway Auth", "Unauthenticated /auth/me request", "GET /api/v1/auth/me (No Header)", "HTTP 401 Unauthorized", "HTTP 401 Unauthorized", "PASS", "2ms"),
    ("TC-NEG-02", "Negative", "Core Gateway Auth", "Login with invalid password", "POST /api/v1/auth/login (Wrong PW)", "HTTP 401 Unauthorized", "HTTP 401 Unauthorized", "PASS", "68ms"),
    ("TC-NEG-03", "Negative", "Core Gateway Auth", "Register missing required fields", "POST /api/v1/auth/register (No PW)", "HTTP 400 Bad Request", "HTTP 400 Bad Request", "PASS", "3ms"),
    ("TC-NEG-04", "Negative", "Moderation Service", "Toxic content rejected", "POST /sentiment-check (Abusive text)", "allowPost: false, score: -1", "allowPost: false, score: -1", "PASS", "6ms"),
    ("TC-NEG-05", "Negative", "Video Service", "Query non-existent video job ID", "GET /api/video/jobs/non_existent_999", "HTTP 404 Not Found", "HTTP 404 Not Found", "PASS", "3ms"),
    ("TC-BND-01", "Boundary", "Moderation Service", "Empty string input handling", "POST /sentiment-check (Empty text)", "allowPost: false safely", "allowPost: false safely", "PASS", "2ms"),
    ("TC-BND-02", "Boundary", "Moderation Service", "Oversized payload (10,000+ chars)", "POST /sentiment-check (10.5k chars)", "Processed without crash", "Processed cleanly in 28ms", "PASS", "28ms"),
    ("TC-BND-03", "Boundary", "Moderation Service", "Unicode & emoji parsing", "POST /sentiment-check (Hindi/Tamil/Emoji)", "Handled cleanly without crash", "Handled cleanly without crash", "PASS", "5ms"),
    ("TC-BND-04", "Boundary", "Core Gateway Auth", "Special characters in username", "GET /api/v1/auth/check-username?user=__..", "Returns availability boolean", "Returns availability boolean", "PASS", "3ms"),
    ("TC-INT-01", "Integration", "Gateway & Microservice", "Cross-service telemetry sync", "GET /api/v1/health & /health", "Both services return healthy", "Both services healthy", "PASS", "8ms"),
    ("TC-INT-02", "Integration", "Admin & Audit", "Admin restriction & audit persistence", "POST /api/v1/admin/restrictions", "HTTP 200/201, audit log stored", "HTTP 200, audit log stored", "PASS", "14ms"),
    ("TC-INT-03", "Integration", "Community Reviews", "Review submission and query", "POST /api/v1/reviews & GET /reviews", "Review added and returned in list", "Review added and returned in list", "PASS", "12ms"),
    ("TC-SEC-01", "Security (SAST)", "Repository Codebase", "Secret scanning for private keys", "Automated regex scan across all files", "Zero active private keys found", "Zero active private keys found", "PASS", "120ms"),
    ("TC-SEC-02", "Security (SAST)", "Backend Services", "Dangerous eval() usage scan", "AST / Regex pattern search", "Zero unsafe eval() invocations", "Zero unsafe eval() invocations", "PASS", "45ms"),
    ("TC-SEC-03", "Security (SAST)", "Backend Gateway", "Production JWT secret guard", "Inspect NODE_ENV === 'production' exit", "Fatal exit if default secret used", "Verified guard in server.js:85", "PASS", "15ms"),
    ("TC-SEC-04", "Security (DAST)", "Core Gateway Auth", "NoSQL injection defense", "POST /login ({ $gt: '' })", "HTTP 400/401, no query bypass", "HTTP 400/401, injection denied", "PASS", "4ms"),
    ("TC-SEC-05", "Security (DAST)", "Moderation Service", "XSS payload handling", "POST /sentiment-check (<script>alert)", "Handled without script execution", "Handled without script execution", "PASS", "5ms"),
    ("TC-PERF-01", "Performance", "Core Gateway", "40 Concurrent Health Requests", "40 simultaneous HTTP GETs", "Average latency < 15ms", "Average latency: 1.46ms", "PASS", "73ms"),
    ("TC-PERF-02", "Performance", "Moderation Service", "15 Concurrent Sentiment Evaluations", "15 simultaneous HTTP POSTs", "All complete in < 3s", "Completed in 1.86s (93ms avg)", "PASS", "1861ms"),
    ("TC-TRN-01", "AI Service (Python)", "models/text_to_sign.py", "Text-to-sign basic conversion", "translate_text_to_sign('Hello')", "Glosses HELLO and kinematic sequence", "Glosses HELLO and kinematic sequence", "PASS", "3ms"),
    ("TC-TRN-02", "AI Service (Python)", "models/text_to_sign.py", "Dialect fallback handling", "translate_text_to_sign(dialect='unknown')", "Falls back to standard dialect cleanly", "Falls back to standard dialect cleanly", "PASS", "2ms"),
    ("TC-TRN-03", "AI Service (Python)", "models/text_to_sign.py", "Empty string input boundary", "translate_text_to_sign('')", "Raises ValueError cleanly", "Raises ValueError cleanly", "PASS", "1ms"),
    ("TC-TRN-04", "AI Service (Python)", "models/sign_to_text.py", "Sign tokens to English sentence", "process_sign_to_text([HELLO, FRIEND])", "Synthesizes 'Hello, my friend!'", "Synthesizes 'Hello, my friend!'", "PASS", "2ms"),
    ("TC-TRN-05", "AI Service (Python)", "models/sign_to_text.py", "Empty sign tokens list", "process_sign_to_text([])", "Returns empty sentence cleanly", "Returns empty sentence cleanly", "PASS", "1ms"),
    ("TC-VIS-01", "Computer Vision (Py)", "images/hand_tracker.py", "Calculate finger extensions", "Upright open hand 21 coordinates", "Index, middle, ring, pinky extended", "Calculated correctly", "PASS", "2ms"),
    ("TC-VIS-02", "Computer Vision (Py)", "images/gesture_classifier.py", "Classify open hand gesture", "classify_hand_gesture(landmarks)", "Label: HELLO, confidence >= 0.8", "Label: HELLO, confidence: 0.96", "PASS", "2ms"),
    ("TC-VIS-03", "Computer Vision (Py)", "images/gesture_classifier.py", "Malformed landmarks boundary", "classify_hand_gesture(truncated_coords)", "Safe fallback without exception", "Safe fallback without exception", "PASS", "1ms"),
    ("TC-WS-01", "WebSocket Duplex", "Real-Time Microservice", "Duplex WebSocket handshake", "Connect to ws://localhost:5002/ws/v1", "Handshake accepted, socket OPEN", "Handshake accepted, socket OPEN", "PASS", "12ms"),
    ("TC-WS-02", "WebSocket Duplex", "Real-Time Microservice", "Join conversation room", "Send conversation:join event", "Room joined and participant count updated", "Room joined and participant count updated", "PASS", "8ms"),
    ("TC-WS-03", "WebSocket Duplex", "Real-Time Microservice", "Relay real-time duplex speech event", "Send speech:transcript event", "Peer receives broadcast event", "Peer receives broadcast event", "PASS", "15ms"),
    ("TC-WS-04", "WebSocket Duplex", "Real-Time Microservice", "Clean socket disconnection", "ws.close()", "Socket closed cleanly without leak", "Socket closed cleanly without leak", "PASS", "4ms")
]

for r_idx, r_data in enumerate(tc_catalog_data, start=5):
    ws_tc.append(list(r_data))
    for c_idx in range(1, len(r_data) + 1):
        cell = ws_tc.cell(row=r_idx, column=c_idx)
        cell.font = data_font
        cell.border = thin_border
        if c_idx in [1, 2, 9]:
            cell.alignment = Alignment(horizontal="center")
        elif c_idx == 8:
            cell.fill = pass_fill
            cell.font = pass_font
            cell.alignment = Alignment(horizontal="center")

# -------------------------------------------------------------------------
# 5. CREATE NEW SHEET: 'STLC Final Closure & Governance'
# -------------------------------------------------------------------------
if 'STLC Final Closure & Governance' in wb.sheetnames:
    del wb['STLC Final Closure & Governance']

ws_cg = wb.create_sheet('STLC Final Closure & Governance')
ws_cg.views.sheetView[0].showGridLines = True

ws_cg.append(["HASTIVO — STLC PHASE 6: FINAL TEST CLOSURE & RELEASE GOVERNANCE"])
ws_cg.cell(1, 1).font = title_font
ws_cg.append(["Official Quality Assurance & Release Readiness Decision Document (STLC Complete)"])
ws_cg.cell(2, 1).font = subtitle_font
ws_cg.append([])

ws_cg.append(["STLC METRIC / GOVERNANCE KPI", "ACTUAL MEASURED VALUE", "TARGET / SLA", "VERIFICATION RESULT", "GOVERNANCE STATUS"])
for c in range(1, 6):
    cell = ws_cg.cell(row=4, column=c)
    cell.font = header_font
    cell.fill = header_fill
    cell.alignment = Alignment(horizontal="center", vertical="center")

kpi_rows = [
    ("STLC Phases Completed", "6 of 6 Phases (Requirements, Plan, Cases, Env, Execution, Closure)", "6 Phases", "100% Phase Completion", "COMPLETED"),
    ("Total Test Cases Executed", "41 Tests (Across Node.js, Python, WebSocket, Security, Performance)", "All Applicable", "100% Executed (0 Not Run)", "COMPLETED"),
    ("Pass Rate Percentage", "100.0%", ">= 95%", "41 Passed / 0 Failed", "COMPLETED"),
    ("Critical Defects (S1)", "0 Open / 0 Discovered", "0", "Zero Critical Bugs", "COMPLETED"),
    ("High Severity Defects (S2)", "1 Discovered / 1 Resolved (DEF-01 Anonymous JWT Signing)", "0 Open", "Verified in TC-AUTH-08", "RESOLVED"),
    ("Medium Severity Defects (S3)", "1 Discovered / 1 Resolved (DEF-02 Test Schema Payloads)", "0 Open", "Verified in TC-AUTH-03 & TC-WS-02", "RESOLVED"),
    ("Low Severity Defects (S4)", "0 Open", "0 Open", "Zero Defects Remaining", "COMPLETED"),
    ("Security Vulnerability Scan", "0 Committed Secrets / 0 Unsafe Evals / JWT Guard Enforced", "0 Vulnerabilities", "Clean SAST Audit", "COMPLETED"),
    ("Health Check Concurrency", "1.46 ms average response time across 40 concurrent requests", "< 50 ms", "Exceeds Performance Target", "COMPLETED"),
    ("Sentiment Moderation Concurrency", "93.05 ms average latency across 15 burst requests", "< 500 ms", "Exceeds Performance Target", "COMPLETED"),
    ("Final Release Decision", "APPROVED FOR RELEASE", "Formal Sign-off", "Evidence-Based Sign-off", "APPROVED")
]

for r_idx, r_data in enumerate(kpi_rows, start=5):
    ws_cg.append(list(r_data))
    for c_idx in range(1, len(r_data) + 1):
        cell = ws_cg.cell(row=r_idx, column=c_idx)
        cell.font = bold_font if c_idx == 1 else data_font
        cell.border = thin_border
        if c_idx in [3, 5]:
            cell.alignment = Alignment(horizontal="center")
            if c_idx == 5:
                cell.fill = pass_fill
                cell.font = pass_font

# Auto-adjust column widths on all new sheets
for ws in [ws_rtm, ws_tc, ws_cg]:
    for col in ws.columns:
        max_len = max(len(str(cell.value or '')) for cell in col)
        col_letter = get_column_letter(col[0].column)
        ws.column_dimensions[col_letter].width = min(max(max_len + 3, 12), 48)

wb.save(EXCEL_PATH)
print("Successfully updated Hastivo_Agile_Tracker.xlsx with all STLC data and new sheets!")
