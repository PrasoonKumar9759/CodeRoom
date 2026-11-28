import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Brand, ThemeToggle } from "../components/Navbar";
import Icon from "../components/Icon";
import { useAuth } from "../context/useAuth";
import api from "../services/api";

const languages = ["javascript", "python", "java", "c++"];
const languageNames = { javascript: "JavaScript", python: "Python", java: "Java", "c++": "C++" };

function getRooms(key) {
    try {
        return JSON.parse(localStorage.getItem(key) || "[]");
    } catch {
        return [];
    }
}

function Dashboard({ theme, onThemeToggle }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const userKey = user?._id || user?.id || "current";
    const storageKey = `coderoom.rooms.${userKey}`;
    const [rooms, setRooms] = useState(() => getRooms(storageKey));
    const [mode, setMode] = useState("");
    const [title, setTitle] = useState("");
    const [language, setLanguage] = useState("javascript");
    const [roomCode, setRoomCode] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const rememberRoom = (room) => {
        const nextRoom = {
            roomId: room.roomId,
            title: room.title,
            language: room.language || "javascript",
            updatedAt: new Date().toISOString(),
        };
        const nextRooms = [nextRoom, ...getRooms(storageKey).filter((item) => item.roomId !== room.roomId)].slice(0, 8);
        localStorage.setItem(storageKey, JSON.stringify(nextRooms));
        setRooms(nextRooms);
    };

    const submitCreate = async (event) => {
        event.preventDefault();
        setError("");
        setBusy(true);
        try {
            const { data } = await api.post("/rooms", { title, language });
            rememberRoom(data.room);
            navigate(`/room/${data.room.roomId}`);
        } catch (requestError) {
            setError(requestError.response?.data?.message || "We couldn't create that room. Please try again.");
        } finally {
            setBusy(false);
        }
    };

    const submitJoin = async (event) => {
        event.preventDefault();
        setError("");
        setBusy(true);
        try {
            const { data } = await api.post("/rooms/join", { roomId: roomCode.trim().toUpperCase() });
            rememberRoom(data.room);
            navigate(`/room/${data.room.roomId}`);
        } catch (requestError) {
            setError(requestError.response?.data?.message || "We couldn't find that room. Check the code and try again.");
        } finally {
            setBusy(false);
        }
    };

    const handleLogout = async () => {
        try {
            await logout();
            navigate("/");
        } catch (requestError) {
            setError(requestError.response?.data?.message || "Sign out failed. Please try again.");
        }
    };

    return (
        <div className="app-shell">
            <header className="app-topbar">
                <Brand />
                <div className="nav-account">
                    <span className="nav-status"><span className="status-dot" />Workspace ready</span>
                    <span className="avatar" title={user?.name}>{(user?.name || "U").slice(0, 1).toUpperCase()}</span>
                    <ThemeToggle theme={theme} onToggle={onThemeToggle} />
                    <button className="button button-quiet button-small" onClick={handleLogout} type="button">
                        <Icon name="logout" size={15} /> Sign out
                    </button>
                </div>
            </header>

            <main className="dashboard-main">
                <div className="dashboard-welcome">
                    <div>
                        <span className="section-kicker">YOUR WORKSPACE</span>
                        <h1>Welcome back, {user?.name?.split(" ")[0] || "there"}<span className="greeting-dot">.</span></h1>
                        <p>A little space to get your best work moving.</p>
                    </div>
                    <div className="today-chip"><span className="status-dot" /> All systems ready</div>
                </div>

                {error && <div className="form-alert dashboard-alert" role="alert">{error}</div>}

                <section className="workspace-actions" aria-label="Room actions">
                    <article className={`action-card create-card${mode === "create" ? " action-card-active" : ""}`}>
                        <div className="action-card-head">
                            <span className="action-icon"><Icon name="plus" size={20} /></span>
                            <span className="action-card-index">01 / START SOMETHING</span>
                        </div>
                        {mode === "create" ? (
                            <form className="room-form" onSubmit={submitCreate}>
                                <label htmlFor="room-title">Room name</label>
                                <input id="room-title" maxLength="80" placeholder="e.g. Friday pairing session" required value={title} onChange={(event) => setTitle(event.target.value)} />
                                <label htmlFor="room-language">Starting language</label>
                                <select id="room-language" value={language} onChange={(event) => setLanguage(event.target.value)}>
                                    {languages.map((item) => <option key={item} value={item}>{languageNames[item]}</option>)}
                                </select>
                                <div className="form-actions">
                                    <button className="button button-primary" disabled={busy} type="submit">{busy ? "Creating…" : "Create room"} <Icon name="arrow" size={15} /></button>
                                    <button className="button button-quiet" onClick={() => { setMode(""); setError(""); }} type="button">Cancel</button>
                                </div>
                            </form>
                        ) : (
                            <>
                                <h2>Start a new room</h2>
                                <p>Set the scene, invite your people, and get into the good stuff.</p>
                                <button className="card-link" onClick={() => { setMode("create"); setError(""); }} type="button">Create a room <Icon name="arrow" size={16} /></button>
                            </>
                        )}
                    </article>
                    <article className={`action-card join-card${mode === "join" ? " action-card-active" : ""}`}>
                        <div className="action-card-head">
                            <span className="action-icon action-icon-purple"><Icon name="door" size={19} /></span>
                            <span className="action-card-index">02 / JOIN THE ROOM</span>
                        </div>
                        {mode === "join" ? (
                            <form className="room-form" onSubmit={submitJoin}>
                                <label htmlFor="room-code">Room code</label>
                                <input id="room-code" className="room-code-input" maxLength="12" placeholder="e.g. A4K9M2QX" required value={roomCode} onChange={(event) => setRoomCode(event.target.value.toUpperCase())} />
                                <p className="input-hint">Ask the room owner for their invite code.</p>
                                <div className="form-actions">
                                    <button className="button button-primary" disabled={busy} type="submit">{busy ? "Joining…" : "Join room"} <Icon name="arrow" size={15} /></button>
                                    <button className="button button-quiet" onClick={() => { setMode(""); setError(""); }} type="button">Cancel</button>
                                </div>
                            </form>
                        ) : (
                            <>
                                <h2>Pick up with your team</h2>
                                <p>Have an invite code? Enter it and you’ll be right where you need to be.</p>
                                <button className="card-link card-link-purple" onClick={() => { setMode("join"); setError(""); }} type="button">Enter a room code <Icon name="arrow" size={16} /></button>
                            </>
                        )}
                    </article>
                </section>

                <section className="recent-section">
                    <div className="recent-heading">
                        <div><span className="section-kicker">YOUR RECENT SPACES</span><h2>Back in the flow</h2></div>
                        <span className="recent-count">{rooms.length.toString().padStart(2, "0")} rooms</span>
                    </div>
                    {rooms.length ? (
                        <div className="recent-list">
                            {rooms.map((room) => (
                                <Link className="recent-room" to={`/room/${room.roomId}`} key={room.roomId}>
                                    <span className="room-file-icon"><Icon name="code" size={18} /></span>
                                    <span className="recent-room-copy"><b>{room.title}</b><small>{room.roomId} <span>·</span> {languageNames[room.language] || room.language}</small></span>
                                    <span className="recent-open">Open room <Icon name="arrowUpRight" size={15} /></span>
                                    <Icon className="recent-chevron" name="chevron" size={16} />
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="empty-rooms">
                            <span className="empty-icon"><Icon name="spark" size={20} /></span>
                            <div><b>Your recent rooms will show up here.</b><p>Create a room or join a teammate to get started.</p></div>
                            <span className="empty-ornament">✳</span>
                        </div>
                    )}
                </section>

                <section className="dashboard-tip">
                    <span className="tip-icon"><Icon name="spark" size={17} /></span>
                    <p><b>A little tip</b> — your room code is the quickest way to bring someone in.</p>
                    <span className="tip-caption">GOOD THINGS GROW TOGETHER</span>
                </section>
            </main>
            <footer className="dashboard-footer"><Brand /><span>Make something good today.</span></footer>
        </div>
    );
}

export default Dashboard;