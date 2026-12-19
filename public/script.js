// --- THEME TOGGLE (LIGHT / DARK) ---
const themeToggleBtn = document.getElementById("theme-toggle");
const themeIconEl = document.getElementById("theme-icon");
const themeLabelEl = document.getElementById("theme-label");

function applyTheme(isDark) {
    document.body.classList.toggle("dark-theme", isDark);
    if (themeIconEl) themeIconEl.textContent = isDark ? "☀️" : "🌙";
    if (themeLabelEl) themeLabelEl.textContent = isDark ? "Light" : "Dark";
    localStorage.setItem("vtu_theme", isDark ? "dark" : "light");
}

if (themeToggleBtn) {
    applyTheme(localStorage.getItem("vtu_theme") === "dark");
    themeToggleBtn.addEventListener("click", () => {
        applyTheme(!document.body.classList.contains("dark-theme"));
    });
}

// --- TAB NAVIGATION & URL ROUTING (/sgpa, /cgpa, /attendance) ---
const ROUTE_TO_TAB = {
    "/": "sgpa-tab",
    "/sgpa": "sgpa-tab",
    "/cgpa": "cgpa-tab",
    "/attendance": "attendance-tab"
};

const TAB_TITLES = {
    "sgpa-tab": "SGPA Calculator | VTU Calculator",
    "cgpa-tab": "CGPA Calculator | VTU Calculator",
    "attendance-tab": "Attendance Margin | VTU Calculator"
};

const tabListEl = document.querySelector(".tabs");
const tabIndicatorEl = document.getElementById("tab-indicator");
const tabPanelsShell = document.getElementById("tab-panels-shell");
const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
let activeTabId = "sgpa-tab";
let tabTransitionToken = 0;

function positionTabIndicator(btn) {
    if (!tabIndicatorEl || !btn) return;
    tabIndicatorEl.style.width = `${btn.offsetWidth}px`;
    tabIndicatorEl.style.transform = `translateX(${btn.offsetLeft}px)`;
}

function clearPanelAnimClasses(panel) {
    if (!panel) return;
    panel.classList.remove("tab-leaving", "tab-entering-start", "tab-entering-active");
    panel.removeAttribute("inert");
}

function activateTab(tabId, pushUrl = true, animate = true) {
    const nextBtn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
    const nextPanel = document.getElementById(tabId);
    if (!nextBtn || !nextPanel) return;

    const prevBtn = document.querySelector(".tab-btn.active");
    const prevPanel = document.getElementById(activeTabId);
    const prevIdx = tabButtons.indexOf(prevBtn);
    const nextIdx = tabButtons.indexOf(nextBtn);
    const dir = nextIdx >= prevIdx ? 1 : -1;

    tabButtons.forEach((b) => {
        const isSel = b === nextBtn;
        b.classList.toggle("active", isSel);
        b.setAttribute("aria-selected", isSel ? "true" : "false");
    });

    positionTabIndicator(nextBtn);
    const navMenuLabel = document.getElementById("nav-menu-label");
    if (navMenuLabel) navMenuLabel.textContent = nextBtn.textContent.trim();
    const navMenuWrap = document.getElementById("nav-menu-wrap");
    if (navMenuWrap) {
        navMenuWrap.classList.remove("open");
        document.getElementById("nav-menu-btn")?.setAttribute("aria-expanded", "false");
    }
    document.title = TAB_TITLES[tabId] || "VTU 2022 Utility Hub";

    if (pushUrl && nextBtn.dataset.route && window.location.pathname !== nextBtn.dataset.route) {
        history.pushState({ tabId }, "", nextBtn.dataset.route);
    }

    const token = ++tabTransitionToken;
    if (!animate || !prevPanel || prevPanel === nextPanel) {
        document.querySelectorAll(".tab-content").forEach((c) => {
            clearPanelAnimClasses(c);
            c.classList.toggle("active", c === nextPanel);
        });
        if (tabPanelsShell) {
            tabPanelsShell.classList.remove("is-animating");
            tabPanelsShell.style.height = "";
        }
        activeTabId = tabId;
        return;
    }

    activeTabId = tabId;
    const startHeight = tabPanelsShell ? tabPanelsShell.getBoundingClientRect().height : 0;
    if (tabPanelsShell && startHeight > 0) {
        tabPanelsShell.style.height = `${startHeight}px`;
        tabPanelsShell.classList.add("is-animating");
    }

    document.querySelectorAll(".tab-content").forEach((c) => {
        if (c !== prevPanel) {
            clearPanelAnimClasses(c);
            c.classList.remove("active");
        }
    });

    prevPanel.style.setProperty("--tab-dir", String(dir));
    prevPanel.setAttribute("inert", "");
    prevPanel.classList.remove("tab-entering-start", "tab-entering-active");
    void prevPanel.offsetWidth;
    prevPanel.classList.add("tab-leaving");

    const exitDuration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 200 : 150;
    setTimeout(() => {
        if (token !== tabTransitionToken) return;

        clearPanelAnimClasses(prevPanel);
        prevPanel.classList.remove("active");

        nextPanel.style.setProperty("--tab-dir", String(dir));
        nextPanel.classList.add("active", "tab-entering-start");

        const targetHeight = nextPanel.scrollHeight;
        if (tabPanelsShell && targetHeight > 0) {
            requestAnimationFrame(() => {
                if (token !== tabTransitionToken) return;
                tabPanelsShell.style.height = `${targetHeight}px`;
                nextPanel.classList.add("tab-entering-active");
                nextPanel.classList.remove("tab-entering-start");
            });
        } else {
            nextPanel.classList.add("tab-entering-active");
            nextPanel.classList.remove("tab-entering-start");
        }

        setTimeout(() => {
            if (token !== tabTransitionToken) return;
            clearPanelAnimClasses(nextPanel);
            if (tabPanelsShell) {
                tabPanelsShell.classList.remove("is-animating");
                tabPanelsShell.style.height = "";
            }
        }, 460);
    }, exitDuration);
}

const navMenuWrapEl = document.getElementById("nav-menu-wrap");
const navMenuBtnEl = document.getElementById("nav-menu-btn");
if (navMenuBtnEl && navMenuWrapEl) {
    navMenuBtnEl.addEventListener("click", (e) => {
        e.stopPropagation();
        const next = !navMenuWrapEl.classList.contains("open");
        navMenuWrapEl.classList.toggle("open", next);
        navMenuBtnEl.setAttribute("aria-expanded", next ? "true" : "false");
    });
    document.addEventListener("click", (e) => {
        if (!navMenuWrapEl.contains(e.target)) {
            navMenuWrapEl.classList.remove("open");
            navMenuBtnEl.setAttribute("aria-expanded", "false");
        }
    });
}

tabButtons.forEach((btn, idx) => {
    btn.addEventListener("click", () => activateTab(btn.dataset.tab, true, true));
    btn.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            const nextIdx =
                e.key === "ArrowRight"
                    ? (idx + 1) % tabButtons.length
                    : (idx - 1 + tabButtons.length) % tabButtons.length;
            tabButtons[nextIdx].focus();
            activateTab(tabButtons[nextIdx].dataset.tab, true, true);
        }
    });
});

window.addEventListener("resize", () => {
    const currentBtn = document.querySelector(".tab-btn.active");
    if (currentBtn) positionTabIndicator(currentBtn);
});

window.addEventListener("popstate", () => {
    const path = window.location.pathname.replace(/\/+$/, "") || "/";
    activateTab(ROUTE_TO_TAB[path] || "sgpa-tab", false, true);
});

(() => {
    const path = window.location.pathname.replace(/\/+$/, "") || "/";
    const initialTab = ROUTE_TO_TAB[path] || "sgpa-tab";
    activateTab(initialTab, false, false);
    if (path === "/") {
        history.replaceState({ tabId: initialTab }, "", "/sgpa");
    }
    requestAnimationFrame(() => {
        if (tabListEl) tabListEl.classList.remove("tabs-no-anim");
    });
})();

// --- VTU 2022 SCHEME GRADING LOGIC ---
function getGradeInfo(marks) {
    if (marks >= 90) return { grade: "O", points: 10 };
    if (marks >= 80) return { grade: "A+", points: 9 };
    if (marks >= 70) return { grade: "A", points: 8 };
    if (marks >= 60) return { grade: "B+", points: 7 };
    if (marks >= 55) return { grade: "B", points: 6 };
    if (marks >= 50) return { grade: "C", points: 5 };
    if (marks >= 40) return { grade: "P", points: 4 };
    return { grade: "F", points: 0 };
}

// --- SGPA CALCULATOR ---
const subjectList = document.getElementById("subject-list");
const streamSelect = document.getElementById("stream-select");
const semesterSelect = document.getElementById("semester-select");

const defaultSubjects = getSemesterSubjects("3", "cse");

function isOrigFailed(row, origVal, hasOrig) {
    if (/^(F|A|W|X|NE)$/i.test(row.dataset.vtuResult || "")) return true;
    if (hasOrig && origVal < 40) return true;
    const origSee = parseFloat(row.dataset.see);
    if (!isNaN(origSee) && origSee > 0 && origSee < 18) return true;
    return false;
}

function getEffectiveMarks(row) {
    const origVal = parseFloat(row.querySelector(".sub-marks").value);
    const rvInput = row.querySelector(".sub-rv-marks");
    const rvVal = rvInput ? parseFloat(rvInput.value) : NaN;

    const hasOrig = !isNaN(origVal) && origVal >= 0 && origVal <= 100;
    const hasRv = !isNaN(rvVal) && rvVal >= 0 && rvVal <= 100;

    if (hasOrig && hasRv) {
        const origFailed = isOrigFailed(row, origVal, hasOrig);
        const rvPassed =
            row.dataset.rvResult === "P" ||
            (!row.dataset.rvResult && rvVal > origVal && rvVal >= 40);
        // In VTU, passing in RV/Makeup supersedes an original Fail even if total is <= original
        if (origFailed && rvPassed) return rvVal;
        return Math.max(origVal, rvVal);
    }
    if (hasRv) return rvVal;
    if (hasOrig) return origVal;
    return NaN;
}

