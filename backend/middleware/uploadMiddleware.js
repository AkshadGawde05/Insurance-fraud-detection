const multer = require("multer");
const path = require("path");
const fs = require("fs-extra");

// Document type configurations with size and type restrictions
const DOCUMENT_CONFIG = {
  AADHAAR: { maxSize: 2 * 1024 * 1024, types: ["pdf", "png", "jpg", "jpeg"] },
  PAN: { maxSize: 2 * 1024 * 1024, types: ["pdf", "png", "jpg", "jpeg"] },
  FIR_COPY: { maxSize: 5 * 1024 * 1024, types: ["pdf"] },
  RC: { maxSize: 2 * 1024 * 1024, types: ["pdf", "png", "jpg", "jpeg"] },
  DL: { maxSize: 2 * 1024 * 1024, types: ["pdf", "png", "jpg", "jpeg"] },
  POLICY: { maxSize: 5 * 1024 * 1024, types: ["pdf"] },
  TAX_RECEIPT: {
    maxSize: 2 * 1024 * 1024,
    types: ["pdf", "png", "jpg", "jpeg"],
  },
  SALES_INVOICE: {
    maxSize: 2 * 1024 * 1024,
    types: ["pdf", "png", "jpg", "jpeg"],
  },
  INSURANCE: { maxSize: 5 * 1024 * 1024, types: ["pdf"] },
  CLAIM_FORM: { maxSize: 5 * 1024 * 1024, types: ["pdf"] },
  CLAIM_INTIMATION: { maxSize: 5 * 1024 * 1024, types: ["pdf"] },
  SATISFACTION_VOUCHER: {
    maxSize: 2 * 1024 * 1024,
    types: ["pdf", "png", "jpg", "jpeg"],
  },
  PAYMENT_RECEIPT: {
    maxSize: 2 * 1024 * 1024,
    types: ["pdf", "png", "jpg", "jpeg"],
  },
  FINAL_BILL: { maxSize: 5 * 1024 * 1024, types: ["pdf"] },
  VIDEO: { maxSize: 30 * 1024 * 1024, types: ["mp4", "mov", "avi"] },
};

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const claimId = req.params.id;
    if (!claimId) {
      return cb(new Error("Claim ID is required"));
    }

    const uploadDir = path.join(__dirname, "../uploads/claims", claimId);

    // Ensure directory exists synchronously
    try {
      fs.ensureDirSync(uploadDir);
      cb(null, uploadDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const documentType = req.body.documentType || "UNKNOWN";
    const ext = path.extname(file.originalname).toLowerCase();
    const timestamp = Date.now();
    const filename = `${documentType}_${timestamp}${ext}`;
    cb(null, filename);
  },
});

// File filter with validation
const fileFilter = (req, file, cb) => {
  // Get file extension
  const ext = path.extname(file.originalname).toLowerCase().replace(".", "");

  // Allow common document and image types
  const allowedTypes = ["pdf", "png", "jpg", "jpeg", "mp4", "mov", "avi"];

  if (!allowedTypes.includes(ext)) {
    return cb(
      new Error(`Invalid file type. Allowed types: ${allowedTypes.join(", ")}`),
      false,
    );
  }

  // Validate mime type
  const allowedMimeTypes = {
    pdf: "application/pdf",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    mp4: "video/mp4",
    mov: "video/quicktime",
    avi: "video/x-msvideo",
  };

  const expectedMimeType = allowedMimeTypes[ext];
  if (expectedMimeType && file.mimetype !== expectedMimeType) {
    return cb(
      new Error(
        `Invalid mime type. Expected ${expectedMimeType}, got ${file.mimetype}`,
      ),
      false,
    );
  }

  cb(null, true);
};

// Create multer upload instance
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 30 * 1024 * 1024, // Max 30MB (will be validated per document type)
  },
});

// Middleware to validate file size per document type
const validateFileSize = (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  const documentType = req.body.documentType;

  if (!documentType) {
    return res.status(400).json({ message: "Document type is required" });
  }

  const config = DOCUMENT_CONFIG[documentType];

  if (!config) {
    // Delete the uploaded file
    fs.unlink(req.file.path, (err) => {
      if (err) console.error("Error deleting file:", err);
    });

    return res.status(400).json({
      message: `Invalid document type: ${documentType}. Valid types: ${Object.keys(DOCUMENT_CONFIG).join(", ")}`,
    });
  }

  // Check file extension against document type config
  const ext = path
    .extname(req.file.originalname)
    .toLowerCase()
    .replace(".", "");

  if (!config.types.includes(ext)) {
    // Delete the uploaded file
    fs.unlink(req.file.path, (err) => {
      if (err) console.error("Error deleting file:", err);
    });

    return res.status(400).json({
      message: `Invalid file type for ${documentType}. Allowed types: ${config.types.join(", ")}`,
    });
  }

  if (req.file.size > config.maxSize) {
    // Delete the uploaded file
    fs.unlink(req.file.path, (err) => {
      if (err) console.error("Error deleting oversized file:", err);
    });

    return res.status(400).json({
      message: `File size exceeds limit for ${documentType}. Maximum allowed: ${(config.maxSize / (1024 * 1024)).toFixed(1)}MB`,
    });
  }

  next();
};

module.exports = {
  upload,
  validateFileSize,
  DOCUMENT_CONFIG,
};
