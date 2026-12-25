
const Notification = require("../models/Notification");

// 1. CREATE TEAM
const createTeam = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = req.user.userId;
        const challengeId = req.params.challengeId;
        const { team_name } = req.body || {};

        if (!team_name || !team_name.trim()) {
            return res.status(400).json({ message: "Team name is required" });
        }

        const challenge = await db.get(
            `SELECT * FROM Challenges WHERE challenge_id = ?`,
            [challengeId]
        );

        if (!challenge) {
            return res.status(404).json({ message: "Challenge not found" });
        }

        if (challenge.participation_type.toLowerCase() !== "team") {
            return res.status(400).json({
                message: "Teams can only be created for team-based challenges"
            });
        }

        const existingTeam = await db.get(
            `SELECT * FROM Teams
             WHERE LOWER(team_name) = LOWER(?) AND challenge_id = ?`,
            [team_name.trim(), challengeId]
        );

        if (existingTeam) {
            return res.status(409).json({
                message: "A team with this name already exists in this challenge"
            });
        }

        const team = await db.run(
            `INSERT INTO Teams (team_name, created_by, challenge_id)
             VALUES (?, ?, ?)`,
            [team_name.trim(), userId, challengeId]
        );

        await db.run(
            `INSERT INTO Team_Members (team_id, user_id) VALUES (?, ?)`,
            [team.lastID, userId]
        );

        try {
            const users = await db.all(
                `SELECT user_id FROM Users WHERE user_id != ?`,
                [userId]
            );

            if (users.length > 0) {
                await Notification.insertMany(
                    users.map(user => ({
                        userId: user.user_id,
                        title: "New Team Created! 👥",
                        message: `A new team "${team_name.trim()}" has been created for challenge "${challenge.title}".`,
                        type: "TEAM"
                    }))
                );
            }
        } catch (error) {
            console.error("Team creation notification error:", error.message);
        }

        return res.status(201).json({
            message: "Team created successfully",
            teamId: team.lastID,
            teamName: team_name.trim(),
            challengeId,
            createdBy: userId
        });

    } catch (error) {
        console.error("Create team error:", error.message);
        return res.status(500).json({ message: "Server error while creating team" });
    }
};


// 2. JOIN TEAM
const joinTeam = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = req.user.userId;
        const teamId = req.params.teamId;

        const team = await db.get(
            `SELECT * FROM Teams WHERE team_id = ?`,
            [teamId]
        );

        if (!team) {
            return res.status(404).json({ message: "Team not found" });
        }

        const existingMember = await db.get(
            `SELECT * FROM Team_Members WHERE team_id = ? AND user_id = ?`,
            [teamId, userId]
        );

        if (existingMember) {
            return res.status(409).json({
                message: "You are already a member of this team"
            });
        }

        const challenge = await db.get(
            `SELECT * FROM Challenges WHERE challenge_id = ?`,
            [team.challenge_id]
        );

        if (!challenge || challenge.participation_type.toLowerCase() !== "team") {
            return res.status(400).json({
                message: "This team is not linked to a team-based challenge"
            });
        }

        await db.run(
            `INSERT INTO Team_Members (team_id, user_id) VALUES (?, ?)`,
            [teamId, userId]
        );

        try {
            const joiningUser = await db.get(
                `SELECT name FROM Users WHERE user_id = ?`,
                [userId]
            );

            await Notification.create({
                userId: team.created_by,
                title: "New Team Member! 🎉",
                message: `${joiningUser?.name || "A user"} joined your team "${team.team_name}".`,
                type: "TEAM"
            });
        } catch (error) {
            console.error("Team join notification error:", error.message);
        }

        return res.status(201).json({
            message: "Joined team successfully",
            teamId: Number(teamId),
            userId
        });

    } catch (error) {
        console.error("Join team error:", error.message);
        return res.status(500).json({ message: "Server error while joining team" });
    }
};


// 3. GET TEAM DETAILS
const getTeamDetails = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const teamId = req.params.teamId;

        const team = await db.get(
            `SELECT Teams.team_id, Teams.team_name, Teams.challenge_id,
                    Teams.created_by, Users.name AS creator_name
             FROM Teams
             JOIN Users ON Teams.created_by = Users.user_id
             WHERE Teams.team_id = ?`,
            [teamId]
        );

        if (!team) {
            return res.status(404).json({ message: "Team not found" });
        }

        const members = await db.all(
            `SELECT Users.user_id, Users.name, Users.email
             FROM Team_Members
             JOIN Users ON Team_Members.user_id = Users.user_id
             WHERE Team_Members.team_id = ?`,
            [teamId]
        );

        return res.status(200).json({
            message: "Team details retrieved successfully",
            team,
            totalMembers: members.length,
            members
        });

    } catch (error) {
        console.error("Get team details error:", error.message);
        return res.status(500).json({
            message: "Server error while retrieving team details"
        });
    }
};


