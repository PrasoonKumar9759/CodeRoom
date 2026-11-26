
import Room from "../models/Room.js";

const generateRoomId = () => {
    return Math.random()
        .toString(36)
        .substring(2, 10)
        .toUpperCase();
};

// CREATE ROOM
export const createRoomService = async ({ title, language }, user) => {

    if (!title || !title.trim()) {
        throw new Error("Room title is required");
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

    if (!roomId) {
        throw new Error("Room ID is required");
    }

    const room = await Room.findOne({
        roomId: roomId.trim().toUpperCase()
    });

    if (!room) {
        throw new Error("Room not found");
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

    const room = await Room.findOne({
        roomId: roomId.trim().toUpperCase()
    }).populate("participants.user", "name email");

    if (!room) {
        throw new Error("Room not found");
    }

    const isMember = room.participants.some(
        participant => participant.user._id.equals(user._id)
    );

    if (!isMember) {
        throw new Error("You are not a member of this room");
    }

    return room;
};


// LEAVE ROOM
export const leaveRoomService = async ({ roomId }, user) => {

    const room = await Room.findOne({
        roomId: roomId.trim().toUpperCase()
    });

    if (!room) {
        throw new Error("Room not found");
    }

    const isMember = room.participants.some(
        participant => participant.user.equals(user._id)
    );

    if (!isMember) {
        throw new Error("You are not a member of this room");
    }

    room.participants = room.participants.filter(
        participant => !participant.user.equals(user._id)
    );

    await room.save();

    return room;
};


// DELETE ROOM
export const deleteRoomService = async ({ roomId }, user) => {

    const room = await Room.findOne({
        roomId: roomId.trim().toUpperCase()
    });

    if (!room) {
        throw new Error("Room not found");
    }

    if (!room.owner.equals(user._id)) {
        throw new Error("Only the room owner can delete this room");
    }

    await room.deleteOne();

    return true;
};


// UPDATE LANGUAGE
export const updateRoomLanguageService = async ({ roomId, language }) => {

    const room = await Room.findOne({
        roomId: roomId.trim().toUpperCase()
    });

    if (!room) {
        throw new Error("Room not found");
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

    room.language = language;

    await room.save();

    return room;
};
