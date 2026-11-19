
import Room from "../models/Room.js";

export const createRoomService = async ({ title, language }, user) => {

    const roomId = Math.random()
        .toString(36)
        .substring(2, 10)
        .toUpperCase();

    const room = await Room.create({
        roomId,
        title,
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


export const joinRoomService = async ({ roomId }, user) => {

    const room = await Room.findOne({ roomId });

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


export const getRoomService = async ({ roomId }) => {

    const room = await Room.findOne({ roomId });

    if (!room) {
        throw new Error("Room not found");
    }

    return room;
};


export const leaveRoomService = async ({ roomId }, user) => {

    const room = await Room.findOne({ roomId });

    if (!room) {
        throw new Error("Room not found");
    }

    room.participants = room.participants.filter(
        participant => !participant.user.equals(user._id)
    );

    // IMPORTANT:
    // Do not delete the room when participants become zero.
    await room.save();

    return room;
};


export const deleteRoomService = async ({ roomId }, user) => {

    const room = await Room.findOne({ roomId });

    if (!room) {
        throw new Error("Room not found");
    }

    if (!room.owner.equals(user._id)) {
        throw new Error("Only the room owner can delete this room");
    }

    await room.deleteOne();
};


export const updateRoomLanguageService = async ({ roomId, language }) => {

    const room = await Room.findOne({ roomId });

    if (!room) {
        throw new Error("Room not found");
    }

    room.language = language;

    await room.save();

    return room;
};
