
import { useContext, useEffect, useState } from "react";
import { Trophy, Award, Star } from "lucide-react";

import { AuthContext } from "../context/AuthContext";
import API_BASE_URL from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

function Leaderboard() {
    const { token, user } = useContext(AuthContext);

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const response = await fetch(
                    `${API_BASE_URL}/leaderboard`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to load leaderboard");
                }

                setUsers(data.leaderboard || data.users || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchLeaderboard();
        } else {
            setLoading(false);
        }
    }, [token]);

    const topThree = users.slice(0, 3);

    const getRankClass = (rank) => {
        if (rank === 1) return "first";
        if (rank === 2) return "second";
        if (rank === 3) return "third";
        return "";
    };

    return (
        <div>
            <Navbar />

            <div className="dashboard-layout">
                <Sidebar />

                <main className="dashboard-content leaderboard-page">

                    <div className="leaderboard-heading">
                        <span className="section-tag">
                            QUESTCREW CHAMPIONS
                        </span>

                        <h1>Leaderboard</h1>

                        <p className="dashboard-welcome">
                            Compete with other participants, earn XP and climb the rankings.
                        </p>
                    </div>

                    {loading && <p>Loading leaderboard...</p>}

                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    {!loading && !error && users.length === 0 && (
                        <div className="leaderboard-empty">
                            <h2>No rankings available</h2>
                            <p>Earn XP by completing challenge tasks!</p>
                        </div>
                    )}

                    {!loading && !error && users.length > 0 && (
                        <>
                            {/* Top Three */}
                            <section className="top-players-section">
                                <div className="leaderboard-section-heading">
                                    <div>
                                        <span className="section-tag">
                                            TOP PERFORMERS
                                        </span>
                                        <h2>Hall of Fame</h2>
                                    </div>
                                </div>

                                <div className="top-players-grid">
                                    {topThree.map((player, index) => {
                                        const rank = player.rank || index + 1;

                                        return (
                                            <div
                                                className={`top-player-card ${getRankClass(rank)}`}
                                                key={player.user_id}
                                            >
                                                <div className="player-rank">
                                                    {rank === 1 ? "👑" :
                                                        rank === 2 ? "🥈" : "🥉"}
                                                </div>

                                                <div className="player-avatar">
                                                    {player.name?.charAt(0).toUpperCase()}
                                                </div>

                                                <h3>{player.name}</h3>

                                                <span className="player-xp">
                                                    {player.total_xp} XP
                                                </span>

                                                <span className="player-level">
                                                    LEVEL {player.level}
                                                </span>

                                                <div className={`leaderboard-player-badge ${player.badgeTier || "bronze"}`}>
                                                    <Award size={14} />
                                                    {player.badge || "Bronze"}
                                                </div>

                                                <p className="leaderboard-player-rank-title">
                                                    {player.rankTitle || "Rookie Explorer"}
                                                </p>
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>

                            {/* Complete Rankings */}
                            <section className="rankings-section">
                                <div className="leaderboard-section-heading">
                                    <div>
                                        <span className="section-tag">
                                            ALL PARTICIPANTS
                                        </span>
                                        <h2>Global Rankings</h2>
                                    </div>

                                    <span className="task-count">
                                        {users.length} Players
                                    </span>
                                </div>

                                <div className="leaderboard-table-wrapper">
                                    <table className="leaderboard-table">
                                        <thead>
                                            <tr>
                                                <th>Rank</th>
                                                <th>Participant</th>
                                                <th>Total XP</th>
                                                <th>Level</th>
                                                <th>Badge</th>
                                                <th>Rank Title</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {users.map((player, index) => {
                                                const rank = player.rank || index + 1;

                                                const isCurrentUser =
                                                    Number(player.user_id) ===
                                                    Number(user?.userId);

                                                return (
                                                    <tr
                                                        key={player.user_id}
                                                        className={isCurrentUser ? "current-player-row" : ""}
                                                    >
                                                        <td>
                                                            <span className="rank-number">
                                                                #{rank}
                                                            </span>
                                                        </td>

                                                        <td>
                                                            <div className="rank-player-info">
                                                                <div className="rank-avatar">
                                                                    {player.name?.charAt(0).toUpperCase()}
                                                                </div>

                                                                <span>{player.name}</span>

                                                                {isCurrentUser && (
                                                                    <span className="you-badge">
                                                                        YOU
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </td>

                                                        <td>
                                                            <span className="rank-xp">
                                                                {player.total_xp} XP
                                                            </span>
                                                        </td>

                                                        <td>
                                                            <span className="rank-level">
                                                                Level {player.level}
                                                            </span>
                                                        </td>

                                                        <td>
                                                            <span className={`leaderboard-table-badge ${player.badgeTier || "bronze"}`}>
                                                                <Star size={13} />
                                                                {player.badge || "Bronze"}
                                                            </span>
                                                        </td>

                                                        <td>
                                                            <span className="leaderboard-rank-title">
                                                                {player.rankTitle || "Rookie Explorer"}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </section>
                        </>
                    )}

                </main>
            </div>
        </div>
    );
}

export default Leaderboard;
