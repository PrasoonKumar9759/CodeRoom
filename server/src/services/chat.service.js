import Room from "../models/Room.js";
import RoomMessage from "../models/RoomMessage.js";
import AppError from "../utils/AppError.js";

const findRoomForMember = async (roomId, user) => {
    if (typeof roomId !== "string" || !roomId.trim()) {
        throw new AppError("Room ID is required", 400);
    }

    const room = await Room.findOne({ roomId: roomId.trim().toUpperCase() });
    if (!room) {
        throw new AppError("Room not found", 404);
    }

    const isMember = room.participants.some((participant) => participant.user.equals(user._id));
    if (!isMember) {
        throw new AppError("You are not a member of this room", 403);
    }

    return room;
};

const serializeMessage = (message) => ({
    id: message._id.toString(),
    content: message.content,
    sender: {
        id: message.sender.toString(),
        name: message.senderName,
    },
    createdAt: message.createdAt,
});

export const getRoomMessagesService = async (roomId, user) => {
    const room = await findRoomForMember(roomId, user);
    const messages = await RoomMessage.find({ room: room._id })
        .sort({ createdAt: -1 })
        .limit(100)
        .lean();

    return messages.reverse().map(serializeMessage);
};

export const createRoomMessageService = async ({ roomId, content }, user) => {
    const room = await findRoomForMember(roomId, user);
    const normalizedContent = typeof content === "string" ? content.trim() : "";

    if (!normalizedContent || normalizedContent.length > 2000) {
        throw new AppError("Message must be between 1 and 2000 characters", 400);
    }

    const message = await RoomMessage.create({
        room: room._id,
        sender: user._id,
        senderName: user.name,
        content: normalizedContent,
    });

    return serializeMessage(message);
};
