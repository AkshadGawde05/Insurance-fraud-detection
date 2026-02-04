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
} = require("../controllers/claimController");
const { protect } = require("../middleware/authMiddleware");

console.log("Claim Routes Loaded");

router.route("/").post(protect, createClaim).get(protect, getClaims);

router.route("/:id").get(protect, getClaimById).put(protect, updateClaim);

router.route("/:id/status").put(protect, updateClaimStatus);

router.route("/:id/parts").post(protect, addPart);

router.route("/:id/report").post(protect, generateReport);

module.exports = router;
