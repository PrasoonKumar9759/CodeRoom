import jwt from "jsonwebtoken";
import User from "../models/User.js";

import {joinRoomService,leaveRoomService,updateRoomLanguageService} from "../services/room.service.js"

export const registerSocketHandlers = (io) => {

    io.on("connection", async (socket) => {

        try {

            console.log("New User Connected:", socket.id);

            const token = socket.handshake.auth.token;

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            const user = await User.findById(decoded.id);

            if (!user) {
                throw new Error("Unauthorized");
            }

            socket.user = user;

            console.log(
                "Connected User:",
                socket.user.name
            );


            // JOIN ROOM
            socket.on("join-room", async ({ roomId }) => {

                try {

                    console.log("JOIN ROOM EVENT:", roomId);

                    await joinRoomService(
                        { roomId },
                        socket.user
                    );

                    socket.join(roomId);

                    console.log(
                        `${socket.user.name} joined room ${roomId}`
                    );

                    socket.to(roomId).emit("user-joined", {
                        user: {
                            id: socket.user._id,
                            name: socket.user.name
                        }
                    });

                } catch (error) {

                    console.log(
                        "Join room error:",
                        error.message
                    );

                    socket.emit("room-error", {
                        message: error.message
                    });

                }

            });


            // LEAVE ROOM
            socket.on("leave-room", async ({ roomId }) => {

                try {

                    await leaveRoomService(
                        { roomId },
                        socket.user
                    );

                    socket.leave(roomId);

                    socket.to(roomId).emit("user-left", {
                        user: {
                            id: socket.user._id,
                            name: socket.user.name
                        }
                    });

                } catch (error) {

                    console.log(
                        "Leave room error:",
                        error.message
                    );

                }

            });


            // CODE CHANGE
            socket.on("code-change", ({ roomId, code }) => {

                socket.to(roomId).emit("code-change", {
                    code
                });

            });


            // LANGUAGE CHANGE
            socket.on(
                "language-change",
                async ({ roomId, language }) => {

                    try {

                        await updateRoomLanguageService({
                            roomId,
                            language
                        });

                        socket.to(roomId).emit(
                            "language-change",
                            { language }
                        );

                    } catch (error) {

                        console.log(
                            "Language change error:",
                            error.message
                        );

                    }

                }
            );


            // DISCONNECT
            socket.on("disconnect", () => {

                console.log(
                    "User Disconnected:",
                    socket.id
                );

            });

        } catch (error) {

            console.log(
                "Socket authentication failed:",
                error.message
            );

            socket.disconnect(true);

        }

    });

};