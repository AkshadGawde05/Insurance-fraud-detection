const express = require("express");
const router = express.Router();
const {
  authUser,
  registerUser,
  updateUser,
  deleteUser,
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

router.post("/", registerUser);
router.post("/login", authUser);
router.get("/", protect, async (req, res) => {
  try {
    const User = require("../models/User");
    const { roles } = req.query;

    let query = {};
    if (roles) {
      const roleArray = roles.split(",").map((r) => r.trim().toLowerCase());
      // Search in both 'role' field and 'type' field
      query.$or = [{ role: { $in: roleArray } }, { type: { $in: roleArray } }];
    }

    console.log("User query:", JSON.stringify(query, null, 2));
    const users = await User.find(query).select("-password");
    console.log(
      "Found users:",
      users.length,
      "Users:",
      users.map((u) => ({
        id: u._id,
        name: u.firstName,
        type: u.type,
        role: u.role,
      })),
    );
    res.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ message: "Failed to fetch users" });
  }
});
router.put("/:id", protect, updateUser);
router.delete("/:id", protect, deleteUser);

module.exports = router;
