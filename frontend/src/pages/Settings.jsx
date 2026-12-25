
import { useContext, useState } from "react";
import {
    Bell,
    ShieldCheck,
    UserRound,
    ChevronRight,
    LockKeyhole,
    Eye,
    EyeOff
} from "lucide-react";

import { AuthContext } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

function Settings() {
    const { user, token } = useContext(AuthContext);

    const [notifications, setNotifications] = useState(true);
    const [activityAlerts, setActivityAlerts] = useState(true);

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPasswords, setShowPasswords] = useState(false);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    const handleChangePassword = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (newPassword.length < 6) {
            setError("New password must contain at least 6 characters.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("New password and confirmation do not match.");
            return;
        }

        if (currentPassword === newPassword) {
            setError("New password must be different from current password.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(
                "http://localhost:5000/api/auth/change-password",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        currentPassword,
                        newPassword
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to change password.");
            }

            setSuccess(data.message);
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <Navbar />

            <div className="dashboard-layout">
                <Sidebar />

                <main className="dashboard-content settings-page">

                    <div className="settings-heading">
                        <h1>Settings</h1>
                        <p>Manage your QuestCrew account preferences.</p>
                    </div>

                    <section className="settings-card">
                        <div className="settings-section-title">
                            <UserRound />
                            <div>
                                <h2>Account Information</h2>
                                <p>Your account details</p>
                            </div>
                        </div>

                        <div className="settings-row">
                            <div>
                                <h3>Account Name</h3>
                                <p>{user?.name || "User"}</p>
                            </div>
                        </div>

                        <div className="settings-row">
                            <div>
                                <h3>Email Address</h3>
                                <p>{user?.email || "Not available"}</p>
                            </div>
                        </div>
                    </section>

                    <section className="settings-card">
                        <div className="settings-section-title">
                            <Bell />
                            <div>
                                <h2>Notifications</h2>
                                <p>Control your notification preferences</p>
                            </div>
                        </div>

                        <div className="settings-row">
                            <div>
                                <h3>Notifications</h3>
                                <p>Receive platform notifications</p>
                            </div>

                            <button
                                className={`settings-toggle ${notifications ? "enabled" : ""}`}
                                onClick={() => setNotifications(!notifications)}
                                aria-label="Toggle notifications"
                                aria-pressed={notifications}
                            >
                                <span></span>
                            </button>
                        </div>

                        <div className="settings-row">
                            <div>
                                <h3>Activity Alerts</h3>
                                <p>Receive updates about your activities</p>
                            </div>

                            <button
                                className={`settings-toggle ${activityAlerts ? "enabled" : ""}`}
                                onClick={() => setActivityAlerts(!activityAlerts)}
                                aria-label="Toggle activity alerts"
                                aria-pressed={activityAlerts}
                            >
                                <span></span>
                            </button>
                        </div>
                    </section>

                    <section className="settings-card">
                        <div className="settings-section-title">
                            <ShieldCheck />
                            <div>
                                <h2>Privacy & Security</h2>
                                <p>Manage your account security</p>
                            </div>
                        </div>

                        <div className="settings-row">
                            <div>
                                <h3>Account Status</h3>
                                <p>Active</p>
                            </div>
                            <ShieldCheck color="#63d9a5" />
                        </div>

                        <div className="settings-row">
                            <div>
                                <h3>Privacy</h3>
                                <p>Your account is protected by authentication.</p>
                            </div>
                            <ChevronRight color="#a5aecb" />
                        </div>
                    </section>

                    {/* CHANGE PASSWORD */}
                    <section className="settings-card change-password-card">

                        <div className="settings-section-title">
                            <LockKeyhole />
                            <div>
                                <h2>Change Password</h2>
                                <p>Update your account password securely.</p>
                            </div>
                        </div>

                        <form onSubmit={handleChangePassword}>

                            <div className="password-field">
                                <label>Current Password</label>
                                <input
                                    type={showPasswords ? "text" : "password"}
                                    placeholder="Enter current password"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="password-field">
                                <label>New Password</label>
                                <input
                                    type={showPasswords ? "text" : "password"}
                                    placeholder="Enter new password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    minLength={6}
                                    required
                                />
                            </div>

                            <div className="password-field">
                                <label>Confirm New Password</label>
                                <input
                                    type={showPasswords ? "text" : "password"}
                                    placeholder="Confirm new password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    minLength={6}
                                    required
                                />
                            </div>

                            <button
                                type="button"
                                className="show-password-button"
                                onClick={() => setShowPasswords(!showPasswords)}
                            >
                                {showPasswords ? <EyeOff size={17} /> : <Eye size={17} />}
                                {showPasswords ? "Hide passwords" : "Show passwords"}
                            </button>

                            {error && (
                                <p className="error-message">{error}</p>
                            )}

                            {success && (
                                <p className="success-message">{success}</p>
                            )}

                            <button
                                type="submit"
                                className="change-password-button"
                                disabled={loading}
                            >
                                <LockKeyhole size={17} />
                                {loading ? "Updating..." : "Update Password"}
                            </button>

                        </form>
                    </section>

                </main>
            </div>
        </div>
    );
}

export default Settings;
