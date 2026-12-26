
import { useContext, useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
    Bell,
    CircleUserRound,
    ChevronDown,
    UserRound,
    Settings,
    LogOut,
    Sparkles,
    Trophy,
    CheckCircle,
    XCircle,
    Users,
    Flag,
    Star,
    BellRing,
    CheckCheck,
    LoaderCircle,
    Flame
} from "lucide-react";

import { AuthContext } from "../context/AuthContext";
import API_BASE_URL from "../services/api";
import Logo from "./Logo";

function Navbar() {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const [open, setOpen] = useState(false);
    const [notificationOpen, setNotificationOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loadingNotifications, setLoadingNotifications] = useState(false);

    // Daily streak
    const [currentStreak, setCurrentStreak] = useState(0);

    const dropdownRef = useRef(null);
    const notificationRef = useRef(null);

    const token =
        localStorage.getItem("token") ||
        localStorage.getItem("accessToken");

    // Fetch notifications
    const fetchNotifications = useCallback(async () => {
        if (!token) return;

        try {
            setLoadingNotifications(true);

            const response = await fetch(
                `${API_BASE_URL}/notifications`,
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to load notifications"
                );
            }

            setNotifications(data.notifications || []);
            setUnreadCount(data.unreadCount || 0);

        } catch (error) {
            console.error("Notification fetch error:", error.message);
        } finally {
            setLoadingNotifications(false);
        }
    }, [token]);

    // Fetch daily streak
    const fetchStreak = useCallback(async () => {
        if (!token) return;

        try {
            const response = await fetch(
                `${API_BASE_URL}/streaks/my`,
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to load streak"
                );
            }

            setCurrentStreak(data.currentStreak ?? 0);

        } catch (error) {
            console.error("Streak fetch error:", error.message);
        }
    }, [token]);

    // Refresh notifications and streak periodically
    useEffect(() => {
        fetchNotifications();
        fetchStreak();

        const interval = setInterval(() => {
            fetchNotifications();
            fetchStreak();
        }, 15000);

        return () => clearInterval(interval);
    }, [fetchNotifications, fetchStreak]);

    // Close dropdowns when clicking outside
    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setOpen(false);
            }

            if (
                notificationRef.current &&
                !notificationRef.current.contains(event.target)
            ) {
                setNotificationOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, []);

    const handleNavigation = (path) => {
        setOpen(false);
        navigate(path);
    };

    const handleLogout = () => {
        setOpen(false);
        logout();
        navigate("/");
    };

    // Mark one notification as read
    const markAsRead = async (notificationId) => {
        try {
            const response = await fetch(
                `${API_BASE_URL}/notifications/${notificationId}/read`,
                {
                    method: "PUT",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to update notification"
                );
            }

            setNotifications((previous) =>
                previous.map((notification) =>
                    notification._id === notificationId
                        ? { ...notification, isRead: true }
                        : notification
                )
            );

            setUnreadCount((previous) =>
                Math.max(0, previous - 1)
            );

        } catch (error) {
            console.error(
                "Mark notification read error:",
                error.message
            );
        }
    };

    // Mark all notifications as read
    const markAllAsRead = async () => {
        try {
            const response = await fetch(
                `${API_BASE_URL}/notifications/read-all`,
                {
                    method: "PUT",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to update notifications"
                );
            }

            setNotifications((previous) =>
                previous.map((notification) => ({
                    ...notification,
                    isRead: true
                }))
            );

            setUnreadCount(0);

        } catch (error) {
            console.error(
                "Mark all notifications error:",
                error.message
            );
        }
    };

    const getNotificationIcon = (type) => {
        switch (type) {
            case "TASK_APPROVED":
                return <CheckCircle size={19} />;

            case "TASK_REJECTED":
                return <XCircle size={19} />;

            case "XP":
                return <Star size={19} />;

            case "LEVEL_UP":
                return <Trophy size={19} />;

            case "TEAM":
                return <Users size={19} />;

            case "CHALLENGE":
                return <Flag size={19} />;

            default:
                return <BellRing size={19} />;
        }
    };


