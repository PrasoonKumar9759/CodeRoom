import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { WebsocketProvider } from "y-websocket";
import * as Y from "yjs";
import Icon from "../components/Icon";
import { useAuth } from "../context/useAuth";
import api from "../services/api";
import { connectSocket } from "../services/socket";

const languages = ["javascript", "python", "java", "c++"];
const languageNames = { javascript: "JavaScript", python: "Python", java: "Java", "c++": "C++" };
const editorLanguages = { javascript: "javascript", python: "python", java: "java", "c++": "cpp" };
const colors = ["#b69aff", "#84d9ba", "#f0ac86", "#81b8ef", "#eb8bb4"];
const CodeEditor = lazy(() => import("../components/CodeEditor"));

function Room() {
    const { roomId } = useParams();
    const navigate = useNavigate();
    const { token, user } = useAuth();
    const [room, setRoom] = useState(null);
    const [participants, setParticipants] = useState([]);
    const [connection, setConnection] = useState("connecting");
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [copied, setCopied] = useState(false);
    const [doc, setDoc] = useState(null);
    const [provider, setProvider] = useState(null);
    const [socketReady, setSocketReady] = useState(false);
    const [busy, setBusy] = useState(false);
    const socketRef = useRef(null);
    const userId = user?._id || user?.id;
    const isOwner = room && String(room.owner?._id || room.owner) === String(userId);

    useEffect(() => {
        let active = true;
        api.get(`/rooms/${roomId}`)
            .then(({ data }) => {
                if (active) {
                    setRoom(data.room);
                    setParticipants(data.room.participants || []);
                }
            })
            .catch((requestError) => {
                if (active) setError(requestError.response?.data?.message || "This room could not be opened.");
            });
        return () => { active = false; };
    }, [roomId]);

    useEffect(() => {
        const activeRoomId = room?.roomId;
        if (!activeRoomId || !token) return undefined;
        const nextDoc = new Y.Doc();
        const wsUrl = (import.meta.env.VITE_SOCKET_URL || "http://localhost:5000").replace(/^http/, "ws");
        const nextProvider = new WebsocketProvider(`${wsUrl}/yjs`, activeRoomId, nextDoc, {
            params: { token },
        });
        const socket = connectSocket(token);
        const onSocketConnect = () => {
            socket.emit("join-room", { roomId: activeRoomId });
            setConnection("connected");
        };
        const onSocketDisconnect = () => setConnection("connecting");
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
        socketRef.current = socket;
        setDoc(nextDoc);
        setProvider(nextProvider);

        return () => {
            socket.emit("leave-room", { roomId: activeRoomId });
            socket.disconnect();
            if (socketRef.current === socket) socketRef.current = null;
            setSocketReady(false);
            nextProvider.destroy();
            nextDoc.destroy();
            setDoc(null);
            setProvider(null);
        };
    }, [room?.roomId, token]);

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

    if (!room) return <div className="loading-screen"><span className="loader" />Opening your room</div>;

    return (
        <main className="room-shell">
            <header className="room-topbar">
                <Link className="room-brand" to="/dashboard"><span className="brand-mark"><Icon name="code" size={17} /></span><span className="room-brand-name">code<span>room</span></span></Link>
                <span className="room-breadcrumb"><Icon name="chevron" size={13} /> {room.title}</span>
                <div className="room-top-actions">
                    <div className={`room-live ${connection}`}><i /> {connection === "connected" ? "Live" : "Connecting"}</div>
                    <div className="participant-stack" aria-label={`${displayedParticipants.length} participants`}>
                        {displayedParticipants.slice(0, 4).map((person, index) => (
                            <span className="participant-avatar" style={{ "--avatar-color": colors[index % colors.length] }} title={person.name} key={person._id || index}>{person.name?.slice(0, 1).toUpperCase()}</span>
                        ))}
                        {displayedParticipants.length > 4 && <span className="participant-overflow">+{displayedParticipants.length - 4}</span>}
                    </div>
                    <span className="participant-count"><Icon name="users" size={14} /> {displayedParticipants.length}</span>
                    <button className="button button-quiet button-small room-leave" onClick={leaveRoom} disabled={busy} type="button"><Icon name="door" size={15} /> Leave</button>
                    {isOwner && <button className="room-delete" onClick={deleteRoom} disabled={busy} title="Delete room" aria-label="Delete room" type="button"><Icon name="x" size={17} /></button>}
                </div>
            </header>
            <section className="room-workspace">
                <div className="editor-toolbar">
                    <div className="editor-file"><span className="file-mark"><Icon name="code" size={15} /></span><span>main.{room.language === "javascript" ? "js" : room.language === "python" ? "py" : room.language === "java" ? "java" : "cpp"}</span><span className="unsaved-dot" title="Shared live" /></div>
                    <div className="editor-controls">
                        <label className="sr-only" htmlFor="editor-language">Editor language</label>
                        <select id="editor-language" className="language-select" value={room.language?.toLowerCase() || "javascript"} disabled={!socketReady} onChange={updateLanguage}>
                            {languages.map((language) => <option value={language} key={language}>{languageNames[language]}</option>)}
                        </select>
                        <span className="toolbar-divider" />
                        <button className="button button-quiet button-small invite-button" onClick={copyInvite} type="button">
                            <Icon name={copied ? "check" : "share"} size={15} /> {copied ? "Copied" : "Invite"}
                        </button>
                    </div>
                </div>
                {notice && <div className="room-notice" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss message" type="button"><Icon name="x" size={14} /></button></div>}
                <div className="editor-workarea">
                    {doc && provider ? <Suspense fallback={<div className="editor-loading"><span className="loader" />Loading the editor…</div>}><CodeEditor doc={doc} provider={provider} language={editorLanguages[room.language?.toLowerCase()] || "javascript"} /></Suspense> : <div className="editor-loading"><span className="loader" />Connecting the shared editor…</div>}
                </div>
                <footer className="editor-statusbar">
                    <span><i className={`status-dot ${connection === "connected" ? "" : "status-dot-waiting"}`} /> {connection === "connected" ? "Connected" : "Connecting"}</span>
                    <span><Icon name="users" size={13} /> {displayedParticipants.length} {displayedParticipants.length === 1 ? "person" : "people"} here</span>
                    <span className="status-spacer" />
                    <span>{languageNames[room.language?.toLowerCase()] || room.language}</span>
                    <span>UTF-8</span>
                    <span>Spaces: 4</span>
                </footer>
            </section>
            <footer className="room-bottom"><span>ROOM CODE <b>{room.roomId}</b></span><button onClick={copyInvite} type="button"><Icon name="copy" size={13} /> {copied ? "Copied invite link" : "Copy invite link"}</button><span className="room-owner">{isOwner ? "You’re the room host" : "A space to think together"}</span></footer>
        </main>
    );
}

export default Room;