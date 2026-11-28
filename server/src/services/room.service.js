
import Room from "../models/Room.js";
import RoomMessage from "../models/RoomMessage.js";
import AppError from "../utils/AppError.js";

const generateRoomId = () => {
    return Math.random()
        .toString(36)
        .substring(2, 10)
        .toUpperCase();
};

// CREATE ROOM
export const createRoomService = async ({ title, language }, user) => {

    if (!title || !title.trim()) {
        throw new AppError("Room title is required", 400);
    }

    const roomId = generateRoomId();

    const room = await Room.create({
        roomId,
        title: title.trim(),
        owner: user._id,
        participants: [
            {
                user: user._id
            }
        ],
        language: language || "java"
    });

    return room;
};


// JOIN ROOM
export const joinRoomService = async ({ roomId }, user) => {

    if (typeof roomId !== "string" || !roomId.trim()) {
        throw new AppError("Room ID is required", 400);
    }

    const room = await Room.findOne({
        roomId: roomId.trim().toUpperCase()
    });

    if (!room) {
        throw new AppError("Room not found", 404);
    }

    const alreadyJoined = room.participants.some(
        participant => participant.user.equals(user._id)
    );

    if (!alreadyJoined) {
        room.participants.push({
            user: user._id
        });

        await room.save();
    }

    await room.populate("participants.user");

    return room;
};


// GET ROOM
export const getRoomService = async ({ roomId }, user) => {

    if (typeof roomId !== "string" || !roomId.trim()) {
        throw new AppError("Room ID is required", 400);
    }

    const room = await Room.findOne({
        roomId: roomId.trim().toUpperCase()
    }).populate("participants.user", "name email");

    if (!room) {
        throw new AppError("Room not found", 404);
    }

    const isMember = room.participants.some(
        participant => participant.user?._id?.equals(user._id)
    );

    if (!isMember) {
        throw new AppError("You are not a member of this room", 403);
    }

    return room;
};


// LEAVE ROOM
export const leaveRoomService = async ({ roomId }, user) => {

    if (typeof roomId !== "string" || !roomId.trim()) {
        throw new AppError("Room ID is required", 400);
    }

    const room = await Room.findOne({
        roomId: roomId.trim().toUpperCase()
    });

    if (!room) {
        throw new AppError("Room not found", 404);
    }

    const isMember = room.participants.some(
        participant => participant.user.equals(user._id)
    );

    if (!isMember) {
        throw new AppError("You are not a member of this room", 403);
    }

    room.participants = room.participants.filter(
        participant => !participant.user.equals(user._id)
    );

    await room.save();

    return room;
};


// DELETE ROOM
export const deleteRoomService = async ({ roomId }, user) => {

    if (typeof roomId !== "string" || !roomId.trim()) {
        throw new AppError("Room ID is required", 400);
    }

    const room = await Room.findOne({
        roomId: roomId.trim().toUpperCase()
    });

    if (!room) {
        throw new AppError("Room not found", 404);
    }

    if (!room.owner.equals(user._id)) {
        throw new AppError("Only the room owner can delete this room", 403);
    }

    await RoomMessage.deleteMany({ room: room._id });
    await room.deleteOne();

    return true;
};


// UPDATE LANGUAGE
export const updateRoomLanguageService = async ({ roomId, language }) => {

    if (typeof roomId !== "string" || !roomId.trim()) {
        throw new AppError("Room ID is required", 400);
    }

    const room = await Room.findOne({
        roomId: roomId.trim().toUpperCase()
    });

    if (!room) {
        throw new AppError("Room not found", 404);
    }

    const allowedLanguages = [
        "java",
        "javascript",
        "c++",
        "python"
    ];

    if (!allowedLanguages.includes(language)) {
        throw new AppError("Invalid language", 400);
    }

    room.language = language;

    await room.save();

    return room;
};
