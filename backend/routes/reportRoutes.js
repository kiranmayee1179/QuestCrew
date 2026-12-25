const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const { generateUserReport } = require("../controllers/reportController");

router.get(
    "/users",
    authMiddleware,
    roleMiddleware("Admin"),
    generateUserReport
);

module.exports = router;