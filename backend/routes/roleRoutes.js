const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");

// @desc    Get available roles
// @route   GET /api/roles
// @access  Private
router.get("/", protect, async (req, res) => {
  try {
    const User = require("../models/User");
    // Get role enum values from the User schema
    const roleEnum = User.schema.path("role").enumValues;

    // Return roles with labels
    const roles = roleEnum.map((role) => ({
      value: role,
      label: role.charAt(0).toUpperCase() + role.slice(1),
    }));

    res.json(roles);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch roles" });
  }
});

module.exports = router;
