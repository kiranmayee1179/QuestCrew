
import { NavLink } from "react-router-dom";
import { useContext } from "react";
import {
    LayoutDashboard,
    Rocket,
    Users,
    FileCheck,
    Trophy,
    Activity,
    ShieldCheck,
    Sparkles
} from "lucide-react";

import { AuthContext } from "../context/AuthContext";

function Sidebar() {
    const { user } = useContext(AuthContext);

    const isAdmin = user?.roles?.includes("Admin");

    const menuItems = [
        {
            name: "Dashboard",
            path: "/dashboard",
            icon: LayoutDashboard
        },
        {
            name: "Challenges",
            path: "/challenges",
            icon: Rocket
        },
        {
            name: "Teams",
            path: "/teams",
            icon: Users
        },
        {
            name: "Submissions",
            path: "/submissions",
            icon: FileCheck
        },
        {
            name: "Leaderboard",
            path: "/leaderboard",
            icon: Trophy
        },
        {
            name: "Activity History",
            path: "/activities",
            icon: Activity
        }
    ];

    if (isAdmin) {
        menuItems.push({
            name: "Admin Dashboard",
            path: "/admin",
            icon: ShieldCheck
        });
    }

    return (
        <aside className="sidebar">
            <div className="sidebar-section-heading">
                <span className="sidebar-heading-line"></span>
                <h3>MAIN MENU</h3>
            </div>

            <nav className="sidebar-navigation">
                {menuItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === "/dashboard"}
                            className={({ isActive }) =>
                                isActive
                                    ? "sidebar-link active"
                                    : "sidebar-link"
                            }
                        >
                            <span className="sidebar-icon-wrapper">
                                <Icon size={19} strokeWidth={2} />
                            </span>

                            <span className="sidebar-link-text">
                                {item.name}
                            </span>

                            <span className="sidebar-active-indicator"></span>
                        </NavLink>
                    );
                })}
            </nav>

            <div className="sidebar-bottom-card">
                <div className="sidebar-bottom-icon">
                    <Sparkles size={19} />
                </div>
                <div>
                    <h4>Keep Exploring!</h4>
                    <p>Every challenge makes you stronger.</p>
                </div>
            </div>
        </aside>
    );
}

export default Sidebar;
