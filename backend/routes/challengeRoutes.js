
const express = require("express");

const {
    createChallenge,
    getAllChallenges,
    getChallengeById,
    updateChallenge,
    deleteChallenge
} = require("../controllers/challengeController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Get all challenges
router.get("/", getAllChallenges);

// Get challenge by ID
router.get("/:id", getChallengeById);

// Create a new challenge
router.post("/", authMiddleware, createChallenge);

// Update an existing challenge
router.put("/:id", authMiddleware, updateChallenge);
// Delete a challenge
router.delete("/:id", authMiddleware, deleteChallenge);

module.exports = router;
