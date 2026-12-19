
// ==========================================
// GCSM INSTITUTE - ADMIN & STAFF PORTAL JS (PART 1)
// ==========================================

// 1. PURANA URL (Student Admissions Sheet ka Web App URL)
const ADMISSION_SHEET_URL = "https://script.google.com/macros/s/AKfycbx3HQdEQLczb9mTlP1Hi0P2Py1SwjhudHCtSP6TSioXGU9Yzp2W7K50_KJ0oxszx-Ib/exec";

// 2. NAYA URL (Nayi Password & 30-Day Subscription Sheet ka Web App URL)
const CLIENT_SHEET_URL = "https://script.google.com/macros/s/AKfycbx8VtzOB4Y_iRB79GTF8GLBF1tLZk6qbiScM9KMXZy4EnBgpcne0DaNbZYSbldlkyHEmA/exec";

let currentUserRole = null;
let loggedInCenterId = null;
let rawSheetAdmissions = [];
let admissions = [];
let clients = []; // Live Google Sheet se load hoga

let certificates = JSON.parse(localStorage.getItem("gcsm_certificates")) || [
    { roll: "GCSM202601", name: "Amit Verma", course: "Advance Diploma in Computer Application", duration: "TWELVE", speed: "38 WPM" }
];

// Helper: Aaj se 30 din baad ki date (yyyy-mm-dd)
function get30DaysLaterDate() {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split("T")[0];
}

// Helper: Kitne din bache hain
function getDaysRemaining(expiryDateStr) {
    if (!expiryDateStr) return 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exp = new Date(expiryDateStr);
    exp.setHours(0, 0, 0, 0);
    return Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
}

// ==========================================
// 3. 100% SHEET VERIFIED LOGIN + 2-ATTEMPT SECURITY LOCK
// ==========================================
const MAX_ATTEMPTS = 3;              // 1 minute mein max 3 galat attempts
const ATTEMPT_WINDOW_MS = 60 * 1000; // 1 minute (60 sec)
const BLOCK_DURATION_MS = 2 * 60 * 1000; // 2 minute block

function checkLoginLock() {
    const lockUntil = Number(localStorage.getItem("gcsm_lock_until") || 0);
    const now = Date.now();
    const btn = document.querySelector("#loginForm button[type='submit']");

    if (lockUntil > now) {
        const secLeft = Math.ceil((lockUntil - now) / 1000);
        const min = Math.floor(secLeft / 60);
        const sec = secLeft % 60;
        btn.disabled = true;
        btn.innerText = `Blocked! Try again in ${min}m ${sec}s`;
        return true;
    } else if (lockUntil !== 0) {
        localStorage.removeItem("gcsm_lock_until");
        localStorage.removeItem("gcsm_fail_times");
        btn.disabled = false;
        btn.innerHTML = `Secure Login <i class="fas fa-arrow-right"></i>`;
    }
    return false;
}

// Page load hote hi check karega ki user pehle se blocked toh nahi hai
setInterval(checkLoginLock, 1000);
window.addEventListener("DOMContentLoaded", checkLoginLock);

function recordFailedAttempt() {
    const now = Date.now();
    let fails = JSON.parse(localStorage.getItem("gcsm_fail_times") || "[]");
    // Sirf pichhle 1 minute ke andar ke failed attempts rakhein
    fails = fails.filter(t => now - t <= ATTEMPT_WINDOW_MS);
    fails.push(now);
    localStorage.setItem("gcsm_fail_times", JSON.stringify(fails));

    if (fails.length >= MAX_ATTEMPTS) {
        localStorage.setItem("gcsm_lock_until", String(now + BLOCK_DURATION_MS));
        checkLoginLock();
        alert("Security Alert: 1 minute mein 3 baar galat password dalne par login 2 minute ke liye block kar diya gaya hai!");
    } else {
        alert(`Galat User ID ya Password! (Warning: 2 aur galat attempt par 2 minute ke liye block ho jayenge)`);
    }
}

