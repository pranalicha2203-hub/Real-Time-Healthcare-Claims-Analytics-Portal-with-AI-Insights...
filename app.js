// ==========================================
// STATE MANAGEMENT & GLOBAL CONFIG
// ==========================================
// User starts as null to strictly force the login page initially
let authState = {
    user: null, 
    isRegisterMode: false
};

let metricsState = {
    totalIngested: 1420,
    totalClaimsCount: 1248
};

const mockDbCollection = [
    { id: "CLM-100422", patient: "Alice Cooper", date: "2026-03-12", amount: "$1,450", type: "Inpatient" },
    { id: "CLM-100423", patient: "Bob Newman", date: "2026-03-14", amount: "$380", type: "Outpatient" },
    { id: "CLM-100424", patient: "Charlie Diaz", date: "2026-04-01", amount: "$9,200", type: "Cardiology" },
    {id: "CLM-100425", patient: "Priya Bapat", date: "2026-05-09", amount: "$10,200", type: "Orthopedia"},
    {id: "CLM-100426", patient: "Srushti Bhosale", date: "2026-01-08", amount: "$3,500", type: "Cardiology"},
    {id: "CLM-100427", patient: "Shreya Londhe", date: "2026-03-07", amount: "$12,700", type: "Neurology"},
    {id: "CLM-100428", patient: "Pedro Parvekar", date: "2026-06-06", amount: "$19,200", type: "Inpatient"},
];

// ==========================================
// ROUTING / TAB MANAGER INTERFACES
// ==========================================
document.querySelectorAll('.nav-btn').forEach(button => {
    button.addEventListener('click', (e) => {
        const targetViewId = button.getAttribute('data-target');
        
        document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        const viewMapping = {
            'dashboard': 'epic4-dashboard',
            'stream': 'epic2-3-stream',
            'ai': 'epic5-ai',
            'database': 'epic6-database'
        };
        
        const realId = viewMapping[targetViewId] || targetViewId;
        
        document.querySelectorAll('.content-view').forEach(view => {
            view.classList.remove('active');
            view.style.display = 'none';
        });
        
        const targetView = document.getElementById(realId);
        if (targetView) {
            targetView.classList.add('active');
            targetView.style.display = 'block';
        }
    });
});

// ==========================================
// EPIC 1: AUTHENTICATION SERVICES
// ==========================================
const authForm = document.getElementById('secureLoginForm');
const toggleModeBtn = document.getElementById('tabRegister');
const toggleSignInBtn = document.getElementById('tabLogin');

function renderProfileHeader() {
    const profileZone = document.getElementById('userProfileZone');
    if (!profileZone) return;
    
    if (authState.user) {
        profileZone.innerHTML = `
            <div style="text-align: right; margin-right: 12px;">
                <p style="font-weight: 600; font-size: 0.9rem; margin: 0; color: #f3f4f6;">${authState.user.name}</p>
                <p style="font-size: 0.75rem; color: #10b981; margin: 0; text-transform: uppercase; font-weight: 700;">Role: ${authState.user.role}</p>
                <a href="#" id="signOutLink" style="font-size: 11px; color: #f43f5e; text-decoration: none; font-weight: 500;">Sign Out Session</a>
            </div>
            <div style="width: 36px; height: 36px; background: #064e3b; border: 1px solid #10b981; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; color: #34d399;">
                ${authState.user.name.charAt(0).toUpperCase()}
            </div>
        `;
        
        document.getElementById('signOutLink').addEventListener('click', (e) => {
            e.preventDefault();
            authState.user = null;
            renderProfileHeader();
            
            document.getElementById('portalStage').style.display = 'none';
            document.getElementById('loginStage').style.display = 'flex';
            alert('Security token invalidated successfully.');
        });
    } else {
        profileZone.innerHTML = `<span style="color: #f59e0b; font-size: 0.85rem; font-weight: bold;">Unauthenticated Session</span>`;
    }
}

function clearAuthErrors() {
    const errorZone = document.getElementById('authErrorMsg');
    if (errorZone) errorZone.innerText = "";
}

if (toggleModeBtn) {
    toggleModeBtn.addEventListener('click', () => {
        authState.isRegisterMode = true;
        if (toggleSignInBtn) toggleSignInBtn.classList.remove('active');
        toggleModeBtn.classList.add('active');
        clearAuthErrors();
        const roleSel = document.getElementById('roleSelectionGroup');
        const submitBtn = document.getElementById('submitAuthBtn');
        if (roleSel) roleSel.style.display = 'block';
        if (submitBtn) submitBtn.innerText = 'Create & Authorize Account';
    });
}

