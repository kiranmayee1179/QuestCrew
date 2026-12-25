
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import API_BASE_URL from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

function Submissions() {
    const { token } = useContext(AuthContext);

    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchSubmissions = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/history`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to load history");
                }

                setSubmissions(data.history || data.submissions || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchSubmissions();
        } else {
            setLoading(false);
        }
    }, [token]);

    const getSubmission = (item) => {
        return typeof item.submissionId === "object" && item.submissionId
            ? item.submissionId
            : item.submission || item;
    };

    const getStatus = (item, submission) => {
        return item.action || submission.status || "PENDING";
    };

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        const parsedDate = new Date(date);

        return Number.isNaN(parsedDate.getTime())
            ? "Date unavailable"
            : parsedDate.toLocaleString();
    };

    return (
        <div>
            <Navbar />

            <div className="dashboard-layout">
                <Sidebar />

                <main className="dashboard-content submissions-page">

                    {/* Page Heading */}
                    <div className="submissions-heading">
                        <div>
                            <span className="section-tag">
                                YOUR PROGRESS
                            </span>

                            <h1>Submission Tracker</h1>

                            <p className="dashboard-welcome">
                                Track your completed tasks, proof submissions and verification results.
                            </p>
                        </div>

                        <div className="submission-count-card">
                            <span>{submissions.length}</span>
                            <small>History Records</small>
                        </div>
                    </div>

                    {/* Loading */}
                    {loading && (
                        <div className="submission-empty-card">
                            <h3>Loading submissions...</h3>
                            <p>Please wait while we retrieve your history.</p>
                        </div>
                    )}

                    {/* Error */}
                    {error && (
                        <div className="submission-error">
                            {error}
                        </div>
                    )}

                    {/* Empty State */}
                    {!loading && !error && submissions.length === 0 && (
                        <div className="submission-empty-card">
                            <div className="submission-empty-icon">
                                ✓
                            </div>

                            <h2>No submissions yet</h2>

                            <p>
                                Complete a challenge task and submit your proof.
                                Your submission history will appear here.
                            </p>
                        </div>
                    )}

                    {/* Submission Records */}
                    {!loading && !error && submissions.length > 0 && (
                        <section className="submission-records">

                            <div className="submission-section-heading">
                                <div>
                                    <span className="section-tag">
                                        ACTIVITY RECORDS
                                    </span>

                                    <h2>Your Submission History</h2>
                                </div>

                                <span className="task-count">
                                    {submissions.length} Records
                                </span>
                            </div>

                            <div className="submission-grid">
                                {submissions.map((item) => {
                                    const submission = getSubmission(item);
                                    const status = getStatus(item, submission);

                                    return (
                                        <div
                                            className="submission-card"
                                            key={item._id || submission._id}
                                        >
                                            <div className="submission-card-top">
                                                <div className="submission-icon">
                                                    ✓
                                                </div>

                                                <span
                                                    className={`submission-status ${status.toLowerCase()}`}
                                                >
                                                    {status}
                                                </span>
                                            </div>

                                            <h3>
                                                Task #{submission.taskId}
                                            </h3>

                                            <p className="submission-description">
                                                {submission.description ||
                                                    "No description provided."}
                                            </p>

                                            <div className="submission-details">
                                                <div>
                                                    <span>Challenge ID</span>
                                                    <strong>
                                                        {submission.challengeId ?? "—"}
                                                    </strong>
                                                </div>

                                                <div>
                                                    <span>Submitted On</span>
                                                    <strong>
                                                        {formatDate(submission.submittedAt)}
                                                    </strong>
                                                </div>
                                            </div>

                                            {item.comment && (
                                                <div className="verification-comment">
                                                    <span>VERIFICATION FEEDBACK</span>
                                                    <p>{item.comment}</p>
                                                </div>
                                            )}

                                            {item.reviewedAt && (
                                                <p className="reviewed-date">
                                                    Reviewed: {formatDate(item.reviewedAt)}
                                                </p>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    )}

                </main>
            </div>
        </div>
    );
}

export default Submissions;
