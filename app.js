const PORTAL_BUILD_VERSION = "v124";
/**
 * CGSRLM (Bihaan) Surguja Monitoring App & Web Portal
 * Client Security & State Controller
 */

const STORAGE_KEYS = {
  GAS_URL: "bihaan_surguja_gas_url",
  TOKEN: "bihaan_surguja_session_token",
  USER: "bihaan_surguja_user_profile",
  DEVICE_FP: "bihaan_surguja_device_fp",
  THEME: "bihaan_surguja_theme",
  PIN_HASH: "bihaan_surguja_pin_hash",
  WEBAUTHN_CRED: "bihaan_surguja_webauthn_id",
  OFFLINE_QUEUE: "bihaan_surguja_offline_queue"
};

const DEFAULT_GAS_URL = "https://script.google.com/macros/s/AKfycbwXXFwch9j_j7RUJYfXRYbhNw2Kfv2CddM11yTvgRiyFTS5AAiEU4whatnucrPZ-jW5/exec";
const DEFAULT_MASTER_SHEET_URL = "https://docs.google.com/spreadsheets/d/1WgyaTuofxn79Ai1CQ3ZrNSnQC6TpAf_HWPaj9e3dg3k/edit?gid=2108280819#gid=2108280819";
let currentUser = null;
let realAuthenticatedUser = null;
let devPreviewState = { active: false, role: "DEVELOPER", cadreType: "RBK", block: "अंबिकापुर (Ambikapur)", targetUserId: "" };
let allReports = [];
let allUsers = [];
let allTargets = [];
let gsheetMasterUrl = DEFAULT_MASTER_SHEET_URL;
let regCategory = "DEPARTMENT";
let pinBuffer = "";
let blockChartInstance = null;
let cadreChartInstance = null;
let gradeChartInstance = null;
let approvalChartInstance = null;
let honorariumChartInstance = null;
let honTabChartInstance = null;

// Safe HTML escaping to neutralize XSS

function normalizeMonthYearValue_(rawVal) {
  const s = String(rawVal || "").trim();
  if (!s) return "";
  if (/^\d{4}-\d{2}$/.test(s)) return s;
  if (/^\d{4}-\d{2}-\d{2}T/.test(s) || /^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const dt = new Date(s);
    if (!isNaN(dt.getTime())) {
      const istMs = dt.getTime() + (5.5 * 60 * 60 * 1000);
      const istDt = new Date(istMs);
      const y = istDt.getUTCFullYear();
      const m = String(istDt.getUTCMonth() + 1).padStart(2, "0");
      return `${y}-${m}`;
    }
  }
  return s.slice(0, 7);
}

function formatIstTimestamp_(rawTs) {
  if (!rawTs) return "";
  const dt = new Date(rawTs);
  if (isNaN(dt.getTime())) return String(rawTs);
  return dt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", hour12: true });
}

function escHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Persistent Device Fingerprint (Unique per browser/device; copied tokens fail on other devices)
async function getDeviceFingerprint() {
  let stored = localStorage.getItem(STORAGE_KEYS.DEVICE_FP);
  if (!stored) {
    const rand = crypto.getRandomValues(new Uint8Array(16));
    stored = Array.from(rand).map(b => b.toString(16).padStart(2, "0")).join("");
    localStorage.setItem(STORAGE_KEYS.DEVICE_FP, stored);
  }
  const raw = [stored, navigator.platform || "", (navigator.userAgent || "").slice(0, 80)].join("|");
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

function getDeviceLabel() {
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) return "Android Mobile";
  if (/iPhone|iPad/i.test(ua)) return "iOS Device";
  if (/Windows/i.test(ua)) return "Windows PC";
  if (/Mac/i.test(ua)) return "Mac";
  return "Web Browser";
}

// Theme Management: Default Phone Mode ("system"), "light", "dark", "high-contrast"

let deferredInstallPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
});

async function triggerPwaInstall() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    try { await deferredInstallPrompt.userChoice; } catch (e) {}
    deferredInstallPrompt = null;
    return;
  }
  const msg = currentLang === "en"
    ? "To install this app on your phone/PC: open your browser menu (⋮ or Share) and tap 'Add to Home Screen' or 'Install App'."
    : "इस ऐप को अपने फ़ोन या कंप्यूटर पर इंस्टॉल करने के लिए ब्राउज़र मेनू (⋮ या Share) खोलें और 'Add to Home Screen' या 'Install App' चुनें।";
  alert(msg);
}

function openQuickUnlockFromLogin() {
  const hasPin = !!localStorage.getItem(STORAGE_KEYS.PIN_HASH);
  const hasBio = !!localStorage.getItem(STORAGE_KEYS.WEBAUTHN_CRED);
  const savedUserStr = localStorage.getItem(STORAGE_KEYS.USER);
  if (!hasPin && !hasBio) {
    showAlert("authAlert", currentLang === "en" ? "No PIN or Fingerprint is set on this device yet. Sign in with password first, then set PIN/Fingerprint in Settings." : "इस डिवाइस पर अभी तक PIN या फिंगरप्रिंट सेट नहीं है। पहले पासवर्ड से लॉगिन करें और Settings में PIN/फिंगरप्रिंट सेट करें।", "danger");
    return;
  }
  if (savedUserStr) {
    try { currentUser = JSON.parse(savedUserStr); } catch (e) {}
  }
  if (!currentUser) {
    currentUser = { userId: "PIN_USER", fullName: "Registered Device User", role: "CADRE", block: "Surguja", clf: "ALL", vo: "ALL", cadreType: "PRP", status: "ACTIVE" };
  }
  showUnlockScreen();
}

function clearDevicePin() {
  localStorage.removeItem(STORAGE_KEYS.PIN_HASH);
  showAlert("globalAlert", currentLang === "en" ? "Device PIN removed." : "डिवाइस PIN हटा दिया गया है।", "success");
}

function updateSubmitterBanner_(rep) {
  const cEl = document.getElementById("bannerCadreDetails");
  const aEl = document.getElementById("bannerAreaDetails");
  if (!cEl || !aEl) return;
  const name = (rep && rep.cadreName) || (document.getElementById("formCadreName") && document.getElementById("formCadreName").value) || (currentUser && currentUser.fullName) || "—";
  const mobile = (rep && rep.mobile) || (document.getElementById("formMobile") && document.getElementById("formMobile").value) || (currentUser && currentUser.mobile) || "";
  const cadre = (rep && rep.cadreType) || (document.getElementById("formCadreType") && document.getElementById("formCadreType").value) || "";
  const block = (rep && rep.block) || (document.getElementById("formBlock") && document.getElementById("formBlock").value) || "";
  const clf = (rep && rep.clf) || (document.getElementById("formClf") && document.getElementById("formClf").value) || "";
  cEl.textContent = `${name}${mobile ? " (" + mobile + ")" : ""} • ${cadre}`;
  aEl.textContent = `${block}${clf ? " • CLF: " + clf : ""}`;
}


let kpiMandatoryPolicy = (() => {
  try {
    const raw = localStorage.getItem("bihaan_kpi_mandatory_policy_v77");
    if (raw) {
      const p = JSON.parse(raw);
      if (!p.perKpi || typeof p.perKpi !== "object") p.perKpi = {};
      if (typeof p.fillRuleEnabled !== "boolean") p.fillRuleEnabled = true;
      if (typeof p.photoRuleEnabled !== "boolean") p.photoRuleEnabled = true;
      if (typeof p.requireAchievement !== "boolean") p.requireAchievement = true;
      if (typeof p.requirePhoto !== "boolean") p.requirePhoto = true;
      return p;
    }
  } catch (e) {}
  return {
    fillRuleEnabled: true,
    photoRuleEnabled: true,
    requireAchievement: true,
    requirePhoto: true,
    perKpi: {}
  };
})();

function saveKpiPolicyLocal_() {
  localStorage.setItem("bihaan_kpi_mandatory_policy_v77", JSON.stringify(kpiMandatoryPolicy));
  apiRequest({ action: "saveSystemPolicy", kpiMandatoryPolicy }).catch(() => {});
}

function getKpiRowRules_(tr) {
  const code = (document.getElementById("formCadreType") && document.getElementById("formCadreType").value) || "PRP";
  const kpiId = tr ? String(tr.dataset.kpiId || "") : "";
  const override = (kpiMandatoryPolicy.perKpi && kpiMandatoryPolicy.perKpi[code + ":" + kpiId]) || {};
  const rawAch = (typeof override.reqAch === "boolean") ? override.reqAch : !!kpiMandatoryPolicy.requireAchievement;
  const rawPhoto = (typeof override.reqPhoto === "boolean") ? override.reqPhoto : !!kpiMandatoryPolicy.requirePhoto;
  return {
    fillEnabled: !!kpiMandatoryPolicy.fillRuleEnabled,
    photoEnabled: !!kpiMandatoryPolicy.photoRuleEnabled,
    reqAch: kpiMandatoryPolicy.fillRuleEnabled ? rawAch : false,
    reqPhoto: kpiMandatoryPolicy.photoRuleEnabled ? rawPhoto : false
  };
}

async function toggleKpiMandatoryRule_(ruleKey) {
  if (!currentUser || !currentUser.isAbsoluteAdmin) return;
  if (ruleKey === "requireAchievement") {
    kpiMandatoryPolicy.fillRuleEnabled = !kpiMandatoryPolicy.fillRuleEnabled;
    if (kpiMandatoryPolicy.fillRuleEnabled) {
      kpiMandatoryPolicy.requireAchievement = true;
    }
  } else if (ruleKey === "requirePhoto") {
    kpiMandatoryPolicy.photoRuleEnabled = !kpiMandatoryPolicy.photoRuleEnabled;
    if (kpiMandatoryPolicy.photoRuleEnabled) {
      kpiMandatoryPolicy.requirePhoto = true;
    }
  }
  saveKpiPolicyLocal_();
  syncKpiPolicyBar_();
  refreshAllKpiRowBadges_();
  showAlert("globalAlert", currentLang === "en" ? "KPI mandatory option availability updated." : "KPI अनिवार्य विकल्प उपलब्धता अपडेट की गई।", "success");
}

function setAllKpiMandatory_(kind, val) {
  if (!currentUser || !currentUser.isAbsoluteAdmin) return;
  const code = (document.getElementById("formCadreType") && document.getElementById("formCadreType").value) || "PRP";
  if (kind === "ach") {
    kpiMandatoryPolicy.fillRuleEnabled = true;
    kpiMandatoryPolicy.requireAchievement = !!val;
  }
  if (kind === "photo") {
    kpiMandatoryPolicy.photoRuleEnabled = true;
    kpiMandatoryPolicy.requirePhoto = !!val;
  }
  const allCodes = Object.keys(typeof CADRE_SCHEMAS !== "undefined" ? CADRE_SCHEMAS : { [code]: {} });
  if (!allCodes.includes(code)) allCodes.push(code);
  allCodes.forEach(cCode => {
    const sch = CADRE_SCHEMAS[cCode];
    if (sch && Array.isArray(sch.sections)) {
      sch.sections.forEach(sec => {
        (sec.kpis || []).forEach(k => {
          const kKey = cCode + ":" + String(k.id);
          const prev = kpiMandatoryPolicy.perKpi[kKey] || {};
          if (kind === "ach") prev.reqAch = !!val;
          if (kind === "photo") prev.reqPhoto = !!val;
          kpiMandatoryPolicy.perKpi[kKey] = prev;
        });
      });
    }
  });
  document.querySelectorAll("#dynamicKpiBody tr[data-kpi-id]").forEach(tr => {
    const id = String(tr.dataset.kpiId);
    const key = code + ":" + id;
    const prev = kpiMandatoryPolicy.perKpi[key] || {};
    if (kind === "ach") prev.reqAch = !!val;
    if (kind === "photo") prev.reqPhoto = !!val;
    kpiMandatoryPolicy.perKpi[key] = prev;
  });
  saveKpiPolicyLocal_();
  syncKpiPolicyBar_();
  refreshAllKpiRowBadges_();
  showAlert("globalAlert", currentLang === "en" ? `All KPIs ${kind === "ach" ? "Fill" : "Photo"} set to ${val ? "MANDATORY (ON)" : "OPTIONAL (OFF)"}.` : `सभी KPI के लिए ${kind === "ach" ? "विवरण" : "फ़ोटो"} ${val ? "अनिवार्य (ON)" : "वैकल्पिक (OFF)"} किया गया।`, "success");
}

function toggleSingleKpiRule_(btnEl, kind) {
  if (!currentUser || !currentUser.isAbsoluteAdmin) return;
  const tr = btnEl && btnEl.closest ? btnEl.closest("tr[data-kpi-id]") : null;
  if (!tr) return;
  const code = (document.getElementById("formCadreType") && document.getElementById("formCadreType").value) || "PRP";
  const key = code + ":" + String(tr.dataset.kpiId);
  const override = (kpiMandatoryPolicy.perKpi && kpiMandatoryPolicy.perKpi[key]) || {};
  const curAch = (typeof override.reqAch === "boolean") ? override.reqAch : !!kpiMandatoryPolicy.requireAchievement;
  const curPhoto = (typeof override.reqPhoto === "boolean") ? override.reqPhoto : !!kpiMandatoryPolicy.requirePhoto;
  const nextVal = kind === "ach" ? !curAch : !curPhoto;
  kpiMandatoryPolicy.perKpi[key] = {
    reqAch: kind === "ach" ? nextVal : curAch,
    reqPhoto: kind === "photo" ? nextVal : curPhoto
  };
  saveKpiPolicyLocal_();
  refreshSingleKpiRowBadge_(tr);
}

function refreshSingleKpiRowBadge_(tr) {
  if (!tr) return;
  const code = (document.getElementById("formCadreType") && document.getElementById("formCadreType").value) || "PRP";
  const key = code + ":" + String(tr.dataset.kpiId);
  const override = (kpiMandatoryPolicy.perKpi && kpiMandatoryPolicy.perKpi[key]) || {};
  const rawAch = (typeof override.reqAch === "boolean") ? override.reqAch : !!kpiMandatoryPolicy.requireAchievement;
  const rawPhoto = (typeof override.reqPhoto === "boolean") ? override.reqPhoto : !!kpiMandatoryPolicy.requirePhoto;

  const bAch = tr.querySelector(".btn-row-req-ach");
  const bPho = tr.querySelector(".btn-row-req-photo");
  if (bAch) {
    bAch.classList.toggle("hidden", !kpiMandatoryPolicy.fillRuleEnabled);
    bAch.className = "kpi-req-pill btn-row-req-ach " + (rawAch ? "is-req" : "is-opt") + (!kpiMandatoryPolicy.fillRuleEnabled ? " hidden" : "");
    bAch.textContent = rawAch ? "★ Fill Req" : "☆ Fill Opt";
  }
  if (bPho) {
    bPho.classList.toggle("hidden", !kpiMandatoryPolicy.photoRuleEnabled);
    bPho.className = "kpi-req-pill btn-row-req-photo " + (rawPhoto ? "is-req" : "is-opt") + (!kpiMandatoryPolicy.photoRuleEnabled ? " hidden" : "");
    bPho.textContent = rawPhoto ? "📷 Photo Req" : "📷 Photo Opt";
  }
}

function refreshAllKpiRowBadges_() {
  document.querySelectorAll("#dynamicKpiBody tr[data-kpi-id]").forEach(tr => refreshSingleKpiRowBadge_(tr));
}

function toggleAllKpiMandatory_(kind) {
  if (!currentUser || !currentUser.isAbsoluteAdmin) return;
  const nextVal = kind === "ach" ? !kpiMandatoryPolicy.requireAchievement : !kpiMandatoryPolicy.requirePhoto;
  setAllKpiMandatory_(kind, nextVal);
}

function syncKpiPolicyBar_() {
  const bar = document.getElementById("dmmuKpiRulesBar");
  if (!bar) return;
  const isAbs = !!(currentUser && currentUser.isAbsoluteAdmin);
  bar.classList.toggle("hidden", !isAbs);
  const bAch = document.getElementById("btnMandAch");
  const bPho = document.getElementById("btnMandPhoto");
  const allAchBtn = document.getElementById("btnAllAchToggle");
  const allPhoBtn = document.getElementById("btnAllPhotoToggle");

  if (bAch) {
    bAch.classList.toggle("is-on", !!kpiMandatoryPolicy.fillRuleEnabled);
    bAch.classList.toggle("is-off", !kpiMandatoryPolicy.fillRuleEnabled);
    bAch.textContent = kpiMandatoryPolicy.fillRuleEnabled ? "● ON" : "● OFF";
  }
  if (allAchBtn) {
    allAchBtn.classList.toggle("hidden", !kpiMandatoryPolicy.fillRuleEnabled);
    const achOn = !!kpiMandatoryPolicy.requireAchievement;
    allAchBtn.classList.toggle("is-on", achOn);
    allAchBtn.classList.toggle("is-off", !achOn);
    allAchBtn.textContent = achOn ? "All: ● ON" : "All: ● OFF";
  }

  if (bPho) {
    bPho.classList.toggle("is-on", !!kpiMandatoryPolicy.photoRuleEnabled);
    bPho.classList.toggle("is-off", !kpiMandatoryPolicy.photoRuleEnabled);
    bPho.textContent = kpiMandatoryPolicy.photoRuleEnabled ? "● ON" : "● OFF";
  }
  if (allPhoBtn) {
    allPhoBtn.classList.toggle("hidden", !kpiMandatoryPolicy.photoRuleEnabled);
    const phoOn = !!kpiMandatoryPolicy.requirePhoto;
    allPhoBtn.classList.toggle("is-on", phoOn);
    allPhoBtn.classList.toggle("is-off", !phoOn);
    allPhoBtn.textContent = phoOn ? "All: ● ON" : "All: ● OFF";
  }
}

let honorariumSlabs = (() => {
  try {
    return JSON.parse(localStorage.getItem("bihaan_honorarium_slabs") || '{"A":6000,"B":4500,"C":3000,"D":1500}');
  } catch (e) {
    return { A: 6000, B: 4500, C: 3000, D: 1500 };
  }
})();

function syncHonorariumSlabsUi_() {
  const isAbs = !!(currentUser && currentUser.isAbsoluteAdmin);
  const card = document.getElementById("honorariumSlabsCard");
  if (card) card.classList.toggle("hidden", !isAbs);
  const aEl = document.getElementById("honSlabA");
  const bEl = document.getElementById("honSlabB");
  const cEl = document.getElementById("honSlabC");
  const dEl = document.getElementById("honSlabD");
  if (aEl) aEl.value = honorariumSlabs.A ?? 6000;
  if (bEl) bEl.value = honorariumSlabs.B ?? 4500;
  if (cEl) cEl.value = honorariumSlabs.C ?? 3000;
  if (dEl) dEl.value = honorariumSlabs.D ?? 1500;
}

async function saveHonorariumSlabs_() {
  if (!currentUser || !currentUser.isAbsoluteAdmin) return;
  honorariumSlabs = {
    A: Math.max(0, Number((document.getElementById("honSlabA") && document.getElementById("honSlabA").value) || 0)),
    B: Math.max(0, Number((document.getElementById("honSlabB") && document.getElementById("honSlabB").value) || 0)),
    C: Math.max(0, Number((document.getElementById("honSlabC") && document.getElementById("honSlabC").value) || 0)),
    D: Math.max(0, Number((document.getElementById("honSlabD") && document.getElementById("honSlabD").value) || 0))
  };
  localStorage.setItem("bihaan_honorarium_slabs", JSON.stringify(honorariumSlabs));
  updateGradeCardSlabDisplay_();
  recalculateTotals();
  try {
    await apiRequest({ action: "saveSystemPolicy", honorariumSlabs });
  } catch (e) {}
  showAlert("globalAlert", currentLang === "en" ? "Grade-wise honorarium slabs saved!" : "ग्रेडवार मानदेय दरें सहेजी गईं!", "success");
}

function getRecommendedHonorariumForGrade_(grade) {
  const g = String(grade || "").toUpperCase();
  if (g === "A") return Number(honorariumSlabs.A ?? 6000);
  if (g === "B") return Number(honorariumSlabs.B ?? 4500);
  if (g === "C") return Number(honorariumSlabs.C ?? 3000);
  if (g === "D") return Number(honorariumSlabs.D ?? 1500);
  return 0;
}

function editKpiRowText_(btnEl) {
  if (!currentUser || !currentUser.isAbsoluteAdmin) return;
  const tr = btnEl && btnEl.closest ? btnEl.closest("tr[data-kpi-id]") : null;
  if (!tr || !tr.children[1]) return;
  const currentTxt = tr.children[1].textContent.trim();
  const updated = window.prompt(currentLang === "en" ? "Edit KPI text:" : "KPI विवरण संपादित करें:", currentTxt);
  if (updated && updated.trim()) {
    tr.children[1].textContent = updated.trim();
    tr.dataset.customKpiText = updated.trim();
    showAlert("globalAlert", currentLang === "en" ? "KPI updated." : "KPI अपडेट हो गया।", "success");
  }
}

function deleteKpiRow_(btnEl) {
  if (!currentUser || !currentUser.isAbsoluteAdmin) return;
  const tr = btnEl && btnEl.closest ? btnEl.closest("tr[data-kpi-id]") : null;
  if (!tr) return;
  if (!window.confirm(currentLang === "en" ? "Remove this KPI row from the form?" : "क्या आप इस KPI पंक्ति को फॉर्म से हटाना चाहते हैं?")) return;
  tr.remove();
  recalculateTotals();
}

function addCustomKpiRow() {
  if (!currentUser || !currentUser.isAbsoluteAdmin) {
    showAlert("globalAlert", currentLang === "en" ? "Only DMMU, CEO Zilla Panchayat, and Developer can add KPIs." : "केवल DMMU, CEO जिला पंचायत एवं Developer ही नया KPI जोड़ सकते हैं।", "danger");
    return;
  }
  const kpiLabel = window.prompt(currentLang === "en" ? "Enter new KPI description (e.g., Piggery new members added / Mushroom farming):" : "नया KPI विवरण दर्ज करें (जैसे: सूकरपालन में जोड़े गए नए लोग / मशरूम खेती):");
  if (!kpiLabel || !kpiLabel.trim()) return;
  const tbody = document.getElementById("dynamicKpiBody");
  if (!tbody) return;
  const existingRows = tbody.querySelectorAll("tr[data-kpi-id]");
  const nextId = existingRows.length + 1;
  const code = document.getElementById("formCadreType").value;
  const schema = CADRE_SCHEMAS[code];
  const showScoreCols = isCurrentUserDmmuOrAbove_();
  const canScore = isCurrentUserDmmuOrAbove_();
  const statusPlaceholder = currentLang === "en" ? "Completed / In Progress" : "पूर्ण / प्रगतिशील";

  const tr = document.createElement("tr");
  tr.dataset.kpiId = nextId;
  tr.dataset.customKpiText = kpiLabel.trim();
  tr.dataset.maxMarks = (schema && schema.hasScoring) ? 5 : 0;
  tr.dataset.evidencePhoto = "";
  tr.dataset.evidenceFileName = "";
  tr.dataset.evidencePhotosJson = "[]";

  const marksCell = (schema && schema.hasScoring)
    ? `<div style="display:flex; align-items:center; gap:4px; flex-wrap:nowrap;"><input type="number" class="kpi-max-marks" min="0" max="100" step="0.5" title="Set Max Marks for KPI" value="5" ${canScore ? "" : "readonly"} oninput="updateKpiRowMaxMarks_(this);" style="width:52px; padding:4px 5px; font-weight:700;" /><span>/</span><input type="number" class="kpi-marks" min="0" max="5" step="0.5" title="Give Marks for KPI" value="" ${canScore ? "" : "readonly"} oninput="recalculateTotals()" style="width:62px; padding:4px 5px;" /></div>`
    : `<input type="text" class="kpi-marks" value="" placeholder="${escHtml(statusPlaceholder)}" oninput="this.dataset.userEdited='1'" style="padding:4px;" />`;

  if (tr) { tr.innerHTML = `
    <td>${nextId}</td>
    <td>${escHtml(kpiLabel.trim())}</td>
    <td><input type="text" class="kpi-target" value="" oninput="calcRowPct(this)" ${(currentUser && currentUser.isAbsoluteAdmin) ? 'style="padding:4px;"' : 'readonly tabindex="-1" style="padding:4px; background:var(--surface-2); pointer-events:none;"'} /></td>
    <td><input type="text" class="kpi-achieved" value="" oninput="calcRowPct(this)" style="padding:4px;" /></td>
    <td class="${showScoreCols ? '' : 'hidden'}"><input type="text" class="kpi-pct" readonly tabindex="-1" value="" style="padding:4px; background:var(--surface-2); pointer-events:none; cursor:default;" /></td>
    <td class="${showScoreCols ? '' : 'hidden'}">${marksCell}</td>
    <td>
      <div style="font-size:0.75rem; color:var(--text-muted); margin-bottom:4px;">Photo / Register</div>
      <div style="display:flex; gap:4px; flex-wrap:wrap;">
        <button type="button" class="btn btn-primary btn-sm" style="padding:3px 7px; font-size:0.7rem;" onclick="openCameraForRow(this, 'GEO')">📍 Geo-Tag Cam</button>
        <button type="button" class="btn btn-outline btn-sm" style="padding:3px 7px; font-size:0.7rem;" onclick="openCameraForRow(this, 'LIVE')">📸 Live Cam</button>
        ${allowGeoGalleryUpload ? `<label for="dynKpiInp_1" class="btn btn-outline btn-sm" style="padding:3px 7px; font-size:0.7rem; margin:0; cursor:pointer; display:inline-flex; white-space:nowrap;">
          <span>🖼️ Gallery (Geo)</span>
          <input id="dynKpiInp_1" type="file" accept="image/*" multiple style="display:none;" onchange="handleKpiEvidenceUpload(this)" />
        </label>` : ""}
      </div>
      <div class="kpi-photo-preview" style="margin-top:4px;"></div>
    </td>
  `;
  tbody.appendChild(tr); }
}

function applyFontSize(size) {
  const valid = ["small", "normal", "large"].includes(size) ? size : "normal";
  localStorage.setItem("bihaan_surguja_font_size", valid);
  document.documentElement.setAttribute("data-font-size", valid);
  const sel = document.getElementById("fontSizeSelect");
  if (sel) sel.value = valid;
  document.querySelectorAll("#fontBtnGroup .seg-btn").forEach(b => b.classList.toggle("active", b.getAttribute("data-font-val") === valid));
}

function applyTheme(mode) {
  localStorage.setItem(STORAGE_KEYS.THEME, mode);
  const root = document.documentElement;
  if (mode === "system") {
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    root.setAttribute("data-theme", prefersDark ? "dark" : "light");
  } else {
    root.setAttribute("data-theme", mode);
  }
  const sel = document.getElementById("themeSelect");
  if (sel) sel.value = mode;
  document.querySelectorAll("#themeBtnGroup .seg-btn").forEach(b => b.classList.toggle("active", b.getAttribute("data-theme-val") === mode));
  if (currentUser && currentUser.role !== "CADRE" && allReports && allReports.length) {
    try {
      const mF = (document.getElementById("filterMonth") && document.getElementById("filterMonth").value) || "ALL";
      const bF = (document.getElementById("filterBlock") && document.getElementById("filterBlock").value) || "ALL";
      const clfF = (document.getElementById("filterClf") && document.getElementById("filterClf").value) || "ALL";
      const cF = (document.getElementById("filterCadre") && document.getElementById("filterCadre").value) || "ALL";
      const fList = allReports.filter(r =>
        (mF === "ALL" || r.monthYear === mF) &&
        (bF === "ALL" || r.block === bF) &&
        (clfF === "ALL" || r.clf === clfF) &&
        (cF === "ALL" || r.cadreType === cF) &&
        (selectedGradeFilter === "ALL" || String(r.grade || "").toUpperCase() === selectedGradeFilter)
      );
      renderCharts(fList);
    } catch (e) {}
  }
}

window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
  if ((localStorage.getItem(STORAGE_KEYS.THEME) || "system") === "system") {
    applyTheme("system");
  }
});

// Initialization on Page Load
window.addEventListener("DOMContentLoaded", async () => {
  if (window.location.search === "?" && window.history && window.history.replaceState) {
    window.history.replaceState({}, document.title, window.location.pathname);
  }

  applyTheme(localStorage.getItem(STORAGE_KEYS.THEME) || "system");
  applyFontSize(localStorage.getItem("bihaan_surguja_font_size") || "normal");
  applyLanguageUI();
  registerServiceWorker();
  populateStaticDropdowns();

  // Precompute device fingerprint once at startup for fast login & PIN unlock
  await getDeviceFingerprint();

  const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
  const savedUserStr = localStorage.getItem(STORAGE_KEYS.USER) || localStorage.getItem("bihaan_surguja_remembered_user");
  const keepSignedInFlag = localStorage.getItem("bihaan_surguja_keep_signed_in");
  const isRemembered = keepSignedInFlag === null ? true : keepSignedInFlag === "1";

  if (savedUserStr && (token || isRemembered)) {
    try {
      const parsedUser = JSON.parse(savedUserStr);
      if (parsedUser && parsedUser.userId) {
        currentUser = parsedUser;
        realAuthenticatedUser = parsedUser;
        const hasPin = !!localStorage.getItem(STORAGE_KEYS.PIN_HASH);
        const hasBio = !!localStorage.getItem(STORAGE_KEYS.WEBAUTHN_CRED);
        if (hasBio) {
          showUnlockScreen();
          autoBioPromptTriggeredThisVisit = true;
          setTimeout(() => { unlockWithBiometric(); }, 250);
        } else if (hasPin) {
          showUnlockScreen();
        } else {
          await enterPortal(false, true);
          const initTab = defaultTabForCurrentUser_();
          const initBtn = initTab === "tabEntry" ? document.getElementById("navEntryBtn") : document.querySelector('[data-tab="tabDashboard"]');
          switchMainTab(initTab, initBtn);
        }
      } else {
        showAuthScreen();
      }
    } catch (e) {
      showAuthScreen();
    }
  } else {
    showAuthScreen();
  }
});

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}

function populateStaticDropdowns() {
  const blockSelects = ["regBlock", "filterBlock", "entryFilterBlock", "formBlock", "devPreviewBlock", "targetBlock", "setBlock"];
  blockSelects.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    const prevVal = el.value;
    const firstOpt = el.querySelector('option[value="ALL"]');
    if (el) { el.innerHTML = ""; }
    if (firstOpt) el.appendChild(firstOpt);
    SURGUJA_BLOCKS.forEach(b => {
      const opt = document.createElement("option");
      opt.value = b;
      opt.textContent = getBlockDisplayLabel_(b, currentLang);
      el.appendChild(opt);
    });
    if (prevVal) el.value = prevVal;
  });

  const cadreSelects = ["regCadreSelect", "filterCadre", "entryFilterCadre", "formCadreType", "dirCadre", "devPreviewCadre", "targetCadreType"];
  cadreSelects.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    const prevVal = el.value;
    const firstOpt = el.querySelector('option[value="ALL"]');
    if (el) { el.innerHTML = ""; }
    if (firstOpt) el.appendChild(firstOpt);
    Object.values(CADRE_SCHEMAS).forEach(c => {
      const opt = document.createElement("option");
      opt.value = c.code;
      const cleanTitle = currentLang === "hi"
        ? translateSchemaString_(c.titleHi, "hi")
        : c.titleEn.replace(/ Monthly.*$/i, "");
      opt.textContent = `${c.code} — ${cleanTitle}`;
      el.appendChild(opt);
    });
    if (prevVal) el.value = prevVal;
  });

  selectRegCategory(regCategory || "DEPARTMENT");
}

// ==========================================================================
// AUTHENTICATION & TWO-CATEGORY SIGN UP
// ==========================================================================
function switchAuthTab(tab) {
  document.getElementById("tabLoginBtn").classList.toggle("active", tab === "login");
  document.getElementById("tabRegisterBtn").classList.toggle("active", tab === "register");
  document.getElementById("loginForm").classList.toggle("hidden", tab !== "login");
  document.getElementById("registerForm").classList.toggle("hidden", tab !== "register");
  hideAlert("authAlert");
}

function selectRegCategory(cat) {
  regCategory = cat;
  document.getElementById("catDeptBox").classList.toggle("selected", cat === "DEPARTMENT");
  document.getElementById("catOtherBox").classList.toggle("selected", cat === "CADRE_OTHERS");

  const roleSel = document.getElementById("regRoleSelect");
  if (roleSel) { roleSel.innerHTML = ""; }

  if (cat === "DEPARTMENT") {
    const deptRoles = [
      { value: "BPM", label: "विकासखंड परियोजना प्रबंधक (BPM - Block Mission Manager)" },
      { value: "BLOCK_COORD", label: "ब्लॉक समन्वयक (BC - IBCB / FI / Livelihoods / BRC)" },
      { value: "DMMU_STAFF", label: "जिला कार्यक्रम प्रबंधक (DPM - DMMU सरगुजा)" }
    ];
    deptRoles.forEach(r => {
      const o = document.createElement("option");
      o.value = r.value;
      o.textContent = r.label;
      roleSel.appendChild(o);
    });
    document.getElementById("regCadreWrap").classList.add("hidden");
  } else {
    const otherRoles = [
      { value: "CADRE", label: "सामुदायिक कैडर (PRP / सखी / CRP)" },
      { value: "CLF_ADMIN", label: "संकुल स्तरीय संगठन पदाधिकारी (CLF OB / लेखापाल)" },
      { value: "VO_ADMIN", label: "ग्राम संगठन पदाधिकारी (VO अध्यक्ष / सचिव / कोषाध्यक्ष)" }
    ];
    otherRoles.forEach(r => {
      const o = document.createElement("option");
      o.value = r.value;
      o.textContent = r.label;
      roleSel.appendChild(o);
    });
    document.getElementById("regCadreWrap").classList.remove("hidden");
  }
}

function onRegRoleChange() {
  const role = document.getElementById("regRoleSelect").value;
  document.getElementById("regCadreWrap").classList.toggle("hidden", role !== "CADRE");
}

function toggleApiConfigBox() {
  const el = document.getElementById("apiConfigBox");
  if (el) el.classList.toggle("hidden");
}

function saveGasUrl() {
  const inp = document.getElementById("gasUrlInput");
  const url = inp ? inp.value.trim() : "";
  if (url) {
    localStorage.setItem(STORAGE_KEYS.GAS_URL, url);
    showAlert("authAlert", "Google Apps Script API URL सुरक्षित किया गया।", "success");
  }
}

function payloadToSendWithNewToken(p, newTok) {
  return { ...p, token: newTok };
}

async function apiRequest(payload) {
  const gasUrl = localStorage.getItem(STORAGE_KEYS.GAS_URL) || DEFAULT_GAS_URL;
  if (!gasUrl) {
    throw new Error("Google Apps Script URL is not set in this browser yet.");
  }
  const fp = await getDeviceFingerprint();
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN) || "";
  const fullPayload = {
    ...payload,
    token,
    actorUserId: (currentUser && currentUser.userId) || (realAuthenticatedUser && realAuthenticatedUser.userId) || "",
    deviceFingerprint: fp,
    deviceLabel: getDeviceLabel(),
    previewContext: (realAuthenticatedUser && realAuthenticatedUser.role === "DEVELOPER" && devPreviewState.active)
      ? devPreviewState
      : null
  };

  const postOnce = async (payloadToSend) => {
    const res = await fetch(gasUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payloadToSend)
    });
    const text = await res.text();
    try {
      return JSON.parse(text);
    } catch (parseErr) {
      throw new Error("Apps Script ने वैध JSON नहीं भेजा। सुनिश्चित करें कि 'Who has access: Anyone' पर Deploy किया गया है।");
    }
  };

  let parsed = await postOnce(fullPayload);
  if (parsed && !parsed.ok && String(parsed.error || "").includes("RELOGIN_REQUIRED") && payload.action !== "login") {
    let lastCred = null;
    try { lastCred = JSON.parse(sessionStorage.getItem("bihaan_surguja_last_cred") || "null"); } catch (e) {}
    if (lastCred && lastCred.loginId && lastCred.password) {
      const reLogin = await postOnce({
        action: "login",
        loginId: lastCred.loginId,
        password: lastCred.password,
        deviceFingerprint: fp,
        deviceLabel: getDeviceLabel()
      });
      if (reLogin && reLogin.ok && reLogin.token) {
        localStorage.setItem(STORAGE_KEYS.TOKEN, reLogin.token);
        if (reLogin.user) {
          realAuthenticatedUser = reLogin.user;
          currentUser = reLogin.user;
          localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(reLogin.user));
        }
        parsed = await postOnce({ ...payloadToSendWithNewToken(fullPayload, reLogin.token) });
      }
    }
  }
  return parsed;
}

function buildLocalFallbackUser_(loginId) {
  const cleanId = String(loginId || "USER").trim();
  const upper = cleanId.toUpperCase();
  const isDev = upper.includes("DEV");
  const isDmmu = upper.includes("DMMU") || upper.includes("CEO");
  const isBpm = upper.includes("BPM") || upper.includes("BPO");
  const role = isDev ? "DEVELOPER" : (isDmmu ? "DMMU" : (isBpm ? "BPM" : "CADRE"));
  const cadreType = role === "CADRE" ? "PRP" : "NONE";
  return {
    userId: cleanId,
    fullName: isDev ? "System Architect / Developer" : cleanId,
    category: (isDev || isDmmu || isBpm) ? "DEPARTMENT" : "CADRE_OTHERS",
    role: role,
    cadreType: cadreType,
    block: (isDev || isDmmu) ? "ALL" : "अंबिकापुर (Ambikapur)",
    clf: (isDev || isDmmu || isBpm) ? "ALL" : "Demo CLF (अंबिकापुर)",
    vo: role === "CADRE" ? "Demo VO" : "ALL",
    mobile: "9999999999",
    status: "ACTIVE",
    isAbsoluteAdmin: (isDev || isDmmu)
  };
}

