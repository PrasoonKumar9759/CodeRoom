import "dotenv/config";

import http from "http";
import { Server } from "socket.io";

import app from "./app.js";
import connectDB from "./config/database.js";

import { registerSocketHandlers } from "./socket/socket.js";
import { attachYjsServer } from "./yjs/yjs.server.js";

const startServer = async () => {

    try {

        // 1. Connect MongoDB first
        await connectDB();

        // 2. Create HTTP server
        const server = http.createServer(app);

        // 3. Initialize Socket.IO
        const io = new Server(server, {
            cors: {
                origin: process.env.CLIENT_URL || "http://localhost:5173",
                methods: ["GET", "POST"],
            },
        });

        // 4. Register socket events
        registerSocketHandlers(io);

        // 5. Attach Yjs WebSocket server
        const wss = attachYjsServer(server);

        // 6. Start listening
        const PORT = process.env.PORT || 5000;

        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {

        console.error("Server startup failed:", error.message);
        process.exit(1);

    }

};

startServer();