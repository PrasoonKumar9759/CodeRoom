import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Brand, ThemeToggle } from "../components/Navbar";
import Icon from "../components/Icon";
import { useAuth } from "../context/useAuth";
import api from "../services/api";

const currentYear = new Date().getFullYear();

function Login({ theme, onThemeToggle }) {
    const [form, setForm] = useState({ email: "", password: "" });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const submit = async (event) => {
        event.preventDefault();
        setError("");
        setBusy(true);
        try {
            const { data } = await api.post("/auth/login", form);
            login(data.token, data.user);
            navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
        } catch (requestError) {
            setError(requestError.response?.data?.message || "We couldn't sign you in. Check your details and try again.");
        } finally {
            setBusy(false);
        }
    };

    return (
        <main className="auth-page">
            <div className="auth-topbar"><Brand /><div className="auth-top-actions"><ThemeToggle theme={theme} onToggle={onThemeToggle} /><Link to="/">Back to home <Icon name="arrowUpRight" size={14} /></Link></div></div>
            <div className="auth-layout">
                <section className="auth-panel">
                    <div className="auth-heading">
                        <span className="section-kicker">Welcome back</span>
                        <h1>Pick up where<br />you left off.</h1>
                        <p>Sign in and get back into the room with your team.</p>
                    </div>
                    <form className="auth-form" onSubmit={submit}>
                        {error && <div className="form-alert" role="alert">{error}</div>}
                        <label htmlFor="email">Email address</label>
                        <input id="email" type="email" autoComplete="email" placeholder="you@company.com" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
                        <div className="label-row"><label htmlFor="password">Password</label></div>
                        <div className="password-field">
                            <input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
                            <button className="password-toggle" type="button" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}>
                                <Icon name={showPassword ? "eyeOff" : "eye"} size={17} />
                            </button>
                        </div>
                        <button className="button button-primary button-large auth-submit" disabled={busy} type="submit">
                            {busy ? "Signing you in…" : "Sign in"} {!busy && <Icon name="arrow" size={16} />}
                        </button>
                    </form>
                    <p className="auth-switch">New to CodeRoom? <Link to="/register">Create an account <Icon name="arrow" size={14} /></Link></p>
                </section>
                <aside className="auth-aside">
                    <div className="auth-quote-mark">“</div>
                    <blockquote>Great work happens when the distance between an idea and the people building it disappears.</blockquote>
                    <div className="quote-attribution"><span className="quote-avatar">C</span><span><b>The CodeRoom team</b><small>Here for your next big idea</small></span></div>
                    <div className="auth-aside-bottom"><Icon name="users" size={16} /> A shared space for your best work.</div>
                </aside>
            </div>
            <footer className="auth-footer"><span>© {currentYear} CodeRoom</span><span>Made for the joy of building together</span></footer>
        </main>
    );
}

export default Login;