async function handleLoginSubmit(e) {
  if (e && typeof e.preventDefault === "function") {
    e.preventDefault();
  }
  const btn = document.getElementById("loginSubmitBtn");
  if (btn) {
    btn.disabled = true;
    btn.textContent = "...";
  }

  try {
    const loginId = (document.getElementById("loginIdInput").value || "").trim();
    const password = document.getElementById("loginPassInput").value;
    const gasUrl = localStorage.getItem(STORAGE_KEYS.GAS_URL) || DEFAULT_GAS_URL;

    if (!gasUrl) {
      const localUser = buildLocalFallbackUser_(loginId);
      const localToken = "LOCAL_SESSION_" + Date.now();
      localStorage.setItem(STORAGE_KEYS.TOKEN, localToken);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(localUser));
      realAuthenticatedUser = localUser;
      currentUser = localUser;
      devPreviewState = { active: false, role: "DEVELOPER", cadreType: "RBK", block: "अंबिकापुर (Ambikapur)", targetUserId: "" };
      document.getElementById("authScreen").classList.add("hidden");
      document.getElementById("unlockScreen").classList.add("hidden");
      document.getElementById("appShell").classList.remove("hidden");
      await enterPortal(true, true);
      showAlert("globalAlert", currentLang === "en" ? "Signed in (Local mode — add /exec URL in Backend URL or Settings to sync with Google Sheets)." : "लॉगिन सफल (लोकल मोड — Google Sheet सिंक के लिए Backend URL या Settings में /exec URL जोड़ें)।", "success");
      return;
    }

    const data = await apiRequest({ action: "login", loginId, password });

    if (!data || !data.ok) {
      showAlert("authAlert", (data && data.error) || "Invalid Login ID or Password.", "danger");
    } else {
      try {
        sessionStorage.setItem("bihaan_surguja_last_cred", JSON.stringify({ loginId, password }));
      } catch (e) {}
      const keepSignedIn = document.getElementById("rememberMeCheckbox") ? !!document.getElementById("rememberMeCheckbox").checked : true;
      localStorage.setItem("bihaan_surguja_keep_signed_in", keepSignedIn ? "1" : "0");
      localStorage.setItem(STORAGE_KEYS.TOKEN, data.token);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data.user));
      localStorage.setItem("bihaan_surguja_remembered_user", JSON.stringify(data.user));
      if (keepSignedIn) {
        localStorage.setItem("bihaan_surguja_persistent_auth", JSON.stringify({
          userId: data.user.userId,
          savedAt: new Date().toISOString()
        }));
      }
      realAuthenticatedUser = data.user;
      currentUser = data.user;
      devPreviewState = { active: false, role: "DEVELOPER", cadreType: "RBK", block: "अंबिकापुर (Ambikapur)", targetUserId: "" };
      document.getElementById("authScreen").classList.add("hidden");
      document.getElementById("unlockScreen").classList.add("hidden");
      document.getElementById("appShell").classList.remove("hidden");
      await enterPortal(false, true);
      promptSetupPinOrBiometricOnSignin_();
    }
  } catch (err) {
    const rawMsg = (err && err.message) || "Connection error during login.";
    const hintMsg = currentLang === "en"
      ? `${rawMsg} — Check that your Google Apps Script Web App (/exec) is deployed with "Who has access: Anyone" and has been authorized once.`
      : `${rawMsg} — कृपया जाँचें कि Google Apps Script Web App (/exec) 'Who has access: Anyone' पर डिप्लॉय और ऑथराइज़ किया गया है।`;
    showAlert("authAlert", hintMsg, "danger");
  } finally {
    if (btn) btn.disabled = false;
    applyLanguageUI();
  }
}

async function handleRegisterSubmit(e) {
  e.preventDefault();
  try {
    const role = document.getElementById("regRoleSelect").value;
    const payload = {
      action: "register",
      category: regCategory,
      role: role,
      cadreType: role === "CADRE" ? document.getElementById("regCadreSelect").value : "NONE",
      fullName: document.getElementById("regName").value.trim(),
      mobile: document.getElementById("regMobile").value.trim(),
      block: document.getElementById("regBlock").value,
      clf: document.getElementById("regClf").value.trim(),
      vo: document.getElementById("regVo").value.trim(),
      loginId: document.getElementById("regLoginId").value.trim(),
      password: document.getElementById("regPass").value
    };
    const data = await apiRequest(payload);
    if (!data.ok) {
      showAlert("authAlert", data.error, "danger");
    } else {
      showAlert("authAlert", data.message, "success");
      document.getElementById("registerForm").reset();
      switchAuthTab("login");
    }
  } catch (err) {
    showAlert("authAlert", err.message, "danger");
  }
}

async function verifySessionAndEnter() {
  try {
    const gasUrl = localStorage.getItem(STORAGE_KEYS.GAS_URL) || DEFAULT_GAS_URL;
    if (!gasUrl && currentUser) {
      enterPortal(true);
      return;
    }
    if (!navigator.onLine && currentUser) {
      enterPortal(true);
      return;
    }
    const data = await apiRequest({ action: "verifySession" });
    if (data.ok && data.user) {
      realAuthenticatedUser = data.user;
      if (!devPreviewState.active) {
        currentUser = data.user;
      }
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data.user));
      enterPortal();
    } else if (currentUser) {
      enterPortal(true);
    } else {
      showAuthScreen();
    }
  } catch (err) {
    if (currentUser) enterPortal(true);
    else showAuthScreen();
  }
}

// ==========================================================================
// FINGERPRINT (WEBAUTHN) & 4-DIGIT PIN DEVICE UNLOCK
// ==========================================================================
function showUnlockScreen() {
  document.getElementById("authScreen").classList.add("hidden");
  document.getElementById("appShell").classList.add("hidden");
  document.getElementById("unlockScreen").classList.remove("hidden");

  document.getElementById("unlockUserName").textContent = currentUser.fullName;
  document.getElementById("unlockUserRole").textContent = `${currentUser.role} • ${currentUser.block}`;
  pinBuffer = "";
  updatePinDots();

  const hasBio = !!localStorage.getItem(STORAGE_KEYS.WEBAUTHN_CRED);
  document.getElementById("biometricUnlockBtn").classList.toggle("hidden", !hasBio);
}

function enterPinDigit(d) {
  if (pinBuffer.length >= 4) return;
  pinBuffer += d;
  updatePinDots();
  if (pinBuffer.length === 4) {
    verifyPinAndUnlock();
  }
}

function backspacePin() {
  pinBuffer = pinBuffer.slice(0, -1);
  updatePinDots();
}

function clearPin() {
  pinBuffer = "";
  updatePinDots();
}

function updatePinDots() {
  const dots = document.querySelectorAll("#pinDots .pin-dot");
  dots.forEach((dot, idx) => dot.classList.toggle("filled", idx < pinBuffer.length));
}

async function verifyPinAndUnlock() {
  const savedHash = localStorage.getItem(STORAGE_KEYS.PIN_HASH);
  if (!savedHash) {
    pinBuffer = "";
    updatePinDots();
    showAlert("unlockAlert", currentLang === "en" ? "No PIN is set on this device. Sign in with password and set a 4-digit PIN in Settings." : "इस डिवाइस पर कोई PIN सेट नहीं है। पहले पासवर्ड से लॉगिन करें और Settings में 4-अंकों का PIN सेट करें।", "danger");
    return;
  }
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("PIN::" + pinBuffer));
  const hex = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
  if (hex === savedHash) {
    hideAlert("unlockAlert");
    if (currentUser) {
      enterPortal(true);
      verifySessionAndEnter();
    } else {
      await verifySessionAndEnter();
    }
  } else {
    pinBuffer = "";
    updatePinDots();
    showAlert("unlockAlert", currentLang === "en" ? "Incorrect PIN! Try again." : "गलत PIN! पुनः प्रयास करें।", "danger");
  }
}

function bypassLockIfNoPin() {
  if (!localStorage.getItem(STORAGE_KEYS.PIN_HASH) && !localStorage.getItem(STORAGE_KEYS.WEBAUTHN_CRED)) {
    verifySessionAndEnter();
  } else {
    showAlert("unlockAlert", "इस डिवाइस पर सुरक्षा लॉक सक्रिय है। कृपया PIN या फिंगरप्रिंट का उपयोग करें।", "danger");
  }
}

async function saveDevicePin() {
  const pin = document.getElementById("newPinInput").value.trim();
  if (!/^\d{4}$/.test(pin)) {
    showAlert("globalAlert", "कृपया ठीक 4 अंकों का संख्यात्मक PIN दर्ज करें।", "danger");
    return;
  }
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("PIN::" + pin));
  const hex = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
  localStorage.setItem(STORAGE_KEYS.PIN_HASH, hex);
  document.getElementById("newPinInput").value = "";
  showAlert("globalAlert", "4-अंकों का डिवाइस PIN सफलतापूर्वक सेट हो गया।", "success");
}

async function registerDeviceBiometric() {
  if (!window.PublicKeyCredential) {
    showAlert("globalAlert", "यह ब्राउज़र/डिवाइस बायोमेट्रिक WebAuthn का समर्थन नहीं करता।", "danger");
    return;
  }
  try {
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    const userIdBytes = new TextEncoder().encode(currentUser.userId);
    const cred = await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: { name: "CGSRLM बिहान सरगुजा" },
        user: { id: userIdBytes, name: currentUser.userId, displayName: currentUser.fullName },
        pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
        authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required" },
        timeout: 60000
      }
    });
    const rawId = btoa(String.fromCharCode(...new Uint8Array(cred.rawId)));
    localStorage.setItem(STORAGE_KEYS.WEBAUTHN_CRED, rawId);
    document.getElementById("biometricStatusText").textContent = "✅ इस डिवाइस पर फिंगरप्रिंट / बायोमेट्रिक लॉक सक्रिय है।";
    showAlert("globalAlert", "फिंगरप्रिंट / बायोमेट्रिक सुरक्षा सफलतापूर्वक जुड़ गई।", "success");
  } catch (err) {
    showAlert("globalAlert", "बायोमेट्रिक पंजीकरण रद्द या असफल: " + err.message, "danger");
  }
}

async function unlockWithBiometric() {
  try {
    const rawIdB64 = localStorage.getItem(STORAGE_KEYS.WEBAUTHN_CRED);
    if (!rawIdB64) return;
    const rawId = Uint8Array.from(atob(rawIdB64), c => c.charCodeAt(0));
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    await navigator.credentials.get({
      publicKey: {
        challenge,
        allowCredentials: [{ type: "public-key", id: rawId }],
        userVerification: "required",
        timeout: 60000
      }
    });
    await verifySessionAndEnter();
  } catch (err) {
    document.getElementById("unlockScreen").classList.add("hidden");
    document.getElementById("authScreen").classList.remove("hidden");
    showAlert(
      "authAlert",
      currentLang === "en"
        ? "Fingerprint cancelled or failed. Use your PIN or sign in with Login ID & Password."
        : "फ़िंगरप्रिंट रद्द या विफल रहा। PIN या लॉगिन आईडी व पासवर्ड का उपयोग करें।",
      "danger"
    );
  }
}

function lockAppNow() {
  showUnlockScreen();
}

async function logoutUser() {
  try { await apiRequest({ action: "logout" }); } catch (e) {}
  localStorage.removeItem(STORAGE_KEYS.TOKEN);
  localStorage.removeItem(STORAGE_KEYS.USER);
  currentUser = null;
  showAuthScreen();
}

let autoBioPromptTriggeredThisVisit = false;

function showAuthScreen() {
  document.getElementById("authScreen").classList.remove("hidden");
  document.getElementById("unlockScreen").classList.add("hidden");
  document.getElementById("appShell").classList.add("hidden");

  const hasBio = !!localStorage.getItem(STORAGE_KEYS.WEBAUTHN_CRED);
  const savedUserStr = localStorage.getItem(STORAGE_KEYS.USER) || localStorage.getItem("bihaan_surguja_remembered_user");
  if (hasBio && !autoBioPromptTriggeredThisVisit && savedUserStr) {
    try {
      const u = JSON.parse(savedUserStr);
      if (u && u.userId) {
        currentUser = u;
        realAuthenticatedUser = u;
        autoBioPromptTriggeredThisVisit = true;
        setTimeout(() => {
          triggerAutoLoginBiometric_();
        }, 250);
      }
    } catch (e) {}
  }
}

async function triggerAutoLoginBiometric_() {
  if (!localStorage.getItem(STORAGE_KEYS.WEBAUTHN_CRED) || !window.PublicKeyCredential) return;
  try {
    const rawIdB64 = localStorage.getItem(STORAGE_KEYS.WEBAUTHN_CRED);
    const rawId = Uint8Array.from(atob(rawIdB64), c => c.charCodeAt(0));
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    await navigator.credentials.get({
      publicKey: {
        challenge,
        allowCredentials: [{ type: "public-key", id: rawId }],
        userVerification: "required",
        timeout: 45000
      }
    });
    await verifySessionAndEnter();
  } catch (err) {
    // User cancelled or biometric unavailable -> stay on auth screen so they can use PIN or Login ID & Password
    document.getElementById("authScreen").classList.remove("hidden");
    document.getElementById("unlockScreen").classList.add("hidden");
    showAlert(
      "authAlert",
      currentLang === "en"
        ? "Fingerprint cancelled or unavailable. You can use PIN or sign in with Login ID & Password below."
        : "फ़िंगरप्रिंट रद्द या उपलब्ध नहीं है। आप नीचे PIN या लॉगिन आईडी व पासवर्ड से प्रवेश कर सकते हैं।",
      "danger"
    );
  }
}

// ==========================================================================
// MAIN PORTAL INITIALIZATION & ROLE-BASED ACCESS ENFORCEMENT
// ==========================================================================
async function enterPortal(skipSync = false, freshLogin = false) {
  if (!realAuthenticatedUser) realAuthenticatedUser = currentUser;
  document.getElementById("authScreen").classList.add("hidden");
  document.getElementById("unlockScreen").classList.add("hidden");
  document.getElementById("appShell").classList.remove("hidden");

  const isRealDev = realAuthenticatedUser && realAuthenticatedUser.role === "DEVELOPER";
  document.getElementById("devPerspectiveBar").classList.toggle("hidden", !isRealDev);

  const isAbsAdmin = !!(currentUser && ["DMMU", "ZILLA_CEO", "DEVELOPER"].includes(currentUser.role)); // DMMU, ZILLA_CEO, DEVELOPER
  document.getElementById("headerUserSubtitle").textContent =
    `${currentUser.fullName} | ${currentUser.block}${currentUser.clf && currentUser.clf !== "ALL" ? " • " + currentUser.clf : ""}`;
  document.getElementById("headerRoleBadge").textContent =
    isAbsAdmin ? `${currentUser.role} (पूर्ण अधिकार)` : `${currentUser.role}${currentUser.cadreType !== "NONE" ? " • " + currentUser.cadreType : ""}`;

  // Configure Role-Based UI Visibility
  const nAdm = document.getElementById("navAdminBtn"); if (nAdm) nAdm.classList.toggle("hidden", !(isAbsAdmin || currentUser.role === "BPM" || currentUser.role === "CLF_ADMIN"));
  document.getElementById("districtDirectiveCard").classList.toggle("hidden", !isAbsAdmin);
  document.getElementById("adminSystemSettingsCard").classList.toggle("hidden", !isAbsAdmin);
  const aLog = document.getElementById("auditLogCard"); if (aLog) aLog.classList.toggle("hidden", !isAbsAdmin);
  const sUsersCard = document.getElementById("settingsUsersCard");
  if (sUsersCard) sUsersCard.classList.toggle("hidden", !(isAbsAdmin || currentUser.role === "BPM" || currentUser.role === "CLF_ADMIN"));
  const sAuditCard = document.getElementById("settingsAuditLogCard");
  if (sAuditCard) sAuditCard.classList.toggle("hidden", !isAbsAdmin);
  const sDelCard = document.getElementById("settingsDeletedCard");
  if (sDelCard) sDelCard.classList.toggle("hidden", !isAbsAdmin);
  const pPolCard = document.getElementById("photoPolicyCard");
  if (pPolCard) pPolCard.classList.toggle("hidden", !isAbsAdmin);
  if (typeof data !== "undefined") {}
  syncPolicyToggleButtons_();
  syncHonorariumSlabsUi_();
  const nDel = document.getElementById("navDeletedBtn"); if (nDel) nDel.classList.toggle("hidden", !isAbsAdmin);
  const canAccessTargets = !!(isAbsAdmin || (currentUser && currentUser.role === "BPM"));
  enforceRoleVisibility_();
  const navTgtBtn = document.getElementById("navTargetsBtn");
  if (navTgtBtn) {
    navTgtBtn.classList.toggle("hidden", !canAccessTargets);
    const lbl = navTgtBtn.querySelector(".nav-lbl");
    if (lbl) {
      lbl.textContent = isAbsAdmin
        ? (currentLang === "en" ? "Targets" : "लक्ष्य तय करें")
        : (currentLang === "en" ? "Suggest Target" : "लक्ष्य सुझाव");
    }
  }
  const tgtTitleEl = document.getElementById("targetPanelTitle");
  const tgtSubmitBtn = document.getElementById("targetSubmitBtn");
  if (tgtTitleEl) {
    tgtTitleEl.textContent = isAbsAdmin
      ? "🎯 Fix & Approve Monthly KPI Targets (CEO ZP / DMMU Surguja)"
      : "🎯 Suggest Monthly KPI Targets (BPO / BPM Proposal — Pending DMMU Approval)";
  }
  if (tgtSubmitBtn) {
    tgtSubmitBtn.textContent = isAbsAdmin ? "✅ Fix & Approve Targets" : "📤 Submit Target Suggestion";
  }
  if (!canAccessTargets && !document.getElementById("tabTargets").classList.contains("hidden")) {
    switchMainTab("tabDashboard", document.querySelector("[data-tab=tabDashboard]"));
  }
  const jmpBtn = document.getElementById("jumpToSetTargetBtn");
  if (jmpBtn) jmpBtn.classList.toggle("hidden", !isAbsAdmin);
  const addKpiBtn = document.querySelector('[data-i18n="addCustomKpiBtn"]');
  if (addKpiBtn) addKpiBtn.classList.toggle("hidden", !isAbsAdmin);

  const t = I18N[currentLang] || I18N.en;
  const isCadreUser = currentUser.role === "CADRE";

  // Cadres see Dashboard & Grade only (no marks, no honorarium, no approval dropdown, no reviewer remarks)
  document.getElementById("totalScoreFieldWrap").classList.toggle("hidden", isCadreUser);
  document.getElementById("honorariumFieldWrap").classList.toggle("hidden", isCadreUser);
  document.getElementById("approvalActionWrap").classList.toggle("hidden", isCadreUser);
  document.getElementById("reviewerRemarksWrap").classList.toggle("hidden", isCadreUser);
  document.getElementById("gradeFieldWrap").classList.toggle("hidden", isCadreUser);

  // Honorarium KPI card is only for District & above / reviewers, not Cadres
  const honStatBox = document.getElementById("statHonorarium") ? document.getElementById("statHonorarium").closest(".stat-box") : null;
  const avgStatBox = document.getElementById("statAvgScore") ? document.getElementById("statAvgScore").closest(".stat-box") : null;
  if (honStatBox) honStatBox.classList.toggle("hidden", isCadreUser);
  if (avgStatBox) avgStatBox.classList.toggle("hidden", isCadreUser);
  applyHonorariumAccess_();

  if (isCadreUser) {
    document.getElementById("filterBlockWrap").classList.add("hidden");
    document.getElementById("filterCadreWrap").classList.add("hidden");
    document.getElementById("analyticsChartsSection").classList.add("hidden");
    if (document.getElementById("accessScopeNote")) document.getElementById("accessScopeNote").textContent = t.cadreScopeNote;
  } else if (!isAbsAdmin) {
    document.getElementById("filterBlockWrap").classList.toggle("hidden", currentUser.role === "BPM" || currentUser.role === "CLF_ADMIN" || currentUser.role === "VO_ADMIN");
    document.getElementById("filterCadreWrap").classList.remove("hidden");
    const isSingleClusterOrVo = ["VO_ADMIN", "CLF_ADMIN"].includes(currentUser.role);
    document.getElementById("analyticsChartsSection").classList.toggle("hidden", isSingleClusterOrVo);
    if (document.getElementById("accessScopeNote")) document.getElementById("accessScopeNote").textContent = `${t.otherScopeNote} (${currentUser.block} / ${currentUser.clf})`;
  } else {
    document.getElementById("filterBlockWrap").classList.remove("hidden");
    document.getElementById("filterCadreWrap").classList.remove("hidden");
    document.getElementById("analyticsChartsSection").classList.remove("hidden");
    if (document.getElementById("accessScopeNote")) document.getElementById("accessScopeNote").textContent = t.adminScopeNote;
  }

  // Populate Settings Account Info
  document.getElementById("setUserId").value = currentUser.userId;
  document.getElementById("setRoleInfo").value = `${currentUser.category} — ${currentUser.role} (${currentUser.cadreType})`;
  document.getElementById("setJurisdiction").value = `Block: ${currentUser.block} | CLF: ${currentUser.clf} | VO: ${currentUser.vo}`;
  document.getElementById("setFullName").value = currentUser.fullName;
  document.getElementById("setMobile").value = currentUser.mobile || "";
  if (document.getElementById("setBlock") && currentUser.block && currentUser.block !== "ALL") document.getElementById("setBlock").value = currentUser.block;
  if (document.getElementById("setClf")) document.getElementById("setClf").value = (currentUser.clf && currentUser.clf !== "ALL") ? currentUser.clf : "";
  if (document.getElementById("setVo")) document.getElementById("setVo").value = (currentUser.vo && currentUser.vo !== "ALL") ? currentUser.vo : "";
  if (document.getElementById("setGp")) document.getElementById("setGp").value = currentUser.gp || "";
  if (document.getElementById("setAllocVo")) document.getElementById("setAllocVo").value = currentUser.allocatedVO || "";
  if (document.getElementById("setAllocShg")) document.getElementById("setAllocShg").value = currentUser.allocatedSHG || "";
  const aGas = document.getElementById("adminGasUrl"); if (aGas) aGas.value = localStorage.getItem(STORAGE_KEYS.GAS_URL) || "";
  const rawCachedGs = localStorage.getItem("bihaan_surguja_gsheet_url") || "";
  const cachedGsUrl = isValidGoogleSheetUrl_(rawCachedGs) ? rawCachedGs : DEFAULT_MASTER_SHEET_URL;
  const dLink = document.getElementById("gsheetDirectLink");
  if (dLink) dLink.classList.toggle("hidden", !isAbsAdmin);
  if (isAbsAdmin && cachedGsUrl) {
    const aBtn = document.getElementById("adminGsheetBtn");
    if (aBtn) aBtn.href = cachedGsUrl;
    const sUrlInp = document.getElementById("adminMasterSheetUrlInput");
    if (sUrlInp) sUrlInp.value = cachedGsUrl;
    if (dLink) dLink.href = cachedGsUrl;
  }

  if (localStorage.getItem(STORAGE_KEYS.WEBAUTHN_CRED)) {
    document.getElementById("biometricStatusText").textContent = "✅ इस डिवाइस पर फिंगरप्रिंट / बायोमेट्रिक लॉक सक्रिय है।";
  }

  adminFormSubpageOpen = false;
  resetReportForm();
  configureEntryTabForRole_();
  mergeLocalReports_();
  enforceScoreColumnVisibility_();
  if (freshLogin) {
    const defTab = defaultTabForCurrentUser_();
    const defBtn = defTab === "tabEntry" ? document.getElementById("navEntryBtn") : document.querySelector('[data-tab="tabDashboard"]');
    switchMainTab(defTab, defBtn);
  }
  if (!skipSync) await syncData();
  else renderDashboard();
}


function enforceRoleVisibility_() {
  const effectiveRole = (devPreviewState && devPreviewState.active)
    ? devPreviewState.role
    : (currentUser && currentUser.role);
  const isAbs = !!(currentUser && currentUser.isAbsoluteAdmin) && (!devPreviewState || !devPreviewState.active || ["DMMU", "ZILLA_CEO", "DEVELOPER"].includes(effectiveRole));
  const canFixTargets = isAbs;
  const canSuggestTargets = (effectiveRole === "BPM");
  const canAccessTargets = canFixTargets || canSuggestTargets;

  const navTgt = document.getElementById("navTargetsBtn");
  const tabTgt = document.getElementById("tabTargets");

  if (navTgt) {
    if (canAccessTargets) {
      navTgt.classList.remove("hidden");
      navTgt.style.removeProperty("display");
    } else {
      navTgt.classList.add("hidden");
      navTgt.style.setProperty("display", "none", "important");
    }
    const lbl = navTgt.querySelector(".nav-lbl");
    if (lbl) {
      lbl.textContent = canFixTargets
        ? (currentLang === "en" ? "Targets" : "लक्ष्य तय करें")
        : (currentLang === "en" ? "Suggest Target" : "लक्ष्य सुझाव");
    }
  }

  const tgtTitleEl = document.getElementById("targetPanelTitle");
  const tgtSubmitBtn = document.getElementById("targetSubmitBtn");
  if (tgtTitleEl) {
    tgtTitleEl.textContent = canFixTargets
      ? "🎯 Fix & Approve Monthly KPI Targets (CEO ZP / DMMU Surguja)"
      : "🎯 Suggest Monthly KPI Targets (BPM Proposal — Pending DMMU Approval)";
  }
  if (tgtSubmitBtn) {
    tgtSubmitBtn.textContent = canFixTargets ? "✅ Fix & Approve Targets" : "📤 Submit Target Suggestion";
  }

  if (tabTgt && !canAccessTargets) {
    tabTgt.classList.add("hidden");
    tabTgt.style.setProperty("display", "none", "important");
    if (!tabTgt.classList.contains("hidden") || document.getElementById("tabDashboard").classList.contains("hidden")) {
      const defTab2 = defaultTabForCurrentUser_();
      ["tabEntry", "tabDashboard", "tabTargets", "tabSettings"].forEach(id => {
        const sec = document.getElementById(id);
        if (sec) sec.classList.toggle("hidden", id !== defTab2);
      });
      document.querySelectorAll("#mainNavTabs .nav-btn").forEach(b => {
        b.classList.toggle("active", b.getAttribute("data-tab") === defTab2);
      });
    }
  } else if (tabTgt && canAccessTargets) {
    tabTgt.style.removeProperty("display");
  }
}

function switchMainTab(tabId, btnEl) {
  const isAbs = !!(currentUser && currentUser.isAbsoluteAdmin);
  const effR = (devPreviewState && devPreviewState.active) ? devPreviewState.role : (currentUser && currentUser.role);
  const canTgt = !!(isAbs || effR === "BPM");
  if (tabId === "tabTargets" && !canTgt) {
    tabId = "tabDashboard";
    btnEl = document.querySelector("[data-tab=tabDashboard]");
  }
  if (tabId === "tabHonorarium" && !isCurrentUserDmmuOrAbove_()) {
    tabId = "tabDashboard";
    btnEl = document.querySelector("[data-tab=tabDashboard]");
  }
  const allTabs = ["tabDashboard", "tabHonorarium", "tabEntry", "tabTargets", "tabAdmin", "tabDeleted", "tabSettings"];
  allTabs.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add("hidden");
  });
  const targetSec = document.getElementById(tabId) || document.getElementById("tabDashboard");
  if (targetSec) {
    targetSec.classList.remove("hidden");
    targetSec.style.removeProperty("display");
  }
  document.querySelectorAll("#mainNavTabs .nav-btn").forEach(b => b.classList.remove("active"));
  const activeBtn = btnEl || document.querySelector(`#mainNavTabs .nav-btn[data-tab="${tabId}"]`);
  if (activeBtn) activeBtn.classList.add("active");

  if (tabId === "tabSettings" && currentUser) {
    document.getElementById("setUserId").value = currentUser.userId || "";
    document.getElementById("setRoleInfo").value = `${currentUser.category || ""} — ${currentUser.role || ""} (${currentUser.cadreType || ""})`;
    document.getElementById("setJurisdiction").value = `Block: ${currentUser.block || ""} | CLF: ${currentUser.clf || ""} | VO: ${currentUser.vo || ""}`;
    document.getElementById("setFullName").value = currentUser.fullName || "";
    document.getElementById("setMobile").value = currentUser.mobile || "";
  }
  if (tabId === "tabDeleted" || (tabId === "tabSettings" && currentUser && currentUser.isAbsoluteAdmin)) {
    try { loadDeletedRecords(); } catch (e) {}
    try { loadAuditLogs(); } catch (e) {}
  }
  if (tabId === "tabTargets") {
    try { loadTargetFormKpis(); renderSavedTargetsTable(); } catch (e) {}
  }
  if (tabId === "tabEntry") {
    try {
      configureEntryTabForRole_();
    } catch (e) {}
  }
  if (tabId === "tabHonorarium") {
    try {
      renderHonorariumTab();
    } catch (e) {}
  }
  if (tabId === "tabSettings") {
    try {
      applyDmmuSettingsAuthority_();
    } catch (e) {}
  }
}

function applyHonorariumAccess_() {
  const canSee = isCurrentUserDmmuOrAbove_();
  const navBtn = document.getElementById("navHonorariumBtn");
  if (navBtn) navBtn.classList.toggle("hidden", !canSee);
  const honSec = document.getElementById("tabHonorarium");
  const trendCard = document.getElementById("honorariumTrendCard");
  if (trendCard) trendCard.classList.toggle("hidden", !canSee);
  const honStatBox = document.getElementById("statHonorarium") ? document.getElementById("statHonorarium").closest(".stat-box") : null;
  if (honStatBox) honStatBox.classList.toggle("hidden", !canSee);
  if (!canSee) {
    if (honorariumChartInstance) { honorariumChartInstance.destroy(); honorariumChartInstance = null; }
    if (honTabChartInstance) { honTabChartInstance.destroy(); honTabChartInstance = null; }
    const honBody = document.getElementById("honorariumJustificationBody");
    if (honBody) honBody.innerHTML = "";
    if (honSec && !honSec.classList.contains("hidden")) {
      switchMainTab("tabDashboard", document.querySelector("[data-tab=tabDashboard]"));
    }
  }
  return canSee;
}

function isCurrentUserDmmuOrAbove_() {
  if (!currentUser || !currentUser.role) return false;
  if (devPreviewState && devPreviewState.active) {
    return ["DMMU", "ZILLA_CEO", "DEVELOPER"].includes(devPreviewState.role);
  }
  return ["DMMU", "ZILLA_CEO", "DEVELOPER"].includes(currentUser.role);
}

function enforceScoreColumnVisibility_() {
  const showScoreCols = isCurrentUserDmmuOrAbove_();
  const appShell = document.getElementById("appShell");
  if (appShell) appShell.classList.toggle("hide-marks-for-non-dmmu", !showScoreCols);
  const pctTh = document.getElementById("kpiPctColHeader");
  const marksTh = document.getElementById("kpiMarksColHeader");
  if (pctTh) pctTh.classList.toggle("hidden", !showScoreCols);
  if (marksTh) marksTh.classList.toggle("hidden", !showScoreCols);

  document.querySelectorAll("#dynamicKpiBody tr").forEach(tr => {
    if (!tr.dataset.kpiId) {
      const firstTd = tr.querySelector("td");
      if (firstTd && firstTd.hasAttribute("colspan")) {
        firstTd.setAttribute("colspan", showScoreCols ? "7" : "5");
      }
      return;
    }
    const tds = tr.querySelectorAll("td");
    if (tds.length >= 7) {
      tds[4].classList.toggle("hidden", !showScoreCols);
      tds[5].classList.toggle("hidden", !showScoreCols);
    }
    tr.querySelectorAll(".kpi-max-marks, .kpi-marks").forEach(inp => {
      if (!showScoreCols) {
        inp.setAttribute("readonly", "readonly");
        inp.setAttribute("disabled", "disabled");
        inp.classList.add("hidden");
      } else {
        inp.removeAttribute("disabled");
        inp.classList.remove("hidden");
        if (inp.type === "number") {
          inp.removeAttribute("readonly");
        }
      }
    });
  });
}

let adminFormSubpageOpen = false;

function defaultTabForCurrentUser_() {
  const effRole = (devPreviewState && devPreviewState.active)
    ? devPreviewState.role
    : (currentUser && currentUser.role);
  return effRole === "CADRE" ? "tabEntry" : "tabDashboard";
}

function configureEntryTabForRole_() {
  const isAbs = isCurrentUserDmmuOrAbove_();
  const listCard = document.getElementById("adminSubmittedReportsInEntryCard");
  const formCard = document.getElementById("entryFormCard");
  const backBtn = document.getElementById("btnBackToAdminReports");
  const fillNewBtn = document.getElementById("btnFillNewReportAdmin");

  const canAdminFill = !!(allowDmmuMonthlyReview || (realAuthenticatedUser && realAuthenticatedUser.role === "DEVELOPER") || (currentUser && currentUser.role === "DEVELOPER"));
  if (fillNewBtn) fillNewBtn.classList.toggle("hidden", !canAdminFill);

  if (isAbs) {
    if (adminFormSubpageOpen) {
      if (listCard) listCard.classList.add("hidden");
      if (formCard) {
        formCard.classList.remove("hidden");
        formCard.style.removeProperty("display");
      }
      if (backBtn) backBtn.classList.remove("hidden");
    } else {
      if (listCard) {
        listCard.classList.remove("hidden");
        listCard.style.removeProperty("display");
      }
      if (formCard) {
        formCard.classList.add("hidden");
        formCard.style.setProperty("display", "none", "important");
      }
      if (backBtn) backBtn.classList.add("hidden");
      renderEntryAdminReportsList();
    }
  } else {
    adminFormSubpageOpen = false;
    if (listCard) listCard.classList.add("hidden");
    if (formCard) {
      formCard.classList.remove("hidden");
      formCard.style.removeProperty("display");
    }
    if (backBtn) backBtn.classList.add("hidden");
  }
}

function openAdminNewFormSubpage() {
  const canAdminFill = !!(allowDmmuMonthlyReview || (realAuthenticatedUser && realAuthenticatedUser.role === "DEVELOPER") || (currentUser && currentUser.role === "DEVELOPER"));
  if (!canAdminFill) {
    showAlert("globalAlert", currentLang === "en" ? "Monthly review form entry for DMMU & above is currently turned OFF by Developer in Settings." : "Developer द्वारा Settings में DMMU व ऊपर के लिए मासिक समीक्षा फॉर्म बंद है।", "danger");
    return;
  }
  adminFormSubpageOpen = true;
  resetReportForm();
  configureEntryTabForRole_();
}

function closeAdminFormSubpage() {
  adminFormSubpageOpen = false;
  resetReportForm();
  configureEntryTabForRole_();
}

function handleFormCancelBtn() {
  if (isCurrentUserDmmuOrAbove_()) {
    closeAdminFormSubpage();
  } else {
    resetReportForm();
    switchMainTab("tabDashboard", document.querySelector("[data-tab=tabDashboard]"));
  }
}

function openFillMonthlyReviewForm() {
  openAdminNewFormSubpage();
}

async function submitCorrectionSuggestion() {
  const reportId = (document.getElementById("editingReportId") && document.getElementById("editingReportId").value) || "";
  const msg = (document.getElementById("formCorrectionSuggestion") && document.getElementById("formCorrectionSuggestion").value.trim()) || "";
  if (!msg) {
    showAlert("globalAlert", currentLang === "en" ? "Please describe the correction you want to suggest." : "कृपया सुधार सुझाव का विवरण दर्ज करें।", "danger");
    return;
  }
  const rep = allReports.find(r => r.reportId === reportId);
  if (rep) {
    rep.correctionSuggestion = `[${(currentUser && currentUser.fullName) || "User"}]: ${msg}`;
    saveReportLocally_(rep);
  }
  try {
    await apiRequest({
      action: "suggestReportCorrection",
      reportId: reportId,
      suggestion: msg,
      suggestedBy: (currentUser && currentUser.userId) || ""
    });
  } catch (e) {}
  document.getElementById("formCorrectionSuggestion").value = "";
  showAlert("globalAlert", currentLang === "en" ? "✅ Correction suggestion sent to DMMU for review!" : "✅ सुधार सुझाव DMMU को भेज दिया गया है!", "success");
}

async function syncData() {
  try {
    const gasUrl = localStorage.getItem(STORAGE_KEYS.GAS_URL) || DEFAULT_GAS_URL;
    if (!gasUrl) {
      mergeLocalTargets_();
    mergeLocalReports_();
      renderDashboard();
      renderSavedTargetsTable();
      return;
    }
    await flushOfflineQueue();
    let data = null;
    try {
      data = await apiRequest({ action: "getDashboardData", filters: {} });
    } catch (postErr) {
      data = null;
    }
    if (!data || !data.ok) {
      try {
        const sep = gasUrl.indexOf("?") === -1 ? "?" : "&";
        const gRes = await fetch(gasUrl + sep + "action=getDashboardData&_t=" + Date.now());
        const gTxt = await gRes.text();
        const gJson = JSON.parse(gTxt);
        if (gJson && gJson.ok) {
          data = gJson;
        }
      } catch (getErr) {}
    }
    if (!data || !data.ok) {
      showAlert("globalAlert", (data && data.error) || "Unable to reach Google Sheet sync endpoint. Check connection and tap Sync.", "danger");
      mergeLocalTargets_();
      mergeLocalReports_();
      renderDashboard();
      return;
    }
    const serverReports = (Array.isArray(data.reports) ? data.reports : []).map(r => ({
      ...r,
      monthYear: normalizeMonthYearValue_(r.monthYear) || r.monthYear
    }));
    const serverIds = new Set(serverReports.map(r => r.reportId));
    let localOnlyReports = [];
    try {
      const locAll = JSON.parse(localStorage.getItem("bihaan_surguja_local_reports") || "[]");
      const queueAll = JSON.parse(localStorage.getItem(STORAGE_KEYS.OFFLINE_QUEUE) || "[]");
      const pendingIds = new Set(queueAll.map(q => q.reportId));
      localOnlyReports = locAll.filter(r => pendingIds.has(r.reportId) && !serverIds.has(r.reportId));
    } catch (e) {}
    allReports = [...localOnlyReports, ...serverReports];
    try { localStorage.setItem("bihaan_surguja_local_reports", JSON.stringify(allReports.slice(0, 300))); } catch (e) {}
    allUsers = data.users || [];
    allTargets = data.targets || [];
    if (typeof data.allowGeoGalleryUpload === "boolean") {
      allowGeoGalleryUpload = data.allowGeoGalleryUpload;
      localStorage.setItem("bihaan_allow_geo_gallery", allowGeoGalleryUpload ? "true" : "false");
    }
    if (typeof data.allowDmmuMonthlyReview === "boolean") {
      allowDmmuMonthlyReview = data.allowDmmuMonthlyReview;
      localStorage.setItem("bihaan_allow_dmmu_review", allowDmmuMonthlyReview ? "true" : "false");
    }
    if (data.dmmuSubSettingsJson) {
      try {
        dmmuSubSettings = JSON.parse(data.dmmuSubSettingsJson);
        localStorage.setItem("bihaan_dmmu_sub_settings", JSON.stringify(dmmuSubSettings));
      } catch (e) {}
    }
    syncPolicyToggleButtons_();
    mergeLocalTargets_();
    mergeLocalReports_();
    gsheetMasterUrl = data.gsheetUrl || localStorage.getItem("bihaan_surguja_gsheet_url") || "";
    if (data.gsheetUrl) localStorage.setItem("bihaan_surguja_gsheet_url", data.gsheetUrl);

    // Only DMMU, Zilla CEO, and Developer get direct Google Sheet URL
    const gsLink = document.getElementById("gsheetDirectLink");
    const adminGsBtn = document.getElementById("adminGsheetBtn");
    if (currentUser.isAbsoluteAdmin && gsheetMasterUrl) {
      gsLink.href = gsheetMasterUrl;
      gsLink.classList.remove("hidden");
      adminGsBtn.href = gsheetMasterUrl;
      const sUrlInp = document.getElementById("adminMasterSheetUrlInput");
      if (sUrlInp) sUrlInp.value = gsheetMasterUrl;
    } else {
      gsLink.classList.add("hidden");
    }

    populateMonthFilter();
    populateClfFilter();
    renderDashboard();
    renderSavedTargetsTable();
    renderUsersTable();
    if (currentUser.isAbsoluteAdmin) {
      loadAuditLogs();
    }
  } catch (err) {
    showAlert("globalAlert", "Sync notice: " + err.message, "danger");
  }
}