// 4. REMOVE TEAM MEMBER
const removeTeamMember = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const teamId = req.params.teamId;
        const memberId = Number(req.params.memberId);
        const userId = req.user.userId;

        const team = await db.get(
            `SELECT * FROM Teams WHERE team_id = ?`,
            [teamId]
        );

        if (!team) {
            return res.status(404).json({ message: "Team not found" });
        }

        if (Number(team.created_by) !== Number(userId)) {
            return res.status(403).json({
                message: "Only the team creator can remove members"
            });
        }

        if (memberId === Number(team.created_by)) {
            return res.status(400).json({
                message: "Team creator cannot be removed"
            });
        }

        const result = await db.run(
            `DELETE FROM Team_Members WHERE team_id = ? AND user_id = ?`,
            [teamId, memberId]
        );

        if (result.changes === 0) {
            return res.status(404).json({ message: "Team member not found" });
        }

        try {
            await Notification.create({
                userId: memberId,
                title: "Removed from Team",
                message: `You have been removed from the team "${team.team_name}".`,
                type: "TEAM"
            });
        } catch (error) {
            console.error("Team removal notification error:", error.message);
        }

        return res.status(200).json({
            message: "Team member removed successfully",
            teamId: Number(teamId),
            removedUserId: memberId
        });

    } catch (error) {
        console.error("Remove team member error:", error.message);
        return res.status(500).json({
            message: "Server error while removing team member"
        });
    }
};


// 5. GET CHALLENGE TEAMS
const getChallengeTeams = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const challengeId = req.params.challengeId;

        const challenge = await db.get(
            `SELECT * FROM Challenges WHERE challenge_id = ?`,
            [challengeId]
        );

        if (!challenge) {
            return res.status(404).json({ message: "Challenge not found" });
        }

        const teams = await db.all(
            `SELECT Teams.team_id, Teams.team_name, Teams.created_by,
                    Users.name AS creator_name,
                    COUNT(Team_Members.user_id) AS total_members
             FROM Teams
             JOIN Users ON Teams.created_by = Users.user_id
             LEFT JOIN Team_Members ON Teams.team_id = Team_Members.team_id
             WHERE Teams.challenge_id = ?
             GROUP BY Teams.team_id`,
            [challengeId]
        );

        return res.status(200).json({
            message: "Challenge teams retrieved successfully",
            challengeId: Number(challengeId),
            totalTeams: teams.length,
            teams
        });

    } catch (error) {
        console.error("Get challenge teams error:", error.message);
        return res.status(500).json({
            message: "Server error while retrieving teams"
        });
    }
};


// 6. DELETE TEAM
const deleteTeam = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const teamId = req.params.teamId;
        const userId = req.user.userId;

        const team = await db.get(
            `SELECT * FROM Teams WHERE team_id = ?`,
            [teamId]
        );

        if (!team) {
            return res.status(404).json({ message: "Team not found" });
        }

        if (Number(team.created_by) !== Number(userId)) {
            return res.status(403).json({
                message: "Only the team creator can delete this team"
            });
        }

        const registration = await db.get(
            `SELECT * FROM Registrations WHERE team_id = ?`,
            [teamId]
        );

        if (registration) {
            return res.status(409).json({
                message: "Cannot delete a team that has challenge registrations"
            });
        }

        await db.run(`DELETE FROM Team_Invitations WHERE team_id = ?`, [teamId]);
        await db.run(`DELETE FROM Team_Members WHERE team_id = ?`, [teamId]);
        await db.run(`DELETE FROM Teams WHERE team_id = ?`, [teamId]);

        return res.status(200).json({
            message: "Team deleted successfully",
            teamId: Number(teamId)
        });

    } catch (error) {
        console.error("Delete team error:", error.message);
        return res.status(500).json({ message: "Server error while deleting team" });
    }
};


// 7. SEND TEAM INVITATION
const sendTeamInvitation = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = Number(req.user.userId);
        const teamId = Number(req.params.teamId);
        const { receiver_id } = req.body || {};
        const receiverId = Number(receiver_id);

        if (!Number.isInteger(receiverId) || receiverId <= 0) {
            return res.status(400).json({ message: "Select a valid user to invite" });
        }

        const team = await db.get(
            `SELECT * FROM Teams WHERE team_id = ?`,
            [teamId]
        );

        if (!team) {
            return res.status(404).json({ message: "Team not found" });
        }

        if (Number(team.created_by) !== userId) {
            return res.status(403).json({
                message: "Only the team creator can invite users"
            });
        }

        if (receiverId === userId) {
            return res.status(400).json({
                message: "You cannot invite yourself"
            });
        }

        const receiver = await db.get(
            `SELECT user_id, name FROM Users WHERE user_id = ?`,
            [receiverId]
        );

        if (!receiver) {
            return res.status(404).json({ message: "User not found" });
        }

        const member = await db.get(
            `SELECT * FROM Team_Members WHERE team_id = ? AND user_id = ?`,
            [teamId, receiverId]
        );

        if (member) {
            return res.status(409).json({
                message: "This user is already a team member"
            });
        }

        const existing = await db.get(
            `SELECT * FROM Team_Invitations
             WHERE team_id = ? AND receiver_id = ?`,
            [teamId, receiverId]
        );

        if (existing && existing.status === "PENDING") {
            return res.status(409).json({
                message: "An invitation is already pending for this user"
            });
        }

        if (existing) {
            await db.run(
                `UPDATE Team_Invitations
                 SET sender_id = ?, status = 'PENDING',
                     created_at = CURRENT_TIMESTAMP
                 WHERE invitation_id = ?`,
                [userId, existing.invitation_id]
            );
        } else {
            await db.run(
                `INSERT INTO Team_Invitations
                 (team_id, sender_id, receiver_id)
                 VALUES (?, ?, ?)`,
                [teamId, userId, receiverId]
            );
        }

        try {
            await Notification.create({
                userId: receiverId,
                title: "Team Invitation! 💌",
                message: `You have been invited to join "${team.team_name}".`,
                type: "TEAM"
            });
        } catch (error) {
            console.error("Invitation notification error:", error.message);
        }

        return res.status(201).json({
            message: `Invitation sent to ${receiver.name} successfully`
        });

    } catch (error) {
        console.error("Send invitation error:", error.message);
        return res.status(500).json({
            message: "Server error while sending invitation"
        });
    }
};


