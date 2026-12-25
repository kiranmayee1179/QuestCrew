
import { useContext, useEffect, useState } from "react";
import {
    Users,
    ShieldCheck,
    FileText,
    Download,
    Eye,
    CheckCircle,
    XCircle,
    Clock,
    RefreshCw,
    Award
} from "lucide-react";

import { AuthContext } from "../context/AuthContext";
import API_BASE_URL from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

function Admin() {
    const { token } = useContext(AuthContext);

    const [users, setUsers] = useState([]);
    const [pendingSubmissions, setPendingSubmissions] = useState([]);

    const [loading, setLoading] = useState(true);
    const [submissionsLoading, setSubmissionsLoading] = useState(true);

    const [error, setError] = useState("");
    const [submissionError, setSubmissionError] = useState("");
    const [reviewingId, setReviewingId] = useState(null);
    const [viewingId, setViewingId] = useState(null);

    // FETCH USERS
    const fetchUsers = async () => {
        try {
            setError("");

            const response = await fetch(
                `${API_BASE_URL}/admin/users`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to retrieve users");
            }

            setUsers(data.users || []);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // FETCH PENDING SUBMISSIONS
    const fetchPendingSubmissions = async () => {
        try {
            setSubmissionError("");

            const response = await fetch(
                `${API_BASE_URL}/verifications/pending`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to retrieve submissions"
                );
            }

            setPendingSubmissions(data.submissions || []);

        } catch (err) {
            setSubmissionError(err.message);
        } finally {
            setSubmissionsLoading(false);
        }
    };

    // REFRESH DASHBOARD
    const refreshDashboard = () => {
        setLoading(true);
        setSubmissionsLoading(true);

        fetchUsers();
        fetchPendingSubmissions();
    };

    // DELETE USER
    const handleDeleteUser = async (userId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this user?"
        );

        if (!confirmed) return;

        try {
            const response = await fetch(
                `${API_BASE_URL}/admin/users/${userId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to delete user");
            }

            alert(data.message);
            await fetchUsers();

        } catch (err) {
            alert(err.message);
        }
    };

    // VIEW SUBMISSION PROOF
    const handleViewProof = async (submissionId) => {
        try {
            setViewingId(submissionId);

            const response = await fetch(
                `${API_BASE_URL}/verifications/${submissionId}/proof`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || "Unable to open proof");
            }

            const blob = await response.blob();
            const fileURL = window.URL.createObjectURL(blob);

            const newWindow = window.open(fileURL, "_blank");

            if (!newWindow) {
                window.URL.revokeObjectURL(fileURL);
                throw new Error("Please allow pop-ups to view the proof.");
            }

            newWindow.opener = null;

            setTimeout(() => {
                window.URL.revokeObjectURL(fileURL);
            }, 60000);

        } catch (err) {
            alert(err.message);
        } finally {
            setViewingId(null);
        }
    };

    // APPROVE OR REJECT SUBMISSION
    const handleReviewSubmission = async (submissionId, action) => {
        const comment = window.prompt(
            `Enter a comment for ${action.toLowerCase()} (optional):`
        );

        if (comment === null) return;

        const confirmed = window.confirm(
            `Are you sure you want to ${action.toLowerCase()} this submission?`
        );

        if (!confirmed) return;

        try {
            setReviewingId(submissionId);

            const response = await fetch(
                `${API_BASE_URL}/verifications/${submissionId}/review`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        action,
                        comment
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to review submission"
                );
            }

            alert(
                action === "APPROVED"
                    ? `Submission approved! ${data.xpAwarded} XP awarded.`
                    : "Submission rejected successfully."
            );

            await fetchPendingSubmissions();
            await fetchUsers();

        } catch (err) {
            alert(err.message);
        } finally {
            setReviewingId(null);
        }
    };

    // DOWNLOAD CSV REPORT
    const handleDownloadReport = async () => {
        try {
            const response = await fetch(
                `${API_BASE_URL}/reports/users`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                const data = await response.json();
                throw new Error(
                    data.message || "Report download failed"
                );
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = url;
            link.download = "users_report.csv";

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(url);

        } catch (err) {
            alert(err.message);
        }
    };

    // LEVEL BADGE FALLBACK
    const getUserBadge = (item) => {
        const level = Math.floor(
            Math.max(0, Number(item.total_xp) || 0) / 100
        ) + 1;

        if (level <= 2) {
            return {
                badge: "Bronze",
                tier: "bronze",
                rank: "Rookie Explorer"
            };
        }

        if (level <= 4) {
            return {
                badge: "Silver",
                tier: "silver",
                rank: "Skill Seeker"
            };
        }

        if (level <= 7) {
            return {
                badge: "Gold",
                tier: "gold",
                rank: "Rising Achiever"
            };
        }

        if (level <= 10) {
            return {
                badge: "Platinum",
                tier: "platinum",
                rank: "Challenge Champion"
            };
        }

        if (level <= 15) {
            return {
                badge: "Diamond",
                tier: "diamond",
                rank: "Elite Achiever"
            };
        }

        if (level <= 20) {
            return {
                badge: "Ruby",
                tier: "ruby",
                rank: "Master Challenger"
            };
        }

        if (level <= 30) {
            return {
                badge: "Legendary",
                tier: "legendary",
                rank: "Legendary Legend"
            };
        }

        return {
            badge: "Mythic",
            tier: "mythic",
            rank: "Quest Master"
        };
    };

    useEffect(() => {
        if (token) {
            fetchUsers();
            fetchPendingSubmissions();
        } else {
            setLoading(false);
            setSubmissionsLoading(false);
        }
    }, [token]);

    return (
        <div>
            <Navbar />

            <div className="dashboard-layout">
                <Sidebar />

                <main className="dashboard-content admin-page">

                    {/* HEADER */}
                    <div className="admin-header">
                        <div>
                            <h1>Admin Dashboard</h1>

                            <p className="dashboard-welcome">
                                Manage users, review submissions and monitor
                                the QuestCrew platform.
                            </p>
                        </div>

                        <div className="admin-header-icon">
                            <ShieldCheck size={27} />
                            <p>Administrator</p>
                        </div>
                    </div>

                    {/* STATISTICS */}
                    <div className="admin-stats-grid">

                        <div className="admin-stat-card">
                            <div className="admin-stat-icon">
                                <Users size={25} />
                            </div>

                            <div>
                                <p>Total Registered Users</p>
                                <h2>{loading ? "..." : users.length}</h2>
                            </div>
                        </div>

                        <div className="admin-stat-card">
                            <div className="admin-stat-icon">
                                <Clock size={25} />
                            </div>

                            <div>
                                <p>Pending Submissions</p>
                                <h2>
                                    {submissionsLoading
                                        ? "..."
                                        : pendingSubmissions.length}
                                </h2>
                            </div>
                        </div>
                    </div>

                    {/* SUBMISSION VERIFICATION */}
                    <section className="admin-users-section">

                        <div className="admin-section-header">
                            <div>
                                <h2>
                                    <FileText size={22} />
                                    Submission Verification
                                </h2>

                                <p>
                                    Review participant proof and approve
                                    or reject completed tasks.
                                </p>
                            </div>

                            <button
                                className="admin-report-btn"
                                onClick={fetchPendingSubmissions}
                                disabled={submissionsLoading}
                            >
                                <RefreshCw size={16} />
                                Refresh
                            </button>
                        </div>

                        {submissionsLoading && (
                            <div className="admin-message">
                                Loading pending submissions...
                            </div>
                        )}

                        {submissionError && (
                            <div className="admin-message admin-error">
                                {submissionError}
                            </div>
                        )}

                        {!submissionsLoading &&
                            !submissionError &&
                            pendingSubmissions.length === 0 && (
                                <div className="admin-message">
                                    <CheckCircle size={22} />
                                    <p>No pending submissions. All caught up!</p>
                                </div>
                            )}

                        {!submissionsLoading &&
                            pendingSubmissions.length > 0 && (
                                <div className="admin-submissions-grid">

                                    {pendingSubmissions.map((submission) => (
                                        <div
                                            className="admin-submission-card"
                                            key={submission._id}
                                        >
                                            <div className="admin-submission-top">
                                                <div>
                                                    <h3>{submission.userName}</h3>
                                                    <p>{submission.userEmail}</p>
                                                </div>

                                                <span className="admin-pending-badge">
                                                    <Clock size={13} />
                                                    Pending
                                                </span>
                                            </div>

                                            <div className="admin-submission-details">
                                                <p>
                                                    <strong>Challenge:</strong>{" "}
                                                    {submission.challengeTitle}
                                                </p>

                                                <p>
                                                    <strong>Task:</strong>{" "}
                                                    {submission.taskTitle}
                                                </p>

                                                <p>
                                                    <strong>Reward:</strong>{" "}
                                                    {submission.xpReward} XP
                                                </p>

                                                <p>
                                                    <strong>Submitted:</strong>{" "}
                                                    {new Date(
                                                        submission.submittedAt
                                                    ).toLocaleString()}
                                                </p>
                                            </div>

                                            <div className="admin-submission-description">
                                                <strong>Description</strong>
                                                <p>
                                                    {submission.description ||
                                                        "No description provided."}
                                                </p>
                                            </div>

                                            <button
                                                className="admin-proof-btn"
                                                onClick={() =>
                                                    handleViewProof(submission._id)
                                                }
                                                disabled={viewingId === submission._id}
                                            >
                                                <Eye size={17} />
                                                {viewingId === submission._id
                                                    ? "Opening..."
                                                    : "View Proof"}
                                            </button>

                                            <div className="admin-review-actions">
                                                <button
                                                    className="admin-approve-btn"
                                                    disabled={reviewingId !== null}
                                                    onClick={() =>
                                                        handleReviewSubmission(
                                                            submission._id,
                                                            "APPROVED"
                                                        )
                                                    }
                                                >
                                                    <CheckCircle size={17} />
                                                    {reviewingId === submission._id
                                                        ? "Processing..."
                                                        : "Approve"}
                                                </button>

                                                <button
                                                    className="admin-reject-btn"
                                                    disabled={reviewingId !== null}
                                                    onClick={() =>
                                                        handleReviewSubmission(
                                                            submission._id,
                                                            "REJECTED"
                                                        )
                                                    }
                                                >
                                                    <XCircle size={17} />
                                                    Reject
                                                </button>
                                            </div>
                                        </div>
                                    ))}

                                </div>
                            )}
                    </section>

                    {/* USER MANAGEMENT */}
                    <section className="admin-users-section">

                        <div className="admin-section-header">
                            <div>
                                <h2>User Management</h2>
                                <p>
                                    View and manage all registered participants
                                    and their achievement levels.
                                </p>
                            </div>

                            <div className="admin-user-actions">
                                <button
                                    className="admin-report-btn"
                                    onClick={refreshDashboard}
                                    disabled={loading || submissionsLoading}
                                >
                                    <RefreshCw size={16} />
                                    Refresh
                                </button>

                                <button
                                    className="admin-report-btn"
                                    onClick={handleDownloadReport}
                                >
                                    <Download size={17} />
                                    Generate CSV Report
                                </button>
                            </div>
                        </div>

                        {loading && (
                            <div className="admin-message">
                                Loading registered users...
                            </div>
                        )}

                        {error && (
                            <div className="admin-message admin-error">
                                {error}
                            </div>
                        )}

                        {!loading && !error && users.length === 0 && (
                            <div className="admin-message">
                                No registered users found.
                            </div>
                        )}

                        {!loading && !error && users.length > 0 && (
                            <div className="admin-table-wrapper">

                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>User ID</th>
                                            <th>Participant</th>
                                            <th>Email Address</th>
                                            <th>Total XP</th>
                                            <th>Level</th>
                                            <th>Badge</th>
                                            <th>Rank Title</th>
                                            <th>Progress</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {users.map((item) => {
                                            const badgeInfo = getUserBadge(item);

                                            const badge = item.badge || badgeInfo.badge;
                                            const badgeTier = item.badgeTier || badgeInfo.tier;
                                            const rankTitle =
                                                item.rankTitle ||
                                                item.rank ||
                                                badgeInfo.rank;

                                            const totalXP = Number(item.total_xp) || 0;
                                            const progressXP = totalXP % 100;
                                            const progressPercentage = progressXP;

                                            return (
                                                <tr key={item.user_id}>
                                                    <td className="admin-user-id">
                                                        #{item.user_id}
                                                    </td>

                                                    <td>
                                                        <div className="admin-user-info">
                                                            <div className="admin-user-avatar">
                                                                {item.name
                                                                    ? item.name.charAt(0).toUpperCase()
                                                                    : "U"}
                                                            </div>

                                                            <span>{item.name}</span>
                                                        </div>
                                                    </td>

                                                    <td className="admin-email">
                                                        {item.email}
                                                    </td>

                                                    <td className="admin-xp">
                                                        {totalXP} XP
                                                    </td>

                                                    <td>
                                                        <span className="admin-level">
                                                            Level {Math.floor(totalXP / 100) + 1}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <span className={`admin-user-badge ${badgeTier}`}>
                                                            <Award size={13} />
                                                            {badge}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <span className="admin-rank-title">
                                                            {rankTitle}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <div className="admin-user-progress">
                                                            <div className="admin-user-progress-bar">
                                                                <div
                                                                    style={{
                                                                        width: `${progressPercentage}%`
                                                                    }}
                                                                ></div>
                                                            </div>

                                                            <small>
                                                                {progressXP}/100 XP
                                                            </small>
                                                        </div>
                                                    </td>

                                                    <td>
                                                        <button
                                                            className="admin-delete-btn"
                                                            onClick={() =>
                                                                handleDeleteUser(item.user_id)
                                                            }
                                                        >
                                                            Delete
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>

                            </div>
                        )}
                    </section>

                </main>
            </div>
        </div>
    );
}

export default Admin;