function getEffectiveVtuCode(row) {
    const origVal = parseFloat(row.querySelector(".sub-marks").value);
    const rvInput = row.querySelector(".sub-rv-marks");
    const rvVal = rvInput ? parseFloat(rvInput.value) : NaN;
    const hasOrig = !isNaN(origVal) && origVal >= 0 && origVal <= 100;
    const hasRv = !isNaN(rvVal) && rvVal >= 0 && rvVal <= 100;
    const origFailed = isOrigFailed(row, origVal, hasOrig);

    if (hasRv) {
        if (row.dataset.rvResult) return row.dataset.rvResult;
        // Only treat manual RV entry as pass if it improved over original and is >= 40
        if (origFailed && (!hasOrig || rvVal > origVal) && rvVal >= 40) return "P";
        if (origFailed) return row.dataset.vtuResult || "F";
        if (!hasOrig || rvVal >= origVal) return "";
    }
    if (row.dataset.vtuResult) return row.dataset.vtuResult;
    if (origFailed) return "F";
    return "";
}

function formatResultStatus(code, marks) {
    const c = (code || "").toUpperCase();
    if (c === "F") return { code: "F", label: "FAIL", isPass: false };
    if (c === "A") return { code: "A", label: "ABSENT", isPass: false };
    if (c === "W") return { code: "W", label: "WITHHELD", isPass: false };
    if (c === "X" || c === "NE") return { code: c, label: "NE", isPass: false };
    if (c === "P") return { code: "P", label: "PASS", isPass: true };
    if (!isNaN(marks)) {
        return marks >= 40 ? { code: "P", label: "PASS", isPass: true } : { code: "F", label: "FAIL", isPass: false };
    }
    return null;
}

function addSubjectRow(name = "", credits = 3, marks = "", options = {}) {
    const row = document.createElement("div");
    row.className = "row";
    if (options.inferred) row.classList.add("inferred-row");
    if (options.rvMarks !== undefined && options.rvMarks !== "") row.classList.add("has-rv");
    if (options.vtuResult) row.dataset.vtuResult = options.vtuResult.toUpperCase();
    if (options.rvResult) row.dataset.rvResult = options.rvResult.toUpperCase();
    if (options.cie !== undefined && options.cie !== "") row.dataset.cie = options.cie;
    if (options.see !== undefined && options.see !== "") row.dataset.see = options.see;

    const hasCieSee = (options.cie !== undefined && options.cie !== "") || (options.see !== undefined && options.see !== "");
    const cieSeeText = hasCieSee
        ? `CIE: ${options.cie ?? "-"} • SEE: ${options.see ?? "-"}`
        : "";

    row.innerHTML = `
    <div class="sub-name-cell">
      <div class="sub-input-wrap">
        <input type="text" class="sub-name" list="vtu-code-list" placeholder="Pick or search code (e.g. BCS301)" />
        <button type="button" class="sub-picker-btn" aria-haspopup="radiogroup" aria-expanded="false" title="Choose subject from list">&#9662;</button>
      </div>
      <span class="sub-attrs ${hasCieSee ? "" : "hidden"}">${cieSeeText}</span>
    </div>
    <input type="number" class="sub-credits" min="0" max="15" step="0.5" title="${options.inferred ? "Inferred credits — verify if elective" : "Credits"}" />
    <div class="marks-cell">
      <input type="number" class="sub-marks" min="0" max="100" placeholder="0-100" />
      <input type="range" class="sub-marks-slider" min="0" max="100" value="0" aria-label="Marks slider" />
      <div class="rv-wrap">
        <input type="number" class="sub-rv-marks" min="0" max="100" placeholder="RV / Makeup" title="Revaluation or Makeup marks (best of Original &amp; RV/Makeup is used)" />
        <span class="rv-badge hidden"></span>
      </div>
    </div>
    <div class="grade-cell">
      <span class="grade-pill">-</span>
      <span class="status-pill hidden">-</span>
    </div>
    <button class="btn-remove" title="Remove">&times;</button>
  `;

    const nameInput = row.querySelector(".sub-name");
    const creditsInput = row.querySelector(".sub-credits");
    const marksInput = row.querySelector(".sub-marks");
    const marksSlider = row.querySelector(".sub-marks-slider");
    const rvInput = row.querySelector(".sub-rv-marks");
    const rvBadge = row.querySelector(".rv-badge");
    const gradePill = row.querySelector(".grade-pill");
    const statusPill = row.querySelector(".status-pill");

    nameInput.value = name;
    creditsInput.value = credits;
    marksInput.value = marks;
    rvInput.value = options.rvMarks || "";
    marksSlider.value = marks !== "" && !isNaN(parseFloat(marks)) ? marks : 0;

    const applyGradeAndStatus = () => {
        const origVal = parseFloat(marksInput.value);
        const rvVal = parseFloat(rvInput.value);
        const hasOrig = !isNaN(origVal) && origVal >= 0 && origVal <= 100;
        const hasRv = !isNaN(rvVal) && rvVal >= 0 && rvVal <= 100;
        const effective = getEffectiveMarks(row);

        if (!isNaN(effective)) {
            const vtuCode = getEffectiveVtuCode(row);
            const status = formatResultStatus(vtuCode, effective);
            const info = status && !status.isPass ? { grade: "F", points: 0 } : getGradeInfo(effective);

            gradePill.textContent = `${info.grade} (${info.points})`;
            gradePill.classList.toggle("fail", info.points === 0);
            row.dataset.grade = info.grade;

            if (status) {
                statusPill.textContent = status.label;
                statusPill.className = `status-pill ${status.isPass ? "pass" : "fail"}`;
            }
        } else {
            gradePill.textContent = "-";
            gradePill.classList.remove("fail");
            statusPill.className = "status-pill hidden";
            delete row.dataset.grade;
        }
    };

    const updateRow = (clearVtuStatus = false) => {
        if (clearVtuStatus) delete row.dataset.vtuResult;
        const origVal = parseFloat(marksInput.value);
        const rvVal = parseFloat(rvInput.value);
        const hasOrig = !isNaN(origVal) && origVal >= 0 && origVal <= 100;
        const hasRv = !isNaN(rvVal) && rvVal >= 0 && rvVal <= 100;

        row.classList.toggle("has-rv", hasRv);
        if (hasOrig) marksSlider.value = origVal;

        if (hasRv && hasOrig) {
            rvBadge.classList.remove("hidden");
            rvBadge.textContent = rvVal > origVal ? `RV +${Math.round((rvVal - origVal) * 10) / 10}` : "Orig kept";
        } else if (hasRv) {
            rvBadge.classList.remove("hidden");
            rvBadge.textContent = "RV";
        } else {
            rvBadge.classList.add("hidden");
        }

        applyGradeAndStatus();
        saveSGPAState();
        calculateSGPA(true);
    };

    marksInput.addEventListener("input", () => updateRow(true));
    rvInput.addEventListener("input", () => {
        delete row.dataset.rvResult;
        updateRow(false);
    });
    marksSlider.addEventListener("input", () => {
        marksInput.value = marksSlider.value;
        updateRow(true);
    });
    marksInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            const allMarks = Array.from(document.querySelectorAll("#subject-list .sub-marks"));
            const idx = allMarks.indexOf(marksInput);
            if (idx >= 0 && idx < allMarks.length - 1) {
                allMarks[idx + 1].focus();
                allMarks[idx + 1].select();
            } else {
                calculateSGPA(false);
            }
        }
    });

    creditsInput.addEventListener("input", () => {
        row.classList.remove("inferred-row");
        saveSGPAState();
        calculateSGPA(true);
    });
    nameInput.addEventListener("input", () => {
        const val = nameInput.value.trim();
        const catalogMatch = ALL_SUBJECTS_CATALOG.find(
            (s) => `${s.code} - ${s.name}`.toLowerCase() === val.toLowerCase() || s.code.toLowerCase() === val.toLowerCase()
        );
        if (catalogMatch) {
            nameInput.value = `${catalogMatch.code} - ${catalogMatch.name}`;
            creditsInput.value = catalogMatch.credits;
            row.classList.remove("inferred-row");
            calculateSGPA(true);
        }
        saveSGPAState();
    });

    const pickerBtn = row.querySelector(".sub-picker-btn");
    if (pickerBtn) {
        pickerBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            openSubjectRadioPopover(row, pickerBtn);
        });
    }

    row.querySelector(".btn-remove").addEventListener("click", () => {
        row.remove();
        saveSGPAState();
        calculateSGPA(true);
        renderDrawerSubjects();
    });

    subjectList.appendChild(row);
    if ((marks !== "" && !isNaN(parseFloat(marks))) || (options.rvMarks !== undefined && options.rvMarks !== "")) {
        const origVal = parseFloat(marks);
        const rvVal = parseFloat(options.rvMarks);
        const hasOrig = !isNaN(origVal) && origVal >= 0 && origVal <= 100;
        const hasRv = !isNaN(rvVal) && rvVal >= 0 && rvVal <= 100;

        if (hasRv && hasOrig) {
            rvBadge.classList.remove("hidden");
            rvBadge.textContent = rvVal > origVal ? `RV +${Math.round((rvVal - origVal) * 10) / 10}` : "Orig kept";
        } else if (hasRv) {
            rvBadge.classList.remove("hidden");
            rvBadge.textContent = "RV";
        }

        const effective = getEffectiveMarks(row);
        if (!isNaN(effective)) {
            const vtuCode = getEffectiveVtuCode(row);
            const status = formatResultStatus(vtuCode, effective);
            const info = status && !status.isPass ? { grade: "F", points: 0 } : getGradeInfo(effective);

            gradePill.textContent = `${info.grade} (${info.points})`;
            gradePill.classList.toggle("fail", info.points === 0);
            row.dataset.grade = info.grade;

            if (status) {
                statusPill.textContent = status.label;
                statusPill.className = `status-pill ${status.isPass ? "pass" : "fail"}`;
            }
        }
    }
}

let toastTimer = null;
function showToast(msg) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.add("hidden"), 2400);
}

