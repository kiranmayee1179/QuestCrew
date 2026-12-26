
import { useContext, useEffect, useState } from "react";
import {
    UserRound,
    Mail,
    ShieldCheck,
    Trophy,
    Zap,
    ArrowLeft,
    Star,
    Award,
    Save,
    Gamepad2,
    CheckCircle
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { AuthContext } from "../context/AuthContext";
import API_BASE_URL from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

const AVATARS = [
    { id: "avatar_01", emoji: "🧙", name: "Wizard" },
    { id: "avatar_02", emoji: "🦸", name: "Hero" },
    { id: "avatar_03", emoji: "🥷", name: "Ninja" },
    { id: "avatar_04", emoji: "🧝", name: "Elf" },
    { id: "avatar_05", emoji: "👨‍🚀", name: "Astronaut" },
    { id: "avatar_06", emoji: "🧛", name: "Vampire" },
    { id: "avatar_07", emoji: "🧟", name: "Zombie" },
    { id: "avatar_08", emoji: "🤖", name: "Robot" },
    { id: "avatar_09", emoji: "🐉", name: "Dragon" },
    { id: "avatar_10", emoji: "🦊", name: "Fox" },
    { id: "avatar_11", emoji: "🐺", name: "Wolf" },
    { id: "avatar_12", emoji: "🦁", name: "Lion" },
    { id: "avatar_13", emoji: "🐼", name: "Panda" },
    { id: "avatar_14", emoji: "🐯", name: "Tiger" },
    { id: "avatar_15", emoji: "👑", name: "Royal" },
    { id: "avatar_16", emoji: "👽", name: "Alien" },
    { id: "avatar_17", emoji: "🧑‍🚀", name: "Explorer" },
    { id: "avatar_18", emoji: "🦹", name: "Villain" },
    { id: "avatar_19", emoji: "🧚", name: "Fairy" },
    { id: "avatar_20", emoji: "🐲", name: "Dragonling" }
];

function Profile() {
    const { user, token } = useContext(AuthContext);
    const navigate = useNavigate();

    const [profile, setProfile] = useState(user);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedAvatar, setSelectedAvatar] = useState("avatar_01");
    const [savingAvatar, setSavingAvatar] = useState(false);
    const [avatarMessage, setAvatarMessage] = useState("");
    const [avatarError, setAvatarError] = useState("");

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

                const userProfile = data.user || data.profile || data;

                setProfile(userProfile);
                setSelectedAvatar(userProfile.avatarId || "avatar_01");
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

    const handleSaveAvatar = async () => {
        setSavingAvatar(true);
        setAvatarMessage("");
        setAvatarError("");

        try {
            const response = await fetch(
                `${API_BASE_URL}/users/profile/avatar`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        avatarId: selectedAvatar
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to update avatar");
            }

            setProfile((previous) => ({
                ...previous,
                avatarId: data.avatarId || selectedAvatar
            }));

            setAvatarMessage("Your gaming avatar has been saved!");
        } catch (err) {
            setAvatarError(err.message);
        } finally {
            setSavingAvatar(false);
        }
    };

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

    const currentAvatar = AVATARS.find(
        (avatar) => avatar.id === (profile?.avatarId || "avatar_01")
    ) || AVATARS[0];

    const selectedAvatarDetails = AVATARS.find(
        (avatar) => avatar.id === selectedAvatar
    ) || AVATARS[0];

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
                            {/* Main Profile Card */}
                            <section className="profile-main-card">
                                <div className="profile-large-avatar gaming-avatar-preview">
                                    {currentAvatar.emoji}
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

                            {/* Gaming Avatar Customization */}
                            <section className="profile-avatar-section">
                                <div className="profile-avatar-heading">
                                    <div className="profile-avatar-heading-icon">
                                        <Gamepad2 size={24} />
                                    </div>
                                    <div>
                                        <h2>Choose Your Gaming Avatar</h2>
                                        <p>Pick a character that represents you in QuestCrew.</p>
                                    </div>
                                </div>

                                <div className="profile-avatar-selected">
                                    <div className="profile-avatar-selected-image">
                                        {selectedAvatarDetails.emoji}
                                    </div>
                                    <div>
                                        <small>YOUR SELECTED AVATAR</small>
                                        <h3>{selectedAvatarDetails.name}</h3>
                                    </div>
                                </div>

                                <div className="profile-avatar-grid">
                                    {AVATARS.map((avatar) => (
                                        <button
                                            type="button"
                                            key={avatar.id}
                                            className={`profile-avatar-option ${
                                                selectedAvatar === avatar.id
                                                    ? "selected"
                                                    : ""
                                            }`}
                                            onClick={() => {
                                                setSelectedAvatar(avatar.id);
                                                setAvatarMessage("");
                                                setAvatarError("");
                                            }}
                                            title={avatar.name}
                                        >
                                            <span className="profile-avatar-emoji">
                                                {avatar.emoji}
                                            </span>
                                            <span className="profile-avatar-name">
                                                {avatar.name}
                                            </span>

                                            {selectedAvatar === avatar.id && (
                                                <span className="profile-avatar-check">
                                                    <CheckCircle size={17} />
                                                </span>
                                            )}
                                        </button>
                                    ))}
                                </div>

                                {avatarMessage && (
                                    <p className="profile-avatar-success">
                                        <CheckCircle size={17} />
                                        {avatarMessage}
                                    </p>
                                )}

                                {avatarError && (
                                    <p className="profile-avatar-error">
                                        {avatarError}
                                    </p>
                                )}

                                <button
                                    className="profile-avatar-save-btn"
                                    onClick={handleSaveAvatar}
                                    disabled={
                                        savingAvatar ||
                                        selectedAvatar === (profile?.avatarId || "avatar_01")
                                    }
                                >
                                    <Save size={18} />
                                    {savingAvatar ? "Saving..." : "Save Avatar"}
                                </button>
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
