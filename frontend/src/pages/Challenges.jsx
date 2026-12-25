
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import API_BASE_URL from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

function Challenges() {
    const { token, user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [challenges, setChallenges] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [message, setMessage] = useState("");
    const [saving, setSaving] = useState(false);

    const initialFormData = {
        title: "",
        description: "",
        category: "Programming",
        customCategory: "",
        difficulty: "MEDIUM",
        start_date: "",
        end_date: "",
        max_participants: "",
        participation_type: "INDIVIDUAL",
        xp_reward: 100
    };

    const [formData, setFormData] = useState(initialFormData);

    // Every logged-in user can create challenges
    const canCreateChallenge = !!user && !!token;

    const fetchChallenges = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/challenges`);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load challenges");
            }

            setChallenges(data.challenges || []);
            setError("");

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchChallenges();
    }, [token]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleCreateChallenge = async (e) => {
        e.preventDefault();
        setMessage("");

        const finalCategory =
            formData.category === "Other"
                ? formData.customCategory.trim()
                : formData.category;

        if (!finalCategory) {
            setMessage("Please enter a custom category.");
            return;
        }

        if (new Date(formData.end_date) < new Date(formData.start_date)) {
            setMessage("End date cannot be before start date.");
            return;
        }

        try {
            setSaving(true);

            const response = await fetch(`${API_BASE_URL}/challenges`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    title: formData.title,
                    description: formData.description,
                    category: finalCategory,
                    difficulty: formData.difficulty,
                    start_date: formData.start_date,
                    end_date: formData.end_date,
                    max_participants: formData.max_participants
                        ? Number(formData.max_participants)
                        : null,
                    participation_type: formData.participation_type,
                    xp_reward: Number(formData.xp_reward)
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Challenge creation failed");
            }

            setMessage("Challenge created successfully!");
            setFormData(initialFormData);
            setShowForm(false);

            await fetchChallenges();

        } catch (err) {
            setMessage(err.message);
        } finally {
            setSaving(false);
        }
    };

    const getDifficultyClass = (difficulty) => {
        return (difficulty || "medium").toLowerCase();
    };

    return (
        <div>
            <Navbar />

            <div className="dashboard-layout">
                <Sidebar />

                <main className="dashboard-content challenges-page">

                    <div className="challenges-heading">
                        <div>
                            <span className="section-tag">QUESTCREW ARENA</span>
                            <h1>Explore Challenges</h1>
                            <p className="dashboard-welcome">
                                Discover challenges, test your skills and earn XP.
                            </p>
                        </div>

                        <div className="challenge-heading-actions">
                            <div className="challenge-count">
                                <span>{challenges.length}</span>
                                <small>Available Challenges</small>
                            </div>

                            {canCreateChallenge && (
                                <button
                                    className="create-challenge-btn"
                                    onClick={() => {
                                        setShowForm(!showForm);
                                        setMessage("");
                                    }}
                                >
                                    {showForm ? "Close Form" : "+ Create Challenge"}
                                </button>
                            )}
                        </div>
                    </div>

                    {message && (
                        <p className="challenge-form-message">{message}</p>
                    )}

                    {showForm && canCreateChallenge && (
                        <div className="create-challenge-panel">
                            <h2>Create New Challenge</h2>
                            <p>
                                Set up a new challenge for QuestCrew participants.
                            </p>

                            <form onSubmit={handleCreateChallenge}>
                                <div className="challenge-form-grid">

                                    <div className="challenge-form-group">
                                        <label>Challenge Title</label>
                                        <input
                                            type="text"
                                            name="title"
                                            value={formData.title}
                                            onChange={handleChange}
                                            placeholder="Enter challenge title"
                                            required
                                        />
                                    </div>

                                    <div className="challenge-form-group">
                                        <label>Category</label>
                                        <select
                                            name="category"
                                            value={formData.category}
                                            onChange={handleChange}
                                        >
                                            <option value="Programming">Programming</option>
                                            <option value="Web Development">Web Development</option>
                                            <option value="App Development">App Development</option>
                                            <option value="Software Development">Software Development</option>
                                            <option value="Data Science">Data Science</option>
                                            <option value="Artificial Intelligence">Artificial Intelligence</option>
                                            <option value="Machine Learning">Machine Learning</option>
                                            <option value="Cybersecurity">Cybersecurity</option>
                                            <option value="Database">Database</option>
                                            <option value="Cloud Computing">Cloud Computing</option>
                                            <option value="Networking">Networking</option>
                                            <option value="UI/UX Design">UI/UX Design</option>
                                            <option value="Graphic Design">Graphic Design</option>
                                            <option value="Design">Design</option>
                                            <option value="Technology">Technology</option>
                                            <option value="Business">Business</option>
                                            <option value="Communication">Communication</option>
                                            <option value="Problem Solving">Problem Solving</option>
                                            <option value="General">General</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>

                                    {formData.category === "Other" && (
                                        <div className="challenge-form-group">
                                            <label>Enter Custom Category</label>
                                            <input
                                                type="text"
                                                name="customCategory"
                                                value={formData.customCategory}
                                                onChange={handleChange}
                                                placeholder="Enter your own category"
                                                required
                                            />
                                        </div>
                                    )}

                                    <div className="challenge-form-group">
                                        <label>Difficulty</label>
                                        <select
                                            name="difficulty"
                                            value={formData.difficulty}
                                            onChange={handleChange}
                                        >
                                            <option value="EASY">Easy</option>
                                            <option value="MEDIUM">Medium</option>
                                            <option value="HARD">Hard</option>
                                        </select>
                                    </div>

                                    <div className="challenge-form-group">
                                        <label>Participation Type</label>
                                        <select
                                            name="participation_type"
                                            value={formData.participation_type}
                                            onChange={handleChange}
                                        >
                                            <option value="INDIVIDUAL">Individual</option>
                                            <option value="TEAM">Team</option>
                                        </select>
                                    </div>

                                    <div className="challenge-form-group">
                                        <label>Start Date</label>
                                        <input
                                            type="date"
                                            name="start_date"
                                            value={formData.start_date}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="challenge-form-group">
                                        <label>End Date</label>
                                        <input
                                            type="date"
                                            name="end_date"
                                            value={formData.end_date}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="challenge-form-group">
                                        <label>Maximum Participants</label>
                                        <input
                                            type="number"
                                            name="max_participants"
                                            value={formData.max_participants}
                                            onChange={handleChange}
                                            placeholder="Leave empty for unlimited"
                                            min="1"
                                        />
                                    </div>

                                    <div className="challenge-form-group">
                                        <label>XP Reward</label>
                                        <input
                                            type="number"
                                            name="xp_reward"
                                            value={formData.xp_reward}
                                            onChange={handleChange}
                                            min="1"
                                            required
                                        />
                                    </div>

                                </div>

                                <div className="challenge-form-group full-width">
                                    <label>Description</label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        placeholder="Describe the challenge..."
                                        rows="4"
                                        required
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="create-challenge-submit"
                                    disabled={saving}
                                >
                                    {saving ? "Creating..." : "Create Challenge"}
                                </button>
                            </form>
                        </div>
                    )}

                    {loading && (
                        <p className="challenge-message">
                            Loading challenges...
                        </p>
                    )}

                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    {!loading && !error && challenges.length === 0 && (
                        <div className="empty-challenges">
                            <h2>No challenges available</h2>
                            <p>Check back later for new challenges!</p>
                        </div>
                    )}

                    {!loading && !error && challenges.length > 0 && (
                        <div className="challenges-grid">
                            {challenges.map((challenge) => (
                                <div
                                    className="challenge-card"
                                    key={challenge.challenge_id}
                                >
                                    <div className="challenge-card-top">
                                        <span className="challenge-category">
                                            {challenge.category}
                                        </span>

                                        <span className={`difficulty-badge ${getDifficultyClass(challenge.difficulty)}`}>
                                            {challenge.difficulty}
                                        </span>
                                    </div>

                                    <div className="challenge-card-content">
                                        <h2>{challenge.title}</h2>
                                        <p className="challenge-description">
                                            {challenge.description}
                                        </p>
                                    </div>

                                    <div className="challenge-reward">
                                        <div>
                                            <small>CHALLENGE REWARD</small>
                                            <h3>{challenge.xp_reward} XP</h3>
                                        </div>
                                        <span className="xp-symbol">XP</span>
                                    </div>

                                    <button
                                        className="challenge-details-btn"
                                        onClick={() =>
                                            navigate(`/challenges/${challenge.challenge_id}`)
                                        }
                                    >
                                        View Details
                                        <span>→</span>
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                </main>
            </div>
        </div>
    );
}

export default Challenges;
