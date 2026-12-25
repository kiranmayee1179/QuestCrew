const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const {
    joinChallenge,
    getChallengeParticipants,
    leaveChallenge,
    getMyRegistrations
} = require("../controllers/registrationController");

// Join a challenge
router.post("/:id/join", authMiddleware, joinChallenge);

// Get challenge participants
router.get("/:id/participants", authMiddleware, getChallengeParticipants);
// Leave a challenge
router.delete("/:id/leave", authMiddleware, leaveChallenge);
router.get("/my", authMiddleware, getMyRegistrations);

module.exports = router;