function populateMonthFilter() {
  const sel = document.getElementById("filterMonth");
  const current = sel.value;
  const months = [...new Set(allReports.map(r => normalizeMonthYearValue_(r.monthYear) || r.monthYear).filter(Boolean))].sort().reverse();
  if (sel) { sel.innerHTML = '<option value="ALL">सभी माह (All Months)</option>'; }
  months.forEach(m => {
    const opt = document.createElement("option");
    opt.value = m;
    opt.textContent = m;
    sel.appendChild(opt);
  });
  if (months.includes(current)) sel.value = current;
  const eSel = document.getElementById("entryFilterMonth");
  if (eSel) {
    const eCurr = eSel.value;
    if (eSel) { eSel.innerHTML = '<option value="ALL">All Months</option>'; }
    months.forEach(m => {
      const o = document.createElement("option");
      o.value = m;
      o.textContent = m;
      eSel.appendChild(o);
    });
    if (months.includes(eCurr)) eSel.value = eCurr;
  }
}

// ==========================================================================
// DASHBOARD ANALYTICS, CHARTS & REPORTS TABLE
// ==========================================================================

function populateClfFilter() {
  const sel = document.getElementById("filterClf");
  if (!sel) return;
  const current = sel.value;
  const bFilter = (document.getElementById("filterBlock") && document.getElementById("filterBlock").value) || "ALL";
  const scoped = bFilter === "ALL" ? allReports : allReports.filter(r => r.block === bFilter);
  const clfs = [...new Set(scoped.map(r => r.clf).filter(Boolean))].sort();
  if (sel) { sel.innerHTML = '<option value="ALL">All CLFs</option>'; }
  clfs.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    sel.appendChild(opt);
  });
  if (clfs.includes(current)) sel.value = current;
  else sel.value = "ALL";
  populateVoAndCadrePersonFilters_();
}

function populateVoAndCadrePersonFilters_() {
  const bFilter = (document.getElementById("filterBlock") && document.getElementById("filterBlock").value) || "ALL";
  const clfFilter = (document.getElementById("filterClf") && document.getElementById("filterClf").value) || "ALL";
  const cFilter = (document.getElementById("filterCadre") && document.getElementById("filterCadre").value) || "ALL";

  const scoped = allReports.filter(r =>
    (bFilter === "ALL" || r.block === bFilter) &&
    (clfFilter === "ALL" || r.clf === clfFilter) &&
    (cFilter === "ALL" || r.cadreType === cFilter)
  );

  const voSel = document.getElementById("filterVo");
  if (voSel) {
    const prevVo = voSel.value;
    const vos = [...new Set(scoped.map(r => r.vo).filter(Boolean))].sort();
    if (voSel) { voSel.innerHTML = '<option value="ALL">All VOs</option>'; }
    vos.forEach(v => {
      const o = document.createElement("option");
      o.value = v;
      o.textContent = v;
      voSel.appendChild(o);
    });
    voSel.value = vos.includes(prevVo) ? prevVo : "ALL";
  }

  const voFilterVal = (voSel && voSel.value) || "ALL";
  const personSel = document.getElementById("filterCadrePerson");
  if (personSel) {
    const prevP = personSel.value;
    const peopleScoped = voFilterVal === "ALL" ? scoped : scoped.filter(r => r.vo === voFilterVal);
    const names = [...new Set(peopleScoped.map(r => r.cadreName).filter(Boolean))].sort();
    if (personSel) { personSel.innerHTML = '<option value="ALL">All Cadres / Persons</option>'; }
    names.forEach(nm => {
      const o = document.createElement("option");
      o.value = nm;
      o.textContent = nm;
      personSel.appendChild(o);
    });
    personSel.value = names.includes(prevP) ? prevP : "ALL";
  }
}

function toggleGradeCardFilter_(g) {
  selectedGradeFilter = (selectedGradeFilter === g) ? "ALL" : g;
  renderDashboard();
}

function getFixedTargetForKpi_(cadreCode, kpiId) {
  if (!Array.isArray(allTargets) || !allTargets.length) return "";
  const m = (document.getElementById("formMonthYear") && document.getElementById("formMonthYear").value) || "";
  const b = (document.getElementById("formBlock") && document.getElementById("formBlock").value) || "ALL";
  const c = ((document.getElementById("formClf") && document.getElementById("formClf").value) || "").trim().toLowerCase();

  const matching = allTargets.filter(t => t.cadreType === cadreCode && (!t.monthYear || t.monthYear === m) && (!t.approvalStatus || t.approvalStatus === "APPROVED"));
  // Priority 1: Exact Month + Block + CLF
  let rule = matching.find(t => t.block === b && t.clf && t.clf.toLowerCase() !== "all" && t.clf.toLowerCase() === c);
  // Priority 2: Exact Month + Block + ALL CLFs
  if (!rule) rule = matching.find(t => t.block === b && (!t.clf || t.clf.toLowerCase() === "all"));
  // Priority 3: Exact Month + ALL Blocks
  if (!rule) rule = matching.find(t => (!t.block || t.block === "ALL"));
  if (!rule || !rule.kpiTargets) return "";
  return rule.kpiTargets[String(kpiId)] ?? "";
}

function loadTargetFormKpis() {
  const mEl = document.getElementById("targetMonthYear");
  if (mEl && !mEl.value) {
    const now = new Date();
    mEl.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  }
  const monthYear = mEl ? mEl.value : "";
  const block = (document.getElementById("targetBlock") && document.getElementById("targetBlock").value) || "ALL";
  const clfRaw = ((document.getElementById("targetClf") && document.getElementById("targetClf").value) || "").trim() || "ALL";
  const code = (document.getElementById("targetCadreType") && document.getElementById("targetCadreType").value) || "PRP";
  const schema = CADRE_SCHEMAS[code];
  const tbody = document.getElementById("targetKpiBody");
  if (!schema || !tbody) return;

  const existingRule = (allTargets || []).find(t =>
    t.monthYear === monthYear &&
    t.block === block &&
    (t.clf || "ALL").toLowerCase() === clfRaw.toLowerCase() &&
    t.cadreType === code
  );

  if (tbody) { tbody.innerHTML = ""; }
  schema.sections.forEach(sec => {
    const secRow = document.createElement("tr");
    if (secRow) { secRow.innerHTML = `<td colspan="4" style="background:var(--primary-soft); color:var(--primary); font-weight:700;">${escHtml(localizeSchemaText_(sec.name))}</td>`; }
    tbody.appendChild(secRow);

    sec.kpis.forEach(kpi => {
      const existingVal = existingRule && existingRule.kpiTargets && existingRule.kpiTargets[String(kpi.id)] !== undefined
        ? existingRule.kpiTargets[String(kpi.id)]
        : (kpi.defaultTarget || "");
      const tr = document.createElement("tr");
      tr.dataset.targetKpiId = kpi.id;
      if (tr) { tr.innerHTML = `
        <td>${kpi.id}</td>
        <td>${escHtml(translateKpiText_(kpi.text))}</td>
        <td><input type="text" class="fixed-target-input" value="${escHtml(existingVal)}" placeholder="Enter target..." style="padding:4px;" /></td>
        <td><small style="color:var(--text-muted);">${escHtml(localizeSchemaText_(kpi.evidence))}</small></td>
      `;
      tbody.appendChild(tr); }
    });
  });
}

function saveLocalTargetRule_(rule) {
  const key = "bihaan_surguja_local_targets";
  let list = [];
  try { list = JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) { list = []; }
  const idx = list.findIndex(x =>
    x.monthYear === rule.monthYear &&
    x.block === rule.block &&
    String(x.clf || "ALL").toLowerCase() === String(rule.clf || "ALL").toLowerCase() &&
    x.cadreType === rule.cadreType
  );
  const entry = {
    ...rule,
    setBy: (currentUser && currentUser.userId) || "ADMIN",
    updatedAt: new Date().toISOString()
  };
  if (idx >= 0) list[idx] = entry;
  else list.push(entry);
  localStorage.setItem(key, JSON.stringify(list));
  return list;
}

function mergeLocalTargets_() {
  const key = "bihaan_surguja_local_targets";
  let localList = [];
  try { localList = JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) { localList = []; }
  if (!localList.length) return;
  const merged = Array.isArray(allTargets) ? [...allTargets] : [];
  localList.forEach(loc => {
    const idx = merged.findIndex(x =>
      x.monthYear === loc.monthYear &&
      x.block === loc.block &&
      String(x.clf || "ALL").toLowerCase() === String(loc.clf || "ALL").toLowerCase() &&
      x.cadreType === loc.cadreType
    );
    if (idx >= 0) {
      if (new Date(loc.updatedAt || 0) >= new Date(merged[idx].updatedAt || 0)) {
        merged[idx] = loc;
      }
    } else {
      merged.push(loc);
    }
  });
  allTargets = merged;
}

async function approveTargetRule(monthYear, block, clf, cadreType) {
  if (!currentUser || !currentUser.isAbsoluteAdmin) return;
  const key = "bihaan_surguja_local_targets";
  try {
    const list = JSON.parse(localStorage.getItem(key) || "[]");
    list.forEach(x => {
      if (x.monthYear === monthYear && x.block === block && String(x.clf || "ALL").toLowerCase() === String(clf || "ALL").toLowerCase() && x.cadreType === cadreType) {
        x.approvalStatus = "APPROVED";
        x.approvedBy = currentUser.userId;
      }
    });
    localStorage.setItem(key, JSON.stringify(list));
  } catch (e) {}
  (allTargets || []).forEach(x => {
    if (x.monthYear === monthYear && x.block === block && String(x.clf || "ALL").toLowerCase() === String(clf || "ALL").toLowerCase() && x.cadreType === cadreType) {
      x.approvalStatus = "APPROVED";
      x.approvedBy = currentUser.userId;
    }
  });
  renderSavedTargetsTable();
  try {
    await apiRequest({ action: "approveCadreTargets", targetRule: { monthYear, block, clf, cadreType } });
  } catch (e) {}
  showAlert("globalAlert", "Target rule approved by " + currentUser.role + ".", "success");
}

async function saveCadreTargets(e) {
  e.preventDefault();
  const canPropose = currentUser && (currentUser.isAbsoluteAdmin || currentUser.role === "BPM");
  if (!canPropose) return;
  const monthYear = document.getElementById("targetMonthYear").value;
  const block = document.getElementById("targetBlock").value || "ALL";
  const clf = document.getElementById("targetClf").value.trim() || "ALL";
  const cadreType = document.getElementById("targetCadreType").value;

  const kpiTargets = {};
  document.querySelectorAll("#targetKpiBody tr[data-target-kpi-id]").forEach(tr => {
    const id = tr.dataset.targetKpiId;
    const val = tr.querySelector(".fixed-target-input").value.trim();
    if (val !== "") kpiTargets[id] = val;
  });

  const approvalStatus = currentUser.isAbsoluteAdmin ? "APPROVED" : "PENDING_APPROVAL";
  const rule = { monthYear, block, clf, cadreType, kpiTargets, approvalStatus };
  saveLocalTargetRule_(rule);
  mergeLocalTargets_();
  renderSavedTargetsTable();

  try {
    const res = await apiRequest({
      action: "saveCadreTargets",
      targetRule: rule
    });
    if (!res.ok) {
      showAlert("globalAlert", (res.error || "Backend error") + " (Saved locally in browser)", "danger");
    } else {
      showAlert("globalAlert", res.message || "Fixed targets saved successfully.", "success");
      await syncData();
      loadTargetFormKpis();
    }
  } catch (err) {
    showAlert("globalAlert", "Saved locally in browser (" + err.message + ")", "success");
  }
}

function renderSavedTargetsTable() {
  const tbody = document.getElementById("savedTargetsTableBody");
  const sTbody = document.getElementById("settingsSavedTargetsTableBody");
  if (!tbody) return;
  tbody.innerHTML = "";
  if (sTbody) sTbody.innerHTML = "";
  if (!allTargets || !allTargets.length) {
    const emptyRow = '<tr><td colspan="7" style="text-align:center; color:var(--text-muted); padding:1rem;">No custom targets set yet.</td></tr>';
    tbody.innerHTML = emptyRow;
    if (sTbody) sTbody.innerHTML = emptyRow;
    return;
  }
  allTargets.forEach(t => {
    const tr = document.createElement("tr");
    const st = t.approvalStatus || "APPROVED";
    const approveBtn = (currentUser && currentUser.isAbsoluteAdmin && st !== "APPROVED")
      ? `<button type="button" class="btn btn-primary btn-sm" onclick="approveTargetRule('${escHtml(t.monthYear)}','${escHtml(t.block)}','${escHtml(t.clf)}','${escHtml(t.cadreType)}')">Approve</button> `
      : "";
    if (tr) { tr.innerHTML = `
      <td><strong>${escHtml(t.monthYear)}</strong></td>
      <td>${escHtml(t.block)}</td>
      <td>${escHtml(t.clf)}</td>
      <td>${escHtml(t.cadreType)}</td>
      <td>${escHtml(t.setBy || "-")}</td>
      <td><span class="badge ${st === 'APPROVED' ? 'badge-A' : 'badge-C'}">${escHtml(st)}</span></td>
      <td><small>${escHtml((t.updatedAt || "").slice(0, 10))}</small></td>
      <td style="white-space:nowrap;">
        ${approveBtn}<button type="button" class="btn btn-outline btn-sm" onclick="editTargetRule('${escHtml(t.monthYear)}','${escHtml(t.block)}','${escHtml(t.clf)}','${escHtml(t.cadreType)}')">Edit</button>
        <button type="button" class="btn btn-danger btn-sm" onclick="deleteTargetRule('${escHtml(t.monthYear)}','${escHtml(t.block)}','${escHtml(t.clf)}','${escHtml(t.cadreType)}')">Delete</button>
      </td>
    `;
    tbody.appendChild(tr); }
    if (sTbody) sTbody.appendChild(tr.cloneNode(true));
  });
}

function editTargetRule(monthYear, block, clf, cadreType) {
  switchMainTab("tabTargets", document.getElementById("navTargetsBtn"));
  document.getElementById("targetMonthYear").value = monthYear;
  document.getElementById("targetBlock").value = block;
  document.getElementById("targetClf").value = clf === "ALL" ? "" : clf;
  document.getElementById("targetCadreType").value = cadreType;
  loadTargetFormKpis();
  const formEl = document.getElementById("targetSetupForm");
  if (formEl) formEl.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function deleteTargetRule(monthYear, block, clf, cadreType) {
  if (!currentUser || !currentUser.isAbsoluteAdmin) return;
  if (!confirm("Delete this target rule?")) return;

  const key = "bihaan_surguja_local_targets";
  try {
    const list = JSON.parse(localStorage.getItem(key) || "[]").filter(x =>
      !(x.monthYear === monthYear && x.block === block && String(x.clf || "ALL").toLowerCase() === String(clf || "ALL").toLowerCase() && x.cadreType === cadreType)
    );
    localStorage.setItem(key, JSON.stringify(list));
  } catch (e) {}

  const removedTarget = (allTargets || []).find(x =>
    x.monthYear === monthYear && x.block === block && String(x.clf || "ALL").toLowerCase() === String(clf || "ALL").toLowerCase() && x.cadreType === cadreType
  );
  recordLocalDeletedItem_({
    reportId: "TARGET-" + cadreType + "-" + monthYear,
    monthYear: monthYear,
    cadreType: cadreType,
    cadreName: "Target Rule (" + (removedTarget && removedTarget.kpiTargets ? Object.keys(removedTarget.kpiTargets).length : 0) + " KPIs)",
    block: block,
    clf: clf,
    totalScore: "TARGET",
    grade: "-",
    itemKind: "TARGET",
    fullSnapshot: removedTarget || {}
  });
  allTargets = (allTargets || []).filter(x =>
    !(x.monthYear === monthYear && x.block === block && String(x.clf || "ALL").toLowerCase() === String(clf || "ALL").toLowerCase() && x.cadreType === cadreType)
  );
  mergeLocalDeleted_();
  renderDeletedRecords();
  renderSavedTargetsTable();
  loadTargetFormKpis();

  try {
    const res = await apiRequest({
      action: "deleteCadreTargets",
      targetRule: { monthYear, block, clf, cadreType }
    });
    if (res && res.ok) {
      showAlert("globalAlert", res.message || "Target rule deleted.", "success");
    }
  } catch (err) {}
}

function openSetTargetFromCurrentFilter() {
  const m = document.getElementById("filterMonth").value;
  const b = document.getElementById("filterBlock").value;
  const clf = document.getElementById("filterClf") ? document.getElementById("filterClf").value : "ALL";
  const c = document.getElementById("filterCadre").value;
  switchMainTab("tabTargets", document.getElementById("navTargetsBtn"));
  if (m && m !== "ALL") document.getElementById("targetMonthYear").value = m;
  if (b) document.getElementById("targetBlock").value = b;
  if (clf && clf !== "ALL") document.getElementById("targetClf").value = clf;
  if (c && c !== "ALL") document.getElementById("targetCadreType").value = c;
  loadTargetFormKpis();
}


function exportReportsToExcel() {
  const mFilter = document.getElementById("filterMonth").value;
  const bFilter = document.getElementById("filterBlock").value;
  const clfEl = document.getElementById("filterClf");
  const clfFilter = clfEl ? clfEl.value : "ALL";
  const cFilter = document.getElementById("filterCadre").value;

  const isCadreSelfOnly = !!(currentUser && currentUser.role === "CADRE");
  const filtered = allReports.filter(r => {
    if (isCadreSelfOnly) {
      const ownId = String(currentUser.userId || "").trim().toLowerCase();
      const ownMobile = String(currentUser.mobile || "").trim();
      const ownName = String(currentUser.fullName || "").trim().toLowerCase();
      const matchUser = (r.submittedBy && String(r.submittedBy).trim().toLowerCase() === ownId)
        || (ownMobile && String(r.mobile || "").trim() === ownMobile)
        || (ownName && String(r.cadreName || "").trim().toLowerCase() === ownName)
        || String(r.cadreName || "").trim().toLowerCase().includes("[preview] cadre");
      if (!matchUser) return false;
    }
    if (mFilter !== "ALL" && r.monthYear !== mFilter) return false;
    if (bFilter !== "ALL" && r.block !== bFilter) return false;
    if (clfFilter !== "ALL" && r.clf !== clfFilter) return false;
    if (cFilter !== "ALL" && r.cadreType !== cFilter) return false;
    return true;
  });

  if (!filtered.length) {
    showAlert("globalAlert", currentLang === "en" ? "No reports available to export for the selected filter." : "चयनित फ़िल्टर के लिए निर्यात हेतु कोई प्रतिवेदन उपलब्ध नहीं है।", "danger");
    return;
  }

  const isCadreView = currentUser && currentUser.role === "CADRE";
  const headers = [
    "Report ID", "Month-Year", "Cadre Type", "Cadre Name", "Mobile",
    "Block", "CLF", "VO", "GP",
    isCadreView ? "Score (Restricted)" : "Total Score (/100)",
    "Grade",
    isCadreView ? "Honorarium (Restricted)" : "Honorarium (INR)",
    "VO Status", "CLF Status", "BMMU Status", "DMMU Status", "Cadre Remarks"
  ];

  const escapeCsv = (v) => {
    const s = String(v === null || v === undefined ? "" : v);
    return '"' + s.replace(/"/g, '""') + '"';
  };

  const rows = [headers.map(escapeCsv).join(",")];
  filtered.forEach(r => {
    rows.push([
      r.reportId,
      r.monthYear,
      r.cadreType,
      r.cadreName,
      r.mobile,
      r.block,
      r.clf,
      r.vo || "",
      r.gp || "",
      isCadreView ? "-" : (r.totalScore || 0),
      r.grade || "-",
      isCadreView ? "-" : (r.honorarium || 0),
      r.voStatus || "PENDING",
      r.clfStatus || "PENDING",
      r.bmmuStatus || "PENDING",
      r.dmmuStatus || "PENDING",
      r.cadreRemarks || ""
    ].map(escapeCsv).join(","));
  });

  const csvContent = "\uFEFF" + rows.join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `CGSRLM_Surguja_Report_${mFilter === "ALL" ? "All_Months" : mFilter}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showAlert("globalAlert", currentLang === "en" ? "Excel (.csv) file downloaded!" : "Excel (.csv) फ़ाइल डाउनलोड हो गई है!", "success");
}

let selectedGradeFilter = "ALL";

function renderDashboard() {
  applyHonorariumAccess_();
  const mFilter = document.getElementById("filterMonth").value;
  const bFilter = document.getElementById("filterBlock").value;
  populateClfFilter();
  const clfEl = document.getElementById("filterClf");
  const clfFilter = clfEl ? clfEl.value : "ALL";
  const cFilter = document.getElementById("filterCadre").value;

  const bcEl = document.getElementById("drillBreadcrumb");
  if (bcEl) {
    const gradeTag = selectedGradeFilter !== "ALL" ? ` → Grade ${selectedGradeFilter}` : "";
    bcEl.textContent = `District Surguja → ${bFilter === "ALL" ? "All Blocks" : bFilter} → ${clfFilter === "ALL" ? "All CLFs" : clfFilter} → ${cFilter === "ALL" ? "All Cadres" : cFilter}${gradeTag}`;
  }

  const voFilter = (document.getElementById("filterVo") && document.getElementById("filterVo").value) || "ALL";
  const personFilter = (document.getElementById("filterCadrePerson") && document.getElementById("filterCadrePerson").value) || "ALL";
  if (bcEl) {
    bcEl.textContent = `District Surguja → ${bFilter === "ALL" ? "All Blocks" : bFilter} → ${clfFilter === "ALL" ? "All CLFs" : clfFilter} → ${voFilter === "ALL" ? "All VOs" : voFilter} → ${cFilter === "ALL" ? "All Cadres" : cFilter}${personFilter !== "ALL" ? " → " + personFilter : ""}${selectedGradeFilter !== "ALL" ? " → Grade " + selectedGradeFilter : ""}`;
  }

  const filtered = allReports.filter(r => {
    if (mFilter !== "ALL" && r.monthYear !== mFilter) return false;
    if (bFilter !== "ALL" && r.block !== bFilter) return false;
    if (clfFilter !== "ALL" && r.clf !== clfFilter) return false;
    if (voFilter !== "ALL" && r.vo !== voFilter) return false;
    if (cFilter !== "ALL" && r.cadreType !== cFilter) return false;
    if (personFilter !== "ALL" && r.cadreName !== personFilter) return false;
    if (selectedGradeFilter !== "ALL" && String(r.grade || "").toUpperCase() !== selectedGradeFilter) return false;
    return true;
  });

  // Update KPI & Individual Grade Cards
  const total = filtered.length;
  const scored = filtered.filter(r => Number(r.totalScore || 0) > 0 || (r.grade && r.grade !== "0" && r.grade !== "-"));
  const avgScore = scored.length ? (scored.reduce((s, r) => s + Number(r.totalScore || 0), 0) / scored.length).toFixed(1) : "0";
  const gradeA = filtered.filter(r => r.grade === "A").length;
  const gradeB = filtered.filter(r => r.grade === "B").length;
  const gradeC = filtered.filter(r => r.grade === "C").length;
  const gradeD = filtered.filter(r => r.grade === "D").length;
  const gradeCD = gradeC + gradeD;
  const totalHon = filtered.reduce((s, r) => s + Number(r.honorarium || 0), 0);

  document.getElementById("statTotalReports").textContent = total;
  document.getElementById("statAvgScore").textContent = avgScore;
  document.getElementById("statGradeA").textContent = gradeA;
  if (document.getElementById("statGradeB")) document.getElementById("statGradeB").textContent = gradeB;
  if (document.getElementById("statGradeC")) document.getElementById("statGradeC").textContent = gradeC;
  if (document.getElementById("statGradeD")) document.getElementById("statGradeD").textContent = gradeD;
  document.getElementById("statGradeCD").textContent = gradeCD;
  document.getElementById("statHonorarium").textContent = "₹" + totalHon.toLocaleString("en-IN");

  document.querySelectorAll(".grade-subcard").forEach(sc => {
    const gCode = sc.classList.contains("grade-card-a") ? "A"
      : sc.classList.contains("grade-card-b") ? "B"
      : sc.classList.contains("grade-card-c") ? "C"
      : sc.classList.contains("grade-card-d") ? "D" : "";
    sc.classList.toggle("active-grade-card", selectedGradeFilter !== "ALL" && selectedGradeFilter === gCode);
  });

  updateGradeCardSlabDisplay_();
  renderHonorariumTrendChart_(filtered);
  renderHonorariumTab();
  renderReportsTable(filtered);
  if (currentUser.role !== "CADRE") {
    renderCharts(filtered);
  }
}

function updateGradeCardSlabDisplay_() {
  const showSlabs = isCurrentUserDmmuOrAbove_();
  const map = [
    ["gradeSlabAmtA", honorariumSlabs && honorariumSlabs.A !== undefined ? honorariumSlabs.A : 6000],
    ["gradeSlabAmtB", honorariumSlabs && honorariumSlabs.B !== undefined ? honorariumSlabs.B : 4500],
    ["gradeSlabAmtC", honorariumSlabs && honorariumSlabs.C !== undefined ? honorariumSlabs.C : 3000],
    ["gradeSlabAmtD", honorariumSlabs && honorariumSlabs.D !== undefined ? honorariumSlabs.D : 1500]
  ];
  map.forEach(([id, amt]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle("hidden", !showSlabs);
    el.textContent = "₹" + Number(amt || 0).toLocaleString("en-IN") + " / mo";
  });
}

function summarizeReportWorkAndJustification_(r) {
  const kpis = Array.isArray(r.kpis) ? r.kpis : [];
  const filledKpis = kpis.filter(k => String((k && (k.achieved || k.marks || k.pct)) || "").trim() !== "");
  const totalKpis = kpis.length || 0;
  const photoCount = kpis.reduce((cnt, k) => {
    if (!k) return cnt;
    if (Array.isArray(k.evidencePhotos) && k.evidencePhotos.length) return cnt + k.evidencePhotos.length;
    if (Array.isArray(k.evidencePhotoUrls) && k.evidencePhotoUrls.length) return cnt + k.evidencePhotoUrls.length;
    return cnt + (k.evidencePhoto ? 1 : 0);
  }, 0);

  const pctNums = kpis
    .map(k => parseFloat(String((k && k.pct) || "").replace("%", "")))
    .filter(n => !isNaN(n));
  const avgPct = pctNums.length ? Math.round(pctNums.reduce((a, b) => a + b, 0) / pctNums.length) : null;

  const workSummary = totalKpis > 0
    ? `${filledKpis.length}/${totalKpis} KPIs reported${avgPct !== null ? " • Avg " + avgPct + "%" : ""} • ${photoCount} photo(s)`
    : (r.cadreRemarks ? String(r.cadreRemarks).slice(0, 75) : "Monthly progress submitted");

  const scoreNum = Number(r.totalScore || 0);
  const gradeStr = String(r.grade || "-").toUpperCase();
  const slabRec = getRecommendedHonorariumForGrade_(gradeStr);
  const actualHon = Number(r.honorarium || 0);

  let justReason = "";
  if (gradeStr === "A") justReason = `High performance (${scoreNum}/100, ≥80 pts) across ${filledKpis.length} KPIs; full Grade-A slab (₹${slabRec.toLocaleString("en-IN")}) justified.`;
  else if (gradeStr === "B") justReason = `Good performance (${scoreNum}/100, 60–79 pts) across ${filledKpis.length} KPIs; Grade-B slab (₹${slabRec.toLocaleString("en-IN")}) justified.`;
  else if (gradeStr === "C") justReason = `Moderate progress (${scoreNum}/100, 40–59 pts); Grade-C slab (₹${slabRec.toLocaleString("en-IN")}) with follow-up training.`;
  else justReason = `Low completion (${scoreNum}/100, <40 pts; ${filledKpis.length}/${totalKpis} KPIs); Grade-D slab (₹${slabRec.toLocaleString("en-IN")}) pending improvement.`;

  if (actualHon > 0 && actualHon !== slabRec) {
    justReason += ` Adjusted payable: ₹${actualHon.toLocaleString("en-IN")}.`;
  }

  return { workSummary, justification: justReason, payableAmt: actualHon || slabRec };
}


function bucketPeriodKey_(monthYearStr, periodMode) {
  if (periodMode === "ALL_TIME") return "All Time";
  const my = normalizeMonthYearValue_(monthYearStr) || String(monthYearStr || "").trim();
  const parts = my.split("-");
  if (parts.length < 2) return my || "Unknown";
  const yr = parts[0];
  const mo = parseInt(parts[1], 10) || 1;
  if (periodMode === "YEARLY") return `${yr} (Yearly)`;
  if (periodMode === "HALF_YEARLY") return mo <= 6 ? `${yr}-H1 (Jan–Jun)` : `${yr}-H2 (Jul–Dec)`;
  if (periodMode === "QUARTERLY") {
    const q = Math.floor((mo - 1) / 3) + 1;
    return `${yr}-Q${q}`;
  }
  return my;
}

function getScopedFilteredReports_() {
  const mFilter = (document.getElementById("filterMonth") && document.getElementById("filterMonth").value) || "ALL";
  const bFilter = (document.getElementById("filterBlock") && document.getElementById("filterBlock").value) || "ALL";
  const clfFilter = (document.getElementById("filterClf") && document.getElementById("filterClf").value) || "ALL";
  const voFilter = (document.getElementById("filterVo") && document.getElementById("filterVo").value) || "ALL";
  const cFilter = (document.getElementById("filterCadre") && document.getElementById("filterCadre").value) || "ALL";
  const personFilter = (document.getElementById("filterCadrePerson") && document.getElementById("filterCadrePerson").value) || "ALL";

  return (allReports || []).filter(r => {
    const rMonth = normalizeMonthYearValue_(r.monthYear) || r.monthYear;
    if (mFilter !== "ALL" && rMonth !== mFilter) return false;
    if (bFilter !== "ALL" && r.block !== bFilter) return false;
    if (clfFilter !== "ALL" && r.clf !== clfFilter) return false;
    if (voFilter !== "ALL" && r.vo !== voFilter) return false;
    if (cFilter !== "ALL" && r.cadreType !== cFilter) return false;
    if (personFilter !== "ALL" && r.cadreName !== personFilter) return false;
    if (selectedGradeFilter !== "ALL" && String(r.grade || "").toUpperCase() !== selectedGradeFilter) return false;
    return true;
  });
}

const formatInrShort_ = (v) => {
  const n = Number(v) || 0;
  if (Math.abs(n) >= 100000) return "₹" + (n / 100000).toFixed(n % 100000 === 0 ? 0 : 1) + " L";
  if (Math.abs(n) >= 1000) return "₹" + (n / 1000).toFixed(n % 1000 === 0 ? 0 : 1) + "k";
  return "₹" + n;
};

function buildInrBarOptions_(textColor, mutedColor, borderColor) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    layout: { padding: { top: 20 } },
    plugins: {
      legend: { display: false },
      clearChartValueLabels: { currency: true },
      tooltip: { callbacks: { label: (c) => " ₹" + Number(c.parsed.y || 0).toLocaleString("en-IN") } }
    },
    scales: {
      x: { ticks: { color: textColor }, grid: { display: false } },
      y: { beginAtZero: true, grace: "15%", ticks: { color: mutedColor, callback: (v) => formatInrShort_(v), maxTicksLimit: 6 }, grid: { color: borderColor } }
    }
  };
}

function renderHonorariumTrendChart_(list) {
  if (!isCurrentUserDmmuOrAbove_()) return;
  if (typeof Chart === "undefined") return;
  const canvas = document.getElementById("honorariumChart");
  if (!canvas) return;
  const periodMode = (document.getElementById("honChartPeriod") && document.getElementById("honChartPeriod").value) || "MONTHLY";
  const isDarkTheme = document.documentElement.getAttribute("data-theme") === "dark" || document.documentElement.getAttribute("data-theme") === "high-contrast";
  const textColor = isDarkTheme ? "#f8fafc" : "#0f172a";
  const mutedColor = isDarkTheme ? "#e2e8f0" : "#1e293b";
  const borderColor = isDarkTheme ? "#475569" : "#cbd5e1";

  const bucketMap = new Map();
  (list || []).forEach(r => {
    const bKey = bucketPeriodKey_(r.monthYear, periodMode) || "Current";
    const info = summarizeReportWorkAndJustification_(r);
    const amt = Number(info.payableAmt || 0);
    bucketMap.set(bKey, (bucketMap.get(bKey) || 0) + amt);
  });

  const labels = Array.from(bucketMap.keys()).sort();
  const vals = labels.map(k => bucketMap.get(k) || 0);

  if (honorariumChartInstance) honorariumChartInstance.destroy();
  honorariumChartInstance = new Chart(canvas, {
    type: "bar",
    plugins: [clearChartValueLabelsPlugin_],
    data: {
      labels: labels.length ? labels : ["No Data"],
      datasets: [{
        label: currentLang === "en" ? "Honorarium (₹)" : "मानदेय (₹)",
        data: labels.length ? vals : [0],
        backgroundColor: "#10b981",
        borderRadius: 6,
        maxBarThickness: 64,
        categoryPercentage: 0.7
      }]
    },
    options: buildInrBarOptions_(textColor, mutedColor, borderColor)
  });
}

function resetHonorariumFilters() {
  if (document.getElementById("honPeriodSelect")) document.getElementById("honPeriodSelect").value = "MONTHLY";
  if (document.getElementById("honMonthSelect")) document.getElementById("honMonthSelect").value = "ALL";
  if (document.getElementById("honBlockFilter")) document.getElementById("honBlockFilter").value = "ALL";
  if (document.getElementById("honClfFilter")) document.getElementById("honClfFilter").value = "ALL";
  if (document.getElementById("honVoFilter")) document.getElementById("honVoFilter").value = "ALL";
  if (document.getElementById("honCadreTypeFilter")) document.getElementById("honCadreTypeFilter").value = "ALL";
  if (document.getElementById("honUserFilter")) document.getElementById("honUserFilter").value = "ALL";
  if (document.getElementById("honSortBy")) document.getElementById("honSortBy").value = "HON_DESC";
  renderHonorariumTab();
}

function onHonFilterChange_(level) {
  if (level === "BLOCK") {
    if (document.getElementById("honClfFilter")) document.getElementById("honClfFilter").value = "ALL";
    if (document.getElementById("honVoFilter")) document.getElementById("honVoFilter").value = "ALL";
    if (document.getElementById("honCadreTypeFilter")) document.getElementById("honCadreTypeFilter").value = "ALL";
    if (document.getElementById("honUserFilter")) document.getElementById("honUserFilter").value = "ALL";
  } else if (level === "CLF") {
    if (document.getElementById("honVoFilter")) document.getElementById("honVoFilter").value = "ALL";
    if (document.getElementById("honCadreTypeFilter")) document.getElementById("honCadreTypeFilter").value = "ALL";
    if (document.getElementById("honUserFilter")) document.getElementById("honUserFilter").value = "ALL";
  } else if (level === "VO") {
    if (document.getElementById("honCadreTypeFilter")) document.getElementById("honCadreTypeFilter").value = "ALL";
    if (document.getElementById("honUserFilter")) document.getElementById("honUserFilter").value = "ALL";
  } else if (level === "CADRE") {
    if (document.getElementById("honUserFilter")) document.getElementById("honUserFilter").value = "ALL";
  }
  renderHonorariumTab();
}

function drillHonScope_(level, value) {
  if (level === "DISTRICT") {
    if (document.getElementById("honBlockFilter")) document.getElementById("honBlockFilter").value = "ALL";
    onHonFilterChange_("BLOCK");
    return;
  }
  if (level === "BLOCK") {
    if (document.getElementById("honBlockFilter")) document.getElementById("honBlockFilter").value = value;
    onHonFilterChange_("BLOCK");
    return;
  }
  if (level === "CLF") {
    if (document.getElementById("honClfFilter")) document.getElementById("honClfFilter").value = value;
    onHonFilterChange_("CLF");
    return;
  }
  if (level === "VO") {
    if (document.getElementById("honVoFilter")) document.getElementById("honVoFilter").value = value;
    onHonFilterChange_("VO");
    return;
  }
  if (level === "CADRE") {
    if (document.getElementById("honCadreTypeFilter")) document.getElementById("honCadreTypeFilter").value = value;
    onHonFilterChange_("CADRE");
    return;
  }
  if (level === "USER") {
    if (document.getElementById("honUserFilter")) document.getElementById("honUserFilter").value = value;
    renderHonorariumTab();
  }
}

function renderHonTabChart_(scopedReports, periodMode, bVal, clfVal, voVal, cVal) {
  if (typeof Chart === "undefined") return;
  const canvas = document.getElementById("honTabTrendChart");
  if (!canvas) return;
  const isDarkTheme = document.documentElement.getAttribute("data-theme") === "dark" || document.documentElement.getAttribute("data-theme") === "high-contrast";
  const textColor = isDarkTheme ? "#f8fafc" : "#0f172a";
  const mutedColor = isDarkTheme ? "#e2e8f0" : "#1e293b";
  const borderColor = isDarkTheme ? "#475569" : "#cbd5e1";

  const periods = [...new Set((scopedReports || []).map(r => bucketPeriodKey_(r.monthYear, periodMode)).filter(Boolean))].sort();
  let labels = [];
  let vals = [];
  let chartLabel = currentLang === "en" ? "Honorarium (₹)" : "मानदेय (₹)";

  // If multiple time periods exist, show trend across periods; if single period, compare sub-groups (Blocks -> CLFs -> VOs -> Cadres -> Users)
  if (periods.length > 1) {
    const pMap = new Map();
    scopedReports.forEach(r => {
      const pk = bucketPeriodKey_(r.monthYear, periodMode);
      const amt = Number(summarizeReportWorkAndJustification_(r).payableAmt || 0);
      pMap.set(pk, (pMap.get(pk) || 0) + amt);
    });
    labels = periods;
    vals = labels.map(k => pMap.get(k) || 0);
    chartLabel = `Honorarium Trend (${periodMode.replace("_", " ")}) (₹)`;
  } else {
    const grpMap = new Map();
    scopedReports.forEach(r => {
      let gKey = "";
      if (bVal === "ALL") gKey = getBlockDisplayLabel_(r.block, currentLang) || r.block || "Other";
      else if (clfVal === "ALL") gKey = r.clf || "Unassigned CLF";
      else if (voVal === "ALL") gKey = r.vo || "Unassigned VO";
      else if (cVal === "ALL") gKey = r.cadreType || "Cadre";
      else gKey = r.cadreName || "User";
      const amt = Number(summarizeReportWorkAndJustification_(r).payableAmt || 0);
      grpMap.set(gKey, (grpMap.get(gKey) || 0) + amt);
    });
    const sortedEntries = Array.from(grpMap.entries()).sort((a, b) => b[1] - a[1]);
    labels = sortedEntries.map(e => e[0]);
    vals = sortedEntries.map(e => e[1]);
    const levelName = bVal === "ALL" ? "Block-wise" : clfVal === "ALL" ? "CLF-wise" : voVal === "ALL" ? "VO-wise" : cVal === "ALL" ? "Cadre-wise" : "User-wise";
    chartLabel = `${levelName} Honorarium (₹)`;
  }

  const titleEl = document.getElementById("honTabChartTitle");
  if (titleEl) titleEl.textContent = `📈 ${chartLabel}`;

  if (honTabChartInstance) honTabChartInstance.destroy();
  honTabChartInstance = new Chart(canvas, {
    type: "bar",
    plugins: [clearChartValueLabelsPlugin_],
    data: {
      labels: labels.length ? labels : ["No Data"],
      datasets: [{
        label: chartLabel,
        data: labels.length ? vals : [0],
        backgroundColor: "#10b981",
        borderRadius: 6,
        maxBarThickness: 64,
        categoryPercentage: 0.7
      }]
    },
    options: buildInrBarOptions_(textColor, mutedColor, borderColor)
  });
}

function renderHonorariumTab() {
  if (!isCurrentUserDmmuOrAbove_()) return;
  const periodMode = (document.getElementById("honPeriodSelect") && document.getElementById("honPeriodSelect").value) || "MONTHLY";
  const mSel = document.getElementById("honMonthSelect");
  const bSel = document.getElementById("honBlockFilter");
  const clfSel = document.getElementById("honClfFilter");
  const voSel = document.getElementById("honVoFilter");
  const cSel = document.getElementById("honCadreTypeFilter");
  const uSel = document.getElementById("honUserFilter");
  const sortMode = (document.getElementById("honSortBy") && document.getElementById("honSortBy").value) || "HON_DESC";

  const baseList = (allReports || []).slice();

  // Populate Period / Month dropdown
  const periods = [...new Set(baseList.map(r => bucketPeriodKey_(r.monthYear, periodMode)).filter(Boolean))].sort().reverse();
  if (mSel) {
    const prevM = mSel.value;
    if (mSel) { mSel.innerHTML = '<option value="ALL">All Months / Cycles</option>'; }
    periods.forEach(p => {
      const o = document.createElement("option");
      o.value = p;
      o.textContent = p;
      mSel.appendChild(o);
    });
    mSel.value = periods.includes(prevM) ? prevM : "ALL";
  }
  const selPeriod = (mSel && mSel.value) || "ALL";
  const periodList = selPeriod === "ALL"
    ? baseList
    : baseList.filter(r => bucketPeriodKey_(r.monthYear, periodMode) === selPeriod);

  // 1. Populate Blocks
  const blocks = [...new Set(periodList.map(r => r.block).filter(Boolean))].sort();
  if (bSel) {
    const prevB = bSel.value;
    if (bSel) { bSel.innerHTML = '<option value="ALL">All Blocks (Surguja)</option>'; }
    blocks.forEach(b => {
      const o = document.createElement("option");
      o.value = b;
      o.textContent = getBlockDisplayLabel_(b, currentLang) || b;
      bSel.appendChild(o);
    });
    bSel.value = blocks.includes(prevB) ? prevB : "ALL";
  }
  const bVal = (bSel && bSel.value) || "ALL";
  const blockList = bVal === "ALL" ? periodList : periodList.filter(r => r.block === bVal);

  // 2. Populate CLFs within selected Block
  const clfs = [...new Set(blockList.map(r => r.clf).filter(Boolean))].sort();
  if (clfSel) {
    const prevClf = clfSel.value;
    if (clfSel) { clfSel.innerHTML = '<option value="ALL">All CLFs</option>'; }
    clfs.forEach(c => {
      const o = document.createElement("option");
      o.value = c;
      o.textContent = c;
      clfSel.appendChild(o);
    });
    clfSel.value = clfs.includes(prevClf) ? prevClf : "ALL";
  }
  const clfVal = (clfSel && clfSel.value) || "ALL";
  const clfList = clfVal === "ALL" ? blockList : blockList.filter(r => r.clf === clfVal);

  // 3. Populate VOs within selected CLF
  const vos = [...new Set(clfList.map(r => r.vo).filter(Boolean))].sort();
  if (voSel) {
    const prevVo = voSel.value;
    if (voSel) { voSel.innerHTML = '<option value="ALL">All VOs</option>'; }
    vos.forEach(v => {
      const o = document.createElement("option");
      o.value = v;
      o.textContent = v;
      voSel.appendChild(o);
    });
    voSel.value = vos.includes(prevVo) ? prevVo : "ALL";
  }
  const voVal = (voSel && voSel.value) || "ALL";
  const voList = voVal === "ALL" ? clfList : clfList.filter(r => r.vo === voVal);

  // 4. Populate Cadre Types within selected VO
  const cadres = [...new Set(voList.map(r => r.cadreType).filter(Boolean))].sort();
  if (cSel) {
    const prevC = cSel.value;
    if (cSel) { cSel.innerHTML = '<option value="ALL">All Cadre Types</option>'; }
    cadres.forEach(cd => {
      const o = document.createElement("option");
      o.value = cd;
      o.textContent = cd;
      cSel.appendChild(o);
    });
    cSel.value = cadres.includes(prevC) ? prevC : "ALL";
  }
  const cVal = (cSel && cSel.value) || "ALL";
  const cadreList = cVal === "ALL" ? voList : voList.filter(r => r.cadreType === cVal);

  // 5. Populate Individual Users within selected Cadre Type
  const users = [...new Set(cadreList.map(r => r.cadreName).filter(Boolean))].sort();
  if (uSel) {
    const prevU = uSel.value;
    if (uSel) { uSel.innerHTML = '<option value="ALL">All Individual Users</option>'; }
    users.forEach(u => {
      const o = document.createElement("option");
      o.value = u;
      o.textContent = u;
      uSel.appendChild(o);
    });
    uSel.value = users.includes(prevU) ? prevU : "ALL";
  }
  const uVal = (uSel && uSel.value) || "ALL";
  const finalFiltered = uVal === "ALL" ? cadreList : cadreList.filter(r => r.cadreName === uVal);

  // Render Clickable Breadcrumb Path
  const bcEl = document.getElementById("honHierarchyBreadcrumb");
  if (bcEl) {
    const crumbs = [
      `<button type="button" class="btn btn-outline btn-sm" style="padding:2px 8px; font-size:0.76rem;" onclick="drillHonScope_('DISTRICT','ALL')">Surguja District</button>`
    ];
    if (bVal !== "ALL") crumbs.push(`<span>›</span><button type="button" class="btn btn-outline btn-sm" style="padding:2px 8px; font-size:0.76rem;" onclick="drillHonScope_('BLOCK','${escHtml(bVal)}')">${escHtml(getBlockDisplayLabel_(bVal, currentLang))}</button>`);
    if (clfVal !== "ALL") crumbs.push(`<span>›</span><button type="button" class="btn btn-outline btn-sm" style="padding:2px 8px; font-size:0.76rem;" onclick="drillHonScope_('CLF','${escHtml(clfVal)}')">CLF: ${escHtml(clfVal)}</button>`);
    if (voVal !== "ALL") crumbs.push(`<span>›</span><button type="button" class="btn btn-outline btn-sm" style="padding:2px 8px; font-size:0.76rem;" onclick="drillHonScope_('VO','${escHtml(voVal)}')">VO: ${escHtml(voVal)}</button>`);
    if (cVal !== "ALL") crumbs.push(`<span>›</span><button type="button" class="btn btn-outline btn-sm" style="padding:2px 8px; font-size:0.76rem;" onclick="drillHonScope_('CADRE','${escHtml(cVal)}')">${escHtml(cVal)}</button>`);
    if (uVal !== "ALL") crumbs.push(`<span>›</span><span class="role-pill">${escHtml(uVal)}</span>`);
    if (bcEl) { bcEl.innerHTML = crumbs.join(" "); }
  }

  // Render Clickable Next-Level Group Rollup Chips (Larger Group -> Block -> CLF -> VO -> Cadre Type -> Individual User)
  const chipsTitle = document.getElementById("honDrillChipsTitle");
  const chipsBox = document.getElementById("honDrillChipsContainer");
  if (chipsBox && chipsTitle) {
    let nextLevel = "";
    let groupField = "";
    let sourceForChips = finalFiltered;
    if (bVal === "ALL") {
      nextLevel = "BLOCK";
      groupField = "block";
      chipsTitle.textContent = "1. Click a Block (Area) to drill down:";
    } else if (clfVal === "ALL") {
      nextLevel = "CLF";
      groupField = "clf";
      chipsTitle.textContent = `2. Click a CLF in ${getBlockDisplayLabel_(bVal, currentLang)} to drill down:`;
    } else if (voVal === "ALL") {
      nextLevel = "VO";
      groupField = "vo";
      chipsTitle.textContent = `3. Click a Village Organization (VO) in ${clfVal}:`;
    } else if (cVal === "ALL") {
      nextLevel = "CADRE";
      groupField = "cadreType";
      chipsTitle.textContent = `4. Click a Cadre Type in ${voVal}:`;
    } else if (uVal === "ALL") {
      nextLevel = "USER";
      groupField = "cadreName";
      chipsTitle.textContent = `5. Click an Individual User (${cVal}):`;
    } else {
      nextLevel = "";
      chipsTitle.textContent = `Showing individual honorarium for ${uVal}:`;
    }

    if (!nextLevel) {
      chipsBox.innerHTML = `<span class="role-pill">👤 ${escHtml(uVal)}</span>`;
    } else {
      const chipMap = new Map();
      sourceForChips.forEach(r => {
        const rawKey = r[groupField] || "Unassigned";
        const amt = Number(summarizeReportWorkAndJustification_(r).payableAmt || 0);
        if (!chipMap.has(rawKey)) {
          chipMap.set(rawKey, { totalAmt: amt, users: new Set([r.cadreName || r.userId || ""]) });
        } else {
          const entry = chipMap.get(rawKey);
          entry.totalAmt += amt;
          entry.users.add(r.cadreName || r.userId || "");
        }
      });
      const chipEntries = Array.from(chipMap.entries()).sort((a, b) => b[1].totalAmt - a[1].totalAmt);
      chipsBox.innerHTML = chipEntries.length
        ? chipEntries.map(([k, info]) => {
            const dispName = nextLevel === "BLOCK" ? (getBlockDisplayLabel_(k, currentLang) || k) : k;
            return `<button type="button" class="btn btn-outline btn-sm" style="border-radius:999px; font-size:0.78rem;" onclick="drillHonScope_('${nextLevel}','${escHtml(k)}')">
              <strong>${escHtml(dispName)}</strong> • ₹${info.totalAmt.toLocaleString("en-IN")} <span style="color:var(--text-muted);">(${info.users.size} user${info.users.size === 1 ? "" : "s"})</span>
            </button>`;
          }).join("")
        : `<span style="font-size:0.78rem; color:var(--text-muted);">No sub-groups in current selection.</span>`;
    }
  }

  // Aggregate per individual user & period bucket
  const aggMap = new Map();
  let grandTotalHon = 0;
  finalFiltered.forEach(r => {
    const pKey = bucketPeriodKey_(r.monthYear, periodMode) || "-";
    const uKey = `${pKey}||${r.cadreName || "-"}||${r.cadreType || "-"}||${r.block || "-"}||${r.clf || "-"}||${r.vo || "-"}`;
    const info = summarizeReportWorkAndJustification_(r);
    const payAmt = Number(info.payableAmt || 0);
    grandTotalHon += payAmt;
    if (!aggMap.has(uKey)) {
      aggMap.set(uKey, {
        periodLabel: pKey,
        cadreName: r.cadreName || "-",
        cadreType: r.cadreType || "-",
        vo: r.vo || "-",
        clf: r.clf || "-",
        block: r.block || "-",
        reportCount: 1,
        totalScoreSum: Number(r.totalScore || 0),
        grade: r.grade || "-",
        honorariumSum: payAmt,
        workSummary: info.workSummary,
        justification: info.justification
      });
    } else {
      const cur = aggMap.get(uKey);
      cur.reportCount += 1;
      cur.totalScoreSum += Number(r.totalScore || 0);
      cur.honorariumSum += payAmt;
      cur.workSummary = `${cur.reportCount} report(s) • ${info.workSummary}`;
    }
  });

  const totBadge = document.getElementById("honTabTotalBadge");
  if (totBadge) totBadge.textContent = `Total Honorarium: ₹${grandTotalHon.toLocaleString("en-IN")} (${aggMap.size} user row${aggMap.size === 1 ? "" : "s"})`;

  const subNote = document.getElementById("honTableScopeSub");
  if (subNote) {
    const parts = [bVal === "ALL" ? "All Surguja Blocks" : getBlockDisplayLabel_(bVal, currentLang)];
    if (clfVal !== "ALL") parts.push("CLF: " + clfVal);
    if (voVal !== "ALL") parts.push("VO: " + voVal);
    if (cVal !== "ALL") parts.push("Cadre: " + cVal);
    if (uVal !== "ALL") parts.push("User: " + uVal);
    subNote.textContent = `Showing individual user honorarium for: ${parts.join(" → ")}`;
  }

  let rowsArr = Array.from(aggMap.values());
  rowsArr.sort((a, b) => {
    if (sortMode === "HON_ASC") return a.honorariumSum - b.honorariumSum;
    if (sortMode === "SCORE_DESC") return (b.totalScoreSum / Math.max(1, b.reportCount)) - (a.totalScoreSum / Math.max(1, a.reportCount));
    if (sortMode === "NAME_ASC") return String(a.cadreName).localeCompare(String(b.cadreName));
    if (sortMode === "PERIOD_DESC") return String(b.periodLabel).localeCompare(String(a.periodLabel));
    return b.honorariumSum - a.honorariumSum;
  });

  const tbody = document.getElementById("honorariumJustificationBody");
  if (tbody) {
    tbody.innerHTML = "";
    if (!rowsArr.length) {
      if (tbody) { tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--text-muted); padding:1.25rem;">No individual user honorarium records match the selected area/period filter.</td></tr>`; }
    } else {
      rowsArr.forEach(item => {
        const avgSc = (item.totalScoreSum / Math.max(1, item.reportCount)).toFixed(1).replace(/\.0$/, "");
        const tr = document.createElement("tr");
        if (tr) { tr.innerHTML = `
          <td data-col-label="Period"><strong>${escHtml(item.periodLabel)}</strong></td>
          <td data-col-label="Individual User & Cadre">
            <a href="javascript:void(0)" onclick="drillHonScope_('USER','${escHtml(item.cadreName)}')" style="font-weight:700; color:var(--primary); text-decoration:underline;">${escHtml(item.cadreName)}</a>
            <br><small style="color:var(--text-muted);">${escHtml(item.cadreType)}</small>
          </td>
          <td data-col-label="Block / CLF / VO">
            <strong>${escHtml(getBlockDisplayLabel_(item.block, currentLang))}</strong>
            <br><small style="color:var(--text-muted);">CLF: ${escHtml(item.clf)} | VO: ${escHtml(item.vo)}</small>
          </td>
          <td data-col-label="Work Done">${escHtml(item.workSummary)}</td>
          <td data-col-label="Score / Grade"><strong>${escHtml(avgSc)}/100</strong> <span class="badge badge-${escHtml(item.grade || 'D')}">${escHtml(item.grade || "-")}</span></td>
          <td data-col-label="Justification"><small style="color:var(--text-muted);">${escHtml(item.justification)}</small></td>
          <td data-col-label="Honorarium (₹)"><strong>₹${Number(item.honorariumSum || 0).toLocaleString("en-IN")}</strong></td>
        `;
        tbody.appendChild(tr); }
      });
    }
  }

  renderHonTabChart_(finalFiltered, periodMode, bVal, clfVal, voVal, cVal);
}

