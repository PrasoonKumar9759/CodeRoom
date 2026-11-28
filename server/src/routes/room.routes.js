import express from 'express'
import { protect } from '../middleware/auth.middleware.js';
import { createRoom,joinRoom,leaveRoom,getRoom,deleteRoom } from '../controllers/room.controller.js';
import { getRoomMessages } from '../controllers/chat.controller.js';
const router=express.Router();

// Create a new room
router.post("/", protect, createRoom);

// Join an existing room
router.post("/join", protect, joinRoom);

// Read persistent room chat history
router.get("/:roomId/messages", protect, getRoomMessages);

// Get room details
router.get("/:roomId", protect, getRoom);

// Leave a room
router.post("/:roomId/leave", protect, leaveRoom);

// Delete a room (Owner only)
router.delete("/:roomId", protect, deleteRoom);

export default router;