// 8. GET RECEIVED TEAM INVITATIONS
const getTeamInvitations = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = Number(req.user.userId);

        const invitations = await db.all(
            `SELECT
                Team_Invitations.invitation_id,
                Team_Invitations.team_id,
                Team_Invitations.sender_id,
                Team_Invitations.status,
                Team_Invitations.created_at,
                Teams.team_name,
                Challenges.title AS challenge_title,
                Users.name AS sender_name
             FROM Team_Invitations
             JOIN Teams ON Team_Invitations.team_id = Teams.team_id
             JOIN Challenges ON Teams.challenge_id = Challenges.challenge_id
             JOIN Users ON Team_Invitations.sender_id = Users.user_id
             WHERE Team_Invitations.receiver_id = ?
             ORDER BY Team_Invitations.created_at DESC`,
            [userId]
        );

        return res.status(200).json({
            message: "Team invitations retrieved successfully",
            totalInvitations: invitations.length,
            invitations
        });

    } catch (error) {
        console.error("Get invitations error:", error.message);
        return res.status(500).json({
            message: "Server error while retrieving invitations"
        });
    }
};


// 9. ACCEPT OR REJECT TEAM INVITATION
const respondToTeamInvitation = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = Number(req.user.userId);
        const invitationId = Number(req.params.invitationId);
        const { action } = req.body || {};

        if (!["ACCEPTED", "REJECTED"].includes(action)) {
            return res.status(400).json({
                message: "Action must be ACCEPTED or REJECTED"
            });
        }

        const invitation = await db.get(
            `SELECT * FROM Team_Invitations
             WHERE invitation_id = ? AND receiver_id = ?`,
            [invitationId, userId]
        );

        if (!invitation) {
            return res.status(404).json({ message: "Invitation not found" });
        }

        if (invitation.status !== "PENDING") {
            return res.status(409).json({
                message: "This invitation has already been answered"
            });
        }

        const team = await db.get(
            `SELECT * FROM Teams WHERE team_id = ?`,
            [invitation.team_id]
        );

        if (!team) {
            await db.run(
                `UPDATE Team_Invitations SET status = 'REJECTED'
                 WHERE invitation_id = ?`,
                [invitationId]
            );
            return res.status(404).json({ message: "The invited team no longer exists" });
        }

        if (action === "ACCEPTED") {
            const member = await db.get(
                `SELECT * FROM Team_Members
                 WHERE team_id = ? AND user_id = ?`,
                [invitation.team_id, userId]
            );

            if (!member) {
                await db.run(
                    `INSERT INTO Team_Members (team_id, user_id)
                     VALUES (?, ?)`,
                    [invitation.team_id, userId]
                );
            }
        }

        await db.run(
            `UPDATE Team_Invitations SET status = ?
             WHERE invitation_id = ? AND status = 'PENDING'`,
            [action, invitationId]
        );

        try {
            const responder = await db.get(
                `SELECT name FROM Users WHERE user_id = ?`,
                [userId]
            );

            await Notification.create({
                userId: invitation.sender_id,
                title: action === "ACCEPTED"
                    ? "Invitation Accepted! 🎉"
                    : "Invitation Declined",
                message: `${responder?.name || "A user"} ${action === "ACCEPTED" ? "accepted" : "declined"} your invitation to join "${team.team_name}".`,
                type: "TEAM"
            });
        } catch (error) {
            console.error("Invitation response notification error:", error.message);
        }

        return res.status(200).json({
            message: action === "ACCEPTED"
                ? "Invitation accepted. You have joined the team!"
                : "Invitation rejected successfully",
            status: action
        });

    } catch (error) {
        console.error("Respond invitation error:", error.message);
        return res.status(500).json({
            message: "Server error while responding to invitation"
        });
    }
};


module.exports = {
    createTeam,
    joinTeam,
    getTeamDetails,
    deleteTeam,
    removeTeamMember,
    getChallengeTeams,
    sendTeamInvitation,
    getTeamInvitations,
    respondToTeamInvitation
};
