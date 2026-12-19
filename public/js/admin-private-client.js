/**
 * Admin → Private Client orders + payment details.
 * Uses the shared api.js helpers (DWP.apiGet / DWP.apiSend).
 */
(function () {
  window.DWP = window.DWP || {};

  var ordersLoaded = false;
  var ordersCache = [];
  var methodsCache = [];

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function money(n) {
    return "$" + (Number(n) || 0).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  }
  function statusLabel(s) {
    var map = {
      awaiting_payment: "Awaiting payment",
      proof_submitted: "Proof under review",
      paid: "Paid",
      in_progress: "In progress",
      completed: "Completed",
      cancelled: "Cancelled"
    };
    return map[s] || s;
  }
  function fmtDate(v) {
    if (!v) return "—";
    var d = new Date(v);
    return isNaN(d.getTime()) ? "—" : d.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
  }
  function toast(el, msg, ok) {
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    el.className = "form-msg " + (ok ? "success" : "error");
    el.style.marginBottom = "12px";
    setTimeout(function () { el.hidden = true; }, 4000);
  }

  // ── Orders ─────────────────────────────────────────────────────────────
  async function loadOrders() {
    var root = document.getElementById("pc-orders-root");
    if (!root) return;
    root.innerHTML = '<p class="loading-text"><span class="admin-spinner"></span>Loading Private Client orders…</p>';
    try {
      var res = await DWP.apiGet("/api/services/admin/orders");
      ordersCache = res.orders || [];
      ordersLoaded = true;
      renderOrders();
    } catch (e) {
      root.innerHTML = '<p class="empty-text">Could not load orders: ' + esc(e.message || "unknown error") + "</p>";
    }
  }

  function renderOrders() {
    var root = document.getElementById("pc-orders-root");
    if (!root) return;
    var note = document.getElementById("pc-orders-msg");
    if (!ordersCache.length) {
      root.innerHTML = '<div class="pc-panel-empty"><i class="bi bi-briefcase"></i><p>No Private Client orders yet.</p></div>';
      return;
    }
    root.innerHTML =
      '<p class="dashboard-meta" style="margin-bottom:14px">' +
      ordersCache.length + " order" + (ordersCache.length === 1 ? "" : "s") +
      ". Confirm payment after you match the proof to your wallet record.</p>" +
      ordersCache.map(function (o) {
        var details = Object.keys(o.details || {})
          .filter(function (k) { return o.details[k] !== "" && o.details[k] != null; })
          .map(function (k) { return "<span>" + esc(k.replace(/_/g, " ")) + "</span>" + esc(o.details[k]); })
          .join(" · ");
        var options = ["awaiting_payment", "proof_submitted", "paid", "in_progress", "completed", "cancelled"]
          .map(function (s) {
            return '<option value="' + s + '"' + (s === o.status ? " selected" : "") + ">" + statusLabel(s) + "</option>";
          })
          .join("");
        return (
          '<article class="pc-order-card" data-order-id="' + esc(o.id) + '">' +
          '<div class="pc-order-card__head"><div><h3 class="pc-order-card__title">' + esc(o.serviceName) + " — " + esc(o.packageName) + "</h3>" +
          '<p class="pc-order-card__meta">' + esc(o.userName || "Client") + " &middot; " + esc(o.userEmail || "") + " &middot; " + esc(fmtDate(o.createdAt)) + "</p></div>" +
          '<span class="status-pill status-pill--' + esc(o.status) + '">' + esc(statusLabel(o.status)) + "</span></div>" +
          '<div class="pc-order-card__rows">' +
          "<div><span>Order</span><strong>" + esc(o.id.slice(0, 8).toUpperCase()) + "</strong></div>" +
          "<div><span>Amount</span><strong>" + (Number(o.amount) ? money(o.amount) : "Quoted") + "</strong></div>" +
          "<div><span>Billing</span><strong>" + esc(o.billing || "—") + "</strong></div>" +
          "<div><span>Payment method</span><strong>" + esc(o.paymentMethod || "—") + "</strong></div>" +
          "<div><span>Reference</span><strong>" + esc(o.paymentRef || "—") + "</strong></div>" +
          "<div><span>Proof</span><strong>" + (o.proofUrl ? '<a class="pc-proof-link" href="' + esc(o.proofUrl) + '" target="_blank" rel="noopener"><i class="bi bi-file-earmark-check"></i> ' + esc(o.proofName || "View") + "</a>" : "Not uploaded") + "</strong></div>" +
          "</div>" +
          (details ? '<p style="font-size:13.5px;color:#5b6b73;margin:0 0 10px">' + details + "</p>" : "") +
          '<div class="pc-order-card__actions">' +
          '<label style="font-size:12px;color:#5b6b73;font-weight:600">Status <select class="pc-status">' + options + "</select></label>" +
          '<label style="font-size:12px;color:#5b6b73;font-weight:600">Amount <input type="number" class="pc-admin-amount pc-amount" min="0" step="0.01" value="' + esc(o.amount) + '"></label>' +
          '<label style="flex:1;min-width:200px;font-size:12px;color:#5b6b73;font-weight:600">Note to client (optional)<textarea class="pc-admin-note pc-note" rows="2" placeholder="e.g. Payment matched, welcome call booked">' + esc(o.adminNote || "") + "</textarea></label>" +
          '<button type="button" class="btn-activate pc-save" style="align-self:flex-end"><i class="bi bi-check2-circle"></i> Save</button>' +
          "</div>" +
          "</article>"
        );
      }).join("");

    root.querySelectorAll(".pc-save").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        var card = btn.closest(".pc-order-card");
        var id = card.getAttribute("data-order-id");
        var status = card.querySelector(".pc-status").value;
        var amount = card.querySelector(".pc-amount").value;
        var adminNote = card.querySelector(".pc-note").value;
        btn.disabled = true;
        btn.innerHTML = '<i class="bi bi-hourglass-split"></i> Saving…';
        try {
          var res = await DWP.apiSend("PATCH", "/api/services/admin/orders/" + encodeURIComponent(id), {
            status: status,
            amount: Number(amount),
            adminNote: adminNote
          });
          ordersCache = ordersCache.map(function (o) { return o.id === res.order.id ? res.order : o; });
          renderOrders();
          toast(document.getElementById("pc-orders-msg"), "Order saved. The client was notified of the status change.", true);
        } catch (e) {
          btn.disabled = false;
          btn.innerHTML = '<i class="bi bi-check2-circle"></i> Save';
          toast(document.getElementById("pc-orders-msg"), e.message || "Could not save the order.", false);
        }
      });
    });
  }

  // ── Crypto payment accounts (read-only view of Wallet Addresses) ──────
  async function loadMethods() {
    var root = document.getElementById("pc-methods-root");
    if (!root) return;
    root.innerHTML = '<p class="loading-text"><span class="admin-spinner"></span>Loading crypto accounts…</p>';
    try {
      var res = await DWP.apiGet("/api/services/admin/payment-methods");
      methodsCache = res.paymentMethods || [];
      renderMethods();
    } catch (e) {
      root.innerHTML = '<p class="empty-text">Could not load crypto accounts: ' + esc(e.message || "unknown error") + "</p>";
    }
  }

  function methodCard(m) {
    return (
      '<div class="pc-method-card">' +
      '<div class="pc-method-card__top"><strong>' + esc(m.label) + '</strong><span class="status-pill">' + esc(m.type) + "</span></div>" +
      '<div style="font-size:13.5px;color:#5b6b73;line-height:1.7">' +
      (m.lines || []).map(function (line) { return "<div>" + esc(line) + "</div>"; }).join("") +
      "</div>" +
      "</div>"
    );
  }

  function renderMethods() {
    var root = document.getElementById("pc-methods-root");
    if (!root) return;
    root.innerHTML =
      '<p class="dashboard-meta" style="margin-bottom:14px">Clients pay in crypto only. These accounts come from <strong>Wallet Addresses</strong>. To change an address, open the Wallet Addresses tab and save it there.</p>' +
      '<div class="pc-method-editor" id="pc-method-list">' +
      (methodsCache.length
        ? methodsCache.map(methodCard).join("")
        : '<p class="empty-text">No crypto wallet addresses are set yet. Add them in the Wallet Addresses tab.</p>') +
      "</div>";
  }

  window.DWP.adminPrivateClient = {
    onTab: function (tabId) {
      if (tabId === "service-orders") loadOrders();
      if (tabId === "payment-methods") loadMethods();
    },
    refresh: function () {
      if (ordersLoaded) loadOrders();
    }
  };
})();

(function () {
  var btn = document.getElementById("pc-orders-refresh");
  if (btn) {
    btn.addEventListener("click", function () {
      if (window.DWP && DWP.adminPrivateClient) DWP.adminPrivateClient.onTab("service-orders");
    });
  }
})();
