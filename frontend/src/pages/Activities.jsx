
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import API_BASE_URL from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

function Activities() {
    const { token } = useContext(AuthContext);

    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchActivities = async () => {
            try {
                const response = await fetch(
                    `${API_BASE_URL}/activities`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Unable to load activities"
                    );
                }

                setActivities(data.activities || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchActivities();
        } else {
            setLoading(false);
        }
    }, [token]);

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        const parsedDate = new Date(date);

        if (isNaN(parsedDate.getTime())) {
            return "Date unavailable";
        }

        return parsedDate.toLocaleString();
    };

    return (
        <div>
            <Navbar />

            <div className="dashboard-layout">
                <Sidebar />

                <main className="dashboard-content activities-page">

                    <div className="activities-header">
                        <div>
                            <h1>Activity History</h1>
                            <p className="dashboard-welcome">
                                Every action counts. Track your QuestCrew journey!
                            </p>
                        </div>

                        <div className="activity-count">
                            <span>{activities.length}</span>
                            <p>Total Activities</p>
                        </div>
                    </div>

                    {loading && (
                        <div className="activity-message">
                            <p>Loading your activities...</p>
                        </div>
                    )}

                    {error && (
                        <div className="activity-message activity-error">
                            <p>{error}</p>
                        </div>
                    )}

                    {!loading && !error && activities.length === 0 && (
                        <div className="activity-empty">
                            <div className="activity-empty-icon">⚡</div>
                            <h2>No Activities Yet</h2>
                            <p>
                                Your QuestCrew journey starts here.
                                Join a challenge and complete tasks to
                                see your activities!
                            </p>
                        </div>
                    )}

                    {!loading && !error && activities.length > 0 && (
                        <section className="activity-timeline-section">

                            <h2 className="activity-section-title">
                                Recent Activities
                            </h2>

                            <div className="activity-timeline">
                                {activities.map((activity, index) => (
                                    <div
                                        className="activity-item"
                                        key={activity._id || index}
                                    >
                                        <div className="activity-timeline-icon">
                                            ⚡
                                        </div>

                                        <div className="activity-card">
                                            <div className="activity-card-header">
                                                <h3>{activity.activity}</h3>

                                                <span className="activity-date">
                                                    {formatDate(activity.createdAt)}
                                                </span>
                                            </div>

                                            <p className="activity-description">
                                                {activity.description}
                                            </p>

                                            <span className="activity-label">
                                                QuestCrew Activity
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                        </section>
                    )}

                </main>
            </div>
        </div>
    );
}

export default Activities;