if (toggleSignInBtn) {
    toggleSignInBtn.addEventListener('click', () => {
        authState.isRegisterMode = false;
        if (toggleModeBtn) toggleModeBtn.classList.remove('active');
        toggleSignInBtn.classList.add('active');
        clearAuthErrors();
        const roleSel = document.getElementById('roleSelectionGroup');
        const submitBtn = document.getElementById('submitAuthBtn');
        if (roleSel) roleSel.style.display = 'none';
        if (submitBtn) submitBtn.innerText = 'Authorize Session';
    });
}

if (authForm) {
    authForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('authEmail').value;
        const password = document.getElementById('authPassword').value;
        const roleEl = document.getElementById('authRole');
        const role = roleEl ? roleEl.value : "analyst";
        const errorZone = document.getElementById('authErrorMsg');

        if (!email.includes('@') || password.length < 6) {
            if (errorZone) errorZone.innerText = "Validation Failed: Invalid email syntax or short key configuration.";
            return;
        }
        
        // Save user into profile states and swap panels instantly
        authState.user = { name: email.split('@')[0], role: role, token: "jwt-generated-active" };
        renderProfileHeader();
        
        document.getElementById('loginStage').style.display = 'none';
        document.getElementById('portalStage').style.display = 'flex';
    });
}

// ==========================================
// EPIC 2 & 3: LIVE PIPELINE WORKER
// ==========================================
const terminalLog = document.getElementById('terminalLog');

function startMockPipelineStream() {
    const providers = ["Mayo Clinic", "Johns Hopkins", "Kaiser Permanente", "Cleveland Clinic"];
    const procedures = ["Emergency Room Visit", "MRI Scan", "Inpatient Cardiology", "Routine Lab Panel"];
    
    setInterval(() => {
        if (!terminalLog) return;
        const randomProvider = providers[Math.floor(Math.random() * providers.length)];
        const randomProc = procedures[Math.floor(Math.random() * procedures.length)];
        const amount = Math.floor(250 + Math.random() * 12000);
        const claimId = `CLM-${Math.floor(100000 + Math.random() * 900000)}`;
        const timestamp = new Date().toLocaleTimeString();
        const isValidated = Math.random() > 0.15;

        const logLine = document.createElement('div');
        logLine.style.marginBottom = "4px";
        logLine.style.fontFamily = "monospace";
        logLine.style.fontSize = "0.82rem";

        if (!isValidated) {
            logLine.style.color = "#f43f5e";
            logLine.innerText = `[${timestamp}] [TOPIC: claims.raw] | ${claimId} -> Validation Schema Conflict (Dropped)`;
        } else {
            logLine.innerHTML = `<span style="color: #10b981;">[${timestamp}]</span> <span style="color: #3b82f6;">[TOPIC: claims.raw]</span> | ${claimId} | <span style="color: #e2e8f0;">${randomProvider}</span> | ${randomProc} | <span style="color: #34d399;">$${amount}</span> -> [Spark Metric Cached]`;
            
            metricsState.totalIngested++;
            metricsState.totalClaimsCount++;
            
            const streamCountEl = document.getElementById('streamCount');
            const kpiTotalEl = document.getElementById('kpi-total');
            
            if (streamCountEl) streamCountEl.innerText = metricsState.totalIngested;
            if (kpiTotalEl) kpiTotalEl.innerText = metricsState.totalClaimsCount.toLocaleString();
        }

        terminalLog.insertBefore(logLine, terminalLog.firstChild);
        if (terminalLog.childNodes.length > 25) {
            terminalLog.removeChild(terminalLog.lastChild);
        }
    }, 2500);
}