function renderHonorariumJustificationSheet_(list) {
  const card = document.getElementById("honorariumJustificationCard");
  const tbody = document.getElementById("honorariumJustificationBody");
  const showSheet = isCurrentUserDmmuOrAbove_();
  if (card) card.classList.toggle("hidden", !showSheet);
  if (!showSheet || !tbody) return;

  if (tbody) { tbody.innerHTML = ""; }
  if (!list || !list.length) {
    if (tbody) { tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--text-muted); padding:1.25rem;">No reports match the active filter for honorarium justification.</td></tr>`; }
    return;
  }

  list.forEach(r => {
    const info = summarizeReportWorkAndJustification_(r);
    const tr = document.createElement("tr");
    if (tr) { tr.innerHTML = `
      <td data-col-label="Month"><strong>${escHtml(r.monthYear || "-")}</strong></td>
      <td data-col-label="Cadre / VO / CLF"><strong>${escHtml(r.cadreType || "-")}</strong><br><small style="color:var(--text-muted);">VO: ${escHtml(r.vo || "-")} | CLF: ${escHtml(r.clf || "-")}</small></td>
      <td data-col-label="Name / Block">${escHtml(r.cadreName || "-")}<br><small style="color:var(--text-muted);">${escHtml(getBlockDisplayLabel_(r.block, currentLang))}</small></td>
      <td data-col-label="Work Done">${escHtml(info.workSummary)}</td>
      <td data-col-label="Score / Grade"><strong>${escHtml(r.totalScore || 0)}/100</strong> <span class="badge badge-${escHtml(r.grade || 'D')}">${escHtml(r.grade || "-")}</span></td>
      <td data-col-label="Justification"><small style="color:var(--text-muted);">${escHtml(info.justification)}</small></td>
      <td data-col-label="Honorarium (₹)"><strong>₹${Number(info.payableAmt || 0).toLocaleString("en-IN")}</strong></td>
    `;
    tbody.appendChild(tr); }
  });
}

function exportHonorariumJustificationCsv_() {
  if (!isCurrentUserDmmuOrAbove_()) return;
  const mFilter = document.getElementById("filterMonth").value;
  const bFilter = document.getElementById("filterBlock").value;
  const clfFilter = (document.getElementById("filterClf") && document.getElementById("filterClf").value) || "ALL";
  const voFilter = (document.getElementById("filterVo") && document.getElementById("filterVo").value) || "ALL";
  const cFilter = document.getElementById("filterCadre").value;
  const personFilter = (document.getElementById("filterCadrePerson") && document.getElementById("filterCadrePerson").value) || "ALL";

  const rowsToExport = (allReports || []).filter(r => {
    if (mFilter !== "ALL" && r.monthYear !== mFilter) return false;
    if (bFilter !== "ALL" && r.block !== bFilter) return false;
    if (clfFilter !== "ALL" && r.clf !== clfFilter) return false;
    if (voFilter !== "ALL" && r.vo !== voFilter) return false;
    if (cFilter !== "ALL" && r.cadreType !== cFilter) return false;
    if (personFilter !== "ALL" && r.cadreName !== personFilter) return false;
    if (selectedGradeFilter !== "ALL" && String(r.grade || "").toUpperCase() !== selectedGradeFilter) return false;
    return true;
  });

  if (!rowsToExport.length) {
    showAlert("globalAlert", "No records available to export in Honorarium Justification Sheet.", "danger");
    return;
  }

  const headers = [
    "Report ID", "Month-Year", "Cadre Type", "VO", "CLF", "Block",
    "Name", "Mobile", "Work Done Summary", "Score (/100)", "Grade",
    "Justification", "Honorarium (INR)"
  ];
  const esc = v => '"' + String(v === null || v === undefined ? "" : v).replace(/"/g, '""') + '"';
  const csvLines = [headers.map(esc).join(",")];

  rowsToExport.forEach(r => {
    const info = summarizeReportWorkAndJustification_(r);
    csvLines.push([
      r.reportId || "",
      r.monthYear || "",
      r.cadreType || "",
      r.vo || "",
      r.clf || "",
      r.block || "",
      r.cadreName || "",
      r.mobile || "",
      info.workSummary,
      r.totalScore || 0,
      r.grade || "-",
      info.justification,
      info.payableAmt || 0
    ].map(esc).join(","));
  });

  const blob = new Blob(["\uFEFF" + csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Honorarium_Work_Justification_${mFilter === "ALL" ? "All_Months" : mFilter}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showAlert("globalAlert", "Honorarium & Work Justification Sheet (.csv) downloaded!", "success");
}


function clearEntryAdminFilters() {
  if (document.getElementById("entryFilterMonth")) document.getElementById("entryFilterMonth").value = "ALL";
  if (document.getElementById("entryFilterBlock")) document.getElementById("entryFilterBlock").value = "ALL";
  if (document.getElementById("entryFilterCadre")) document.getElementById("entryFilterCadre").value = "ALL";
  if (document.getElementById("entryFilterStatus")) document.getElementById("entryFilterStatus").value = "ALL";
  if (document.getElementById("entrySortBy")) document.getElementById("entrySortBy").value = "NEWEST";
  if (document.getElementById("entrySearchBox")) document.getElementById("entrySearchBox").value = "";
  renderEntryAdminReportsList();
}

function buildReportRowHtml_(r, isAbsAdmin, canReview) {
  const statusText = r.dmmuStatus === "APPROVED" ? "DMMU अनुमोदित"
    : r.bmmuStatus === "VERIFIED" ? "BMMU सत्यापित"
    : r.clfStatus === "APPROVED" ? "CLF अनुमोदित"
    : r.voStatus === "VERIFIED" ? "VO सत्यापित"
    : "समीक्षा लंबित";

  const photoCount = Array.isArray(r.kpis)
    ? r.kpis.reduce((cnt, k) => cnt + (Array.isArray(k.evidencePhotos) ? k.evidencePhotos.length : (Array.isArray(k.evidencePhotoUrls) ? k.evidencePhotoUrls.length : (k.evidencePhoto ? 1 : 0))), 0)
    : 0;
  const btnLabel = isAbsAdmin
    ? (currentLang === "en" ? "Edit / Review" : "संपादित / समीक्षा")
    : (currentLang === "en" ? "View" : "देखें");
  let actionBtns = `<button type="button" class="btn btn-outline btn-sm" onclick="openReportForEditOrReview('${escHtml(r.reportId)}')">${btnLabel}</button>`;
  if (isAbsAdmin || canReview || photoCount > 0) {
    actionBtns += ` <button type="button" class="btn btn-outline btn-sm" onclick="openReportPhotosModal('${escHtml(r.reportId)}')">📷 Photos (${photoCount})</button>`;
  }
  if (isAbsAdmin) {
    actionBtns += ` <button type="button" class="btn btn-danger btn-sm" onclick="deleteReport('${escHtml(r.reportId)}')">${currentLang === "en" ? "Delete" : "डिलीट"}</button>`;
  }
  const isCadreView = currentUser && currentUser.role === "CADRE";
  return `
    <td data-col-label="${currentLang === "en" ? "Month / Year" : "माह / वर्ष"}"><strong>${escHtml(r.monthYear)}</strong></td>
    <td data-col-label="${currentLang === "en" ? "Cadre" : "कैडर"}">${escHtml(r.cadreType)}</td>
    <td data-col-label="${currentLang === "en" ? "Name / Mobile" : "नाम / मोबाइल"}">${escHtml(r.cadreName)}<br><small style="color:var(--text-muted)">${escHtml(r.mobile)}</small></td>
    <td data-col-label="${currentLang === "en" ? "Block / CLF" : "विकासखंड / संकुल"}">${escHtml(getBlockDisplayLabel_(r.block, currentLang))}<br><small style="color:var(--text-muted)">CLF: ${escHtml(r.clf)}${r.vo ? " | VO: " + escHtml(r.vo) : ""}</small></td>
    <td data-col-label="${currentLang === "en" ? "Score" : "प्राप्तांक"}"><strong>${isCadreView ? "—" : escHtml(r.totalScore || 0) + "/100"}</strong></td>
    <td data-col-label="${currentLang === "en" ? "Grade" : "ग्रेड"}"><span class="badge badge-${escHtml(r.grade || 'B')}">${escHtml(r.grade || "-")}</span></td>
    <td data-col-label="${currentLang === "en" ? "Honorarium" : "मानदेय"}">${isCadreView ? "—" : "₹" + Number(r.honorarium || 0).toLocaleString("en-IN")}</td>
    <td data-col-label="${currentLang === "en" ? "Status" : "स्थिति"}">${escHtml(statusText)}</td>
    <td data-col-label="${currentLang === "en" ? "Action" : "कार्यवाही"}" class="no-print" style="white-space:normal;">${actionBtns}</td>
  `;
}

function renderEntryAdminReportsList() {
  const entryTbody = document.getElementById("entryReportsTableBody");
  const entryCard = document.getElementById("adminSubmittedReportsInEntryCard");
  const formCard = document.getElementById("entryFormCard");
  const isAbsAdmin = isCurrentUserDmmuOrAbove_();
  if (entryCard) entryCard.classList.toggle("hidden", !isAbsAdmin || adminFormSubpageOpen);
  if (formCard && isAbsAdmin) formCard.classList.toggle("hidden", !adminFormSubpageOpen);
  if (!entryTbody) return;

  const mVal = (document.getElementById("entryFilterMonth") && document.getElementById("entryFilterMonth").value) || "ALL";
  const bVal = (document.getElementById("entryFilterBlock") && document.getElementById("entryFilterBlock").value) || "ALL";
  const cVal = (document.getElementById("entryFilterCadre") && document.getElementById("entryFilterCadre").value) || "ALL";
  const sVal = (document.getElementById("entryFilterStatus") && document.getElementById("entryFilterStatus").value) || "ALL";
  const sortVal = (document.getElementById("entrySortBy") && document.getElementById("entrySortBy").value) || "NEWEST";
  const qVal = ((document.getElementById("entrySearchBox") && document.getElementById("entrySearchBox").value) || "").trim().toLowerCase();

  let list = (allReports || []).filter(r => {
    if (mVal !== "ALL" && r.monthYear !== mVal) return false;
    if (bVal !== "ALL" && r.block !== bVal) return false;
    if (cVal !== "ALL" && r.cadreType !== cVal) return false;
    if (sVal !== "ALL") {
      if (sVal === "DMMU_APPROVED" && r.dmmuStatus !== "APPROVED") return false;
      if (sVal === "BMMU_VERIFIED" && r.bmmuStatus !== "VERIFIED") return false;
      if (sVal === "CLF_APPROVED" && r.clfStatus !== "APPROVED") return false;
      if (sVal === "VO_VERIFIED" && r.voStatus !== "VERIFIED") return false;
      if (sVal === "PENDING" && (r.dmmuStatus === "APPROVED" || r.bmmuStatus === "VERIFIED" || r.clfStatus === "APPROVED" || r.voStatus === "VERIFIED")) return false;
    }
    if (qVal) {
      const hay = `${r.cadreName || ""} ${r.mobile || ""} ${r.clf || ""} ${r.vo || ""} ${r.block || ""} ${r.cadreType || ""}`.toLowerCase();
      if (!hay.includes(qVal)) return false;
    }
    return true;
  });

  list = [...list].sort((a, b) => {
    if (sortVal === "OLDEST") return String(a.monthYear || "").localeCompare(String(b.monthYear || ""));
    if (sortVal === "SCORE_DESC") return Number(b.totalScore || 0) - Number(a.totalScore || 0);
    if (sortVal === "SCORE_ASC") return Number(a.totalScore || 0) - Number(b.totalScore || 0);
    if (sortVal === "NAME_ASC") return String(a.cadreName || "").localeCompare(String(b.cadreName || ""));
    if (sortVal === "BLOCK_ASC") return String(a.block || "").localeCompare(String(b.block || ""));
    return String(b.monthYear || "").localeCompare(String(a.monthYear || ""));
  });

  if (entryTbody) { entryTbody.innerHTML = ""; }
  if (!list.length) {
    if (entryTbody) { entryTbody.innerHTML = `<tr><td colspan="9" style="text-align:center; color:var(--text-muted); padding:1.5rem;">कोई प्रतिवेदन उपलब्ध नहीं है।</td></tr>`; }
    return;
  }
  const canReview = ["VO_ADMIN", "CLF_ADMIN", "BPM", "DMMU", "ZILLA_CEO", "DEVELOPER"].includes(currentUser.role);
  list.forEach(r => {
    const tr = document.createElement("tr");
    if (tr) { tr.innerHTML = buildReportRowHtml_(r, isAbsAdmin, canReview); }
    entryTbody.appendChild(tr);
  });
}

function renderReportsTable(list) {
  const tbody = document.getElementById("reportsTableBody");
  if (!tbody) {
    renderEntryAdminReportsList();
    return;
  }
  if (tbody) { tbody.innerHTML = ""; }

  if (list.length === 0) {
    const emptyHtml = `<tr><td colspan="9" style="text-align:center; color:var(--text-muted); padding:1.5rem;">कोई प्रतिवेदन उपलब्ध नहीं है।</td></tr>`;
    if (tbody) { tbody.innerHTML = emptyHtml; }
    const entryTbody = document.getElementById("entryReportsTableBody");
    const entryCard = document.getElementById("adminSubmittedReportsInEntryCard");
    if (entryCard) entryCard.classList.toggle("hidden", !(currentUser && !currentUser.isPreviewMode && ["DMMU", "ZILLA_CEO", "DEVELOPER"].includes(currentUser.role) && (!devPreviewState || !devPreviewState.active)));
    if (entryTbody) entryTbody.innerHTML = emptyHtml;
    return;
  }

  const isAbsAdmin = !!(currentUser && ["DMMU", "ZILLA_CEO", "DEVELOPER"].includes(currentUser.role));
  const canReview = ["VO_ADMIN", "CLF_ADMIN", "BPM", "DMMU", "ZILLA_CEO", "DEVELOPER"].includes(currentUser.role);

  list.forEach(r => {
    const tr = document.createElement("tr");
    const statusText = r.dmmuStatus === "APPROVED" ? "DMMU अनुमोदित"
      : r.bmmuStatus === "VERIFIED" ? "BMMU सत्यापित"
      : r.clfStatus === "APPROVED" ? "CLF अनुमोदित"
      : r.voStatus === "VERIFIED" ? "VO सत्यापित"
      : "समीक्षा लंबित";

    const photoCount = Array.isArray(r.kpis)
      ? r.kpis.reduce((cnt, k) => cnt + (Array.isArray(k.evidencePhotos) ? k.evidencePhotos.length : (Array.isArray(k.evidencePhotoUrls) ? k.evidencePhotoUrls.length : (k.evidencePhoto ? 1 : 0))), 0)
      : 0;
    const btnLabel = isAbsAdmin
      ? (currentLang === "en" ? "Edit / Review" : "संपादित / समीक्षा")
      : (currentLang === "en" ? "View" : "देखें");
    let actionBtns = `<button type="button" class="btn btn-outline btn-sm" onclick="openReportForEditOrReview('${escHtml(r.reportId)}')">${btnLabel}</button>`;
    if (isAbsAdmin || canReview || photoCount > 0) {
      actionBtns += ` <button type="button" class="btn btn-outline btn-sm" onclick="openReportPhotosModal('${escHtml(r.reportId)}')">📷 Photos (${photoCount})</button>`;
    }
    if (isAbsAdmin) {
      actionBtns += ` <button type="button" class="btn btn-danger btn-sm" onclick="deleteReport('${escHtml(r.reportId)}')">${currentLang === "en" ? "Delete" : "डिलीट"}</button>`;
    }

    const isCadreView = currentUser.role === "CADRE";
    if (tr) { tr.innerHTML = `
      <td data-col-label="${currentLang === "en" ? "Month / Year" : "माह / वर्ष"}"><strong>${escHtml(r.monthYear)}</strong></td>
      <td data-col-label="${currentLang === "en" ? "Cadre" : "कैडर"}">${escHtml(r.cadreType)}</td>
      <td data-col-label="${currentLang === "en" ? "Name / Mobile" : "नाम / मोबाइल"}">${escHtml(r.cadreName)}<br><small style="color:var(--text-muted)">${escHtml(r.mobile)}</small></td>
      <td data-col-label="${currentLang === "en" ? "Block / CLF" : "विकासखंड / संकुल"}">${escHtml(getBlockDisplayLabel_(r.block, currentLang))}<br><small style="color:var(--text-muted)">CLF: ${escHtml(r.clf)}${r.vo ? " | VO: " + escHtml(r.vo) : ""}</small></td>
      <td data-col-label="${currentLang === "en" ? "Score" : "प्राप्तांक"}"><strong>${isCadreView ? "—" : escHtml(r.totalScore || 0) + "/100"}</strong></td>
      <td data-col-label="${currentLang === "en" ? "Grade" : "ग्रेड"}"><span class="badge badge-${escHtml(r.grade || 'B')}">${escHtml(r.grade || "-")}</span></td>
      <td data-col-label="${currentLang === "en" ? "Honorarium" : "मानदेय"}">${isCadreView ? "—" : "₹" + Number(r.honorarium || 0).toLocaleString("en-IN")}</td>
      <td data-col-label="${currentLang === "en" ? "Status" : "स्थिति"}">${escHtml(statusText)}</td>
      <td data-col-label="${currentLang === "en" ? "Action" : "कार्यवाही"}" class="no-print" style="white-space:normal;">${actionBtns}</td>
    `;
    tbody.appendChild(tr); }
  });

  renderEntryAdminReportsList();
}

const clearChartValueLabelsPlugin_ = {
  id: "clearChartValueLabels",
  afterDatasetsDraw(chart, args, pluginOpts) {
    const ctx = chart.ctx;
    const fmtVal = (v) => (pluginOpts && pluginOpts.currency) ? "₹" + Number(v).toLocaleString("en-IN") : String(v);
    const isDark = document.documentElement.getAttribute("data-theme") === "dark" || document.documentElement.getAttribute("data-theme") === "high-contrast";
    const lblColor = isDark ? "#f8fafc" : "#0f172a";

    if (chart.config.type === "doughnut") {
      const meta = chart.getDatasetMeta(0);
      const dataArr = (chart.data && chart.data.datasets && chart.data.datasets[0] && chart.data.datasets[0].data) || [];
      const totalVal = dataArr.reduce((a, b) => a + (Number(b) || 0), 0);
      if (!meta || !meta.data || totalVal <= 0) return;
      ctx.save();
      ctx.font = "800 10.5px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      meta.data.forEach((arc, idx) => {
        const val = Number(dataArr[idx] || 0);
        if (val <= 0) return;
        const pct = Math.round((val / totalVal) * 100);
        if (pct < 7) return;
        const midAngle = (arc.startAngle + arc.endAngle) / 2;
        const midRadius = (arc.innerRadius + arc.outerRadius) / 2;
        const x = arc.x + Math.cos(midAngle) * midRadius;
        const y = arc.y + Math.sin(midAngle) * midRadius;
        const txt = pct >= 15 ? `${val} (${pct}%)` : `${val}`;
        ctx.strokeStyle = "rgba(0,0,0,0.85)";
        ctx.lineWidth = 3;
        ctx.lineJoin = "round";
        ctx.strokeText(txt, x, y);
        ctx.fillStyle = "#ffffff";
        ctx.fillText(txt, x, y);
      });
      ctx.restore();
      return;
    }

    if (chart.config.type === "bar") {
      ctx.save();
      ctx.font = "700 10px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      chart.data.datasets.forEach((ds, dIdx) => {
        const meta = chart.getDatasetMeta(dIdx);
        if (!meta || meta.hidden || !meta.data) return;
        meta.data.forEach((barEl, idx) => {
          const val = Number(ds.data[idx] || 0);
          if (val <= 0) return;
          const x = barEl.x;
          const y = Math.max(chart.chartArea.top + 11, barEl.y - 4);
          ctx.fillStyle = lblColor;
          ctx.fillText(fmtVal(val), x, y);
        });
      });
      ctx.restore();
    }
  }
};

