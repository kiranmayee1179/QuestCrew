
import { useContext, useEffect, useState } from "react";
import {
    Zap,
    Trophy,
    Rocket,
    Target,
    Award,
    Flame,
    ArrowUpRight,
    ShieldCheck,
    Star
} from "lucide-react";

import { AuthContext } from "../context/AuthContext";
import API_BASE_URL from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

function Dashboard() {
    const { user, token } = useContext(AuthContext);

    const [profile, setProfile] = useState(user);
    const [loading, setLoading] = useState(true);

    const [challengeCount, setChallengeCount] = useState(0);
    const [joinedCount, setJoinedCount] = useState(0);
    const [achievementCount, setAchievementCount] = useState(0);
    const [recentActivities, setRecentActivities] = useState([]);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const headers = {
                    Authorization: `Bearer ${token}`
                };

                const profileResponse = await fetch(
                    `${API_BASE_URL}/users/profile`,
                    { headers }
                );

                const profileData = await profileResponse.json();

                if (!profileResponse.ok) {
                    throw new Error(profileData.message || "Unable to load profile");
                }

                const userData =
                    profileData.user ||
                    profileData.profile ||
                    profileData;

                setProfile(userData);

                const challengesResponse = await fetch(
                    `${API_BASE_URL}/challenges`
                );

                const challengesData = await challengesResponse.json();

                if (challengesResponse.ok) {
                    setChallengeCount(
                        challengesData.count ??
                        challengesData.challenges?.length ??
                        0
                    );
                }

                const registrationsResponse = await fetch(
                    `${API_BASE_URL}/registrations/my`,
                    { headers }
                );

                const registrationsData = await registrationsResponse.json();

                if (!registrationsResponse.ok) {
                    throw new Error(registrationsData.message || "Unable to load registrations");
                }

                setJoinedCount(registrationsData.totalJoined ?? 0);

                const achievementsResponse = await fetch(
                    `${API_BASE_URL}/submissions/achievements`,
                    { headers }
                );

                const achievementsData = await achievementsResponse.json();

                if (!achievementsResponse.ok) {
                    throw new Error(achievementsData.message || "Unable to load achievements");
                }

                setAchievementCount(
                    achievementsData.totalAchievements ?? 0
                );

                const activitiesResponse = await fetch(
                    `${API_BASE_URL}/activities`,
                    { headers }
                );

                const activitiesData = await activitiesResponse.json();

                if (!activitiesResponse.ok) {
                    throw new Error(activitiesData.message || "Unable to load activities");
                }

                setRecentActivities(
                    (activitiesData.activities || []).slice(0, 5)
                );

            } catch (error) {
                console.error("Dashboard loading error:", error.message);
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchDashboardData();
        } else {
            setLoading(false);
        }
    }, [token]);

    const totalXP = profile?.totalXP ?? 0;
    const currentLevel = profile?.level ?? 1;

    const rankTitle = profile?.rank || "Rookie Explorer";
    const badge = profile?.badge || "Bronze";
    const badgeTier = profile?.badgeTier || "bronze";

    const xpForNextLevel = profile?.nextLevelXP ?? currentLevel * 100;
    const xpProgress = profile?.progressPercentage ??
        (totalXP % 100);

    const xpRemaining = Math.max(xpForNextLevel - totalXP, 0);

    const formatDate = (date) => {
        return new Date(date).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
        });
    };

    const stats = [
        {
            title: "Total XP",
            value: totalXP,
            icon: Zap,
            color: "xp",
            suffix: "XP earned"
        },
        {
            title: "Current Level",
            value: currentLevel,
            icon: Trophy,
            color: "level",
            suffix: "Your rank"
        },
        {
            title: "Available Challenges",
            value: challengeCount,
            icon: Rocket,
            color: "available",
            suffix: "Explore now"
        },
        {
            title: "Joined Challenges",
            value: joinedCount,
            icon: Target,
            color: "joined",
            suffix: "Your progress"
        },
        {
            title: "Achievements",
            value: achievementCount,
            icon: Award,
            color: "achievement",
            suffix: "Unlocked"
        }
    ];

    return (
        <div>
            <Navbar />

            <div className="dashboard-layout">
                <Sidebar />

                <main className="dashboard-content quest-dashboard">

                    <div className="dashboard-top-heading">
                        <div>
                            <h1>Dashboard</h1>
                            <p>Track your progress and keep achieving more.</p>
                        </div>

                        <div className="dashboard-level-badge">
                            <Trophy size={17} />
                            Level {currentLevel}
                        </div>
                    </div>

                    {/* Welcome Banner */}
                    <section className="dashboard-hero">
                        <div className="dashboard-hero-content">
                            <span className="dashboard-hero-tag">
                                <Flame size={14} /> YOUR JOURNEY CONTINUES
                            </span>

                            <h2>
                                Welcome back,{" "}
                                {profile?.name || user?.name || "User"}!
                            </h2>

                            <p>
                                Every challenge brings you closer to your goals.
                                Keep learning, earning XP and reaching new levels!
                            </p>
                        </div>

                        <div className="dashboard-hero-illustration">
                            <div className="hero-glow"></div>
                            <Rocket size={95} strokeWidth={1.3} />
                            <span className="hero-star star-one">✦</span>
                            <span className="hero-star star-two">✧</span>
                            <span className="hero-star star-three">✦</span>
                        </div>
                    </section>

                    {loading ? (
                        <p>Loading your dashboard...</p>
                    ) : (
                        <>
                            {/* Rank and Badge */}
                            <section className={`rank-badge-card ${badgeTier}`}>
                                <div className="rank-badge-icon">
                                    <ShieldCheck size={36} />
                                    <Star size={16} className="rank-star" />
                                </div>

                                <div className="rank-badge-content">
                                    <span className="rank-badge-label">
                                        YOUR CURRENT RANK
                                    </span>

                                    <h2>{rankTitle}</h2>

                                    <p>
                                        {badge} Badge · Level {currentLevel}
                                    </p>
                                </div>

                                <div className="rank-badge-xp">
                                    <strong>{totalXP} XP</strong>
                                    <span>Total earned</span>
                                </div>
                            </section>

                            {/* Statistics */}
                            <section className="dashboard-stats-section">
                                <div className="dashboard-section-heading">
                                    <h2>Your Overview</h2>
                                    <p>Your QuestCrew statistics</p>
                                </div>

                                <div className="dashboard-cards">
                                    {stats.map((stat) => {
                                        const Icon = stat.icon;

                                        return (
                                            <div
                                                className={`dashboard-card modern-stat-card ${stat.color}`}
                                                key={stat.title}
                                            >
                                                <div className="stat-card-top">
                                                    <div className="stat-icon">
                                                        <Icon size={22} />
                                                    </div>
                                                    <ArrowUpRight size={17} className="stat-arrow" />
                                                </div>

                                                <h3>{stat.title}</h3>
                                                <h2>{stat.value}</h2>
                                                <p>{stat.suffix}</p>
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>

                            {/* XP Progress */}
                            <section className="xp-progress-card modern-xp-card">
                                <div className="xp-modern-header">
                                    <div className="xp-title-area">
                                        <div className="xp-title-icon">
                                            <Zap size={23} />
                                        </div>
                                        <div>
                                            <h2>Experience Progress</h2>
                                            <p>Keep earning XP to reach your next level.</p>
                                        </div>
                                    </div>

                                    <div className="xp-level-label">
                                        Level {currentLevel}
                                    </div>
                                </div>

                                <div className="xp-progress-header">
                                    <span>Level progress</span>
                                    <strong>
                                        {totalXP} / {xpForNextLevel} XP
                                    </strong>
                                </div>

                                <div className="xp-progress-bar">
                                    <div
                                        className="xp-progress-fill"
                                        style={{ width: `${xpProgress}%` }}
                                    ></div>
                                </div>

                                <div className="xp-progress-info">
                                    <span>Level {currentLevel}</span>
                                    <span>{xpRemaining} XP to next level</span>
                                    <span>Level {currentLevel + 1}</span>
                                </div>
                            </section>

                            {/* Recent Activities */}
                            <section className="recent-activity-card modern-activity-card">
                                <div className="activity-section-heading">
                                    <div>
                                        <h2>Recent Activity</h2>
                                        <p>Your latest QuestCrew updates</p>
                                    </div>

                                    <div className="activity-heading-icon">
                                        <Flame size={21} />
                                    </div>
                                </div>

                                {recentActivities.length === 0 ? (
                                    <div className="activity-empty-state">
                                        <div className="activity-empty-icon">
                                            <Rocket size={30} />
                                        </div>

                                        <h3>Your journey starts here!</h3>

                                        <p>
                                            Join your first challenge, complete tasks and
                                            start earning XP to see your activities here.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="recent-activity-list">
                                        {recentActivities.map((activity, index) => (
                                            <div
                                                className="recent-activity-item"
                                                key={activity._id || index}
                                            >
                                                <div className="activity-dot"></div>

                                                <div className="activity-details">
                                                    <h4>
                                                        {(activity.activity || "")
                                                            .replaceAll("_", " ")}
                                                    </h4>

                                                    <p>
                                                        {activity.description || "Activity recorded"}
                                                    </p>

                                                    <small>
                                                        {formatDate(activity.createdAt)}
                                                    </small>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>
                        </>
                    )}

                </main>
            </div>
        </div>
    );
}

export default Dashboard;
