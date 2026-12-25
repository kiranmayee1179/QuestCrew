
import { useContext, useEffect, useState } from "react";
import {
    UserRound,
    Mail,
    ShieldCheck,
    Trophy,
    Zap,
    ArrowLeft,
    Star,
    Award
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { AuthContext } from "../context/AuthContext";
import API_BASE_URL from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

function Profile() {
    const { user, token } = useContext(AuthContext);
    const navigate = useNavigate();

    const [profile, setProfile] = useState(user);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await fetch(
                    `${API_BASE_URL}/users/profile`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to load profile");
                }

                setProfile(data.user || data.profile || data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchProfile();
        } else {
            setLoading(false);
        }
    }, [token]);

    const name = profile?.name || user?.name || "User";
    const email = profile?.email || user?.email || "Not available";
    const roles = profile?.roles || user?.roles || ["Participant"];

    const totalXP = profile?.totalXP ?? 0;
    const level = profile?.level ?? 1;

    const rankTitle = profile?.rank || "Rookie Explorer";
    const badge = profile?.badge || "Bronze";
    const badgeTier = profile?.badgeTier || "bronze";

    const nextLevelXP = profile?.nextLevelXP ?? level * 100;
    const progressXP = profile?.progressXP ?? totalXP % 100;
    const progressPercentage = profile?.progressPercentage ?? totalXP % 100;
    const xpRemaining = Math.max(nextLevelXP - totalXP, 0);

    return (
        <div>
            <Navbar />

            <div className="dashboard-layout">
                <Sidebar />

                <main className="dashboard-content profile-page">

                    <button
                        className="profile-back-btn"
                        onClick={() => navigate("/dashboard")}
                    >
                        <ArrowLeft size={18} />
                        Back to Dashboard
                    </button>

                    <div className="profile-page-heading">
                        <h1>My Profile</h1>
                        <p>Manage and view your QuestCrew account information.</p>
                    </div>

                    {loading ? (
                        <p>Loading your profile...</p>
                    ) : error ? (
                        <p className="admin-error">{error}</p>
                    ) : (
                        <>
                            <section className="profile-main-card">
                                <div className="profile-large-avatar">
                                    {name.charAt(0).toUpperCase()}
                                </div>

                                <div>
                                    <h2>{name}</h2>
                                    <p>{email}</p>
                                    <span className="profile-status">
                                        <span></span>
                                        Active Account
                                    </span>
                                </div>
                            </section>

                            {/* Achievement Badge */}
                            <section className={`profile-rank-card ${badgeTier}`}>
                                <div className="profile-rank-icon">
                                    <Award size={38} />
                                    <Star size={15} className="profile-rank-star" />
                                </div>

                                <div className="profile-rank-info">
                                    <span>YOUR ACHIEVEMENT RANK</span>
                                    <h2>{rankTitle}</h2>
                                    <p>{badge} Badge · Level {level}</p>
                                </div>

                                <div className="profile-rank-xp">
                                    <strong>{totalXP} XP</strong>
                                    <small>Total Experience</small>
                                </div>
                            </section>

                            {/* Level Progress */}
                            <section className="profile-level-progress">
                                <div className="profile-level-heading">
                                    <div>
                                        <h2>
                                            <Trophy size={20} />
                                            Level Progress
                                        </h2>
                                        <p>Keep completing challenges to unlock higher badges.</p>
                                    </div>

                                    <strong>Level {level}</strong>
                                </div>

                                <div className="profile-level-xp">
                                    <span>{progressXP} / 100 XP</span>
                                    <span>{xpRemaining} XP remaining</span>
                                </div>

                                <div className="profile-level-bar">
                                    <div
                                        style={{
                                            width: `${Math.min(progressPercentage, 100)}%`
                                        }}
                                    ></div>
                                </div>

                                <div className="profile-next-level">
                                    Next: Level {level + 1}
                                </div>
                            </section>

                            {/* Personal Information */}
                            <section className="profile-details-card">
                                <h2>Personal Information</h2>

                                <div className="profile-detail-row">
                                    <div className="profile-detail-icon">
                                        <UserRound />
                                    </div>
                                    <div>
                                        <small>Full Name</small>
                                        <p>{name}</p>
                                    </div>
                                </div>

                                <div className="profile-detail-row">
                                    <div className="profile-detail-icon">
                                        <Mail />
                                    </div>
                                    <div>
                                        <small>Email Address</small>
                                        <p>{email}</p>
                                    </div>
                                </div>

                                <div className="profile-detail-row">
                                    <div className="profile-detail-icon">
                                        <ShieldCheck />
                                    </div>
                                    <div>
                                        <small>Account Roles</small>
                                        <p>{roles.join(", ")}</p>
                                    </div>
                                </div>
                            </section>

                            {/* Statistics */}
                            <section className="profile-stats-grid">
                                <div className="profile-stat-card">
                                    <Zap size={25} />
                                    <div>
                                        <small>Total Experience</small>
                                        <h2>{totalXP} XP</h2>
                                    </div>
                                </div>

                                <div className="profile-stat-card">
                                    <Trophy size={25} />
                                    <div>
                                        <small>Current Level</small>
                                        <h2>Level {level}</h2>
                                    </div>
                                </div>
                            </section>
                        </>
                    )}

                </main>
            </div>
        </div>
    );
}

export default Profile;