function renderCharts(list) {
  if (typeof Chart === "undefined") return;

  const isDarkTheme = document.documentElement.getAttribute("data-theme") === "dark" || document.documentElement.getAttribute("data-theme") === "high-contrast";
  const textColor = isDarkTheme ? "#f8fafc" : "#0f172a";
  const mutedColor = isDarkTheme ? "#e2e8f0" : "#1e293b";
  const borderColor = isDarkTheme ? "#475569" : "#cbd5e1";
  Chart.defaults.color = textColor;
  Chart.defaults.borderColor = borderColor;

  const blockLabels = SURGUJA_BLOCKS.map(b => b.split(" ")[0]);
  const blockCounts = SURGUJA_BLOCKS.map(b => list.filter(r => r.block === b).length);
  const blockAvgScores = SURGUJA_BLOCKS.map(b => {
    const sub = list.filter(r => r.block === b && (Number(r.totalScore || 0) > 0 || (r.grade && r.grade !== "0" && r.grade !== "-")));
    return sub.length ? Math.round(sub.reduce((s, r) => s + Number(r.totalScore || 0), 0) / sub.length) : 0;
  });

  const hasAnyBlockData = blockCounts.some(v => v > 0) || blockAvgScores.some(v => v > 0);

  if (blockChartInstance) blockChartInstance.destroy();
  blockChartInstance = new Chart(document.getElementById("blockChart"), {
    plugins: [clearChartValueLabelsPlugin_],
    type: "bar",
    data: {
      labels: blockLabels,
      datasets: [
        { label: currentLang === "en" ? "Reports Submitted" : "जमा प्रतिवेदन संख्या", data: hasAnyBlockData ? blockCounts : [0,0,0,0,0,0,0,0], backgroundColor: "#22c55e", borderRadius: 4, maxBarThickness: 26, yAxisID: "y" },
        { label: currentLang === "en" ? "Avg Score (/100)" : "औसत अंक (/100)", data: hasAnyBlockData ? blockAvgScores : [0,0,0,0,0,0,0,0], backgroundColor: "#f59e0b", borderRadius: 4, maxBarThickness: 26, yAxisID: "y1" }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      layout: { padding: { top: 18 } },
      interaction: { mode: "index", intersect: false },
      onHover: (evt, elems) => {
        if (evt && evt.native && evt.native.target) {
          evt.native.target.style.cursor = (elems && elems.length) ? "pointer" : "default";
        }
      },
      onClick: (evt, elems, chart) => {
        const pts = (elems && elems.length) ? elems : (chart ? chart.getElementsAtEventForMode(evt, "index", { intersect: false }, true) : []);
        if (pts && pts.length > 0) {
          const idx = pts[0].index;
          const clickedBlock = SURGUJA_BLOCKS[idx];
          if (clickedBlock) {
            const bSel = document.getElementById("filterBlock");
            bSel.value = (bSel.value === clickedBlock) ? "ALL" : clickedBlock;
            renderDashboard();
          }
        }
      },
      plugins: {
        legend: { labels: { color: textColor } }
      },
      scales: {
        x: { ticks: { color: textColor }, grid: { display: false } },
        y: { beginAtZero: true, grace: "15%", suggestedMax: 5, position: "left", title: { display: true, text: currentLang === "en" ? "Reports" : "प्रतिवेदन", color: mutedColor }, ticks: { color: mutedColor, precision: 0 }, grid: { color: borderColor } },
        y1: { beginAtZero: true, min: 0, max: 110, position: "right", title: { display: true, text: currentLang === "en" ? "Avg Score" : "औसत अंक", color: mutedColor }, ticks: { color: mutedColor, stepSize: 20, callback: (v) => (v <= 100 ? v : "") }, grid: { drawOnChartArea: false } }
      }
    }
  });

  // Cadre-wise interactive drill-down chart
  const cadreCodes = Object.keys(CADRE_SCHEMAS);
  const cadreCounts = cadreCodes.map(c => list.filter(r => r.cadreType === c).length);
  if (cadreChartInstance) cadreChartInstance.destroy();
  const cadreCanvas = document.getElementById("cadreChart");
  if (cadreCanvas) {
    cadreChartInstance = new Chart(cadreCanvas, {
      type: "bar",
      plugins: [clearChartValueLabelsPlugin_],
      data: {
        labels: cadreCodes,
        datasets: [{
          label: currentLang === "en" ? "Reports by Cadre" : "कैडरवार प्रतिवेदन",
          data: cadreCounts,
          backgroundColor: "#38bdf8",
          borderRadius: 4,
          maxBarThickness: 34
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        layout: { padding: { top: 14 } },
        onHover: (evt, elems) => {
          if (evt && evt.native && evt.native.target) {
            evt.native.target.style.cursor = (elems && elems.length) ? "pointer" : "default";
          }
        },
        onClick: (evt, elems, chart) => {
          const pts = (elems && elems.length) ? elems : (chart ? chart.getElementsAtEventForMode(evt, "index", { intersect: false }, true) : []);
          if (pts && pts.length > 0) {
            const clickedCadre = cadreCodes[pts[0].index];
            const cSel = document.getElementById("filterCadre");
            cSel.value = (cSel.value === clickedCadre) ? "ALL" : clickedCadre;
            renderDashboard();
          }
        },
        plugins: {
          legend: { labels: { color: textColor } }
        },
        scales: {
          x: { ticks: { color: textColor, font: { size: 9.5 }, maxRotation: 35, minRotation: 25 }, grid: { display: false } },
          y: { beginAtZero: true, grace: "15%", suggestedMax: 5, ticks: { color: mutedColor, precision: 0 }, grid: { color: borderColor } }
        }
      }
    });
  }

  const gA = list.filter(r => r.grade === "A").length;
  const gB = list.filter(r => r.grade === "B").length;
  const gC = list.filter(r => r.grade === "C").length;
  const gD = list.filter(r => r.grade === "D").length;
  const totalGrades = gA + gB + gC + gD;

  if (gradeChartInstance) gradeChartInstance.destroy();
  gradeChartInstance = new Chart(document.getElementById("gradeChart"), {
    type: "doughnut",
    plugins: [clearChartValueLabelsPlugin_],
    data: {
      labels: totalGrades > 0
        ? (currentLang === "en"
            ? [`A: ${gA}`, `B: ${gB}`, `C: ${gC}`, `D: ${gD}`]
            : [`ए: ${gA}`, `बी: ${gB}`, `सी: ${gC}`, `डी: ${gD}`])
        : (currentLang === "en" ? ["No Grade Data Yet"] : ["कोई ग्रेड डेटा नहीं"]),
      datasets: [{
        data: totalGrades > 0 ? [gA, gB, gC, gD] : [1],
        backgroundColor: totalGrades > 0 ? ["#16a34a", "#2563eb", "#f59e0b", "#dc2626"] : ["#334155"]
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "46%",
      radius: "86%",
      onClick: (evt, elems) => {
        if (totalGrades > 0 && elems && elems.length > 0) {
          const gradeMap = ["A", "B", "C", "D"];
          const clickedGrade = gradeMap[elems[0].index] || "ALL";
          selectedGradeFilter = (selectedGradeFilter === clickedGrade) ? "ALL" : clickedGrade;
          renderDashboard();
        }
      },
      plugins: {
        legend: { position: "top", labels: { color: textColor, boxWidth: 12, font: { size: 11, weight: "700" } } }
      }
    }
  });

  const appCanvas = document.getElementById("approvalChart");
  if (appCanvas) {
    const pendingCnt = list.filter(r => r.dmmuStatus !== "APPROVED" && r.bmmuStatus !== "VERIFIED" && r.clfStatus !== "APPROVED" && r.voStatus !== "VERIFIED").length;
    const voCnt = list.filter(r => r.voStatus === "VERIFIED" && r.clfStatus !== "APPROVED" && r.bmmuStatus !== "VERIFIED" && r.dmmuStatus !== "APPROVED").length;
    const clfCnt = list.filter(r => r.clfStatus === "APPROVED" && r.bmmuStatus !== "VERIFIED" && r.dmmuStatus !== "APPROVED").length;
    const bmmuCnt = list.filter(r => r.bmmuStatus === "VERIFIED" && r.dmmuStatus !== "APPROVED").length;
    const dmmuCnt = list.filter(r => r.dmmuStatus === "APPROVED").length;
    if (approvalChartInstance) approvalChartInstance.destroy();
    approvalChartInstance = new Chart(appCanvas, {
      type: "bar",
      plugins: [clearChartValueLabelsPlugin_],
      data: {
        labels: currentLang === "en" ? ["Pending", "VO", "CLF", "BMMU", "DMMU"] : ["लंबित", "VO", "CLF", "BMMU", "DMMU"],
        datasets: [{
          label: currentLang === "en" ? "Reports by Stage" : "स्तरवार प्रतिवेदन",
          data: [pendingCnt, voCnt, clfCnt, bmmuCnt, dmmuCnt],
          backgroundColor: ["#94a3b8", "#38bdf8", "#818cf8", "#fbbf24", "#16a34a"],
          borderRadius: 4,
          maxBarThickness: 48
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 18 } },
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: textColor }, grid: { display: false } },
          y: { beginAtZero: true, grace: "15%", suggestedMax: 5, ticks: { color: mutedColor, precision: 0 }, grid: { color: borderColor } }
        }
      }
    });
  }
}

// ==========================================================================
// DYNAMIC 10-CADRE FORM BUILDER & AUTO-SCORING
// ==========================================================================

function startFreshReportForm() {
  try {
    const uid = (currentUser && currentUser.userId) || "GUEST";
    const cadre = (document.getElementById("formCadreType") && document.getElementById("formCadreType").value) || "PRP";
    const month = (document.getElementById("formMonthYear") && document.getElementById("formMonthYear").value) || "CURRENT";
    localStorage.removeItem(`bihaan_draft_${uid}_${cadre}_${month}`);
  } catch (e) {}

  document.querySelectorAll("#monthlyReportForm input, #monthlyReportForm select, #monthlyReportForm textarea").forEach(el => {
    if (el.id === "editingReportId" || el.id === "formCorrectionSuggestion") return;
    if (el.id !== "formCadreType" && el.tagName === "SELECT") {
      el.disabled = false;
    }
    if (!el.classList.contains("kpi-pct") && !el.classList.contains("kpi-max-marks") && el.id !== "formTotalScore" && el.id !== "formGrade") {
      el.removeAttribute("readonly");
      el.removeAttribute("disabled");
    }
  });

  const newFormBtn = document.getElementById("btnNewFormAfterView");
  if (newFormBtn) newFormBtn.classList.add("hidden");

  resetReportForm();
  enforceScoreColumnVisibility_();
}

function resetReportForm() {
  document.getElementById("editingReportId").value = "";
  const nfBtn = document.getElementById("btnNewFormAfterView");
  if (nfBtn) nfBtn.classList.add("hidden");
  const sugBox = document.getElementById("suggestCorrectionBox");
  const btnDraft = document.getElementById("btnSaveDraftBottom");
  const btnFinal = document.getElementById("btnSubmitFinalBottom");
  if (sugBox) sugBox.classList.add("hidden");
  if (btnDraft) btnDraft.classList.remove("hidden");
  if (btnFinal) btnFinal.classList.remove("hidden");
  const cadreSel = document.getElementById("formCadreType");

  if (currentUser && currentUser.role === "CADRE" && CADRE_SCHEMAS[currentUser.cadreType]) {
    cadreSel.value = currentUser.cadreType;
    cadreSel.disabled = true; // Cadre can only fill their assigned format
  } else {
    cadreSel.disabled = false;
  }

  const now = new Date();
  document.getElementById("formMonthYear").value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  if (currentUser) {
    if (currentUser.block && currentUser.block !== "ALL") document.getElementById("formBlock").value = currentUser.block;
    if (currentUser.clf && currentUser.clf !== "ALL") document.getElementById("formClf").value = currentUser.clf;
    if (currentUser.vo && currentUser.vo !== "ALL") document.getElementById("formVo").value = currentUser.vo;
    document.getElementById("formGp").value = currentUser.gp || "";
    document.getElementById("formAllocVo").value = currentUser.allocatedVO || "";
    document.getElementById("formAllocShg").value = currentUser.allocatedSHG || "";
    if (currentUser.role === "CADRE") {
      document.getElementById("formCadreName").value = currentUser.fullName || currentUser.userId;
      document.getElementById("formMobile").value = currentUser.mobile || currentUser.userId || "9999999999";
    } else {
      document.getElementById("formCadreName").value = currentUser.fullName || "";
      document.getElementById("formMobile").value = currentUser.mobile || currentUser.userId || "";
    }
  }
  const cadreWrap = document.getElementById("formCadreTypeWrap");
  if (cadreWrap) cadreWrap.classList.toggle("hidden", !!(currentUser && currentUser.role === "CADRE"));

  document.getElementById("formCadreRemarks").value = "";
  document.getElementById("formReviewerRemarks").value = "";
  attachAutoExpandTextareas_();
  document.getElementById("formHonorarium").value = "0";

  const isCadre = !!(currentUser && currentUser.role === "CADRE");
  ["formBlock", "formClf", "formVo", "formGp", "formCadreName", "formMobile", "formAllocVo", "formAllocShg"].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    if (el.tagName === "SELECT") {
      el.disabled = isCadre;
    } else {
      el.readOnly = isCadre;
    }
  });

  buildDynamicKpiForm();
}



function translateKpiText_(text) {
  return translateSchemaString_(text, currentLang);
}

function localizeSchemaText_(txt) {
  return translateSchemaString_(txt, currentLang);
}

function getDraftStorageKey_() {
  const uid = (currentUser && currentUser.userId) || "GUEST";
  const cadre = (document.getElementById("formCadreType") && document.getElementById("formCadreType").value) || "PRP";
  const month = (document.getElementById("formMonthYear") && document.getElementById("formMonthYear").value) || "CURRENT";
  return `bihaan_draft_${uid}_${cadre}_${month}`;
}

function saveIndividualKpiRow(el) {
  const tr = el && el.closest ? el.closest("tr[data-kpi-id]") : null;
  if (!tr) return;
  const kpiId = String(tr.dataset.kpiId);
  const key = getDraftStorageKey_();
  let draft = {};
  try { draft = JSON.parse(localStorage.getItem(key) || "{}"); } catch (e) { draft = {}; }
  if (!draft.kpis) draft.kpis = {};

  const tVal = tr.querySelector(".kpi-target").value.trim();
  const aVal = tr.querySelector(".kpi-achieved").value.trim();
  const pVal = tr.querySelector(".kpi-pct").value.trim();
  const mVal = tr.querySelector(".kpi-marks").value.trim();
  const photosArr = (() => { try { return JSON.parse(tr.dataset.evidencePhotosJson || "[]"); } catch (err) { return []; } })();
  const hasMeaningfulData = Boolean(aVal || mVal || photosArr.length > 0);
  const badge = tr.querySelector(".kpi-saved-pill");

  if (!hasMeaningfulData) {
    delete draft.kpis[kpiId];
    localStorage.setItem(key, JSON.stringify(draft));
    if (badge) badge.style.display = "none";
    return;
  }

  draft.kpis[kpiId] = {
    id: Number(kpiId),
    target: tVal,
    achieved: aVal,
    pct: pVal,
    marks: mVal,
    evidencePhoto: tr.dataset.evidencePhoto || "",
    evidenceFileName: tr.dataset.evidenceFileName || "",
    evidencePhotos: photosArr,
    savedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  };
  draft.updatedAt = new Date().toISOString();
  localStorage.setItem(key, JSON.stringify(draft));

  if (badge) {
    badge.textContent = currentLang === "en" ? `✓ Saved ${draft.kpis[kpiId].savedAt}` : `✓ सहेजा गया ${draft.kpis[kpiId].savedAt}`;
    badge.style.display = "inline-block";
  }
}

function restoreKpiDraftsIntoForm_() {
  const key = getDraftStorageKey_();
  let draft = null;
  try { draft = JSON.parse(localStorage.getItem(key) || "null"); } catch (e) { draft = null; }
  if (!draft || !draft.kpis) return;

  document.querySelectorAll("#dynamicKpiBody tr[data-kpi-id]").forEach(tr => {
    const saved = draft.kpis[String(tr.dataset.kpiId)];
    if (!saved || (!saved.achieved && !saved.marks && !(saved.evidencePhotos && saved.evidencePhotos.length))) return;
    if (saved.target && !tr.querySelector(".kpi-target").value) tr.querySelector(".kpi-target").value = saved.target;
    if (saved.achieved && !tr.querySelector(".kpi-achieved").value) tr.querySelector(".kpi-achieved").value = saved.achieved;
    if (saved.pct && !tr.querySelector(".kpi-pct").value) tr.querySelector(".kpi-pct").value = saved.pct;
    if (saved.marks && !tr.querySelector(".kpi-marks").value) tr.querySelector(".kpi-marks").value = saved.marks;
    if (saved.evidencePhotos && saved.evidencePhotos.length && !tr.dataset.evidencePhoto) {
      tr.dataset.evidencePhotosJson = JSON.stringify(saved.evidencePhotos);
      tr.dataset.evidencePhoto = saved.evidencePhoto || saved.evidencePhotos[0].dataUrl || "";
      tr.dataset.evidenceFileName = saved.evidenceFileName || "";
      renderKpiPhotosPreview_(tr);
    }
    const badge = tr.querySelector(".kpi-saved-pill");
    if (badge && saved.savedAt) {
      badge.textContent = currentLang === "en" ? `✓ Saved ${saved.savedAt}` : `✓ सहेजा गया ${saved.savedAt}`;
      badge.style.display = "inline-block";
    }
  });
  recalculateTotals();
}

function buildDynamicKpiForm(existingData = null) {
  const code = document.getElementById("formCadreType").value;
  const schema = CADRE_SCHEMAS[code];
  if (!schema) return;

  document.getElementById("formHeaderTitle").textContent = currentLang === "en" ? schema.titleEn : translateSchemaString_(schema.titleHi, "hi");
  document.getElementById("formHierarchyNote").textContent = currentLang === "en"
    ? `Review Flow: ${schema.hierarchy}`
    : `समीक्षा प्रवाह: ${schema.hierarchy}`;
  const showScoreCols = isCurrentUserDmmuOrAbove_();
  const pctTh = document.getElementById("kpiPctColHeader");
  const marksTh = document.getElementById("kpiMarksColHeader");
  if (pctTh) pctTh.classList.toggle("hidden", !showScoreCols);
  if (marksTh) marksTh.classList.toggle("hidden", !showScoreCols);
  marksTh.textContent = schema.hasScoring
    ? (currentLang === "en" ? "Marks (/Max)" : "प्राप्तांक")
    : (currentLang === "en" ? "Status" : "स्थिति");

  const tbody = document.getElementById("dynamicKpiBody");
  if (tbody) { tbody.innerHTML = ""; }

  const canScore = isCurrentUserDmmuOrAbove_();
  const lblTarget = currentLang === "en" ? "Monthly Target" : "मासिक लक्ष्य";
  const lblAchieved = currentLang === "en" ? "Achievement" : "पूर्ण उपलब्धि";
  const lblPct = currentLang === "en" ? "Progress %" : "प्रगति %";
  const lblMarks = schema.hasScoring ? (currentLang === "en" ? "Marks (/Max)" : "प्राप्तांक") : (currentLang === "en" ? "Status" : "स्थिति");

  schema.sections.forEach(sec => {
    const secRow = document.createElement("tr");
    const marksTag = sec.maxMarks ? (currentLang === "en" ? ` — [${sec.maxMarks} Marks]` : ` — [कुल ${sec.maxMarks} अंक]`) : "";
    if (secRow) { secRow.innerHTML = `<td colspan="${showScoreCols ? 7 : 5}" style="background:var(--primary-soft); color:var(--primary); font-weight:700;">${escHtml(localizeSchemaText_(sec.name))}${marksTag}</td>`; }
    tbody.appendChild(secRow);

    sec.kpis.forEach(kpi => {
      const savedKpi = existingData && existingData.kpis ? existingData.kpis.find(x => x.id === kpi.id) : null;
      const fixedTargetVal = getFixedTargetForKpi_(code, kpi.id);
      const rawTarget = (savedKpi && savedKpi.target) ? savedKpi.target : (fixedTargetVal !== "" ? fixedTargetVal : (kpi.defaultTarget || ""));
      const targetVal = translateSchemaString_(rawTarget, currentLang);
      const achievedVal = savedKpi ? savedKpi.achieved : "";
      const pctVal = savedKpi ? savedKpi.pct : "";
      const marksVal = savedKpi ? savedKpi.marks : "";

      let savedPhotos = [];
      if (savedKpi && Array.isArray(savedKpi.evidencePhotos) && savedKpi.evidencePhotos.length) {
        savedPhotos = savedKpi.evidencePhotos;
      } else if (savedKpi && Array.isArray(savedKpi.evidencePhotoUrls) && savedKpi.evidencePhotoUrls.length) {
        savedPhotos = savedKpi.evidencePhotoUrls.map((u, idx) => ({
          name: (savedKpi.evidencePhotoNames && savedKpi.evidencePhotoNames[idx]) || ("Photo_" + (idx + 1) + ".jpg"),
          type: "image/jpeg",
          url: u,
          dataUrl: u
        }));
      } else if (savedKpi && savedKpi.evidencePhoto) {
        savedPhotos = [{
          name: savedKpi.evidenceFileName || "Photo_1.jpg",
          type: "image/jpeg",
          url: savedKpi.evidencePhoto.startsWith("http") ? savedKpi.evidencePhoto : "",
          dataUrl: savedKpi.evidencePhoto
        }];
      }
      const savedPhoto = savedPhotos.length ? (savedPhotos[0].dataUrl || savedPhotos[0].url || "") : "";
      const savedPhotoName = savedPhotos.map(x => x.name).join(", ");

      const allSchemaKpiCount = schema.sections.reduce((acc, s) => acc + ((s.kpis && s.kpis.length) || 0), 0);
      const rowMaxMarks = Number((savedKpi && savedKpi.maxMarks !== undefined && savedKpi.maxMarks !== "") ? savedKpi.maxMarks : (kpi.maxMarks || (allSchemaKpiCount > 0 ? Number((100 / allSchemaKpiCount).toFixed(1)) : 5)));
      const tr = document.createElement("tr");
      tr.dataset.kpiId = kpi.id;
      tr.dataset.maxMarks = rowMaxMarks;
      tr.dataset.evidencePhoto = savedPhoto;
      tr.dataset.evidenceFileName = savedPhotoName;
      tr.dataset.evidencePhotosJson = JSON.stringify(savedPhotos);

      const statusPlaceholder = currentLang === "en" ? "Completed / In Progress" : "पूर्ण / प्रगतिशील";
      const marksCell = schema.hasScoring
        ? `<div style="display:flex; align-items:center; gap:4px; flex-wrap:nowrap;">
             <input type="number" class="kpi-max-marks" min="0" max="100" step="0.5" title="Set Max Marks for KPI"
               value="${escHtml(rowMaxMarks)}" ${canScore ? "" : "readonly"}
               oninput="updateKpiRowMaxMarks_(this);" style="width:52px; padding:4px 5px; font-weight:700;" />
             <span>/</span>
             <input type="number" class="kpi-marks" min="0" max="${rowMaxMarks}" step="0.5" title="Give Marks for KPI"
               value="${escHtml(marksVal)}" ${canScore ? "" : "readonly"}
               oninput="recalculateTotals(); saveIndividualKpiRow(this);" style="width:62px; padding:4px 5px;" />
           </div>`
        : `<input type="text" class="kpi-marks" value="${escHtml(marksVal)}" placeholder="${escHtml(statusPlaceholder)}" oninput="this.dataset.userEdited='1'; saveIndividualKpiRow(this);" style="padding:5px;" />`;

      const geoBtnTxt = currentLang === "en" ? "📍 Geo-Tag Cam" : "📍 जिओ-टैग कैमरा";
      const liveBtnTxt = currentLang === "en" ? "📸 Live Cam" : "📸 लाइव कैमरा";
      const galBtnTxt = currentLang === "en" ? "🖼️ Gallery" : "🖼️ गैलरी";
      const saveRowBtnTxt = currentLang === "en" ? "Save Item" : "सहेजें";

      if (tr) { tr.innerHTML = `
        <td>
          <span>#${kpi.id}</span>
          <span class="kpi-saved-pill"></span>
        </td>
        <td>${escHtml(translateKpiText_(kpi.text))}</td>
        <td data-lbl-target="${escHtml(lblTarget)}"><input type="text" class="kpi-target" value="${escHtml(targetVal)}" oninput="calcRowPct(this); saveIndividualKpiRow(this);"
          ${(currentUser && currentUser.isAbsoluteAdmin) ? 'style="padding:5px;"' : 'readonly tabindex="-1" style="padding:5px; background:var(--surface-2); pointer-events:none; cursor:default;"'} /></td>
        <td data-lbl-achieved="${escHtml(lblAchieved)}"><input type="text" class="kpi-achieved" value="${escHtml(achievedVal)}" oninput="calcRowPct(this); saveIndividualKpiRow(this);" style="padding:5px;" /></td>
        <td data-lbl-pct="${escHtml(lblPct)}" class="kpi-pct-cell ${showScoreCols ? '' : 'hidden'}"><input type="text" class="kpi-pct" readonly tabindex="-1" value="${escHtml(pctVal)}" style="padding:5px; background:var(--surface-2); pointer-events:none; cursor:default;" /></td>
        <td data-lbl-marks="${escHtml(lblMarks)}" class="kpi-marks-cell ${showScoreCols ? '' : 'hidden'}">${marksCell}</td>
        <td>
          <div style="font-size:0.75rem; color:var(--text-muted); margin-bottom:5px;">${escHtml(localizeSchemaText_(kpi.evidence))}</div>
          <div style="display:flex; gap:5px; flex-wrap:wrap; align-items:center;">
            <button type="button" class="btn btn-primary btn-sm" style="padding:4px 8px; font-size:0.72rem;" onclick="openCameraForRow(this, 'GEO')">${geoBtnTxt}</button>
            <button type="button" class="btn btn-outline btn-sm" style="padding:4px 8px; font-size:0.72rem;" onclick="openCameraForRow(this, 'LIVE')">${liveBtnTxt}</button>
            ${allowGeoGalleryUpload ? `<label for="dynKpiInp_2" class="btn btn-outline btn-sm" style="padding:4px 8px; font-size:0.72rem; margin:0; cursor:pointer; display:inline-flex; white-space:nowrap;">
              <span>${galBtnTxt}</span>
              <input id="dynKpiInp_2" type="file" accept="image/*" multiple style="display:none;" onchange="handleKpiEvidenceUpload(this)" />
            </label>` : ""}
            <button type="button" class="btn btn-outline btn-sm" style="padding:4px 8px; font-size:0.72rem;" onclick="saveIndividualKpiRow(this)">✓ ${saveRowBtnTxt}</button>
            ${(currentUser && currentUser.isAbsoluteAdmin) ? `
              <button type="button" class="kpi-req-pill btn-row-req-ach ${getKpiRowRules_(tr).reqAch ? 'is-req' : 'is-opt'}${!kpiMandatoryPolicy.fillRuleEnabled ? ' hidden' : ''}" onclick="toggleSingleKpiRule_(this, 'ach')">${getKpiRowRules_(tr).reqAch ? '★ Fill Req' : '☆ Fill Opt'}</button>
              <button type="button" class="kpi-req-pill btn-row-req-photo ${getKpiRowRules_(tr).reqPhoto ? 'is-req' : 'is-opt'}${!kpiMandatoryPolicy.photoRuleEnabled ? ' hidden' : ''}" onclick="toggleSingleKpiRule_(this, 'photo')">${getKpiRowRules_(tr).reqPhoto ? '📷 Photo Req' : '📷 Photo Opt'}</button>
              <button type="button" class="btn btn-outline btn-sm" style="padding:4px 7px; font-size:0.7rem;" onclick="editKpiRowText_(this)">✏️ Edit KPI</button>
              <button type="button" class="btn btn-danger btn-sm" style="padding:4px 7px; font-size:0.7rem;" onclick="deleteKpiRow_(this)">🗑️ Del KPI</button>
            ` : ""}
          </div>
          <div class="kpi-photo-preview" style="margin-top:5px;"></div>
        </td>
      `;
      tbody.appendChild(tr); }
      renderKpiPhotosPreview_(tr);
    });
  });

  const secEDiv = document.getElementById("dynamicSectionE");
  if (secEDiv) { secEDiv.innerHTML = ""; }
  schema.sectionEFields.forEach(f => {
    const val = existingData && existingData.sectionE ? (existingData.sectionE[f.key] ?? "") : "";
    const wrap = document.createElement("div");
    wrap.className = "field";
    const fieldLabel = currentLang === "en" ? (f.labelEn || translateSchemaString_(f.label, "en")) : f.label;
    if (wrap) { wrap.innerHTML = `
      <label>${escHtml(fieldLabel)}</label>
      <input type="${f.type === 'number' ? 'number' : 'text'}" data-sec-e-key="${escHtml(f.key)}" value="${escHtml(val)}" oninput="recalculateTotals()" />
    `; }
    secEDiv.appendChild(wrap);
  });

  if (!existingData) {
    restoreKpiDraftsIntoForm_();
  } else {
    document.querySelectorAll("#dynamicKpiBody tr[data-kpi-id]").forEach(tr => {
      const achInp = tr.querySelector(".kpi-achieved");
      const mrkInp = tr.querySelector(".kpi-marks");
      if (achInp && achInp.value.trim() !== "" && mrkInp && String(mrkInp.value || "").trim() === "") {
        calcRowPct(achInp);
      }
    });
  }
  recalculateTotals();
  updateSubmitterBanner_(existingData);
  applyKpiViewMode_();
  syncKpiPolicyBar_();
  enforceScoreColumnVisibility_();
}

