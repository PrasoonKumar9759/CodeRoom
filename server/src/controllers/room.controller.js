
import {
    createRoomService,
    joinRoomService,
    getRoomService,
    leaveRoomService,
    deleteRoomService
} from "../services/room.service.js";


// CREATE ROOM
export const createRoom = async (req, res) => {

    const room = await createRoomService(
        req.body,
        req.user
    );

    res.status(201).json({
        success: true,
        room
    });
};


// JOIN ROOM
export const joinRoom = async (req, res) => {

    const room = await joinRoomService(
        req.body,
        req.user
    );

    res.status(200).json({
        success: true,
        room
    });
};


// GET ROOM
export const getRoom = async (req, res) => {

    const room = await getRoomService(
        {
            roomId: req.params.roomId
        },
        req.user
    );

    res.status(200).json({
        success: true,
        room
    });
};


// LEAVE ROOM
export const leaveRoom = async (req, res) => {

    await leaveRoomService(
        {
            roomId: req.params.roomId
        },
        req.user
    );

    res.status(200).json({
        success: true,
        message: "Left room successfully"
    });
};


// DELETE ROOM
export const deleteRoom = async (req, res) => {

    await deleteRoomService(
        {
            roomId: req.params.roomId
        },
        req.user
    );

    res.status(200).json({
        success: true,
        message: "Room deleted successfully"
    });
};
