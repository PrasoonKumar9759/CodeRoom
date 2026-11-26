
import { WebSocketServer } from "ws";
import { setupWSConnection } from "@y/websocket-server/utils";
import jwt from "jsonwebtoken";

import User from "../models/User.js";
import Room from "../models/Room.js";

export const attachYjsServer = (server) => {

    // Create a WebSocket server without a separate HTTP port
    const wss = new WebSocketServer({
        noServer: true
    });

    // Handle WebSocket upgrade requests
    server.on("upgrade", async (request, socket, head) => {

        const url = new URL(
            request.url,
            `http://${request.headers.host}`
        );

        // Handle only Yjs connections
        if (!url.pathname.startsWith("/yjs/")) {
            return;
        }

        try {

            const roomId = decodeURIComponent(
                url.pathname.slice("/yjs/".length)
            );

            const token = url.searchParams.get("token");

            if (!roomId || !token) {
                throw new Error("Missing room ID or token");
            }

            // 1. Verify JWT
            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            // 2. Find authenticated user
            const user = await User.findById(decoded.id);

            if (!user) {
                throw new Error("User not found");
            }

            // 3. Verify room membership
            const room = await Room.findOne({
                roomId,
                "participants.user": user._id
            });

            if (!room) {
                throw new Error("You are not a member of this room");
            }

            // 4. Upgrade HTTP connection to WebSocket
            wss.handleUpgrade(
                request,
                socket,
                head,
                (ws) => {

                    // 5. Start Yjs synchronization
                    setupWSConnection(ws, request, {
                        docName: roomId,
                        gc: true
                    });

                    console.log(
                        `${user.name} connected to Yjs room ${roomId}`
                    );

                }
            );

        } catch (error) {

            console.log("Yjs connection rejected:", error.message);

            if (socket.destroyed) return;

            const message = error.message === "jwt expired"
                ? "Token expired"
                : "Unauthorized";

            socket.write(
                `HTTP/1.1 401 ${message}\r\n` +
                "Connection: close\r\n\r\n"
            );

            socket.destroy();

        }

    });

    console.log("Yjs WebSocket server initialized");

    return wss;
};