function updateGauge(circleId, gpaValue) {
    const circle = document.getElementById(circleId);
    if (!circle) return;
    const circumference = 314.16;
    const ratio = Math.max(0, Math.min(1, gpaValue / 10));
    circle.style.strokeDashoffset = (circumference * (1 - ratio)).toFixed(2);
    circle.style.stroke =
        gpaValue >= 8.5 ? "#10b981" :
        gpaValue >= 7.0 ? "#6366f1" :
        gpaValue >= 5.5 ? "#f59e0b" : "#ef4444";
}

function saveSGPAState() {
    const data = [];
    document.querySelectorAll("#subject-list .row").forEach((row) => {
        data.push({
            name: row.querySelector(".sub-name").value,
            credits: row.querySelector(".sub-credits").value,
            marks: row.querySelector(".sub-marks").value,
            rvMarks: row.querySelector(".sub-rv-marks")?.value || "",
            cie: row.dataset.cie || "",
            see: row.dataset.see || "",
            vtuResult: row.dataset.vtuResult || "",
            rvResult: row.dataset.rvResult || ""
        });
    });
    localStorage.setItem("vtu_sgpa_rows", JSON.stringify(data));
    localStorage.setItem("vtu_stream", streamSelect.value);
    localStorage.setItem("vtu_semester", semesterSelect.value);
}

function loadSemesterPreset(semKey, streamKey, focusFirstMarks = true) {
    if (semKey === "custom") return;
    const subjects = getSemesterSubjects(semKey, streamKey);
    if (!subjects.length) return;

    subjectList.innerHTML = "";
    localStorage.removeItem("vtu_student_meta");
    renderStudentMetaBanner();
    subjects.forEach((sub) => {
        addSubjectRow(`${sub.code} - ${sub.name}`, sub.credits, "");
    });
    document.getElementById("sgpa-result").classList.add("hidden");
    saveSGPAState();

    if (focusFirstMarks) {
        const firstMarks = subjectList.querySelector(".sub-marks");
        if (firstMarks) firstMarks.focus();
    }
}

function loadSGPAState() {
    const savedStream = localStorage.getItem("vtu_stream");
    const savedSem = localStorage.getItem("vtu_semester");
    if (savedStream && VTU_STREAMS[savedStream]) streamSelect.value = savedStream;
    if (savedSem) semesterSelect.value = savedSem;

    const saved = JSON.parse(localStorage.getItem("vtu_sgpa_rows"));
    subjectList.innerHTML = "";
    const rows = saved && saved.length
        ? saved
        : defaultSubjects.map((s) => ({ name: `${s.code} - ${s.name}`, credits: s.credits, marks: "" }));

    if ((!saved || !saved.length) && semesterSelect.value === "custom") {
        semesterSelect.value = "3";
    }

    rows.forEach((item) =>
        addSubjectRow(item.name, item.credits, item.marks, {
            rvMarks: item.rvMarks || "",
            cie: item.cie || "",
            see: item.see || "",
            vtuResult: item.vtuResult || "",
            rvResult: item.rvResult || ""
        })
    );
    renderStudentMetaBanner();
    calculateSGPA(true);
}

streamSelect.addEventListener("change", () => {
    if (semesterSelect.value !== "custom") {
        loadSemesterPreset(semesterSelect.value, streamSelect.value, true);
    } else {
        saveSGPAState();
    }
});

semesterSelect.addEventListener("change", () => {
    if (semesterSelect.value !== "custom") {
        loadSemesterPreset(semesterSelect.value, streamSelect.value, true);
    } else {
        saveSGPAState();
    }
});

document.getElementById("add-subject").addEventListener("click", () => {
    addSubjectRow(`Subject ${subjectList.children.length + 1}`, 3, "");
    saveSGPAState();
});

document.getElementById("reset-sgpa").addEventListener("click", () => {
    localStorage.removeItem("vtu_sgpa_rows");
    if (semesterSelect.value !== "custom") {
        loadSemesterPreset(semesterSelect.value, streamSelect.value, false);
    } else {
        semesterSelect.value = "3";
        loadSemesterPreset("3", streamSelect.value, false);
    }
    document.getElementById("sgpa-result").classList.add("hidden");
});

function renderStudentMetaBanner() {
    const banner = document.getElementById("student-meta-banner");
    if (!banner) return;
    const meta = JSON.parse(localStorage.getItem("vtu_student_meta") || "null");
    if (!meta || (!meta.usn && !meta.name && !meta.semester)) {
        banner.classList.add("hidden");
        return;
    }
    const parts = [
        meta.name ? `<strong>${meta.name}</strong>` : null,
        meta.usn ? `<span>USN: <code>${meta.usn}</code></span>` : null,
        meta.semester ? `<span>Semester ${meta.semester}</span>` : null
    ].filter(Boolean);
    banner.innerHTML = parts.join(" &bull; ");
    banner.classList.remove("hidden");
}

function getVtuClassLabel(sgpa, failedCount) {
    if (failedCount > 0 || sgpa < 4) return "Fail / Backlog";
    if (sgpa >= 7.75) return "First Class with Distinction (FCD)";
    if (sgpa >= 6.75) return "First Class (FC)";
    if (sgpa >= 5.75) return "Second Class (SC)";
    return "Pass Class";
}

function calculateSGPA(silent = false) {
    let totalCredits = 0;
    let earnedCredits = 0;
    let weightedPoints = 0;
    let totalMarks = 0;
    let subjectCount = 0;
    let passedCount = 0;
    let failedCount = 0;
    const failedCodes = [];
    const gradeCounts = {};

    document.querySelectorAll("#subject-list .row").forEach((row) => {
        const credits = parseFloat(row.querySelector(".sub-credits").value);
        const marks = getEffectiveMarks(row);

        if (!isNaN(marks) && marks >= 0 && marks <= 100) {
            subjectCount++;
            totalMarks += marks;

            const vtuCode = getEffectiveVtuCode(row);
            const status = formatResultStatus(vtuCode, marks);
            const isPass = status ? status.isPass : marks >= 40;

            if (isPass) {
                passedCount++;
            } else {
                failedCount++;
                const codeMatch = row.querySelector(".sub-name").value.trim().match(/^([A-Z0-9]+)/i);
                if (codeMatch) failedCodes.push(codeMatch[1].toUpperCase());
            }

            const { grade, points } = isPass ? getGradeInfo(marks) : { grade: "F", points: 0 };
            gradeCounts[grade] = (gradeCounts[grade] || 0) + 1;

            if (!isNaN(credits) && credits > 0) {
                totalCredits += credits;
                if (isPass) earnedCredits += credits;
                weightedPoints += credits * points;
            }
        }
    });

    if (totalCredits === 0 && subjectCount === 0) {
        if (!silent) {
            alert("Please enter valid credits and marks (0–100) for at least one subject.");
        } else {
            document.getElementById("sgpa-result").classList.add("hidden");
        }
        return null;
    }

    const sgpa = totalCredits > 0 ? weightedPoints / totalCredits : 0;
    const percentage = sgpa * 10; // VTU 2022 Scheme conversion formula

    document.getElementById("sgpa-value").textContent = sgpa.toFixed(2);
    document.getElementById("sgpa-percent").textContent = `${percentage.toFixed(1)}%`;
    document.getElementById("sgpa-credits").textContent =
        earnedCredits !== totalCredits ? `${earnedCredits} / ${totalCredits}` : `${totalCredits}`;

    const totalMarksEl = document.getElementById("sgpa-total-marks");
    if (totalMarksEl) totalMarksEl.textContent = `${Math.round(totalMarks)} / ${subjectCount * 100}`;

    const passedEl = document.getElementById("sgpa-passed-count");
    if (passedEl) passedEl.textContent = `${passedCount} / ${subjectCount}`;

    const resultBadge = document.getElementById("sgpa-result-badge");
    if (resultBadge) {
        resultBadge.className = `badge ${failedCount === 0 ? "safe" : "danger"}`;
        resultBadge.textContent = failedCount === 0 ? "PASS" : `FAIL (${failedCount} Backlog${failedCount > 1 ? "s" : ""})`;
    }

    const classEl = document.getElementById("sgpa-class-label");
    if (classEl) classEl.textContent = getVtuClassLabel(sgpa, failedCount);

    updateGauge("sgpa-gauge-fill", sgpa);

    const breakdownEl = document.getElementById("grade-breakdown");
    if (breakdownEl) {
        const order = ["O", "A+", "A", "B+", "B", "C", "P", "F"];
        breakdownEl.innerHTML = order
            .filter((g) => gradeCounts[g])
            .map((g) => `<span class="grade-chip">${g}: ${gradeCounts[g]}</span>`)
            .join("");
    }

    const failedBanner = document.getElementById("failed-update-banner");
    const failedText = document.getElementById("failed-subjects-text");

    if (failedCount > 0) {
        const listStr = failedCodes.length ? ` (${failedCodes.join(", ")})` : "";
        const msg = `${failedCount} Failed Subject${failedCount > 1 ? "s" : ""}${listStr}`;
        if (failedBanner && failedText) {
            failedText.textContent = `${msg} — update with Revaluation / Makeup`;
            failedBanner.classList.remove("hidden");
        }
    } else {
        if (failedBanner) failedBanner.classList.add("hidden");
    }

    document.getElementById("sgpa-result").classList.remove("hidden");
    return { sgpa, totalCredits, failedCount, failedCodes };
}

// Quick What-If Fill Buttons
document.querySelectorAll(".quick-fill-bar .chip-btn[data-fill]").forEach((btn) => {
    btn.addEventListener("click", () => {
        const val = btn.dataset.fill;
        document.querySelectorAll("#subject-list .row").forEach((row) => {
            const marksInp = row.querySelector(".sub-marks");
            const rvInp = row.querySelector(".sub-rv-marks");
            marksInp.value = val;
            if (val === "" && rvInp) rvInp.value = "";
            marksInp.dispatchEvent(new Event("input"));
        });
        showToast(val === "" ? "Marks cleared" : `Filled all subjects with ${val} marks`);
    });
});

