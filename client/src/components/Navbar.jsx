import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import Icon from "./Icon";

function Brand({ compact = false }) {
    return (
        <Link className={`brand${compact ? " brand-compact" : ""}`} to="/" aria-label="CodeRoom home">
            <span className="brand-mark"><Icon name="code" size={18} /></span>
            {!compact && <span>code<span className="brand-light">room</span></span>}
        </Link>
    );
}

function ThemeToggle({ theme, onToggle }) {
    const nextTheme = theme === "dark" ? "light" : "dark";

    return (
        <button className="button button-quiet button-small theme-toggle" type="button" aria-label={`Switch to ${nextTheme} theme`} aria-pressed={theme === "dark"} title={`Switch to ${nextTheme} theme`} onClick={onToggle}>
            <Icon name={theme === "dark" ? "sun" : "moon"} size={16} />
        </button>
    );
}

function Navbar({ dashboard = false }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/");
    };

    return (
        <header className={`site-header${dashboard ? " site-header-app" : ""}`}>
            <div className="nav-inner">
                <Brand />
                {dashboard ? (
                    <div className="nav-account">
                        <span className="nav-status"><span className="status-dot" />Workspace ready</span>
                        <span className="avatar">{(user?.name || "U").slice(0, 1).toUpperCase()}</span>
                        <button className="button button-quiet button-small" onClick={handleLogout} type="button">
                            <Icon name="logout" size={15} /> Sign out
                        </button>
                    </div>
                ) : (
                    <nav className="nav-links" aria-label="Main navigation">
                        <a href="#how-it-works">How it works</a>
                        <a href="#features">Features</a>
                        {user ? (
                            <Link className="button button-primary button-small" to="/dashboard">
                                Open workspace <Icon name="arrow" size={15} />
                            </Link>
                        ) : (
                            <>
                                <Link className="nav-login" to="/login">Sign in</Link>
                                <Link className="button button-primary button-small" to="/register">
                                    Start coding <Icon name="arrow" size={15} />
                                </Link>
                            </>
                        )}
                    </nav>
                )}
            </div>
        </header>
    );
}

export { Brand, ThemeToggle };
export default Navbar;