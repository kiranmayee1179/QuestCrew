
const express = require("express");

const {
    getProfile,
    getAllUsers,
    updateAvatar
} = require("../controllers/userController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/profile", authMiddleware, getProfile);

router.put("/profile/avatar", authMiddleware, updateAvatar);

// Get all users for team invitations
router.get("/", authMiddleware, getAllUsers);

module.exports = router;