function compressImageToDataUrl_(file, maxWidth = 900, quality = 0.72) {
  return new Promise((resolve, reject) => {
    if (!file.type || !file.type.startsWith("image/")) {
      const r = new FileReader();
      r.onload = e => resolve(String(e.target.result || ""));
      r.onerror = reject;
      r.readAsDataURL(file);
      return;
    }
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let w = img.width;
      let h = img.height;
      if (w > maxWidth) {
        h = Math.round((h * maxWidth) / w);
        w = maxWidth;
      }
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = err => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

function renderKpiPhotosPreview_(tr) {
  const prevDiv = tr.querySelector(".kpi-photo-preview");
  if (!prevDiv) return;
  let photos = [];
  try { photos = JSON.parse(tr.dataset.evidencePhotosJson || "[]"); } catch (e) { photos = []; }
  if (!photos.length) {
    if (prevDiv) { prevDiv.innerHTML = ""; }
    return;
  }
  if (prevDiv) { prevDiv.innerHTML = photos.map((p, idx) => {
    const src = p.dataUrl || p.url || "";
    const isImg = String(p.type || "").startsWith("image/") || src.startsWith("data:image/") || !!p.url;
    const thumb = isImg && src
      ? `<img src="${src}" alt="${escHtml(p.name)}" onclick="openSinglePhotoPreview_('${escHtml(p.name || 'Photo')}','${src}')" style="width:42px; height:42px; object-fit:cover; border-radius:6px; border:1px solid var(--border); cursor:pointer;" title="Click to preview" />`
      : `<span style="font-size:0.72rem; padding:2px 6px; border-radius:4px; background:var(--surface-2);">📄</span>`;
    const linkOpen = p.url ? `<a href="${escHtml(p.url)}" target="_blank" rel="noopener noreferrer" style="font-size:0.7rem; color:var(--primary);">Drive Link</a>` : "";
    return `
      <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap; margin-top:4px; background:var(--surface-2); padding:3px 6px; border-radius:6px;">
        ${thumb}
        <span style="font-size:0.7rem; color:var(--text); word-break:break-all;">${escHtml(p.name || ("Photo " + (idx + 1)))}</span>
        ${linkOpen}
        <button type="button" class="btn btn-danger btn-sm" style="padding:1px 5px; font-size:0.68rem;" onclick="removeKpiPhotoAt(this, ${idx})">✕</button>
      </div>
    `;
  }).join(""); }
}


let activeGeoRowTr = null;
let activeCameraMode = "GEO"; // "GEO" (Geo-Tagged Camera) or "LIVE" (In-App Live Camera)
let geoCameraStream = null;
let currentGeoStamp = { lat: null, lon: null, acc: null, tempC: null, timestamp: "" };
let allowGeoGalleryUpload = localStorage.getItem("bihaan_allow_geo_gallery") === "true";

let allowDmmuMonthlyReview = localStorage.getItem("bihaan_allow_dmmu_review") !== "false";

let dmmuSubSettings = (() => {
  try {
    return JSON.parse(localStorage.getItem("bihaan_dmmu_sub_settings") || '{"sys":true,"dir":true,"users":true,"del":true}');
  } catch (e) {
    return { sys: true, dir: true, users: true, del: true };
  }
})();

function applyDmmuSettingsAuthority_() {
  const isRealDev = !!(realAuthenticatedUser && realAuthenticatedUser.role === "DEVELOPER");
  const isViewingAsDev = !!(currentUser && currentUser.role === "DEVELOPER");
  const isDmmuOrCeo = !!(currentUser && ["DMMU", "ZILLA_CEO"].includes(currentUser.role));

  const authCard = document.getElementById("devAuthoritySettingsCard");
  if (authCard) authCard.classList.toggle("hidden", !(isRealDev && isViewingAsDev));

  const mapBtns = [
    ["btnAuthDmmuSys", dmmuSubSettings.sys],
    ["btnAuthDmmuDir", dmmuSubSettings.dir],
    ["btnAuthDmmuUsers", dmmuSubSettings.users],
    ["btnAuthDmmuDel", dmmuSubSettings.del]
  ];
  mapBtns.forEach(([id, val]) => {
    const b = document.getElementById(id);
    if (!b) return;
    b.classList.toggle("is-on", !!val);
    b.classList.toggle("is-off", !val);
    b.textContent = val ? "● ON" : "● OFF";
  });

  if (isDmmuOrCeo) {
    const sysCard = document.getElementById("adminSystemSettingsCard");
    const dirCard = document.getElementById("districtDirectiveCard");
    const usersCard = document.getElementById("settingsUsersCard");
    const delCard = document.getElementById("settingsDeletedCard");
    if (sysCard) sysCard.classList.toggle("hidden", !dmmuSubSettings.sys);
    if (dirCard) dirCard.classList.toggle("hidden", !dmmuSubSettings.dir);
    if (usersCard) usersCard.classList.toggle("hidden", !dmmuSubSettings.users);
    if (delCard) delCard.classList.toggle("hidden", !dmmuSubSettings.del);
  }
}

async function toggleDmmuSubSetting_(key) {
  const isRealDev = !!(realAuthenticatedUser && realAuthenticatedUser.role === "DEVELOPER");
  if (!isRealDev) {
    showAlert("globalAlert", "Only Developer can change DMMU/CEO settings visibility.", "danger");
    return;
  }
  dmmuSubSettings[key] = !dmmuSubSettings[key];
  localStorage.setItem("bihaan_dmmu_sub_settings", JSON.stringify(dmmuSubSettings));
  applyDmmuSettingsAuthority_();
  try {
    await apiRequest({ action: "saveSystemPolicy", dmmuSubSettings });
  } catch (e) {}
}

function syncPolicyToggleButtons_() {
  applyDmmuSettingsAuthority_();
  const geoBtn = document.getElementById("btnToggleGalleryGeoPerm");
  const geoChk = document.getElementById("toggleGalleryGeoPerm");
  if (geoChk) geoChk.checked = !!allowGeoGalleryUpload;
  if (geoBtn) {
    geoBtn.classList.toggle("is-on", !!allowGeoGalleryUpload);
    geoBtn.classList.toggle("is-off", !allowGeoGalleryUpload);
    geoBtn.textContent = allowGeoGalleryUpload ? "● ON" : "● OFF";
  }

  const dmmuBtn = document.getElementById("btnToggleDmmuMonthlyReview");
  const dmmuChk = document.getElementById("toggleDmmuMonthlyReview");
  if (dmmuChk) dmmuChk.checked = !!allowDmmuMonthlyReview;
  if (dmmuBtn) {
    dmmuBtn.classList.toggle("is-on", !!allowDmmuMonthlyReview);
    dmmuBtn.classList.toggle("is-off", !allowDmmuMonthlyReview);
    dmmuBtn.textContent = allowDmmuMonthlyReview ? "● ON" : "● OFF";
  }
}

function toggleGalleryGeoPillBtn() {
  const nextVal = !allowGeoGalleryUpload;
  savePhotoPolicySetting(nextVal);
}

function toggleDmmuReviewPillBtn() {
  const isRealDev = !!(realAuthenticatedUser && realAuthenticatedUser.role === "DEVELOPER");
  if (!isRealDev) {
    showAlert("globalAlert", currentLang === "en" ? "Only Developer can turn this ON or OFF." : "केवल Developer ही इसे ON या OFF कर सकते हैं।", "danger");
    syncPolicyToggleButtons_();
    return;
  }
  const nextVal = !allowDmmuMonthlyReview;
  saveDmmuReviewSetting(nextVal);
}

async function saveDmmuReviewSetting(enabled) {
  const isRealDev = !!(realAuthenticatedUser && realAuthenticatedUser.role === "DEVELOPER");
  if (!isRealDev) {
    showAlert("globalAlert", currentLang === "en" ? "Only Developer can toggle this permission." : "केवल Developer ही इस अनुमति को बदल सकते हैं।", "danger");
    syncPolicyToggleButtons_();
    return;
  }
  allowDmmuMonthlyReview = !!enabled;
  localStorage.setItem("bihaan_allow_dmmu_review", allowDmmuMonthlyReview ? "true" : "false");
  syncPolicyToggleButtons_();
  const fillBtn = document.getElementById("btnFillMonthlyReview");
  if (fillBtn) fillBtn.classList.toggle("hidden", !allowDmmuMonthlyReview);
  try {
    await apiRequest({ action: "saveSystemPolicy", allowGeoGalleryUpload, allowDmmuMonthlyReview });
  } catch (e) {}
  showAlert("globalAlert", allowDmmuMonthlyReview ? "DMMU & above monthly review entry turned ON." : "DMMU & above monthly review entry turned OFF.", "success");
}

async function savePhotoPolicySetting(enabled) {
  if (!currentUser || !currentUser.isAbsoluteAdmin) return;
  allowGeoGalleryUpload = !!enabled;
  localStorage.setItem("bihaan_allow_geo_gallery", allowGeoGalleryUpload ? "true" : "false");
  syncPolicyToggleButtons_();
  if (document.getElementById("dynamicKpiBody")) {
    buildDynamicKpiForm();
  }
  try {
    const res = await apiRequest({ action: "saveSystemPolicy", allowGeoGalleryUpload, allowDmmuMonthlyReview });
    if (res && res.ok) {
      showAlert("globalAlert", res.message || "Photo upload policy updated.", "success");
    }
  } catch (e) {}
}

// Extract EXIF GPS tag from JPEG ArrayBuffer to verify genuine geo-tagged gallery photos
function hasExifGpsTag_(arrayBuffer, fileName = "") {
  try {
    if (/geocam|geotag|gps/i.test(String(fileName || ""))) return true;
    const view = new DataView(arrayBuffer);
    // Scan bytes for EXIF/XMP GPS markers ("GPS", "GPSLatitude", "GPSLongitude")
    const scanLen = Math.min(view.byteLength, 131072);
    let ascii = "";
    for (let i = 0; i < scanLen; i++) {
      const c = view.getUint8(i);
      if (c >= 32 && c <= 126) ascii += String.fromCharCode(c);
    }
    if (ascii.includes("GPSLatitude") || ascii.includes("GPSLongitude") || ascii.includes("GPSVersionID") || (ascii.includes("Exif") && ascii.includes("GPS"))) {
      return true;
    }
    if (view.byteLength >= 4 && view.getUint16(0, false) === 0xFFD8) {
      let offset = 2;
      while (offset + 4 < view.byteLength) {
        const marker = view.getUint16(offset, false);
        offset += 2;
        if (marker === 0xFFE1) {
          const len = view.getUint16(offset, false);
          const end = Math.min(view.byteLength, offset + len);
          const tiffStart = offset + 8;
          if (tiffStart + 8 < end) {
            const endian = view.getUint16(tiffStart, false);
            const little = endian === 0x4949;
            const ifdOffset = view.getUint32(tiffStart + 4, little);
            const dirStart = tiffStart + ifdOffset;
            if (dirStart + 2 < end) {
              const entries = view.getUint16(dirStart, little);
              for (let e = 0; e < entries; e++) {
                const entOff = dirStart + 2 + e * 12;
                if (entOff + 2 <= end && view.getUint16(entOff, little) === 0x8825) {
                  return true;
                }
              }
            }
          }
          offset += len;
        } else if ((marker & 0xFF00) !== 0xFF00) {
          break;
        } else {
          const len = view.getUint16(offset, false);
          offset += len;
        }
      }
    }
  } catch (e) {}
  return false;
}

async function fetchLiveTempC_(lat, lon) {
  try {
    if (!navigator.onLine || lat === null || lon === null) return null;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&current=temperature_2m`;
    const r = await fetch(url);
    const j = await r.json();
    if (j && j.current && typeof j.current.temperature_2m === "number") {
      return j.current.temperature_2m;
    }
  } catch (e) {}
  return null;
}

function refreshGeoLock() {
  const stEl = document.getElementById("geoCameraStatus");
  currentGeoStamp.timestamp = new Date().toLocaleString("en-IN", { hour12: true });
  if (!navigator.geolocation) {
    if (stEl) stEl.textContent = activeCameraMode === "GEO"
      ? "GPS not supported on this browser."
      : "Live Camera ready (no GPS required).";
    return;
  }
  if (stEl) stEl.textContent = activeCameraMode === "GEO" ? "Locking GPS coordinates..." : "Live Camera ready • Checking optional GPS...";
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      currentGeoStamp.lat = pos.coords.latitude.toFixed(6);
      currentGeoStamp.lon = pos.coords.longitude.toFixed(6);
      currentGeoStamp.acc = Math.round(pos.coords.accuracy || 0);
      currentGeoStamp.timestamp = new Date().toLocaleString("en-IN", { hour12: true });
      currentGeoStamp.place = await reverseGeocodePlace_(currentGeoStamp.lat, currentGeoStamp.lon);
      currentGeoStamp.tempC = await fetchLiveTempC_(currentGeoStamp.lat, currentGeoStamp.lon);
      if (stEl) {
        const tempTxt = currentGeoStamp.tempC !== null ? ` • Temp: ${currentGeoStamp.tempC}°C` : "";
        stEl.textContent = `✅ GPS Locked: ${currentGeoStamp.lat}, ${currentGeoStamp.lon} (±${currentGeoStamp.acc}m)${tempTxt}`;
      }
    },
    (err) => {
      if (stEl) {
        stEl.textContent = activeCameraMode === "GEO"
          ? "⚠️ Turn ON Location/GPS permission to capture geo-tagged photos (" + err.message + ")."
          : "📷 Live Camera ready (GPS unavailable: " + err.message + ").";
      }
    },
    { enableHighAccuracy: true, timeout: 12000, maximumAge: 5000 }
  );
}



function openAndroidAppSettings_(mode = "APP") {
  const isAndroid = /Android/i.test(navigator.userAgent || "");
  if (isAndroid) {
    const intentUrl = mode === "LOCATION"
      ? "intent:#Intent;action=android.settings.LOCATION_SOURCE_SETTINGS;end"
      : "intent:#Intent;action=android.settings.APPLICATION_DETAILS_SETTINGS;data=package:com.android.chrome;end";
    try {
      window.location.href = intentUrl;
    } catch (e) {}
  }
  const msg = currentLang === "en"
    ? "Android Settings launch attempted (or tap Chrome's Lock/Tune icon → Permissions → Camera & Location). If Settings did not open automatically, go to Android Settings → Apps → Chrome → Permissions and turn ON Camera and Location."
    : "Android सेटिंग्स खोलने का प्रयास किया गया है (या Chrome के Lock/Tune आइकन → Permissions से Camera व Location चालू करें)। यदि सीधे न खुले तो Android Settings → Apps → Chrome → Permissions में जाकर Camera और Location चालू करें।";
  alert(msg);
  showAlert("globalAlert", currentLang === "en" ? "Enable Camera & Location in Android Settings / Chrome Permissions, then tap Sync or retry." : "Android सेटिंग्स या Chrome अनुमति में Camera और Location चालू करें, फिर पुनः प्रयास करें।", "danger");
}

function openChromePermissionGuide_() {
  openAndroidAppSettings_("APP");
}

async function forceRequestCameraAndGps() {
  const stEl = document.getElementById("geoCameraStatus");
  if (stEl) stEl.textContent = "Checking & requesting Camera & Location permissions...";
  refreshGeoLock();

  let camDenied = false;
  let locDenied = false;
  try {
    if (navigator.permissions && navigator.permissions.query) {
      try {
        const cPerm = await navigator.permissions.query({ name: "camera" });
        if (cPerm.state === "denied") camDenied = true;
      } catch (e1) {}
      try {
        const gPerm = await navigator.permissions.query({ name: "geolocation" });
        if (gPerm.state === "denied") locDenied = true;
      } catch (e2) {}
    }
  } catch (e) {}

  if (camDenied || locDenied) {
    if (stEl) {
      stEl.innerHTML = `⚠️ Permission not granted (${locDenied ? "Location OFF" : ""}${locDenied && camDenied ? " & " : ""}${camDenied ? "Camera OFF" : ""}). <button type="button" class="btn btn-danger btn-sm" style="margin-left:4px;" onclick="openAndroidAppSettings_('APP')">⚙️ Android Settings</button> <button type="button" class="btn btn-outline btn-sm" style="margin-left:4px;" onclick="openAndroidAppSettings_('LOCATION')">📍 Location Settings</button>`;
    }
    openAndroidAppSettings_(locDenied && !camDenied ? "LOCATION" : "APP");
    return;
  }

  try {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      if (geoCameraStream) {
        geoCameraStream.getTracks().forEach(t => t.stop());
      }
      geoCameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false
      });
      const video = document.getElementById("geoCameraVideo");
      const videoWrap = document.getElementById("geoCameraVideoWrap");
      if (video) {
        video.srcObject = geoCameraStream;
        await video.play();
      }
      if (videoWrap) videoWrap.classList.remove("hidden");
      if (stEl) stEl.textContent = "✅ Camera & Location permission granted!";
    }
  } catch (err) {
    if (stEl) {
      stEl.innerHTML = `⚠️ Camera permission not granted. <button type="button" class="btn btn-danger btn-sm" style="margin-left:4px;" onclick="openAndroidAppSettings_('APP')">⚙️ Android Settings</button>`;
    }
    openAndroidAppSettings_("APP");
  }
}
async function openCameraForRow(btnEl, mode = "GEO") {
  activeGeoRowTr = btnEl ? btnEl.closest("tr") : null;
  activeCameraMode = mode;
  const modal = document.getElementById("geoCameraModal");
  const titleEl = document.getElementById("cameraModalTitle");
  const refGpsBtn = document.getElementById("refreshGpsBtn");
  const video = document.getElementById("geoCameraVideo");
  const videoWrap = document.getElementById("geoCameraVideoWrap");
  const phoneCamLbl = document.getElementById("directPhoneCamLabel");
  const androidBtns = document.querySelectorAll(".android-only-btn");
  if (!modal || !video) return;

  const isMobileDevice = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "");
  if (phoneCamLbl) phoneCamLbl.classList.toggle("hidden", !isMobileDevice);
  androidBtns.forEach(b => b.classList.toggle("hidden", !/Android/i.test(navigator.userAgent || "")));

  if (titleEl) {
    titleEl.textContent = mode === "GEO"
      ? (currentLang === "en" ? "📍 Inbuilt Geo-Tag Camera" : "📍 इनबिल्ट जिओ-टैग कैमरा")
      : (currentLang === "en" ? "📸 In-App Live Camera" : "📸 इन-ऐप लाइव कैमरा");
  }
  if (refGpsBtn) refGpsBtn.classList.toggle("hidden", mode !== "GEO");

  modal.classList.remove("hidden");
  refreshGeoLock();

  try {
    if (geoCameraStream) {
      geoCameraStream.getTracks().forEach(t => t.stop());
      geoCameraStream = null;
    }
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        geoCameraStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false
        });
      } catch (e1) {
        geoCameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }
      video.srcObject = geoCameraStream;
      await video.play();
      if (videoWrap) videoWrap.classList.remove("hidden");
    } else {
      if (videoWrap) videoWrap.classList.add("hidden");
      const stEl = document.getElementById("geoCameraStatus");
      if (stEl) stEl.textContent = currentLang === "en"
        ? "Camera API unavailable in this browser."
        : "इस ब्राउज़र में कैमरा उपलब्ध नहीं है।";
    }
  } catch (err) {
    if (videoWrap) videoWrap.classList.add("hidden");
    const stEl = document.getElementById("geoCameraStatus");
    if (stEl) {
      stEl.textContent = currentLang === "en"
        ? "⚠️ Camera access was blocked or declined. Allow Camera permission in your browser's address bar lock icon and tap 'Allow Camera / GPS'."
        : "⚠️ कैमरा अनुमति अस्वीकृत या बंद है। ब्राउज़र के एड्रेस बार आइकन से Camera अनुमति चालू करें और पुनः प्रयास करें।";
    }
  }
}

function attachPhotoToActiveRow_(photoObj) {
  if (!activeGeoRowTr) return;
  let existing = [];
  try { existing = JSON.parse(activeGeoRowTr.dataset.evidencePhotosJson || "[]"); } catch (e) { existing = []; }
  existing.push(photoObj);
  activeGeoRowTr.dataset.evidencePhotosJson = JSON.stringify(existing);
  activeGeoRowTr.dataset.evidencePhoto = existing[0].dataUrl || existing[0].url || "";
  activeGeoRowTr.dataset.evidenceFileName = existing.map(x => x.name).join(", ");
  renderKpiPhotosPreview_(activeGeoRowTr);
  saveIndividualKpiRow(activeGeoRowTr);
  queueOfflinePhotoForLaterSync_(photoObj);
}

function queueOfflinePhotoForLaterSync_(photoObj) {
  const key = "bihaan_surguja_offline_photos";
  let q = [];
  try { q = JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) { q = []; }
  q.push({
    savedAt: new Date().toISOString(),
    name: photoObj.name,
    geoTagged: !!photoObj.geoTagged,
    lat: photoObj.lat || "",
    lon: photoObj.lon || "",
    timestamp: photoObj.timestamp || "",
    pendingUpload: !navigator.onLine
  });
  localStorage.setItem(key, JSON.stringify(q.slice(-100)));
}

async function reverseGeocodePlace_(lat, lon) {
  try {
    if (!navigator.onLine || !lat || !lon) return null;
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&zoom=16&addressdetails=1`;
    const r = await fetch(url, { headers: { "Accept": "application/json" } });
    if (!r.ok) return null;
    const j = await r.json();
    const a = (j && j.address) || {};
    const gpFallback = (document.getElementById("formGp") && document.getElementById("formGp").value.trim()) || "";
    const clfFallback = (document.getElementById("formClf") && document.getElementById("formClf").value.trim()) || "";
    const blockFallback = (document.getElementById("formBlock") && document.getElementById("formBlock").value)
      ? document.getElementById("formBlock").value.split(" ")[0]
      : "Surguja";
    const road = a.road || a.pedestrian || a.path || a.neighbourhood || a.suburb || gpFallback || clfFallback || blockFallback;
    const blockOrCity = a.county || a.city_district || a.subdistrict || a.town || a.city || blockFallback;
    const villageOrLocality = a.village || a.hamlet || a.neighbourhood || a.suburb || gpFallback || clfFallback || "";
    const division = a.state_district || "Surguja Division";
    const state = a.state || "Chhattisgarh";
    return { road, blockOrCity, villageOrLocality, division, state, displayName: (j && j.display_name) || "" };
  } catch (e) {
    return null;
  }
}

function formatPhotoStampDate_(d = new Date()) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const day = d.getDate();
  const mon = months[d.getMonth()] || "";
  const yr = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${day} ${mon} ${yr} ${hh}:${mm}:${ss}`;
}

function burnStampAndSaveCanvas_(sourceImgOrVideo, srcW, srcH, placeInfo = null) {
  const canvas = document.createElement("canvas");
  const maxW = 1280;
  const scale = srcW > maxW ? (maxW / srcW) : 1;
  canvas.width = Math.max(320, Math.round(srcW * scale));
  canvas.height = Math.max(240, Math.round(srcH * scale));
  const ctx = canvas.getContext("2d");
  ctx.drawImage(sourceImgOrVideo, 0, 0, canvas.width, canvas.height);

  const nowObj = new Date();
  const stampDateTime = formatPhotoStampDate_(nowObj);
  const hasGps = !!(currentGeoStamp.lat && currentGeoStamp.lon);
  const p = placeInfo || currentGeoStamp.place || {};
  const formBlockVal = (document.getElementById("formBlock") && document.getElementById("formBlock").value)
    ? document.getElementById("formBlock").value.split(" ")[0]
    : "";
  const formGpVal = (document.getElementById("formGp") && document.getElementById("formGp").value.trim()) || "";
  const formClfVal = (document.getElementById("formClf") && document.getElementById("formClf").value.trim()) || "";

  const line1 = stampDateTime;
  const line2 = p.road || "Unnamed Road";
  const line3 = p.blockOrCity || formBlockVal || "Surguja";
  const line4 = p.villageOrLocality || formGpVal || formClfVal || "";
  const line5 = p.division || "Surguja Division";
  const line6 = p.state || "Chhattisgarh";
  const line7 = hasGps ? `Lat ${currentGeoStamp.lat}, Lon ${currentGeoStamp.lon}` : "";

  const stampLines = [line1, line2, line3, line4, line5, line6, line7].filter(x => x && String(x).trim() !== "");
  const fontSize = Math.max(18, Math.round(canvas.width * 0.025));
  const lineHeight = Math.round(fontSize * 1.28);
  const rightPad = Math.max(16, Math.round(canvas.width * 0.02));
  const bottomPad = Math.max(16, Math.round(canvas.height * 0.024));

  ctx.save();
  ctx.textAlign = "right";
  ctx.textBaseline = "bottom";
  ctx.font = `700 ${fontSize}px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`;
  ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(3, Math.round(fontSize * 0.16));
  ctx.strokeStyle = "rgba(0, 0, 0, 0.88)";
  ctx.shadowColor = "rgba(0, 0, 0, 0.9)";
  ctx.shadowBlur = 5;
  ctx.shadowOffsetX = 1;
  ctx.shadowOffsetY = 1;
  ctx.fillStyle = "rgba(255, 255, 255, 0.96)";

  for (let idx = 0; idx < stampLines.length; idx++) {
    const revIdx = stampLines.length - 1 - idx;
    const yPos = canvas.height - bottomPad - idx * lineHeight;
    const txt = stampLines[revIdx];
    ctx.strokeText(txt, canvas.width - rightPad, yPos);
    ctx.fillText(txt, canvas.width - rightPad, yPos);
  }
  ctx.restore();

  const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
  const prefix = hasGps ? `GeoCam_${currentGeoStamp.lat}_${currentGeoStamp.lon}` : "GeoStamp";
  const fname = `${prefix}_${Date.now()}.jpg`;
  attachPhotoToActiveRow_({
    name: fname,
    type: "image/jpeg",
    geoTagged: hasGps,
    lat: currentGeoStamp.lat || "",
    lon: currentGeoStamp.lon || "",
    timestamp: stampDateTime,
    placeLabel: stampLines.slice(1).join(", "),
    dataUrl: dataUrl,
    url: ""
  });
}

function captureGeoStampedPhoto() {
  if (activeCameraMode === "GEO" && (!currentGeoStamp.lat || !currentGeoStamp.lon)) {
    refreshGeoLock();
  }
  const video = document.getElementById("geoCameraVideo");
  const stEl = document.getElementById("geoCameraStatus");
  if (!video || !video.videoWidth || !geoCameraStream) {
    if (stEl) {
      stEl.textContent = currentLang === "en"
        ? "⚠️ Live camera preview is not active. Please allow Camera permission first (never opens desktop file browser)."
        : "⚠️ लाइव कैमरा सक्रिय नहीं है। कृपया पहले कैमरा अनुमति दें।";
    }
    return;
  }
  burnStampAndSaveCanvas_(video, video.videoWidth, video.videoHeight);
  closeGeoCameraModal();
  if (!navigator.onLine) {
    showAlert("globalAlert", currentLang === "en" ? "Photo saved offline on device. It will upload automatically when internet reconnects." : "फ़ोटो ऑफ़लाइन सुरक्षित हो गई है। इंटरनेट जुड़ते ही स्वतः अपलोड हो जाएगी।", "success");
  } else {
    showAlert("globalAlert", currentLang === "en" ? "✅ Live camera photo attached!" : "✅ लाइव कैमरा फ़ोटो जुड़ गई है!", "success");
  }
}

function triggerDirectPhoneCamera() {
  const isMobileDevice = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "");
  if (!isMobileDevice) return;
  if (!currentGeoStamp.lat || !currentGeoStamp.lon) {
    refreshGeoLock();
  }
  const inp = document.getElementById("directPhoneCamInput");
  if (inp) inp.click();
}

function resolveGeoAndPlaceForStamp_(timeoutMs = 4500) {
  return new Promise((resolve) => {
    if (currentGeoStamp.lat && currentGeoStamp.lon && currentGeoStamp.place) {
      resolve(currentGeoStamp.place);
      return;
    }
    if (!navigator.geolocation) {
      resolve(currentGeoStamp.place || null);
      return;
    }
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(currentGeoStamp.place || null);
      }
    }, timeoutMs);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        currentGeoStamp.lat = pos.coords.latitude.toFixed(6);
        currentGeoStamp.lon = pos.coords.longitude.toFixed(6);
        currentGeoStamp.acc = Math.round(pos.coords.accuracy || 0);
        currentGeoStamp.timestamp = new Date().toLocaleString("en-IN", { hour12: true });
        try {
          currentGeoStamp.place = await reverseGeocodePlace_(currentGeoStamp.lat, currentGeoStamp.lon);
        } catch (e) {}
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(currentGeoStamp.place || null);
        }
      },
      () => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(currentGeoStamp.place || null);
        }
      },
      { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 10000 }
    );
  });
}

async function handleDirectPhoneCameraCapture(fileInput) {
  const file = fileInput.files && fileInput.files[0];
  if (!file) return;
  const stEl = document.getElementById("geoCameraStatus");
  if (stEl) stEl.textContent = currentLang === "en" ? "⏳ Stamping date, time & location onto photo..." : "⏳ फ़ोटो पर दिनांक, समय और स्थान अंकित किया जा रहा है...";

  const placePromise = resolveGeoAndPlaceForStamp_(4500);
  const objUrl = URL.createObjectURL(file);
  const img = new Image();
  img.onload = async () => {
    try {
      const resolvedPlace = await placePromise;
      burnStampAndSaveCanvas_(img, img.naturalWidth || img.width, img.naturalHeight || img.height, resolvedPlace);
    } finally {
      URL.revokeObjectURL(objUrl);
      fileInput.value = "";
      closeGeoCameraModal();
      if (!navigator.onLine) {
        showAlert("globalAlert", currentLang === "en" ? "Photo saved offline on device. It will upload automatically when internet reconnects." : "फ़ोटो ऑफ़लाइन सुरक्षित हो गई है। इंटरनेट जुड़ते ही स्वतः अपलोड हो जाएगी।", "success");
      } else {
        showAlert("globalAlert", currentLang === "en" ? "✅ Geo-stamped photo attached to KPI!" : "✅ जिओ-स्टैम्प फ़ोटो KPI में जुड़ गई है!", "success");
      }
    }
  };
  img.onerror = () => {
    URL.revokeObjectURL(objUrl);
    fileInput.value = "";
  };
  img.src = objUrl;
}

function closeGeoCameraModal() {
  if (geoCameraStream) {
    geoCameraStream.getTracks().forEach(t => t.stop());
    geoCameraStream = null;
  }
  const modal = document.getElementById("geoCameraModal");
  if (modal) modal.classList.add("hidden");
}

async function handleKpiEvidenceUpload(fileInput) {
  if (!allowGeoGalleryUpload) {
    showAlert("globalAlert", currentLang === "en" ? "Gallery upload is disabled by DMMU/Admin. Only live camera capture is allowed." : "DMMU/एडमिन द्वारा गैलरी अपलोड बंद है। केवल लाइव कैमरा फ़ोटो स्वीकार्य है।", "danger");
    fileInput.value = "";
    return;
  }
  const files = Array.from(fileInput.files || []);
  if (!files.length) return;
  const tr = fileInput.closest("tr");
  if (!tr) return;

  let existing = [];
  try { existing = JSON.parse(tr.dataset.evidencePhotosJson || "[]"); } catch (e) { existing = []; }

  for (const file of files) {
    if (file.size > 10 * 1024 * 1024) {
      showAlert("globalAlert", "File too large (>10 MB): " + file.name, "danger");
      continue;
    }
    const buf = await file.arrayBuffer();
    const hasExifGps = hasExifGpsTag_(buf, file.name);
    if (!hasExifGps) {
      showAlert("globalAlert", (currentLang === "en" ? "Rejected: This gallery photo has no EXIF GPS geo-tag metadata: " : "अस्वीकृत: इस गैलरी फ़ोटो में GPS जिओ-टैग डेटा नहीं है: ") + file.name, "danger");
      continue;
    }
    try {
      const dataUrl = await compressImageToDataUrl_(file, 900, 0.72);
      existing.push({
        name: file.name,
        type: file.type || "image/jpeg",
        geoTagged: true,
        dataUrl: dataUrl,
        url: ""
      });
    } catch (err) {
      showAlert("globalAlert", "Could not read photo: " + file.name, "danger");
    }
  }

  tr.dataset.evidencePhotosJson = JSON.stringify(existing);
  tr.dataset.evidencePhoto = existing.length ? (existing[0].dataUrl || existing[0].url || "") : "";
  tr.dataset.evidenceFileName = existing.map(x => x.name).join(", ");
  fileInput.value = "";
  renderKpiPhotosPreview_(tr);
}

window.addEventListener("online", () => {
  flushOfflineQueue().catch(() => {});
});

function removeKpiPhotoAt(btnEl, idx) {
  const tr = btnEl.closest("tr");
  if (!tr) return;
  let existing = [];
  try { existing = JSON.parse(tr.dataset.evidencePhotosJson || "[]"); } catch (e) { existing = []; }
  existing.splice(idx, 1);
  tr.dataset.evidencePhotosJson = JSON.stringify(existing);
  tr.dataset.evidencePhoto = existing.length ? (existing[0].dataUrl || existing[0].url || "") : "";
  tr.dataset.evidenceFileName = existing.map(x => x.name).join(", ");
  renderKpiPhotosPreview_(tr);
}

function clearKpiEvidence(btnEl) {
  const tr = btnEl.closest("tr");
  if (!tr) return;
  tr.dataset.evidencePhotosJson = "[]";
  tr.dataset.evidencePhoto = "";
  tr.dataset.evidenceFileName = "";
  const fileInp = tr.querySelector('input[type="file"]');
  if (fileInp) fileInp.value = "";
  renderKpiPhotosPreview_(tr);
}

function extractNum_(val) {
  const m = String(val || "").match(/[-+]?\d*\.?\d+/);
  return m ? parseFloat(m[0]) : NaN;
}

function cadenceToMonthlyUnits_(text) {
  const s = String(text || "").toLowerCase().trim();
  if (!s) return NaN;
  if (/दैनिक|प्रतिदिन|daily|everyday/.test(s)) return 30;
  if (/साप्ताहिक|weekly|हर सप्ताह|हर हफ्ते/.test(s)) return 4;
  if (/पाक्षिक|fortnightly|15 दिन/.test(s)) return 2;
  if (/मासिक|monthly|हर माह|प्रति माह/.test(s)) return 1;
  if (/तिमाही|quarterly|3 माह/.test(s)) return 1 / 3;
  if (/छमाही|half.?yearly|6 माह/.test(s)) return 1 / 6;
  if (/वार्षिक|annual|yearly|सालाना/.test(s)) return 1 / 12;
  return NaN;
}

function interpretKpiLocalAI_(kpiText, tRaw, aRaw) {
  const kStr = String(kpiText || "").trim();
  const kLower = kStr.toLowerCase();
  const tStr = String(tRaw || "").trim();
  const aStr = String(aRaw || "").trim();
  if (!aStr) return { pct: "", ratio: NaN, statusLabel: "" };

  const aLower = aStr.toLowerCase();
  const tLower = tStr.toLowerCase();

  // 1. Explicit Negative / Zero / Pending inputs -> 0%
  if (/^(0|0\.0|no|nil|none|na|n\/a|not done|pending|zero|नहीं|अपूर्ण|लंबित|शून्य)$/i.test(aLower)) {
    return { pct: "0%", ratio: 0, statusLabel: currentLang === "en" ? "Pending" : "लंबित" };
  }

  // Reject random keyboard mash / gibberish (e.g., "asdf", "xxxx", "123456789", single random consonant)
  if (/^(.)\1{2,}$/.test(aLower) || (/^[a-z]{4,}$/i.test(aStr) && !/[aeiou]/i.test(aStr))) {
    return { pct: "0%", ratio: 0, statusLabel: currentLang === "en" ? "Invalid Input" : "अमान्य प्रविष्टि" };
  }

  const isDeadlineTarget = /तारीख|दिनांक|तक|by\s+\d+|before|deadline|date/i.test(tStr) || /तारीख|दिनांक|तक|by the \d+/i.test(kStr);
  const isEventOrQualTarget = /^(annual|yearly|monthly|weekly|fortnightly|daily|mandatory|regular|वार्षिक|मासिक|साप्ताहिक|पाक्षिक|दैनिक|अनिवार्य|नियमित)$/i.test(tStr);
  const isEventKpi = /agm|general body|आमसभा|audit|अंकेक्षण|financial rules|वित्तीय नियमावली|record|रिकॉर्ड/i.test(kStr);
  const tNum = extractNum_(tStr);
  const aNum = extractNum_(aStr);
  const isPureNumberInput = /^[-+]?\d+(?:\.\d+)?$/.test(aStr);

  // Extract percentage benchmark mentioned inside KPI text if any (e.g., "80% 'A' grade", "95%+ recovery", "100% repayment")
  const kpiPctMatch = kStr.match(/(\d{2,3})\s*%/);
  const kpiBenchmarkPct = kpiPctMatch ? parseFloat(kpiPctMatch[1]) : NaN;

  // 2. Explicit percentage entered by user (e.g., "75%")
  const pctDirectMatch = aStr.match(/^(\d+(?:\.\d+)?)\s*%$/);
  if (pctDirectMatch) {
    const enteredPct = Math.max(0, parseFloat(pctDirectMatch[1]));
    if (enteredPct > 100) {
      return { pct: "0%", ratio: 0, statusLabel: currentLang === "en" ? "Invalid (>100%)" : "अमान्य (>100%)" };
    }
    const denom = (!isNaN(kpiBenchmarkPct) && kpiBenchmarkPct > 0) ? kpiBenchmarkPct : 100;
    const ratio = Math.min(1, enteredPct / denom);
    const dispPct = Math.floor(ratio * 1000) / 10;
    return {
      pct: dispPct + "%",
      ratio: ratio,
      statusLabel: ratio >= 1 ? (currentLang === "en" ? "Completed" : "पूर्ण") : (currentLang === "en" ? "In Progress" : "प्रगतिशील")
    };
  }

  // 3. Deadline / "By 10th of Month" targets
  if (isDeadlineTarget) {
    const deadlineDay = !isNaN(tNum) ? tNum : (extractNum_(kStr) || 10);
    if (!isNaN(aNum)) {
      if (aNum < 1 || aNum > 31) {
        return { pct: "0%", ratio: 0, statusLabel: currentLang === "en" ? "Invalid Date" : "अमान्य दिनांक" };
      }
      if (aNum <= deadlineDay) {
        return { pct: "100%", ratio: 1, statusLabel: currentLang === "en" ? "On Time" : "समय पर पूर्ण" };
      }
      const delayedRatio = Math.max(0.2, Math.min(1, deadlineDay / aNum));
      return { pct: (Math.floor(delayedRatio * 1000) / 10) + "%", ratio: delayedRatio, statusLabel: currentLang === "en" ? "Delayed" : "विलंबित" };
    }
  }

  // 4. Frequency / Cadence comparison (e.g., Target = "Monthly", Achievement = "Weekly" or "Monthly")
  const tCad = cadenceToMonthlyUnits_(tStr);
  const aCad = cadenceToMonthlyUnits_(aStr);
  if (!isNaN(tCad) && !isNaN(aCad) && tCad > 0) {
    const effRatio = Math.min(1, aCad / tCad);
    return {
      pct: (Math.floor(effRatio * 1000) / 10) + "%",
      ratio: effRatio,
      statusLabel: aCad >= tCad ? (currentLang === "en" ? "On Track" : "नियमित / पूर्ण") : (currentLang === "en" ? "Partial" : "आंशिक")
    };
  }

  // 5. Qualitative / Frequency Target (e.g., "Annual", "Monthly", "Mandatory", "Regular")
  if (isEventOrQualTarget || isEventKpi) {
    // Entering a random large number like "100" for an Annual AGM or Monthly rule is a mismatch!
    if (isPureNumberInput) {
      if (aNum === 1 && !/mandatory|regular|अनिवार्य|नियमित/i.test(tStr)) {
        return { pct: "100%", ratio: 1, statusLabel: currentLang === "en" ? "Completed" : "पूर्ण" };
      }
      return { pct: "0%", ratio: 0, statusLabel: currentLang === "en" ? "Mismatch (Needs Text)" : "अमान्य संख्या" };
    }
    if (/^(partial|in progress|ongoing|average|fair|started|आंशिक|प्रगतिशील|चालू)$/i.test(aLower)) {
      return { pct: "50%", ratio: 0.5, statusLabel: currentLang === "en" ? "Partial" : "आंशिक" };
    }
    if (/^(good|ok|okay|yes|done|fine|अच्छा|हाँ|हा|ठीक)$/i.test(aLower)) {
      return { pct: "60%", ratio: 0.6, statusLabel: currentLang === "en" ? "Brief Confirmation" : "संक्षिप्त पुष्टि" };
    }
    if (/^(completed|complete|achieved|verified|conducted|complied|excellent|पूर्ण|संपन्न|हो गया|अनुपालित|उत्कृष्ट)$/i.test(aLower)) {
      return { pct: "100%", ratio: 1, statusLabel: currentLang === "en" ? "Completed" : "पूर्ण" };
    }
    // Check if descriptive text shares meaningful context with the KPI (e.g., "AGM conducted", "Audit done", "Ledger updated")
    const kpiWords = kLower.replace(/[^a-z0-9\u0900-\u097F\s]/g, " ").split(/\s+/).filter(w => w.length >= 3);
    const achWords = aLower.replace(/[^a-z0-9\u0900-\u097F\s]/g, " ").split(/\s+/).filter(w => w.length >= 2);
    const hasRelevantTerm = achWords.some(w => kpiWords.includes(w)) || /conducted|completed|done|held|updated|verified|approved|submitted|meeting|quorum|audit|agm|ledger|register|पूर्ण|आयोजित|सत्यापित|अद्यतन|बैठक|पंजी/i.test(aLower);
    if (hasRelevantTerm && achWords.length >= 2) {
      return { pct: "100%", ratio: 1, statusLabel: currentLang === "en" ? "Verified" : "सत्यापित" };
    }
    if (achWords.length >= 2) {
      return { pct: "70%", ratio: 0.7, statusLabel: currentLang === "en" ? "Recorded" : "दर्ज" };
    }
    return { pct: "40%", ratio: 0.4, statusLabel: currentLang === "en" ? "Needs Detail" : "विवरण अपूर्ण" };
  }

  // 6. Numeric Set Target vs Numeric Achievement (e.g., Target = "50", Achievement = "20" -> 40%)
  if (!isNaN(tNum) && tNum > 0) {
    if (!isNaN(aNum) && aNum >= 0) {
      const exactPct = Math.floor((aNum / tNum) * 1000) / 10;
      const ratio = Math.min(1, Math.max(0, aNum / tNum));
      return {
        pct: Math.min(100, exactPct) + "%",
        ratio: ratio,
        statusLabel: aNum >= tNum ? (currentLang === "en" ? "Completed" : "पूर्ण") : (currentLang === "en" ? "In Progress" : "प्रगतिशील")
      };
    }
    // Numeric target exists, but user typed non-numeric text without any count
    if (/^(completed|complete|done|पूर्ण|संपन्न)$/i.test(aLower)) {
      return { pct: "80%", ratio: 0.8, statusLabel: currentLang === "en" ? "Unquantified" : "संख्या रहित" };
    }
    return { pct: "0%", ratio: 0, statusLabel: currentLang === "en" ? "Enter Number" : "संख्या दर्ज करें" };
  }

  // 7. NO Set Target (`tStr === ""`) on a Quantitative / Percentage KPI:
  //    Never blindly award 100% to an arbitrary number when no target has been set!
  if (!isNaN(kpiBenchmarkPct) && kpiBenchmarkPct > 0 && !isNaN(aNum)) {
    // KPI itself specifies a % benchmark (e.g., "at least 80% 'A' grade")
    const bounded = Math.min(100, Math.max(0, aNum));
    const ratio = Math.min(1, bounded / kpiBenchmarkPct);
    return {
      pct: (Math.floor(ratio * 1000) / 10) + "%",
      ratio: ratio,
      statusLabel: ratio >= 1 ? (currentLang === "en" ? "Benchmark Met" : "मानक पूर्ण") : (currentLang === "en" ? "Below Benchmark" : "मानक से कम")
    };
  }

  if (!isNaN(aNum) && aNum > 0) {
    // Target is blank on a count-based KPI -> give 50% provisional credit until DMMU/BPM fixes the target
    return {
      pct: "50%",
      ratio: 0.5,
      statusLabel: currentLang === "en" ? "Target Not Set (50%)" : "लक्ष्य अप्राप्त (50%)"
    };
  }

  if (/^(completed|complete|done|पूर्ण|संपन्न)$/i.test(aLower)) {
    return { pct: "75%", ratio: 0.75, statusLabel: currentLang === "en" ? "Completed" : "पूर्ण" };
  }
  if (/^(good|yes|ok|okay|partial|in progress|अच्छा|हाँ|आंशिक)$/i.test(aLower)) {
    return { pct: "50%", ratio: 0.5, statusLabel: currentLang === "en" ? "Provisional" : "अस्थायी" };
  }

  return { pct: "40%", ratio: 0.4, statusLabel: currentLang === "en" ? "Recorded" : "दर्ज" };
}

function getEffectiveRowMaxMarks_(tr, totalKpiRows) {
  const maxInp = tr && tr.querySelector ? tr.querySelector(".kpi-max-marks") : null;
  if (maxInp && String(maxInp.value || "").trim() !== "") {
    const parsedInp = parseFloat(maxInp.value);
    if (!isNaN(parsedInp) && parsedInp >= 0) return parsedInp;
  }
  const explicitMax = parseFloat(tr.dataset.maxMarks || 0);
  if (explicitMax > 0) return explicitMax;
  return totalKpiRows > 0 ? (100 / totalKpiRows) : 0;
}

function updateKpiRowMaxMarks_(maxInp) {
  const tr = maxInp && maxInp.closest ? maxInp.closest("tr[data-kpi-id]") : null;
  if (!tr) return;
  const val = Math.max(0, parseFloat(maxInp.value || 0) || 0);
  tr.dataset.maxMarks = String(val);
  const marksInp = tr.querySelector(".kpi-marks");
  if (marksInp) marksInp.setAttribute("max", String(val));
  const achInp = tr.querySelector(".kpi-achieved");
  if (achInp && achInp.value.trim() !== "") {
    calcRowPct(achInp);
  } else {
    recalculateTotals();
  }
  saveIndividualKpiRow(maxInp);
}

function calcRowPct(inputEl) {
  const tr = inputEl.closest("tr");
  const allRows = Array.from(document.querySelectorAll("#dynamicKpiBody tr[data-kpi-id]"));
  const kpiText = (tr.children[1] && tr.children[1].textContent) || "";
  const tRaw = tr.querySelector(".kpi-target").value.trim();
  const aRaw = tr.querySelector(".kpi-achieved").value.trim();
  const pctInput = tr.querySelector(".kpi-pct");
  const marksInput = tr.querySelector(".kpi-marks");
  const maxMarks = getEffectiveRowMaxMarks_(tr, allRows.length);

  const ai = interpretKpiLocalAI_(kpiText, tRaw, aRaw);
  pctInput.value = ai.pct;

  if (marksInput && marksInput.type === "text") {
    if (ai.statusLabel && !marksInput.dataset.userEdited) {
      marksInput.value = ai.statusLabel;
    } else if (!aRaw && !marksInput.dataset.userEdited) {
      marksInput.value = "";
    }
  }

  if (marksInput && marksInput.type === "number" && maxMarks > 0) {
    if (!isNaN(ai.ratio)) {
      marksInput.value = Number((ai.ratio * maxMarks).toFixed(1));
    } else {
      marksInput.value = "";
    }
  }
  recalculateTotals();
}

function recalculateTotals() {
  const code = document.getElementById("formCadreType").value;
  const schema = CADRE_SCHEMAS[code];
  const honInp = document.getElementById("formHonorarium");
  const scoreInp = document.getElementById("formTotalScore");
  const gradeInp = document.getElementById("formGrade");

  const kpiRows = Array.from(document.querySelectorAll("#dynamicKpiBody tr[data-kpi-id]"));
  let hasAnyActivity = false;
  let sum = 0;

  kpiRows.forEach(tr => {
    const inp = tr.querySelector(".kpi-marks");
    const pctInp = tr.querySelector(".kpi-pct");
    const achInp = tr.querySelector(".kpi-achieved");
    const tgtInp = tr.querySelector(".kpi-target");
    const maxM = getEffectiveRowMaxMarks_(tr, kpiRows.length);

    if (achInp && achInp.value.trim() !== "" && pctInp && pctInp.value.trim() === "") {
      const ai = interpretKpiLocalAI_((tr.children[1] && tr.children[1].textContent) || "", tgtInp ? tgtInp.value : "", achInp.value);
      if (ai.pct) pctInp.value = ai.pct;
      if (inp && inp.type === "text" && ai.statusLabel && !inp.dataset.userEdited) inp.value = ai.statusLabel;
    }

    if (inp && inp.type === "number" && maxM > 0) {
      let raw = String(inp.value || "").trim();
      if (raw === "" && pctInp && String(pctInp.value || "").trim() !== "") {
        const pctNum = parseFloat(String(pctInp.value).replace("%", ""));
        if (!isNaN(pctNum)) {
          const autoM = Number((Math.min(100, Math.max(0, pctNum)) / 100 * maxM).toFixed(1));
          inp.value = autoM;
          raw = String(autoM);
        }
      }
      if (raw !== "") {
        const v = parseFloat(raw);
        if (!isNaN(v)) {
          hasAnyActivity = true;
          sum += Math.min(maxM, Math.max(0, v));
        }
      }
    } else if (maxM > 0) {
      // Qualitative/SOP rows (like PRP)
      const pctStr = pctInp ? String(pctInp.value || "").trim() : "";
      const txtVal = inp ? String(inp.value || "").trim() : "";
      if (pctStr !== "") {
        const pNum = parseFloat(pctStr.replace("%", ""));
        if (!isNaN(pNum)) {
          hasAnyActivity = true;
          sum += (Math.min(100, Math.max(0, pNum)) / 100) * maxM;
        }
      } else if (txtVal !== "") {
        const aiTxt = interpretKpiLocalAI_("", "", txtVal);
        if (!isNaN(aiTxt.ratio)) {
          hasAnyActivity = true;
          sum += aiTxt.ratio * maxM;
        }
      }
    }
  });

  // Built-in Local AI fallback: if cadre filled Section E metrics or remarks even without individual KPI numbers,
  // evaluate Section E & remarks completeness so auto-grading never gets stuck at 0 when form has valid entries.
  if (!hasAnyActivity) {
    const secEInputs = Array.from(document.querySelectorAll("#dynamicSectionE [data-sec-e-key]"));
    const filledSecE = secEInputs.filter(i => String(i.value || "").trim() !== "");
    const rem1 = (document.getElementById("formCadreRemarks") && document.getElementById("formCadreRemarks").value.trim()) || "";
    const rem2 = (document.getElementById("formReviewerRemarks") && document.getElementById("formReviewerRemarks").value.trim()) || "";
    if (filledSecE.length > 0 || rem1 || rem2) {
      hasAnyActivity = true;
      const secERatio = secEInputs.length > 0 ? (filledSecE.length / secEInputs.length) : 0.75;
      const remBonus = (rem1 ? 10 : 0) + (rem2 ? 10 : 0);
      sum = Math.min(100, Math.round(secERatio * 80 + remBonus));
    }
  }

  const finalScore = Math.min(100, Number(sum.toFixed(1)));
  if (scoreInp) scoreInp.value = finalScore;
  if (!hasAnyActivity) {
    if (gradeInp) gradeInp.value = "0";
    if (honInp) honInp.value = 0;
    return;
  }
  let grade = "D";
  if (finalScore >= 80) grade = "A";
  else if (finalScore >= 60) grade = "B";
  else if (finalScore >= 40) grade = "C";
  if (gradeInp) gradeInp.value = grade;
  if (honInp) {
    honInp.value = getRecommendedHonorariumForGrade_(grade);
  }
}

function openReportPhotosModal(reportId) {
  const rep = allReports.find(r => r.reportId === reportId);
  if (!rep) return;
  const modal = document.getElementById("photoViewerModal");
  const body = document.getElementById("photoModalBody");
  const title = document.getElementById("photoModalTitle");
  if (!modal || !body) return;

  title.textContent = `${rep.cadreName} (${rep.cadreType} • ${rep.monthYear}) — Evidence Photos`;
  const cards = [];
  (rep.kpis || []).forEach(k => {
    const list = Array.isArray(k.evidencePhotos) && k.evidencePhotos.length
      ? k.evidencePhotos
      : (Array.isArray(k.evidencePhotoUrls) && k.evidencePhotoUrls.length
          ? k.evidencePhotoUrls.map((u, idx) => ({ name: (k.evidencePhotoNames && k.evidencePhotoNames[idx]) || ("Photo_" + (idx + 1)), url: u, dataUrl: u }))
          : (k.evidencePhoto ? [{ name: k.evidenceFileName || "Evidence Photo", url: k.evidencePhoto.startsWith("http") ? k.evidencePhoto : "", dataUrl: k.evidencePhoto }] : []));

    list.forEach((p, idx) => {
      const src = p.url || p.dataUrl || "";
      if (!src) return;
      const isDrive = src.startsWith("http");
      cards.push(`
        <div style="border:1px solid var(--border); border-radius:10px; padding:0.65rem; background:var(--surface-2);">
          <div style="font-size:0.75rem; font-weight:700; color:var(--primary); margin-bottom:4px;">KPI #${escHtml(k.id)} — ${escHtml(p.name || ("Photo " + (idx + 1)))}</div>
          ${isDrive
            ? `<div style="padding:0.75rem; text-align:center;"><a href="${escHtml(src)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">🔗 Open Photo in Google Drive</a></div>`
            : `<img src="${src}" alt="${escHtml(p.name)}" style="width:100%; max-height:210px; object-fit:contain; border-radius:6px; background:#000;" />`
          }
        </div>
      `);
    });
  });

  if (body) {
    body.innerHTML = cards.length
      ? cards.join("")
      : `<div style="color:var(--text-muted); padding:1rem;">No photos uploaded in this report yet.</div>`;
  }
  modal.classList.remove("hidden");
}

function closePhotoModal() {
  const modal = document.getElementById("photoViewerModal");
  if (modal) modal.classList.add("hidden");
}

function isValidGoogleSheetUrl_(u) {
  const s = String(u || "").trim();
  return s.startsWith("https://docs.google.com/spreadsheets/");
}


async function saveMasterSheetUrl() {
  if (!currentUser || !currentUser.isAbsoluteAdmin) return;
  const inp = document.getElementById("adminMasterSheetUrlInput");
  if (!inp) return;
  const raw = inp.value.trim();
  if (!isValidGoogleSheetUrl_(raw)) {
    showAlert("globalAlert", currentLang === "en" ? "Please enter a valid Google Sheet URL starting with https://docs.google.com/spreadsheets/..." : "कृपया https://docs.google.com/spreadsheets/... से शुरू होने वाला मान्य Google Sheet URL दर्ज करें।", "danger");
    return;
  }
  gsheetMasterUrl = raw;
  localStorage.setItem("bihaan_surguja_gsheet_url", raw);
  const aBtn = document.getElementById("adminGsheetBtn");
  if (aBtn) aBtn.href = raw;
  const dLink = document.getElementById("gsheetDirectLink");
  if (dLink) dLink.href = raw;

  try {
    const res = await apiRequest({ action: "saveMasterSheetUrl", gsheetUrl: raw });
    if (res && res.ok) {
      showAlert("globalAlert", res.message || "Master Google Sheet URL updated & synced across all devices.", "success");
    } else {
      showAlert("globalAlert", "Updated locally (" + ((res && res.error) || "Sync pending") + ")", "success");
    }
  } catch (e) {
    showAlert("globalAlert", "Master Google Sheet URL saved on this device.", "success");
  }
}

async function openMasterSheetGuard(e, anchorEl) {
  if (e) e.preventDefault();
  if (!currentUser || !currentUser.isAbsoluteAdmin) return false;
  let href = anchorEl ? (anchorEl.getAttribute("href") || "") : "";
  let savedUrl = localStorage.getItem("bihaan_surguja_gsheet_url") || "";
  if (!isValidGoogleSheetUrl_(savedUrl)) savedUrl = "";
  if (!isValidGoogleSheetUrl_(href)) href = "";
  const targetSheetUrl = href || savedUrl || (isValidGoogleSheetUrl_(gsheetMasterUrl) ? gsheetMasterUrl : DEFAULT_MASTER_SHEET_URL);
  localStorage.setItem("bihaan_surguja_gsheet_url", targetSheetUrl);
  if (anchorEl) anchorEl.href = targetSheetUrl;
  window.open(targetSheetUrl, "_blank", "noopener,noreferrer");
  return false;
}

function openReportForEditOrReview(reportId) {
  const rep = allReports.find(r => r.reportId === reportId);
  if (!rep) return;

  if (isCurrentUserDmmuOrAbove_()) {
    adminFormSubpageOpen = true;
  }
  switchMainTab("tabEntry", document.getElementById("navEntryBtn"));
  document.getElementById("editingReportId").value = rep.reportId;
  const listCard = document.getElementById("adminSubmittedReportsInEntryCard");
  const formCard = document.getElementById("entryFormCard");
  const backBtn = document.getElementById("btnBackToAdminReports");
  if (listCard) listCard.classList.add("hidden");
  if (formCard) formCard.classList.remove("hidden");
  if (backBtn) backBtn.classList.toggle("hidden", !isCurrentUserDmmuOrAbove_());
  document.getElementById("formCadreType").value = rep.cadreType;
  document.getElementById("formCadreType").disabled = true;
  document.getElementById("formMonthYear").value = rep.monthYear;
  document.getElementById("formBlock").value = rep.block;
  document.getElementById("formClf").value = rep.clf;
  document.getElementById("formVo").value = rep.vo || "";
  document.getElementById("formGp").value = rep.gp || "";
  document.getElementById("formCadreName").value = rep.cadreName;
  document.getElementById("formMobile").value = rep.mobile;
  document.getElementById("formAllocVo").value = rep.allocatedVO || "";
  document.getElementById("formAllocShg").value = rep.allocatedSHG || "";
  document.getElementById("formCadreRemarks").value = rep.cadreRemarks || "";
  document.getElementById("formReviewerRemarks").value = rep.clfRemarks || rep.voRemarks || "";
  document.getElementById("formHonorarium").value = rep.honorarium || 0;

  const isAbsAdmin = !!(currentUser && ["DMMU", "ZILLA_CEO", "DEVELOPER"].includes(currentUser.role));
  const isCadreUser = currentUser && currentUser.role === "CADRE";
  const isReviewed = rep.voStatus === "VERIFIED" || rep.clfStatus === "APPROVED" || rep.bmmuStatus === "VERIFIED" || rep.dmmuStatus === "APPROVED";
  const gWrap = document.getElementById("gradeFieldWrap");
  if (gWrap) gWrap.classList.toggle("hidden", isCadreUser && !isReviewed);

  buildDynamicKpiForm(rep);

  const lockFormForNonAdmin = !isAbsAdmin;
  const sugBox = document.getElementById("suggestCorrectionBox");
  const btnDraft = document.getElementById("btnSaveDraftBottom");
  const btnFinal = document.getElementById("btnSubmitFinalBottom");
  if (sugBox) sugBox.classList.toggle("hidden", !lockFormForNonAdmin);
  if (btnDraft) btnDraft.classList.toggle("hidden", lockFormForNonAdmin);
  if (btnFinal) btnFinal.classList.toggle("hidden", lockFormForNonAdmin);
  const nfBtn = document.getElementById("btnNewFormAfterView");
  if (nfBtn) nfBtn.classList.toggle("hidden", !lockFormForNonAdmin);

  document.querySelectorAll("#monthlyReportForm input, #monthlyReportForm select, #monthlyReportForm textarea").forEach(el => {
    if (el.id === "editingReportId" || el.id === "formCorrectionSuggestion") return;
    if (lockFormForNonAdmin) {
      if (el.tagName === "SELECT") el.disabled = true;
      else el.setAttribute("readonly", "readonly");
    } else {
      if (el.id !== "formCadreType" && el.tagName === "SELECT") el.disabled = false;
      if (!el.classList.contains("kpi-pct") && el.id !== "formTotalScore" && el.id !== "formGrade") {
        el.removeAttribute("readonly");
      }
    }
  });
}

function saveReportLocally_(reportPayload) {
  const localKey = "bihaan_surguja_local_reports";
  let list = [];
  try { list = JSON.parse(localStorage.getItem(localKey) || "[]"); } catch (e) { list = []; }
  const idx = list.findIndex(r => r.reportId === reportPayload.reportId);
  if (idx >= 0) list[idx] = reportPayload;
  else list.unshift(reportPayload);
  localStorage.setItem(localKey, JSON.stringify(list));

  const memIdx = allReports.findIndex(r => r.reportId === reportPayload.reportId);
  if (memIdx >= 0) allReports[memIdx] = reportPayload;
  else allReports.unshift(reportPayload);
}

function mergeLocalReports_() {
  const localKey = "bihaan_surguja_local_reports";
  let list = [];
  try { list = JSON.parse(localStorage.getItem(localKey) || "[]"); } catch (e) { list = []; }
  if (!list.length) return;
  const merged = Array.isArray(allReports) ? [...allReports] : [];
  list.forEach(loc => {
    const idx = merged.findIndex(r => r.reportId === loc.reportId);
    if (idx < 0) merged.unshift(loc);
  });
  allReports = merged;
}

async function submitMonthlyReport(e, isFinalSubmit = true) {
  if (e) e.preventDefault();
  if (isFinalSubmit) {
    const hasAnyKpiFill = Array.from(document.querySelectorAll("#dynamicKpiBody tr[data-kpi-id]")).some(tr => {
      const ach = (tr.querySelector(".kpi-achieved") && tr.querySelector(".kpi-achieved").value.trim()) || "";
      const mrk = (tr.querySelector(".kpi-marks") && tr.querySelector(".kpi-marks").value.trim()) || "";
      const pJson = tr.dataset.evidencePhotosJson || "[]";
      let pLen = 0;
      try { pLen = JSON.parse(pJson).length; } catch (e) {}
      return Boolean(ach || mrk || pLen > 0);
    });
    const hasSecE = Array.from(document.querySelectorAll("#dynamicSectionE [data-sec-e-key]")).some(i => String(i.value || "").trim() !== "");
    const hasRem = Boolean((document.getElementById("formCadreRemarks") && document.getElementById("formCadreRemarks").value.trim()) || (document.getElementById("formReviewerRemarks") && document.getElementById("formReviewerRemarks").value.trim()));
    document.querySelectorAll(".kpi-invalid-field").forEach(el => el.classList.remove("kpi-invalid-field"));
    let firstInvalidTarget = null;
    const missingItems = [];
    Array.from(document.querySelectorAll("#dynamicKpiBody tr[data-kpi-id]")).forEach(tr => {
      const rules = getKpiRowRules_(tr);
      const achInp = tr.querySelector(".kpi-achieved");
      const achVal = (achInp && achInp.value.trim()) || "";
      if (rules.reqAch && !achVal) {
        missingItems.push(`KPI #${tr.dataset.kpiId} (Achievement)`);
        if (achInp) {
          achInp.classList.add("kpi-invalid-field");
          if (!firstInvalidTarget) firstInvalidTarget = achInp;
        }
      }
      let pLen = 0;
      try { pLen = JSON.parse(tr.dataset.evidencePhotosJson || "[]").length; } catch (e) {}
      if (rules.reqPhoto && pLen === 0 && !tr.dataset.evidencePhoto) {
        missingItems.push(`KPI #${tr.dataset.kpiId} (Photo)`);
        const evCell = (tr.children && tr.children[6]) || tr;
        evCell.classList.add("kpi-invalid-field");
        if (!firstInvalidTarget) firstInvalidTarget = evCell;
      }
    });
    if (missingItems.length > 0) {
      const errMsg = currentLang === "en"
        ? `⚠️ Please fill all mandatory blanks / photos highlighted in red: ${missingItems.slice(0, 4).join(", ")}${missingItems.length > 4 ? ` (+${missingItems.length - 4} more)` : ""}.`
        : `⚠️ कृपया लाल रंग से चिह्नित सभी अनिवार्य विवरण / फ़ोटो भरें: ${missingItems.slice(0, 4).join(", ")}${missingItems.length > 4 ? ` (+${missingItems.length - 4} और)` : ""}।`;
      showAlert("globalAlert", errMsg, "danger");
      if (firstInvalidTarget) {
        firstInvalidTarget.scrollIntoView({ behavior: "smooth", block: "center" });
        if (typeof firstInvalidTarget.focus === "function") {
          setTimeout(() => firstInvalidTarget.focus(), 250);
        }
      }
      return;
    }
    if (!hasAnyKpiFill && !hasSecE && !hasRem) {
      showAlert(
        "globalAlert",
        currentLang === "en"
          ? "⚠️ Cannot submit an empty report! Please fill at least one KPI achievement, status, photo, summary metric, or remark first."
          : "⚠️ खाली प्रतिवेदन जमा नहीं किया जा सकता! कृपया कम से कम एक KPI उपलब्धि, स्थिति, फ़ोटो या टिप्पणी दर्ज करें।",
        "danger"
      );
      return;
    }
    const confirmMsg = currentLang === "en"
      ? "Are you sure you want to submit this Final Report? Please double-check all entries before confirming."
      : "क्या आप इस अंतिम प्रतिवेदन को जमा करना चाहते हैं? पुष्टि करने से पहले सभी विवरण जांच लें।";
    if (!window.confirm(confirmMsg)) return;
  }
  const kpis = [];
  document.querySelectorAll("#dynamicKpiBody tr[data-kpi-id]").forEach(tr => {
    saveIndividualKpiRow(tr);
    kpis.push({
      id: Number(tr.dataset.kpiId),
      maxMarks: Number(tr.dataset.maxMarks || 0),
      target: tr.querySelector(".kpi-target").value.trim(),
      achieved: tr.querySelector(".kpi-achieved").value.trim(),
      pct: tr.querySelector(".kpi-pct").value.trim(),
      marks: tr.querySelector(".kpi-marks").value.trim(),
      evidencePhoto: tr.dataset.evidencePhoto || "",
      evidenceFileName: tr.dataset.evidenceFileName || "",
      evidencePhotos: (() => { try { return JSON.parse(tr.dataset.evidencePhotosJson || "[]"); } catch (err) { return []; } })()
    });
  });

  const sectionE = {};
  document.querySelectorAll("#dynamicSectionE [data-sec-e-key]").forEach(inp => {
    sectionE[inp.dataset.secEKey] = inp.value.trim();
  });

  recalculateTotals();
  const editingId = document.getElementById("editingReportId").value;
  const reviewAction = document.getElementById("formReviewAction").value;

  const reportPayload = {
    reportId: editingId || ("REP-" + Date.now()),
    cadreType: document.getElementById("formCadreType").value,
    monthYear: document.getElementById("formMonthYear").value,
    block: document.getElementById("formBlock").value,
    clf: document.getElementById("formClf").value.trim(),
    vo: document.getElementById("formVo").value.trim(),
    gp: document.getElementById("formGp").value.trim(),
    cadreName: document.getElementById("formCadreName").value.trim(),
    mobile: document.getElementById("formMobile").value.trim(),
    allocatedVO: document.getElementById("formAllocVo").value.trim(),
    allocatedSHG: document.getElementById("formAllocShg").value.trim(),
    kpis,
    sectionE,
    totalScore: Number(document.getElementById("formTotalScore").value || 0),
    grade: document.getElementById("formGrade").value,
    honorarium: Number(document.getElementById("formHonorarium").value || 0),
    cadreRemarks: document.getElementById("formCadreRemarks").value.trim(),
    submissionState: isFinalSubmit ? "FINAL_SUBMITTED" : "DRAFT",
    voStatus: reviewAction === "VO_VERIFIED" ? "VERIFIED" : undefined,
    voRemarks: document.getElementById("formReviewerRemarks").value.trim(),
    clfStatus: reviewAction === "CLF_APPROVED" ? "APPROVED" : undefined,
    clfRemarks: document.getElementById("formReviewerRemarks").value.trim(),
    bmmuStatus: reviewAction === "BMMU_VERIFIED" ? "VERIFIED" : undefined,
    dmmuStatus: reviewAction === "DMMU_APPROVED" ? "APPROVED" : undefined,
    updatedAt: new Date().toISOString()
  };

  if (isFinalSubmit) {
    const dedupSig = JSON.stringify({
      cadreType: reportPayload.cadreType,
      monthYear: reportPayload.monthYear,
      kpis: reportPayload.kpis.map(k => ({ id: k.id, achieved: k.achieved, marks: k.marks, photos: (k.evidencePhotos || []).length })),
      sectionE: reportPayload.sectionE,
      cadreRemarks: reportPayload.cadreRemarks,
      voRemarks: reportPayload.voRemarks
    });
    const lastSigKey = "bihaan_last_submitted_sig_" + ((currentUser && currentUser.userId) || "USER");
    const prevSig = localStorage.getItem(lastSigKey) || "";
    if (!editingId && prevSig && prevSig === dedupSig) {
      showAlert(
        "globalAlert",
        currentLang === "en"
          ? "⚠️ Duplicate submission blocked: No changes were made since your last submitted report."
          : "⚠️ डुप्लिकेट सबमिशन रोका गया: पिछले जमा प्रतिवेदन के बाद कोई बदलाव नहीं किया गया है।",
        "danger"
      );
      return;
    }
    localStorage.setItem(lastSigKey, dedupSig);
  }
  saveReportLocally_(reportPayload);
  queueOfflineReport(reportPayload);
  populateMonthFilter();
  renderDashboard();

  const token = localStorage.getItem(STORAGE_KEYS.TOKEN) || "";
  const isLocalOnly = !token || token.startsWith("LOCAL_SESSION_");

  if (!navigator.onLine || isLocalOnly) {
    showAlert(
      "globalAlert",
      currentLang === "en"
        ? "✅ Saved on device! Your report is stored safely and will auto-sync when online."
        : "✅ डिवाइस पर सुरक्षित हो गया! आपका प्रतिवेदन सुरक्षित है और ऑनलाइन होने पर स्वतः सिंक हो जाएगा।",
      "success"
    );
    if (isFinalSubmit) {
      try { localStorage.removeItem(getDraftStorageKey_()); } catch (e) {}
      resetReportForm();
    }
    switchMainTab("tabDashboard", document.querySelector("[data-tab=tabDashboard]"));
    return;
  }

  // Instant UI completion: show Score, Grade & Honorarium immediately without waiting on network
  const instantScore = reportPayload.totalScore;
  const instantGrade = reportPayload.grade;
  const instantHon = Number(reportPayload.honorarium || 0).toLocaleString("en-IN");
  showAlert(
    "globalAlert",
    currentLang === "en"
      ? `⚡ Submitted instantly! Score: ${instantScore}/100 • Grade: ${instantGrade} • Honorarium: ₹${instantHon} (Syncing to Google Sheet in background...)`
      : `⚡ प्रतिवेदन तुरंत जमा हुआ! प्राप्तांक: ${instantScore}/100 • ग्रेड: ${instantGrade} • मानदेय: ₹${instantHon} (Google Sheet सिंक जारी...)`,
    "success"
  );
  if (isFinalSubmit) {
    try { localStorage.removeItem(getDraftStorageKey_()); } catch (e) {}
    resetReportForm();
  }
  switchMainTab("tabDashboard", document.querySelector("[data-tab=tabDashboard]"));

  // Non-blocking background cloud sync
  const isReviewerEdit = editingId && isCurrentUserDmmuOrAbove_();
  const cloudSafeReport = {
    ...reportPayload,
    kpis: (reportPayload.kpis || []).map(k => ({
      ...k,
      evidencePhotos: (k.evidencePhotos || []).map(p => ({
        name: p.name || "",
        type: p.type || "image/jpeg",
        geoTagged: !!p.geoTagged,
        lat: p.lat || "",
        lon: p.lon || "",
        timestamp: p.timestamp || "",
        placeLabel: p.placeLabel || "",
        url: p.url || "",
        dataUrl: (p.dataUrl && p.dataUrl.length <= 45000) ? p.dataUrl : ""
      })),
      evidencePhoto: (k.evidencePhoto && k.evidencePhoto.length <= 45000) ? k.evidencePhoto : ""
    }))
  };
  (isReviewerEdit
    ? apiRequest({ action: "reviewReport", ...cloudSafeReport })
    : apiRequest({ action: "submitReport", report: cloudSafeReport })
  ).then(res => {
    if (res && res.ok) {
      const q = JSON.parse(localStorage.getItem(STORAGE_KEYS.OFFLINE_QUEUE) || "[]").filter(x => x.reportId !== reportPayload.reportId);
      localStorage.setItem(STORAGE_KEYS.OFFLINE_QUEUE, JSON.stringify(q));
      showAlert(
        "globalAlert",
        currentLang === "en"
          ? `✅ Synced to Google Sheet! Score: ${instantScore}/100 • Grade: ${instantGrade} • Honorarium: ₹${instantHon}`
          : `✅ Google Sheet में सिंक पूर्ण! प्राप्तांक: ${instantScore}/100 • ग्रेड: ${instantGrade} • मानदेय: ₹${instantHon}`,
        "success"
      );
    }
  }).catch(() => {});
}

