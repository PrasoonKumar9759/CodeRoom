import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import Editor from "@monaco-editor/react";
import socket from "../socket";

const Room = () => {

    const { roomId } = useParams();

    const [room, setRoom] = useState(null);

    // Join socket room
    useEffect(() => {

        socket.emit("join-room", {
            roomId
        });

        return () => {

            socket.emit("leave-room", {
                roomId
            });

        };

    }, [roomId]);


    // Get room from backend
    useEffect(() => {

        const getRoom = async () => {

            try {

                const token = localStorage.getItem("token");

                const response = await axios.get(
                    `http://localhost:5000/api/rooms/${roomId}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setRoom(response.data.room);

            } catch (error) {

                console.log(
                    "Get room error:",
                    error.response?.data || error.message
                );

            }

        };

        getRoom();

    }, [roomId]);


    if (!room) {
        return <h2>Loading room...</h2>;
    }


    return (
        <div>

            <h1>CodeRoom</h1>

            <h2>Room: {roomId}</h2>

            <p>Language: {room.language}</p>

            <Editor
                height="70vh"
                defaultLanguage="java"
                defaultValue={room.code || ""}
                theme="vs-dark"
            />

        </div>
    );
};

export default Room;