const formatNotificationDate = (date) => {
    if (!date) return "";

    const notificationDate = new Date(date);

    if (isNaN(notificationDate.getTime())) {
        return "";
    }

    return notificationDate.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });
};

    return (
        <nav className="navbar">

            <div className="navbar-brand">
                <Logo />
            </div>

            <div className="navbar-right">

                <div className="navbar-welcome">
                    <Sparkles size={15} />
                    <span>Keep achieving!</span>
                </div>

                {/* DAILY STREAK */}
                <div
                    className="navbar-streak"
                    title={`${currentStreak} consecutive day${currentStreak === 1 ? "" : "s"} streak`}
                    aria-label={`Current streak: ${currentStreak} days`}
                >
                    <Flame size={19} />
                    <span>{currentStreak}</span>
                </div>

                {/* NOTIFICATIONS */}
                <div
                    className="navbar-notification-wrapper"
                    ref={notificationRef}
                >
                    <button
                        className="navbar-notification"
                        title="Notifications"
                        aria-label="Notifications"
                        aria-expanded={notificationOpen}
                        onClick={() => {
                            setNotificationOpen(!notificationOpen);
                            setOpen(false);

                            if (!notificationOpen) {
                                fetchNotifications();
                            }
                        }}
                    >
                        <Bell size={20} />

                        {unreadCount > 0 && (
                            <span className="notification-count">
                                {unreadCount > 99 ? "99+" : unreadCount}
                            </span>
                        )}
                    </button>

                    {notificationOpen && (
                        <div className="notification-dropdown">

                            <div className="notification-header">
                                <div>
                                    <h3>Notifications</h3>
                                    <p>
                                        {unreadCount > 0
                                            ? `${unreadCount} unread notifications`
                                            : "You're all caught up!"}
                                    </p>
                                </div>

                                {unreadCount > 0 && (
                                    <button
                                        className="mark-all-read"
                                        onClick={markAllAsRead}
                                        title="Mark all as read"
                                    >
                                        <CheckCheck size={16} />
                                        <span>Mark all read</span>
                                    </button>
                                )}
                            </div>

                            <div className="notification-list">

                                {loadingNotifications &&
                                notifications.length === 0 ? (
                                    <div className="notification-empty">
                                        <LoaderCircle
                                            size={25}
                                            className="notification-spinner"
                                        />
                                        <p>Loading notifications...</p>
                                    </div>
                                ) : notifications.length === 0 ? (
                                    <div className="notification-empty">
                                        <Bell size={30} />
                                        <h4>No notifications yet</h4>
                                        <p>
                                            Updates from your challenges
                                            will appear here.
                                        </p>
                                    </div>
                                ) : (
                                    notifications.map((notification) => (
                                        <div
                                            key={notification._id}
                                            className={`notification-item ${
                                                notification.isRead
                                                    ? "read"
                                                    : "unread"
                                            }`}
                                            onClick={() => {
                                                if (!notification.isRead) {
                                                    markAsRead(
                                                        notification._id
                                                    );
                                                }
                                            }}
                                        >
                                            <div
                                                className={`notification-icon notification-${notification.type.toLowerCase()}`}
                                            >
                                                {getNotificationIcon(
                                                    notification.type
                                                )}
                                            </div>

                                            <div className="notification-content">
                                                <h4>
                                                    {notification.title}
                                                </h4>

                                                <p>
                                                    {notification.message}
                                                </p>

                                                <small>
                                                    {formatNotificationDate(
                                                        notification.createdAt
                                                    )}
                                                </small>
                                            </div>

                                            {!notification.isRead && (
                                                <span className="notification-unread-dot"></span>
                                            )}
                                        </div>
                                    ))
                                )}

                            </div>

                            <div className="notification-footer">
                                <span>
                                    Showing your latest notifications
                                </span>
                            </div>

                        </div>
                    )}
                </div>

                <div className="navbar-divider"></div>

                {/* PROFILE DROPDOWN */}
                <div
                    className="profile-dropdown"
                    ref={dropdownRef}
                >

                    <button
                        className="profile-trigger"
                        onClick={() => {
                            setOpen(!open);
                            setNotificationOpen(false);
                        }}
                        aria-label="Profile menu"
                        aria-expanded={open}
                    >
                        <span className="profile-avatar">
                            <CircleUserRound size={25} />
                        </span>

                        <span className="profile-user-info">
                            <strong>{user?.name || "User"}</strong>
                            <small>My Account</small>
                        </span>

                        <ChevronDown
                            size={16}
                            className={open ? "chevron-open" : ""}
                        />
                    </button>

                    {open && (
                        <div className="profile-menu">

                            <div className="profile-menu-header">
                                <div className="profile-menu-avatar">
                                    <CircleUserRound size={27} />
                                </div>

                                <div>
                                    <h4>{user?.name || "User"}</h4>
                                    <p>
                                        {user?.email || "QuestCrew Member"}
                                    </p>
                                </div>
                            </div>

                            <div className="profile-menu-divider"></div>

                            <button
                                className="profile-menu-item"
                                onClick={() =>
                                    handleNavigation("/profile")
                                }
                            >
                                <UserRound size={18} />
                                <span>My Profile</span>
                            </button>

                            <button
                                className="profile-menu-item"
                                onClick={() =>
                                    handleNavigation("/settings")
                                }
                            >
                                <Settings size={18} />
                                <span>Settings</span>
                            </button>

                            <div className="profile-menu-divider"></div>

                            <button
                                className="profile-menu-item logout-item"
                                onClick={handleLogout}
                            >
                                <LogOut size={18} />
                                <span>Logout</span>
                            </button>

                        </div>
                    )}

                </div>

            </div>
        </nav>
    );
}

export default Navbar;
