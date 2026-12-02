// ================= INITIAL STATE & SEED DATA =================
const DEFAULT_USERS = [
  { name: "Admin Manager", email: "admin@fixit.in", password: "1234", role: "Admin" },
  { name: "Rajesh Verma", email: "tech@fixit.in", password: "1234", role: "Technician" },
  { name: "Aarav Sharma", email: "user@fixit.in", password: "1234", role: "Customer" }
];

const DEFAULT_REQUESTS = [
  { id: "REQ-1001", appliance: "Split AC", issue: "Gas refill needed & cooling coil cleaning",
    customerName: "Aarav Sharma", customerEmail: "user@fixit.in", address: "Sector 17, Chandigarh, Punjab",
    technician: "Rajesh Verma", cost: 1499, status: "Completed", paid: false },
  { id: "REQ-1002", appliance: "Washing Machine", issue: "Drum not spinning during rinse cycle",
    customerName: "Priya Nair", customerEmail: "priya@example.in", address: "Model Town, Ludhiana, Punjab",
    technician: "Rajesh Verma", cost: 899, status: "In Progress", paid: false },
  { id: "REQ-1003", appliance: "Refrigerator", issue: "Freezer frosting excessively",
    customerName: "Aarav Sharma", customerEmail: "user@fixit.in", address: "Ranjit Avenue, Amritsar, Punjab",
    technician: "Unassigned", cost: 650, status: "Pending", paid: false }
];

const PRICES = {
  "Split AC": 1299, "Washing Machine": 799, "Refrigerator": 650,
  "Microwave": 499, "Television": 799, "Water Purifier": 399
};
const STATUS_FLOW = ["Pending", "In Progress", "Completed"];
const RAZORPAY_KEY = ""; // paste your Razorpay TEST key (rzp_test_...) here; empty = demo payment

// FIX: JSON.parse on corrupted storage used to crash the whole page
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; }
}

let users = load("fixit_users", DEFAULT_USERS);
let requests = load("fixit_requests", DEFAULT_REQUESTS);
let currentUser = load("fixit_current_user", null);

// FIX: user-typed text was inserted into innerHTML unescaped (XSS)
function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// ================= INITIALIZATION =================
window.addEventListener("DOMContentLoaded", () => {
  saveToStorage();
  const newBtn = document.getElementById("btn-new-request");
  if (newBtn) newBtn.addEventListener("click", () => openRequestModal());
  ["search-input", "status-filter"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("input", renderRequests);
  });
  if (currentUser) showDashboard();
});

function saveToStorage() {
  localStorage.setItem("fixit_users", JSON.stringify(users));
  localStorage.setItem("fixit_requests", JSON.stringify(requests));
  if (currentUser) localStorage.setItem("fixit_current_user", JSON.stringify(currentUser));
  else localStorage.removeItem("fixit_current_user");
}

// ================= NOTIFICATIONS (TOAST) =================
function showToast(message) {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

// ================= AUTHENTICATION & ROLES =================
function switchAuthTab(tab) {
  document.getElementById("tab-login").classList.toggle("active", tab === "login");
  document.getElementById("tab-register").classList.toggle("active", tab === "register");
  document.getElementById("login-form").classList.toggle("hidden", tab !== "login");
  document.getElementById("register-form").classList.toggle("hidden", tab !== "register");
}

function fillDemo(email, pass) {
  document.getElementById("login-email").value = email;
  document.getElementById("login-password").value = pass;
  showToast(`Filled ${email} credentials!`);
}

function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById("login-email").value.trim().toLowerCase();
  const password = document.getElementById("login-password").value;
  const found = users.find(u => u.email.toLowerCase() === email && u.password === password);
  if (!found) { showToast("❌ Invalid email or password!"); return; }
  currentUser = found;
  saveToStorage();
  showToast(`👋 Welcome back, ${currentUser.name}!`);
  showDashboard();
}

