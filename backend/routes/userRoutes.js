
const express = require("express");

const {
    getProfile,
    getAllUsers
} = require("../controllers/userController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/profile", authMiddleware, getProfile);

// Get all users for team invitations
router.get("/", authMiddleware, getAllUsers);

module.exports = router;
