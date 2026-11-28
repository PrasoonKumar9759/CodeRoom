import mongoose from "mongoose";

const roomMessageSchema = new mongoose.Schema({
    room: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Room",
        required: true,
    },
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    senderName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 50,
    },
    content: {
        type: String,
        required: true,
        trim: true,
        maxlength: 2000,
    },
}, {
    timestamps: true,
});

roomMessageSchema.index({ room: 1, createdAt: -1 });

export default mongoose.model("RoomMessage", roomMessageSchema);
