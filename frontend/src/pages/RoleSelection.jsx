
import { useNavigate, Link } from "react-router-dom";

function RoleSelection() {
    const navigate = useNavigate();

    return (
        <div className="role-selection-page">
            <div className="role-selection-card">

                <div className="role-brand">
                    <div className="role-brand-icon">Q</div>
                    <h1>QuestCrew</h1>
                    <p>Challenge yourself. Achieve more.</p>
                </div>

                <div className="role-welcome">
                    <h2>Welcome to QuestCrew!</h2>
                    <p>Select your portal to continue</p>
                </div>

                <div className="role-options">

                    <button
                        className="role-option user-option"
                        onClick={() => navigate("/user-login")}
                    >
                        <div className="role-option-icon">👤</div>
                        <div className="role-option-content">
                            <h3>User / Participant</h3>
                            <p>Join challenges, complete tasks and earn XP.</p>
                        </div>
                        <span className="role-arrow">→</span>
                    </button>

                    <button
                        className="role-option admin-option"
                        onClick={() => navigate("/admin-login")}
                    >
                        <div className="role-option-icon">🛡️</div>
                        <div className="role-option-content">
                            <h3>Administrator</h3>
                            <p>Manage users, challenges and platform activities.</p>
                        </div>
                        <span className="role-arrow">→</span>
                    </button>

                </div>

                <div className="role-register">
                    <p>
                        New to QuestCrew?{" "}
                        <Link to="/register">Create an account</Link>
                    </p>
                </div>

                <div className="role-footer">
                    © 2026 QuestCrew. All rights reserved.
                </div>

            </div>
        </div>
    );
}

export default RoleSelection;