function queueOfflineReport(rep) {
  const q = JSON.parse(localStorage.getItem(STORAGE_KEYS.OFFLINE_QUEUE) || "[]");
  q.push(rep);
  localStorage.setItem(STORAGE_KEYS.OFFLINE_QUEUE, JSON.stringify(q));
}

async function flushOfflineQueue() {
  if (!navigator.onLine) return;
  const gasUrl = localStorage.getItem(STORAGE_KEYS.GAS_URL) || DEFAULT_GAS_URL;
  if (!gasUrl) return;
  const q = JSON.parse(localStorage.getItem(STORAGE_KEYS.OFFLINE_QUEUE) || "[]");
  if (q.length > 0) {
    const remaining = [];
    for (const rep of q) {
      try {
        const safeRep = {
          ...rep,
          kpis: (rep.kpis || []).map(k => ({
            ...k,
            evidencePhotos: (k.evidencePhotos || []).map(p => ({
              name: p.name || "",
              type: p.type || "image/jpeg",
              geoTagged: !!p.geoTagged,
              lat: p.lat || "",
              lon: p.lon || "",
              timestamp: p.timestamp || "",
              placeLabel: p.placeLabel || "",
              url: p.url || "",
              dataUrl: (p.dataUrl && p.dataUrl.length <= 45000) ? p.dataUrl : ""
            })),
            evidencePhoto: (k.evidencePhoto && k.evidencePhoto.length <= 45000) ? k.evidencePhoto : ""
          }))
        };
        const res = await apiRequest({ action: "submitReport", report: safeRep });
        if (!res || !res.ok) remaining.push(rep);
      } catch (e) {
        remaining.push(rep);
      }
    }
    if (remaining.length > 0) {
      localStorage.setItem(STORAGE_KEYS.OFFLINE_QUEUE, JSON.stringify(remaining));
    } else {
      localStorage.removeItem(STORAGE_KEYS.OFFLINE_QUEUE);
    }
  }
  const photoKey = "bihaan_surguja_offline_photos";
  const pq = JSON.parse(localStorage.getItem(photoKey) || "[]");
  if (pq.some(p => p.pendingUpload)) {
    localStorage.setItem(photoKey, JSON.stringify(pq.map(p => ({ ...p, pendingUpload: false }))));
  }
}

let isAutoSyncRunning = false;
async function forceAutoSyncNow_() {
  if (!navigator.onLine || !currentUser || isAutoSyncRunning) return;
  isAutoSyncRunning = true;
  try {
    await syncData();
  } catch (e) {
  } finally {
    isAutoSyncRunning = false;
  }
}

setInterval(() => {
  forceAutoSyncNow_();
}, 20000);

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && currentUser) {
    forceAutoSyncNow_();
  }
});

window.addEventListener("focus", () => {
  if (currentUser) forceAutoSyncNow_();
});

// ==========================================================================
// DMMU / ZILLA CEO / DEVELOPER EXCLUSIVE CONTROLS
// ==========================================================================
function recordLocalDeletedItem_(item) {
  const key = "bihaan_surguja_local_deleted";
  let list = [];
  try { list = JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) { list = []; }
  list.unshift({
    deletedAt: new Date().toISOString(),
    deletedBy: (currentUser && currentUser.userId) || "ADMIN",
    deletedByRole: (currentUser && currentUser.role) || "DEVELOPER",
    ...item
  });
  localStorage.setItem(key, JSON.stringify(list.slice(0, 200)));
}