// ==========================================
// EPIC 4.5: EXECUTIVE DATA PACK EXPORT SYSTEM
// ==========================================
const exportBtn = document.getElementById('exportDataPackBtn');
if (exportBtn) {
    exportBtn.addEventListener('click', () => {
        const timestamp = new Date().toLocaleString();
        const totalClaims = metricsState.totalClaimsCount;
        const totalIngested = metricsState.totalIngested;
        
        const reportContent = `==================================================
CAREANALYTICS PRO - EXECUTIVE REPORT OVERVIEW
Generated On: ${timestamp}
System Profile Status: SECURE SYSTEM PROD OPERATIONAL
==================================================
[OPERATIONAL METRICS]
* Total Claims Volume Tracked : ${totalClaims.toLocaleString()}
* Total Spark Ingested Rows   : ${totalIngested.toLocaleString()}
* Approved Infrastructure Core: 984
* Rejected Fraud Threshold    : 114
* Pending System Review Lines : 150
==================================================`;

        const blob = new Blob([reportContent], { type: 'text/plain' });
        const virtualUrl = URL.createObjectURL(blob);
        const tempLink = document.createElement('a');
        tempLink.href = virtualUrl;
        tempLink.download = `Executive_Data_Pack_${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(tempLink);
        tempLink.click();
        document.body.removeChild(tempLink);
        URL.revokeObjectURL(virtualUrl);
    });
}

// ==========================================
// EPIC 5: AI INSIGHTS ENGINE INTERCEPTS
// ==========================================
const sampleAiAlerts = [
    { id: "CLM-932114", provider: "Kaiser Permanente", anomaly: "Upcoding Injection Encounter", score: 94, state: "CRITICAL" },
    { id: "CLM-884321", provider: "Mayo Clinic", anomaly: "Duplicate Unbundled Diagnostics Lab", score: 81, state: "HIGH RISK" },
    { id: "CLM-441209", provider: "Cleveland Clinic", anomaly: "Suspicious Multi-visit Alignment Window", score: 67, state: "WARNING" },
];

function renderAiAlerts() {
    const aiZone = document.getElementById('aiLogsZone');
    if (!aiZone) return;
    aiZone.innerHTML = sampleAiAlerts.map(alert => `
        <div class="log-row" style="display: flex; justify-content: space-between; padding: 12px 24px; border-bottom: 1px solid #1f2937; font-size: 0.88rem;">
            <div>
                <strong>${alert.id}</strong> <span style="color: #9ca3af;">• ${alert.provider}</span>
                <div style="font-size: 11px; margin-top: 2px; color: #9ca3af;">Reason: ${alert.anomaly}</div>
            </div>
            <div style="text-align: right;">
                <span style="font-size: 11px; font-family: monospace; color: #f3f4f6;">Conf Score: <strong>${alert.score}%</strong></span>
                <div style="margin-top: 4px; font-size: 10px; font-weight: bold; color: ${alert.score > 90 ? '#f43f5e' : '#f59e0b'}">${alert.state}</div>
            </div>
        </div>
    `).join('');
}

// ==========================================
// EPIC 5.5: FULL-SCOPE CHATBOT KNOWLEDGE MATRIX
// ==========================================
const chatbotKnowledgeBase = [
    {
        keywords: ["volume", "total claim", "how many claims", "total claims"],
        getAnswer: () => {
            const variations = [
                `The operational dashboard indicates a live rolling baseline tracking exactly ${metricsState.totalClaimsCount.toLocaleString()} healthcare claims records.`,
                `Current system ledger verification shows a total volume of ${metricsState.totalClaimsCount.toLocaleString()} claims fully evaluated across all endpoints.`
            ];
            return variations[Math.floor(Math.random() * variations.length)];
        }
    },
    {
        keywords: ["approved", "rejected", "pending", "fraud threshold"],
        getAnswer: () => `Metrics breakdown: 984 Infrastructure claims Approved, 114 Dropped at Fraud Thresholds, and 150 awaiting Pending system review.`
    },
    {
        keywords: ["ingest", "stream", "kafka", "spark", "records", "micro-batch"],
        getAnswer: () => {
            const variations = [
                `The processing pipeline engine shows ${metricsState.totalIngested} transaction lines parsed through the active Kafka Stream Gateway.`,
                `Stream ingestion layer telemetry: ${metricsState.totalIngested} micro-batch payload records successfully ingested into cache framework memory.`
            ];
            return variations[Math.floor(Math.random() * variations.length)];
        }
    },
    {
        keywords: ["accuracy", "model", "forecast", "predictive"],
        getAnswer: () => `Our deep learning predictive network is currently running on a computed accuracy matrix of 98.34% with an expected +14.2% volume increase next quarter.`
    },
    {
        keywords: ["provider", "mayo", "hopkins", "cleveland", "kaiser", "clinic"],
        getAnswer: () => `Network routing distribution logs show: Mayo Clinic (42%), Johns Hopkins (28%), Kaiser Permanente (18%), and Cleveland Clinic (12%).`
    },
    {
        keywords: ["alice", "bob", "charlie", "cooper", "newman", "diaz", "clm-100422", "clm-100423", "clm-100424"],
        getAnswer: () => `Database Directory lookup matches found: CLM-100422 (Alice Cooper - $1,450 Inpatient), CLM-100423 (Bob Newman - $380 Outpatient), and CLM-100424 (Charlie Diaz - $9,200 Cardiology).`
    },
    {
        keywords: ["pranali", "role", "user", "admin", "analyst", "logged in"],
        getAnswer: () => `Security audit context confirms user logged in is authorized with full system parameters under an active JWT container.`
    }
];

const chatbotForm = document.getElementById('chatbotForm');
if (chatbotForm) {
    chatbotForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const inputEl = document.getElementById('chatbotInput');
        const chatLog = document.getElementById('chatbotChatLog');
        if (!inputEl || !chatLog) return;

        const rawQuery = inputEl.value.trim();
        const lowerQuery = rawQuery.toLowerCase();
        inputEl.value = ""; 

        if (chatLog.querySelector('div[style*="font-style: italic"]')) {
            chatLog.innerHTML = "";
        }

        const userMsg = document.createElement('div');
        userMsg.style.cssText = "align-self: flex-end; background: #1e293b; color: #f3f4f6; padding: 6px 12px; border-radius: 12px 12px 0 12px; font-size: 0.85rem; max-width: 85%;";
        userMsg.innerText = rawQuery;
        chatLog.appendChild(userMsg);

        let targetMatch = chatbotKnowledgeBase.find(node => 
            node.keywords.some(keyword => lowerQuery.includes(keyword))
        );

        const aiMsg = document.createElement('div');
        aiMsg.style.cssText = "align-self: flex-start; padding: 8px 12px; border-radius: 12px 12px 12px 0; font-size: 0.85rem; max-width: 85%; display: flex; flex-direction: column; gap: 4px; box-shadow: 0 2px 4px rgba(0,0,0,0.2);";

        if (targetMatch) {
            aiMsg.style.background = "#064e3b";
            aiMsg.style.color = "#a7f3d0";
            aiMsg.style.borderLeft = "3px solid #10b981";
            aiMsg.innerHTML = `
                <span style="font-size: 10px; font-weight: bold; color: #34d399; text-transform: uppercase; letter-spacing: 0.05em;">✓ Project Context Confirmed</span>
                <span>${targetMatch.getAnswer()}</span>
            `;
        } else {
            aiMsg.style.background = "#4c0519";
            aiMsg.style.color = "#fecdd3";
            aiMsg.style.borderLeft = "3px solid #f43f5e";
            aiMsg.innerHTML = `
                <span style="font-size: 10px; font-weight: bold; color: #fb7185; text-transform: uppercase; letter-spacing: 0.05em;">⚠ Out Of Scope Context Error</span>
                <span>Error: Request rejected. Your query is completely unrelated to the CareAnalytics Pro system architecture. Please restrict operations to claims volumes, streaming pipelines, database entities, or forecast intelligence profiles.</span>
            `;
        }

        chatLog.appendChild(aiMsg);
        chatLog.scrollTop = chatLog.scrollHeight;
    });
}

// ==========================================
// EPIC 6: HISTORICAL COLD DATABASE ENGINE
// ==========================================
const dbSearchForm = document.getElementById('dbSearchForm');
if (dbSearchForm) {
    dbSearchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const targetQuery = document.getElementById('dbQueryInput').value.toLowerCase();
        const resultZone = document.getElementById('dbResultsTableZone');
        if (!resultZone) return;

        const matches = mockDbCollection.filter(item => 
            item.id.toLowerCase().includes(targetQuery) || 
            item.patient.toLowerCase().includes(targetQuery)
        );

        if (matches.length === 0) {
            resultZone.innerHTML = `<p style="padding: 20px; font-size: 12px; color: #6b7280; font-style: italic; text-align: center;">No matching records located inside current partition context.</p>`;
            return;
        }

        resultZone.innerHTML = `
            <table class="data-table" style="margin-top: 15px; width: 100%; border-collapse: collapse; text-align: left; font-size: 0.88rem;">
                <thead>
                    <tr style="border-bottom: 2px solid #1f2937; color: #9ca3af;">
                        <th style="padding: 10px;">ID Reference</th>
                        <th style="padding: 10px;">Patient Account</th>
                        <th style="padding: 10px;">Date</th>
                        <th style="padding: 10px;">Cost Baseline</th>
                        <th style="padding: 10px;">Classification</th>
                    </tr>
                </thead>
                <tbody>
                    ${matches.map(row => `
                        <tr style="border-bottom: 1px solid #1f2937; color: #f3f4f6;">
                            <td style="padding: 10px; font-family: monospace; color: #10b981; font-weight: bold;">${row.id}</td>
                            <td style="padding: 10px;"><strong>${row.patient}</strong></td>
                            <td style="padding: 10px;">${row.date}</td>
                            <td style="padding: 10px; color: #34d399;"><strong>${row.amount}</strong></td>
                            <td style="padding: 10px;"><span class="badge" style="background: #1f2937; color: #9ca3af; border: 1px solid #1f2937;">${row.type}</span></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    });
}

// ==========================================
// INITIALIZATION LIFE CYCLE
// ==========================================
window.addEventListener('DOMContentLoaded', () => {
    // Strictly hides the platform workspace container until form authorization occurs
    if (authState.user && authState.user.token) {
        document.getElementById('portalStage').style.display = 'flex';
        document.getElementById('loginStage').style.display = 'none';
    } else {
        document.getElementById('portalStage').style.display = 'none';
        document.getElementById('loginStage').style.display = 'flex';
    }
    renderProfileHeader();
    renderAiAlerts();
    startMockPipelineStream();
});