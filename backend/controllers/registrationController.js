
// CHECK CHALLENGE MANAGEMENT PERMISSION
const canManageChallenge = (user, challenge) => {
    const isAdmin =
        Array.isArray(user.roles) &&
        user.roles.includes("Admin");

    const isCreator =
        Number(challenge.creator_id) === Number(user.userId);

    return isAdmin || isCreator;
};


// JOIN CHALLENGE
const joinChallenge = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = req.user.userId;
        const challengeId = req.params.id;

        const challenge = await db.get(
            "SELECT * FROM Challenges WHERE challenge_id = ?",
            [challengeId]
        );

        if (!challenge) {
            return res.status(404).json({
                message: "Challenge not found"
            });
        }

        const today = new Date().toISOString().split("T")[0];

        if (today > challenge.end_date) {
            return res.status(400).json({
                message: "This challenge has already ended"
            });
        }

        const existingRegistration = await db.get(
            `SELECT * FROM Registrations
             WHERE user_id = ? AND challenge_id = ?`,
            [userId, challengeId]
        );

        if (existingRegistration) {
            return res.status(409).json({
                message: "You have already joined this challenge"
            });
        }

        if (challenge.max_participants !== null) {
            const result = await db.get(
                `SELECT COUNT(*) AS count
                 FROM Registrations
                 WHERE challenge_id = ?`,
                [challengeId]
            );

            if (result.count >= challenge.max_participants) {
                return res.status(400).json({
                    message: "Challenge is full"
                });
            }
        }

        const result = await db.run(
            `INSERT INTO Registrations
             (user_id, challenge_id, team_id)
             VALUES (?, ?, NULL)`,
            [userId, challengeId]
        );

        return res.status(201).json({
            message: "Successfully joined the challenge",
            registrationId: result.lastID,
            challengeId: Number(challengeId),
            userId
        });

    } catch (error) {
        console.error("Join challenge error:", error.message);

        return res.status(500).json({
            message: "Server error while joining the challenge"
        });
    }
};


// GET CHALLENGE PARTICIPANTS
const getChallengeParticipants = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const challengeId = req.params.id;

        const challenge = await db.get(
            "SELECT * FROM Challenges WHERE challenge_id = ?",
            [challengeId]
        );

        if (!challenge) {
            return res.status(404).json({
                message: "Challenge not found"
            });
        }

        // Only Admin or challenge creator can view members
        if (!canManageChallenge(req.user, challenge)) {
            return res.status(403).json({
                message: "Only the challenge creator or Admin can view participants"
            });
        }

        const participants = await db.all(
            `SELECT
                r.registration_id,
                r.user_id,
                u.name,
                u.email,
                r.team_id,
                r.registered_at
             FROM Registrations r
             JOIN Users u
             ON r.user_id = u.user_id
             WHERE r.challenge_id = ?
             ORDER BY r.registered_at ASC`,
            [challengeId]
        );

        return res.status(200).json({
            message: "Participants retrieved successfully",
            challengeId: Number(challengeId),
            challengeTitle: challenge.title,
            totalParticipants: participants.length,
            participants
        });

    } catch (error) {
        console.error("Get participants error:", error.message);

        return res.status(500).json({
            message: "Server error while retrieving participants"
        });
    }
};


// LEAVE CHALLENGE
const leaveChallenge = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = req.user.userId;
        const challengeId = req.params.id;

        const challenge = await db.get(
            "SELECT * FROM Challenges WHERE challenge_id = ?",
            [challengeId]
        );

        if (!challenge) {
            return res.status(404).json({
                message: "Challenge not found"
            });
        }

        const registration = await db.get(
            `SELECT * FROM Registrations
             WHERE user_id = ? AND challenge_id = ?`,
            [userId, challengeId]
        );

        if (!registration) {
            return res.status(404).json({
                message: "You have not joined this challenge"
            });
        }

        await db.run(
            `DELETE FROM Registrations
             WHERE user_id = ? AND challenge_id = ?`,
            [userId, challengeId]
        );

        return res.status(200).json({
            message: "Successfully left the challenge"
        });

    } catch (error) {
        console.error("Leave challenge error:", error.message);

        return res.status(500).json({
            message: "Server error while leaving the challenge"
        });
    }
};


// GET MY REGISTRATIONS
const getMyRegistrations = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = req.user.userId;

        const registrations = await db.all(
            `SELECT
                r.registration_id,
                r.challenge_id,
                r.registered_at,
                c.title,
                c.category,
                c.difficulty,
                c.participation_type
             FROM Registrations r
             JOIN Challenges c
             ON r.challenge_id = c.challenge_id
             WHERE r.user_id = ?
             ORDER BY r.registered_at DESC`,
            [userId]
        );

        return res.status(200).json({
            message: "Your registrations retrieved successfully",
            totalJoined: registrations.length,
            registrations
        });

    } catch (error) {
        console.error("Get my registrations error:", error.message);

        return res.status(500).json({
            message: "Server error while retrieving registrations"
        });
    }
};


module.exports = {
    joinChallenge,
    getChallengeParticipants,
    leaveChallenge,
    getMyRegistrations
};
