
import jwt from "jsonwebtoken";
import User from "../models/User.js";

import {
    joinRoomService,
    leaveRoomService,
    updateRoomLanguageService
} from "../services/room.service.js";

export const registerSocketHandlers = (io) => {

    // Authenticate before establishing a Socket.IO connection
    io.use(async (socket, next) => {

        try {

            const token = socket.handshake.auth?.token;

            if (!token) {
                return next(new Error("Authentication required"));
            }

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            const user = await User.findById(decoded.id);

            if (!user) {
                return next(new Error("User not found"));
            }

            socket.user = user;

            next();

        } catch (error) {

            next(new Error("Invalid authentication token"));

        }

    });


    io.on("connection", (socket) => {

        console.log("Connected:", socket.user.name);

        // Track rooms joined by this socket
        const joinedRooms = new Set();


        // JOIN ROOM
        socket.on("join-room", async ({ roomId }) => {

            try {

                if (!roomId) {
                    throw new Error("Room ID is required");
                }

                // Prevent duplicate joins from the same socket
                if (joinedRooms.has(roomId)) {
                    return;
                }

                const room = await joinRoomService(
                    { roomId },
                    socket.user
                );

                socket.join(roomId);
                joinedRooms.add(roomId);

                socket.emit("participants", {
                    participants: room.participants
                });

                socket.to(roomId).emit("user-joined", {
                    participant: {
                        user: {
                            _id: socket.user._id,
                            name: socket.user.name
                        }
                    }
                });

                console.log(
                    `${socket.user.name} joined ${roomId}`
                );

            } catch (error) {

                socket.emit("room-error", {
                    message: error.message
                });

            }

        });


        // LEAVE ROOM
        socket.on("leave-room", async ({ roomId }) => {

            try {

                if (!joinedRooms.has(roomId)) return;

                joinedRooms.delete(roomId);

                await leaveRoomService(
                    { roomId },
                    socket.user
                );

                socket.leave(roomId);

                socket.to(roomId).emit("user-left", {
                    user: {
                        id: socket.user._id.toString(),
                        name: socket.user.name
                    }
                });

            } catch (error) {

                console.log("Leave error:", error.message);

            }

        });


        // LANGUAGE CHANGE
        socket.on(
            "language-change",
            async ({ roomId, language }) => {

                try {

                    if (!joinedRooms.has(roomId)) {
                        throw new Error("Join the room first");
                    }

                    const allowedLanguages = [
                        "java",
                        "javascript",
                        "c++",
                        "python"
                    ];

                    if (!allowedLanguages.includes(language)) {
                        throw new Error("Invalid language");
                    }

                    await updateRoomLanguageService({
                        roomId,
                        language
                    });

                    socket.to(roomId).emit(
                        "language-change",
                        { language }
                    );

                } catch (error) {

                    socket.emit("room-error", {
                        message: error.message
                    });

                }

            }
        );


        // DISCONNECT
        socket.on("disconnect", async () => {

            console.log("Disconnected:", socket.user.name);

            for (const roomId of joinedRooms) {

                try {

                    await leaveRoomService(
                        { roomId },
                        socket.user
                    );

                    socket.to(roomId).emit("user-left", {
                        user: {
                            id: socket.user._id.toString(),
                            name: socket.user.name
                        }
                    });

                } catch (error) {

                    console.log(error.message);

                }

            }

        });

    });

};
