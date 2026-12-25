
import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { LockKeyhole, ArrowLeft, CheckCircle } from "lucide-react";

const API_BASE_URL = "http://localhost:5000/api";

function ResetPassword() {
    const { token } = useParams();
    const navigate = useNavigate();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        if (password.length < 6) {
            setError("Password must contain at least 6 characters");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(
                `${API_BASE_URL}/auth/reset-password/${encodeURIComponent(token)}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ password })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to reset password");
            }

            setMessage(data.message);
            setPassword("");
            setConfirmPassword("");

            setTimeout(() => {
                navigate("/user-login");
            }, 2000);

        } catch (err) {
            setError(err.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card forgot-password-card">
                <div className="forgot-password-icon">
                    <LockKeyhole size={30} />
                </div>

                <h1>Reset Password</h1>
                <p>Create a new password for your QuestCrew account.</p>

                <form onSubmit={handleSubmit}>
                    <input
                        type="password"
                        placeholder="Enter new password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        minLength={6}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Confirm new password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        minLength={6}
                        required
                    />

                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    {message && (
                        <p className="success-message">
                            <CheckCircle size={16} />
                            {message}
                        </p>
                    )}

                    <button type="submit" disabled={loading || !!message}>
                        {loading ? "Updating..." : "Reset Password"}
                    </button>
                </form>

                <Link to="/user-login" className="back-to-login">
                    <ArrowLeft size={16} />
                    Back to Login
                </Link>
            </div>
        </div>
    );
}

export default ResetPassword;