document.getElementById("loginForm").addEventListener("submit", async function (e) {
    e.preventDefault();
    if (checkLoginLock()) return;

    const selectedRole = document.getElementById("loginRole").value;
    const user = document.getElementById("loginUser").value.trim().toUpperCase();
    const pass = document.getElementById("loginPass").value.trim();
    const submitBtn = this.querySelector("button[type='submit']");

    if (CLIENT_SHEET_URL === "YOUR_NEW_CLIENT_PASSWORD_SCRIPT_URL_HERE") {
        alert("Kripya admin-script.js mein CLIENT_SHEET_URL lagayein!");
        return;
    }

    submitBtn.innerText = "Verifying Credentials...";
    submitBtn.disabled = true;

    try {
        const res = await fetch(CLIENT_SHEET_URL);
        clients = await res.json();
        const matched = clients.find(c => String(c.id || "").trim().toUpperCase() === user);

        if (!matched || matched.password !== pass) {
            recordFailedAttempt();
        } else if (selectedRole === "admin") {
            if (String(matched.status || "").toUpperCase() === "OWNER") {
                localStorage.removeItem("gcsm_fail_times");
                currentUserRole = "admin";
                loggedInCenterId = "ALL";
                clients = clients.filter(c => String(c.status || "").toUpperCase() !== "OWNER");
                startDashboard("OWNER", matched.name || "Owner");
            } else {
                alert("Is ID ko Owner (Full Access) ka adhikar nahi hai! Role mein 'Center / Staff' chunein.");
            }
        } else {
            const rowStatus = String(matched.status || "").toUpperCase();
            if (rowStatus === "OWNER") {
                alert("Yeh Owner ID hai! Kripya Role mein 'Owner / Admin' chunein.");
            } else if (rowStatus !== "ACTIVE" || getDaysRemaining(matched.expiryDate) <= 0) {
                alert(`ID (${matched.id}) ki 30 din ki validity samapt (INACTIVE) ho chuki hai! Renew karane ke liye Admin se sampark karein.`);
            } else {
                localStorage.removeItem("gcsm_fail_times");
                currentUserRole = "staff";
                loggedInCenterId = matched.id.toUpperCase();
                startDashboard(`CENTER: ${loggedInCenterId}`, matched.name);
            }
        }
    } catch (err) {
        alert("Database se connect hone mein error aaya! Internet ya Script URL check karein.");
    } finally {
        if (!checkLoginLock()) {
            submitBtn.innerHTML = `Secure Login <i class="fas fa-arrow-right"></i>`;
            submitBtn.disabled = false;
        }
    }
});


function startDashboard(badgeText, displayName) {
    document.getElementById("loginScreen").classList.add("hidden");
    document.getElementById("dashboardWrapper").classList.remove("hidden");
    document.getElementById("roleBadge").innerText = badgeText;
    document.getElementById("loggedUserName").innerText = displayName;

    applyRolePermissions();
    fetchAdmissionsFromSheet();
    if (currentUserRole === "admin") {
        renderClients();
        document.getElementById("statActiveClients").innerText = clients.filter(c => c.status === "ACTIVE").length;
    }

    // Har 2 minute mein Student Admissions auto-sync hoga
    setInterval(fetchAdmissionsFromSheet, 120000);
}


function applyRolePermissions() {
    document.querySelectorAll(".admin-only").forEach(el => {
        el.style.display = currentUserRole === "staff" ? "none" : "";
    });
}

document.getElementById("logoutBtn").addEventListener("click", () => location.reload());

// ==========================================
// 4. TAB NAVIGATION & DONO SHEETS SE DATA FETCH
// ==========================================
document.querySelectorAll(".nav-menu li").forEach(item => {
    item.addEventListener("click", function () {
        switchTab(this.getAttribute("data-tab"));
    });
});

function switchTab(tabName) {
    document.querySelectorAll(".nav-menu li").forEach(li => li.classList.remove("active"));
    document.querySelector(`.nav-menu li[data-tab="${tabName}"]`).classList.add("active");
    document.querySelectorAll(".tab-content").forEach(sec => sec.classList.remove("active"));
    document.getElementById(`tab-${tabName}`).classList.add("active");
}

async function fetchClientsFromSheet() {
    if (CLIENT_SHEET_URL === "YOUR_NEW_CLIENT_PASSWORD_SCRIPT_URL_HERE") return;
    try {
        const res = await fetch(CLIENT_SHEET_URL);
        clients = await res.json();
        renderClients();
        document.getElementById("statActiveClients").innerText = clients.filter(c => c.status === "ACTIVE").length;
    } catch (err) {
        console.error("Client Sheet Error:", err);
    }
}

