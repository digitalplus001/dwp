const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const { v2: cloudinary } = require("cloudinary");
const config = require("../config");
const { query } = require("../db/pool");
const { requireAuth, requireAdmin, isAdminUser } = require("../middleware/auth");
const { notifyUser, notifyAdmins } = require("../lib/notify");
const { publicCatalog, findService, findPackage } = require("../lib/services-catalog");

const router = express.Router();

const ORDER_STATUSES = ["awaiting_payment", "proof_submitted", "paid", "in_progress", "completed", "cancelled"];
const CLIENT_CANCELLABLE = ["awaiting_payment", "proof_submitted"];

// ---------------------------------------------------------------------------
// Payment methods: crypto only. Built from the deposit wallet addresses that
// the admin sets in Admin → Wallet Addresses (site_config "depositWallets").
// Each asset/network with a wallet address becomes one payment option.
// ---------------------------------------------------------------------------
const WALLETS_KEY = "depositWallets";

async function loadPaymentMethods() {
  const { rows } = await query("SELECT value FROM site_config WHERE key = $1", [WALLETS_KEY]);
  const wallets = rows[0] && rows[0].value && typeof rows[0].value === "object" ? rows[0].value : {};
  const methods = [];
  Object.keys(wallets).forEach((symbol) => {
    const asset = wallets[symbol] || {};
    const assetLabel = String(asset.label || symbol);
    const networks = Array.isArray(asset.networks) ? asset.networks : [];
    networks.forEach((net, idx) => {
      const address = String((net && net.address) || "").trim();
      if (!address) return;
      const networkLabel = String((net && net.label) || symbol);
      const networkId = String((net && net.id) || idx);
      methods.push({
        id: "crypto-" + String(symbol).toLowerCase() + "-" + networkId,
        label: symbol + " — " + networkLabel,
        type: "Crypto",
        icon: "bi-currency-bitcoin",
        enabled: true,
        lines: [
          "Asset: " + assetLabel + " (" + symbol + ")",
          "Network: " + networkLabel,
          "Wallet address: " + address,
        ],
        instructions:
          "Send the payment in " + symbol + " on " + networkLabel + " only. Use the correct network, or the funds can be lost. Then upload your transaction hash or screenshot below.",
      });
    });
  });
  return methods;
}

// ---------------------------------------------------------------------------
// Proof uploads (Cloudinary when configured, local disk otherwise)
// ---------------------------------------------------------------------------
const ALLOWED_MIME = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/heic",
  "image/heif",
  "application/pdf",
];
const useCloudinary = config.cloudinary.enabled;
if (useCloudinary) {
  cloudinary.config({
    cloud_name: config.cloudinary.cloudName,
    api_key: config.cloudinary.apiKey,
    api_secret: config.cloudinary.apiSecret,
    secure: true,
  });
}

function uploadToCloudinary(file, userId) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "dwp/service-proofs/" + String(userId), resource_type: "auto", overwrite: false },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    stream.end(file.buffer);
  });
}