function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById("reg-name").value.trim();
  const email = document.getElementById("reg-email").value.trim().toLowerCase();
  const role = document.getElementById("reg-role").value;
  const password = document.getElementById("reg-password").value;

  // FIX: anyone could self-register as Admin
  if (role === "Admin") { showToast("⚠️ Admin accounts cannot be self-registered."); return; }
  if (name.length < 2) { showToast("⚠️ Enter your full name."); return; }
  if (password.length < 4) { showToast("⚠️ Password must be at least 4 characters."); return; }
  if (users.some(u => u.email.toLowerCase() === email)) { showToast("⚠️ Email already registered!"); return; }

  const newUser = { name, email, password, role };
  users.push(newUser);
  currentUser = newUser;
  saveToStorage();
  showToast(`🎉 Account created as ${role}!`);
  showDashboard();
}

function handleLogout() {
  currentUser = null;
  saveToStorage();
  document.getElementById("app-view").classList.add("hidden");
  document.getElementById("auth-view").classList.remove("hidden");
  showToast("Logged out successfully.");
}

// ================= DASHBOARD & ROLE ACCESS =================
function showDashboard() {
  document.getElementById("auth-view").classList.add("hidden");
  document.getElementById("app-view").classList.remove("hidden");
  document.getElementById("welcome-text").textContent = `Hello, ${currentUser.name}`;
  document.getElementById("role-badge").textContent = currentUser.role;
  document.getElementById("btn-new-request").classList.toggle("hidden", currentUser.role === "Technician");
  renderRequests();
}

function getVisibleRequests() {
  if (!currentUser) return [];
  if (currentUser.role === "Admin") return requests;
  if (currentUser.role === "Technician") {
    return requests.filter(r => r.technician.toLowerCase() === currentUser.name.toLowerCase() || r.technician === "Unassigned");
  }
  return requests.filter(r => r.customerEmail.toLowerCase() === currentUser.email.toLowerCase());
}

function updateStats(list) {
  document.getElementById("stat-total").textContent = list.length;
  document.getElementById("stat-active").textContent = list.filter(r => r.status !== "Completed").length;
  document.getElementById("stat-completed").textContent = list.filter(r => r.status === "Completed").length;
  const revenue = list.filter(r => r.paid).reduce((sum, r) => sum + Number(r.cost), 0);
  document.getElementById("stat-revenue").textContent = `₹${revenue.toLocaleString("en-IN")}`;
}

function renderRequests() {
  if (!currentUser) return;
  const q = document.getElementById("search-input").value.toLowerCase();
  const statusFilter = document.getElementById("status-filter").value;
  const roleList = getVisibleRequests();
  updateStats(roleList);

  const filtered = roleList.filter(r =>
    (r.id.toLowerCase().includes(q) || r.appliance.toLowerCase().includes(q) ||
     r.customerName.toLowerCase().includes(q) || r.address.toLowerCase().includes(q)) &&
    (statusFilter === "ALL" || r.status === statusFilter)
  );

  const tbody = document.getElementById("requests-tbody");
  tbody.innerHTML = "";
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding: 25px; color: #6b7280;">No repair requests found matching your criteria.</td></tr>`;
    return;
  }

  filtered.forEach(req => {
    const statusClass = `status-${req.status.replace(/\s+/g, "-")}`;
    // FIX: the old link was missing "$" and the Maps path, so it never opened a search
    const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(req.address)}`;
    let actions = "";

    if (currentUser.role === "Admin") {
      actions += `<button class="btn btn-outline btn-sm" onclick="editRequest('${req.id}')">✏️ Edit / Assign</button>`;
      actions += `<button class="btn btn-danger btn-sm" onclick="deleteRequest('${req.id}')">🗑️</button>`;
    } else if (currentUser.role === "Technician") {
      if (req.technician === "Unassigned") {
        actions += `<button class="btn btn-primary btn-sm" onclick="claimJob('${req.id}')">🙋 Accept Job</button>`;
      } else if (req.status !== "Completed") {
        actions += `<button class="btn btn-success btn-sm" onclick="advanceStatus('${req.id}')">⏭️ Next Stage</button>`;
      }
    } else {
      if (!req.paid && req.status === "Completed") {
        actions += `<button class="btn btn-success btn-sm" onclick="payWithRazorpay('${req.id}')">💳 Pay ₹${Number(req.cost)}</button>`;
      }
      if (req.status === "Pending") {
        actions += `<button class="btn btn-outline btn-sm" onclick="editRequest('${req.id}')">✏️ Edit</button>`;
        actions += `<button class="btn btn-danger btn-sm" onclick="deleteRequest('${req.id}')">Cancel</button>`;
      }
    }

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${esc(req.id)}</strong></td>
      <td><strong>${esc(req.appliance)}</strong><br/><small style="color:#6b7280">${esc(req.issue)}</small></td>
      <td>${esc(req.customerName)}<br/>
        <a href="${mapsLink}" target="_blank" rel="noopener" style="font-size:0.8rem; color:#2563eb; text-decoration:none;">📍 ${esc(req.address)}</a></td>
      <td>${esc(req.technician)}</td>
      <td><strong>₹${Number(req.cost).toLocaleString("en-IN")}</strong></td>
      <td><span class="badge ${statusClass}">${esc(req.status)}</span></td>
      <td><span class="badge ${req.paid ? "pay-Paid" : "pay-Unpaid"}">${req.paid ? "Paid ✅" : "Unpaid"}</span></td>
      <td><div class="action-btns">${actions || "<small style='color:#9ca3af'>No actions</small>"}</div></td>`;
    tbody.appendChild(tr);
  });
}