// Revaluation (RV) Marks Mode Toggle
const rvModeBtn = document.getElementById("toggle-rv-mode");
function setRvMode(enabled) {
    document.body.classList.toggle("rv-mode", enabled);
    if (rvModeBtn) rvModeBtn.classList.toggle("active", enabled);
    localStorage.setItem("vtu_rv_mode", enabled ? "1" : "0");
}
if (rvModeBtn) {
    setRvMode(localStorage.getItem("vtu_rv_mode") === "1");
    rvModeBtn.addEventListener("click", () => {
        const next = !document.body.classList.contains("rv-mode");
        setRvMode(next);
        showToast(next ? "Revaluation (RV) marks enabled" : "Revaluation (RV) input hidden");
    });
}

document.getElementById("calc-sgpa").addEventListener("click", () => {
    const res = calculateSGPA(false);
    if (res && res.failedCount > 0) {
        showFailToast(res.failedCodes, res.failedCount);
        showFailPopup(res.failedCodes, res.failedCount);
    }
});

// --- VTU RESULTS EXTRACTOR & DIRECT FETCHER (Animate UI Dialog) ---
const vtuDialogBackdrop = document.getElementById("vtu-dialog-backdrop");
const extractorBox = document.getElementById("vtu-extractor");

function openVtuDialog() {
    if (!vtuDialogBackdrop) return;
    vtuDialogBackdrop.classList.remove("hidden", "closing");
    requestAnimationFrame(() => {
        vtuDialogBackdrop.classList.add("open");
    });
    if (!examsLoaded) loadVtuExams();
    vtuUsnInput.focus();
}

function closeVtuDialog() {
    if (!vtuDialogBackdrop || vtuDialogBackdrop.classList.contains("hidden")) return;
    vtuDialogBackdrop.classList.remove("open");
    vtuDialogBackdrop.classList.add("closing");
    setTimeout(() => {
        vtuDialogBackdrop.classList.add("hidden");
        vtuDialogBackdrop.classList.remove("closing");
    }, 200);
}

document.getElementById("toggle-extractor").addEventListener("click", () => {
    if (vtuDialogBackdrop && !vtuDialogBackdrop.classList.contains("hidden")) {
        closeVtuDialog();
    } else {
        openVtuDialog();
    }
});

document.getElementById("close-extractor").addEventListener("click", closeVtuDialog);
vtuDialogBackdrop?.addEventListener("click", (e) => {
    if (e.target === vtuDialogBackdrop) closeVtuDialog();
});
const vtuRawInput = document.getElementById("vtu-raw-input");
const extractorStatus = document.getElementById("extractor-status");
const vtuExamSelect = document.getElementById("vtu-exam-select");
const vtuUsnInput = document.getElementById("vtu-usn-input");
const vtuCaptchaInput = document.getElementById("vtu-captcha-input");
const vtuCaptchaImg = document.getElementById("vtu-captcha-img");
const vtuCaptchaPlaceholder = document.getElementById("vtu-captcha-placeholder");
const vtuMergeCheckbox = document.getElementById("vtu-merge-rv");

let activeVtuSession = null; // { sessionId, token, path }
let examsLoaded = false;
let loadedExamsList = [];

document.getElementById("toggle-extractor").addEventListener("click", () => {
    extractorBox.classList.toggle("hidden");
    if (!extractorBox.classList.contains("hidden")) {
        if (!examsLoaded) {
            loadVtuExams();
        }
        vtuUsnInput.focus();
    }
});

document.getElementById("close-extractor").addEventListener("click", () => {
    extractorBox.classList.add("hidden");
});

function showExtractorStatus(message, type = "success") {
    extractorStatus.textContent = message;
    extractorStatus.className = `extractor-status ${type}`;
    extractorStatus.classList.remove("hidden");
}

function parseVtuFromHtml(htmlText) {
    const doc = new DOMParser().parseFromString(htmlText, "text/html");
    const extractedText = doc.body ? doc.body.innerText || doc.body.textContent : "";
    const rows = [];

    // VTU results page uses divTableRow or standard <tr> tables
    const rowEls = doc.querySelectorAll(".divTableRow, tr");
    rowEls.forEach((el) => {
        const cells = Array.from(el.querySelectorAll(".divTableCell, td"))
            .map((c) => c.textContent.replace(/\s+/g, " ").trim())
            .filter(Boolean);
        if (cells.length >= 4) {
            rows.push(cells.join("\t"));
        }
    });

    return rows.length > 0 ? `${extractedText}\n${rows.join("\n")}` : extractedText;
}

function parseVtuResults(rawInput) {
    let text = rawInput || "";
    if (/<html|<table|<div|<tr/i.test(text)) {
        text = parseVtuFromHtml(text);
    }

    const usnMatch = text.match(/\b([1-4][A-Z]{2}\d{2}[A-Z]{2,4}\d{3})\b/i);
    const nameMatch = text.match(/Student\s*Name\s*[:\-]?\s*([^\r\n\t]+)/i);
    const semMatch = text.match(/Semester\s*[:\-]?\s*(\d)/i);

    const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

    const subjectCodeRegex = /\b([12]\d[A-Z]{2,4}\d{2,3}[A-Z]?|B[A-Z]{2,5}\d{3}[A-Z]?)\b/i;
    const subjects = [];
    const seenCodes = new Set();

    // Strategy 1: Line-by-line (tab or multi-space separated)
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const codeMatch = line.match(subjectCodeRegex);
        if (!codeMatch) continue;

        const code = codeMatch[1].toUpperCase();
        if (seenCodes.has(code)) continue;

        // Gather current line + up to 5 subsequent lines in case VTU table copied cell-per-line
        let chunk = line;
        const numbersOnLine = (line.slice(line.indexOf(code) + code.length).match(/\b\d{1,3}\b/g) || []).map(Number);

        if (numbersOnLine.length < 3) {
            for (let j = i + 1; j < Math.min(i + 7, lines.length); j++) {
                if (subjectCodeRegex.test(lines[j])) break;
                chunk += " " + lines[j];
            }
        }

        const afterCode = chunk.slice(chunk.toUpperCase().indexOf(code) + code.length);
        // Extract trailing marks numbers (typically Internal, External, Total)
        const nums = (afterCode.match(/\b\d{1,3}\b/g) || [])
            .map(Number)
            .filter((n) => n >= 0 && n <= 100);

        if (nums.length >= 1) {
            let cie = "";
            let see = "";
            let totalMarks = nums[nums.length - 1];
            if (nums.length >= 3) {
                cie = nums[0];
                see = nums[1];
                totalMarks = nums[2];
            }

            // Extract VTU Result status (P, F, A, W, X, NE) ONLY after the marks numbers
            const numMatches = Array.from(afterCode.matchAll(/\b\d{1,3}\b/g));
            const lastNumMatch = numMatches.length ? numMatches[numMatches.length - 1] : null;
            const afterMarks = lastNumMatch
                ? afterCode.slice(lastNumMatch.index + lastNumMatch[0].length)
                : afterCode;
            const resMatch = afterMarks.match(/\b(P|F|A|W|X|NE)\b/i);
            const vtuResult = resMatch ? resMatch[1].toUpperCase() : "";

            // Extract subject name between code and first mark number
            const firstNumMatch = afterCode.match(/\b\d{1,3}\b/);
            let subName = firstNumMatch
                ? afterCode.slice(0, firstNumMatch.index)
                : afterCode;
            subName = subName.replace(/[\t|]+/g, " ").replace(/\s+/g, " ").trim();

            const creditInfo = inferCreditsForCode(code);
            seenCodes.add(code);
            subjects.push({
                code,
                name: subName || code,
                cie,
                see,
                marks: Math.min(100, Math.max(0, totalMarks)),
                vtuResult,
                credits: creditInfo.credits,
                inferred: creditInfo.inferred
            });
        }
    }

    return {
        usn: usnMatch ? usnMatch[1].toUpperCase() : null,
        studentName: nameMatch ? nameMatch[1].replace(/\s+/g, " ").trim() : null,
        semester: semMatch ? semMatch[1] : null,
        subjects
    };
}