async function fetchAdmissionsFromSheet() {
    if (ADMISSION_SHEET_URL === "YOUR_OLD_ADMISSION_APPS_SCRIPT_URL_HERE") {
        document.getElementById("admissionTableBody").innerHTML =
            `<tr><td colspan="7" style="color:red; text-align:center;">Kripya admin-script.js mein ADMISSION_SHEET_URL lagayein!</td></tr>`;
        return;
    }

    try {
        const res = await fetch(ADMISSION_SHEET_URL);
        const data = await res.json();
        rawSheetAdmissions = data.reverse();

        if (currentUserRole === "staff") {
            admissions = rawSheetAdmissions.filter(row => String(row.uniqueId || "").trim().toUpperCase() === loggedInCenterId);
        } else {
            admissions = [...rawSheetAdmissions];
            populateOwnerCenterDropdown();
        }

        const syncEl = document.getElementById("lastSyncTime");
        if (syncEl) syncEl.innerText = `(Last Synced: ${new Date().toLocaleTimeString()})`;

        refreshAllTables();
    } catch (error) {
        console.error("Admission Sheet Error:", error);
    }
}

function populateOwnerCenterDropdown() {
    const dropdown = document.getElementById("adminCenterFilter");
    if (!dropdown) return;
    const currentVal = dropdown.value;
    const uniqueIds = [...new Set(rawSheetAdmissions.map(r => String(r.uniqueId || "").trim().toUpperCase()).filter(Boolean))];
    
    dropdown.innerHTML = `<option value="ALL">All Centers (${rawSheetAdmissions.length})</option>`;
    uniqueIds.forEach(id => {
        dropdown.innerHTML += `<option value="${id}">${id}</option>`;
    });
    dropdown.value = uniqueIds.includes(currentVal) ? currentVal : "ALL";
}

document.getElementById("adminCenterFilter")?.addEventListener("change", function () {
    const selected = this.value;
    admissions = selected === "ALL"
        ? [...rawSheetAdmissions]
        : rawSheetAdmissions.filter(r => String(r.uniqueId || "").trim().toUpperCase() === selected);
    refreshAllTables();
});
// ==========================================
// GCSM INSTITUTE - ADMIN & STAFF PORTAL JS (PART 2A)
// ==========================================

// ==========================================
// 5. PURANI SHEET MEIN STATUS UPDATE (Column G)
// ==========================================
async function updateSheetStatus(rowNumber, newStatus) {
    try {
        await fetch(ADMISSION_SHEET_URL, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action: "updateStatus",
                rowNumber: rowNumber,
                status: newStatus
            })
        });
        alert(`Row ${rowNumber} ka status "${newStatus}" Database mein update ho gaya!`);
        setTimeout(fetchAdmissionsFromSheet, 1500);
    } catch (err) {
        alert("Status update karne mein dikkat aayi!");
    }
}

document.getElementById("searchStudent").addEventListener("input", function () {
    renderAdmissions(this.value.toLowerCase());
});

document.getElementById("syncSheetBtn").addEventListener("click", () => {
    fetchAdmissionsFromSheet();
    if (currentUserRole === "admin") fetchClientsFromSheet();
    alert("Dono Database se latest data sync ho raha hai...");
});

// ==========================================
// 6. NAYI SHEET MEIN CENTER ID, PASSWORD & +30 DAYS RENEW
// ==========================================
document.getElementById("clientForm").addEventListener("submit", async function (e) {
    e.preventDefault();
    const idVal = document.getElementById("clientCode").value.trim().toUpperCase();
    const nameVal = document.getElementById("clientCoachingName").value.trim();
    const passVal = document.getElementById("clientPassword").value.trim();
    const expDate = get30DaysLaterDate();

    try {
        await fetch(CLIENT_SHEET_URL, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action: "saveClient",
                id: idVal,
                name: nameVal,
                password: passVal,
                expiryDate: expDate
            })
        });
        this.reset();
        alert(`${idVal} Database mein save ho gaya aur agle 30 din (${expDate} tak) ke liye ACTIVE hai!`);
        setTimeout(fetchClientsFromSheet, 1500);
    } catch (err) {
        alert("Client save karne mein error aaya!");
    }
});

