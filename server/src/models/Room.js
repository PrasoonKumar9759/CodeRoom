import mongoose from "mongoose";
const roomSchema=new mongoose.Schema({
    roomId:{
        type:String,
        required:true,
        unique:true,
    },
    title:{
        type:String,
        required:true,
    },
    owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
     participants: [
            {
                user: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                    required: true,
                },
                joinedAt: {
                    type: Date,
                    default: Date.now,
                },
            },
        ],
    language:{
        type:String,
        default:"Java",
    },
    code:{
        type:String,
        default:"",
    }

},{
    timestamps:true
})
const Room =mongoose.model("Room",roomSchema);
export default Room;