function applyExtractedVtuResult(raw) {
    const parsed = parseVtuResults(raw);
    if (!parsed.subjects.length) {
        showExtractorStatus("Could not find VTU subject codes & marks in the response.", "error");
        return false;
    }

    const shouldMerge = vtuMergeCheckbox && vtuMergeCheckbox.checked && subjectList.children.length > 0;
    const onlyExisting = document.getElementById("vtu-only-existing")?.checked;

    if (shouldMerge) {
        setRvMode(true);
        let updatedCount = 0;
        let addedCount = 0;
        const existingRows = Array.from(document.querySelectorAll("#subject-list .row"));

        parsed.subjects.forEach((sub) => {
            const matchRow = existingRows.find((r) => {
                const text = r.querySelector(".sub-name").value.trim().toUpperCase();
                return text.startsWith(sub.code.toUpperCase());
            });

            if (matchRow) {
                const rvInp = matchRow.querySelector(".sub-rv-marks");
                if (sub.vtuResult) matchRow.dataset.rvResult = sub.vtuResult.toUpperCase();
                if (sub.cie !== "" || sub.see !== "") {
                    const attrEl = matchRow.querySelector(".sub-attrs");
                    if (attrEl) {
                        const prev = attrEl.textContent ? `${attrEl.textContent} • ` : "";
                        attrEl.textContent = `${prev}RV/MK CIE: ${sub.cie ?? "-"} • SEE: ${sub.see ?? "-"}`;
                        attrEl.classList.remove("hidden");
                    }
                }
                if (rvInp) {
                    rvInp.value = sub.marks;
                    rvInp.dispatchEvent(new Event("input"));
                    updatedCount++;
                }
            } else if (!onlyExisting) {
                const label = sub.name && sub.name !== sub.code ? `${sub.code} - ${sub.name}` : sub.code;
                addSubjectRow(label, sub.credits, "", {
                    inferred: sub.inferred,
                    rvMarks: sub.marks,
                    cie: sub.cie,
                    see: sub.see,
                    vtuResult: sub.vtuResult
                });
                addedCount++;
            }
        });

        saveSGPAState();
        calculateSGPA(false);

        const msg = `Merged RV/Makeup (${updatedCount} updated${addedCount ? `, ${addedCount} added` : ""})`;
        showExtractorStatus(parsed.usn ? `USN: ${parsed.usn} • ${msg}` : msg, "success");
        showToast("Updated SGPA with RV / Makeup marks");
        return true;
    }

    localStorage.setItem(
        "vtu_student_meta",
        JSON.stringify({
            usn: parsed.usn || "",
            name: parsed.studentName || "",
            semester: parsed.semester || ""
        })
    );
    renderStudentMetaBanner();

    subjectList.innerHTML = "";
    parsed.subjects.forEach((sub) => {
        const label = sub.name && sub.name !== sub.code ? `${sub.code} - ${sub.name}` : sub.code;
        addSubjectRow(label, sub.credits, sub.marks, {
            inferred: sub.inferred,
            cie: sub.cie,
            see: sub.see,
            vtuResult: sub.vtuResult
        });
    });

    if (parsed.semester && semesterSelect.querySelector(`option[value="${parsed.semester}"]`)) {
        semesterSelect.value = parsed.semester;
    } else {
        semesterSelect.value = "custom";
    }

    saveSGPAState();
    const sgpaRes = calculateSGPA(false);
    if (sgpaRes && sgpaRes.failedCount > 0) {
        showFailPopup(sgpaRes.failedCodes, sgpaRes.failedCount);
    }

    const inferredCount = parsed.subjects.filter((s) => s.inferred).length;
    const meta = [
        parsed.usn ? `USN: ${parsed.usn}` : null,
        parsed.semester ? `Sem ${parsed.semester}` : null,
        `${parsed.subjects.length} subjects extracted`
    ].filter(Boolean).join(" • ");

    const note = inferredCount > 0
        ? ` (${inferredCount} credit${inferredCount > 1 ? "s" : ""} auto-inferred — highlighted to verify)`
        : "";
    showExtractorStatus(`${meta}${note}`, "success");
    return true;
}

async function loadVtuExams() {
    vtuExamSelect.innerHTML = '<option value="">Loading active exams from VTU...</option>';
    showKineticLoader("Loading VTU exams...");
    try {
        const resp = await fetch(`/api/vtu/exams?t=${Date.now()}`, { cache: "no-store" });
        const data = await resp.json();
        if (!data.ok || !data.exams || !data.exams.length) {
            vtuExamSelect.innerHTML = '<option value="">Failed to load exams</option>';
            showExtractorStatus(data.error || "Could not load exams from results.vtu.ac.in.", "error");
            return;
        }

        examsLoaded = true;
        loadedExamsList = data.exams;
        vtuExamSelect.innerHTML = "";
        data.exams.forEach((ex) => {
            const opt = document.createElement("option");
            opt.value = ex.path;
            opt.textContent = ex.title;
            vtuExamSelect.appendChild(opt);
        });

        await loadVtuSession();
    } catch (err) {
        vtuExamSelect.innerHTML = '<option value="">Error loading exams</option>';
        showExtractorStatus(`Network error: ${err.message}`, "error");
    } finally {
        hideKineticLoader();
    }
}

const vtuMotionGridWrap = document.getElementById("vtu-motion-grid-wrap");
const vtuMotionGridEl = document.getElementById("vtu-motion-grid");
const vtuMotionGridLabel = document.getElementById("vtu-motion-grid-label");
const MOTION_GRID_FRAMES = [
    [[1, 1]],
    [[0, 1], [1, 0], [1, 2], [2, 1]],
    [[0, 0], [0, 2], [2, 0], [2, 2]],
    []
];
let motionGridCells = [];
let motionGridTimer = null;
let motionGridFrameIdx = 0;

if (vtuMotionGridEl) {
    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
            const cell = document.createElement("div");
            cell.className = "motion-grid-cell";
            cell.dataset.col = String(col);
            cell.dataset.row = String(row);
            cell.dataset.active = "false";
            vtuMotionGridEl.appendChild(cell);
            motionGridCells.push(cell);
        }
    }
}

function renderMotionGridFrame() {
    const activeCoords = MOTION_GRID_FRAMES[motionGridFrameIdx % MOTION_GRID_FRAMES.length];
    motionGridCells.forEach((cell) => {
        const c = Number(cell.dataset.col);
        const r = Number(cell.dataset.row);
        const isActive = activeCoords.some(([fc, fr]) => fc === c && fr === r);
        cell.dataset.active = isActive ? "true" : "false";
    });
    motionGridFrameIdx = (motionGridFrameIdx + 1) % MOTION_GRID_FRAMES.length;
}

function showKineticLoader(labelText = "Loading CAPTCHA...") {
    if (!vtuMotionGridWrap) return;
    if (vtuMotionGridLabel) vtuMotionGridLabel.textContent = labelText;
    motionGridFrameIdx = 0;
    renderMotionGridFrame();
    clearInterval(motionGridTimer);
    motionGridTimer = setInterval(() => {
        if (!document.hidden) renderMotionGridFrame();
    }, 200);
    vtuMotionGridWrap.classList.remove("hidden");
}

function hideKineticLoader() {
    clearInterval(motionGridTimer);
    motionGridTimer = null;
    if (vtuMotionGridWrap) vtuMotionGridWrap.classList.add("hidden");
}

async function loadVtuSession() {
    const examPath = vtuExamSelect.value;
    if (!examPath) return;

    const examTitle = vtuExamSelect.options[vtuExamSelect.selectedIndex]?.textContent || "";
    if (vtuMergeCheckbox) {
        const isRvOrMakeup = /rv|revaluation|makeup|summer|^sme\d+/i.test(`${examPath} ${examTitle}`);
        vtuMergeCheckbox.checked = isRvOrMakeup && subjectList.children.length > 0;
    }

    activeVtuSession = null;
    vtuCaptchaImg.classList.add("hidden");
    vtuCaptchaPlaceholder.textContent = "Loading CAPTCHA...";
    vtuCaptchaPlaceholder.classList.remove("hidden");
    vtuCaptchaInput.value = "";
    showKineticLoader("Fetching USN result...");

    try {
        const resp = await fetch(`/api/vtu/session?path=${encodeURIComponent(examPath)}`);
        const data = await resp.json();
        if (!data.ok) {
            vtuCaptchaPlaceholder.textContent = "CAPTCHA unavailable";
            showExtractorStatus(data.error || "Could not load CAPTCHA.", "error");
            return;
        }

        activeVtuSession = {
            sessionId: data.sessionId,
            token: data.token,
            cookies: data.cookies,
            path: examPath
        };
        vtuCaptchaImg.src = data.captchaDataUrl;
        vtuCaptchaImg.classList.remove("hidden");
        vtuCaptchaPlaceholder.classList.add("hidden");
    } catch (err) {
        vtuCaptchaPlaceholder.textContent = "CAPTCHA error";
        showExtractorStatus(`Failed to load CAPTCHA: ${err.message}`, "error");
    } finally {
        hideKineticLoader();
    }
}

function findPairedRvExam(currentPath) {
    if (!currentPath || /rv|revaluation|makeup/i.test(currentPath)) return null;
    const currentFolder = currentPath.split("/")[0].toLowerCase();
    const currentExam = loadedExamsList.find((e) => e.path === currentPath);
    const sessionPrefix = currentExam ? currentExam.title.split("—")[0].trim().toLowerCase() : "";

    // 1. Exact folder pattern match (e.g. MJ26cbcs -> MJ26rvcbcs, D25J26Ecbcs -> D25J26RVcbcs, JJEcbcs25 -> JJRVcbcs25)
    const normalized = currentFolder.replace(/e?cbcs/i, "");
    const folderMatch = loadedExamsList.find((e) => {
        const f = e.path.split("/")[0].toLowerCase();
        return e.path !== currentPath && /rv/i.test(f) && f.replace(/rve?cbcs|rv/gi, "") === normalized;
    });
    if (folderMatch) return folderMatch;

    // 2. Fallback: same exam session title prefix + Revaluation
    if (sessionPrefix) {
        return loadedExamsList.find(
            (e) =>
                e.path !== currentPath &&
                e.title.toLowerCase().startsWith(sessionPrefix) &&
                /rv|revaluation/i.test(e.title)
        ) || null;
    }
    return null;
}

async function fetchVtuResultDirect() {
    if (!activeVtuSession) {
        showExtractorStatus("Please select an exam and wait for the CAPTCHA to load.", "error");
        return;
    }

    const usn = vtuUsnInput.value.trim().toUpperCase();
    const captcha = vtuCaptchaInput.value.trim();
    if (!usn || !captcha) {
        showExtractorStatus("Please enter both your USN and the CAPTCHA code.", "error");
        return;
    }

    const currentPath = activeVtuSession.path;
    const fetchBtn = document.getElementById("fetch-vtu-btn");
    fetchBtn.disabled = true;
    fetchBtn.textContent = "Fetching...";
    showKineticLoader("Fetching USN result...");
    showExtractorStatus("Fetching result from results.vtu.ac.in...", "success");

    try {
        const resp = await fetch("/api/vtu/fetch", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                sessionId: activeVtuSession.sessionId,
                token: activeVtuSession.token,
                cookies: activeVtuSession.cookies,
                path: currentPath,
                usn,
                captcha
            })
        });
        const data = await resp.json();
        if (!data.ok) {
            showExtractorStatus(data.error || "Failed to fetch VTU result.", "error");
            await loadVtuSession();
            return;
        }

        const ok = applyExtractedVtuResult(data.html);
        if (!ok) {
            await loadVtuSession();
            return;
        }

        // Automatically queue the paired Revaluation (RV) portal if available
        const pairedRv = findPairedRvExam(currentPath);
        if (pairedRv) {
            vtuExamSelect.value = pairedRv.path;
            await loadVtuSession();
            if (vtuMergeCheckbox) vtuMergeCheckbox.checked = true;
            showExtractorStatus(
                `Regular result loaded! Paired Revaluation portal (${pairedRv.path.split("/")[0]}) is ready — enter the RV CAPTCHA to auto-merge RV marks.`,
                "success"
            );
            vtuCaptchaInput.focus();
        }
    } catch (err) {
        showExtractorStatus(`Error fetching result: ${err.message}`, "error");
        await loadVtuSession();
    } finally {
        hideKineticLoader();
        fetchBtn.disabled = false;
        fetchBtn.textContent = "Fetch Result";
    }
}

