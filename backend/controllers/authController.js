const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

// REGISTER USER
const registerUser = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email and password are required"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters"
            });
        }

        const existingUser = await db.get(
            "SELECT * FROM Users WHERE email = ?",
            [email.trim().toLowerCase()]
        );

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await db.run(
            `INSERT INTO Users (name, email, password)
             VALUES (?, ?, ?)`,
            [name.trim(), email.trim().toLowerCase(), hashedPassword]
        );

        const participantRole = await db.get(
            "SELECT role_id FROM Roles WHERE role_name = ?",
            ["Participant"]
        );

        if (participantRole) {
            await db.run(
                `INSERT INTO User_Roles (user_id, role_id)
                 VALUES (?, ?)`,
                [result.lastID, participantRole.role_id]
            );
        }

        return res.status(201).json({
            message: "Registration successful",
            userId: result.lastID
        });

    } catch (error) {
        console.error("Registration error:", error.message);
        return res.status(500).json({
            message: "Server error during registration"
        });
    }
};

// LOGIN USER
const loginUser = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const user = await db.get(
            "SELECT * FROM Users WHERE email = ?",
            [email.trim().toLowerCase()]
        );

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const roleRows = await db.all(
            `SELECT Roles.role_name
             FROM User_Roles
             JOIN Roles ON User_Roles.role_id = Roles.role_id
             WHERE User_Roles.user_id = ?`,
            [user.user_id]
        );

        const roles = roleRows.map(role => role.role_name);

        const token = jwt.sign(
            {
                userId: user.user_id,
                email: user.email,
                roles
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                userId: user.user_id,
                name: user.name,
                email: user.email,
                totalXP: user.total_xp,
                level: user.level,
                roles
            }
        });

    } catch (error) {
        console.error("Login error:", error.message);
        return res.status(500).json({
            message: "Server error during login"
        });
    }
};

// FORGOT PASSWORD
const forgotPassword = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        const user = await db.get(
            "SELECT * FROM Users WHERE email = ?",
            [email.trim().toLowerCase()]
        );

        // Same response whether the email exists or not.
        if (!user) {
            return res.status(200).json({
                message: "If the account exists, a reset link will be generated."
            });
        }

        // Invalidate previous unused reset tokens.
        await db.run(
            `UPDATE Password_Reset_Tokens
             SET used = 1
             WHERE user_id = ? AND used = 0`,
            [user.user_id]
        );

        const resetToken = crypto.randomBytes(32).toString("hex");

        const tokenHash = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        const expiresAt = new Date(Date.now() + 15 * 60 * 1000)
            .toISOString();

        await db.run(
            `INSERT INTO Password_Reset_Tokens
             (user_id, token_hash, expires_at)
             VALUES (?, ?, ?)`,
            [user.user_id, tokenHash, expiresAt]
        );

        const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
        const resetLink = `${frontendUrl}/reset-password/${resetToken}`;

        // Development only: display the link in the backend terminal.
        if (process.env.NODE_ENV !== "production") {
            console.log("Password reset link:", resetLink);
        }

        return res.status(200).json({
            message: "If the account exists, a reset link will be generated."
        });

    } catch (error) {
        console.error("Forgot password error:", error.message);
        return res.status(500).json({
            message: "Unable to process password reset request"
        });
    }
};

// RESET PASSWORD
const resetPassword = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const { token } = req.params;
        const { password } = req.body;

        if (!password || password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters"
            });
        }

        if (!token) {
            return res.status(400).json({
                message: "Reset token is required"
            });
        }

        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const resetRecord = await db.get(
            `SELECT * FROM Password_Reset_Tokens
             WHERE token_hash = ? AND used = 0`,
            [tokenHash]
        );

        if (!resetRecord) {
            return res.status(400).json({
                message: "Invalid or already used reset link"
            });
        }

        if (new Date(resetRecord.expires_at).getTime() <= Date.now()) {
            await db.run(
                `UPDATE Password_Reset_Tokens
                 SET used = 1
                 WHERE reset_id = ?`,
                [resetRecord.reset_id]
            );

            return res.status(400).json({
                message: "Reset link has expired. Please request a new one."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await db.run(
            "UPDATE Users SET password = ? WHERE user_id = ?",
            [hashedPassword, resetRecord.user_id]
        );

        await db.run(
            `UPDATE Password_Reset_Tokens
             SET used = 1
             WHERE user_id = ?`,
            [resetRecord.user_id]
        );

        return res.status(200).json({
            message: "Password reset successful. Please log in."
        });

    } catch (error) {
        console.error("Reset password error:", error.message);
        return res.status(500).json({
            message: "Unable to reset password"
        });
    }
};

// CHANGE PASSWORD
const changePassword = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = req.user.userId;

        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                message: "Current password and new password are required"
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                message: "New password must contain at least 6 characters"
            });
        }

        const user = await db.get(
            "SELECT * FROM Users WHERE user_id = ?",
            [userId]
        );

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: "Current password is incorrect"
            });
        }

        const isSamePassword = await bcrypt.compare(
            newPassword,
            user.password
        );

        if (isSamePassword) {
            return res.status(400).json({
                message: "New password must be different from current password"
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await db.run(
            "UPDATE Users SET password = ? WHERE user_id = ?",
            [hashedPassword, userId]
        );

        return res.status(200).json({
            message: "Password changed successfully!"
        });

    } catch (error) {
        console.error("Change password error:", error.message);

        return res.status(500).json({
            message: "Unable to change password"
        });
    }
};

module.exports = {
    registerUser,
    loginUser,
    forgotPassword,
    resetPassword,
    changePassword
};