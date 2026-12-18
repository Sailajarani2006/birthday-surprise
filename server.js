const path = require("path");
const crypto = require("crypto");
const express = require("express");
const multer = require("multer");
const {
  UPLOADS_DIR,
  ensureStorageDirs,
  getBySlug,
  createCelebration,
  updateCelebration,
} = require("./lib/store");

ensureStorageDirs();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = __dirname;

app.use(express.json({ limit: "2mb" }));

// Serve only safe frontend & uploaded directories (never data/celebrations.json)
app.use(["/css", "/b/css"], express.static(path.join(ROOT_DIR, "css")));
app.use(["/js", "/b/js"], express.static(path.join(ROOT_DIR, "js")));
app.use(["/assets", "/b/assets"], express.static(path.join(ROOT_DIR, "assets")));
app.use(["/uploads", "/b/uploads"], express.static(UPLOADS_DIR));

const ALLOWED_IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"]);
const ALLOWED_AUDIO_EXT = new Set([".mp3", ".wav", ".ogg", ".m4a"]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const safeExt = ALLOWED_IMAGE_EXT.has(ext) || ALLOWED_AUDIO_EXT.has(ext) ? ext : "";
    cb(null, `${Date.now()}-${crypto.randomUUID()}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB max per file
    files: 12,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const mime = (file.mimetype || "").toLowerCase();
    const isImage = ALLOWED_IMAGE_EXT.has(ext) && mime.startsWith("image/");
    const isAudio = ALLOWED_AUDIO_EXT.has(ext) && mime.startsWith("audio/");
    if (isImage || isAudio) {
      cb(null, true);
    } else {
      cb(new Error("Only image files (.jpg, .png, .webp, .gif, .svg) or audio files (.mp3, .wav, .ogg) are allowed."));
    }
  },
});

// ============================================================================
// API ROUTES
// ============================================================================

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "birthday-celebration-webapp" });
});

app.post("/api/upload", upload.array("files", 12), (req, res) => {
  const uploaded = (req.files || []).map((file) => ({
    url: `/uploads/${file.filename}`,
    originalName: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
  }));

  if (uploaded.length === 0) {
    return res.status(400).json({ error: "No valid files were uploaded." });
  }

  return res.status(201).json({ files: uploaded });
});

app.get("/api/celebrations/:slug", (req, res) => {
  const celebration = getBySlug(req.params.slug);
  if (!celebration) {
    return res.status(404).json({ error: "Birthday celebration not found." });
  }
  return res.json({ celebration });
});

app.post("/api/celebrations", (req, res) => {
  if (!req.body || !req.body.recipientName || !String(req.body.recipientName).trim()) {
    return res.status(400).json({ error: "Please enter the birthday person's name." });
  }
  const result = createCelebration(req.body);
  return res.status(201).json({
    slug: result.slug,
    shareUrl: `/b/${result.slug}`,
    editToken: result.editToken,
    celebration: result.celebration,
  });
});

app.put("/api/celebrations/:slug", (req, res) => {
  const token = req.get("x-edit-token") || (req.body && req.body.editToken);
  const result = updateCelebration(req.params.slug, token, req.body || {});
  if (result.error === "not_found") {
    return res.status(404).json({ error: "Birthday celebration not found." });
  }
  if (result.error === "unauthorized") {
    return res.status(403).json({ error: "Invalid or missing edit token." });
  }
  return res.json({
    slug: result.slug,
    shareUrl: `/b/${result.slug}`,
    celebration: result.celebration,
  });
});

// ============================================================================
// PAGE ROUTES
// ============================================================================

app.get("/", (_req, res) => {
  res.sendFile(path.join(ROOT_DIR, "index.html"));
});

app.get("/create", (_req, res) => {
  res.sendFile(path.join(ROOT_DIR, "create.html"));
});

app.get("/b/:slug", (_req, res) => {
  res.sendFile(path.join(ROOT_DIR, "index.html"));
});

// Error handler for Multer & unexpected errors
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError || err) {
    return res.status(400).json({ error: err.message || "Request failed." });
  }
  return res.status(500).json({ error: "Internal server error." });
});

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`Birthday Celebration Web App running at http://localhost:${PORT}`);
});

// Prevent intermittent 502 Bad Gateway errors behind Render's reverse proxy
server.keepAliveTimeout = 120 * 1000;
server.headersTimeout = 120 * 1000;