// ================= CRUD & WORKFLOW OPERATIONS =================
// FIX: this function was cut off mid-object; finished here
function autoEstimatePrice() {
  const appliance = document.getElementById("rq-appliance").value;
  document.getElementById("rq-cost").value = PRICES[appliance] || 500;
}

function closeModal() {
  const m = document.getElementById("request-modal");
  if (m) m.remove();
}

function openRequestModal(id) {
  closeModal();
  const req = id ? requests.find(r => r.id === id) : null;
  const isAdmin = currentUser.role === "Admin";
  const techs = ["Unassigned", ...users.filter(u => u.role === "Technician").map(u => u.name)];
  const opts = (list, sel) => list.map(v => `<option ${v === sel ? "selected" : ""}>${esc(v)}</option>`).join("");
  const F = "width:100%;padding:8px;margin-top:4px;box-sizing:border-box;border:1px solid #d1d5db;border-radius:6px;";

  const box = document.createElement("div");
  box.id = "request-modal";
  box.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;z-index:1000;padding:16px;";
  box.innerHTML = `
    <form id="request-form" style="background:#fff;border-radius:12px;padding:22px;width:100%;max-width:440px;max-height:90vh;overflow:auto;display:grid;gap:10px;">
      <h3 style="margin:0">${req ? "Edit " + esc(req.id) : "New repair request"}</h3>
      <label>Appliance
        <select id="rq-appliance" style="${F}" onchange="autoEstimatePrice()">${opts(Object.keys(PRICES), req ? req.appliance : "Split AC")}</select></label>
      <label>What is wrong?
        <textarea id="rq-issue" rows="3" style="${F}">${req ? esc(req.issue) : ""}</textarea></label>
      <label>Address
        <input id="rq-address" style="${F}" value="${req ? esc(req.address) : ""}"></label>
      <label>Estimated cost (₹)
        <input id="rq-cost" type="number" min="0" style="${F}" value="${req ? Number(req.cost) : PRICES["Split AC"]}" ${isAdmin ? "" : "readonly"}></label>
      ${isAdmin ? `
        <label>Customer name <input id="rq-cname" style="${F}" value="${req ? esc(req.customerName) : ""}"></label>
        <label>Customer email <input id="rq-cemail" type="email" style="${F}" value="${req ? esc(req.customerEmail) : ""}"></label>
        <label>Technician <select id="rq-tech" style="${F}">${opts(techs, req ? req.technician : "Unassigned")}</select></label>
        <label>Status <select id="rq-status" style="${F}">${opts(STATUS_FLOW, req ? req.status : "Pending")}</select></label>` : ""}
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:6px;">
        <button type="button" class="btn btn-outline" onclick="closeModal()">Close</button>
        <button type="submit" class="btn btn-primary">Save request</button>
      </div>
    </form>`;
  document.body.appendChild(box);
  document.getElementById("request-form").addEventListener("submit", e => saveRequest(e, id));
}

