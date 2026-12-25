const express = require("express");

const {
    registerUser,
    loginUser,
    forgotPassword,
    resetPassword,
    changePassword
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

// Protected change password route
router.post(
    "/change-password",
    authMiddleware,
    changePassword
);

module.exports = router;