import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {

    const [roomId, setRoomId] = useState("");

    const navigate = useNavigate();

    const handleCreateRoom = async () => {

        try {

            const token = localStorage.getItem("token");

            const response = await axios.post(
                "http://localhost:5000/api/rooms",
                {
                    title: "My Room",
                    language: "Java"
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const room = response.data.room;

            toast.success("Room created");

            navigate(`/room/${room.roomId}`);

        } catch (error) {

            toast.error(
                error.response?.data?.message || "Failed to create room"
            );

        }
    };
    const handleJoinRoom = () => {

    if (!roomId.trim()) {
        toast.error("Enter Room ID");
        return;
    }

    navigate(`/room/${roomId.trim()}`);
    };

    return (
        <div>

            <h1>CodeRoom</h1>

            <h2>Dashboard</h2>

            <button onClick={handleCreateRoom}>
                Create New Room
            </button>

            <h3>Join Existing Room</h3>

            <input
                type="text"
                placeholder="Enter Room ID"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
            />

            <button onClick={handleJoinRoom}>
                Join Room
            </button>

        </div>
    );
};

export default Dashboard;