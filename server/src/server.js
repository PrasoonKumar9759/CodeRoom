import http from "http";
import app from "./app.js";
import dotenv from "dotenv";
import {Server} from 'socket.io';
import { registerSocketHandlers } from "./socket/socket.js";
dotenv.config();

import connectDB from "./config/database.js";
connectDB();
const server=http.createServer(app);

const io=new Server(server,{
 cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"],
    },
});
registerSocketHandlers(io);


const PORT=process.env.PORT || 5000;
server.listen(PORT,()=>{
    console.log(`Port is running at ${PORT}`);
    
})