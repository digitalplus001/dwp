/**
 * DWP Private Client — service detail page, manual-payment checkout and the
 * dashboard orders panel. No payment gateway: the admin publishes payment
 * details and reviews the uploaded payment proof.
 */
(function () {
  window.DWP = window.DWP || {};

  var STATUS_LABELS = {
    awaiting_payment: "Awaiting payment",
    proof_submitted: "Proof under review",
    paid: "Payment confirmed",
    in_progress: "In progress",
    completed: "Completed",
    cancelled: "Cancelled"
  };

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

  function fmtDate(value) {
    if (!value) return "—";
    var d = new Date(value);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  }

  function statusPill(status) {
    return '<span class="status-pill status-pill--' + esc(status) + '">' + esc(STATUS_LABELS[status] || status) + "</span>";
  }

  var catalogPromise = null;
  function getCatalog() {
    if (!catalogPromise) {
      catalogPromise = DWP.apiGet("/api/services/catalog").then(function (json) {
        return json.services || [];
      });
      catalogPromise.catch(function () {
        catalogPromise = null;
      });
    }
    return catalogPromise;
  }

  function revealNew(root) {
    var nodes = root.querySelectorAll("[data-reveal]");
    if (!nodes.length) return;
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) {
              en.target.classList.add("is-visible");
              io.unobserve(en.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      nodes.forEach(function (el) {
        io.observe(el);
      });
    } else {
      nodes.forEach(function (el) {
        el.classList.add("is-visible");
      });
    }
  }

  // ── Service detail page ────────────────────────────────────────────────
  async function initServicePage() {
    var root = document.getElementById("service-root");
    if (!root) return;

    var services;
    try {
      services = await getCatalog();
    } catch (e) {
      var fail = document.getElementById("svc-error");
      if (fail) fail.hidden = false;
      return;
    }
    var key = new URLSearchParams(window.location.search).get("service") || "llc";
    var s = services.find(function (x) { return x.key === key; }) || services[0];
    if (!s) return;
    document.title = s.name + " | DWP Private Client";

    function set(id, html) {
      var el = document.getElementById(id);
      if (el) el.innerHTML = html;
    }

    set("svc-crumbs", '<a href="index.html">Home</a> <i class="bi bi-chevron-right"></i> <a href="private-client.html">Private Client</a> <i class="bi bi-chevron-right"></i> <span>' + esc(s.shortName) + "</span>");
    set("svc-eyebrow", esc(s.eyebrow));
    set("svc-title", esc(s.tagline));
    set("svc-summary", esc(s.summary));
    set("svc-meta", '<span><i class="bi bi-tag"></i> ' + esc(s.priceNote) + '</span><span><i class="bi bi-clock"></i> ' + esc(s.timeline) + "</span>");
    set("svc-actions", '<a href="#packages" class="btn btn-primary btn-lg">' + esc(s.pageCta) + ' <i class="bi bi-arrow-down"></i></a><a href="contact.html" class="btn btn-outline-light btn-lg">Talk to our team</a>');

    set("svc-highlights", s.highlights.map(function (h) {
      return '<article class="svc-highlight" data-reveal><i class="bi ' + esc(h.icon) + '"></i><h3>' + esc(h.title) + "</h3><p>" + esc(h.body) + "</p></article>";
    }).join(""));

    set("svc-includes", s.includes.map(function (item) {
      return '<li><i class="bi bi-check-circle-fill"></i><span>' + esc(item) + "</span></li>";
    }).join(""));

    set("svc-packages", s.packages.map(function (p) {
      return (
        '<article class="price-card' + (p.featured ? " price-card--featured" : "") + '" data-reveal>' +
        (p.featured ? '<span class="price-card__badge">Recommended</span>' : "") +
        "<h3>" + esc(p.name) + "</h3>" +
        '<div class="price-card__price">' + esc(p.priceLabel) + "</div>" +
        '<div class="price-card__billing">' + esc(p.billing) + "</div>" +
        '<p class="price-card__note">' + esc(p.note) + "</p>" +
        '<ul class="price-card__features">' + (p.features || []).map(function (f) {
          return '<li><i class="bi bi-check2"></i>' + esc(f) + "</li>";
        }).join("") + "</ul>" +
        '<a class="btn ' + (p.featured ? "btn-primary" : "btn-outline") + '" href="private-client-checkout.html?service=' + encodeURIComponent(s.key) + "&amp;package=" + encodeURIComponent(p.key) + '">Choose this package <i class="bi bi-arrow-right"></i></a>' +
        "</article>"
      );
    }).join(""));

    set("svc-steps", s.steps.map(function (st, i) {
      return '<article class="step-card" data-reveal style="--reveal-delay:' + i * 70 + 'ms"><span class="step-card__num">' + (i + 1) + "</span><h3>" + esc(st.title) + "</h3><p>" + esc(st.body) + "</p></article>";
    }).join(""));

    set("svc-faqs", s.faqs.map(function (f) {
      return '<details class="faq-item"><summary>' + esc(f.q) + '</summary><div class="faq-item__body">' + esc(f.a) + "</div></details>";
    }).join(""));

    set("svc-related", services.filter(function (x) { return x.key !== s.key; }).map(function (x, i) {
      return '<a class="service-card" href="service.html?service=' + encodeURIComponent(x.key) + '" data-reveal style="--reveal-delay:' + i * 60 + 'ms"><div class="service-card__top"><span class="service-card__icon"><i class="bi ' + esc(x.icon) + '"></i></span></div><h3>' + esc(x.name) + "</h3><p>" + esc(x.summary) + '</p><div class="service-card__meta"><span class="service-card__price">' + esc(x.priceNote) + '</span><span class="service-card__cta">View <i class="bi bi-arrow-right"></i></span></div></a>';
    }).join(""));

    var loading = document.getElementById("svc-loading");
    if (loading) loading.hidden = true;
    revealNew(root);
  }

  // ── Checkout page ──────────────────────────────────────────────────────
  function initCheckoutPage() {
    var authGate = document.getElementById("checkout-auth");
    var main = document.getElementById("checkout-main");
    if (!main) return;

    var params = new URLSearchParams(window.location.search);
    var orderId = params.get("order") || "";
    var serviceKey = params.get("service") || "";
    var packageKey = params.get("package") || "";

    var services = [];
    var methods = [];
    var currentOrder = null;
    var pollTimer = null;
    var started = false;

    function stopPoll() {
      if (pollTimer) clearInterval(pollTimer);
      pollTimer = null;
    }

    function startPoll() {
      stopPoll();
      pollTimer = setInterval(async function () {
        if (!currentOrder) return;
        if (["awaiting_payment", "proof_submitted"].indexOf(currentOrder.status) < 0) return stopPoll();
        try {
          var res = await DWP.apiGet("/api/services/orders/" + encodeURIComponent(currentOrder.id));
          if (res.order && res.order.status !== currentOrder.status) {
            currentOrder = res.order;
            renderOrder(res.order);
          }
        } catch (e) { /* ignore poll errors */ }
      }, 15000);
    }

    function renderOrder(order) {
      currentOrder = order;
      var editable = ["awaiting_payment", "proof_submitted"].indexOf(order.status) >= 0;
      var wrap = main;

      var detailLines = Object.keys(order.details || {})
        .filter(function (k) { return order.details[k] !== "" && order.details[k] != null; })
        .map(function (k) {
          return '<div class="order-summary__row"><span>' + esc(k.replace(/_/g, " ")) + "</span><strong>" + esc(order.details[k]) + "</strong></div>";
        }).join("");

      var methodsHtml = "";
      if (editable) {
        methodsHtml = methods.length
          ? methods.map(function (m) {
              return (
                '<div class="pay-method">' +
                '<div class="pay-method__head"><i class="bi ' + esc(m.icon || "bi-currency-bitcoin") + '"></i><div><strong>' + esc(m.label) + "</strong><small>" + esc(m.type) + "</small></div></div>" +
                '<div class="pay-method__lines">' + m.lines.map(function (line, idx) {
                  return '<div class="pay-line"><span>' + esc(line) + '</span><button type="button" data-copy-text="' + esc(line) + '"><i class="bi bi-clipboard"></i> Copy</button></div>';
                }).join("") + "</div>" +
                (m.instructions ? '<p class="pay-method__note">' + esc(m.instructions) + "</p>" : "") +
                "</div>"
              );
            }).join("")
          : '<p class="form-msg error">Payment details are not set up yet. Please contact support.</p>';
      }

      var statusBox = "";
      if (order.status === "proof_submitted") {
        statusBox = '<div class="form-msg success"><i class="bi bi-hourglass-split"></i> Your proof is with our team. We will confirm your payment shortly.</div>';
      } else if (["paid", "in_progress", "completed"].indexOf(order.status) >= 0) {
        statusBox = '<div class="form-msg success"><i class="bi bi-check-circle-fill"></i> <strong>' + esc(STATUS_LABELS[order.status]) + ".</strong> " +
          (order.status === "completed"
            ? "Your engagement is complete. Our team will contact you with the deliverables."
            : "Our team has confirmed your payment and will contact you with the next steps.") + "</div>";
      } else if (order.status === "cancelled") {
        statusBox = '<div class="form-msg error">This order was cancelled. You can place a new order from the Private Client page.</div>';
      }
      if (order.adminNote && order.status !== "proof_submitted") {
        statusBox += '<div class="form-msg success"><strong>Note from our team:</strong> ' + esc(order.adminNote) + "</div>";
      }

      var proofFormHtml = "";
      if (editable) {
        proofFormHtml =
          '<div class="checkout-card" style="margin-top:20px">' +
          "<h2>Send your payment proof</h2>" +
          '<p class="checkout-card__sub">Upload a transaction screenshot or receipt (JPG, PNG, WEBP, HEIC or PDF, max 4 MB).</p>' +
          '<form id="proof-form" novalidate>' +
          '<div class="field-row">' +
          '<div class="field"><label for="proof-method">Payment method used</label><select id="proof-method"><option value="">Select a method</option>' +
          methods.map(function (m) { return '<option value="' + esc(m.label) + '">' + esc(m.label) + "</option>"; }).join("") +
          "</select></div>" +
          '<div class="field"><label for="proof-ref">Reference / transaction ID</label><input type="text" id="proof-ref" maxlength="200" placeholder="e.g. transaction hash" value="' + esc(order.paymentRef || "") + '"></div>' +
          "</div>" +
          '<div class="upload-box" id="proof-drop" role="button" tabindex="0"><i class="bi bi-cloud-arrow-up"></i><strong id="proof-label">' + (order.proofName ? "Replace file: " + esc(order.proofName) : "Click to upload your payment proof") + '</strong><span>Max 4 MB</span></div>' +
          '<input type="file" id="proof-file" accept="image/png,image/jpeg,image/gif,image/webp,image/heic,image/heif,application/pdf" hidden>' +
          '<p id="proof-error" class="form-msg error" hidden></p>' +
          '<p id="proof-success" class="form-msg success" hidden></p>' +
          '<div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap">' +
          '<button type="submit" class="btn btn-primary" id="proof-submit"><i class="bi bi-upload"></i> Submit payment proof</button>' +
          '<button type="button" class="btn btn-outline" id="cancel-order-btn">Cancel order</button>' +
          "</div></form></div>";
      }

      wrap.innerHTML =
        '<div class="checkout-wrap">' +
        "<div>" +
        '<div class="checkout-card">' +
        '<div class="checkout-steps"><span class="done"><i class="bi bi-check2"></i> Order placed</span><span class="' + (editable ? "active" : "done") + '"><i class="bi ' + (editable ? "bi-credit-card" : "bi-check2") + '"></i> Payment</span><span class="' + (!editable && order.status !== "cancelled" ? "active" : "") + '"><i class="bi bi-patch-check"></i> Confirmation</span></div>' +
        "<h2>" + esc(order.serviceName) + "</h2>" +
        '<p class="checkout-card__sub">' + esc(order.packageName) + " &middot; Order " + esc(order.id.slice(0, 8).toUpperCase()) + "</p>" +
        '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:18px">' + statusPill(order.status) + '<span style="color:var(--muted);font-size:13.5px">Placed ' + esc(fmtDate(order.createdAt)) + "</span></div>" +
        statusBox +
        (editable && methodsHtml
          ? '<h3 style="font-size:1.15rem;margin:24px 0 6px">Pay using one of these methods</h3><p class="checkout-card__sub">Send the exact amount, then upload your receipt or transaction reference below. Our team confirms every payment by hand.</p>' + methodsHtml
          : "") +
        "</div>" +
        proofFormHtml +
        "</div>" +
        '<aside class="order-summary"><div class="checkout-card">' +
        '<h2 style="font-size:1.4rem">Order summary</h2>' +
        '<div class="order-summary__row"><span>Service</span><strong>' + esc(order.serviceName) + "</strong></div>" +
        '<div class="order-summary__row"><span>Package</span><strong>' + esc(order.packageName) + "</strong></div>" +
        '<div class="order-summary__row"><span>Billing</span><strong>' + esc(order.billing || "—") + "</strong></div>" +
        '<div class="order-summary__row"><span>Amount</span><strong class="order-summary__total">' + (Number(order.amount) ? money(order.amount) : "Quoted after review") + "</strong></div>" +
        detailLines +
        (order.proofName ? '<div class="order-summary__row"><span>Proof on file</span><strong>' + esc(order.proofName) + "</strong></div>" : "") +
        (order.proofUrl ? '<p style="margin:14px 0 0"><a class="text-link" href="' + esc(order.proofUrl) + '" target="_blank" rel="noopener"><i class="bi bi-file-earmark-check"></i> View uploaded proof</a></p>' : "") +
        '<p style="margin:16px 0 0;font-size:13px;color:var(--muted)">Need help? <a href="contact.html">Contact our team</a>.</p>' +
        "</div></aside></div>";

      wrap.querySelectorAll("[data-copy-text]").forEach(function (btn) {
        btn.addEventListener("click", async function () {
          var raw = btn.getAttribute("data-copy-text") || "";
          var colon = raw.indexOf(":");
          var text = colon > -1 ? raw.slice(colon + 1).trim() : raw;
          try {
            await navigator.clipboard.writeText(text);
            var old = btn.innerHTML;
            btn.innerHTML = '<i class="bi bi-check2"></i> Copied';
            setTimeout(function () { btn.innerHTML = old; }, 1500);
          } catch (e) { /* clipboard blocked */ }
        });
      });

      var proofForm = document.getElementById("proof-form");
      if (proofForm) bindProofForm(proofForm, order);

      var cancelBtn = document.getElementById("cancel-order-btn");
      if (cancelBtn) {
        cancelBtn.addEventListener("click", async function () {
          if (!window.confirm("Cancel this order? You can place a new order later.")) return;
          cancelBtn.disabled = true;
          try {
            var res = await DWP.apiSend("POST", "/api/services/orders/" + encodeURIComponent(order.id) + "/cancel", {});
            renderOrder(res.order);
          } catch (e) {
            cancelBtn.disabled = false;
            window.alert(e.message || "Could not cancel the order.");
          }
        });
      }

      startPoll();
    }

    function bindProofForm(form, order) {
      var fileInput = document.getElementById("proof-file");
      var drop = document.getElementById("proof-drop");
      var label = document.getElementById("proof-label");
      var errEl = document.getElementById("proof-error");
      var submit = document.getElementById("proof-submit");

      function showErr(msg) {
        if (!errEl) return;
        errEl.textContent = msg;
        errEl.hidden = !msg;
      }
      function pick() { fileInput && fileInput.click(); }
      if (drop) {
        drop.addEventListener("click", pick);
        drop.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            pick();
          }
        });
      }
      if (fileInput) {
        fileInput.addEventListener("change", function () {
          var f = fileInput.files && fileInput.files[0];
          if (!f) return;
          if (f.size > 4 * 1024 * 1024) {
            showErr("File is too large. Maximum size is 4 MB.");
            fileInput.value = "";
            return;
          }
          showErr("");
          if (label) label.textContent = f.name;
        });
      }

      form.addEventListener("submit", async function (e) {
        e.preventDefault();
        showErr("");
        var f = fileInput && fileInput.files && fileInput.files[0];
        if (!f) {
          showErr("Please choose your payment receipt or screenshot first.");
          return;
        }
        var fd = new FormData();
        fd.append("file", f);
        fd.append("reference", (document.getElementById("proof-ref") || {}).value || "");
        fd.append("paymentMethod", (document.getElementById("proof-method") || {}).value || "");

        submit.disabled = true;
        var oldHtml = submit.innerHTML;
        submit.innerHTML = '<i class="bi bi-hourglass-split"></i> Uploading…';
        try {
          var res = await DWP.apiUpload("/api/services/orders/" + encodeURIComponent(order.id) + "/proof", fd);
          renderOrder(res.order);
          var ok = document.getElementById("proof-success");
          if (ok) {
            ok.textContent = "Payment proof uploaded. Our team will review it shortly.";
            ok.hidden = false;
          }
        } catch (err) {
          submit.disabled = false;
          submit.innerHTML = oldHtml;
          showErr(err.message || "Could not upload the proof. Please try again.");
        }
      });
    }

    function renderCreateForm() {
      var selectedService = services.find(function (s) { return s.key === serviceKey; }) || services[0];
      var selectedPkg =
        selectedService.packages.find(function (p) { return p.key === packageKey; }) ||
        selectedService.packages[0];
      var user = DWP.auth && DWP.auth.currentUser;

      main.innerHTML =
        '<div class="checkout-wrap">' +
        '<div class="checkout-card">' +
        '<div class="checkout-steps"><span class="active"><i class="bi bi-1-circle"></i> Your details</span><span><i class="bi bi-2-circle"></i> Payment</span><span><i class="bi bi-3-circle"></i> Confirmation</span></div>' +
        "<h2>Place your order</h2>" +
        '<p class="checkout-card__sub">Tell us who you are. We will show the payment details from our team on the next step.</p>' +
        '<form id="order-form" novalidate>' +
        '<div class="field"><label for="order-service">Service</label><select id="order-service">' +
        services.map(function (s) {
          return '<option value="' + esc(s.key) + '"' + (s.key === selectedService.key ? " selected" : "") + ">" + esc(s.name) + "</option>";
        }).join("") +
        "</select></div>" +
        '<div class="field"><label for="order-package">Package</label><select id="order-package">' +
        selectedService.packages.map(function (p) {
          return '<option value="' + esc(p.key) + '"' + (p.key === selectedPkg.key ? " selected" : "") + ">" + esc(p.name) + " — " + esc(p.priceLabel) + "</option>";
        }).join("") +
        "</select></div>" +
        '<div class="field-row">' +
        '<div class="field"><label for="order-name">Full legal name</label><input type="text" id="order-name" maxlength="160" required placeholder="As shown on your ID"></div>' +
        '<div class="field"><label for="order-email">Email</label><input type="email" id="order-email" maxlength="160" required value="' + esc(user && user.email ? user.email : "") + '"></div>' +
        "</div>" +
        '<div class="field"><label for="order-entity">Entity / trust name (optional)</label><input type="text" id="order-entity" maxlength="200" placeholder="Name you want to use, if you have one"></div>' +
        '<div class="field-row">' +
        '<div class="field"><label for="order-phone">Phone (optional)</label><input type="tel" id="order-phone" maxlength="40" placeholder="+1 ..."></div>' +
        '<div class="field"><label for="order-state">State of residence (optional)</label><input type="text" id="order-state" maxlength="60" placeholder="e.g. Texas"></div>' +
        "</div>" +
        '<div class="field"><label for="order-notes">Anything we should know? (optional)</label><textarea id="order-notes" rows="4" maxlength="1500" placeholder="Your goals, current structures or questions"></textarea></div>' +
        '<p id="order-error" class="form-msg error" hidden></p>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">' +
        '<button type="submit" class="btn btn-primary" id="order-submit">Continue to payment <i class="bi bi-arrow-right"></i></button>' +
        '<a href="service.html?service=' + encodeURIComponent(selectedService.key) + '" class="btn btn-outline">Back to service</a>' +
        "</div></form></div>" +
        '<aside class="order-summary"><div class="checkout-card">' +
        '<h2 style="font-size:1.4rem">Order summary</h2>' +
        '<div class="order-summary__row"><span>Service</span><strong id="sum-service">' + esc(selectedService.name) + "</strong></div>" +
        '<div class="order-summary__row"><span>Package</span><strong id="sum-package">' + esc(selectedPkg.name) + "</strong></div>" +
        '<div class="order-summary__row"><span>Billing</span><strong id="sum-billing">' + esc(selectedPkg.billing) + "</strong></div>" +
        '<div class="order-summary__row"><span>Amount</span><strong class="order-summary__total" id="sum-amount">' + esc(selectedPkg.priceLabel) + "</strong></div>" +
        '<p style="margin:14px 0 0;font-size:13.5px;color:var(--muted)" id="sum-note">' + esc(selectedPkg.note) + "</p>" +
        '<p style="margin:16px 0 0;font-size:13px;color:var(--muted)">No card is charged online. You pay our team directly using the details shown after you place the order, then upload your receipt.</p>' +
        "</div></aside></div>";

      var svcSel = document.getElementById("order-service");
      var pkgSel = document.getElementById("order-package");
      function refreshSummary() {
        var s = services.find(function (x) { return x.key === svcSel.value; }) || services[0];
        var p = s.packages.find(function (x) { return x.key === pkgSel.value; }) || s.packages[0];
        document.getElementById("sum-service").textContent = s.name;
        document.getElementById("sum-package").textContent = p.name;
        document.getElementById("sum-billing").textContent = p.billing;
        document.getElementById("sum-amount").textContent = p.priceLabel;
        document.getElementById("sum-note").textContent = p.note;
      }
      svcSel.addEventListener("change", function () {
        var s = services.find(function (x) { return x.key === svcSel.value; });
        pkgSel.innerHTML = s.packages.map(function (p) {
          return '<option value="' + esc(p.key) + '">' + esc(p.name) + " — " + esc(p.priceLabel) + "</option>";
        }).join("");
        refreshSummary();
      });
      pkgSel.addEventListener("change", refreshSummary);

      document.getElementById("order-form").addEventListener("submit", async function (e) {
        e.preventDefault();
        var errEl = document.getElementById("order-error");
        var name = document.getElementById("order-name").value.trim();
        var email = document.getElementById("order-email").value.trim();
        errEl.hidden = true;
        if (!name || !email) {
          errEl.textContent = "Please enter your full legal name and email.";
          errEl.hidden = false;
          return;
        }
        var btn = document.getElementById("order-submit");
        btn.disabled = true;
        btn.innerHTML = '<i class="bi bi-hourglass-split"></i> Placing order…';
        try {
          var details = {
            full_legal_name: name,
            email: email,
            entity_name: document.getElementById("order-entity").value.trim(),
            phone: document.getElementById("order-phone").value.trim(),
            state: document.getElementById("order-state").value.trim(),
            notes: document.getElementById("order-notes").value.trim()
          };
          var res = await DWP.apiSend("POST", "/api/services/orders", {
            serviceKey: svcSel.value,
            packageKey: pkgSel.value,
            details: details
          });
          orderId = res.order.id;
          var url = new URL(window.location.href);
          url.searchParams.delete("service");
          url.searchParams.delete("package");
          url.searchParams.set("order", orderId);
          window.history.replaceState({}, "", url.toString());
          methods = (await DWP.apiGet("/api/services/payment-methods")).paymentMethods || [];
          renderOrder(res.order);
          window.scrollTo({ top: 0, behavior: "smooth" });
        } catch (err) {
          btn.disabled = false;
          btn.innerHTML = 'Continue to payment <i class="bi bi-arrow-right"></i>';
          errEl.textContent = err.message || "Could not place the order. Please try again.";
          errEl.hidden = false;
        }
      });
    }

    DWP.onAuth(async function (user) {
      if (!user) {
        main.hidden = true;
        if (authGate) authGate.hidden = false;
        return;
      }
      if (started && !orderId) return;
      started = true;
      if (authGate) authGate.hidden = true;
      main.hidden = false;
      main.innerHTML = '<div class="checkout-card"><p class="checkout-card__sub">Loading…</p></div>';
      try {
        services = await getCatalog();
        if (orderId) {
          var res = await DWP.apiGet("/api/services/orders/" + encodeURIComponent(orderId));
          methods = (await DWP.apiGet("/api/services/payment-methods")).paymentMethods || [];
          renderOrder(res.order);
        } else {
          renderCreateForm();
        }
      } catch (e) {
        main.innerHTML =
          '<div class="checkout-card"><h2>We could not open this page</h2><p class="checkout-card__sub">' +
          esc(e.message || "Please try again.") +
          '</p><a href="private-client.html" class="btn btn-primary">Browse services</a></div>';
      }
    });

    // Auth gate links (kept updated even before auth resolves)
    var next = encodeURIComponent(window.location.pathname + window.location.search);
    var signin = document.getElementById("checkout-signin-btn");
    var signup = document.getElementById("checkout-signup-btn");
    if (signin) signin.href = "login.html?next=" + next;
    if (signup) signup.href = "signup.html";
    if (main) main.hidden = true;
  }

  // ── Dashboard panel ────────────────────────────────────────────────────
  async function renderDashboardPanel() {
    var host = document.getElementById("private-client-panel");
    if (!host) return;
    host.innerHTML = '<p class="pc-panel-empty">Loading your service orders…</p>';
    try {
      var res = await DWP.apiGet("/api/services/orders");
      var orders = res.orders || [];
      if (!orders.length) {
        host.innerHTML =
          '<div class="pc-panel-empty"><i class="bi bi-briefcase"></i><h3 style="margin-bottom:6px">No Private Client orders yet</h3>' +
          "<p>Set up your Wyoming LLC, living trust, asset protection trust or crypto tax plan with our team.</p>" +
          '<a href="private-client.html" class="btn btn-primary" style="margin-top:10px">Explore Private Client services</a></div>';
        return;
      }
      host.innerHTML =
        '<div class="pc-panel-head-actions"><h2>Your Private Client orders</h2><a href="private-client.html" class="btn btn-primary btn-sm"><i class="bi bi-plus-lg"></i> New order</a></div>' +
        orders.map(function (o) {
          var editable = ["awaiting_payment", "proof_submitted"].indexOf(o.status) >= 0;
          return (
            '<article class="pc-order-card">' +
            '<div class="pc-order-card__head"><div><h3 class="pc-order-card__title">' + esc(o.serviceName) + "</h3>" +
            '<p class="pc-order-card__meta">' + esc(o.packageName) + " &middot; " + esc(fmtDate(o.createdAt)) + "</p></div>" +
            statusPill(o.status) +
            "</div>" +
            '<div class="pc-order-card__rows">' +
            "<div><span>Amount</span><strong>" + (Number(o.amount) ? money(o.amount) : "Quoted") + "</strong></div>" +
            "<div><span>Billing</span><strong>" + esc(o.billing || "—") + "</strong></div>" +
            "<div><span>Order</span><strong>" + esc(o.id.slice(0, 8).toUpperCase()) + "</strong></div>" +
            "</div>" +
            (o.adminNote ? '<p style="font-size:13.5px;color:#5b6b73;margin:0 0 12px"><strong>Note from our team:</strong> ' + esc(o.adminNote) + "</p>" : "") +
            '<div class="pc-order-card__actions">' +
            '<a class="btn btn-primary btn-sm" href="private-client-checkout.html?order=' + encodeURIComponent(o.id) + '">' + (editable ? "Pay / upload proof" : "View order") + "</a>" +
            "</div></article>"
          );
        }).join("");
    } catch (e) {
      host.innerHTML = '<p class="pc-panel-empty">Could not load your orders. Please try again.</p>';
    }
  }

  window.DWP.privateClient = {
    STATUS_LABELS: STATUS_LABELS,
    initServicePage: initServicePage,
    initCheckoutPage: initCheckoutPage,
    renderDashboardPanel: renderDashboardPanel
  };

  function boot() {
    if (document.getElementById("service-root")) initServicePage();
    if (document.getElementById("checkout-main")) initCheckoutPage();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
