import { createRoomService,joinRoomService,getRoomService,leaveRoomService,deleteRoomService } from "../services/room.service.js"



export const createRoom=async(req,res)=>{
    const room=await createRoomService(req.body,req.user);
    res.status(201).json({
        success:true,
        room,
    })
}
export const joinRoom=async(req,res)=>{
    const room=await joinRoomService(req.body,req.user);
    res.status(200).json({
        success:true,
        room,
    })
}
export const getRoom=async(req,res)=>{
    const room=await getRoomService({
        roomId:req.params.roomId
    });
    res.status(200).json({
        success:true,
        room,
    })
}
export const leaveRoom=async(req,res)=>{
    await leaveRoomService(req.params.roomId,req.user);
    res.status(200).json({
        success:true,
        message:"left room successfully",
    })
}
export const deleteRoom=async(req,res)=>{
    await deleteRoomService(req.params.roomId,req.user);
    res.status(200).json({
        success:true,
        message:"room deleted successfully",
    })
}