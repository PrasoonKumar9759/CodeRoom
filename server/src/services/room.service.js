import mongoose from 'mongoose';
import Room from '../models/Room.js'

export const createRoomService=async({title,language},user)=>{
    // Generate Room ID
    const roomId=Math.random().toString(36).substring(2,10).toUpperCase();
    // Create Room
    const room=await Room.create({
        roomId,
        title,
        owner:user._id,
        participants:[{
            user:user._id
        }],
        language,


    })

    // Return Room
    return room;

}
export const joinRoomService=async({roomId},user)=>{
    const room = await Room.findOne({roomId});
    if(!room){
        throw new Error("Room not found");
    }
    const alreadyJoin=room.participants.some(participant=>participant.user.equals(user._id));
    if(alreadyJoin){
        return room;
    }
    room.participants.push({
        user:user._id,
    })
    await room.save();
    return room;

}
export const getRoomService=async({roomId})=>{
    const room=await Room.findOne({roomId});
    if(!room){
        throw new Error("room not found");

    }
    return room;

}
export const leaveRoomService=async({roomId},user)=>{
    const room= await Room.findOne({roomId});
    if(!room){
        throw new Error("room not found");

    }
    room.participants=room.participants.filter(participant=>!participant.user.equals(user._id));
    if(room.participants.length===0){
        await Room.findByIdAndDelete(room._id);
        return null;
    }
    
    await room.save();
}
export const deleteRoomService=async({roomId},user)=>{
    const room=await Room.findOne({roomId});
    if(!room){
        throw new Error("Unauthorized");

    }
    if(!room.owner.equals(user._id)){
        throw new Error("No room exist");
    }
    await room.deleteOne();
}
export const updateRoomLanguageService=async({roomId,language})=>{
    const room = await Room.findOne({ roomId });

    if (!room) {
        throw new Error("Room not found");
    }

    room.language = language;

    await room.save();

    return room;
};