const upload = multer({
  storage: useCloudinary
    ? multer.memoryStorage()
    : multer.diskStorage({
        destination(req, file, cb) {
          const dir = path.join(config.uploadDir, "service-proofs", String(req.user.id));
          fs.mkdirSync(dir, { recursive: true });
          cb(null, dir);
        },
        filename(req, file, cb) {
          const safe = path.basename(file.originalname || "proof").replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
          cb(null, `${Date.now()}_${safe}`);
        },
      }),
  limits: { fileSize: 4 * 1024 * 1024 },
  fileFilter(req, file, cb) {
    if (ALLOWED_MIME.includes((file.mimetype || "").toLowerCase())) return cb(null, true);
    const err = new Error("Unsupported file type. Upload a JPG, PNG, GIF, WEBP, HEIC or PDF.");
    err.code = "storage/unsupported-file-type";
    return cb(err);
  },
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function mapOrder(row) {
  return {
    id: String(row.id),
    userId: row.user_id ? String(row.user_id) : undefined,
    serviceKey: row.service_key,
    packageKey: row.package_key,
    serviceName: row.service_name,
    packageName: row.package_name,
    amount: Number(row.amount),
    billing: row.billing,
    details: row.details || {},
    status: row.status,
    paymentMethod: row.payment_method || "",
    paymentRef: row.payment_ref || "",
    proofUrl: row.proof_url || "",
    proofName: row.proof_name || "",
    adminNote: row.admin_note || "",
    paidAt: row.paid_at || null,
    completedAt: row.completed_at || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    userEmail: row.user_email || undefined,
    userName: row.user_name || undefined,
  };
}

function cleanDetails(input) {
  const out = {};
  if (!input || typeof input !== "object") return out;
  Object.keys(input)
    .slice(0, 30)
    .forEach((key) => {
      const value = input[key];
      if (typeof value === "string") out[String(key).slice(0, 60)] = value.slice(0, 2000);
      else if (typeof value === "number" || typeof value === "boolean") out[String(key).slice(0, 60)] = value;
    });
  return out;
}

function isUuid(value) {
  return /^[0-9a-f-]{36}$/i.test(String(value || ""));
}

// ---------------------------------------------------------------------------
// Public catalog + signed-in payment details
// ---------------------------------------------------------------------------
router.get("/catalog", (req, res) => {
  res.json({ services: publicCatalog() });
});

router.get("/payment-methods", requireAuth, async (req, res) => {
  const methods = (await loadPaymentMethods()).filter((m) => m.enabled);
  res.json({ paymentMethods: methods });
});

// ---------------------------------------------------------------------------
// Client orders
// ---------------------------------------------------------------------------
router.get("/orders", requireAuth, async (req, res) => {
  const { rows } = await query(
    "SELECT * FROM service_orders WHERE user_id = $1 ORDER BY created_at DESC LIMIT 200",
    [req.user.id]
  );
  res.json({ orders: rows.map(mapOrder) });
});

router.post("/orders", requireAuth, async (req, res) => {
  const body = req.body || {};
  const service = findService(body.serviceKey);
  const pkg = findPackage(body.serviceKey, body.packageKey);
  if (!service || !pkg) {
    return res.status(400).json({ error: { code: "invalid-argument", message: "Unknown service or package." } });
  }

  const { rows } = await query(
    `INSERT INTO service_orders
       (user_id, service_key, package_key, service_name, package_name, amount, billing, details, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, 'awaiting_payment')
     RETURNING *`,
    [
      req.user.id,
      service.key,
      pkg.key,
      service.name,
      pkg.name,
      Number(pkg.amount) || 0,
      pkg.billing || "",
      JSON.stringify(cleanDetails(body.details)),
    ]
  );

  notifyAdmins({
    type: "system",
    title: "New Private Client order",
    body: `${req.user.email} started: ${service.name} — ${pkg.name}`,
    link: "admin.html",
  }).catch(() => {});

  res.status(201).json({ order: mapOrder(rows[0]) });
});

router.get("/orders/:id", requireAuth, async (req, res) => {
  if (!isUuid(req.params.id)) {
    return res.status(404).json({ error: { code: "not-found", message: "Order not found." } });
  }
  const { rows } = await query("SELECT * FROM service_orders WHERE id = $1", [req.params.id]);
  const row = rows[0];
  if (!row || (String(row.user_id) !== String(req.user.id) && !isAdminUser(req.user))) {
    return res.status(404).json({ error: { code: "not-found", message: "Order not found." } });
  }
  res.json({ order: mapOrder(row) });
});

router.post("/orders/:id/cancel", requireAuth, async (req, res) => {
  if (!isUuid(req.params.id)) {
    return res.status(404).json({ error: { code: "not-found", message: "Order not found." } });
  }
  const { rows } = await query("SELECT * FROM service_orders WHERE id = $1 AND user_id = $2", [req.params.id, req.user.id]);
  if (!rows[0]) return res.status(404).json({ error: { code: "not-found", message: "Order not found." } });
  if (!CLIENT_CANCELLABLE.includes(rows[0].status)) {
    return res.status(409).json({ error: { code: "failed-precondition", message: "This order can no longer be cancelled. Contact support." } });
  }
  const updated = await query(
    "UPDATE service_orders SET status = 'cancelled', updated_at = now() WHERE id = $1 RETURNING *",
    [req.params.id]
  );
  res.json({ order: mapOrder(updated.rows[0]) });
});

router.post("/orders/:id/proof", requireAuth, (req, res) => {
  if (process.env.VERCEL && !useCloudinary) {
    return res.status(503).json({
      error: { code: "storage/not-configured", message: "Proof uploads are not configured. Set the CLOUDINARY_* environment variables." },
    });
  }
  upload.single("file")(req, res, async (err) => {
    if (err) {
      return res.status(400).json({
        error: {
          code: err.code === "LIMIT_FILE_SIZE" ? "storage/file-too-large" : "storage/invalid-file",
          message: err.code === "LIMIT_FILE_SIZE" ? "File is too large. Maximum size is 4 MB." : err.message,
        },
      });
    }
    if (!isUuid(req.params.id)) {
      return res.status(404).json({ error: { code: "not-found", message: "Order not found." } });
    }
    const { rows } = await query("SELECT * FROM service_orders WHERE id = $1 AND user_id = $2", [req.params.id, req.user.id]);
    const order = rows[0];
    if (!order) return res.status(404).json({ error: { code: "not-found", message: "Order not found." } });
    if (["paid", "in_progress", "completed", "cancelled"].includes(order.status)) {
      return res.status(409).json({ error: { code: "failed-precondition", message: "This order is already closed." } });
    }
    if (!req.file) {
      return res.status(400).json({ error: { code: "storage/no-file", message: "Upload a payment receipt or screenshot." } });
    }

    const reference = String((req.body && req.body.reference) || "").trim().slice(0, 200);
    const method = String((req.body && req.body.paymentMethod) || "").trim().slice(0, 80);

    let relPath;
    let url;
    if (useCloudinary) {
      try {
        const result = await uploadToCloudinary(req.file, req.user.id);
        relPath = result.public_id;
        url = result.secure_url;
      } catch (cloudErr) {
        console.error("Cloudinary service proof upload failed:", cloudErr && cloudErr.message);
        return res.status(502).json({ error: { code: "storage/upload-failed", message: "Could not upload the file. Please try again." } });
      }
    } else {
      relPath = path.posix.join("service-proofs", String(req.user.id), req.file.filename);
      url = `${config.publicUrl}/uploads/${relPath}`;
    }

    const updated = await query(
      `UPDATE service_orders
          SET proof_path = $2, proof_url = $3, proof_name = $4, payment_ref = $5,
              payment_method = COALESCE(NULLIF($6, ''), payment_method),
              status = 'proof_submitted', updated_at = now()
        WHERE id = $1
        RETURNING *`,
      [order.id, relPath, url, req.file.originalname || "proof", reference, method]
    );

    notifyAdmins({
      type: "system",
      title: "Payment proof submitted",
      body: `${req.user.email} — ${order.service_name}: ${order.package_name}`,
      link: "admin.html",
    }).catch(() => {});
    notifyUser(req.user.id, {
      type: "system",
      title: "Payment proof received",
      body: `We received your proof for ${order.service_name}. Our team will review it shortly.`,
      link: "dashboard.html?tab=private-client",
    }).catch(() => {});

    res.json({ order: mapOrder(updated.rows[0]) });
  });
});

// ---------------------------------------------------------------------------
// Admin: orders + payment details
// ---------------------------------------------------------------------------
router.get("/admin/orders", requireAuth, requireAdmin, async (req, res) => {
  const { rows } = await query(
    `SELECT o.*, u.email AS user_email, COALESCE(a.full_name, u.display_name, '') AS user_name
       FROM service_orders o
       JOIN users u ON u.id = o.user_id
       LEFT JOIN applications a ON a.user_id = o.user_id
      ORDER BY o.created_at DESC
      LIMIT 500`
  );
  res.json({ orders: rows.map(mapOrder) });
});

router.patch("/admin/orders/:id", requireAuth, requireAdmin, async (req, res) => {
  if (!isUuid(req.params.id)) {
    return res.status(404).json({ error: { code: "not-found", message: "Order not found." } });
  }
  const body = req.body || {};
  const { rows } = await query("SELECT * FROM service_orders WHERE id = $1", [req.params.id]);
  const order = rows[0];
  if (!order) return res.status(404).json({ error: { code: "not-found", message: "Order not found." } });

  const status = body.status !== undefined ? String(body.status) : order.status;
  if (!ORDER_STATUSES.includes(status)) {
    return res.status(400).json({ error: { code: "invalid-argument", message: "Unknown order status." } });
  }
  const adminNote = body.adminNote !== undefined ? String(body.adminNote || "").slice(0, 2000) : order.admin_note;
  let amount = order.amount;
  if (body.amount !== undefined) {
    const next = Number(body.amount);
    if (!Number.isFinite(next) || next < 0) {
      return res.status(400).json({ error: { code: "invalid-argument", message: "Amount must be a positive number." } });
    }
    amount = next;
  }

  const nowPaid = ["paid", "in_progress", "completed"].includes(status);
  const updated = await query(
    `UPDATE service_orders
        SET status = $2, admin_note = $3, amount = $4,
            paid_at = CASE WHEN $5 AND paid_at IS NULL THEN now() ELSE paid_at END,
            completed_at = CASE WHEN $2 = 'completed' AND completed_at IS NULL THEN now() ELSE completed_at END,
            updated_at = now()
      WHERE id = $1
      RETURNING *`,
    [order.id, status, adminNote, amount, nowPaid]
  );

  if (status !== order.status) {
    const titles = {
      awaiting_payment: "Order reopened",
      proof_submitted: "Payment proof under review",
      paid: "Payment confirmed",
      in_progress: "Your engagement has started",
      completed: "Service completed",
      cancelled: "Order cancelled",
    };
    notifyUser(order.user_id, {
      type: "system",
      title: titles[status] || "Your service order was updated",
      body: `${order.service_name} — ${order.package_name}${adminNote ? ": " + adminNote.slice(0, 200) : ""}`,
      link: "dashboard.html?tab=private-client",
    }).catch(() => {});
  }

  res.json({ order: mapOrder(updated.rows[0]) });
});

router.get("/admin/payment-methods", requireAuth, requireAdmin, async (req, res) => {
  res.json({ paymentMethods: await loadPaymentMethods() });
});

module.exports = router;
