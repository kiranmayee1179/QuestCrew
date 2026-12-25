const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
    getPendingSubmissions,
    reviewSubmission,
    viewSubmissionProof
} = require("../controllers/verificationController");

// Admin: Get pending submissions
router.get(
    "/pending",
    authMiddleware,
    roleMiddleware("Admin"),
    getPendingSubmissions
);

// View uploaded proof securely
router.get(
    "/:id/proof",
    authMiddleware,
    viewSubmissionProof
);

// Approve or reject submission
router.put(
    "/:id/review",
    authMiddleware,
    reviewSubmission
);

module.exports = router;