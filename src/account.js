import {
  acceptInvite, getUser, handleAuthCallback, login, logout,
  refreshSession, requestPasswordRecovery, signup, updateUser,
} from "@netlify/identity";

// toast() and escapeHtml() are defined in index.html.
const { toast, escapeHtml } = window;
const el = (id) => document.getElementById(id);
const STATUSES = ["New enquiry", "Visit scheduled", "Measurement completed", "Quotation sent", "Approved", "Work in progress", "Completed", "Cancelled"];
let inviteToken = null;

function showPanel(name) {
  for (const id of ["authPanel", "accountPanel", "recoveryPanel"]) {
    el(id).style.display = id === name ? "block" : "none";
  }
}

async function api(path, options) {
  await refreshSession();
  const res = await fetch(path, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data;
}

function send(path, method, body) {
  return api(path, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
}

const rupees = (value) => (value == null ? "Not set" : "₹" + Number(value).toLocaleString("en-IN"));

function bookingRow(b, admin) {
  const id = escapeHtml(b.id);
  const controls = admin ? `
    <div class="formrow"><label for="status_${id}">Update status</label><select id="status_${id}">${STATUSES.map((s) => `<option ${s === b.status ? "selected" : ""}>${s}</option>`).join("")}</select></div>
    <div class="formrow"><label for="estimate_${id}">Total quotation (₹)</label><input id="estimate_${id}" type="number" min="0" step="0.01" value="${escapeHtml(b.estimate)}"></div>
    <div class="formrow"><label for="advance_${id}">Advance payment (₹)</label><input id="advance_${id}" type="number" min="0" step="0.01" value="${escapeHtml(b.advanceAmount)}"></div>
    <div class="formrow"><label for="note_${id}">Admin note (customer cannot see this)</label><textarea id="note_${id}" rows="2">${escapeHtml(b.adminNote)}</textarea></div>
    <button class="btn" onclick="updateBooking('${id}')">Save quotation & status</button>` : "";
  return `<div class="admin-row"><b>${escapeHtml(b.bookingCode)} · ${escapeHtml(b.customerName)} · ${escapeHtml(b.furnitureType)}</b>
    <p class="notice">${escapeHtml(b.phone)} · ${escapeHtml(b.address)}<br>Status: ${escapeHtml(b.status)}<br>Submitted: ${new Date(b.createdAt).toLocaleDateString("en-IN")}<br>Preferred visit: ${escapeHtml(b.preferredVisitDate || "Flexible")}<br>${escapeHtml(b.details)}<br>Quotation: ${rupees(b.estimate)} · Advance: ${rupees(b.advanceAmount)}</p>${controls}</div>`;
}

async function renderAccount(user) {
  showPanel("accountPanel");
  el("accountIdentity").textContent = "Signed in: " + user.email;
  const host = el("accountBookings");
  host.innerHTML = '<p class="notice">Loading your requests…</p>';
  try {
    const { admin, bookings } = await api("/api/bookings");
    host.innerHTML = `<h3>${admin ? "Admin · All customer bookings" : "My bookings"}</h3>` +
      (bookings.map((b) => bookingRow(b, admin)).join("") || '<p class="empty">No online bookings yet.</p>');
  } catch (error) {
    host.textContent = "Could not load bookings: " + error.message;
  }
}

async function openAdmin() {
  el("adminModal").classList.add("open");
  const user = await getUser();
  if (user) await renderAccount(user);
  else showPanel("authPanel");
}

function closeAdmin() {
  el("adminModal").classList.remove("open");
}

function credentials() {
  return [el("authEmail").value.trim(), el("authPassword").value];
}

async function signIn() {
  try {
    await renderAccount(await login(...credentials()));
  } catch (error) {
    toast(error.message || "Login failed");
  }
}

async function signUp() {
  const [email, password] = credentials();
  if (password.length < 8) return toast("Password must be at least 8 characters");
  try {
    const user = await signup(email, password);
    if (user.confirmedAt) await renderAccount(user);
    else toast("Check your email to confirm your account, then login.");
  } catch (error) {
    toast(error.message || "Could not create account");
  }
}

async function resetPassword() {
  const [email] = credentials();
  if (!email) return toast("Enter your account email first");
  try {
    await requestPasswordRecovery(email);
    toast("Check your email for the password reset link.");
  } catch (error) {
    toast(error.status === 429 ? "Please check your inbox or try again in a few minutes." : error.message);
  }
}

async function saveNewPassword() {
  const password = el("newPassword").value;
  if (password.length < 8) return toast("Password must be at least 8 characters");
  try {
    if (inviteToken) {
      await acceptInvite(inviteToken, password);
      inviteToken = null;
      // acceptInvite does not set the login cookie, so ask for a normal login.
      await logout();
      showPanel("authPanel");
      toast("Password saved. Please login.");
    } else {
      await renderAccount(await updateUser({ password }));
      toast("Password updated.");
    }
  } catch (error) {
    toast(error.message || "Could not save password");
  }
}

async function signOut() {
  try {
    await logout();
    el("accountBookings").innerHTML = "";
    showPanel("authPanel");
    toast("Signed out");
  } catch (error) {
    toast(error.message);
  }
}

async function updateBooking(id) {
  try {
    await send("/api/bookings/" + id, "PATCH", {
      status: el("status_" + id).value,
      estimate: el("estimate_" + id).value,
      advanceAmount: el("advance_" + id).value,
      adminNote: el("note_" + id).value,
    });
    toast("Booking updated");
  } catch (error) {
    toast(error.message);
  }
}

async function submitBooking(event) {
  event.preventDefault();
  const form = event.target;
  const button = form.querySelector('button[type="submit"]');
  const value = (id) => el(id).value.trim();
  const booking = {
    customerName: value("bookName"), phone: value("bookPhone"), address: value("bookAddress"),
    furnitureType: value("bookType"), details: value("bookDetails"), preferredVisitDate: value("bookVisitDate"),
  };
  button.disabled = true;
  // Opened before saving, because browsers block windows opened after a wait.
  const chat = window.open("", "_blank");
  try {
    const { bookingCode } = await send("/api/bookings", "POST", booking);
    const url = "https://wa.me/919558970528?text=" + encodeURIComponent([
      "Hello Ananya Furniture, I want a home visit for custom furniture making.",
      "Booking ID: " + bookingCode, "Name: " + booking.customerName, "Mobile: " + booking.phone,
      "Address: " + booking.address, "Furniture: " + booking.furnitureType,
      "Design / size: " + (booking.details || "To discuss"),
      "Preferred visit date: " + (booking.preferredVisitDate || "Flexible"),
    ].join("\n"));
    form.reset();
    toast("Booking " + bookingCode + " saved. Please send the WhatsApp message.");
    if (chat) {
      chat.opener = null;
      chat.location.href = url;
    } else window.location.href = url;
  } catch (error) {
    chat?.close();
    toast(error.message);
  } finally {
    button.disabled = false;
  }
}

Object.assign(window, { openAdmin, closeAdmin, signIn, signUp, resetPassword, saveNewPassword, signOut, updateBooking, submitBooking });

// Handles links from confirmation, password reset and invitation emails.
handleAuthCallback().then((result) => {
  if (!result) return;
  el("adminModal").classList.add("open");
  if (result.type === "recovery" || result.type === "invite") {
    inviteToken = result.token || null;
    showPanel("recoveryPanel");
  } else if (result.user) renderAccount(result.user);
}).catch((error) => toast(error.message));
