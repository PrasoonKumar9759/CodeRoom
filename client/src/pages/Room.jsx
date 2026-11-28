import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { WebsocketProvider } from "y-websocket";
import * as Y from "yjs";
import { ThemeToggle } from "../components/Navbar";
import Icon from "../components/Icon";
import { useAuth } from "../context/useAuth";
import api from "../services/api";
import { connectSocket } from "../services/socket";

const languages = ["javascript", "python", "java", "c++"];
const languageNames = { javascript: "JavaScript", python: "Python", java: "Java", "c++": "C++" };
const editorLanguages = { javascript: "javascript", python: "python", java: "java", "c++": "cpp" };
const colors = ["#b69aff", "#84d9ba", "#f0ac86", "#81b8ef", "#eb8bb4"];
const CodeEditor = lazy(() => import("../components/CodeEditor"));

const mergeMessages = (current, incoming) => {
    const messages = new Map();
    for (const message of [...incoming, ...current]) messages.set(message.id, message);
    return [...messages.values()].sort((first, second) => new Date(first.createdAt) - new Date(second.createdAt));
};

function Room({ theme, onThemeToggle }) {
    const { roomId } = useParams();
    const navigate = useNavigate();
    const { token, user } = useAuth();
    const activeRouteRoomId = roomId?.trim().toUpperCase();
    const [room, setRoom] = useState(null);
    const [participants, setParticipants] = useState([]);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [copied, setCopied] = useState(false);
    const [doc, setDoc] = useState(null);
    const [provider, setProvider] = useState(null);
    const [socketReady, setSocketReady] = useState(false);
    const [socketConnected, setSocketConnected] = useState(false);
    const [yjsSynced, setYjsSynced] = useState(false);
    const [busy, setBusy] = useState(false);
    const [chatMessages, setChatMessages] = useState([]);
    const [chatDraft, setChatDraft] = useState("");
    const [chatError, setChatError] = useState("");
    const [sendingMessage, setSendingMessage] = useState(false);
    const [sidebarWidth, setSidebarWidth] = useState(340);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const socketRef = useRef(null);
    const chatEndRef = useRef(null);
    const roomCodeRef = useRef(null);
    const resizingSidebarRef = useRef(false);
    const userId = user?._id || user?.id;
    const isOwner = room && String(room.owner?._id || room.owner) === String(userId);
    const connection = socketConnected && yjsSynced ? "connected" : "connecting";
    const chatConnected = socketConnected && socketReady;

    useEffect(() => {
        let active = true;
        api.post("/rooms/join", { roomId: activeRouteRoomId })
            .then(({ data }) => {
                if (active) {
                    setChatMessages([]);
                    setChatDraft("");
                    setChatError("");
                    setRoom(data.room);
                    setParticipants(data.room.participants || []);
                }
            })
            .catch((requestError) => {
                if (active) setError(requestError.response?.data?.message || "This room could not be opened.");
            });
        return () => { active = false; };
    }, [activeRouteRoomId]);

    useEffect(() => {
        const activeRoomId = room?.roomId;
        if (!activeRoomId || activeRoomId !== activeRouteRoomId) return undefined;

        let active = true;
        api.get(`/rooms/${activeRoomId}/messages`)
            .then(({ data }) => {
                if (active) setChatMessages((current) => mergeMessages(current, data.messages || []));
            })
            .catch((requestError) => {
                if (active) setChatError(requestError.response?.data?.message || "Could not load room chat history.");
            });

        return () => { active = false; };
    }, [room?.roomId, activeRouteRoomId]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, [chatMessages]);

    useEffect(() => {
        const activeRoomId = room?.roomId;
        if (!activeRoomId || activeRoomId !== activeRouteRoomId || !token) return undefined;
        const nextDoc = new Y.Doc();
        const wsUrl = (import.meta.env.VITE_SOCKET_URL || "http://localhost:5000").replace(/^http/, "ws");
        const nextProvider = new WebsocketProvider(`${wsUrl}/yjs`, activeRoomId, nextDoc, {
            params: { token },
            connect: false,
        });
        const socket = connectSocket(token);
        const onSocketConnect = () => {
            socket.emit("join-room", { roomId: activeRoomId });
            setSocketConnected(true);
        };
        const onSocketDisconnect = () => {
            setSocketConnected(false);
            setSocketReady(false);
        };
        const onYjsSync = (synced) => setYjsSynced(synced);
        const onYjsStatus = ({ status }) => {
            if (status !== "connected") setYjsSynced(false);
        };
        const onChatMessage = ({ message }) => {
            if (message) setChatMessages((current) => mergeMessages(current, [message]));
        };
        const onYjsError = () => setNotice("The shared editor connection failed. Reconnecting…");
        const onSocketError = () => setNotice("The room connection failed. Please try again.");
        const onParticipants = ({ participants: nextParticipants }) => {
            setParticipants(nextParticipants || []);
            setSocketReady(true);
        };
        const onJoined = ({ participant }) => {
            if (participant?.user) setParticipants((current) => current.some((item) => String(item.user?._id) === String(participant.user._id)) ? current : [...current, participant]);
        };
        const onLeft = ({ user: leftUser }) => {
            setParticipants((current) => current.filter((item) => String(item.user?._id) !== String(leftUser?.id)));
        };
        const onRoomError = ({ message }) => setNotice(message || "Something went wrong in the room.");
        const onLanguageChange = ({ language }) => {
            if (languages.includes(language)) setRoom((current) => ({ ...current, language }));
        };
        socket.on("connect", onSocketConnect);
        socket.on("disconnect", onSocketDisconnect);
        socket.on("participants", onParticipants);
        socket.on("user-joined", onJoined);
        socket.on("user-left", onLeft);
        socket.on("room-error", onRoomError);
        socket.on("language-change", onLanguageChange);
        socket.on("chat-message", onChatMessage);
        socket.on("connect_error", onSocketError);
        nextProvider.on("sync", onYjsSync);
        nextProvider.on("status", onYjsStatus);
        nextProvider.on("connection-error", onYjsError);
        socketRef.current = socket;
        setDoc(nextDoc);
        setProvider(nextProvider);
        nextProvider.connect();

        return () => {
            socket.disconnect();
            if (socketRef.current === socket) socketRef.current = null;
            setSocketReady(false);
            setSocketConnected(false);
            setYjsSynced(false);
            nextProvider.destroy();
            nextDoc.destroy();
            setDoc(null);
            setProvider(null);
        };
    }, [room?.roomId, token, activeRouteRoomId]);

    const displayedParticipants = useMemo(() => {
        const unique = new Map();
        for (const participant of participants) {
            const person = participant.user;
            if (person?._id) unique.set(String(person._id), person);
        }
        if (userId && !unique.has(String(userId))) unique.set(String(userId), user);
        return [...unique.values()];
    }, [participants, user, userId]);

    const rememberRoom = useCallback((nextRoom) => {
        const key = `coderoom.rooms.${userId || "current"}`;
        try {
            const savedRooms = JSON.parse(localStorage.getItem(key) || "[]");
            const recent = [{ roomId: nextRoom.roomId, title: nextRoom.title, language: nextRoom.language, updatedAt: new Date().toISOString() }, ...savedRooms.filter((item) => item.roomId !== nextRoom.roomId)].slice(0, 8);
            localStorage.setItem(key, JSON.stringify(recent));
        } catch {
            localStorage.setItem(key, JSON.stringify([{ roomId: nextRoom.roomId, title: nextRoom.title, language: nextRoom.language, updatedAt: new Date().toISOString() }]));
        }
    }, [userId]);

    const updateLanguage = async (event) => {
        const language = event.target.value;
        setNotice("");
        if (!socketReady || !socketRef.current?.connected) {
            setNotice("Wait for the room connection before changing languages.");
            return;
        }
        socketRef.current.emit("language-change", { roomId: room.roomId, language });
        setRoom((current) => ({ ...current, language }));
        rememberRoom({ ...room, language });
    };

    const sendChatMessage = (event) => {
        event.preventDefault();
        const content = chatDraft.trim();
        const socket = socketRef.current;
        if (!content || sendingMessage) return;
        if (!socketReady || !socket?.connected) {
            setChatError("Wait for the room connection before sending a message.");
            return;
        }

        setSendingMessage(true);
        setChatError("");
        socket.timeout(5000).emit("send-message", { roomId: room.roomId, content }, (timeoutError, response) => {
            setSendingMessage(false);
            if (timeoutError || !response?.success) {
                setChatError(response?.message || "Your message could not be sent. Please try again.");
                return;
            }
            setChatDraft("");
        });
    };

    const resizeSidebar = (clientX) => {
        const maxWidth = Math.min(560, Math.max(240, window.innerWidth * 0.55));
        setSidebarWidth(Math.min(maxWidth, Math.max(240, window.innerWidth - clientX)));
    };

    const handleSidebarKeyDown = (event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            const direction = event.key === "ArrowLeft" ? 1 : -1;
            const maxWidth = Math.min(560, Math.max(240, window.innerWidth * 0.55));
            setSidebarWidth((current) => Math.min(maxWidth, Math.max(240, current + direction * 24)));
        }
    };

    const selectRoomCode = () => {
        const code = roomCodeRef.current;
        const selection = window.getSelection();
        if (!code || !selection) return;

        const range = document.createRange();
        range.selectNodeContents(code);
        selection.removeAllRanges();
        selection.addRange(range);
    };

    const copyInvite = async () => {
        try {
            await navigator.clipboard.writeText(`${window.location.origin}/room/${room.roomId}`);
            setCopied(true);
            setNotice("");
            window.setTimeout(() => setCopied(false), 1800);
        } catch {
            setNotice("Clipboard access was blocked. Share the room code: " + room.roomId);
        }
    };

    const leaveRoom = async () => {
        setBusy(true);
        setNotice("");
        try {
            await api.post(`/rooms/${room.roomId}/leave`);
            navigate("/dashboard");
        } catch (requestError) {
            setNotice(requestError.response?.data?.message || "Could not leave this room.");
        } finally {
            setBusy(false);
        }
    };

    const deleteRoom = async () => {
        if (!window.confirm("Delete this room for everyone? This cannot be undone.")) return;
        setBusy(true);
        setNotice("");
        try {
            await api.delete(`/rooms/${room.roomId}`);
            navigate("/dashboard");
        } catch (requestError) {
            setNotice(requestError.response?.data?.message || "Could not delete this room.");
        } finally {
            setBusy(false);
        }
    };

    if (error) {
        return (
            <main className="room-error-page">
                <div className="room-error-card"><span className="section-kicker">ROOM UNAVAILABLE</span><h1>We can’t get in.</h1><p>{error}</p><Link className="button button-primary" to="/dashboard">Back to workspace <Icon name="arrow" size={15} /></Link></div>
            </main>
        );
    }

    if (!room || room.roomId !== activeRouteRoomId) return <div className="loading-screen"><span className="loader" />Opening your room</div>;

    return (
        <main className={`room-shell${theme === "light" ? " room-theme-light" : ""}`}>
            <header className="room-topbar">
                <Link className="room-brand" to="/dashboard"><span className="brand-mark"><Icon name="code" size={17} /></span><span className="room-brand-name">code<span>room</span></span></Link>
                <span className="room-breadcrumb"><Icon name="chevron" size={13} /> {room.title}</span>
                <div className="room-top-actions">
                    <div className={`room-live ${connection}`}><i /> {connection === "connected" ? "Live" : "Connecting"}</div>
                    <ThemeToggle theme={theme} onToggle={onThemeToggle} />
                    <button className="button button-quiet button-small room-leave" onClick={leaveRoom} disabled={busy} type="button"><Icon name="door" size={15} /> Leave</button>
                    {isOwner && <button className="room-delete" onClick={deleteRoom} disabled={busy} title="Delete room" aria-label="Delete room" type="button"><Icon name="x" size={17} /></button>}
                </div>
            </header>
            <div className="room-content" style={{ "--room-sidebar-width": `${sidebarWidth}px` }}>
                <section className="room-workspace">
                <div className="editor-toolbar">
                    <div className="editor-file"><span className="file-mark"><Icon name="code" size={15} /></span><span>main.{room.language === "javascript" ? "js" : room.language === "python" ? "py" : room.language === "java" ? "java" : "cpp"}</span><span className="unsaved-dot" title="Shared live" /></div>
                    <div className="editor-controls">
                        <label className="sr-only" htmlFor="editor-language">Editor language</label>
                        <select id="editor-language" className="language-select" value={room.language?.toLowerCase() || "javascript"} disabled={!socketReady} onChange={updateLanguage}>
                            {languages.map((language) => <option value={language} key={language}>{languageNames[language]}</option>)}
                        </select>
                        <span className="toolbar-divider" />
                        <button className={`button button-quiet button-small sidebar-toggle${sidebarOpen ? " active" : ""}`} onClick={() => setSidebarOpen((open) => !open)} type="button" aria-expanded={sidebarOpen} aria-controls="room-sidebar">
                            <Icon name="users" size={14} /> People & chat
                        </button>
                        <span className="toolbar-room-code"><span>ROOM</span><button ref={roomCodeRef} type="button" title="Hover or focus to select the room code" aria-label={`Select room code ${room.roomId}`} onMouseEnter={selectRoomCode} onFocus={selectRoomCode}>{room.roomId}</button></span>
                        <button className="button button-quiet button-small invite-button" onClick={copyInvite} type="button">
                            <Icon name={copied ? "check" : "share"} size={15} /> {copied ? "Copied" : "Invite"}
                        </button>
                    </div>
                </div>
                {notice && <div className="room-notice" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss message" type="button"><Icon name="x" size={14} /></button></div>}
                <div className="editor-workarea">
                    {doc && provider ? <Suspense fallback={<div className="editor-loading"><span className="loader" />Loading the editor…</div>}><CodeEditor doc={doc} provider={provider} language={editorLanguages[room.language?.toLowerCase()] || "javascript"} theme={theme === "dark" ? "coderoom-dark" : "vs"} /></Suspense> : <div className="editor-loading"><span className="loader" />Connecting the shared editor…</div>}
                </div>
                </section>
                {sidebarOpen && (
                    <>
                        <div
                            className="room-sidebar-resizer"
                            role="separator"
                            aria-label="Resize people and chat sidebar"
                            aria-controls="room-sidebar"
                            aria-orientation="vertical"
                            aria-valuemin={240}
                            aria-valuemax={560}
                            aria-valuenow={sidebarWidth}
                            tabIndex={0}
                            onKeyDown={handleSidebarKeyDown}
                            onPointerDown={(event) => {
                                resizingSidebarRef.current = true;
                                event.currentTarget.setPointerCapture(event.pointerId);
                            }}
                            onPointerMove={(event) => {
                                if (resizingSidebarRef.current) resizeSidebar(event.clientX);
                            }}
                            onPointerUp={() => { resizingSidebarRef.current = false; }}
                            onLostPointerCapture={() => { resizingSidebarRef.current = false; }}
                        />
                        <aside className="room-sidebar" id="room-sidebar" style={{ width: `${sidebarWidth}px` }}>
                            <section className="sidebar-participants" aria-labelledby="participants-heading">
                                <div className="sidebar-heading">
                                    <div><span className="section-kicker">IN THIS ROOM</span><h2 id="participants-heading">Participants</h2></div>
                                    <span className="sidebar-count">{displayedParticipants.length}</span>
                                </div>
                                <ul className="sidebar-participant-list">
                                    {displayedParticipants.map((person, index) => {
                                        const isCurrentUser = String(person._id || person.id) === String(userId);
                                        return (
                                            <li className="sidebar-participant" key={person._id || person.id}>
                                                <span className="sidebar-avatar" style={{ "--avatar-color": colors[index % colors.length] }}>{person.name?.slice(0, 1).toUpperCase()}</span>
                                                <span className="sidebar-participant-name" title={person.name}>{person.name}</span>
                                                {isCurrentUser && <span className="sidebar-you">You</span>}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>
                            <section className="room-chat" aria-labelledby="room-chat-heading">
                                <div className="chat-heading">
                                    <div><span className="section-kicker">ROOM CONVERSATION</span><h2 id="room-chat-heading"><Icon name="chat" size={15} /> Chat</h2></div>
                                </div>
                                <div className="chat-messages" aria-live="polite">
                                    {chatMessages.length === 0 && <p className="chat-empty">No messages yet. Say hello to your team.</p>}
                                    {chatMessages.map((message) => {
                                        const ownMessage = String(message.sender?.id) === String(userId);
                                        return (
                                            <article className={`chat-message${ownMessage ? " own" : ""}`} key={message.id}>
                                                <div className="chat-message-meta"><b>{ownMessage ? "You" : message.sender?.name}</b><time>{new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time></div>
                                                <p>{message.content}</p>
                                            </article>
                                        );
                                    })}
                                    <div ref={chatEndRef} />
                                </div>
                                {chatError && <p className="chat-error" role="alert">{chatError}</p>}
                                <form className="chat-compose" onSubmit={sendChatMessage}>
                                    <label className="sr-only" htmlFor="room-chat-input">Message your room</label>
                                    <input id="room-chat-input" maxLength="2000" placeholder="Message the room…" value={chatDraft} onChange={(event) => setChatDraft(event.target.value)} disabled={!chatConnected || sendingMessage} />
                                    <button type="submit" aria-label="Send message" disabled={!chatConnected || sendingMessage || !chatDraft.trim()}><Icon name="arrow" size={16} /></button>
                                </form>
                            </section>
                        </aside>
                    </>
                )}
            </div>
            <footer className="room-bottom"><span className="room-owner">{isOwner ? "You’re the room host" : "A space to think together"}</span></footer>
        </main>
    );
}

export default Room;