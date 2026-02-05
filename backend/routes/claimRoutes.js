const express = require("express");
const router = express.Router();
const {
  createClaim,
  getClaims,
  getClaimById,
  updateClaim,
  updateClaimStatus,
  addPart,
  generateReport,
  uploadDocument,
  getClaimDocuments,
  getClaimLogs,
} = require("../controllers/claimController");
const { protect } = require("../middleware/authMiddleware");
const { upload, validateFileSize } = require("../middleware/uploadMiddleware");

console.log("Claim Routes Loaded");

router.route("/").post(protect, createClaim).get(protect, getClaims);

router
  .route("/:id")
  .get(protect, getClaimById)
  .put(protect, updateClaim)
  .patch(protect, updateClaim);

router.route("/:id/status").put(protect, updateClaimStatus);

router.route("/:id/parts").post(protect, addPart);

router.route("/:id/report").post(protect, generateReport);

router.route("/:id/logs").get(protect, getClaimLogs);

// Document upload routes
router
  .route("/:id/documents")
  .post(protect, upload.single("document"), validateFileSize, uploadDocument)
  .get(protect, getClaimDocuments);

module.exports = router;