document.getElementById("refresh-exams-btn").addEventListener("click", loadVtuExams);
vtuExamSelect.addEventListener("change", loadVtuSession);
document.getElementById("refresh-captcha-btn").addEventListener("click", loadVtuSession);
document.getElementById("fetch-vtu-btn").addEventListener("click", fetchVtuResultDirect);
vtuCaptchaInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        e.preventDefault();
        fetchVtuResultDirect();
    }
});

async function openAutoUpdateFailedFlow(mode = "rv") {
    openVtuDialog();

    if (!examsLoaded) await loadVtuExams();
    if (vtuMergeCheckbox) vtuMergeCheckbox.checked = true;
    const onlyExistingEl = document.getElementById("vtu-only-existing");
    if (onlyExistingEl) onlyExistingEl.checked = true;

    const meta = JSON.parse(localStorage.getItem("vtu_student_meta") || "null");
    if (meta?.usn && !vtuUsnInput.value.trim()) {
        vtuUsnInput.value = meta.usn;
    }

    if (mode === "makeup") {
        // Automatically switch to the latest Makeup / Summer Examination portal (prefer Regular/CBCS over RV)
        const makeupPortal =
            loadedExamsList.find(
                (e) =>
                    /makeup|summer|sme\d+/i.test(`${e.path} ${e.title}`) &&
                    !/rv|revaluation/i.test(`${e.path} ${e.title}`)
            ) ||
            loadedExamsList.find((e) => /makeup|summer|sme\d+/i.test(`${e.path} ${e.title}`));

        if (makeupPortal) {
            vtuExamSelect.value = makeupPortal.path;
            await loadVtuSession();
            showExtractorStatus(
                `Switched to Makeup portal (${makeupPortal.path.split("/")[0]}) — enter CAPTCHA to update failed subjects.`,
                "success"
            );
        }
    } else {
        // Prefer a Revaluation portal if currently on a regular one
        const currentTitle = vtuExamSelect.options[vtuExamSelect.selectedIndex]?.textContent || "";
        const paired = findPairedRvExam(vtuExamSelect.value);
        if (paired) {
            vtuExamSelect.value = paired.path;
            await loadVtuSession();
        } else if (!/rv|revaluation/i.test(`${vtuExamSelect.value} ${currentTitle}`)) {
            const firstRv = loadedExamsList.find((e) => /rv|revaluation/i.test(`${e.path} ${e.title}`));
            if (firstRv) {
                vtuExamSelect.value = firstRv.path;
                await loadVtuSession();
            }
        }
    }

    vtuCaptchaInput.focus();
}

const failPopupBackdrop = document.getElementById("fail-popup-backdrop");

function showFailToast(failedCodes = [], failedCount = 0) {
    const viewport = document.getElementById("toast-viewport");
    if (!viewport || failedCount <= 0) return;

    const toastEl = document.createElement("div");
    toastEl.className = "aui-toast";
    toastEl.setAttribute("role", "status");
    const codesText = failedCodes.length ? ` (${failedCodes.join(", ")})` : "";
    toastEl.innerHTML = `
        <div class="aui-toast-icon" data-slot="toast-icon">&times;</div>
        <div class="aui-toast-body">
            <div class="aui-toast-title">${failedCount} Failed Subject${failedCount > 1 ? "s" : ""}</div>
            <div class="aui-toast-desc">Backlog detected${codesText}. Use RV or Makeup to update your SGPA.</div>
        </div>
        <button class="aui-toast-close" type="button" aria-label="Close">&times;</button>
        <div class="aui-toast-progress"><div class="aui-toast-progress-bar"></div></div>
    `;

    let dismissed = false;
    const dismiss = () => {
        if (dismissed) return;
        dismissed = true;
        toastEl.classList.remove("is-open");
        toastEl.classList.add("is-leaving");
        setTimeout(() => toastEl.remove(), 220);
    };

    toastEl.querySelector(".aui-toast-close").addEventListener("click", dismiss);
    toastEl.querySelector(".aui-toast-progress-bar").addEventListener("animationend", dismiss);

    viewport.appendChild(toastEl);
    requestAnimationFrame(() => toastEl.classList.add("is-open"));
}

function showFailPopup(failedCodes = [], failedCount = 0) {
    if (!failPopupBackdrop || failedCount <= 0) return;
    const titleEl = document.getElementById("fail-popup-title");
    const descEl = document.getElementById("fail-popup-desc");
    const chipsEl = document.getElementById("fail-popup-chips");

    if (titleEl) {
        titleEl.textContent = `${failedCount} Failed Subject${failedCount > 1 ? "s" : ""} Detected`;
    }
    if (descEl) {
        descEl.textContent =
            "You can automatically update these failed subjects using Revaluation (RV) or Summer/Makeup results to recalculate your final SGPA.";
    }
    if (chipsEl) {
        chipsEl.innerHTML = failedCodes
            .map((code) => `<span class="fail-code-chip">${code}</span>`)
            .join("");
    }
    failPopupBackdrop.classList.remove("hidden");
}

function closeFailPopup() {
    if (failPopupBackdrop) failPopupBackdrop.classList.add("hidden");
}

document.getElementById("close-fail-popup")?.addEventListener("click", closeFailPopup);
document.getElementById("fail-popup-dismiss")?.addEventListener("click", closeFailPopup);
failPopupBackdrop?.addEventListener("click", (e) => {
    if (e.target === failPopupBackdrop) closeFailPopup();
});
document.getElementById("fail-popup-update-btn")?.addEventListener("click", () => {
    closeFailPopup();
    openAutoUpdateFailedFlow("rv");
});
document.getElementById("fail-popup-makeup-btn")?.addEventListener("click", () => {
    closeFailPopup();
    openAutoUpdateFailedFlow("makeup");
});

document.getElementById("auto-update-failed-btn")?.addEventListener("click", () => openAutoUpdateFailedFlow("rv"));
document.getElementById("auto-update-makeup-btn")?.addEventListener("click", () => openAutoUpdateFailedFlow("makeup"));

document.getElementById("parse-vtu-btn").addEventListener("click", () => {
    const raw = vtuRawInput.value.trim();
    if (!raw) {
        showExtractorStatus("Please paste your VTU result text or upload the saved HTML file first.", "error");
        return;
    }
    applyExtractedVtuResult(raw);
});

document.getElementById("vtu-file-input").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
        vtuRawInput.value = ev.target.result;
        document.getElementById("parse-vtu-btn").click();
    };
    reader.readAsText(file);
});

document.getElementById("load-sample-vtu").addEventListener("click", () => {
    vtuRawInput.value = `University Seat Number : 1XX22CS042
Student Name : SAMPLE STUDENT
Semester : 4
Subject Code\tSubject Name\tInternal Marks\tExternal Marks\tTotal\tResult
BCS401\tANALYSIS & DESIGN OF ALGORITHMS\t46\t42\t88\tP
BCS402\tMICROCONTROLLERS\t44\t39\t83\tP
BCS403\tDATABASE MANAGEMENT SYSTEMS\t48\t44\t92\tP
BCSL404\tANALYSIS & DESIGN OF ALGORITHMS LAB\t47\t45\t92\tP
BCS405A\tDISCRETE MATHEMATICAL STRUCTURES\t42\t36\t78\tP
BBOC407\tBIOLOGY FOR ENGINEERS\t45\t41\t86\tP
BUHK408\tUNIVERSAL HUMAN VALUES COURSE\t48\t40\t88\tP
BCS456A\tLATEX\t49\t46\t95\tP`;
    document.getElementById("parse-vtu-btn").click();
});

// Save calculated SGPA to CGPA Tab
document.getElementById("save-to-cgpa").addEventListener("click", () => {
    const res = calculateSGPA(false);
    if (!res) return;

    const semVal = semesterSelect.value;
    let semLabel = `Semester ${semesterList.children.length + 1}`;
    if (semVal.startsWith("1-")) semLabel = "Semester 1";
    else if (semVal.startsWith("2-")) semLabel = "Semester 2";
    else if (/^\d+$/.test(semVal)) semLabel = `Semester ${semVal}`;

    let updated = false;
    document.querySelectorAll("#semester-list .cgpa-row").forEach((row) => {
        if (row.querySelector(".sem-name").value.trim().toLowerCase() === semLabel.toLowerCase()) {
            row.querySelector(".sem-sgpa").value = res.sgpa.toFixed(2);
            row.querySelector(".sem-credits").value = res.totalCredits;
            updated = true;
        }
    });

    if (!updated) {
        addSemesterRow(semLabel, res.sgpa.toFixed(2), res.totalCredits);
    }

    // Switch to CGPA tab & calculate
    document.querySelector('.tab-btn[data-tab="cgpa-tab"]').click();
    document.getElementById("calc-cgpa").click();
    showToast(`Saved ${semLabel} (${res.sgpa.toFixed(2)} SGPA) to CGPA`);
});

// --- CGPA CALCULATOR ---
const semesterList = document.getElementById("semester-list");

function addSemesterRow(semLabel = "", sgpa = "", credits = 20) {
    const row = document.createElement("div");
    row.className = "cgpa-row";
    row.innerHTML = `
    <input type="text" class="sem-name" value="${semLabel}" />
    <input type="number" class="sem-sgpa" min="0" max="10" step="0.01" placeholder="e.g., 8.45" value="${sgpa}" />
    <input type="number" class="sem-credits" min="1" max="30" value="${credits}" />
    <button class="btn-remove" title="Remove">&times;</button>
  `;

    row.querySelector(".btn-remove").addEventListener("click", () => row.remove());
    semesterList.appendChild(row);
}

