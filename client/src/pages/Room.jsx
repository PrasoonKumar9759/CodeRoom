
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

import socket from "../socket";
import CodeEditor from "../components/CodeEditor";

const Room = () => {

    const { roomId } = useParams();
    const navigate = useNavigate();

    const [room, setRoom] = useState(null);
    const [language, setLanguage] = useState("java");
    const [participants, setParticipants] = useState([]);
    const [loading, setLoading] = useState(true);

    // Fetch room details first
    useEffect(() => {

        let cancelled = false;

        const getRoom = async () => {

            try {

                const token = localStorage.getItem("token");

                if (!token) {
                    navigate("/login");
                    return;
                }

                const response = await axios.get(
                    `http://localhost:5000/api/rooms/${roomId}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (cancelled) return;

                const fetchedRoom = response.data.room;

                setRoom(fetchedRoom);
                setLanguage(
                    (fetchedRoom.language || "Java").toLowerCase()
                );

            } catch (error) {

                toast.error(
                    error.response?.data?.message || "Unable to load room"
                );

                navigate("/dashboard");

            } finally {

                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        getRoom();

        return () => {
            cancelled = true;
        };

    }, [roomId, navigate]);


    // Socket.IO: participants and language
    useEffect(() => {

        if (!room) return;

        const handleParticipants = ({ participants }) => {
            setParticipants(participants);
        };

        const handleUserJoined = ({ participant }) => {

            setParticipants(prev => {

                const exists = prev.some(
                    item => item.user._id === participant.user._id
                );

                if (exists) return prev;

                return [...prev, participant];
            });
        };

        const handleUserLeft = ({ user }) => {

            setParticipants(prev =>
                prev.filter(
                    item => item.user._id !== user.id
                )
            );
        };

        const handleLanguageChange = ({ language }) => {
            setLanguage(language);
        };

        const handleRoomError = ({ message }) => {
            toast.error(message);
        };

        const joinRoom = () => {
            socket.emit("join-room", { roomId });
        };

        socket.on("participants", handleParticipants);
        socket.on("user-joined", handleUserJoined);
        socket.on("user-left", handleUserLeft);
        socket.on("language-change", handleLanguageChange);
        socket.on("room-error", handleRoomError);
        socket.on("connect", joinRoom);

        if (!socket.connected) {
            socket.connect();
        } else {
            joinRoom();
        }

        return () => {

            socket.off("participants", handleParticipants);
            socket.off("user-joined", handleUserJoined);
            socket.off("user-left", handleUserLeft);
            socket.off("language-change", handleLanguageChange);
            socket.off("room-error", handleRoomError);
            socket.off("connect", joinRoom);

            if (socket.connected) {
                socket.emit("leave-room", { roomId });
            }

            socket.disconnect();
        };

    }, [roomId, room]);


    // Change programming language
    const handleLanguageChange = (e) => {

        const newLanguage = e.target.value;

        setLanguage(newLanguage);

        socket.emit("language-change", {
            roomId,
            language: newLanguage
        });
    };


    if (loading) {
        return <div className="p-5">Loading room...</div>;
    }

    if (!room) {
        return <div className="p-5">Room not found.</div>;
    }


    return (

        <div className="min-h-screen p-5 bg-gray-950 text-white">

            <div className="flex justify-between items-center mb-5">

                <div>
                    <h1 className="text-2xl font-bold">
                        CodeRoom
                    </h1>

                    <p className="text-gray-400">
                        Room: {roomId}
                    </p>
                </div>

                <div className="flex gap-3 items-center">

                    <span className="text-sm text-gray-400">
                        {participants.length} participants
                    </span>

                    <select
                        value={language}
                        onChange={handleLanguageChange}
                        className="bg-gray-800 p-2 rounded"
                    >
                        <option value="java">Java</option>
                        <option value="javascript">JavaScript</option>
                        <option value="c++">C++</option>
                        <option value="python">Python</option>
                    </select>

                </div>

            </div>


            <div className="mb-4">

                <h3 className="font-semibold mb-2">
                    Participants
                </h3>

                <div className="flex gap-3 flex-wrap">

                    {participants.map((participant) => (

                        <div
                            key={participant.user._id}
                            className="bg-gray-800 px-3 py-2 rounded"
                        >
                            {participant.user.name}
                        </div>

                    ))}

                </div>

            </div>


            <CodeEditor
                roomId={roomId}
                language={language}
            />

        </div>
    );
};

export default Room;
