
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import API_BASE_URL from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

function Teams() {
    const { token, user } = useContext(AuthContext);

    const [challenges, setChallenges] = useState([]);
    const [selectedChallenge, setSelectedChallenge] = useState("");
    const [teams, setTeams] = useState([]);
    const [teamName, setTeamName] = useState("");
    const [selectedTeam, setSelectedTeam] = useState(null);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState("");
    const [invitations, setInvitations] = useState([]);
    const [showInvite, setShowInvite] = useState(false);
    const [inviteLoading, setInviteLoading] = useState(false);

    const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
    };

   useEffect(() => {
    const fetchChallenges = async () => {
        if (!token) return;

        try {
            const requestHeaders = {
                Authorization: `Bearer ${token}`
            };

            const [challengeResponse, registrationResponse] =
                await Promise.all([
                    fetch(`${API_BASE_URL}/challenges`, {
                        headers: requestHeaders
                    }),
                    fetch(`${API_BASE_URL}/registrations/my`, {
                        headers: requestHeaders
                    })
                ]);

            const challengeData = await challengeResponse.json();
            const registrationData = await registrationResponse.json();

            if (!challengeResponse.ok) {
                throw new Error(
                    challengeData.message || "Failed to fetch challenges"
                );
            }

            if (!registrationResponse.ok) {
                throw new Error(
                    registrationData.message || "Failed to fetch registrations"
                );
            }

            // Get IDs of TEAM challenges joined by the logged-in user
            const joinedTeamChallengeIds = new Set(
                (registrationData.registrations || [])
                    .filter(
                        registration =>
                            registration.participation_type?.toLowerCase() === "team"
                    )
                    .map(registration => Number(registration.challenge_id))
            );

            // Show only joined TEAM challenges
            const eligibleChallenges = (
                challengeData.challenges || []
            ).filter(
                challenge =>
                    challenge.participation_type?.toLowerCase() === "team" &&
                    joinedTeamChallengeIds.has(Number(challenge.challenge_id))
            );

            setChallenges(eligibleChallenges);

        } catch (error) {
            console.error("Error fetching challenges:", error);
            setMessage(error.message);
        }
    };

    fetchChallenges();
}, [token]);

    const fetchTeams = async (challengeId) => {
        if (!challengeId) return;

        setLoading(true);
        setMessage("");
        setSelectedTeam(null);

        try {
            const response = await fetch(
                `${API_BASE_URL}/teams/challenge/${challengeId}`,
                { headers }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load teams");
            }

            setTeams(data.teams || []);
        } catch (error) {
            setMessage(error.message);
            setTeams([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchInvitations = async () => {
        try {
            const response = await fetch(
                `${API_BASE_URL}/teams/invitations`,
                { headers }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load invitations");
            }

            setInvitations(data.invitations || []);
        } catch (error) {
            setMessage(error.message);
        }
    };

    const fetchUsers = async (teamId) => {
        try {
            const response = await fetch(
                `${API_BASE_URL}/teams/details/${teamId}`,
                { headers }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load team members");
            }

            setSelectedTeam(data);

            // Use the existing users endpoint to obtain selectable users.
            const usersResponse = await fetch(
                `${API_BASE_URL}/users`,
                { headers }
            );

            const usersData = await usersResponse.json();

            if (!usersResponse.ok) {
                throw new Error(usersData.message || "Unable to load users");
            }

            const allUsers = usersData.users || usersData;

            const memberIds = (data.members || []).map(
                member => Number(member.user_id)
            );

            setUsers(
                (Array.isArray(allUsers) ? allUsers : []).filter(
                    item =>
                        Number(item.user_id ?? item.userId) !== Number(user?.userId) &&
                        !memberIds.includes(Number(item.user_id ?? item.userId))
                )
            );

            setSelectedUser("");
            setShowInvite(true);
            setMessage("");
        } catch (error) {
            setMessage(error.message);
        }
    };

    useEffect(() => {
        if (token) {
            fetchInvitations();
        }
    }, [token]);

    const handleCreateTeam = async () => {
        if (!teamName.trim() || !selectedChallenge) {
            setMessage("Enter a team name and select a challenge.");
            return;
        }

        try {
            const response = await fetch(
                `${API_BASE_URL}/teams/${selectedChallenge}`,
                {
                    method: "POST",
                    headers,
                    body: JSON.stringify({ team_name: teamName })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to create team");
            }

            setMessage(data.message || "Team created successfully!");
            setTeamName("");
            fetchTeams(selectedChallenge);
        } catch (error) {
            setMessage(error.message);
        }
    };

    const handleJoinTeam = async (teamId) => {
        try {
            const response = await fetch(
                `${API_BASE_URL}/teams/join/${teamId}`,
                {
                    method: "POST",
                    headers
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to join team");
            }

            setMessage(data.message || "Joined team successfully!");
            fetchTeams(selectedChallenge);
        } catch (error) {
            setMessage(error.message);
        }
    };

    const handleViewMembers = async (teamId) => {
        try {
            const response = await fetch(
                `${API_BASE_URL}/teams/details/${teamId}`,
                { headers }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to retrieve team members");
            }

            setSelectedTeam(data);
            setShowInvite(false);
            setMessage("");
        } catch (error) {
            setMessage(error.message);
        }
    };

    const handleSendInvitation = async () => {
        if (!selectedUser || !selectedTeam) {
            setMessage("Please select a user to invite.");
            return;
        }

        setInviteLoading(true);

        try {
            const response = await fetch(
                `${API_BASE_URL}/teams/${selectedTeam.team.team_id}/invite`,
                {
                    method: "POST",
                    headers,
                    body: JSON.stringify({
                        receiver_id: Number(selectedUser)
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to send invitation");
            }

            setMessage(data.message);
            setSelectedUser("");
            setShowInvite(false);
        } catch (error) {
            setMessage(error.message);
        } finally {
            setInviteLoading(false);
        }
    };

    const handleInvitationResponse = async (invitationId, action) => {
        try {
            const response = await fetch(
                `${API_BASE_URL}/teams/invitations/${invitationId}`,
                {
                    method: "PUT",
                    headers,
                    body: JSON.stringify({ action })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to respond to invitation");
            }

            setMessage(data.message);
            await fetchInvitations();

            if (selectedChallenge) {
                await fetchTeams(selectedChallenge);
            }

            if (selectedTeam) {
                await handleViewMembers(selectedTeam.team.team_id);
            }
        } catch (error) {
            setMessage(error.message);
        }
    };

    const handleRemoveMember = async (teamId, memberId) => {
        const confirmed = window.confirm(
            "Are you sure you want to remove this member?"
        );

        if (!confirmed) return;

        try {
            const response = await fetch(
                `${API_BASE_URL}/teams/${teamId}/members/${memberId}`,
                {
                    method: "DELETE",
                    headers
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to remove member");
            }

            setMessage(data.message);
            await handleViewMembers(teamId);
            fetchTeams(selectedChallenge);
        } catch (error) {
            setMessage(error.message);
        }
    };

    const handleDeleteTeam = async (teamId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this team?"
        );

        if (!confirmed) return;

        try {
            const response = await fetch(
                `${API_BASE_URL}/teams/${teamId}`,
                {
                    method: "DELETE",
                    headers
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to delete team");
            }

            setMessage(data.message);
            setSelectedTeam(null);
            fetchTeams(selectedChallenge);
        } catch (error) {
            setMessage(error.message);
        }
    };

    return (
        <div>
            <Navbar />

            <div className="dashboard-layout">
                <Sidebar />

                <main className="dashboard-content teams-page">

                    <div className="teams-heading">
                        <div>
                            <span className="section-tag">QUESTCREW COMMUNITY</span>
                            <h1>Team Hub</h1>
                            <p className="dashboard-welcome">
                                Build your team, collaborate and conquer challenges together.
                            </p>
                        </div>

                        <div className="team-count-card">
                            <span>{teams.length}</span>
                            <small>Available Teams</small>
                        </div>
                    </div>

                    {/* RECEIVED INVITATIONS */}
                    <section className="team-invitations-section">
                        <div className="available-teams-heading">
                            <div>
                                <span className="section-tag">YOUR INVITATIONS</span>
                                <h2>Team Invitations 💌</h2>
                                <p>Check invitations and join a team.</p>
                            </div>

                            <span className="task-count">
                                {invitations.filter(item => item.status === "PENDING").length} Pending
                            </span>
                        </div>

                        {invitations.length === 0 ? (
                            <div className="empty-challenges">
                                <h3>No invitations yet</h3>
                                <p>Team invitations sent to you will appear here.</p>
                            </div>
                        ) : (
                            <div className="invitations-grid">
                                {invitations.map(invitation => (
                                    <div className="team-card invitation-card" key={invitation.invitation_id}>
                                        <span className="team-status">TEAM INVITATION</span>

                                        <h3>{invitation.team_name}</h3>

                                        <p className="team-creator">
                                            Invited by {invitation.sender_name}
                                        </p>

                                        <p className="team-creator">
                                            Challenge: {invitation.challenge_title}
                                        </p>

                                        <div className="team-card-actions">
                                            {invitation.status === "PENDING" ? (
                                                <>
                                                    <button
                                                        className="team-join-btn"
                                                        onClick={() => handleInvitationResponse(
                                                            invitation.invitation_id,
                                                            "ACCEPTED"
                                                        )}
                                                    >
                                                        Accept
                                                    </button>

                                                    <button
                                                        className="team-delete-btn"
                                                        onClick={() => handleInvitationResponse(
                                                            invitation.invitation_id,
                                                            "REJECTED"
                                                        )}
                                                    >
                                                        Reject
                                                    </button>
                                                </>
                                            ) : (
                                                <span className="creator-badge">
                                                    {invitation.status}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* CHALLENGE SELECTION AND CREATE TEAM */}
                    <section className="team-create-section">
                        <div className="team-form-card">
                            <span className="section-tag">STEP 01</span>
                            <h2>Select a Team Challenge</h2>
                            <p>Choose the challenge in which you want to collaborate.</p>

                            <select
                                className="team-select"
                                value={selectedChallenge}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    setSelectedChallenge(value);
                                    setTeams([]);
                                    setSelectedTeam(null);
                                    setMessage("");
                                    fetchTeams(value);
                                }}
                            >
                                <option value="">Select a team challenge</option>

                                {challenges.map(challenge => (
                                    <option
                                        key={challenge.challenge_id}
                                        value={challenge.challenge_id}
                                    >
                                        {challenge.title}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="team-form-card">
                            <span className="section-tag">STEP 02</span>
                            <h2>Create Your Team</h2>
                            <p>Give your team a unique name and get started.</p>

                            <div className="create-team-input">
                                <input
                                    type="text"
                                    placeholder="Enter your team name"
                                    value={teamName}
                                    onChange={(e) => setTeamName(e.target.value)}
                                />

                                <button
                                    className="create-team-btn"
                                    onClick={handleCreateTeam}
                                    disabled={!selectedChallenge}
                                >
                                    + Create Team
                                </button>
                            </div>
                        </div>
                    </section>

                    {message && (
                        <div className="team-message">{message}</div>
                    )}

                    {/* AVAILABLE TEAMS */}
                    <section className="available-teams-section">
                        <div className="available-teams-heading">
                            <div>
                                <span className="section-tag">FIND YOUR CREW</span>
                                <h2>Available Teams</h2>
                                <p>Join a team or explore its members.</p>
                            </div>

                            <span className="task-count">{teams.length} Teams</span>
                        </div>

                        {!selectedChallenge && (
                            <div className="empty-challenges">
                                <h3>Select a challenge first</h3>
                                <p>Choose a team challenge to view available teams.</p>
                            </div>
                        )}

                        {loading && (
                            <p className="challenge-message">Loading teams...</p>
                        )}

                        {!loading && selectedChallenge && teams.length === 0 && (
                            <div className="empty-challenges">
                                <h3>No teams available yet</h3>
                                <p>Be the first to create a team for this challenge!</p>
                            </div>
                        )}

                        <div className="teams-grid">
                            {teams.map(team => (
                                <div className="team-card" key={team.team_id}>
                                    <div className="team-card-top">
                                        <div className="team-avatar">
                                            {team.team_name?.charAt(0).toUpperCase()}
                                        </div>
                                        <span className="team-status">TEAM</span>
                                    </div>

                                    <h3>{team.team_name}</h3>

                                    <p className="team-creator">
                                        Created by {team.creator_name}
                                    </p>

                                    <div className="team-card-stats">
                                        <div>
                                            <strong>{team.total_members}</strong>
                                            <small>Members</small>
                                        </div>

                                        <div>
                                            <strong>#{team.team_id}</strong>
                                            <small>Team ID</small>
                                        </div>
                                    </div>

                                    <div className="team-card-actions">
                                        <button
                                            className="team-join-btn"
                                            onClick={() => handleJoinTeam(team.team_id)}
                                        >
                                            Join Team
                                        </button>

                                        <button
                                            className="team-view-btn"
                                            onClick={() => handleViewMembers(team.team_id)}
                                        >
                                            View Members
                                        </button>

                                        {Number(team.created_by) === Number(user?.userId) && (
                                            <button
                                                className="team-delete-btn"
                                                onClick={() => handleDeleteTeam(team.team_id)}
                                            >
                                                Delete Team
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* TEAM MEMBERS */}
                    {selectedTeam && (
                        <section className="team-members-section">
                            <div className="available-teams-heading">
                                <div>
                                    <span className="section-tag">YOUR CREW</span>
                                    <h2>{selectedTeam.team.team_name} - Members</h2>
                                    <p>Manage and view your team members.</p>
                                </div>

                                <button
                                    className="close-members-btn"
                                    onClick={() => {
                                        setSelectedTeam(null);
                                        setShowInvite(false);
                                    }}
                                >
                                    Close
                                </button>
                            </div>

                            <div className="member-count">
                                Total Members: {selectedTeam.totalMembers}
                            </div>

                            {/* INVITE MEMBER - CREATOR ONLY */}
                            {Number(selectedTeam.team.created_by) === Number(user?.userId) && (
                                <div className="team-form-card invite-member-card">
                                    <span className="section-tag">GROW YOUR CREW</span>
                                    <h2>Invite a Member 💌</h2>
                                    <p>Send a team invitation to another QuestCrew user.</p>

                                    {!showInvite ? (
                                        <button
                                            className="create-team-btn"
                                            onClick={() => fetchUsers(selectedTeam.team.team_id)}
                                        >
                                            + Invite Member
                                        </button>
                                    ) : (
                                        <div className="create-team-input">
                                            <select
                                                className="team-select"
                                                value={selectedUser}
                                                onChange={e => setSelectedUser(e.target.value)}
                                            >
                                                <option value="">Select a user to invite</option>

                                                {users.map(item => (
                                                    <option
                                                        key={item.user_id ?? item.userId}
                                                        value={item.user_id ?? item.userId}
                                                    >
                                                        {item.name} ({item.email})
                                                    </option>
                                                ))}
                                            </select>

                                            <button
                                                className="create-team-btn"
                                                onClick={handleSendInvitation}
                                                disabled={!selectedUser || inviteLoading}
                                            >
                                                {inviteLoading ? "Sending..." : "Send Invitation"}
                                            </button>

                                            <button
                                                className="team-view-btn"
                                                onClick={() => setShowInvite(false)}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    )}

                                    {showInvite && users.length === 0 && (
                                        <p className="challenge-message">
                                            No eligible users available to invite.
                                        </p>
                                    )}
                                </div>
                            )}

                            <div className="members-list">
                                {selectedTeam.members.map(member => (
                                    <div className="member-card" key={member.user_id}>
                                        <div className="member-avatar">
                                            {member.name?.charAt(0).toUpperCase()}
                                        </div>

                                        <div className="member-information">
                                            <h3>{member.name}</h3>
                                            <p>{member.email}</p>
                                            <small>User ID: {member.user_id}</small>
                                        </div>

                                        <div className="member-actions">
                                            {Number(selectedTeam.team.created_by) === Number(member.user_id) ? (
                                                <span className="creator-badge">Team Creator</span>
                                            ) : (
                                                Number(selectedTeam.team.created_by) === Number(user?.userId) && (
                                                    <button
                                                        className="remove-member-btn"
                                                        onClick={() => handleRemoveMember(
                                                            selectedTeam.team.team_id,
                                                            member.user_id
                                                        )}
                                                    >
                                                        Remove Member
                                                    </button>
                                                )
                                            )}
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

export default Teams;