function saveRequest(e, id) {
  e.preventDefault();
  const isAdmin = currentUser.role === "Admin";
  const appliance = document.getElementById("rq-appliance").value;
  const issue = document.getElementById("rq-issue").value.trim();
  const address = document.getElementById("rq-address").value.trim();
  const cost = Number(document.getElementById("rq-cost").value);

  if (issue.length < 5) { showToast("⚠️ Describe the problem (at least 5 characters)."); return; }
  if (address.length < 5) { showToast("⚠️ Enter a full address."); return; }
  if (!(cost >= 0)) { showToast("⚠️ Enter a valid cost."); return; }

  let customerName = currentUser.name, customerEmail = currentUser.email;
  let technician = "Unassigned", status = "Pending";
  if (isAdmin) {
    customerName = document.getElementById("rq-cname").value.trim();
    customerEmail = document.getElementById("rq-cemail").value.trim().toLowerCase();
    technician = document.getElementById("rq-tech").value;
    status = document.getElementById("rq-status").value;
    if (!customerName || !customerEmail) { showToast("⚠️ Customer name and email are required."); return; }
  }

  if (id) {
    const req = requests.find(r => r.id === id);
    Object.assign(req, { appliance, issue, address, cost });
    if (isAdmin) Object.assign(req, { customerName, customerEmail, technician, status });
    showToast(`✅ ${id} updated.`);
  } else {
    // FIX: ids come from the highest existing number, so deleting never creates a duplicate
    const next = requests.reduce((m, r) => Math.max(m, parseInt(r.id.split("-")[1], 10) || 0), 1000) + 1;
    requests.push({ id: `REQ-${next}`, appliance, issue, address, cost, customerName, customerEmail, technician, status, paid: false });
    showToast(`✅ Request REQ-${next} created.`);
  }
  saveToStorage();
  closeModal();
  renderRequests();
}

function editRequest(id) { openRequestModal(id); }

function deleteRequest(id) {
  if (!confirm(`Delete request ${id}? This cannot be undone.`)) return;
  requests = requests.filter(r => r.id !== id);
  saveToStorage();
  renderRequests();
  showToast(`🗑️ ${id} removed.`);
}

function claimJob(id) {
  const req = requests.find(r => r.id === id);
  if (!req || req.technician !== "Unassigned") return;
  req.technician = currentUser.name;
  saveToStorage();
  renderRequests();
  showToast(`🙋 You accepted ${id}.`);
}

function advanceStatus(id) {
  const req = requests.find(r => r.id === id);
  if (!req) return;
  const i = STATUS_FLOW.indexOf(req.status);
  if (i >= STATUS_FLOW.length - 1) return;
  req.status = STATUS_FLOW[i + 1];
  saveToStorage();
  renderRequests();
  showToast(`⏭️ ${id} is now ${req.status}.`);
}

// ================= PAYMENT =================
function markPaid(id) {
  const req = requests.find(r => r.id === id);
  if (!req) return;
  req.paid = true;
  saveToStorage();
  renderRequests();
  showToast(`💳 Payment received for ${id}. Thank you!`);
}

function payWithRazorpay(id) {
  const req = requests.find(r => r.id === id);
  if (!req || req.paid) return;
  if (RAZORPAY_KEY && window.Razorpay) {
    new Razorpay({
      key: RAZORPAY_KEY,
      amount: Number(req.cost) * 100, // Razorpay uses paise
      currency: "INR",
      name: "INFINITY WORKS",
      description: `${req.appliance} repair (${req.id})`,
      prefill: { name: req.customerName, email: req.customerEmail },
      handler: () => markPaid(id)
    }).open();
  } else if (confirm(`Demo payment: pay ₹${req.cost} for ${req.id}?`)) {
    markPaid(id); // no key set, so simulate a successful payment
  }
}