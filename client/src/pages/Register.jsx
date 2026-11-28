import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Brand, ThemeToggle } from "../components/Navbar";
import Icon from "../components/Icon";
import { useAuth } from "../context/useAuth";
import api from "../services/api";

const currentYear = new Date().getFullYear();

function Register({ theme, onThemeToggle }) {
    const [form, setForm] = useState({ name: "", email: "", password: "" });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const submit = async (event) => {
        event.preventDefault();
        setError("");
        setBusy(true);
        try {
            const { data } = await api.post("/auth/register", form);
            login(data.token, data.user);
            navigate("/dashboard", { replace: true });
        } catch (requestError) {
            setError(requestError.response?.data?.message || "We couldn't create your account. Please try again.");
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
                        <span className="section-kicker">Make room for good ideas</span>
                        <h1>Let’s build<br /><span>something.</span></h1>
                        <p>Create your account. Your next great collaboration is a few clicks away.</p>
                    </div>
                    <form className="auth-form" onSubmit={submit}>
                        {error && <div className="form-alert" role="alert">{error}</div>}
                        <label htmlFor="name">Your name</label>
                        <input id="name" type="text" autoComplete="name" placeholder="How should we call you?" minLength="3" maxLength="50" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
                        <label htmlFor="email">Email address</label>
                        <input id="email" type="email" autoComplete="email" placeholder="you@company.com" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
                        <label htmlFor="password">Password</label>
                        <div className="password-field">
                            <input id="password" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="At least 6 characters" minLength="6" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
                            <button className="password-toggle" type="button" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}>
                                <Icon name={showPassword ? "eyeOff" : "eye"} size={17} />
                            </button>
                        </div>
                        <button className="button button-primary button-large auth-submit" disabled={busy} type="submit">
                            {busy ? "Creating your account…" : "Create your account"} {!busy && <Icon name="arrow" size={16} />}
                        </button>
                        <p className="form-note"><Icon name="lock" size={13} /> Your account details stay private.</p>
                    </form>
                    <p className="auth-switch">Already have an account? <Link to="/login">Sign in <Icon name="arrow" size={14} /></Link></p>
                </section>
                <aside className="auth-aside register-aside">
                    <div className="auth-orbit"><div className="orbit-ring orbit-ring-one" /><div className="orbit-ring orbit-ring-two" /><span className="orbit-core"><Icon name="code" size={32} /></span><span className="orbit-node orbit-node-one" /><span className="orbit-node orbit-node-two" /></div>
                    <span className="section-kicker">A better kind of workspace</span>
                    <blockquote>Think out loud. Try things. Find the answer together.</blockquote>
                    <div className="auth-aside-bottom"><Icon name="spark" size={16} /> A calm canvas for ambitious ideas.</div>
                </aside>
            </div>
            <footer className="auth-footer"><span>© {currentYear} CodeRoom</span><span>Made for the joy of building together</span></footer>
        </main>
    );
}

export default Register;