async function renewClient30Days(rowNumber, clientId) {
    const newExp = get30DaysLaterDate();
    try {
        await fetch(CLIENT_SHEET_URL, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action: "renewClient",
                rowNumber: rowNumber,
                expiryDate: newExp
            })
        });
        alert(`${clientId} ko agle 30 din (${newExp} tak) ke liye Renew kar diya gaya!`);
        setTimeout(fetchClientsFromSheet, 1500);
    } catch (err) {
        alert("Renew karne mein error aaya!");
    }
}

async function toggleClientStatus(rowNumber, currentStatus) {
    const nextStatus = currentStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    try {
        await fetch(CLIENT_SHEET_URL, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action: "toggleStatus",
                rowNumber: rowNumber,
                status: nextStatus
            })
        });
        setTimeout(fetchClientsFromSheet, 1500);
    } catch (err) {
        alert("Status change karne mein error aaya!");
    }
}

function copyClientLink(clientId) {
    const baseUrl = window.location.origin + window.location.pathname.replace("admin.html", "registration.html");
    const fullLink = `${baseUrl}?id=${clientId}`;
    navigator.clipboard.writeText(fullLink);
    alert("Client Registration Link Copied:\n" + fullLink);
}

// ==========================================
// 7. CERTIFICATE MANAGER & WHATSAPP HELPERS
// ==========================================
document.getElementById("certForm").addEventListener("submit", function (e) {
    e.preventDefault();
    const courseVal = document.getElementById("certCourse").value;
    let durationText = courseVal === "Advance Diploma in Computer Application" ? "TWELVE"
        : courseVal === "Diploma in Computer Application" ? "SIX"
        : courseVal === "Tally Prime" ? "THREE" : "INVALID";

    const rawSpeed = document.getElementById("certSpeed").value.trim();
    certificates.unshift({
        roll: document.getElementById("certRoll").value.trim().toUpperCase(),
        name: document.getElementById("certName").value.trim(),
        course: courseVal,
        duration: durationText,
        speed: rawSpeed ? `${rawSpeed} WPM` : "-",
        photo: document.getElementById("certPhoto").value.trim()
    });

    localStorage.setItem("gcsm_certificates", JSON.stringify(certificates));
    this.reset();
    refreshAllTables();
    alert("Certificate Record Published!");
});

function deleteCertificate(index) {
    if (currentUserRole !== "admin") return;
    if (confirm("Certificate record delete karein?")) {
        certificates.splice(index, 1);
        localStorage.setItem("gcsm_certificates", JSON.stringify(certificates));
        refreshAllTables();
    }
}
// ==========================================
// GCSM INSTITUTE - ADMIN & STAFF PORTAL JS (PART 2B)
// ==========================================

function calculateDaysPassed(dateString) {
    if (!dateString) return 0;
    const start = new Date(dateString);
    return isNaN(start.getTime()) ? 0 : Math.floor(Math.abs(new Date() - start) / (1000 * 60 * 60 * 24));
}

document.getElementById("runHeatCheckBtn").addEventListener("click", () => {
    refreshAllTables();
    alert("30-Day Fee Reminder check complete!");
});

function sendWhatsAppManual(mobile, name) {
    const cleanNum = String(mobile).replace(/\D/g, "").slice(-10);
    const msg = encodeURIComponent(`Namaste ${name}, GCSM Institute ki taraf se aapki pending course fee ka reminder hai. Kripya jald jama karein.`);
    window.open(`https://wa.me{cleanNum}?text=${msg}`, "_blank");
}

function formatSheetDate(rawDate) {
    if (!rawDate) return "-";
    const d = new Date(rawDate);
    if (isNaN(d.getTime())) return rawDate;
    return d.toLocaleDateString("en-IN") + " " + d.toLocaleTimeString("en-IN", { hour: '2-digit', minute: '2-digit' });
}