function initCGPA() {
    semesterList.innerHTML = "";
    addSemesterRow("Semester 1", "", 20);
    addSemesterRow("Semester 2", "", 20);
}

document.getElementById("add-semester").addEventListener("click", () => {
    addSemesterRow(`Semester ${semesterList.children.length + 1}`, "", 20);
});

document.getElementById("reset-cgpa").addEventListener("click", () => {
    initCGPA();
    document.getElementById("cgpa-result").classList.add("hidden");
});

document.getElementById("calc-cgpa").addEventListener("click", () => {
    let totalCredits = 0;
    let weightedSGPA = 0;

    document.querySelectorAll("#semester-list .cgpa-row").forEach((row) => {
        const sgpa = parseFloat(row.querySelector(".sem-sgpa").value);
        const credits = parseFloat(row.querySelector(".sem-credits").value);

        if (!isNaN(sgpa) && sgpa >= 0 && sgpa <= 10 && !isNaN(credits) && credits > 0) {
            totalCredits += credits;
            weightedSGPA += sgpa * credits;
        }
    });

    if (totalCredits === 0) {
        alert("Enter valid SGPA (0–10) and credits for at least one semester.");
        return;
    }

    const cgpa = weightedSGPA / totalCredits;
    const percentage = cgpa * 10;

    document.getElementById("cgpa-value").textContent = cgpa.toFixed(2);
    document.getElementById("cgpa-percent").textContent = `${percentage.toFixed(1)}%`;
    document.getElementById("cgpa-credits").textContent = totalCredits;
    updateGauge("cgpa-gauge-fill", cgpa);
    document.getElementById("cgpa-result").classList.remove("hidden");
});

// --- ATTENDANCE MARGIN CALCULATOR ---
function getMarginMessage(attended, total, targetRatio, label) {
    const currentRatio = attended / total;
    if (currentRatio >= targetRatio) {
        const canBunk = Math.floor(attended / targetRatio - total);
        return canBunk > 0
            ? `✅ <strong>${label}:</strong> You can safely skip <strong>${canBunk}</strong> upcoming ${canBunk === 1 ? "class" : "classes"}.`
            : `⚠️ <strong>${label}:</strong> Right on the edge—you cannot skip the next class.`;
    } else {
        const mustAttend = Math.ceil((targetRatio * total - attended) / (1 - targetRatio));
        return `🚨 <strong>${label}:</strong> You must attend <strong>${mustAttend}</strong> consecutive ${mustAttend === 1 ? "class" : "classes"} to recover.`;
    }
}

function evaluateAttendance(silent = false) {
    const attended = parseInt(document.getElementById("classes-attended").value, 10);
    const total = parseInt(document.getElementById("classes-total").value, 10);

    if (isNaN(attended) || isNaN(total) || total <= 0 || attended < 0) {
        if (!silent) alert("Please enter valid positive numbers for classes.");
        return;
    }

    if (attended > total) {
        if (!silent) alert("Attended classes cannot be greater than total classes conducted.");
        return;
    }

    const percent = (attended / total) * 100;
    const badge = document.getElementById("att-badge");
    const barFill = document.getElementById("att-bar-fill");

    document.getElementById("current-att-percent").textContent = `${percent.toFixed(1)}%`;

    badge.className = "badge";
    if (percent >= 85) {
        badge.classList.add("safe");
        badge.textContent = "Safe (85%+)";
        if (barFill) barFill.style.background = "var(--green)";
    } else if (percent >= 75) {
        badge.classList.add("warn");
        badge.textContent = "Condonation Zone (75–84%)";
        if (barFill) barFill.style.background = "var(--amber)";
    } else {
        badge.classList.add("danger");
        badge.textContent = "Shortage (<75%)";
        if (barFill) barFill.style.background = "var(--red)";
    }

    if (barFill) barFill.style.width = `${Math.min(100, percent).toFixed(1)}%`;

    document.getElementById("margin-85").innerHTML = getMarginMessage(attended, total, 0.85, "85% VTU Standard");
    document.getElementById("margin-75").innerHTML = getMarginMessage(attended, total, 0.75, "75% Medical Minimum");
    document.getElementById("attendance-result").classList.remove("hidden");
}

document.getElementById("calc-attendance").addEventListener("click", () => evaluateAttendance(false));
document.getElementById("classes-attended").addEventListener("input", () => evaluateAttendance(true));
document.getElementById("classes-total").addEventListener("input", () => evaluateAttendance(true));

document.getElementById("att-plus-attended").addEventListener("click", () => {
    const attEl = document.getElementById("classes-attended");
    const totEl = document.getElementById("classes-total");
    attEl.value = (parseInt(attEl.value, 10) || 0) + 1;
    totEl.value = (parseInt(totEl.value, 10) || 0) + 1;
    evaluateAttendance(false);
});

document.getElementById("att-plus-missed").addEventListener("click", () => {
    const attEl = document.getElementById("classes-attended");
    const totEl = document.getElementById("classes-total");
    if (attEl.value === "") attEl.value = 0;
    totEl.value = (parseInt(totEl.value, 10) || 0) + 1;
    evaluateAttendance(false);
});

// Initialize on load
loadSGPAState();
initCGPA();

// --- SLIDE-IN SUBJECT PICKER BY CODE ---
const ALL_SUBJECTS_CATALOG = getAllVtuSubjects();
const vtuCodeDatalist = document.getElementById("vtu-code-list");
const subjectDrawer = document.getElementById("subject-drawer");
const drawerBackdrop = document.getElementById("drawer-backdrop");
const drawerSearch = document.getElementById("drawer-search");
const drawerSubjectList = document.getElementById("drawer-subject-list");
let activeDrawerSem = "all";

// Populate datalist for inline code autocomplete
ALL_SUBJECTS_CATALOG.forEach((sub) => {
    const opt = document.createElement("option");
    opt.value = `${sub.code} - ${sub.name}`;
    opt.label = `${sub.credits} credits • ${sub.sem}`;
    vtuCodeDatalist.appendChild(opt);
});

function getCurrentSubjectCodes() {
    const codes = new Set();
    document.querySelectorAll("#subject-list .sub-name").forEach((inp) => {
        const m = inp.value.trim().match(/^([A-Z0-9]+)/i);
        if (m) codes.add(m[1].toUpperCase());
    });
    return codes;
}

function renderDrawerSubjects() {
    if (!drawerSubjectList) return;
    const query = (drawerSearch.value || "").trim().toLowerCase();
    const existingCodes = getCurrentSubjectCodes();

    const filtered = ALL_SUBJECTS_CATALOG.filter((sub) => {
        const matchesSem = activeDrawerSem === "all" || sub.sem.startsWith(activeDrawerSem);
        const matchesQuery =
            !query ||
            sub.code.toLowerCase().includes(query) ||
            sub.name.toLowerCase().includes(query);
        return matchesSem && matchesQuery;
    });

    drawerSubjectList.innerHTML = "";
    if (!filtered.length) {
        drawerSubjectList.innerHTML = '<p class="drawer-empty">No matching subject codes found.</p>';
        return;
    }

    filtered.forEach((sub) => {
        const isAdded = existingCodes.has(sub.code.toUpperCase());
        const item = document.createElement("div");
        item.className = "drawer-item";
        item.innerHTML = `
            <div class="drawer-item-info">
                <div class="drawer-item-top">
                    <span class="code-badge">${sub.code}</span>
                    <span class="meta-badge">${sub.credits} Cr &bull; ${sub.sem}</span>
                </div>
                <div class="drawer-item-name"></div>
            </div>
            <button class="${isAdded ? "btn-secondary small added" : "btn-primary small"}" type="button">
                ${isAdded ? "Added ✓" : "+ Add"}
            </button>
        `;
        item.querySelector(".drawer-item-name").textContent = sub.name;
        const btn = item.querySelector("button");

        btn.addEventListener("click", () => {
            addSubjectRow(`${sub.code} - ${sub.name}`, sub.credits, "");
            saveSGPAState();
            renderDrawerSubjects();
            showToast(`Added ${sub.code}`);
            const lastMarks = subjectList.lastElementChild?.querySelector(".sub-marks");
            if (lastMarks) lastMarks.focus();
        });

        drawerSubjectList.appendChild(item);
    });
}

function openSubjectDrawer() {
    renderDrawerSubjects();
    subjectDrawer.classList.add("open");
    subjectDrawer.setAttribute("aria-hidden", "false");
    drawerBackdrop.classList.remove("hidden");
    drawerSearch.focus();
}

function closeSubjectDrawer() {
    subjectDrawer.classList.remove("open");
    subjectDrawer.setAttribute("aria-hidden", "true");
    drawerBackdrop.classList.add("hidden");
}

document.getElementById("open-subject-drawer").addEventListener("click", openSubjectDrawer);
document.getElementById("close-subject-drawer").addEventListener("click", closeSubjectDrawer);
drawerBackdrop.addEventListener("click", closeSubjectDrawer);
drawerSearch.addEventListener("input", renderDrawerSubjects);

document.querySelectorAll("#drawer-filters .filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
        document.querySelectorAll("#drawer-filters .filter-chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        activeDrawerSem = chip.dataset.sem;
        renderDrawerSubjects();
    });
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        if (vtuDialogBackdrop && !vtuDialogBackdrop.classList.contains("hidden")) closeVtuDialog();
        if (subjectDrawer.classList.contains("open")) closeSubjectDrawer();
        if (failPopupBackdrop && !failPopupBackdrop.classList.contains("hidden")) closeFailPopup();
    }
});

