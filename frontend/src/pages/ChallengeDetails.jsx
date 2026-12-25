
import { useContext, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    CalendarDays,
    Users,
    UserRound,
    Trophy,
    Rocket,
    FileCheck,
    Upload,
    ArrowLeft,
    Clock3,
    Sparkles
} from "lucide-react";

import { AuthContext } from "../context/AuthContext";
import API_BASE_URL from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

function ChallengeDetails() {
    const { id } = useParams();
    const { token } = useContext(AuthContext);
    const navigate = useNavigate();

    const [challenge, setChallenge] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [joining, setJoining] = useState(false);
    const [leaving, setLeaving] = useState(false);

    const [tasks, setTasks] = useState([]);
    const [tasksLoading, setTasksLoading] = useState(true);

    const [taskForms, setTaskForms] = useState({});
    const [submittingTask, setSubmittingTask] = useState(null);
    const [submissionMessages, setSubmissionMessages] = useState({});

    // Fetch challenge details
    useEffect(() => {
        const fetchChallenge = async () => {
            try {
                setLoading(true);

                const response = await fetch(
                    `${API_BASE_URL}/challenges/${id}`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to load challenge");
                }

                setChallenge(data.challenge || data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchChallenge();
    }, [id]);

    // Fetch challenge tasks
    useEffect(() => {
        const fetchTasks = async () => {
            setTasksLoading(true);

            try {
                const response = await fetch(
                    `${API_BASE_URL}/tasks/${id}`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to load tasks");
                }

                setTasks(data.tasks || []);
            } catch (err) {
                console.error("Tasks loading error:", err.message);
            } finally {
                setTasksLoading(false);
            }
        };

        fetchTasks();
    }, [id]);

    // Update individual task form
    const updateTaskForm = (taskId, field, value) => {
        setTaskForms((previous) => ({
            ...previous,
            [taskId]: {
                ...previous[taskId],
                [field]: value
            }
        }));
    };

    // Join challenge
    const handleJoinChallenge = async () => {
        setJoining(true);
        setMessage("");
        setError("");

        try {
            const response = await fetch(
                `${API_BASE_URL}/registrations/${id}/join`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to join challenge");
            }

            setMessage(data.message || "Successfully joined the challenge!");
        } catch (err) {
            setError(err.message);
        } finally {
            setJoining(false);
        }
    };

    // Leave challenge
    const handleLeaveChallenge = async () => {
        setLeaving(true);
        setMessage("");
        setError("");

        try {
            const response = await fetch(
                `${API_BASE_URL}/registrations/${id}/leave`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to leave challenge");
            }

            setMessage(data.message || "Successfully left the challenge!");
        } catch (err) {
            setError(err.message);
        } finally {
            setLeaving(false);
        }
    };

    // Submit task proof
    const handleSubmitTask = async (taskId) => {
        const form = taskForms[taskId] || {};

        if (!form.description?.trim() || !form.proof) {
            setSubmissionMessages((previous) => ({
                ...previous,
                [taskId]: "Please enter a description and select a proof file."
            }));
            return;
        }

        setSubmittingTask(taskId);

        setSubmissionMessages((previous) => ({
            ...previous,
            [taskId]: ""
        }));

        try {
            const formData = new FormData();

            formData.append("description", form.description);
            formData.append("proof", form.proof);

            const response = await fetch(
                `${API_BASE_URL}/submissions/${taskId}`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    body: formData
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Submission failed");
            }

            setSubmissionMessages((previous) => ({
                ...previous,
                [taskId]: "Task proof submitted successfully!"
            }));

            setTaskForms((previous) => ({
                ...previous,
                [taskId]: {
                    description: "",
                    proof: null
                }
            }));

        } catch (err) {
            setSubmissionMessages((previous) => ({
                ...previous,
                [taskId]: err.message
            }));
        } finally {
            setSubmittingTask(null);
        }
    };

    const formatDate = (date) => {
        if (!date) return "Not specified";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    const getDifficultyClass = (difficulty) => {
        return (difficulty || "medium").toLowerCase();
    };

    return (
        <div className="challenge-details-wrapper">
            <Navbar />

            <div className="dashboard-layout">
                <Sidebar />

                <main className="dashboard-content challenge-details-page">

                    {loading && (
                        <div className="challenge-loading">
                            <Rocket size={25} />
                            <p>Loading challenge...</p>
                        </div>
                    )}

                    {!loading && error && (
                        <div className="challenge-error-panel">
                            {error}
                        </div>
                    )}

                    {!loading && challenge && (
                        <>
                            {/* Page Heading */}
                            <div className="details-heading">
                                <button
                                    className="details-back-btn"
                                    onClick={() => navigate("/challenges")}
                                >
                                    <ArrowLeft size={17} />
                                    Back to Challenges
                                </button>

                                <div className="details-heading-content">
                                    <span className="section-tag">
                                        QUESTCREW ARENA
                                    </span>

                                    <h1>Challenge Details</h1>

                                    <p>
                                        Explore the challenge, complete tasks
                                        and earn rewards.
                                    </p>
                                </div>

                                <div className="details-level-tag">
                                    <Sparkles size={16} />
                                    Your Next Quest
                                </div>
                            </div>

                            {/* Challenge Overview */}
                            <section className="challenge-overview-card">

                                <div className="overview-top">
                                    <span className="challenge-category">
                                        {challenge.category}
                                    </span>

                                    <span
                                        className={`difficulty-badge ${getDifficultyClass(challenge.difficulty)}`}
                                    >
                                        {challenge.difficulty}
                                    </span>
                                </div>

                                <div className="overview-title-area">
                                    <h2>{challenge.title}</h2>

                                    <p className="overview-description">
                                        {challenge.description}
                                    </p>
                                </div>

                                {/* Challenge Information */}
                                <div className="challenge-info-grid">

                                    <div className="challenge-info-item">
                                        <div className="challenge-info-icon">
                                            <CalendarDays size={19} />
                                        </div>

                                        <small>START DATE</small>

                                        <strong>
                                            {formatDate(challenge.start_date)}
                                        </strong>
                                    </div>

                                    <div className="challenge-info-item">
                                        <div className="challenge-info-icon">
                                            <Clock3 size={19} />
                                        </div>

                                        <small>END DATE</small>

                                        <strong>
                                            {formatDate(challenge.end_date)}
                                        </strong>
                                    </div>

                                    <div className="challenge-info-item">
                                        <div className="challenge-info-icon">
                                            <Users size={19} />
                                        </div>

                                        <small>MAX PARTICIPANTS</small>

                                        <strong>
                                            {challenge.max_participants || "Unlimited"}
                                        </strong>
                                    </div>

                                    <div className="challenge-info-item">
                                        <div className="challenge-info-icon">
                                            <UserRound size={19} />
                                        </div>

                                        <small>PARTICIPATION</small>

                                        <strong>
                                            {challenge.participation_type}
                                        </strong>
                                    </div>

                                </div>

                                {/* XP Reward */}
                                <div className="overview-reward">
                                    <div>
                                        <small>CHALLENGE REWARD</small>

                                        <h2>
                                            {challenge.xp_reward} XP
                                        </h2>

                                        <span>Complete the challenge and earn rewards</span>
                                    </div>

                                    <div className="overview-reward-icon">
                                        <Trophy size={29} />
                                    </div>
                                </div>

                                {/* Challenge Actions */}
                                <div className="challenge-action-buttons">

                                    <button
                                        className="join-challenge-btn"
                                        onClick={handleJoinChallenge}
                                        disabled={joining || leaving}
                                    >
                                        <Rocket size={17} />

                                        {joining
                                            ? "Joining..."
                                            : "Join Challenge"}
                                    </button>

                                    <button
                                        className="leave-challenge-btn"
                                        onClick={handleLeaveChallenge}
                                        disabled={leaving || joining}
                                    >
                                        {leaving
                                            ? "Leaving..."
                                            : "Leave Challenge"}
                                    </button>

                                </div>

                                {message && (
                                    <div className="challenge-feedback success-feedback">
                                        {message}
                                    </div>
                                )}

                                {error && (
                                    <div className="challenge-feedback error-feedback">
                                        {error}
                                    </div>
                                )}

                            </section>

                            {/* Tasks Section */}
                            <section className="challenge-tasks-section">

                                <div className="tasks-heading">
                                    <div>
                                        <span className="section-tag">
                                            COMPLETE AND EARN
                                        </span>

                                        <h2>Challenge Tasks</h2>

                                        <p>
                                            Complete each task and submit your
                                            proof to earn XP.
                                        </p>
                                    </div>

                                    <div className="task-count">
                                        <FileCheck size={17} />
                                        {tasks.length} Tasks
                                    </div>
                                </div>

                                {tasksLoading && (
                                    <div className="challenge-loading">
                                        <p>Loading tasks...</p>
                                    </div>
                                )}

                                {!tasksLoading && tasks.length === 0 && (
                                    <div className="empty-challenges">
                                        <div className="empty-task-icon">
                                            <FileCheck size={30} />
                                        </div>

                                        <h3>No tasks available</h3>

                                        <p>
                                            The challenge creator has not
                                            added any tasks yet.
                                        </p>
                                    </div>
                                )}

                                {!tasksLoading && tasks.length > 0 && (
                                    <div className="challenge-task-list">

                                        {tasks.map((task, index) => {
                                            const form = taskForms[task.task_id] || {};
                                            const isSubmitting = submittingTask === task.task_id;

                                            return (
                                                <div
                                                    className="challenge-task-card"
                                                    key={task.task_id}
                                                >

                                                    <div className="task-card-header">
                                                        <span className="task-number">
                                                            TASK {index + 1}
                                                        </span>

                                                        <span className="task-xp">
                                                            +{task.xp_reward} XP
                                                        </span>
                                                    </div>

                                                    <div className="task-title-row">
                                                        <h3>{task.title}</h3>
                                                        <FileCheck size={21} />
                                                    </div>

                                                    <p className="task-description">
                                                        {task.description}
                                                    </p>

                                                    {/* Task Submission */}
                                                    <div className="task-submission-form">

                                                        <div className="task-submission-heading">
                                                            <Upload size={19} />

                                                            <h4>
                                                                Submit Your Proof
                                                            </h4>
                                                        </div>

                                                        <textarea
                                                            placeholder="Describe how you completed this task..."
                                                            value={form.description || ""}
                                                            onChange={(e) =>
                                                                updateTaskForm(
                                                                    task.task_id,
                                                                    "description",
                                                                    e.target.value
                                                                )
                                                            }
                                                        />

                                                        <label className="proof-upload-label">
                                                            <Upload size={17} />
                                                            Choose Proof File

                                                            <input
                                                                type="file"
                                                                accept=".jpg,.jpeg,.png,.pdf"
                                                                onChange={(e) =>
                                                                    updateTaskForm(
                                                                        task.task_id,
                                                                        "proof",
                                                                        e.target.files[0] || null
                                                                    )
                                                                }
                                                            />
                                                        </label>

                                                        {form.proof && (
                                                            <p className="selected-file">
                                                                Selected: {form.proof.name}
                                                            </p>
                                                        )}

                                                        <button
                                                            className="submit-proof-btn"
                                                            onClick={() =>
                                                                handleSubmitTask(task.task_id)
                                                            }
                                                            disabled={isSubmitting}
                                                        >
                                                            <FileCheck size={17} />

                                                            {isSubmitting
                                                                ? "Submitting..."
                                                                : "Submit Task Proof"}
                                                        </button>

                                                        {submissionMessages[task.task_id] && (
                                                            <p className="submission-feedback">
                                                                {submissionMessages[task.task_id]}
                                                            </p>
                                                        )}

                                                    </div>

                                                </div>
                                            );
                                        })}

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

export default ChallengeDetails;