function renderAdmissions(filter = "") {
    const tbody = document.getElementById("admissionTableBody");
    tbody.innerHTML = "";
    const filtered = admissions.filter(s =>
        s.name.toLowerCase().includes(filter) ||
        s.mobile.includes(filter) ||
        s.uniqueId.toLowerCase().includes(filter) ||
        s.fatherName.toLowerCase().includes(filter)
    );

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;">Koi record nahi mila.</td></tr>`;
        return;
    }

    filtered.forEach(stu => {
        const currentStatus = stu.status || "Pending";
        tbody.innerHTML += `
            <tr>
                <td>${formatSheetDate(stu.timestamp)}</td>
                <td><b>${stu.uniqueId || "-"}</b></td>
                <td><b>${stu.name}</b></td>
                <td>${stu.fatherName || "-"}</td>
                <td>${stu.mobile}</td>
                <td>${stu.course}</td>
                <td>
                    <select onchange="updateSheetStatus(${stu.rowNumber}, this.value)" style="padding:5px 8px; border-radius:4px; border:1px solid #cbd5e1; font-weight:600;">
                        <option value="Pending" ${currentStatus === "Pending" || currentStatus === "" ? "selected" : ""}>Pending</option>
                        <option value="Approved" ${currentStatus === "Approved" ? "selected" : ""}>Approved</option>
                        <option value="Admission Done" ${currentStatus === "Admission Done" ? "selected" : ""}>Admission Done</option>
                        <option value="Rejected" ${currentStatus === "Rejected" ? "selected" : ""}>Rejected</option>
                    </select>
                </td>
            </tr>`;
    });
}

function renderCertificates() {
    const tbody = document.getElementById("certTableBody");
    tbody.innerHTML = "";
    certificates.forEach((cert, idx) => {
        const delBtn = currentUserRole === "admin" ? `<button class="btn-del" onclick="deleteCertificate(${idx})">Delete</button>` : "";
        tbody.innerHTML += `
            <tr>
                <td><b>${cert.roll}</b></td>
                <td>${cert.name}</td>
                <td>${cert.course}</td>
                <td>${cert.duration}</td>
                <td>${cert.speed}</td>
                <td class="admin-only">${delBtn}</td>
            </tr>`;
    });
}

function renderClients() {
    const tbody = document.getElementById("clientTableBody");
    tbody.innerHTML = "";
    clients.forEach(cli => {
        const daysLeft = getDaysRemaining(cli.expiryDate);
        const isActive = cli.status === "ACTIVE" && daysLeft > 0;
        tbody.innerHTML += `
            <tr>
                <td><b>${cli.id}</b></td>
                <td>${cli.name}</td>
                <td><code>${cli.password}</code></td>
                <td>${cli.expiryDate} <small>(${daysLeft > 0 ? daysLeft + ' days left' : 'Expired'})</small></td>
                <td><span class="badge ${isActive ? 'badge-active' : 'badge-heat'}">${isActive ? 'ACTIVE' : 'INACTIVE'}</span></td>
                <td><button class="btn-copy" onclick="copyClientLink('${cli.id}')"><i class="fas fa-copy"></i> Copy Link</button></td>
                <td>
                    <button class="btn-gold-sm" style="border:none; cursor:pointer;" onclick="renewClient30Days(${cli.rowNumber}, '${cli.id}')">+30 Days Renew</button>
                    <button class="btn-navy" onclick="toggleClientStatus(${cli.rowNumber}, '${cli.status}')">${isActive ? 'Deactivate' : 'Activate'}</button>
                </td>
            </tr>`;
    });
}

function renderWhatsAppTable() {
    const tbody = document.getElementById("whatsappTableBody");
    tbody.innerHTML = "";
    let heatCount = 0;

    admissions.forEach(stu => {
        const days = calculateDaysPassed(stu.timestamp);
        const isHeat = days >= 30;
        if (isHeat) heatCount++;

        tbody.innerHTML += `
            <tr>
                <td>${formatSheetDate(stu.timestamp)}</td>
                <td><b>${stu.name}</b></td>
                <td>${stu.mobile}</td>
                <td>${days} Days</td>
                <td><span class="badge ${isHeat ? 'badge-heat' : 'badge-active'}">${isHeat ? 'heat' : 'admission'}</span></td>
                <td><button class="btn-copy" onclick="sendWhatsAppManual('${stu.mobile}', '${stu.name}')"><i class="fab fa-whatsapp"></i> Send Alert</button></td>
            </tr>`;
    });

    document.getElementById("statHeatCount").innerText = heatCount;
}

function refreshAllTables() {
    renderAdmissions();
    renderCertificates();
    renderWhatsAppTable();
    applyRolePermissions();

    document.getElementById("statTotalStudents").innerText = admissions.length;
    document.getElementById("statTotalCerts").innerText = certificates.length;
    document.getElementById("statActiveClients").innerText = clients.filter(c => c.status === "ACTIVE").length;
}