// --- ANIMATE UI STYLE SELECT ENHANCEMENT ---
function enhanceSelect(selectEl) {
    if (!selectEl || selectEl.dataset.auiEnhanced === "1") return;
    selectEl.dataset.auiEnhanced = "1";

    const wrapper = document.createElement("div");
    wrapper.className = "aui-select";
    selectEl.parentNode.insertBefore(wrapper, selectEl);
    wrapper.appendChild(selectEl);
    selectEl.classList.add("aui-select-native");

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "aui-select-trigger";
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");

    const valueSpan = document.createElement("span");
    valueSpan.className = "aui-select-value";
    const chevron = document.createElement("span");
    chevron.className = "aui-select-chevron";
    chevron.textContent = "▾";
    trigger.append(valueSpan, chevron);

    const popover = document.createElement("div");
    popover.className = "aui-select-popover";
    const listbox = document.createElement("div");
    listbox.className = "aui-listbox";
    listbox.setAttribute("role", "listbox");
    const highlight = document.createElement("div");
    highlight.className = "aui-highlight";
    listbox.appendChild(highlight);
    popover.appendChild(listbox);
    wrapper.append(trigger, popover);

    let optionEls = [];
    let focusedIdx = -1;

    function moveHighlight(idx) {
        if (idx < 0 || idx >= optionEls.length) {
            highlight.style.opacity = "0";
            return;
        }
        focusedIdx = idx;
        const optEl = optionEls[idx];
        highlight.style.height = `${optEl.offsetHeight}px`;
        highlight.style.transform = `translateY(${optEl.offsetTop}px)`;
        highlight.style.opacity = "1";
    }

    function syncOptions() {
        optionEls.forEach((el) => el.remove());
        optionEls = [];
        const opts = Array.from(selectEl.options);
        const total = opts.length || 1;
        const stepMs = total > 10 ? 33 * Math.sqrt(10 / total) : 33;

        opts.forEach((opt, i) => {
            const item = document.createElement("div");
            item.className = "aui-option";
            item.setAttribute("role", "option");
            item.dataset.value = opt.value;
            item.setAttribute("aria-selected", opt.selected ? "true" : "false");
            item.style.transitionDelay = `${Math.round(i * stepMs)}ms`;

            const textSpan = document.createElement("span");
            textSpan.textContent = opt.textContent;
            const check = document.createElement("span");
            check.className = "aui-check";
            check.textContent = "✓";
            item.append(textSpan, check);

            item.addEventListener("mouseenter", () => moveHighlight(i));
            item.addEventListener("click", () => selectIndex(i));

            listbox.appendChild(item);
            optionEls.push(item);
        });

        const selOpt = selectEl.options[selectEl.selectedIndex];
        valueSpan.textContent = selOpt ? selOpt.textContent : "Select...";
    }

    function selectIndex(idx) {
        const opt = selectEl.options[idx];
        if (!opt) return;
        const changed = selectEl.selectedIndex !== idx;
        selectEl.selectedIndex = idx;

        optionEls.forEach((el, i) => el.setAttribute("aria-selected", i === idx ? "true" : "false"));
        if (changed) {
            valueSpan.classList.add("is-changing");
            setTimeout(() => {
                valueSpan.textContent = opt.textContent;
                valueSpan.classList.remove("is-changing");
            }, 120);
            selectEl.dispatchEvent(new Event("change", { bubbles: true }));
        }
        setTimeout(() => close(), 140);
    }

    function open() {
        document.querySelectorAll(".aui-select.open").forEach((el) => {
            if (el !== wrapper) el.classList.remove("open");
        });
        wrapper.classList.add("open");
        trigger.setAttribute("aria-expanded", "true");
        const selIdx = Math.max(0, selectEl.selectedIndex);
        requestAnimationFrame(() => moveHighlight(selIdx));
    }

    function close() {
        wrapper.classList.remove("open");
        trigger.setAttribute("aria-expanded", "false");
    }

    trigger.addEventListener("click", (e) => {
        e.stopPropagation();
        wrapper.classList.contains("open") ? close() : open();
    });

    trigger.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (!wrapper.classList.contains("open")) {
                open();
                return;
            }
            const next = e.key === "ArrowDown"
                ? Math.min(optionEls.length - 1, focusedIdx + 1)
                : Math.max(0, focusedIdx - 1);
            moveHighlight(next);
            optionEls[next]?.scrollIntoView({ block: "nearest" });
        } else if (e.key === "Enter" && wrapper.classList.contains("open")) {
            e.preventDefault();
            if (focusedIdx >= 0) selectIndex(focusedIdx);
        } else if (e.key === "Escape" && wrapper.classList.contains("open")) {
            e.preventDefault();
            close();
        }
    });

    document.addEventListener("click", (e) => {
        if (!wrapper.contains(e.target)) close();
    });

    const observer = new MutationObserver(syncOptions);
    observer.observe(selectEl, { childList: true });
    selectEl.addEventListener("change", () => {
        const selOpt = selectEl.options[selectEl.selectedIndex];
        if (selOpt) valueSpan.textContent = selOpt.textContent;
        optionEls.forEach((el, i) => el.setAttribute("aria-selected", i === selectEl.selectedIndex ? "true" : "false"));
    });

    syncOptions();
}

["stream-select", "semester-select", "vtu-exam-select"].forEach((id) => {
    enhanceSelect(document.getElementById(id));
});

// --- SUBJECT DOWNWARD ARROW RADIO GROUP POPOVER ---
const radioPopover = document.createElement("div");
radioPopover.className = "radio-popover";
radioPopover.innerHTML = `
    <input type="text" class="radio-popover-search" placeholder="Search all VTU subjects..." autocomplete="off" />
    <div class="radio-group-list" role="radiogroup" aria-label="All VTU Subjects"></div>
`;
document.body.appendChild(radioPopover);

const radioSearchInput = radioPopover.querySelector(".radio-popover-search");
const radioGroupList = radioPopover.querySelector(".radio-group-list");
const radioHighlight = document.createElement("div");
radioHighlight.className = "radio-highlight";
radioGroupList.appendChild(radioHighlight);

let activeRadioRow = null;
let activeRadioBtn = null;
let radioItemEls = [];
let radioFocusedIdx = -1;

function moveRadioHighlight(idx) {
    if (idx < 0 || idx >= radioItemEls.length) {
        radioHighlight.style.opacity = "0";
        return;
    }
    radioFocusedIdx = idx;
    const el = radioItemEls[idx];
    radioHighlight.style.height = `${el.offsetHeight}px`;
    radioHighlight.style.transform = `translateY(${el.offsetTop}px)`;
    radioHighlight.style.opacity = "1";
}

function closeSubjectRadioPopover() {
    radioPopover.classList.remove("open");
    if (activeRadioBtn) activeRadioBtn.setAttribute("aria-expanded", "false");
    activeRadioRow = null;
    activeRadioBtn = null;
}

function renderSubjectRadioItems() {
    if (!activeRadioRow) return;
    const query = (radioSearchInput.value || "").trim().toLowerCase();
    const currentText = activeRadioRow.querySelector(".sub-name").value.trim().toLowerCase();

    const matches = ALL_SUBJECTS_CATALOG.filter(
        (s) => !query || s.code.toLowerCase().includes(query) || s.name.toLowerCase().includes(query)
    );

    radioItemEls.forEach((el) => el.remove());
    radioItemEls = [];
    radioFocusedIdx = -1;
    radioHighlight.style.opacity = "0";

    const total = matches.length || 1;
    const stepMs = total > 10 ? 33 * Math.sqrt(10 / total) : 33;

    matches.forEach((sub, i) => {
        const fullLabel = `${sub.code} - ${sub.name}`;
        const isSelected = currentText.startsWith(sub.code.toLowerCase());
        const item = document.createElement("button");
        item.type = "button";
        item.className = "aui-radio-item";
        item.setAttribute("role", "radio");
        item.setAttribute("aria-checked", isSelected ? "true" : "false");
        item.style.transitionDelay = `${Math.round(i * stepMs)}ms`;
        item.innerHTML = `
            <svg class="aui-menu-check" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3.5 8.5L6.5 11.5L12.5 4.5" />
            </svg>
            <span class="aui-radio-text">${fullLabel}</span>
            <span class="aui-radio-credits">${sub.credits} Cr</span>
        `;

        item.addEventListener("mouseenter", () => moveRadioHighlight(i));
        item.addEventListener("click", () => {
            if (!activeRadioRow) return;
            radioItemEls.forEach((el) => el.setAttribute("aria-checked", "false"));
            item.setAttribute("aria-checked", "true");

            const nameInp = activeRadioRow.querySelector(".sub-name");
            const credInp = activeRadioRow.querySelector(".sub-credits");
            nameInp.value = fullLabel;
            credInp.value = sub.credits;
            activeRadioRow.classList.remove("inferred-row");
            saveSGPAState();
            calculateSGPA(true);

            setTimeout(closeSubjectRadioPopover, 250);
        });

        radioGroupList.appendChild(item);
        radioItemEls.push(item);
        if (isSelected) radioFocusedIdx = i;
    });

    if (radioFocusedIdx >= 0) {
        requestAnimationFrame(() => moveRadioHighlight(radioFocusedIdx));
    }
}

function openSubjectRadioPopover(row, btn) {
    if (activeRadioBtn === btn && radioPopover.classList.contains("open")) {
        closeSubjectRadioPopover();
        return;
    }
    if (activeRadioBtn) activeRadioBtn.setAttribute("aria-expanded", "false");
    activeRadioRow = row;
    activeRadioBtn = btn;
    btn.setAttribute("aria-expanded", "true");

    const rect = btn.getBoundingClientRect();
    const top = Math.min(window.innerHeight - 305, rect.bottom + 6);
    const left = Math.max(12, Math.min(window.innerWidth - 372, rect.left - 220));
    radioPopover.style.top = `${top}px`;
    radioPopover.style.left = `${left}px`;

    const codeMatch = row.querySelector(".sub-name").value.trim().match(/^([A-Z]{2,5}\d{3})/i);
    radioSearchInput.value = codeMatch ? codeMatch[1].toUpperCase() : "";
    renderSubjectRadioItems();
    radioPopover.classList.add("open");
    radioSearchInput.focus();
    radioSearchInput.select();
}

radioSearchInput.addEventListener("input", renderSubjectRadioItems);
document.addEventListener("click", (e) => {
    if (radioPopover.classList.contains("open") && !radioPopover.contains(e.target) && e.target !== activeRadioBtn) {
        closeSubjectRadioPopover();
    }
});
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && radioPopover.classList.contains("open")) {
        closeSubjectRadioPopover();
    }
});