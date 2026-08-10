import jwt from "jsonwebtoken";
import User from "../models/User.js";

import {joinRoomService,leaveRoomService,updateRoomLanguageService} from "../services/room.service.js"

export const registerSocketHandlers = (io) => {

    io.on("connection", async (socket) => {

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

        console.log("Connected User:", socket.user.name);

        socket.on("join-room", async ({ roomId }) => {

        const room = await joinRoomService(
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
        });
        socket.on("leave-room", async ({ roomId }) => {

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
            });

        socket.on("code-change", ({ roomId, code }) => {

            socket.to(roomId).emit("code-change", {
                code
            });

        });    
        socket.on("language-change", async({ roomId, language }) => {

            await updateRoomLanguageService({roomId,language});
            socket.to(roomId).emit("language-change", {
                language
            });

        });


        socket.on("disconnect", () => {
            console.log("User Disconnected:", socket.id);
        });

    });

};