
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    createTeam,
    joinTeam,
    getTeamDetails,
    removeTeamMember,
    getChallengeTeams,
    deleteTeam,
    sendTeamInvitation,
    getTeamInvitations,
    respondToTeamInvitation
} = require("../controllers/teamController");

// Create a team
router.post("/:challengeId", authMiddleware, createTeam);

// Join a team
router.post("/join/:teamId", authMiddleware, joinTeam);

// Team details
router.get("/details/:teamId", authMiddleware, getTeamDetails);

// Remove a team member
router.delete(
    "/:teamId/members/:memberId",
    authMiddleware,
    removeTeamMember
);

// Get teams for a challenge
router.get("/challenge/:challengeId", authMiddleware, getChallengeTeams);

// Delete a team
router.delete("/:teamId", authMiddleware, deleteTeam);

// Send invitation
router.post(
    "/:teamId/invite",
    authMiddleware,
    sendTeamInvitation
);

// Get received invitations
router.get(
    "/invitations",
    authMiddleware,
    getTeamInvitations
);

// Accept or reject invitation
router.put(
    "/invitations/:invitationId",
    authMiddleware,
    respondToTeamInvitation
);

module.exports = router;
