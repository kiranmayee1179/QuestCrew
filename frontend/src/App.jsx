
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useContext } from "react";

import { AuthContext } from "./context/AuthContext";

import RoleSelection from "./pages/RoleSelection";
import Login from "./pages/Login";
import AdminLogin from "./pages/AdminLogin";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Challenges from "./pages/Challenges";
import ChallengeDetails from "./pages/ChallengeDetails";
import Submissions from "./pages/Submissions";
import Leaderboard from "./pages/Leaderboard";
import Activities from "./pages/Activities";
import Teams from "./pages/Teams";
import Admin from "./pages/Admin";
import Profile from "./pages/profile";
import ForgotPassword from "./pages/ForgotPassword";
import Settings from "./pages/Settings";
import ResetPassword from "./pages/ResetPassword";
function ProtectedRoute({ children }) {
    const { user, token } = useContext(AuthContext);

    if (!token || !user) {
        return <Navigate to="/" replace />;
    }

    return children;
}

function AdminRoute({ children }) {
    const { user, token } = useContext(AuthContext);

    if (!token || !user) {
        return <Navigate to="/admin-login" replace />;
    }

    if (!user.roles?.includes("Admin")) {
        return <Navigate to="/user-login" replace />;
    }

    return children;
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<RoleSelection />} />

                <Route path="/user-login" element={<Login />} />
                <Route path="/admin-login" element={<AdminLogin />} />

                <Route path="/register" element={<Register />} />

                <Route path="/dashboard" element={
                    <ProtectedRoute><Dashboard /></ProtectedRoute>
                } />
<Route
    path="/reset-password/:token"
    element={<ResetPassword />}
/>
                <Route path="/challenges" element={
                    <ProtectedRoute><Challenges /></ProtectedRoute>
                } />

                <Route path="/challenges/:id" element={
                    <ProtectedRoute><ChallengeDetails /></ProtectedRoute>
                } />
<Route
    path="/profile"
    element={
        <ProtectedRoute>
            <Profile />
        </ProtectedRoute>
    }
/>
<Route
    path="/settings"
    element={
        <ProtectedRoute>
            <Settings />
        </ProtectedRoute>
    }
/>
                <Route path="/submissions" element={
                    <ProtectedRoute><Submissions /></ProtectedRoute>
                } />

                <Route path="/leaderboard" element={
                    <ProtectedRoute><Leaderboard /></ProtectedRoute>
                } />
<Route
    path="/forgot-password"
    element={<ForgotPassword />}
/>
                <Route path="/activities" element={
                    <ProtectedRoute><Activities /></ProtectedRoute>
                } />

                <Route path="/teams" element={
                    <ProtectedRoute><Teams /></ProtectedRoute>
                } />

                <Route path="/admin" element={
                    <AdminRoute><Admin /></AdminRoute>
                } />

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
