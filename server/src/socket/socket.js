
import jwt from "jsonwebtoken";
import User from "../models/User.js";

import {
    joinRoomService,
    updateRoomLanguageService
} from "../services/room.service.js";
import { createRoomMessageService } from "../services/chat.service.js";

export const registerSocketHandlers = (io) => {

    // AUTHENTICATION MIDDLEWARE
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


    // CONNECTION
    io.on("connection", (socket) => {

        console.log("Connected:", socket.user.name);

        // Tracks rooms joined by this socket only.
        const joinedRooms = new Set();


        // JOIN ROOM
        socket.on("join-room", async ({ roomId } = {}) => {
            try {
                if (!roomId || typeof roomId !== "string") {
                    throw new Error("Valid room ID is required");
                }

                const normalizedRoomId = roomId.trim().toUpperCase();

                // Prevent duplicate joins from the same socket.
                if (joinedRooms.has(normalizedRoomId)) {
                    return;
                }

                const room = await joinRoomService(
                    { roomId: normalizedRoomId },
                    socket.user
                );

                socket.join(normalizedRoomId);
                joinedRooms.add(normalizedRoomId);

                socket.emit("participants", {
                    participants: room.participants
                });

                socket.to(normalizedRoomId).emit("user-joined", {
                    participant: {
                        user: {
                            _id: socket.user._id,
                            name: socket.user.name
                        }
                    }
                });

                console.log(
                    `${socket.user.name} joined ${normalizedRoomId}`
                );

            } catch (error) {
                socket.emit("room-error", {
                    message: error.message
                });
            }
        });


        // LEAVE ROOM
        socket.on("leave-room", async ({ roomId } = {}) => {
            try {
                if (!roomId || typeof roomId !== "string") {
                    throw new Error("Valid room ID is required");
                }

                const normalizedRoomId = roomId.trim().toUpperCase();

                if (!joinedRooms.has(normalizedRoomId)) {
                    return;
                }

                // Remove this socket from the room.
                socket.leave(normalizedRoomId);
                joinedRooms.delete(normalizedRoomId);

                socket.to(normalizedRoomId).emit("user-left", {
                    user: {
                        id: socket.user._id.toString(),
                        name: socket.user.name
                    }
                });

                console.log(
                    `${socket.user.name} left ${normalizedRoomId}`
                );

            } catch (error) {
                socket.emit("room-error", {
                    message: error.message
                });
            }
        });

        // PERSISTED ROOM CHAT
        socket.on("send-message", async (payload = {}, acknowledge) => {
            const respond = typeof acknowledge === "function" ? acknowledge : () => {};
            try {
                const { roomId, content } = payload || {};
                if (!roomId || typeof roomId !== "string") {
                    throw new Error("Valid room ID is required");
                }

                const normalizedRoomId = roomId.trim().toUpperCase();
                if (!joinedRooms.has(normalizedRoomId)) {
                    throw new Error("Join the room before sending a message");
                }

                const message = await createRoomMessageService(
                    { roomId: normalizedRoomId, content },
                    socket.user
                );

                io.to(normalizedRoomId).emit("chat-message", { message });
                respond({ success: true });
            } catch (error) {
                respond({ success: false, message: error.message });
            }
        });

        // LANGUAGE CHANGE
        socket.on("language-change", async ({ roomId, language } = {}) => {
            try {
                if (!roomId || typeof roomId !== "string") {
                    throw new Error("Valid room ID is required");
                }

                const normalizedRoomId = roomId.trim().toUpperCase();

                if (!joinedRooms.has(normalizedRoomId)) {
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
                    roomId: normalizedRoomId,
                    language
                });

                // Notify everyone except the sender.
                socket.to(normalizedRoomId).emit(
                    "language-change",
                    { language }
                );

            } catch (error) {
                socket.emit("room-error", {
                    message: error.message
                });
            }
        });


        // DISCONNECTING
        socket.on("disconnecting", () => {

            console.log("Disconnecting:", socket.user.name);

            for (const roomId of joinedRooms) {

                // Notify other connected users.
                // Do NOT remove persistent MongoDB membership here.
                socket.to(roomId).emit("user-left", {
                    user: {
                        id: socket.user._id.toString(),
                        name: socket.user.name
                    }
                });

            }
        });


        // DISCONNECT
        socket.on("disconnect", (reason) => {
            console.log(
                `Disconnected: ${socket.user.name}. Reason: ${reason}`
            );

            joinedRooms.clear();
        });

    });

};
