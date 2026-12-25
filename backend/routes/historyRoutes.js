const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const {
    getVerificationHistory
} = require("../controllers/historyController");

router.get("/", authMiddleware, getVerificationHistory);

module.exports = router;