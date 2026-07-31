const multer = require("multer");
const path = require("path");
const fs = require("fs");

const uploadDir = path.join(__dirname, "..", "..", "uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}-${safe}`);
  },
});

const imageFilter = (_req, file, cb) => {
  const allowedExt = /jpeg|jpg|png|webp|gif|heic|heif|bmp|avif/i;
  const ext = path.extname(file.originalname || "").slice(1);
  const mime = String(file.mimetype || "").toLowerCase();
  const mimeOk = mime.startsWith("image/") || allowedExt.test(mime.split("/")[1] || "");
  const extOk = !ext || allowedExt.test(ext);
  // Be permissive for mobile camera uploads with odd MIME types
  if (mimeOk || extOk || !mime) return cb(null, true);
  cb(new Error("Only image files are allowed (jpeg, jpg, png, webp, gif)"));
};

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: imageFilter,
});

module.exports = { upload, uploadDir };