function openDeletedRecordDetails(idx) {
  const d = allDeletedRecords[idx];
  if (!d) return;
  const modal = document.getElementById("photoViewerModal");
  const body = document.getElementById("photoModalBody");
  const titleEl = document.getElementById("photoModalTitle");
  if (!modal || !body) return;
  if (titleEl) titleEl.textContent = `🗑️ Deleted Record Details — ${d.reportId || ""}`;

  let snap = d.fullSnapshot || null;
  if (!snap && d.snapshotJson) {
    try { snap = JSON.parse(d.snapshotJson); } catch (e) { snap = null; }
  }

  let kpiRowsHtml = "";
  if (snap && Array.isArray(snap.kpis) && snap.kpis.length) {
    kpiRowsHtml = `
      <div style="grid-column: 1 / -1; margin-top:0.5rem;">
        <div style="font-weight:700; margin-bottom:0.4rem; color:var(--primary);">Saved KPI Entries (${snap.kpis.length})</div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Target</th><th>Achieved</th><th>Progress</th><th>Marks/Status</th></tr></thead>
            <tbody>
              ${snap.kpis.map(k => `<tr><td>${escHtml(k.id)}</td><td>${escHtml(k.target || "-")}</td><td>${escHtml(k.achieved || "-")}</td><td>${escHtml(k.pct || "-")}</td><td>${escHtml(k.marks || "-")}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>`;
  } else if (Array.isArray(snap)) {
    kpiRowsHtml = `
      <div style="grid-column: 1 / -1; margin-top:0.5rem;">
        <div style="font-weight:700; margin-bottom:0.4rem; color:var(--primary);">Raw Sheet Row Snapshot</div>
        <pre style="white-space:pre-wrap; word-break:break-word; font-size:0.78rem; background:var(--surface-2); padding:0.75rem; border-radius:8px; border:1px solid var(--border);">${escHtml(JSON.stringify(snap, null, 2))}</pre>
      </div>`;
  }

  if (body) { body.innerHTML = `
    <div style="grid-column: 1 / -1; display:grid; grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); gap:0.65rem; background:var(--surface-2); padding:0.85rem; border-radius:10px; border:1px solid var(--border); font-size:0.84rem;">
      <div><strong>Record ID:</strong> ${escHtml(d.reportId || "-")}</div>
      <div><strong>Deleted At:</strong> ${escHtml(d.deletedAt || "-")}</div>
      <div><strong>Deleted By:</strong> ${escHtml(d.deletedBy || "-")} (${escHtml(d.deletedByRole || "-")})</div>
      <div><strong>Month / Year:</strong> ${escHtml(d.monthYear || "-")}</div>
      <div><strong>Cadre:</strong> ${escHtml(d.cadreType || "-")}</div>
      <div><strong>Name / Title:</strong> ${escHtml(d.cadreName || "-")}</div>
      <div><strong>Block / CLF:</strong> ${escHtml(d.block || "-")} / ${escHtml(d.clf || "-")}</div>
      <div><strong>Score / Grade:</strong> ${escHtml(d.totalScore ?? "-")} (${escHtml(d.grade || "-")})</div>
      ${snap && snap.mobile ? `<div><strong>Mobile:</strong> ${escHtml(snap.mobile)}</div>` : ""}
      ${snap && snap.vo ? `<div><strong>VO:</strong> ${escHtml(snap.vo)}</div>` : ""}
      ${snap && snap.honorarium !== undefined ? `<div><strong>Honorarium:</strong> ₹${escHtml(snap.honorarium)}</div>` : ""}
      ${snap && snap.cadreRemarks ? `<div style="grid-column:1/-1;"><strong>Cadre Remarks:</strong> ${escHtml(snap.cadreRemarks)}</div>` : ""}
      ${snap && (snap.clfRemarks || snap.voRemarks) ? `<div style="grid-column:1/-1;"><strong>Reviewer Remarks:</strong> ${escHtml(snap.clfRemarks || snap.voRemarks)}</div>` : ""}
    </div>
    ${kpiRowsHtml}
  `;
  modal.classList.remove("hidden"); }
}

function mergeLocalDeleted_() {
  const key = "bihaan_surguja_local_deleted";
  let localList = [];
  try { localList = JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) { localList = []; }
  const serverList = Array.isArray(allDeletedRecords) ? [...allDeletedRecords] : [];
  const seen = new Set(serverList.map(x => `${x.reportId}|${x.deletedAt}`));
  localList.forEach(loc => {
    const k = `${loc.reportId}|${loc.deletedAt}`;
    if (!seen.has(k)) {
      seen.add(k);
      serverList.unshift(loc);
    }
  });
  allDeletedRecords = serverList;
}

async function deleteReport(reportId) {
  if (!currentUser.isAbsoluteAdmin) return;
  if (!confirm("Permanently delete this report?")) return;
  const targetRep = allReports.find(r => r.reportId === reportId) || {};
  recordLocalDeletedItem_({
    reportId: reportId,
    monthYear: targetRep.monthYear || "-",
    cadreType: targetRep.cadreType || "-",
    cadreName: targetRep.cadreName || "-",
    block: targetRep.block || "-",
    clf: targetRep.clf || "-",
    totalScore: targetRep.totalScore !== undefined ? targetRep.totalScore : "-",
    grade: targetRep.grade || "-",
    itemKind: "REPORT",
    fullSnapshot: targetRep
  });
  allReports = allReports.filter(r => r.reportId !== reportId);
  renderDashboard();
  mergeLocalDeleted_();
  renderDeletedRecords();

  try {
    const res = await apiRequest({ action: "deleteReport", reportId });
    if (!res.ok) {
      showAlert("globalAlert", (res.error || "Delete error") + " (Logged in Deleted Data tab)", "danger");
    } else {
      showAlert("globalAlert", res.message || "Report deleted and logged.", "success");
      await syncData();
    }
  } catch (err) {
    showAlert("globalAlert", "Deleted & logged locally (" + err.message + ")", "success");
  }
}

function renderUsersTable() {
  if (realAuthenticatedUser && realAuthenticatedUser.role === "DEVELOPER") {
    const specSel = document.getElementById("devPreviewSpecificUser");
    if (specSel) {
      const prevVal = specSel.value;
      if (specSel) { specSel.innerHTML = '<option value="">-- पंजीकृत यूज़र चुनें --</option>'; }
      allUsers.forEach(u => {
        if (u.role === "DEVELOPER") return;
        const opt = document.createElement("option");
        opt.value = u.userId;
        opt.textContent = `${u.fullName} (${u.role}${u.cadreType !== "NONE" ? " - " + u.cadreType : ""} | ${u.block})`;
        specSel.appendChild(opt);
      });
      if (prevVal) specSel.value = prevVal;
    }
  }

  const sTbody = document.getElementById("settingsUsersTableBody");
  if (sTbody) sTbody.innerHTML = "";
  const tbody = document.getElementById("usersTableBody");
  if (!tbody) return;
  tbody.innerHTML = "";
  const isAbsAdmin = !!currentUser.isAbsoluteAdmin;

  allUsers.forEach(u => {
    const tr = document.createElement("tr");
    let actions = "";
    if (u.status === "PENDING") {
      actions += `<button type="button" class="btn btn-primary btn-sm" onclick="manageUser('${escHtml(u.userId)}', 'APPROVE')">स्वीकृत करें</button> `;
    } else if (u.status === "ACTIVE" && !["DMMU", "ZILLA_CEO", "DEVELOPER"].includes(u.role)) {
      actions += `<button type="button" class="btn btn-outline btn-sm" onclick="manageUser('${escHtml(u.userId)}', 'SUSPEND')">निलंबित</button> `;
    }
    if (isAbsAdmin && !["DMMU", "ZILLA_CEO", "DEVELOPER"].includes(u.role)) {
      actions += `<button type="button" class="btn btn-danger btn-sm" onclick="manageUser('${escHtml(u.userId)}', 'DELETE')">हटाएं</button>`;
    }

    if (tr) { tr.innerHTML = `
      <td><strong>${escHtml(u.userId)}</strong></td>
      <td>${escHtml(u.fullName)}<br><small>${escHtml(u.mobile)}</small></td>
      <td>${escHtml(u.category)}</td>
      <td>${escHtml(u.role)}</td>
      <td>${escHtml(u.cadreType)}</td>
      <td>${escHtml(u.block)} / ${escHtml(u.clf)}</td>
      <td><span class="badge ${u.status === 'ACTIVE' ? 'badge-A' : 'badge-C'}">${escHtml(u.status)}</span></td>
      <td><small>${escHtml(u.lastLoginDevice || "-")}</small></td>
      <td>${actions || "-"}</td>
    `;
    tbody.appendChild(tr); }
  });
}

async function manageUser(targetUserId, operation) {
  if (operation === "DELETE" && !confirm("क्या आप इस यूज़र खाते को स्थायी रूप से हटाना चाहते हैं?")) return;
  try {
    const res = await apiRequest({ action: "manageUser", targetUserId, operation });
    if (!res.ok) showAlert("globalAlert", res.error, "danger");
    else {
      showAlert("globalAlert", res.message, "success");
      await syncData();
    }
  } catch (err) {
    showAlert("globalAlert", err.message, "danger");
  }
}

async function saveDistrictDirective(e) {
  e.preventDefault();
  try {
    const directive = {
      monthYear: document.getElementById("dirMonth").value,
      cadreType: document.getElementById("dirCadre").value,
      top1: document.getElementById("dirTop1").value.trim(),
      top2: document.getElementById("dirTop2").value.trim(),
      top3: document.getElementById("dirTop3").value.trim(),
      trainingBlock: document.getElementById("dirTraining").value.trim(),
      trainingDate: "",
      remarks: document.getElementById("dirRemarks").value.trim()
    };
    const res = await apiRequest({ action: "saveDirective", directive });
    if (!res.ok) showAlert("globalAlert", res.error, "danger");
    else showAlert("globalAlert", res.message, "success");
  } catch (err) {
    showAlert("globalAlert", err.message, "danger");
  }
}

let allDeletedRecords = [];

async function loadDeletedRecords() {
  if (!currentUser || !currentUser.isAbsoluteAdmin) return;
  mergeLocalDeleted_();
  renderDeletedRecords();
  try {
    const res = await apiRequest({ action: "getDeletedRecords" });
    if (!res.ok) return;
    allDeletedRecords = res.deleted || [];
    mergeLocalDeleted_();
    renderDeletedRecords();
  } catch (e) {}
}

function renderDeletedRecords() {
  const tbody = document.getElementById("deletedRecordsBody");
  const sTbody = document.getElementById("settingsDeletedRecordsBody");
  if (!tbody && !sTbody) return;
  if (tbody) tbody.innerHTML = "";
  if (sTbody) sTbody.innerHTML = "";
  if (!allDeletedRecords.length) {
    const emptyRow = `<tr><td colspan="9" style="text-align:center; color:var(--text-muted); padding:1.25rem;">${currentLang === "en" ? "No deleted records found." : "कोई हटाया गया रिकॉर्ड नहीं मिला।"}</td></tr>`;
    if (tbody) tbody.innerHTML = emptyRow;
    if (sTbody) sTbody.innerHTML = emptyRow;
    return;
  }
  allDeletedRecords.forEach((d, idx) => {
    const rowHtml = `
      <td><small>${escHtml(d.deletedAt)}</small></td>
      <td><strong>${escHtml(d.deletedBy)}</strong></td>
      <td>${escHtml(d.deletedByRole)}</td>
      <td><button type="button" class="btn btn-outline btn-sm" style="padding:2px 6px; font-size:0.74rem;" onclick="openDeletedRecordDetails(${idx})">🔍 ${escHtml(d.reportId)}</button></td>
      <td>${escHtml(d.monthYear)}</td>
      <td>${escHtml(d.cadreType)}</td>
      <td>${escHtml(d.cadreName)}</td>
      <td>${escHtml(d.block)} / ${escHtml(d.clf)}</td>
      <td><strong>${escHtml(d.totalScore)}</strong> (${escHtml(d.grade || "-")})</td>
    `;
    if (tbody) {
      const tr = document.createElement("tr");
      tr.style.cursor = "pointer";
      tr.onclick = (ev) => { if (ev.target.tagName !== "BUTTON") openDeletedRecordDetails(idx); };
      if (tr) { tr.innerHTML = rowHtml; }
      tbody.appendChild(tr);
    }
    if (sTbody) {
      const tr2 = document.createElement("tr");
      tr2.style.cursor = "pointer";
      tr2.onclick = (ev) => { if (ev.target.tagName !== "BUTTON") openDeletedRecordDetails(idx); };
      if (tr2) { tr2.innerHTML = rowHtml; }
      sTbody.appendChild(tr2);
    }
  });
}

async function loadAuditLogs() {
  try {
    const res = await apiRequest({ action: "getAuditLogs" });
    if (!res.ok) return;
    const tbody = document.getElementById("auditLogsBody");
    const sTbody = document.getElementById("settingsAuditLogsBody");
    if (tbody) tbody.innerHTML = "";
    if (sTbody) sTbody.innerHTML = "";
    (res.logs || []).forEach(l => {
      const tr = document.createElement("tr");
      if (tr) { tr.innerHTML = `
        <td><small>${escHtml(l.timestamp)}</small></td>
        <td><strong>${escHtml(l.actorId)}</strong></td>
        <td>${escHtml(l.actorRole)}</td>
        <td>${escHtml(l.action)}</td>
        <td>${escHtml(l.targetId)}</td>
        <td><small>${escHtml(l.details)}</small></td>
      `; }
      if (tbody) tbody.appendChild(tr);
      if (sTbody) sTbody.appendChild(tr.cloneNode(true));
    });
  } catch (e) {}
}

async function updateAccountSettings(e) {
  e.preventDefault();
  try {
    const fullName = document.getElementById("setFullName").value.trim();
    const mobile = document.getElementById("setMobile").value.trim();
    const block = document.getElementById("setBlock") ? document.getElementById("setBlock").value : (currentUser.block || "");
    const clf = document.getElementById("setClf") ? document.getElementById("setClf").value.trim() : (currentUser.clf || "");
    const vo = document.getElementById("setVo") ? document.getElementById("setVo").value.trim() : (currentUser.vo || "");
    const gp = document.getElementById("setGp") ? document.getElementById("setGp").value.trim() : (currentUser.gp || "");
    const allocatedVO = document.getElementById("setAllocVo") ? document.getElementById("setAllocVo").value.trim() : (currentUser.allocatedVO || "");
    const allocatedSHG = document.getElementById("setAllocShg") ? document.getElementById("setAllocShg").value.trim() : (currentUser.allocatedSHG || "");
    const newPassword = document.getElementById("setNewPassword").value;

    currentUser.fullName = fullName;
    currentUser.mobile = mobile;
    if (block) currentUser.block = block;
    currentUser.clf = clf;
    currentUser.vo = vo;
    currentUser.gp = gp;
    currentUser.allocatedVO = allocatedVO;
    currentUser.allocatedSHG = allocatedSHG;
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
    resetReportForm();

    const res = await apiRequest({ action: "updateProfileAndPassword", fullName, mobile, block, clf, vo, gp, allocatedVO, allocatedSHG, newPassword });
    if (!res.ok) {
      showAlert("globalAlert", (currentLang === "en" ? "Profile saved locally (" : "प्रोफ़ाइल स्थानीय रूप से सहेजी गई (") + (res.error || "") + ")", "success");
    } else {
      document.getElementById("setNewPassword").value = "";
      showAlert("globalAlert", res.message || (currentLang === "en" ? "Profile updated!" : "प्रोफ़ाइल अपडेट हो गई!"), "success");
    }
  } catch (err) {
    showAlert("globalAlert", err.message, "danger");
  }
}

function saveAdminGasUrl() {
  const url = document.getElementById("adminGasUrl").value.trim();
  if (url) {
    localStorage.setItem(STORAGE_KEYS.GAS_URL, url);
    showAlert("globalAlert", "API Endpoint URL अपडेट किया गया।", "success");
  }
}

function showAlert(id, msg, type) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.className = `alert ${type === "danger" ? "alert-danger" : "alert-success"}`;
  el.classList.remove("hidden");
  setTimeout(() => el.classList.add("hidden"), 6000);
}

function hideAlert(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add("hidden");
}

// ==========================================================================
// DEVELOPER IN-APP MULTI-ROLE PERSPECTIVE SWITCHER ("VIEW AS")
// ==========================================================================
function onDevPreviewRoleChange() {
  const role = document.getElementById("devPreviewRole").value;
  document.getElementById("devPreviewCadre").classList.toggle("hidden", role !== "CADRE");
  document.getElementById("devPreviewBlock").classList.toggle("hidden", !["BPM", "CLF_ADMIN", "VO_ADMIN", "CADRE"].includes(role));
  document.getElementById("devPreviewSpecificUser").classList.toggle("hidden", role !== "SPECIFIC_USER");
  applyDevPerspective();
}

async function applyDevPerspective() {
  if (!realAuthenticatedUser || realAuthenticatedUser.role !== "DEVELOPER") return;
  const roleChoice = document.getElementById("devPreviewRole").value;

  if (roleChoice === "DEVELOPER") {
    await resetDevPerspective();
    return;
  }

  if (roleChoice === "SPECIFIC_USER") {
    const targetUserId = document.getElementById("devPreviewSpecificUser").value;
    if (!targetUserId) return;
    const found = allUsers.find(u => u.userId === targetUserId);
    if (!found) return;
    devPreviewState = {
      active: true,
      role: found.role,
      cadreType: found.cadreType,
      block: found.block,
      targetUserId: found.userId
    };
    currentUser = { ...found, isPreviewMode: true };
    document.getElementById("devPreviewStatusBadge").textContent = `Viewing As: ${found.fullName} (${found.role})`;
  } else {
    const cadreType = document.getElementById("devPreviewCadre").value || "RBK";
    const block = document.getElementById("devPreviewBlock").value || "अंबिकापुर (Ambikapur)";
    const isAbs = ["DMMU", "ZILLA_CEO"].includes(roleChoice);

    devPreviewState = {
      active: true,
      role: roleChoice,
      cadreType,
      block,
      targetUserId: ""
    };

    currentUser = {
      userId: "PREVIEW_" + roleChoice,
      fullName: `[Preview] ${roleChoice}${roleChoice === "CADRE" ? " - " + cadreType : ""}`,
      category: ["DMMU", "ZILLA_CEO", "BPM"].includes(roleChoice) ? "DEPARTMENT" : "CADRE_OTHERS",
      role: roleChoice,
      cadreType: roleChoice === "CADRE" ? cadreType : "NONE",
      block: isAbs ? "ALL" : block,
      clf: isAbs || roleChoice === "BPM" ? "ALL" : "Demo CLF (" + block.split(" ")[0] + ")",
      vo: ["VO_ADMIN", "CADRE"].includes(roleChoice) ? "Demo VO" : "ALL",
      mobile: "9999999999",
      status: "ACTIVE",
      isAbsoluteAdmin: isAbs,
      isPreviewMode: true
    };
    document.getElementById("devPreviewStatusBadge").textContent =
      `Viewing As: ${roleChoice}${roleChoice === "CADRE" ? " (" + cadreType + ")" : ""} • ${isAbs ? "Full District" : block}`;
  }

  const targetDefTab = (roleChoice === "CADRE" || (devPreviewState.active && devPreviewState.role === "CADRE")) ? "tabEntry" : "tabDashboard";
  const targetDefBtn = targetDefTab === "tabEntry" ? document.getElementById("navEntryBtn") : document.querySelector('[data-tab="tabDashboard"]');
  switchMainTab(targetDefTab, targetDefBtn);
  await enterPortal(false, true);
  enforceRoleVisibility_();
}

async function resetDevPerspective() {
  if (!realAuthenticatedUser) return;
  devPreviewState = { active: false, role: "DEVELOPER", cadreType: "RBK", block: "अंबिकापुर (Ambikapur)", targetUserId: "" };
  document.getElementById("devPreviewRole").value = "DEVELOPER";
  document.getElementById("devPreviewCadre").classList.add("hidden");
  document.getElementById("devPreviewBlock").classList.add("hidden");
  document.getElementById("devPreviewSpecificUser").classList.add("hidden");
  document.getElementById("devPreviewStatusBadge").textContent = "Active: Developer Root";
  currentUser = realAuthenticatedUser;
  const resetDefTab = defaultTabForCurrentUser_();
  const resetDefBtn = resetDefTab === "tabEntry" ? document.getElementById("navEntryBtn") : document.querySelector('[data-tab="tabDashboard"]');
  switchMainTab(resetDefTab, resetDefBtn);
  await enterPortal(false, true);
}

let currentLang = localStorage.getItem("bihaan_surguja_lang") || ((navigator.language || "").toLowerCase().startsWith("hi") ? "hi" : "en");

const FULL_I18N = {
  en: {
    brandBadge: "BIHAAN",
    brandTitle: "CGSRLM Bihan — District Surguja",
    brandSub: "Monthly Cadre Review & Monitoring Portal",
    loginTab: "Login",
    registerTab: "Register",
    loginIdLabel: "Login ID or Mobile Number",
    loginIdPh: "Enter Login ID or 10-digit Mobile",
    passwordLabel: "Password",
    rememberMeLbl: "Keep me signed in on this device",
    signInBtn: "Sign In",
    loginHint: "Works offline and online • Remembers your login on this device",
    quickPinBioBtn: "🔐 Quick Unlock with PIN / Fingerprint",
    regSelectCatLbl: "Select Registration Category",
    catDeptTitle: "1. Department",
    catDeptSub: "BPM / Block Coordinator / Staff",
    catOtherTitle: "2. Cadre & Others",
    catOtherSub: "PRP, Sakhi, CRP, CLF / VO",
    regRoleLbl: "Role / Designation",
    regCadreLbl: "Cadre Format",
    phFullName: "Enter full name",
    phMobile: "10-digit mobile number",
    phClfName: "Enter CLF name",
    lblVoOptional: "Village Organization (Optional)",
    phVoName: "Enter VO name",
    regDesiredIdLbl: "Desired Login ID",
    phMinPass: "Minimum 6 characters",
    regSubmitBtn: "Submit Registration Request",
    bioUnlockBtn: "👆 Unlock with Fingerprint / Biometric",
    enterPinPrompt: "Or enter 4-digit security PIN",
    continueDirectlyBtn: "Continue Directly",
    switchAccountBtn: "Switch Account / Logout",
    sync: "🔄 Sync",
    lock: "🔒 Lock",
    navDashboard: "Dashboard",
    navEntry: "Monthly Report",
    navTargets: "Targets",
    navSettings: "Settings",
    clearFilter: "Clear Filters",
    exportExcel: "Export Excel",
    gsheetBtn: "Google Sheet",
    statTotal: "Total Reports",
    statAvg: "Average Score (/100)",
    statGradeA: "Grade-A Cadres",
    statGradeCD: "Grade-C/D Cadres",
    statHon: "Recommended Honorarium (₹)",
    cadreScopeNote: "Cadre View: Grade only (marks & honorarium hidden).",
    otherScopeNote: "Jurisdiction View: Scoped data & review access.",
    adminScopeNote: "District Admin Full Access: Scores, Grades, Analytics & Google Sheet.",
    filterMonthLbl: "Month & Year",
    filterBlockLbl: "Block",
    filterCadreLbl: "Cadre Type",
    allMonthsOpt: "All Months",
    allBlocksOpt: "All Blocks (Surguja)",
    allCadresOpt: "All Cadres",
    allClfsOpt: "All CLFs",
    drillLabel: "Drill-Down:",
    setTargetSelBtn: "🎯 Set Target",
    blockChartTitle: "Block-wise Reports & Average Score",
    cadreChartTitle: "Cadre-wise Performance",
    gradeChartTitle: "Grade Distribution",
    reportListTitle: "Monthly Progress Reports",
    thMonth: "Month / Year",
    thCadre: "Cadre",
    thNameMobile: "Name / Mobile",
    thJurisdiction: "Block / CLF / VO",
    thScore: "Score",
    thGrade: "Grade",
    thHonorarium: "Honorarium (₹)",
    thStatus: "Status",
    thAction: "Action",
    formDefaultTitle: "Monthly Progress Report",
    resetFormBtn: "Reset",
    viewCardsBtn: "🃏 Cards",
    viewTableBtn: "📋 Table",
    lblCadreFormat: "Select Cadre Format",
    lblReportMonth: "Reporting Month & Year",
    lblBlock: "Block",
    lblClfName: "Cluster Level Federation (CLF)",
    lblVoName: "Village Organization (VO) / Branch",
    lblGpName: "Gram Panchayat / Village",
    lblCadreName: "Cadre Full Name",
    lblMobileCode: "Cadre Code / Mobile Number",
    lblAllocVo: "Allocated VOs / GPs / PGs",
    phAllocVo: "e.g. 08 VO",
    lblAllocShg: "Allocated SHGs / Entrepreneurs / Families",
    phAllocShg: "e.g. 85 SHG",
    bannerCadreLbl: "Cadre:",
    bannerAreaLbl: "Area:",
    thSno: "No.",
    thKpi: "Key Performance Indicator (KPI)",
    thTarget: "Monthly Target",
    thAchieved: "Achievement",
    thPct: "Progress",
    thMarks: "Marks (/Max)",
    thEvidence: "Verification Evidence",
    addCustomKpiBtn: "+ Add KPI Indicator",
    secETitle: "Section E: District Summary Metrics",
    lblCadreRemarks: "Key Achievements & Field Challenges",
    lblReviewerRemarks: "VO / CLF Review Committee Remarks",
    lblTotalScore: "Total Score (/100)",
    lblGrade: "Grade (A / B / C / D)",
    lblHonorarium: "Recommended Honorarium (₹)",
    lblApprovalAction: "Verification / Approval Status",
    optStatusSub: "Submitted by Cadre",
    optStatusVo: "Verified by VO",
    optStatusClf: "Approved by CLF",
    optStatusBmmu: "Verified by BMMU",
    optStatusDmmu: "Final Approval (DMMU / CEO)",
    saveDraftBtn: "💾 Save Draft",
    submitFinalBtn: "✅ Submit Final Report",
    cancelBtn: "Cancel",
    targetPanelTitle: "Fix Monthly KPI Targets",
    targetPanelSub: "Set monthly targets by Block, CLF, and Cadre.",
    lblClfOptional: "CLF Name (Optional)",
    phClfOptional: "Leave blank for entire Block",
    targetSubmitBtn: "Save Fixed Targets",
    savedTargetsTitle: "Saved Target Rules",
    thSetBy: "Set By",
    thUpdated: "Updated",
    setAccountTitle: "👤 Profile & Session Controls",
    installAppBtn: "📲 Install App",
    logoutBtn: "Logout",
    lblSetUserId: "Login ID",
    lblSetRole: "Role",
    lblSetJurisdiction: "Workspace",
    lblSetFullName: "Full Name",
    lblSetMobile: "Mobile Number",
    lblSetNewPass: "New Password",
    phSetNewPass: "Leave blank to keep current",
    updateProfileBtn: "Update Profile & Password",
    setThemeTitle: "🎨 Display, Theme & Text Size",
    lblThemeSelect: "App Theme",
    optThemeSys: "Default Phone Mode",
    optThemeLight: "Light Mode",
    optThemeDark: "Dark Mode",
    optThemeHc: "High Contrast Mode",
    lblFontSize: "Text Size",
    optFontSmall: "Small (Compact)",
    optFontNormal: "Normal (Default)",
    optFontLarge: "Large (Easy Read)",
    setPinTitle: "🔐 Fingerprint & 4-Digit PIN Lock",
    lblNewPin: "Set / Edit 4-Digit Device PIN",
    btnSavePin: "Save PIN",
    btnRegBio: "👆 Set Fingerprint",
    btnClearPin: "Remove PIN",
    setSystemTitle: "📗 Master Google Sheet & Photo Policy",
    masterSheetDesc: "Single synced database sheet for DMMU, Zilla CEO, and Developer.",
    openMasterSheetBtn: "Open Master Google Sheet",
    changeSheetUrlLbl: "Master Google Sheet Link",
    saveSheetLinkBtn: "Update Link",
    allowGalleryTitle: "Allow Geo-Tagged Gallery Upload",
    allowGallerySub: "OFF: Live camera only. ON: Allow EXIF geo-tagged gallery images.",
    dirCardTitle: "📌 District Review Directives (DMMU / CEO)",
    saveDirBtn: "Save Directive",
    usersMgmtTitle: "🛡️ User Access Control & Approvals",
    deletedTabTitle: "🗑️ Deleted Records & Audit Trail",
    refreshBtn: "Refresh",
    thDeletedAt: "Deleted At",
    thDeletedBy: "Deleted By",
    thRole: "Role",
    thReportId: "Report ID",
    openPhoneCamBtn: "📷 Open Phone Camera",
    snapLiveBtn: "📸 Snap Preview",
    allowCamGpsBtn: "🔓 Allow Camera / GPS"
  },
  hi: {
    brandBadge: "बिहान",
    brandTitle: "सीजीएसआरएलएम बिहान — जिला सरगुजा",
    brandSub: "मासिक कैडर समीक्षा एवं अनुश्रवण पोर्टल",
    loginTab: "लॉगिन",
    registerTab: "पंजीकरण",
    loginIdLabel: "लॉगिन आईडी या मोबाइल नंबर",
    loginIdPh: "लॉगिन आईडी या 10 अंकों का मोबाइल दर्ज करें",
    passwordLabel: "पासवर्ड",
    rememberMeLbl: "इस डिवाइस पर मुझे लॉगिन रखें",
    signInBtn: "लॉगिन करें",
    loginHint: "ऑफ़लाइन और ऑनलाइन दोनों में कार्य करता है • डिवाइस पर आपका खाता याद रखता है",
    quickPinBioBtn: "🔐 पिन या फिंगरप्रिंट से त्वरित अनलॉक",
    regSelectCatLbl: "पंजीकरण श्रेणी चुनें",
    catDeptTitle: "1. विभाग",
    catDeptSub: "विकासखंड प्रबंधक / समन्वयक / स्टाफ",
    catOtherTitle: "2. कैडर एवं अन्य",
    catOtherSub: "पीआरपी, सखी, सीआरपी, संकुल / ग्राम संगठन",
    regRoleLbl: "पद / भूमिका",
    regCadreLbl: "कैडर प्रारूप",
    phFullName: "पूरा नाम दर्ज करें",
    phMobile: "10 अंकों का मोबाइल नंबर",
    phClfName: "संकुल संगठन का नाम दर्ज करें",
    lblVoOptional: "ग्राम संगठन का नाम (वैकल्पिक)",
    phVoName: "ग्राम संगठन का नाम दर्ज करें",
    regDesiredIdLbl: "वांछित लॉगिन आईडी",
    phMinPass: "कम से कम 6 अक्षर",
    regSubmitBtn: "पंजीकरण अनुरोध भेजें",
    bioUnlockBtn: "👆 फिंगरप्रिंट से खोलें",
    enterPinPrompt: "या 4 अंकों का सुरक्षा पिन दर्ज करें",
    continueDirectlyBtn: "सीधे प्रवेश करें",
    switchAccountBtn: "खाता बदलें / लॉगआउट",
    sync: "🔄 सिंक",
    lock: "🔒 लॉक",
    navDashboard: "डैशबोर्ड",
    navEntry: "मासिक प्रतिवेदन",
    navTargets: "लक्ष्य निर्धारण",
    navSettings: "सेटिंग्स",
    clearFilter: "फ़िल्टर हटाएं",
    exportExcel: "एक्सेल निर्यात",
    gsheetBtn: "गूगल शीट",
    statTotal: "कुल प्रतिवेदन",
    statAvg: "औसत प्राप्तांक (/100)",
    statGradeA: "ग्रेड-ए कैडर",
    statGradeCD: "ग्रेड-सी/डी कैडर",
    statHon: "अनुशंसित मानदेय (₹)",
    cadreScopeNote: "कैडर दृश्य: केवल ग्रेड प्रदर्शित है (अंक व मानदेय गोपनीय हैं)।",
    otherScopeNote: "कार्यक्षेत्र दृश्य: सीमित डेटा एवं समीक्षा पहुँच।",
    adminScopeNote: "जिला प्रशासन पूर्ण पहुँच: प्राप्तांक, ग्रेड, विश्लेषण एवं गूगल शीट।",
    filterMonthLbl: "माह एवं वर्ष",
    filterBlockLbl: "विकासखंड",
    filterCadreLbl: "कैडर प्रकार",
    allMonthsOpt: "सभी माह",
    allBlocksOpt: "सभी विकासखंड (सरगुजा)",
    allCadresOpt: "सभी कैडर",
    allClfsOpt: "सभी संकुल",
    drillLabel: "विस्तृत फ़िल्टर:",
    setTargetSelBtn: "🎯 लक्ष्य तय करें",
    blockChartTitle: "विकासखंडवार प्रतिवेदन एवं औसत अंक",
    cadreChartTitle: "कैडरवार प्रदर्शन",
    gradeChartTitle: "ग्रेड वितरण",
    reportListTitle: "मासिक कार्य प्रगति प्रतिवेदन सूची",
    thMonth: "माह / वर्ष",
    thCadre: "कैडर",
    thNameMobile: "नाम / मोबाइल",
    thJurisdiction: "विकासखंड / संकुल / ग्राम संगठन",
    thScore: "प्राप्तांक",
    thGrade: "ग्रेड",
    thHonorarium: "मानदेय (₹)",
    thStatus: "स्थिति",
    thAction: "कार्यवाही",
    formDefaultTitle: "मासिक कार्य प्रगति प्रतिवेदन",
    resetFormBtn: "नया फॉर्म",
    viewCardsBtn: "🃏 कार्ड दृश्य",
    viewTableBtn: "📋 तालिका दृश्य",
    lblCadreFormat: "कैडर प्रारूप चुनें",
    lblReportMonth: "प्रतिवेदन माह एवं वर्ष",
    lblBlock: "विकासखंड",
    lblClfName: "संकुल स्तरीय संगठन (CLF) का नाम",
    lblVoName: "ग्राम संगठन (VO) / शाखा का नाम",
    lblGpName: "ग्राम पंचायत / ग्राम",
    lblCadreName: "कैडर का पूरा नाम",
    lblMobileCode: "कैडर कोड / मोबाइल नंबर",
    lblAllocVo: "आवंटित कुल ग्राम संगठन / पंचायत",
    phAllocVo: "जैसे: 08 ग्राम संगठन",
    lblAllocShg: "आवंटित कुल स्व-सहायता समूह / परिवार",
    phAllocShg: "जैसे: 85 समूह",
    bannerCadreLbl: "कैडर:",
    bannerAreaLbl: "कार्यक्षेत्र:",
    thSno: "क्र.",
    thKpi: "मुख्य कार्य संकेतक (KPI)",
    thTarget: "मासिक लक्ष्य",
    thAchieved: "पूर्ण उपलब्धि",
    thPct: "प्रगति %",
    thMarks: "प्राप्तांक",
    thEvidence: "सत्यापन साक्ष्य",
    addCustomKpiBtn: "+ नया संकेतक जोड़ें",
    secETitle: "खंड-ई: जिला संकलन हेतु संख्यात्मक विवरण",
    lblCadreRemarks: "प्रमुख उपलब्धि एवं क्षेत्रीय चुनौतियाँ",
    lblReviewerRemarks: "समीक्षा समिति की टिप्पणी एवं निर्देश",
    lblTotalScore: "कुल प्राप्तांक (/100)",
    lblGrade: "ग्रेड (A / B / C / D)",
    lblHonorarium: "अनुशंसित मासिक मानदेय (₹)",
    lblApprovalAction: "सत्यापन / अनुमोदन स्थिति",
    optStatusSub: "कैडर द्वारा प्रस्तुत",
    optStatusVo: "ग्राम संगठन द्वारा सत्यापित",
    optStatusClf: "संकुल द्वारा अनुमोदित",
    optStatusBmmu: "विकासखंड द्वारा सत्यापित",
    optStatusDmmu: "अंतिम अनुमोदन (जिला स्तर)",
    saveDraftBtn: "💾 ड्राफ्ट सहेजें",
    submitFinalBtn: "✅ अंतिम प्रतिवेदन जमा करें",
    cancelBtn: "रद्द करें",
    targetPanelTitle: "मासिक कार्य लक्ष्य निर्धारित करें",
    targetPanelSub: "विकासखंड, संकुल और कैडर के अनुसार मासिक लक्ष्य तय करें।",
    lblClfOptional: "संकुल का नाम (वैकल्पिक)",
    phClfOptional: "पूरे विकासखंड के लिए खाली छोड़ें",
    targetSubmitBtn: "लक्ष्य सुरक्षित करें",
    savedTargetsTitle: "सुरक्षित लक्ष्य नियम",
    thSetBy: "निर्धारितकर्ता",
    thUpdated: "अद्यतन तिथि",
    setAccountTitle: "👤 प्रोफ़ाइल एवं सत्र नियंत्रण",
    installAppBtn: "📲 ऐप इंस्टॉल करें",
    logoutBtn: "लॉगआउट",
    lblSetUserId: "लॉगिन आईडी",
    lblSetRole: "भूमिका",
    lblSetJurisdiction: "आवंटित कार्यक्षेत्र",
    lblSetFullName: "पूरा नाम",
    lblSetMobile: "मोबाइल नंबर",
    lblSetNewPass: "नया पासवर्ड",
    phSetNewPass: "वर्तमान पासवर्ड रखने हेतु खाली छोड़ें",
    updateProfileBtn: "प्रोफ़ाइल व पासवर्ड अपडेट करें",
    setThemeTitle: "🎨 डिस्प्ले, थीम एवं अक्षर आकार",
    lblThemeSelect: "ऐप थीम",
    optThemeSys: "डिफ़ॉल्ट फ़ोन मोड",
    optThemeLight: "उजला मोड",
    optThemeDark: "डार्क मोड",
    optThemeHc: "उच्च कंट्रास्ट मोड",
    lblFontSize: "अक्षर आकार",
    optFontSmall: "छोटा",
    optFontNormal: "सामान्य",
    optFontLarge: "बड़ा",
    setPinTitle: "🔐 फिंगरप्रिंट एवं 4-अंकों का पिन लॉक",
    lblNewPin: "4-अंकों का पिन सेट / बदलें",
    btnSavePin: "पिन सहेजें",
    btnRegBio: "👆 फिंगरप्रिंट सेट करें",
    btnClearPin: "पिन हटाएं",
    setSystemTitle: "📗 मास्टर गूगल शीट एवं फ़ोटो नीति",
    masterSheetDesc: "जिला प्रशासन एवं डेवलपर के लिए एकीकृत डेटाबेस शीट।",
    openMasterSheetBtn: "मास्टर गूगल शीट खोलें",
    changeSheetUrlLbl: "मास्टर गूगल शीट लिंक",
    saveSheetLinkBtn: "लिंक अपडेट करें",
    allowGalleryTitle: "गैलरी से जिओ-टैग फ़ोटो अपलोड अनुमति",
    allowGallerySub: "बंद: केवल लाइव कैमरा। चालू: गैलरी से जिओ-टैग फ़ोटो अपलोड संभव।",
    dirCardTitle: "📌 जिला स्तरीय समीक्षा निर्देश",
    saveDirBtn: "निर्देश सुरक्षित करें",
    usersMgmtTitle: "🛡️ यूज़र खाता प्रबंधन एवं अनुमोदन",
    deletedTabTitle: "🗑️ हटाए गए रिकॉर्ड एवं ऑडिट लॉग",
    refreshBtn: "रिफ्रेश करें",
    thDeletedAt: "हटाने का समय",
    thDeletedBy: "किसने हटाया",
    thRole: "भूमिका",
    thReportId: "रिपोर्ट आईडी",
    openPhoneCamBtn: "📷 फ़ोन कैमरा खोलें",
    snapLiveBtn: "📸 लाइव फ़ोटो लें",
    allowCamGpsBtn: "🔓 कैमरा / जीपीएस अनुमति दें"
  }
};

const I18N = FULL_I18N;

function translateDomElements() {
  const dict = FULL_I18N[currentLang] || FULL_I18N.hi;
  document.documentElement.setAttribute("lang", currentLang);
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) el.textContent = dict[key];
  });
  document.querySelectorAll("[data-i18n-ph]").forEach(el => {
    const key = el.getAttribute("data-i18n-ph");
    if (dict[key]) el.setAttribute("placeholder", dict[key]);
  });
  const langLabel = currentLang === "en" ? "🌐 हिन्दी" : "🌐 English";
  const b1 = document.getElementById("langToggleBtn");
  const b2 = document.getElementById("authLangBtn");
  if (b1) b1.textContent = langLabel;
  if (b2) b2.textContent = langLabel;
}

function toggleLanguage() {
  currentLang = currentLang === "en" ? "hi" : "en";
  localStorage.setItem("bihaan_surguja_lang", currentLang);
  localStorage.setItem("bihaan_surguja_lang_manual", "1");
  populateStaticDropdowns();
  applyLanguageUI();
}

function applyLanguageUI() {
  translateDomElements();
  if (currentUser) {
    enterPortal(true);
    if (!document.getElementById("tabEntry").classList.contains("hidden")) buildDynamicKpiForm();
    if (!document.getElementById("tabTargets").classList.contains("hidden")) loadTargetFormKpis();
  }
}

function clearAllFilters() {
  selectedGradeFilter = "ALL";
  document.getElementById("filterMonth").value = "ALL";
  document.getElementById("filterBlock").value = "ALL";
  if (document.getElementById("filterClf")) document.getElementById("filterClf").value = "ALL";
  if (document.getElementById("filterVo")) document.getElementById("filterVo").value = "ALL";
  if (document.getElementById("filterCadrePerson")) document.getElementById("filterCadrePerson").value = "ALL";
  document.getElementById("filterCadre").value = "ALL";
  renderDashboard();
}

function updateOnlinePill_() {
  const p = document.getElementById("connStatusPill");
  if (!p) return;
  if (navigator.onLine) {
    p.textContent = currentLang === "en" ? "● Online" : "● ऑनलाइन";
    p.style.color = "var(--primary)";
  } else {
    p.textContent = currentLang === "en" ? "● Offline" : "● ऑफ़लाइन";
    p.style.color = "var(--warning)";
  }
}
window.addEventListener("online", updateOnlinePill_);
window.addEventListener("offline", updateOnlinePill_);
window.addEventListener("DOMContentLoaded", updateOnlinePill_);


let kpiViewMode = localStorage.getItem("bihaan_kpi_view_mode") || (window.innerWidth <= 900 ? "cards" : "table");

function setKpiViewMode(mode) {
  kpiViewMode = mode === "cards" ? "cards" : "table";
  localStorage.setItem("bihaan_kpi_view_mode", kpiViewMode);
  applyKpiViewMode_();
}

function applyKpiViewMode_() {
  const wrap = document.querySelector(".kpi-responsive-list");
  const btnC = document.getElementById("btnViewCards");
  const btnT = document.getElementById("btnViewTable");
  if (wrap) {
    wrap.classList.toggle("force-card-mode", kpiViewMode === "cards");
    wrap.classList.toggle("force-table-mode", kpiViewMode === "table");
  }
  if (btnC) {
    btnC.style.background = kpiViewMode === "cards" ? "var(--primary)" : "transparent";
    btnC.style.color = kpiViewMode === "cards" ? "#fff" : "var(--text)";
  }
  if (btnT) {
    btnT.style.background = kpiViewMode === "table" ? "var(--primary)" : "transparent";
    btnT.style.color = kpiViewMode === "table" ? "#fff" : "var(--text)";
  }
}
window.addEventListener("DOMContentLoaded", applyKpiViewMode_);


function promptSetupPinOrBiometricOnSignin_() {
  const hasPin = !!localStorage.getItem(STORAGE_KEYS.PIN_HASH);
  const hasBio = !!localStorage.getItem(STORAGE_KEYS.WEBAUTHN_CRED);
  if (hasPin || hasBio) return;
  const ask = window.confirm(
    currentLang === "en"
      ? "Set up a 4-digit PIN for fast login & quick unlock on this device? (Click OK to go to PIN setup in Settings, or Cancel to continue)"
      : "इस डिवाइस पर त्वरित लॉगिन और लॉक खोलने के लिए 4-अंकों का PIN सेट करें? (Settings में जाने के लिए OK दबाएं)"
  );
  if (ask) {
    switchMainTab("tabSettings", document.querySelector('[data-tab="tabSettings"]'));
    const pinInp = document.getElementById("newPinInput");
    if (pinInp) {
      const det = pinInp.closest("details");
      if (det) det.open = true;
      pinInp.focus();
    }
  }
}

function openSinglePhotoPreview_(title, src) {
  const modal = document.getElementById("photoViewerModal");
  const body = document.getElementById("photoModalBody");
  const titleEl = document.getElementById("photoModalTitle");
  if (!modal || !body) return;
  if (titleEl) titleEl.textContent = title || "Photo Preview";
  if (body) { body.innerHTML = `
    <div style="grid-column: 1 / -1; text-align:center;">
      <img src="${src}" alt="${escHtml(title)}" style="max-width:100%; max-height:68vh; object-fit:contain; border-radius:10px; border:1px solid var(--border);" />
    </div>
  `;
  modal.classList.remove("hidden"); }
}

function autoResizeTextarea_(ta) {
  if (!ta) return;
  const val = String(ta.value || "").trim();
  if (!val) {
    ta.style.height = "44px";
    return;
  }
  ta.style.height = "44px";
  ta.style.height = Math.min(340, Math.max(44, ta.scrollHeight)) + "px";
}

function attachAutoExpandTextareas_() {
  document.querySelectorAll("textarea").forEach(ta => {
    ta.style.minHeight = "44px";
    ta.style.overflowY = "hidden";
    autoResizeTextarea_(ta);
    if (!ta.dataset.autoExpandBound) {
      ta.dataset.autoExpandBound = "1";
      ta.addEventListener("input", () => autoResizeTextarea_(ta));
    }
  });
}
window.addEventListener("DOMContentLoaded", () => {
  setTimeout(attachAutoExpandTextareas_, 200);
});